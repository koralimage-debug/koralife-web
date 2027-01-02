import fs from "node:fs";
import path from "node:path";
import crypto, { scryptSync, timingSafeEqual, createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { hostFor } from "./hosts.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const INVITE_FILE = process.env.INVITE_STORE || path.join(__dirname, "..", "data", "invites.json");
export const INVITE_GRACE_MS = 3 * 60 * 60 * 1000;
export const OWNER_COOKIE = "koralife_interview_owner";
const ownerSessions = new Map();
const loginFailures = new Map();

function parseAdminHash(value) {
  if (typeof value !== "string") return null;
  const parts = value.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") return null;
  const decode = (v) => {
    if (!/^[A-Za-z0-9+/]+={0,2}$/.test(v)) return null;
    const b = Buffer.from(v, "base64");
    return b.toString("base64") === v ? b : null;
  };
  const salt = decode(parts[1]);
  const hash = decode(parts[2]);
  if (!salt || salt.length < 16 || salt.length > 64 || !hash || hash.length !== 64) return null;
  return { salt, hash };
}

const ownerHash = parseAdminHash(process.env.KORALIFE_RADIO_STATS_ADMIN_HASH || process.env.KORALIFE_INTERVIEW_OWNER_HASH || "");
const ownerToken = process.env.KORALIFE_RADIO_STATS_ADMIN_TOKEN || "";
export const ownerEnabled = Boolean(ownerHash || (ownerToken && ownerToken.length >= 16));

// Initialize a single owner-prepared invitation when one is configured for deployment.
if (process.env.KORALIFE_INITIAL_STUDIO_INVITE) {
  try {
    const initial = JSON.parse(process.env.KORALIFE_INITIAL_STUDIO_INVITE);
    if (initial && initial.host === "grace_studio" && typeof initial.id === "string" && typeof initial.tokenHash === "string") {
      const list = loadInvites();
      if (!list.some(item => item.id === initial.id)) {
        list.push(initial);
        saveInvites(list);
      }
    }
  } catch {
    console.error("Unable to load the initial studio invitation");
  }
}

export function hashToken(token) {
  return createHash("sha256").update(String(token)).digest("hex");
}

function loadInvites() {
  try {
    const data = JSON.parse(fs.readFileSync(INVITE_FILE, "utf8"));
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function saveInvites(list) {
  fs.mkdirSync(path.dirname(INVITE_FILE), { recursive: true });
  fs.writeFileSync(INVITE_FILE, JSON.stringify(list, null, 2));
}

export function inviteStatus(invite, now = Date.now()) {
  if (!invite) return "invalid";
  if (invite.revoked) return "revoked";
  if (invite.usedAt) return "used";
  if (now > invite.expiresAt) return "expired";
  return "valid";
}

export function findInvite(token) {
  if (typeof token !== "string" || token.length < 32 || token.length > 200) return null;
  const hashed = hashToken(token);
  return loadInvites().find((item) => item.tokenHash === hashed) || null;
}

export function publicInvite(invite) {
  return {
    id: invite.id,
    host: hostFor(invite).id,
    guestName: invite.guestName,
    guestEmail: invite.guestEmail,
    topic: invite.topic,
    guestTitle: invite.guestTitle || "",
    guestBio: invite.guestBio || "",
    talkingPoints: invite.talkingPoints || [],
    scheduledAt: invite.scheduledAt,
    scheduledLabel: invite.scheduledLabel,
    expiresAt: invite.expiresAt,
    usedAt: invite.usedAt || null,
    revoked: Boolean(invite.revoked),
    status: inviteStatus(invite)
  };
}

export function listInvites() {
  return loadInvites().map(publicInvite).sort((a, b) => String(b.scheduledAt).localeCompare(String(a.scheduledAt)));
}

export function createInvite({ guestName, guestEmail, topic, scheduledAt, host, guestTitle, guestBio, talkingPoints }) {
  const scheduled = new Date(scheduledAt);
  if (Number.isNaN(scheduled.getTime())) throw new Error("bad_time");
  const token = crypto.randomBytes(32).toString("base64url");
  const invite = {
    id: crypto.randomBytes(8).toString("hex"),
    host: host === "grace" || host === "grace_studio" ? host : "micah",
    tokenHash: hashToken(token),
    guestName,
    guestEmail,
    topic,
    guestTitle: guestTitle || "",
    guestBio: guestBio || "",
    talkingPoints: Array.isArray(talkingPoints) ? talkingPoints : [],
    scheduledAt: scheduled.toISOString(),
    scheduledLabel: etLabel(scheduled.toISOString()),
    expiresAt: scheduled.getTime() + INVITE_GRACE_MS,
    createdAt: Date.now(),
    usedAt: null,
    revoked: false
  };
  const list = loadInvites();
  list.push(invite);
  saveInvites(list);
  return { invite, token };
}

export function markInviteUsed(token) {
  const list = loadInvites();
  const hashed = hashToken(token);
  const invite = list.find((item) => item.tokenHash === hashed);
  if (!invite || inviteStatus(invite) !== "valid") return null;
  invite.usedAt = Date.now();
  saveInvites(list);
  return invite;
}

export function revokeInvite(id) {
  const list = loadInvites();
  const invite = list.find((item) => item.id === id);
  if (!invite) return null;
  invite.revoked = true;
  saveInvites(list);
  return invite;
}

function readCookie(req, name) {
  const raw = String(req.headers.cookie || "");
  for (const part of raw.split(";")) {
    const [k, ...rest] = part.trim().split("=");
    if (k === name) return decodeURIComponent(rest.join("="));
  }
  return "";
}

export function ownerAuthorized(req) {
  const cookie = readCookie(req, OWNER_COOKIE);
  if (!cookie) return false;
  const key = hashToken(cookie);
  const expiry = ownerSessions.get(key);
  if (!expiry || expiry <= Date.now()) {
    ownerSessions.delete(key);
    return false;
  }
  return true;
}

export function passwordOk(password) {
  if (typeof password !== "string" || !password || password.length > 1024) return false;
  let valid = false;
  if (ownerToken && ownerToken.length >= 16) {
    const a = createHash("sha256").update(password).digest();
    const b = createHash("sha256").update(ownerToken).digest();
    valid = timingSafeEqual(a, b);
  }
  if (!valid && ownerHash) {
    const derived = scryptSync(password, ownerHash.salt, 64, { N: 16384, r: 8, p: 1 });
    valid = timingSafeEqual(derived, ownerHash.hash);
  }
  return valid;
}

export function loginAllowed(req) {
  const key = String(req.headers["x-forwarded-for"] || req.socket.remoteAddress || "unknown").split(",")[0].trim();
  const now = Date.now();
  const failure = loginFailures.get(key);
  if (failure && failure.until > now && failure.count >= 8) return false;
  if (failure && failure.until <= now) loginFailures.delete(key);
  return true;
}

export function noteLogin(req, ok) {
  const key = String(req.headers["x-forwarded-for"] || req.socket.remoteAddress || "unknown").split(",")[0].trim();
  if (ok) {
    loginFailures.delete(key);
    return;
  }
  const now = Date.now();
  const failure = loginFailures.get(key) || { count: 0, until: now + 10 * 60 * 1000 };
  failure.count += 1;
  loginFailures.set(key, failure);
}

export function createOwnerSession() {
  const cookie = crypto.randomBytes(32).toString("base64url");
  ownerSessions.set(hashToken(cookie), Date.now() + 8 * 60 * 60 * 1000);
  return cookie;
}

export function clearOwnerSession(req) {
  const cookie = readCookie(req, OWNER_COOKIE);
  if (cookie) ownerSessions.delete(hashToken(cookie));
}

export function etLabel(iso) {
  const d = new Date(iso);
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit"
  }).format(d) + " ET";
}

export function guestPageBase() {
  return process.env.GUEST_PAGE_BASE || "https://koralife-interview-preview.onrender.com";
}

export function inviteMessage(invite, link) {
  const name = invite.guestName || "friend";
  const host = hostFor(invite);
  const lines = [
    "Dear " + name + ",",
    "",
    "You are invited to be a guest on Koralife Radio for a live interview with our host, " + host.name + ".",
    "",
    "Date and time: " + invite.scheduledLabel
  ];
  if (invite.topic) lines.push("Topic: " + invite.topic);
  lines.push(
    "",
    "" + (host.id === "grace_studio" ? "What to expect: a studio interview of up to five minutes with Grace about your background, your work and the lessons you want to share with our listeners." : host.id === "grace" ? "What to expect: a warm live conversation of up to five minutes about your story and the encouragement you share with others." : "What to expect: a warm, 15 to 20 minute live conversation about your story and the encouragement you share with others.") + " You may upload a photo, which can appear on the radio while you are on air, and you will be asked to agree that your photo and voice may be broadcast on Koralife Radio. After the interview, you will receive a copy of your interview through this same private link.",
    "",
    "This private link is only for you, and it can be used once:",
    link,
    "",
    "We look forward to welcoming you.",
    "",
    "Koralife Radio",
    "https://koralife.org"
  );
  return lines.join("\n");
}

export function parseEtLocal(value) {
  // value like 2026-12-30T15:00 from datetime-local, interpreted as America/New_York
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return null;
  const [date, time] = value.split("T");
  const [y, m, d] = date.split("-").map(Number);
  const [hh, mm] = time.split(":").map(Number);
  // Find UTC instant whose New York wall time matches.
  let guess = Date.UTC(y, m - 1, d, hh, mm);
  for (let i = 0; i < 3; i++) {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/New_York",
      year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", hourCycle: "h23"
    }).formatToParts(new Date(guess));
    const get = (type) => Number(parts.find((p) => p.type === type).value);
    const asUtc = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"));
    const wanted = Date.UTC(y, m - 1, d, hh, mm);
    guess += wanted - asUtc;
  }
  return new Date(guess).toISOString();
}
