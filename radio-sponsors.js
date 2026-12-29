"use strict";
// Koralife Radio sponsor breaks. One approved advertisement after every 3 or 4 songs.
(function (root) {
  const fmt = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
  const pad = (n) => String(n).padStart(2, "0");
  function parts(ms) {
    const p = {};
    for (const x of fmt.formatToParts(new Date(ms)))
      if (x.type !== "literal") p[x.type] = Number(x.value);
    p.hour %= 24;
    return p;
  }
  function date(ms) {
    const p = parts(ms);
    return p.year + "-" + pad(p.month) + "-" + pad(p.day);
  }
  const span = (t) =>
    Number(t && t.segueAt) > 0
      ? Number(t.segueAt)
      : Number(t && t.duration) || 0;
  const catalog = () =>
    root.KoralifeSponsorCatalog || { ads: [], introductions: [] };
  const prayer = (t) =>
    !!t &&
    (t.kind === "prayer" ||
      t.kind === "sermon" ||
      t.kind === "reflection" ||
      /prayer|halfhour-lead|newyear-eve-lead|newyear-day-lead/.test(
        String(t.role || ""),
      ) ||
      /prayer/.test(String(t.id || "")));
  function active(ad, ms) {
    if (
      !ad ||
      ad.approved !== true ||
      !ad.id ||
      !ad.sponsor ||
      !ad.file ||
      !(Number(ad.duration) > 0) ||
      !ad.start
    )
      return false;
    const d = date(ms);
    if (d < ad.start) return false;
    if (ad.end && d > ad.end) return false;
    return true;
  }
  function breakItems(ad, n, variation = n) {
    if (Array.isArray(ad.jingles)) {
      const choices = ad.jingles.filter(
        (j) => j && j.file && Number(j.duration) > 0,
      );
      if (choices.length)
        ad = { ...ad, jingle: choices[Math.abs(variation) % choices.length] };
    }
    const intros = catalog().introductions || [];
    const intro = intros.length ? intros[Math.abs(n) % intros.length] : null;
    const common = {
      sponsor: ad.sponsor,
      sponsorAd: ad.id,
      sponsorBreak: true,
      faith: "all",
      topic: "Sponsored message",
    };
    const out = [];
    if (intro)
      out.push({
        ...common,
        id: intro.id,
        file: intro.file,
        duration: intro.duration,
        segueAt: intro.duration,
        kind: "host",
        role: "sponsor-intro",
        voice: "Koralife Radio Host",
        title: "A message from " + ad.sponsor,
        text: intro.text,
      });
    const commercial = {
      ...common,
      id: ad.id,
      file: ad.file,
      duration: Number(ad.duration),
      segueAt: Number(ad.duration),
      kind: "sponsor",
      role: "sponsor",
      voice: ad.sponsor,
      title: ad.sponsor,
      text: ad.text || "",
      website: ad.website || "",
    };
    const j =
      ad.jingle && ad.jingle.file && Number(ad.jingle.duration) > 0
        ? {
            ...common,
            id: ad.id + "-jingle",
            file: ad.jingle.file,
            duration: Number(ad.jingle.duration),
            segueAt: Number(ad.jingle.duration),
            kind: "sponsor",
            role: "sponsor-jingle",
            voice: ad.sponsor,
            title: ad.sponsor + " · Brand Jingle",
          }
        : null;
    // Brand jingles open the advert so it ends with the spoken host closing.
    if (j && j.file) out.push(j);
    out.push(commercial);
    return out;
  }
  // Sponsor spacing (founder, 29 Dec 2026, 3:44 PM ET): one sponsor advert after every
  // 3 or 4 songs, rotating sponsors, never the same sponsor twice in a row. This replaces
  // the earlier hourly sponsor break. A station jingle is never left directly beside an advert.
  const fresh = () => ({
    counts: {},
    last: "",
    since: 0,
    target: 3,
    pending: false,
    breaks: 0,
    n: 0,
  });
  function segmentEnd(core, start) {
    const p = parts(start + 1000);
    const ds = date(start + 1000);
    let end =
      start + 1000 + core.daypart(new Date(start + 1000)).remaining * 1000;
    // The timeline also ends at midnight when the broadcast season changes.
    const minutesToMidnight = 24 * 60 - (p.hour * 60 + p.minute);
    let midnight =
      start + 1000 - ((start + 1000) % 60000) + minutesToMidnight * 60000;
    if (root.KoralifeVoiceDrops && root.KoralifeVoiceDrops.segmentStart) {
      if (midnight < end) {
        const after = root.KoralifeVoiceDrops.segmentStart(
          core,
          midnight + 1000,
        );
        if (Math.abs(after - midnight) < 2000) end = midnight;
      }
    }
    const watch = Date.parse("2026-12-31T23:00:00-05:00");
    if (start < watch && watch < end) end = watch;
    return Math.round(end / 1000) * 1000;
  }

  function clone(s) {
    const base = { ...fresh(), ...(s || {}) };
    return { ...base, counts: { ...base.counts } };
  }
  const isJingle = (t) => !!t && t.kind === "jingle";
  const nextTarget = (breaks) => (breaks % 2 === 0 ? 3 : 4);

  function decorate(list, core, start, stateIn) {
    const state = clone(stateIn);
    const ads = catalog().ads || [];
    if (!list || !list.length || !ads.some((a) => a && a.approved === true))
      return { out: list, state };
    const end = segmentEnd(core, start);
    const out = [];
    let z = start;
    const breakLength = (pieces) =>
      pieces.reduce((n, t) => n + span(t), 0) * 1000;
    const canPlace = (prev, next, at, pieces) => {
      if (!prev || !next) return false;
      const length = breakLength(pieces);
      if (at + length > end - 2000) return false;
      if (isJingle(prev) || isJingle(next)) return false;
      if (prev.sponsorBreak || next.sponsorBreak) return false;
      if (next.role === "song-back") return false;
      if (
        next.kind === "drama" ||
        next.role === "drama-outro" ||
        prev.kind === "drama" ||
        prev.dramaTail
      )
        return false;
      if (prev.countdownDate || next.countdownDate) return false;
      if (
        core.isWatchnight(new Date(at)) ||
        core.isWatchnight(new Date(at + length)) ||
        core.isWatchnight(new Date(at + length - 1))
      )
        return false;
      const ad = pieces.find((p) => p.role === "sponsor") || pieces[0];
      if (!active(ad && catalogAd(ad), at)) return false;
      return true;
    };
    const catalogAd = (piece) =>
      ads.find((a) => a.id === (piece.sponsorAd || piece.id));
    const chooseAd = (at) => {
      const eligible = ads.filter((a) => active(a, at));
      const choices = eligible.filter((a) => a.id !== state.last);
      if (!choices.length) return null;
      choices.sort(
        (a, b) =>
          (state.counts[a.id] || 0) - (state.counts[b.id] || 0) ||
          ads.indexOf(a) - ads.indexOf(b),
      );
      return choices[0];
    };

    for (let i = 0; i < list.length; i++) {
      const t = list[i];
      // Only the audible part of this segment counts; the rest is never heard
      // because the next daypart, midnight or Watchnight starts a new timeline.
      if (z >= end - 1000) {
        for (let k = i; k < list.length; k++) out.push(list[k]);
        break;
      }
      // When four songs are due but the spot after the fourth song will be blocked
      // (a station jingle, a drama or the end of the daypart), place the advert now,
      // after the third song, if this spot is clean.
      let early = false;
      if (!state.pending && state.since === 3 && state.target === 4 && out.length) {
        let songs = state.since,
          zz = z,
          found = false;
        for (let k = i; k < list.length && zz < end - 1000; k++) {
          const u = list[k];
          if (songs >= 5) break;
          if (songs >= 4) {
            const prevU = k > 0 ? list[k - 1] : out[out.length - 1];
            const adU = chooseAd(zz);
            if (adU) {
              const piecesU = breakItems(adU, state.n, state.counts[adU.id] || 0);
              if (canPlace(prevU, u, zz, piecesU)) {
                found = true;
                break;
              }
            }
          }
          zz += span(u) * 1000;
          if (u && u.kind === "song") songs++;
        }
        early = !found;
      }
      // Place a due advert before this item when the spot is clean.
      if ((state.pending || early) && state.since >= 3 && out.length) {
        const prev = out[out.length - 1];
        const ad = chooseAd(z);
        if (ad) {
          const pieces = breakItems(ad, state.n, state.counts[ad.id] || 0);
          if (canPlace(prev, t, z, pieces)) {
            out.push(...pieces);
            z += breakLength(pieces);
            state.counts[ad.id] = (state.counts[ad.id] || 0) + 1;
            state.last = ad.id;
            state.n++;
            state.breaks++;
            state.pending = false;
            state.since = 0;
            state.target = nextTarget(state.breaks);
          }
        }
      }
      out.push(t);
      z += span(t) * 1000;
      if (t && t.kind === "song") {
        state.since++;
        if (state.since >= state.target) state.pending = true;
      }
    }
    return { out, state };
  }

  const host = root.KoralifeLiveHost;
  if (host && host.schedule) {
    const original = host.schedule;
    const states = new Map(),
      results = new WeakMap();
    const seg = (core, ms) => root.KoralifeVoiceDrops.segmentStart(core, ms);
    host.schedule = function (list, core, manifest, studio, filter, when) {
      const out = original.apply(this, arguments);
      if (!out || !out.length || typeof when === "string") return out;
      const d = new Date(when);
      if (core.isWatchnight(d)) return out;
      if (results.has(out)) return results.get(out);
      const start = seg(core, d),
        key = (s) => filter + "|" + s;
      const pending = [];
      let cursor = start - 1000;
      while (pending.length < 400) {
        const prev = seg(core, cursor);
        if (
          prev >= cursor + 1000 ||
          prev < Date.UTC(2026, 11, 20, 5) ||
          states.has(key(prev))
        )
          break;
        pending.push(prev);
        cursor = prev - 1000;
      }
      let state = fresh();
      const before = pending.length ? pending[pending.length - 1] : start;
      if (states.has(key(seg(core, before - 1000))))
        state = states.get(key(seg(core, before - 1000)));
      for (let k = pending.length - 1; k >= 0; k--) {
        const prev = pending[k],
          whenPrev = new Date(prev + 1000);
        if (!core.isWatchnight(whenPrev)) {
          const base = core.buildPlaylist(manifest, studio, filter, whenPrev);
          const previous = original(
            base,
            core,
            manifest,
            studio,
            filter,
            whenPrev,
          ).filter((t) => !(t && t.sponsorBreak));
          state = decorate(previous, core, prev, state).state;
        }
        states.set(key(prev), state);
      }
      // Sponsor breaks are placed later, on the finished list (see finalPass),
      // so the song count matches what listeners actually hear.
      results.set(out, out);
      return out;
    };
  }

  // Final pass, after the hourly time checks are aligned: a station jingle is never left
  // directly beside a sponsor break.
  const isStationJingle = (t) => !!t && t.kind === "jingle";
  function finalPass(list, core, when) {
    if (!Array.isArray(list) || !list.length || typeof when === "string") return list;
    const d = new Date(when);
    if (core.isWatchnight(d)) return list;
    let out = list.slice();
    const isBreakStart = (i) =>
      !!out[i] && !!out[i].sponsorBreak && !(i > 0 && out[i - 1] && out[i - 1].sponsorBreak);
    const breakEnd = (i) => {
      let j = i;
      while (j + 1 < out.length && out[j + 1] && out[j + 1].sponsorBreak) j++;
      return j;
    };
    for (let i = 0; i < out.length; i++) {
      if (!isBreakStart(i)) continue;
      if (i > 0 && isStationJingle(out[i - 1])) {
        const j = i - 1;
        const before = out[j - 1];
        if (j > 0 && before && !isStationJingle(before) && !before.sponsorBreak) {
          const jingle = out[j];
          out = out.slice();
          out.splice(j, 1);
          out.splice(j - 1, 0, jingle);
        }
      }
      const endIdx = breakEnd(i);
      if (endIdx + 1 < out.length && isStationJingle(out[endIdx + 1])) {
        const j = endIdx + 1;
        const after = out[j + 1];
        if (after && !isStationJingle(after) && !after.sponsorBreak) {
          const jingle = out[j];
          out = out.slice();
          out.splice(j, 1);
          out.splice(j + 1, 0, jingle);
        }
      }
    }
    // Drop a sponsor break that the daypart (or Watchnight) change would cut off.
    const start = root.KoralifeVoiceDrops.segmentStart(core, d);
    let end = segmentEnd(core, start);
    const watch = Date.parse("2026-12-31T23:00:00-05:00");
    if (start < watch && watch < end) end = watch;
    let z = start;
    const drop = new Set();
    for (let i = 0; i < out.length; i++) {
      const t = out[i];
      if (t && t.sponsorBreak && z < end - 500) {
        let j = i,
          fin = z;
        while (j < out.length && out[j] && out[j].sponsorBreak) {
          fin += span(out[j]) * 1000;
          j++;
        }
        if (fin > end + 500) for (let k = i; k < j; k++) drop.add(k);
      }
      z += span(t) * 1000;
    }
    if (drop.size) out = out.filter((t, i) => !drop.has(i));
    // The next daypart opens with a station jingle, so a station jingle left as the
    // last audible item of this daypart would play back to back with it.
    let last = -1,
      zz = start;
    for (let i = 0; i < out.length; i++) {
      if (zz >= end - 1000) break;
      last = i;
      zz += span(out[i]) * 1000;
    }
    if (
      last > 0 &&
      isStationJingle(out[last]) &&
      zz >= end - 20000 &&
      out[last - 1] &&
      !isStationJingle(out[last - 1])
    )
      out = out.filter((t, i) => i !== last);
    return out;
  }

  const finishedStates = new Map();
  function placeFinished(list, core, start) {
    const key = (s) => String(s);
    const pending = [];
    let cursor = start - 1000;
    while (pending.length < 400) {
      const prev = root.KoralifeVoiceDrops.segmentStart(core, cursor);
      if (prev >= cursor + 1000 || prev < Date.UTC(2026, 11, 20, 5) || finishedStates.has(key(prev))) break;
      pending.push(prev);
      cursor = prev - 1000;
    }
    let state = fresh();
    const before = pending.length ? pending[pending.length - 1] : start;
    const prior = root.KoralifeVoiceDrops.segmentStart(core, before - 1000);
    if (finishedStates.has(key(prior))) state = finishedStates.get(key(prior));
    finalPass.busy = true;
    try {
      for (let k = pending.length - 1; k >= 0; k--) {
        const prev = pending[k];
        const whenPrev = new Date(prev + 1000);
        if (!core.isWatchnight(whenPrev)) {
          const prevList = root.KoralifeRadioCore.buildPlaylist(
            root.KoralifeVoiceManifest,
            root.KoralifeRadioCatalog,
            "christian",
            whenPrev,
          );
          state = decorate(prevList, core, prev, state).state;
        }
        finishedStates.set(key(prev), state);
      }
    } finally {
      finalPass.busy = false;
    }
    const result = decorate(list, core, start, state);
    finishedStates.set(key(start), result.state);
    return result.out;
  }
  root.KoralifeSponsorFinalPass = finalPass;
  root.KoralifeSponsorPlace = placeFinished;

  function preview(query) {
    const q = query && query.get("sponsor");
    if (!q || q === "0") return null;
    const now = Date.now();
    let ads = (catalog().ads || []).filter((a) => active(a, now));
    if (q === "all") {
      const items = [];
      ads.forEach((a, i) => items.push(...breakItems(a, i)));
      return items;
    }
    if (q === "pivolta-jingles") {
      const a = ads.find((a) => a.id === "sponsor-pivolta");
      if (a)
        return (a.jingles || [a.jingle]).flatMap((j, i) => breakItems(a, i, i));
    }
    const one = ads.find((a) => a.id === q || a.id === "sponsor-" + q);
    if (one) ads = [one, ...ads.filter((a) => a !== one)];
    // A short break: the requested sponsor, or PIVOLTA Magazine first.
    return ads.length ? breakItems(ads[0], 0) : [];
  }
  function allowedNow(t, ms = Date.now()) {
    if (!t || !t.sponsorBreak) return true;
    const ad = (catalog().ads || []).find((a) => a.id === t.sponsorAd);
    return active(ad, ms);
  }
  root.KoralifeSponsors = {
    segmentEnd,
    decorate,
    active,
    allowedNow,
    preview,
    breakItems,
  };
})(typeof window !== "undefined" ? window : globalThis);
