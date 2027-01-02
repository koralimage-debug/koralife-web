import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  createInvite, listInvites, revokeInvite, ownerAuthorized, passwordOk, ownerEnabled,
  loginAllowed, noteLogin, createOwnerSession, clearOwnerSession, OWNER_COOKIE,
  guestPageBase, inviteMessage, parseEtLocal
} from "./invites.mjs";
import { listRecordings, recordingFileForOwner } from "./recordings.mjs";
import { validHost, hostFor } from "./hosts.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function send(res, status, body, headers = {}, type = "application/json; charset=utf-8") {
  const data = typeof body === "string" || Buffer.isBuffer(body) ? body : JSON.stringify(body);
  res.writeHead(status, {
    "content-type": type,
    "cache-control": "no-store",
    "x-robots-tag": "noindex, nofollow",
    ...headers
  });
  res.end(data);
}

function readJson(req, limit = 8000) {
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
    req.on("end", () => {
      try { resolve(JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}")); }
      catch { resolve({}); }
    });
    req.on("error", reject);
  });
}

function clean(value, max) {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u001f]/g, " ").trim().slice(0, max);
}

function cookieHeader(req, value, maxAge) {
  const host = String(req.headers.host || "");
  const secure = /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host) ? "" : "; Secure";
  return OWNER_COOKIE + "=" + value + "; Path=/owner/interviews; HttpOnly; SameSite=Strict; Max-Age=" + maxAge + secure;
}

export async function handleOwner(req, res, url, controls) {
  if ((req.method === "GET" || req.method === "HEAD") && url.pathname === "/owner/interviews") {
    const html = fs.readFileSync(path.join(__dirname, "owner-page.html"));
    return send(res, 200, html, {}, "text/html; charset=utf-8");
  }
  if ((req.method === "GET" || req.method === "HEAD") && url.pathname === "/owner/interviews/app.js") {
    const js = fs.readFileSync(path.join(__dirname, "owner-app.js"));
    return send(res, 200, js, {}, "text/javascript; charset=utf-8");
  }
  if (req.method === "POST" && url.pathname === "/owner/interviews/login") {
    if (!ownerEnabled) return send(res, 503, { error: "unavailable" });
    if (!loginAllowed(req)) return send(res, 429, { error: "too_many" });
    const body = await readJson(req);
    const ok = passwordOk(body.password);
    noteLogin(req, ok);
    if (!ok) return send(res, 401, { error: "unauthorized" });
    const cookie = createOwnerSession();
    return send(res, 200, { ok: true }, { "Set-Cookie": cookieHeader(req, cookie, 8 * 60 * 60) });
  }
  if (req.method === "POST" && url.pathname === "/owner/interviews/logout") {
    clearOwnerSession(req);
    return send(res, 200, { ok: true }, { "Set-Cookie": cookieHeader(req, "", 0) });
  }
  if (!ownerAuthorized(req)) return send(res, 401, { error: "unauthorized" });

  if (req.method === "GET" && url.pathname === "/owner/interviews/list") {
    return send(res, 200, { invites: listInvites(), controls: controls ? controls.get() : null });
  }
  if (req.method === "POST" && url.pathname === "/owner/interviews/create") {
    const body = await readJson(req, 20000);
    const guestName = clean(body.guestName, 80);
    const guestEmail = clean(body.guestEmail, 120);
    const topic = clean(body.topic, body.host === "grace_studio" ? 300 : 120);
    const guestTitle = clean(body.guestTitle, 160);
    const guestBio = clean(body.guestBio, 2000);
    let rawPoints = body.talkingPoints ?? [];
    if (typeof rawPoints === "string") rawPoints = rawPoints.split(/\r?\n/);
    const pointsValid = Array.isArray(rawPoints) && rawPoints.every(p => typeof p === "string");
    const talkingPoints = pointsValid ? rawPoints.map(p => clean(p, 300)).filter(Boolean) : [];
    const scheduledAt = parseEtLocal(body.scheduled);
    if (!guestName || !guestEmail || !guestEmail.includes("@") || !scheduledAt || !validHost(body.host) || !pointsValid || talkingPoints.length > 5) {
      return send(res, 400, { error: "bad_request" });
    }
    const { invite, token } = createInvite({ guestName, guestEmail, topic, scheduledAt, host: body.host, guestTitle, guestBio, talkingPoints });
    const link = guestPageBase().replace(/\/$/, "") + "/?invite=" + encodeURIComponent(token);
    return send(res, 200, {
      invite: {
        id: invite.id,
        host: hostFor(invite).id,
        guestName: invite.guestName,
        guestEmail: invite.guestEmail,
        topic: invite.topic,
        guestTitle: invite.guestTitle,
        guestBio: invite.guestBio,
        talkingPoints: invite.talkingPoints,
        scheduledLabel: invite.scheduledLabel
      },
      link,
      message: inviteMessage(invite, link)
    });
  }
  if (req.method === "POST" && url.pathname === "/owner/interviews/revoke") {
    const body = await readJson(req);
    const invite = revokeInvite(String(body.id || ""));
    if (!invite) return send(res, 404, { error: "missing" });
    return send(res, 200, { ok: true });
  }
  if (req.method === "POST" && url.pathname === "/owner/interviews/pause") {
    if (controls) controls.pause();
    return send(res, 200, { ok: true, paused: true });
  }
  if (req.method === "POST" && url.pathname === "/owner/interviews/resume") {
    if (controls) controls.resume();
    return send(res, 200, { ok: true, paused: false });
  }

  if (req.method === "GET" && url.pathname === "/owner/interviews/recordings") {
    return send(res, 200, { recordings: listRecordings() });
  }
  if (req.method === "GET" && url.pathname.startsWith("/owner/interviews/recording/")) {
    const id = url.pathname.slice("/owner/interviews/recording/".length);
    const item = recordingFileForOwner(id);
    if (!item) return send(res, 404, { error: "missing" });
    const data = fs.readFileSync(item.file);
    return send(res, 200, data, { "content-disposition": "attachment; filename=koralife-radio-interview.mp3" }, "audio/mpeg");
  }

  return send(res, 404, { error: "missing" });
}
