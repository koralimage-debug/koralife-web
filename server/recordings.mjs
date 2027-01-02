import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { findInvite } from "./invites.mjs";
import { hostFor } from "./hosts.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIR = process.env.RECORDING_DIR || path.join(__dirname, "..", "data", "recordings");
const INDEX = path.join(DIR, "index.json");
const DAY = 24 * 60 * 60 * 1000;

function loadIndex() {
  try { return JSON.parse(fs.readFileSync(INDEX, "utf8")); }
  catch { return {}; }
}
function saveIndex(data) {
  fs.mkdirSync(DIR, { recursive: true });
  fs.writeFileSync(INDEX, JSON.stringify(data, null, 2));
}

function run(cmd, args) {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { stdio: ["ignore", "pipe", "pipe"] });
    let err = "";
    child.stderr.on("data", (d) => { err += d; });
    child.on("close", (code) => code === 0 ? resolve() : reject(new Error(err.slice(-400))));
  });
}

async function fetchConversation(conversationId, apiKey, agentId) {
  const headers = { "xi-api-key": apiKey };
  const detail = await fetch("https://api.elevenlabs.io/v1/convai/conversations/" + encodeURIComponent(conversationId), { headers });
  if (!detail.ok) throw new Error("conversation_missing");
  const info = await detail.json();
  if (info.agent_id && info.agent_id !== agentId) throw new Error("wrong_agent");
  const audio = await fetch("https://api.elevenlabs.io/v1/convai/conversations/" + encodeURIComponent(conversationId) + "/audio", { headers });
  if (!audio.ok) throw new Error("audio_missing");
  return Buffer.from(await audio.arrayBuffer());
}

async function mixWithBeds(sourceMp3, outMp3, host) {
  if (host.id === "grace" || host.id === "grace_studio") {
    // The saved intro and outro clips are in Micah's voice; Grace hosts alone.
    fs.writeFileSync(outMp3, sourceMp3);
    return;
  }
  const intro = path.join(__dirname, "..", "public", "host-intro.mp3");
  const outro = path.join(__dirname, "..", "public", "host-outro.mp3");
  const tmp = outMp3 + ".src.mp3";
  fs.writeFileSync(tmp, sourceMp3);
  const parts = [];
  if (fs.existsSync(intro)) parts.push(intro);
  parts.push(tmp);
  if (fs.existsSync(outro)) parts.push(outro);
  if (parts.length === 1) {
    fs.copyFileSync(tmp, outMp3);
    fs.unlinkSync(tmp);
    return;
  }
  const inputs = [];
  const filters = [];
  parts.forEach((file, i) => {
    inputs.push("-i", file);
    filters.push("[" + i + ":a]aformat=sample_fmts=fltp:sample_rates=44100:channel_layouts=mono[a" + i + "]");
  });
  const concat = parts.map((_, i) => "[a" + i + "]").join("") + "concat=n=" + parts.length + ":v=0:a=1[out]";
  await run("ffmpeg", ["-y", ...inputs, "-filter_complex", filters.join(";") + ";" + concat, "-map", "[out]", "-codec:a", "libmp3lame", "-b:a", "128k", outMp3]);
  fs.unlinkSync(tmp);
}

export async function completeInterview({ inviteToken, conversationId, apiKey }) {
  const invite = findInvite(inviteToken);
  if (!invite || invite.revoked || !invite.usedAt) return { ok: false, code: 403 };
  if (!/^conv_[a-z0-9]+$/.test(conversationId || "")) return { ok: false, code: 400 };
  const index = loadIndex();
  const existing = index[invite.id];
  if (existing && existing.ready) return { ok: true, ready: true };
  index[invite.id] = {
    inviteId: invite.id,
    conversationId,
    guestName: invite.guestName,
    topic: invite.topic,
    endedAt: Date.now(),
    ready: false
  };
  saveIndex(index);
  try {
    const host = hostFor(invite);
    const audio = await fetchConversation(conversationId, apiKey, host.agentId);
    const out = path.join(DIR, invite.id + ".mp3");
    await mixWithBeds(audio, out, host);
    const next = loadIndex();
    next[invite.id].ready = true;
    next[invite.id].file = out;
    saveIndex(next);
    return { ok: true, ready: true };
  } catch (e) {
    const next = loadIndex();
    if (next[invite.id]) next[invite.id].error = true;
    saveIndex(next);
    return { ok: false, code: 503 };
  }
}

export function recordingForInvite(inviteToken) {
  const invite = findInvite(inviteToken);
  if (!invite || invite.revoked) return null;
  const item = loadIndex()[invite.id];
  if (!item || !item.ready) return { ready: false, allowed: Boolean(invite.usedAt) };
  if (Date.now() - item.endedAt > 30 * DAY) return { ready: false, expired: true, allowed: true };
  return { ready: true, allowed: true, file: item.file, guestName: item.guestName, hostName: hostFor(invite).name };
}

export function listRecordings() {
  const index = loadIndex();
  return Object.values(index).map((item) => ({
    inviteId: item.inviteId,
    guestName: item.guestName,
    topic: item.topic,
    endedAt: item.endedAt,
    ready: Boolean(item.ready),
    conversationId: item.conversationId
  })).sort((a, b) => (b.endedAt || 0) - (a.endedAt || 0));
}

export function recordingFileForOwner(inviteId) {
  const item = loadIndex()[inviteId];
  if (!item || !item.ready || !item.file || !fs.existsSync(item.file)) return null;
  return item;
}
