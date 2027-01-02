import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const dir = path.dirname(fileURLToPath(import.meta.url));
const STATION = "https://koralife.org/";
const snapshot = JSON.parse(fs.readFileSync(path.join(dir, "station-inserts.json"), "utf8"));
const rotationFile = path.join(path.dirname(process.env.INVITE_STORE || path.join(dir, "..", "data", "invites.json")), "insert-rotation.json");

let rotation = { ad: -1, jingle: -1, lastAd: null, lastJingle: null };
try {
  const saved = JSON.parse(fs.readFileSync(rotationFile, "utf8"));
  rotation = { ...rotation, ...saved };
} catch {}

function save() {
  try {
    fs.mkdirSync(path.dirname(rotationFile), { recursive: true });
    fs.writeFileSync(rotationFile, JSON.stringify(rotation));
  } catch {}
}

function choose(pool, kind) {
  if (!pool.length) return null;
  const lastKey = kind === "ad" ? "lastAd" : "lastJingle";
  let index = (Number(rotation[kind]) + 1) % pool.length;
  if (!Number.isInteger(index) || index < 0) index = 0;
  const lastIndex = pool.findIndex((x) => x.id === rotation[lastKey]);
  if (lastIndex >= 0) index = (lastIndex + 1) % pool.length;
  if (pool.length > 1 && pool[index].id === rotation[lastKey]) index = (index + 1) % pool.length;
  rotation[kind] = index;
  rotation[lastKey] = pool[index].id;
  save();
  return { ...pool[index] };
}

let cached = null;
let cachedAt = 0;

async function ads() {
  if (cached && Date.now() - cachedAt < 60000) return cached;
  try {
    const r = await fetch(STATION + "radio-sponsors-catalog.js", { signal: AbortSignal.timeout(4000) });
    if (!r.ok) throw new Error("catalog");
    const source = await r.text();
    if (source.length > 200000) throw new Error("catalog");
    const match = /window\.KoralifeSponsorCatalog\s*=\s*/.exec(source);
    if (!match) throw new Error("catalog");
    const rest = source.slice(match.index + match[0].length).trim();
    const end = rest.lastIndexOf("}");
    const list = JSON.parse(rest.slice(0, end + 1)).ads;
    if (!Array.isArray(list)) throw new Error("catalog");
    cached = list;
    cachedAt = Date.now();
    return list;
  } catch {
    cached = snapshot.ads;
    cachedAt = Date.now() - 45000;
    return cached;
  }
}

export function activeAd(ad, now = Date.now()) {
  if (!ad || ad.approved !== true || !ad.id || !ad.sponsor || !ad.file || !(Number(ad.duration) > 0) || !ad.start) return false;
  if (Number(ad.duration) > 90) return false;
  if (!/^audio\/radio\/sponsors\/[a-zA-Z0-9_./-]+\.mp3$/.test(ad.file) || ad.file.includes("..")) return false;
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date(now));
  const get = (t) => parts.find((p) => p.type === t)?.value;
  const day = get("year") + "-" + get("month") + "-" + get("day");
  return day >= ad.start && (!ad.end || day <= ad.end);
}

export async function nextAd() {
  const pool = (await ads()).filter((a) => activeAd(a)).map((a) => ({
    id: a.id, title: a.sponsor, url: STATION + a.file, duration: Number(a.duration)
  }));
  return choose(pool, "ad");
}

export function jinglePool() {
  return snapshot.jingles.map((j) => ({ ...j }));
}

export function nextJingle() {
  return choose(jinglePool(), "jingle");
}

export async function studioDuration(host, apiKey) {
  try {
    const r = await fetch("https://api.elevenlabs.io/v1/convai/agents/" + encodeURIComponent(host.agentId), {
      headers: { "xi-api-key": apiKey }, signal: AbortSignal.timeout(4000)
    });
    if (!r.ok) throw new Error("duration");
    const a = await r.json();
    const n = Number(a?.conversation_config?.conversation?.max_duration_seconds);
    return n > 0 ? n : 300;
  } catch {
    return 300;
  }
}

export function studioPlan(seconds) {
  return {
    durationSeconds: seconds,
    sponsorBreak: seconds > 600,
    midpointSeconds: seconds > 600 ? Math.round(seconds / 2) : null,
    closingSeconds: seconds > 300 ? seconds - 80 : 220
  };
}
