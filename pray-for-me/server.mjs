// Koralife Radio Atlanta - Pray for Me morning call-in (preview server).
// Serves the Koralife preview site and the private call-in API and owner queue.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const DATA = process.env.PRAY_DATA_DIR || path.join(__dirname, "data");
const AUDIO_DIR = path.join(DATA, "audio");
const STORE = path.join(DATA, "queue.json");
const PORT = Number(process.env.PORT || 10000);
const VOICE_KEY = process.env.KORALIFE_VOICE_KEY || "";
const AGENT_ID = process.env.PRAY_AGENT_ID || "agent_3101mb24tfgpfxjsf3wnebdwx6r1";
const OWNER_PASSWORD = process.env.PRAY_OWNER_PASSWORD || "";
const SHOW_START = 7, SHOW_END = 9;
const TZ = "America/New_York";

fs.mkdirSync(AUDIO_DIR, { recursive: true });

// ---------- storage (private) ----------
let db = { items: [], settings: { screening: true, forceOpen: false } };
try { db = { ...db, ...JSON.parse(fs.readFileSync(STORE, "utf8")) }; } catch {}
function save() {
  try { fs.writeFileSync(STORE + ".tmp", JSON.stringify(db)); fs.renameSync(STORE + ".tmp", STORE); } catch {}
}

// ---------- time ----------
const fmt = new Intl.DateTimeFormat("en-US", { timeZone: TZ, hour: "2-digit", minute: "2-digit", hourCycle: "h23", weekday: "short", month: "short", day: "numeric" });
function etParts(ms = Date.now()) {
  const p = {};
  for (const x of fmt.formatToParts(new Date(ms))) if (x.type !== "literal") p[x.type] = x.value;
  return p;
}
function etLabel(ms) {
  const p = etParts(ms);
  return `${p.weekday}, ${p.month} ${Number(p.day)}, ${Number(p.hour) % 12 || 12}:${p.minute} ${Number(p.hour) < 12 ? "AM" : "PM"} ET`;
}
function showOpen() {
  if (db.settings.forceOpen) return true;
  const h = Number(etParts().hour) % 24;
  return h >= SHOW_START && h < SHOW_END;
}

// ---------- helpers ----------
const sessions = new Map(); // owner cookie -> expiry
const callTokens = new Map(); // call id -> {token, expires}
const loginFails = new Map();

function clean(v, max) {
  if (typeof v !== "string") return "";
  return v.replace(/[\u0000-\u001f]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
}
function firstNameOnly(v) {
  const s = clean(v, 60).replace(/[^\p{L}\p{M}' -]/gu, "").trim();
  return (s.split(" ")[0] || "").slice(0, 20);
}
function readBody(req, limit) {
  return new Promise((resolve, reject) => {
    const chunks = []; let size = 0;
    req.on("data", c => { size += c.length; if (size > limit) { reject(new Error("too_large")); req.destroy(); return; } chunks.push(c); });
    req.on("end", () => resolve(Buffer.concat(chunks)));
    req.on("error", reject);
  });
}
async function readJson(req, limit = 8000) {
  const raw = await readBody(req, limit);
  try { return JSON.parse(raw.toString("utf8") || "{}"); } catch { return {}; }
}
function cors(req) {
  const o = req.headers.origin;
  if (!o) return {};
  const ok = /^https:\/\/koralife(-[a-z0-9-]+)?\.onrender\.com$/.test(o) || /^https:\/\/(www\.)?koralife\.org$/.test(o) || o === "capacitor://localhost" || o === "https://localhost" || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(o);
  if (!ok) return {};
  return { "access-control-allow-origin": o, "access-control-allow-methods": "GET, POST, OPTIONS", "access-control-allow-headers": "content-type, x-call-token", "vary": "origin" };
}
function json(req, res, status, body, extra = {}) {
  const data = JSON.stringify(body);
  res.writeHead(status, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex, nofollow", ...cors(req), ...extra });
  res.end(data);
}
function cookies(req) {
  const out = {};
  for (const part of String(req.headers.cookie || "").split(";")) {
    const i = part.indexOf("="); if (i > 0) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  }
  return out;
}
function isOwner(req) {
  const c = cookies(req).koralife_pray_owner;
  if (!c) return false;
  const exp = sessions.get(c);
  if (!exp || exp < Date.now()) { sessions.delete(c); return false; }
  return true;
}
function sameSecret(a, b) {
  const x = crypto.createHash("sha256").update(String(a)).digest();
  const y = crypto.createHash("sha256").update(String(b)).digest();
  return crypto.timingSafeEqual(x, y);
}
function clientIp(req) {
  return String(req.headers["x-forwarded-for"] || "").split(",").pop().trim() || req.socket.remoteAddress || "";
}

// ---------- safety screening ----------
const CRISIS = [
  /\bkill(ing)? myself\b/i, /\bsuicid/i, /\bend(ing)? (my|it all|my life)\b/i, /\bwant(ed)? to die\b/i,
  /\bdon'?t want to (live|be here|go on)\b/i, /\bhurt(ing)? myself\b/i, /\bharm(ing)? myself\b/i, /\bself[- ]harm/i,
  /\bno reason to live\b/i, /\bbetter off dead\b/i, /\btake my (own )?life\b/i, /\boverdose\b/i,
  /\babus(e|ed|ing|ive)\b/i, /\bhits? me\b/i, /\bbeats? me\b/i, /\bbeating me\b/i, /\bdomestic violence\b/i,
  /\bafraid (of|for) my (life|safety)\b/i, /\bin danger\b/i, /\bthreaten(s|ed|ing)? (to kill|me)\b/i, /\bmolest/i, /\braped?\b/i
];
const PHONE = /(\+?\d[\d\s().-]{6,}\d)/g;
const ADDRESS = /\b\d{1,6}\s+[A-Za-z0-9.' ]{2,40}\s(street|st|avenue|ave|road|rd|drive|dr|lane|ln|boulevard|blvd|court|ct|way|place|pl)\b\.?/gi;
function callerText(transcript) {
  return (transcript || []).filter(t => t.role === "user").map(t => t.message || "").join(" ");
}
function detectCrisis(text) { return CRISIS.some(r => r.test(text || "")); }
function redact(text) {
  return String(text || "").replace(PHONE, "[number removed]").replace(ADDRESS, "[address removed]");
}

// ---------- voice conversation records (kept private) ----------
async function voiceGet(p, raw = false) {
  const r = await fetch("https://api.elevenlabs.io" + p, { headers: { "xi-api-key": VOICE_KEY }, signal: AbortSignal.timeout(20000) });
  if (!r.ok) return null;
  return raw ? Buffer.from(await r.arrayBuffer()) : r.json();
}
async function findConversation(item) {
  if (item.conversationId) return item.conversationId;
  const list = await voiceGet("/v1/convai/conversations?agent_id=" + encodeURIComponent(AGENT_ID) + "&page_size=30");
  const convs = (list && list.conversations) || [];
  const used = new Set(db.items.map(i => i.conversationId).filter(Boolean));
  const start = Math.floor(item.startedAt / 1000);
  const candidates = convs.filter(c => !used.has(c.conversation_id) && c.start_time_unix_secs >= start - 20 && c.start_time_unix_secs <= start + 600)
    .sort((a, b) => Math.abs(a.start_time_unix_secs - start) - Math.abs(b.start_time_unix_secs - start));
  for (const c of candidates) {
    const d = await voiceGet("/v1/convai/conversations/" + c.conversation_id);
    const vars = d && d.conversation_initiation_client_data && d.conversation_initiation_client_data.dynamic_variables;
    if (vars && vars.call_id === item.id) return c.conversation_id;
  }
  return null;
}
async function collectCall(item, attempt = 0) {
  try {
    const id = await findConversation(item);
    if (!id) throw new Error("not_found");
    const d = await voiceGet("/v1/convai/conversations/" + id);
    if (!d || d.status === "processing" || d.status === "in-progress") throw new Error("processing");
    item.conversationId = id;
    const transcript = (d.transcript || []).filter(t => t.message).map(t => ({ role: t.role, message: t.message, t: t.time_in_call_secs }));
    item.transcript = transcript.map(t => ({ ...t, message: redact(t.message) }));
    const caller = callerText(transcript);
    const agent = transcript.filter(t => t.role === "agent").map(t => t.message).join(" ");
    item.crisis = detectCrisis(caller) || /\b988\b/.test(agent);
    item.durationSeconds = d.metadata && d.metadata.call_duration_secs || null;
    item.credits = d.metadata && typeof d.metadata.cost === "number" ? d.metadata.cost : null;
    item.prayerEndedCorrectly = /in Jesus[’']?s? name,? we pray,?\s*Amen/i.test(agent);
    item.dailyPrayerInvite = /Koralife Daily Prayer/i.test(agent);
    item.stationSaid = /This is Koralife Radio Atlanta/i.test(agent);
    const audio = await voiceGet("/v1/convai/conversations/" + id + "/audio", true);
    if (audio && audio.length > 1000) {
      fs.writeFileSync(path.join(AUDIO_DIR, item.id + ".mp3"), audio);
      item.hasAudio = true;
    }
    item.status = item.crisis ? "care" : (db.settings.screening ? "pending" : "on_air");
    if (item.status === "on_air") item.onAirAt = Date.now();
    item.processedAt = Date.now();
    save();
  } catch (e) {
    if (attempt < 12) setTimeout(() => collectCall(item, attempt + 1), 10000);
    else { item.status = "pending"; item.note = "The recording is not available yet."; save(); }
  }
}

async function signedUrl() {
  if (!VOICE_KEY) throw new Error("missing_key");
  const r = await fetch("https://api.elevenlabs.io/v1/convai/conversation/get-signed-url?agent_id=" + encodeURIComponent(AGENT_ID), { headers: { "xi-api-key": VOICE_KEY }, signal: AbortSignal.timeout(10000) });
  if (!r.ok) throw new Error("signed_url_failed");
  const d = await r.json();
  if (!d || typeof d.signed_url !== "string" || !d.signed_url.startsWith("wss://")) throw new Error("signed_url_failed");
  return d.signed_url;
}

// ---------- written prayer requests: prepare a prayer in the prayer host voice ----------
async function prepareRequestPrayer(item) {
  if (!VOICE_KEY) throw new Error("missing_key");
  const name = item.firstName || "friend";
  const need = redact(item.request).slice(0, 400);
  const text = `${name}, thank you for sending your prayer request to Pray for Me on Koralife Radio Atlanta. We hear you, and we are standing with you. ` +
    `Father, in the name of Jesus, I lift ${name} before You now. You know every detail of this need: ${need} ` +
    `Lord, meet ${name} right there. Speak peace over every worry, and strength into every tired place. ` +
    `${name}, hear this today: you are not alone, and you are not forgotten. You will be fed by what your faith can carry, and you are backed by God through Jesus Christ. ` +
    `So lift up your head. This morning is not the end of your story. The Lord goes before you, and He will make a way. ` +
    `We pray this in Jesus' name we pray, Amen. ` +
    `If you want more prayers like this, tune in to Koralife Daily Prayer at Koralife dot org. This is Koralife Radio Atlanta.`;
  const r = await fetch("https://api.elevenlabs.io/v1/text-to-speech/JBFqnCBsd6RMkjVDRZzb?output_format=mp3_44100_128", {
    method: "POST", headers: { "xi-api-key": VOICE_KEY, "content-type": "application/json" },
    body: JSON.stringify({ text, model_id: "eleven_multilingual_v2", voice_settings: { stability: 0.4, similarity_boost: 0.8, style: 0.45 } }),
    signal: AbortSignal.timeout(60000)
  });
  if (!r.ok) throw new Error("voice_failed");
  const buf = Buffer.from(await r.arrayBuffer());
  fs.writeFileSync(path.join(AUDIO_DIR, item.id + ".mp3"), buf);
  item.hasAudio = true;
  item.prayerEndedCorrectly = true;
  item.dailyPrayerInvite = true;
  item.stationSaid = true;
  item.credits = Math.ceil(text.length);
  save();
}

// ---------- public views ----------
function publicItem(i) {
  return {
    id: i.id, type: i.type, firstName: i.firstName, status: i.status, createdAt: i.createdAt, createdLabel: etLabel(i.createdAt),
    request: i.request ? redact(i.request) : "", transcript: i.transcript || null, crisis: Boolean(i.crisis),
    hasAudio: Boolean(i.hasAudio), durationSeconds: i.durationSeconds || null,
    prayerEndedCorrectly: i.prayerEndedCorrectly ?? null, dailyPrayerInvite: i.dailyPrayerInvite ?? null, stationSaid: i.stationSaid ?? null,
    note: i.note || "", airedCount: i.airedCount || 0
  };
}
function onAirList() {
  return db.items.filter(i => i.status === "on_air" && i.hasAudio).sort((a, b) => (a.onAirAt || 0) - (b.onAirAt || 0));
}

// ---------- static ----------
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".mp3": "audio/mpeg", ".mp4": "video/mp4", ".json": "application/json; charset=utf-8", ".txt": "text/plain; charset=utf-8", ".ico": "image/x-icon", ".pdf": "application/pdf" };
function serveStatic(req, res, p) {
  let rel = decodeURIComponent(p);
  if (rel.endsWith("/")) rel += "index.html";
  const file = path.normalize(path.join(ROOT, rel));
  const priv = path.join(ROOT, "pray-for-me") + path.sep;
  if (!file.startsWith(ROOT + path.sep) || file.startsWith(priv) || file.includes(path.sep + ".git" + path.sep) || file.endsWith(path.sep + ".gitignore")) { res.writeHead(404, { "content-type": "text/plain" }); res.end("Not found"); return; }
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) { res.writeHead(404, { "content-type": "text/plain" }); res.end("Not found"); return; }
    const ext = path.extname(file);
    res.writeHead(200, { "content-type": TYPES[ext] || "application/octet-stream", "cache-control": "no-store", "x-robots-tag": "noindex, nofollow", "accept-ranges": "bytes" });
    if (req.method === "HEAD") return res.end();
    fs.createReadStream(file).pipe(res);
  });
}
function serveAudioFile(req, res, file) {
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) return json(req, res, 404, { error: "missing" });
    const headers = { "content-type": "audio/mpeg", "accept-ranges": "bytes", "cache-control": "no-store", "x-robots-tag": "noindex, nofollow", ...cors(req) };
    const m = /^bytes=(\d*)-(\d*)$/.exec(String(req.headers.range || ""));
    if (m && (m[1] || m[2])) {
      let start = m[1] ? Number(m[1]) : Math.max(0, st.size - Number(m[2]));
      let end = m[1] && m[2] ? Math.min(Number(m[2]), st.size - 1) : st.size - 1;
      if (start >= st.size) { res.writeHead(416, { "content-range": `bytes */${st.size}` }); return res.end(); }
      res.writeHead(206, { ...headers, "content-range": `bytes ${start}-${end}/${st.size}`, "content-length": end - start + 1 });
      if (req.method === "HEAD") return res.end();
      return fs.createReadStream(file, { start, end }).pipe(res);
    }
    res.writeHead(200, { ...headers, "content-length": st.size });
    if (req.method === "HEAD") return res.end();
    fs.createReadStream(file).pipe(res);
  });
}
function serveOwnerPage(res, name, type) {
  const file = path.join(__dirname, name);
  res.writeHead(200, { "content-type": type, "cache-control": "no-store", "x-robots-tag": "noindex, nofollow" });
  fs.createReadStream(file).pipe(res);
}

const starts = [];
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || "/", "http://localhost");
  const p = url.pathname;
  try {
    if (req.method === "OPTIONS") { res.writeHead(204, { ...cors(req) }); return res.end(); }
    if (p === "/health") return json(req, res, 200, { ok: true });

    // ----- caller API -----
    if (p === "/api/pray-for-me/counts" && req.method === "GET") {
      // Counts only, for the owner dashboard card. No names or recordings.
      return json(req, res, 200, {
        calls: db.items.filter(i => i.type === "call").length,
        requests: db.items.filter(i => i.type === "request").length,
        waiting: db.items.filter(i => ["pending", "care", "processing"].includes(i.status)).length,
        onAir: db.items.filter(i => i.status === "on_air").length
      });
    }

    if (p === "/api/pray-for-me/status" && req.method === "GET") {
      return json(req, res, 200, { open: showOpen(), hours: "7–9 AM ET", stationTime: etLabel(Date.now()) });
    }

    if (p === "/api/pray-for-me/call/start" && req.method === "POST") {
      const body = await readJson(req);
      if (body.consent !== true) return json(req, res, 400, { error: "consent_required" });
      const firstName = firstNameOnly(body.firstName);
      if (!firstName) return json(req, res, 400, { error: "first_name_required" });
      // On the preview, a preview clock set inside the morning show also opens the line.
      if (!showOpen() && body.previewMorning !== true) return json(req, res, 409, { error: "closed" });
      const now = Date.now();
      while (starts.length && now - starts[0] > 3600000) starts.shift();
      if (starts.length >= 30) return json(req, res, 429, { error: "busy" });
      const signed = await signedUrl();
      starts.push(now);
      const id = crypto.randomBytes(8).toString("hex");
      const token = crypto.randomBytes(16).toString("hex");
      callTokens.set(id, { token, expires: now + 30 * 60000 });
      db.items.push({ id, type: "call", firstName, status: "in_call", createdAt: now, startedAt: now, consent: true });
      save();
      return json(req, res, 200, { callId: id, callToken: token, signedUrl: signed, firstName });
    }

    if (p === "/api/pray-for-me/call/end" && req.method === "POST") {
      const body = await readJson(req);
      const id = clean(body.callId, 32);
      const t = callTokens.get(id);
      if (!t || t.expires < Date.now() || req.headers["x-call-token"] !== t.token) return json(req, res, 403, { error: "forbidden" });
      const item = db.items.find(i => i.id === id);
      if (!item) return json(req, res, 404, { error: "missing" });
      if (typeof body.conversationId === "string" && /^[A-Za-z0-9_]{6,80}$/.test(body.conversationId)) item.conversationId = body.conversationId;
      if (item.status === "in_call") {
        item.status = "processing";
        item.endedAt = Date.now();
        save();
        setTimeout(() => collectCall(item), 4000);
      }
      return json(req, res, 200, { ok: true });
    }

    if (p === "/api/pray-for-me/request" && req.method === "POST") {
      const body = await readJson(req);
      if (body.consent !== true) return json(req, res, 400, { error: "consent_required" });
      const firstName = firstNameOnly(body.firstName);
      const request = clean(body.request, 600);
      if (!firstName) return json(req, res, 400, { error: "first_name_required" });
      if (request.length < 3) return json(req, res, 400, { error: "request_required" });
      const crisis = detectCrisis(request);
      const item = { id: crypto.randomBytes(8).toString("hex"), type: "request", firstName, request: redact(request), status: crisis ? "care" : "pending", crisis, createdAt: Date.now(), consent: true };
      db.items.push(item);
      save();
      return json(req, res, 200, { ok: true, care: crisis });
    }

    // ----- on-air feed for the preview radio (approved items only) -----
    if (p === "/api/pray-for-me/on-air" && req.method === "GET") {
      const open = showOpen() || url.searchParams.get("previewMorning") === "1";
      const items = open ? onAirList().map(i => ({ id: i.id, firstName: i.firstName, audio: "/api/pray-for-me/air/" + i.id + ".mp3" })) : [];
      return json(req, res, 200, { open, segment: open ? "Pray for Me" : null, items });
    }
    if (p.startsWith("/api/pray-for-me/air/") && (req.method === "GET" || req.method === "HEAD")) {
      const id = p.slice("/api/pray-for-me/air/".length).replace(/\.mp3$/, "");
      const item = db.items.find(i => i.id === id);
      if (!item || item.status !== "on_air" || !item.hasAudio || !(showOpen() || url.searchParams.get("previewMorning") === "1")) return json(req, res, 404, { error: "missing" });
      return serveAudioFile(req, res, path.join(AUDIO_DIR, item.id + ".mp3"));
    }
    if (p === "/api/pray-for-me/aired" && req.method === "POST") {
      const body = await readJson(req);
      const item = db.items.find(i => i.id === clean(body.id, 32));
      if (item && item.status === "on_air") { item.airedCount = (item.airedCount || 0) + 1; item.lastAiredAt = Date.now(); save(); }
      return json(req, res, 200, { ok: true });
    }

    // ----- owner queue -----
    if (p === "/owner/pray-for-me" || p === "/owner/pray-for-me/") {
      if (req.method !== "GET") return json(req, res, 405, { error: "method" });
      return serveOwnerPage(res, "owner.html", "text/html; charset=utf-8");
    }
    if (p === "/owner/pray-for-me/app.js") return serveOwnerPage(res, "owner.js", "text/javascript; charset=utf-8");
    if (p === "/owner/pray-for-me/login" && req.method === "POST") {
      const ip = clientIp(req);
      const f = loginFails.get(ip) || { n: 0, until: 0 };
      if (f.until > Date.now()) return json(req, res, 429, { error: "too_many_attempts" });
      const body = await readJson(req);
      let valid = Boolean(OWNER_PASSWORD) && typeof body.password === "string" && sameSecret(body.password, OWNER_PASSWORD);
      if (!valid && !OWNER_PASSWORD && typeof body.password === "string" && body.password.length > 0 && body.password.length <= 1024) {
        // Use the same owner password as the Koralife Radio owner dashboard.
        try {
          const check = await fetch("https://koralife-staging.onrender.com/owner/radio/login", {
            method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ token: body.password }), signal: AbortSignal.timeout(15000)
          });
          valid = check.status === 200;
        } catch { valid = false; }
      }
      if (!valid) {
        f.n++; if (f.n >= 6) { f.until = Date.now() + 15 * 60000; f.n = 0; }
        loginFails.set(ip, f);
        return json(req, res, 401, { error: "unauthorized" });
      }
      loginFails.delete(ip);
      const c = crypto.randomBytes(24).toString("hex");
      sessions.set(c, Date.now() + 12 * 3600000);
      const secure = /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(String(req.headers.host || "")) ? "" : "; Secure";
      return json(req, res, 200, { ok: true }, { "set-cookie": `koralife_pray_owner=${c}; Path=/owner/pray-for-me; HttpOnly; SameSite=Strict; Max-Age=43200${secure}` });
    }
    if (p.startsWith("/owner/pray-for-me/")) {
      if (!isOwner(req)) return json(req, res, 401, { error: "unauthorized" });
      if (p === "/owner/pray-for-me/queue" && req.method === "GET") {
        const items = db.items.filter(i => i.status !== "in_call" || Date.now() - i.startedAt < 15 * 60000).map(publicItem).sort((a, b) => b.createdAt - a.createdAt);
        const counts = {
          calls: db.items.filter(i => i.type === "call").length,
          requests: db.items.filter(i => i.type === "request").length,
          waiting: db.items.filter(i => i.status === "pending" || i.status === "care" || i.status === "processing").length,
          onAir: db.items.filter(i => i.status === "on_air").length,
          dropped: db.items.filter(i => i.status === "dropped").length
        };
        return json(req, res, 200, { items, counts, settings: db.settings, open: showOpen(), stationTime: etLabel(Date.now()) });
      }
      if (p === "/owner/pray-for-me/audio" && (req.method === "GET" || req.method === "HEAD")) {
        const item = db.items.find(i => i.id === (url.searchParams.get("id") || ""));
        if (!item || !item.hasAudio) return json(req, res, 404, { error: "missing" });
        return serveAudioFile(req, res, path.join(AUDIO_DIR, item.id + ".mp3"));
      }
      if (p === "/owner/pray-for-me/action" && req.method === "POST") {
        const body = await readJson(req);
        const action = clean(body.action, 20);
        if (action === "screening" || action === "forceOpen") {
          db.settings[action] = body.value === true; save();
          return json(req, res, 200, { ok: true, settings: db.settings });
        }
        const item = db.items.find(i => i.id === clean(body.id, 32));
        if (!item) return json(req, res, 404, { error: "missing" });
        if (action === "prepare") {
          if (item.type !== "request") return json(req, res, 400, { error: "not_a_request" });
          if (!item.hasAudio) await prepareRequestPrayer(item);
          save();
          return json(req, res, 200, { ok: true, item: publicItem(item) });
        }
        if (action === "refresh" && item.type === "call") {
          item.status = "processing"; save();
          collectCall(item);
          return json(req, res, 200, { ok: true });
        }
        if (action === "on_air") {
          if (!item.hasAudio) return json(req, res, 409, { error: "no_audio" });
          item.status = "on_air"; item.onAirAt = Date.now(); save();
          return json(req, res, 200, { ok: true, item: publicItem(item) });
        }
        if (action === "off_air") {
          item.status = "pending"; save();
          return json(req, res, 200, { ok: true, item: publicItem(item) });
        }
        if (action === "drop") {
          item.status = "dropped"; item.droppedAt = Date.now(); save();
          return json(req, res, 200, { ok: true, item: publicItem(item) });
        }
        return json(req, res, 400, { error: "bad_action" });
      }
      return json(req, res, 404, { error: "not_found" });
    }

    if (p.startsWith("/api/pray-for-me/")) return json(req, res, 404, { error: "not_found" });
    if (p.startsWith("/pray-for-me/data")) { res.writeHead(404); return res.end("Not found"); }
    if (req.method === "GET" || req.method === "HEAD") return serveStatic(req, res, p);
    return json(req, res, 405, { error: "method" });
  } catch (e) {
    if (!res.headersSent) json(req, res, 503, { error: "unavailable" }); else res.end();
  }
});

// Calls that never reported an end are collected after 15 minutes.
setInterval(() => {
  for (const i of db.items) {
    if (i.status === "in_call" && Date.now() - i.startedAt > 15 * 60000) { i.status = "processing"; save(); collectCall(i); }
  }
}, 60000).unref();


// Restore finished calls from the private voice records if the preview restarted and its queue was cleared.
async function restoreCalls() {
  if (!VOICE_KEY) return;
  try {
    const list = await voiceGet("/v1/convai/conversations?agent_id=" + encodeURIComponent(AGENT_ID) + "&page_size=30");
    const known = new Set(db.items.map(i => i.conversationId).filter(Boolean));
    for (const c of ((list && list.conversations) || []).slice().reverse()) {
      if (known.has(c.conversation_id) || c.status !== "done") continue;
      const d = await voiceGet("/v1/convai/conversations/" + c.conversation_id);
      if (!d) continue;
      const vars = (d.conversation_initiation_client_data && d.conversation_initiation_client_data.dynamic_variables) || {};
      const transcript = (d.transcript || []).filter(t => t.message).map(t => ({ role: t.role, message: t.message, t: t.time_in_call_secs }));
      if (!transcript.some(t => t.role === "user")) continue;
      const agent = transcript.filter(t => t.role === "agent").map(t => t.message).join(" ");
      const crisis = detectCrisis(callerText(transcript)) || /\b988\b/.test(agent);
      const id = typeof vars.call_id === "string" && /^[a-f0-9]{16}$/.test(vars.call_id) && !db.items.some(i => i.id === vars.call_id) ? vars.call_id : crypto.randomBytes(8).toString("hex");
      const startedAt = (c.start_time_unix_secs || Math.floor(Date.now() / 1000)) * 1000;
      const item = {
        id, type: "call", firstName: firstNameOnly(vars.caller_name) || "Friend", status: crisis ? "care" : "pending", crisis,
        createdAt: startedAt, startedAt, conversationId: c.conversation_id, consent: true,
        transcript: transcript.map(t => ({ ...t, message: redact(t.message) })),
        durationSeconds: (d.metadata && d.metadata.call_duration_secs) || null,
        prayerEndedCorrectly: /in Jesus[\u2019']?s? name,? we pray,?\s*Amen/i.test(agent),
        dailyPrayerInvite: /Koralife Daily Prayer/i.test(agent),
        stationSaid: /This is Koralife Radio Atlanta/i.test(agent)
      };
      const audio = await voiceGet("/v1/convai/conversations/" + c.conversation_id + "/audio", true);
      if (audio && audio.length > 1000) { fs.writeFileSync(path.join(AUDIO_DIR, id + ".mp3"), audio); item.hasAudio = true; }
      db.items.push(item);
    }
    save();
  } catch {}
}
restoreCalls();

server.listen(PORT, () => console.log("Koralife Pray for Me preview listening"));
