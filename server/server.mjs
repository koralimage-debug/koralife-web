import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC = path.join(__dirname, "..", "public");
const AGENT_ID = "agent_2401mb1p61mqf34vcmb7r7hc5wrq";
const PORT = Number(process.env.PORT || 10000);
const API_KEY = process.env.KORALIFE_VOICE_KEY || "";

const broadcasts = new Map();
const starts = [];

let currentReq = null;

function corsHeaders(req) {
  const origin = req && req.headers.origin;
  if (!origin) return {};
  const ok = origin === "http://127.0.0.1:18080" || origin === "http://localhost:18080" || /^https:\/\/koralife-interview-[a-z0-9-]+\.onrender\.com$/.test(origin);
  if (!ok) return {};
  return {
    "access-control-allow-origin": origin,
    "access-control-allow-methods": "GET, POST, OPTIONS",
    "access-control-allow-headers": "content-type, x-broadcast-key",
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
    if (Date.now() - b.updatedAt > 12000) continue;
    if (!best || b.updatedAt > best.updatedAt) best = b;
  }
  return best;
}

async function signedUrl() {
  if (!API_KEY) throw new Error("missing_key");
  const response = await fetch(
    "https://api.elevenlabs.io/v1/convai/conversation/get-signed-url?agent_id=" + encodeURIComponent(AGENT_ID),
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
    if (req.method === "GET" && url.pathname === "/health") {
      return json(res, 200, { ok: true });
    }

    if (req.method === "POST" && url.pathname === "/api/interview/start") {
      const now = Date.now();
      while (starts.length && now - starts[0] > 60 * 60 * 1000) starts.shift();
      if (starts.length >= 20) return json(res, 429, { error: "busy" });
      const raw = await readBody(req, 4000);
      let body = {};
      try { body = JSON.parse(raw.toString("utf8") || "{}"); } catch { body = {}; }
      const guestName = clean(body.guestName, 80);
      const guestTopic = clean(body.guestTopic, 120);
      const shareLive = body.shareLive !== false;
      const urlSigned = await signedUrl();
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
          guestTopic
        });
      }
      return json(res, 200, {
        signedUrl: urlSigned,
        guestName,
        guestTopic,
        broadcastId,
        broadcastKey
      });
    }

    if (req.method === "POST" && url.pathname === "/api/live/chunk") {
      const id = url.searchParams.get("id") || "";
      const key = req.headers["x-broadcast-key"];
      const b = broadcasts.get(id);
      if (!b || key !== b.key) return json(res, 403, { error: "forbidden" });
      const buf = await readBody(req, 400000);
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
      b.live = false;
      b.updatedAt = Date.now();
      return json(res, 200, { ok: true });
    }

    if (req.method === "GET" && url.pathname === "/api/live/status") {
      const b = activeBroadcast();
      return json(res, 200, {
        live: Boolean(b),
        broadcastId: b ? [...broadcasts.entries()].find(([, v]) => v === b)?.[0] : null,
        latestSeq: b && b.chunks.length ? b.chunks[b.chunks.length - 1].seq : -1,
        guestName: b ? b.guestName : ""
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
