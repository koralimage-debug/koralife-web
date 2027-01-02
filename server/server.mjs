import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import {
  findInvite, inviteStatus, markInviteUsed, createInvite, listInvites, revokeInvite,
  publicInvite, ownerAuthorized, passwordOk, ownerEnabled, loginAllowed, noteLogin,
  createOwnerSession, clearOwnerSession, OWNER_COOKIE, guestPageBase, inviteMessage, parseEtLocal
} from "./invites.mjs";
import { handleOwner } from "./owner-handler.mjs";
import { HOSTS, hostFor } from "./hosts.mjs";
import { briefingVariables } from "./briefing.mjs";
import { completeInterview, recordingForInvite } from "./recordings.mjs";
import { nextAd, nextJingle, jinglePool, studioDuration, studioPlan } from "./interview-inserts.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC = path.join(__dirname, "..", "public");
const AGENT_ID = HOSTS.micah.agentId;
const PORT = Number(process.env.PORT || 10000);
const API_KEY = process.env.KORALIFE_VOICE_KEY || "";

const ownerControls = {
  paused: false,
  pause() { this.paused = true; },
  resume() { this.paused = false; },
  get() { return { paused: this.paused }; }
};

const broadcasts = new Map();
const privateControls = new Map();
let lastEndedStudio = null;
const recentEndedStudio = [];

function publicBreak(b) {
  if (!b || !b.sponsorBreak) return null;
  const x = b.sponsorBreak;
  if (x.active && Date.now() > x.startedAt + (x.ad ? x.ad.duration * 1000 : 0) + 15000) {
    x.active = false;
    x.resumeSeq = b.nextSeq || 0;
  }
  return {
    active: x.active, startedAt: x.startedAt, ad: x.ad,
    startSeq: x.startSeq, resumeSeq: x.resumeSeq ?? null,
    elapsedMs: Math.max(0, Date.now() - x.startedAt)
  };
}

function publicJingle(j, base) {
  return j ? { ...j, url: base + "/" + j.url } : null;
}
const photos = new Map();
const starts = [];

let currentReq = null;

function corsHeaders(req) {
  const origin = req && req.headers.origin;
  if (!origin) return {};
  const ok = /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(origin) || origin === "http://127.0.0.1:18080" || origin === "http://localhost:18080" || origin === "https://koralife.org" || origin === "https://www.koralife.org" || origin === "https://koralife-radio-host-preview-gug4.onrender.com" || /^https:\/\/koralife-interview-[a-z0-9-]+\.onrender\.com$/.test(origin);
  if (!ok) return {};
  return {
    "access-control-allow-origin": origin,
    "access-control-allow-methods": "GET, POST, OPTIONS",
    "access-control-allow-headers": "content-type, x-broadcast-key, x-invite-token",
    "vary": "origin"
  };
}

function json(res, status, body) {
  const data = JSON.stringify(body);
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
    "x-robots-tag": "noindex, nofollow",
    ...corsHeaders(currentReq)
  });
  res.end(data);
}

function readBody(req, limit = 1_500_000) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on("data", (c) => {
      size += c.length;
      if (size > limit) {
        reject(new Error("too_large"));
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on("end", () => resolve(Buffer.concat(chunks)));
    req.on("error", reject);
  });
}

function clean(value, max) {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u001f]/g, " ").trim().slice(0, max);
}


function stripJpegMetadata(buf) {
  if (buf.length < 4 || buf[0] !== 0xff || buf[1] !== 0xd8) return buf;
  const parts = [buf.subarray(0, 2)];
  let i = 2;
  while (i + 3 < buf.length) {
    if (buf[i] !== 0xff) { parts.push(buf.subarray(i)); break; }
    const marker = buf[i + 1];
    if (marker === 0xda) { parts.push(buf.subarray(i)); break; }
    if (marker === 0xd9) { parts.push(buf.subarray(i, i + 2)); break; }
    const len = buf.readUInt16BE(i + 2);
    if (len < 2 || i + 2 + len > buf.length) { parts.push(buf.subarray(i)); break; }
    const skip = marker === 0xe1 || marker === 0xed || marker === 0xe2;
    if (!skip) parts.push(buf.subarray(i, i + 2 + len));
    i += 2 + len;
  }
  return Buffer.concat(parts);
}

function stripPngExif(buf) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  if (buf.length < 8 || !buf.subarray(0, 8).equals(sig)) return buf;
  const parts = [buf.subarray(0, 8)];
  let i = 8;
  while (i + 12 <= buf.length) {
    const len = buf.readUInt32BE(i);
    const type = buf.subarray(i + 4, i + 8).toString("ascii");
    const end = i + 12 + len;
    if (end > buf.length) break;
    if (type !== "eXIf" && type !== "tEXt" && type !== "iTXt" && type !== "zTXt") parts.push(buf.subarray(i, end));
    i = end;
    if (type === "IEND") break;
  }
  return Buffer.concat(parts);
}

function detectImage(buf) {
  if (buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8) return "image/jpeg";
  if (buf.length > 8 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return "image/png";
  if (buf.length > 12 && buf.subarray(0, 4).toString("ascii") === "RIFF" && buf.subarray(8, 12).toString("ascii") === "WEBP") return "image/webp";
  return null;
}

function publicBase(req) {
  const host = req.headers["x-forwarded-host"] || req.headers.host || "";
  const local = /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host);
  const proto = req.headers["x-forwarded-proto"] || (local ? "http" : "https");
  return proto + "://" + host;
}

function currentInterview() {
  const b = activeBroadcast();
  if (!b) {
    return {
      status: "idle",
      guestName: "",
      guestTopic: "",
      photoUrl: null,
      hostName: "Micah Hart",
      startedAt: null,
      elapsedSeconds: 0,
      audioAgeMs: null,
      paused: Boolean(ownerControls.paused),
      connection: "idle"
    };
  }
  const id = [...broadcasts.entries()].find(([, v]) => v === b)?.[0] || null;
  return {
    status: "live",
    broadcastId: id,
    guestName: b.guestName || "",
    guestTopic: b.guestTopic || "",
    photoUrl: b.photoId ? "/api/live-interview/photo/" + b.photoId : null,
    hostName: b.hostName || "Micah Hart",
    startedAt: b.startedAt || null,
    elapsedSeconds: b.startedAt ? Math.max(0, Math.floor((Date.now() - b.startedAt) / 1000)) : 0,
      audioAgeMs: Math.max(0, Date.now() - b.updatedAt),
      paused: Boolean(ownerControls.paused),
      connection: publicBreak(b)?.active ? "live" : (Date.now() - b.updatedAt > 6000) ? "stalled" : "live"
  };
}

function prune() {
  const now = Date.now();
  for (const [id, b] of broadcasts) {
    if (now - b.updatedAt > 10 * 60 * 1000) broadcasts.delete(id);
  }
}

function activeBroadcast() {
  prune();
  let best = null;
  for (const b of broadcasts.values()) {
    if (!b.live) continue;
    if (Date.now() - b.updatedAt > 4 * 60 * 1000) continue;
    if (!best || b.updatedAt > best.updatedAt) best = b;
  }
  return best;
}

async function signedUrl(host = HOSTS.micah) {
  if (!API_KEY) throw new Error("missing_key");
  const response = await fetch(
    "https://api.elevenlabs.io/v1/convai/conversation/get-signed-url?agent_id=" + encodeURIComponent(host.agentId),
    { headers: { "xi-api-key": API_KEY }, signal: AbortSignal.timeout(10000) }
  );
  if (!response.ok) throw new Error("signed_url_failed");
  const data = await response.json();
  if (!data || typeof data.signed_url !== "string" || !data.signed_url.startsWith("wss://")) {
    throw new Error("signed_url_failed");
  }
  return data.signed_url;
}

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".mp3": "audio/mpeg",
  ".txt": "text/plain; charset=utf-8",
  ".ico": "image/x-icon"
};

function serveStatic(req, res, urlPath) {
  let rel = decodeURIComponent(urlPath.split("?")[0]);
  if (rel === "/") rel = "/index.html";
  const file = path.normalize(path.join(PUBLIC, rel));
  if (!file.startsWith(PUBLIC)) {
    res.writeHead(403); res.end("Forbidden"); return;
  }
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) {
      res.writeHead(404, { "content-type": "text/plain", "x-robots-tag": "noindex, nofollow" });
      res.end("Not found");
      return;
    }
    const ext = path.extname(file);
    res.writeHead(200, {
      "content-type": TYPES[ext] || "application/octet-stream",
      "cache-control": ext === ".html" ? "no-store" : "public, max-age=300",
      "x-robots-tag": "noindex, nofollow"
    });
    fs.createReadStream(file).pipe(res);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || "/", "http://localhost");
  currentReq = req;
  if (req.method === "OPTIONS") {
    res.writeHead(204, { ...corsHeaders(req), "x-robots-tag": "noindex, nofollow" });
    res.end();
    return;
  }
  try {

    if (req.method === "GET" && url.pathname === "/api/interview/invite") {
      const token = url.searchParams.get("invite") || "";
      const invite = findInvite(token);
      if (!invite || inviteStatus(invite) !== "valid") {
        return json(res, 403, { ok: false, error: "invitation_required" });
      }
      const host = hostFor(invite);
      return json(res, 200, {
        ok: true,
        guestName: invite.guestName,
        topic: invite.topic,
        scheduledLabel: invite.scheduledLabel,
        host: host.id,
        hostName: host.name,
        agentId: host.agentId
      });
    }

    if (url.pathname === "/owner/interviews" || url.pathname.startsWith("/owner/interviews/")) {
      return handleOwner(req, res, url, ownerControls);
    }


    if (req.method === "POST" && url.pathname === "/api/interview/complete") {
      const raw = await readBody(req, 4000);
      let body = {};
      try { body = JSON.parse(raw.toString("utf8") || "{}"); } catch { body = {}; }
      const result = await completeInterview({
        inviteToken: typeof body.invite === "string" ? body.invite : "",
        conversationId: typeof body.conversationId === "string" ? body.conversationId : "",
        apiKey: API_KEY
      });
      if (!result.ok) return json(res, result.code || 403, { error: "unavailable" });
      return json(res, 200, { ok: true, ready: Boolean(result.ready) });
    }

    if (req.method === "GET" && url.pathname === "/api/interview/recording-status") {
      const info = recordingForInvite(url.searchParams.get("invite") || "");
      if (!info || !info.allowed) return json(res, 403, { ready: false });
      return json(res, 200, { ready: Boolean(info.ready), expired: Boolean(info.expired), hostName: info.hostName || "" });
    }

    if (req.method === "GET" && url.pathname === "/api/interview/recording") {
      const info = recordingForInvite(url.searchParams.get("invite") || "");
      if (!info || !info.allowed || !info.ready || !info.file) return json(res, 403, { error: "unavailable" });
      const data = fs.readFileSync(info.file);
      res.writeHead(200, {
        "content-type": "audio/mpeg",
        "content-disposition": "attachment; filename=koralife-radio-interview.mp3",
        "cache-control": "no-store",
        "x-robots-tag": "noindex, nofollow",
        ...corsHeaders(req)
      });
      res.end(data);
      return;
    }

    if (req.method === "GET" && url.pathname === "/health") {
      return json(res, 200, { ok: true });
    }


    if (req.method === "POST" && url.pathname === "/api/interview/photo") {
      const inviteToken = String(req.headers["x-invite-token"] || "");
      const invite = findInvite(inviteToken);
      if (!invite || inviteStatus(invite) !== "valid") {
        return json(res, 403, { error: "invitation_required" });
      }
      const buf = await readBody(req, 2_500_000);
      const kind = detectImage(buf);
      if (!kind) return json(res, 400, { error: "unsupported_image" });
      let cleanBuf = buf;
      if (kind === "image/jpeg") cleanBuf = stripJpegMetadata(buf);
      if (kind === "image/png") cleanBuf = stripPngExif(buf);
      const photoId = crypto.randomBytes(8).toString("hex");
      photos.set(photoId, { buf: cleanBuf, type: kind, createdAt: Date.now() });
      return json(res, 200, { photoId });
    }

    if (req.method === "GET" && url.pathname === "/api/live-interview/current") {
      const info = currentInterview();
      const broadcast = activeBroadcast();
      if (info.photoUrl) info.photoUrl = publicBase(req) + info.photoUrl;
      info.hostAvatarUrl = publicBase(req) + (broadcast && broadcast.hostAvatar ? broadcast.hostAvatar : "/micah-hart.svg");
      return json(res, 200, info);
    }

    if (req.method === "GET" && url.pathname.startsWith("/api/live-interview/photo/")) {
      const photoId = url.pathname.slice("/api/live-interview/photo/".length);
      const photo = photos.get(photoId);
      if (!photo) return json(res, 404, { error: "missing" });
      res.writeHead(200, {
        "content-type": photo.type,
        "cache-control": "no-store",
        "x-robots-tag": "noindex, nofollow",
        "access-control-allow-origin": "*",
        ...corsHeaders(req)
      });
      res.end(photo.buf);
      return;
    }

    if (req.method === "POST" && url.pathname === "/api/interview/start") {
      const now = Date.now();
      while (starts.length && now - starts[0] > 60 * 60 * 1000) starts.shift();
      if (starts.length >= 20) return json(res, 429, { error: "busy" });
      const raw = await readBody(req, 8000);
      let body = {};
      try { body = JSON.parse(raw.toString("utf8") || "{}"); } catch { body = {}; }
      const inviteToken = typeof body.invite === "string" ? body.invite : "";
      const invite = findInvite(inviteToken);
      if (!invite || inviteStatus(invite) !== "valid") {
        return json(res, 403, { error: "invitation_required" });
      }
      const host = hostFor(invite);
      const guestName = clean(body.guestName, 80) || invite.guestName;
      const guestTopic = host.id === "grace_studio"
        ? (invite.topic || clean(body.guestTopic, 300))
        : clean(body.guestTopic, 120) || invite.topic;
      const shareLive = body.shareLive !== false;
      const broadcastConsent = body.broadcastConsent === true;
      const photoId = typeof body.photoId === "string" && photos.has(body.photoId) && broadcastConsent ? body.photoId : null;
      const urlSigned = await signedUrl(host);
      const plan = host.id === "grace_studio" ? studioPlan(await studioDuration(host, API_KEY)) : null;
      if (!markInviteUsed(inviteToken)) {
        return json(res, 403, { error: "invitation_required" });
      }
      starts.push(now);
      let broadcastId = null;
      let broadcastKey = null;
      if (shareLive) {
        broadcastId = crypto.randomBytes(8).toString("hex");
        broadcastKey = crypto.randomBytes(16).toString("hex");
        broadcasts.set(broadcastId, {
          key: broadcastKey,
          live: true,
          chunks: [],
          nextSeq: 0,
          updatedAt: now,
          guestName,
          guestTopic,
          photoId,
          hostName: host.name,
          hostAvatar: host.avatar,
          hostId: host.id,
          plan,
          startedAt: now
        });
      }
      let controlId = broadcastId;
      let controlKey = broadcastKey;
      if (plan && !shareLive) {
        for (const [id, c] of privateControls) {
          if (Date.now() - c.updatedAt > 60 * 60 * 1000) privateControls.delete(id);
        }
        controlId = crypto.randomBytes(8).toString("hex");
        controlKey = crypto.randomBytes(16).toString("hex");
        privateControls.set(controlId, { key: controlKey, live: true, hostId: host.id, plan, updatedAt: now, startedAt: now, nextSeq: 0 });
      }
      return json(res, 200, {
        signedUrl: urlSigned,
        guestName,
        guestTopic,
        broadcastId,
        broadcastKey,
        host: host.id,
        hostName: host.name,
        ...(host.id === "grace_studio" ? {
          studio: { ...plan, controlId, controlKey },
          dynamicVariables: { ...briefingVariables({
            name: guestName,
            title: invite.guestTitle,
            bio: invite.guestBio,
            topic: guestTopic,
            talkingPoints: invite.talkingPoints
          }), interview_minutes: String(Math.round(plan.durationSeconds / 60)),
          sponsor_break_enabled: plan.sponsorBreak ? "yes" : "no" }
        } : {})
      });
    }

    if (req.method === "POST" && url.pathname === "/api/live/chunk") {
      const id = url.searchParams.get("id") || "";
      const key = req.headers["x-broadcast-key"];
      const b = broadcasts.get(id);
      if (!b || key !== b.key) return json(res, 403, { error: "forbidden" });
      const buf = await readBody(req, 400000);
      if (b.hostId === "grace_studio" && !b.live) return json(res, 409, { error: "ended" });
      const seq = b.nextSeq++;
      b.chunks.push({ seq, buf, at: Date.now() });
      if (b.chunks.length > 180) b.chunks.splice(0, b.chunks.length - 180);
      b.live = true;
      b.updatedAt = Date.now();
      return json(res, 200, { seq });
    }

    if (req.method === "POST" && url.pathname === "/api/live/end") {
      const id = url.searchParams.get("id") || "";
      const key = req.headers["x-broadcast-key"];
      const b = broadcasts.get(id);
      if (!b || key !== b.key) return json(res, 403, { error: "forbidden" });
      if (b.live && b.hostId === "grace_studio") {
        b.endingJingle = nextJingle();
        lastEndedStudio = { broadcastId: id, jingle: b.endingJingle, finalSeq: b.nextSeq - 1, endedAt: Date.now() };
        recentEndedStudio.push(lastEndedStudio);
        if (recentEndedStudio.length > 10) recentEndedStudio.shift();
        if (b.sponsorBreak) b.sponsorBreak.active = false;
      }
      b.live = false;
      b.updatedAt = Date.now();
      return json(res, 200, { ok: true });
    }

    if (req.method === "POST" && url.pathname === "/api/live/break") {
      const id = url.searchParams.get("id") || "";
      const key = req.headers["x-broadcast-key"];
      const b = broadcasts.get(id) || privateControls.get(id);
      if (!b || key !== b.key) return json(res, 403, { error: "forbidden" });
      if (!b.live || b.hostId !== "grace_studio" || !b.plan?.sponsorBreak) return json(res, 409, { error: "break_unavailable" });
      const action = url.searchParams.get("action");
      if (action === "begin") {
        if (b.sponsorBreak) return json(res, 200, { sponsorBreak: publicBreak(b) });
        if (b.breakPending) return json(res, 409, { error: "break_pending" });
        // Allow a small margin around the midpoint, but never an early commercial.
        if (Date.now() - b.startedAt < (b.plan.midpointSeconds - 30) * 1000) return json(res, 409, { error: "too_early" });
        b.breakPending = true;
        let ad;
        try { ad = await nextAd(); } finally { b.breakPending = false; }
        if (!b.live) return json(res, 409, { error: "ended" });
        b.sponsorBreak = { active: Boolean(ad), ad, startedAt: Date.now(), startSeq: b.nextSeq - 1, resumeSeq: null };
        return json(res, 200, { sponsorBreak: publicBreak(b) });
      }
      if (action === "end") {
        if (b.sponsorBreak && b.sponsorBreak.active) {
          b.sponsorBreak.active = false;
          b.sponsorBreak.resumeSeq = b.nextSeq;
          b.updatedAt = Date.now();
        }
        return json(res, 200, { sponsorBreak: publicBreak(b) });
      }
      return json(res, 400, { error: "action" });
    }

    if (req.method === "GET" && url.pathname === "/api/live/status") {
      const b = activeBroadcast();
      const base = publicBase(req);
      return json(res, 200, {
        live: Boolean(b),
        broadcastId: b ? [...broadcasts.entries()].find(([, v]) => v === b)?.[0] : null,
        latestSeq: b && b.chunks.length ? b.chunks[b.chunks.length - 1].seq : -1,
        guestName: b ? b.guestName : "",
        hostId: b ? (b.hostId || null) : null,
        sponsorBreak: b ? publicBreak(b) : null,
        recentEnded: recentEndedStudio.map(x => ({ ...x, jingle: publicJingle(x.jingle, base), alternatives: jinglePool().map(j => publicJingle(j, base)) })),
        ended: lastEndedStudio ? {
          ...lastEndedStudio,
          jingle: publicJingle(lastEndedStudio.jingle, base),
          alternatives: jinglePool().map(j => publicJingle(j, base))
        } : null
      });
    }

    if (req.method === "GET" && url.pathname === "/api/live/chunk") {
      const id = url.searchParams.get("id") || "";
      const seq = Number(url.searchParams.get("seq"));
      const b = broadcasts.get(id);
      if (!b) return json(res, 404, { error: "missing" });
      const chunk = b.chunks.find((c) => c.seq === seq);
      if (!chunk) {
        res.writeHead(204, { "cache-control": "no-store", "x-robots-tag": "noindex, nofollow", ...corsHeaders(req) });
        res.end();
        return;
      }
      res.writeHead(200, {
        "content-type": "audio/wav",
        "cache-control": "no-store",
        "x-robots-tag": "noindex, nofollow",
        ...corsHeaders(req)
      });
      res.end(chunk.buf);
      return;
    }

    if (req.method === "GET" || req.method === "HEAD") return serveStatic(req, res, url.pathname);
    json(res, 405, { error: "method" });
  } catch (err) {
    json(res, 503, { error: "unavailable" });
  }
});

server.listen(PORT, () => {
  console.log("koralife interview preview listening");
});
