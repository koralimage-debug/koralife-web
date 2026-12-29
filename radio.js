"use strict";
(function (root) {
  const FAITHS = {
    christian: "Christianity",
    muslim: "Islam",
    jewish: "Judaism",
    hindu: "Hinduism",
    buddhist: "Buddhism",
    sikh: "Sikhism",
    other: "Interfaith",
  };
  function normalizeFaith(filter) {
    return filter &&
      filter !== "all" &&
      Object.prototype.hasOwnProperty.call(FAITHS, filter)
      ? filter
      : "christian";
  }
  const TOPICS = {
    peace: "Peace & Anxiety",
    healing: "Healing & Health",
    addiction: "Recovery & Freedom",
    family: "Family & Relationships",
    gratitude: "Gratitude & New Beginnings",
    guidance: "Guidance & Wisdom",
    grief: "Grief & Comfort",
  };

  const DAYPARTS = {
    morning: { id: "morning", label: "Morning Inspiration", start: 5, end: 12 },
    midday: { id: "midday", label: "Midday Encouragement", start: 12, end: 18 },
    evening: { id: "evening", label: "Evening Reflection", start: 18, end: 21 },
    night: { id: "night", label: "Night Comfort", start: 21, end: 5 },
  };
  const STATION_TIMEZONE = "America/New_York";
  const stationFormat = new Intl.DateTimeFormat("en-US", {
    timeZone: STATION_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  });
  function asDate(time = Date.now()) {
    return time instanceof Date ? new Date(time.getTime()) : new Date(time);
  }
  function stationParts(time = Date.now()) {
    const d = asDate(time),
      parts = {};
    for (const p of stationFormat.formatToParts(d))
      if (p.type !== "literal") parts[p.type] = Number(p.value);
    parts.hour = parts.hour % 24;
    parts.ms = d.getUTCMilliseconds();
    return parts;
  }
  function stationInstant(year, month, day, hour = 0) {
    const wall = Date.UTC(year, month - 1, day, hour, 0, 0);
    let instant = wall;
    for (let i = 0; i < 3; i++) {
      const p = stationParts(instant);
      const represented = Date.UTC(
        p.year,
        p.month - 1,
        p.day,
        p.hour,
        p.minute,
        p.second,
      );
      const diff = wall - represented;
      if (!diff) break;
      instant += diff;
    }
    return new Date(instant);
  }
  function daypart(time = Date.now()) {
    const d = asDate(time),
      p0 = stationParts(d),
      h = p0.hour;
    const id =
      h >= 5 && h < 12
        ? "morning"
        : h >= 12 && h < 18
          ? "midday"
          : h >= 18 && h < 21
            ? "evening"
            : "night";
    const p = DAYPARTS[id];
    const start = stationInstant(
      p0.year,
      p0.month,
      p0.day - (id === "night" && h < 5 ? 1 : 0),
      p.start,
    );
    const end = stationInstant(
      p0.year,
      p0.month,
      p0.day + (id === "night" && h >= 21 ? 1 : 0),
      p.end,
    );
    const sp = stationParts(start);
    return {
      ...p,
      key: id + ":" + sp.year + "-" + sp.month + "-" + sp.day,
      elapsed: Math.max(0, (d - start) / 1000),
      remaining: Math.max(0, (end - d) / 1000),
    };
  }
  const BROADCAST_CALENDAR = root.KoralifeBroadcastCalendar || [];
  const pad = (n) => String(n).padStart(2, "0");
  function stationDate(time = Date.now()) {
    const p = stationParts(time);
    return p.year + "-" + pad(p.month) + "-" + pad(p.day);
  }
  function stationMidnight(time = Date.now(), offset = 0) {
    const p = stationParts(time);
    return stationInstant(p.year, p.month, p.day + offset, 0);
  }
  function calendarMatch(entry, date) {
    const annual = entry.start.length === 5 && entry.end.length === 5;
    const value = annual ? date.slice(5) : date;
    return entry.start <= entry.end
      ? value >= entry.start && value <= entry.end
      : value >= entry.start || value <= entry.end;
  }
  function season(time = Date.now()) {
    const date = stationDate(time);
    return BROADCAST_CALENDAR.find((e) => calendarMatch(e, date)) || null;
  }
  const WATCHNIGHT_START = Date.parse("2026-12-31T23:00:00-05:00");
  const WATCHNIGHT_END = Date.parse("2027-01-01T00:00:00-05:00");
  function isWatchnight(time = Date.now()) {
    if (typeof time === "string" && DAYPARTS[time]) return false;
    const n = asDate(time).getTime();
    return n >= WATCHNIGHT_START && n < WATCHNIGHT_END;
  }
  const COUNTDOWN = {
    "2026-12-29": {
      id: "radio-host-countdown-dec29",
      file: "audio/radio/new-year-countdown-dec29.mp3",
      title: "Two Days to the New Year",
      duration: 5.042,
      segueAt: 4.962,
    },
    "2026-12-30": {
      id: "radio-host-countdown-dec30",
      file: "audio/radio/new-year-countdown-dec30.mp3",
      title: "One Day to the New Year",
      duration: 5.042,
      segueAt: 4.962,
    },
    "2026-12-31": {
      id: "radio-host-countdown-dec31",
      file: "audio/radio/new-year-countdown-dec31.mp3",
      title: "New Year's Eve",
      duration: 6.609,
      segueAt: 6.529,
    },
  };
  function countdownFor(time) {
    if (typeof time === "string" && DAYPARTS[time]) return null;
    const n = asDate(time).getTime();
    if (!Number.isFinite(n) || n >= WATCHNIGHT_START) return null;
    const date = stationDate(new Date(n));
    if (!Object.prototype.hasOwnProperty.call(COUNTDOWN, date)) return null;
    return {
      ...COUNTDOWN[date],
      voice: "Koralife Radio Host",
      provider: "Koralife Voice",
      faith: "all",
      topic: "Koralife Radio Host",
      kind: "host",
      countdownDate: date,
      dayparts: ["morning", "midday", "evening", "night"],
    };
  }
  // Match the timeline used by position(), including overnight programs that continue past midnight.
  function countdownTimelineStart(time) {
    const d = asDate(time),
      part = daypart(time);
    let start = d.getTime() - part.elapsed * 1000;
    const midnight = stationMidnight(d).getTime();
    if (midnight > start) {
      const previous = season(new Date(midnight - 1)),
        currentSeason = season(d);
      if (
        (previous ? previous.id : null) !==
        (currentSeason ? currentSeason.id : null)
      )
        start = midnight;
    }
    return start;
  }
  function broadcastKey(time = Date.now()) {
    const s = season(time);
    return (
      daypart(time).key +
      "|" +
      (s ? s.id : "evergreen") +
      (isWatchnight(time) ? "|watchnight" : "")
    );
  }
  function nextBoundary(time = Date.now()) {
    const d = asDate(time);
    const midnight = stationMidnight(d, 1);
    const watch =
      d.getTime() < WATCHNIGHT_START
        ? WATCHNIGHT_START - d.getTime()
        : Infinity;
    return Math.min(daypart(time).remaining * 1000, midnight - d, watch);
  }

  // Scheduled station imaging (29 Dec 2026): the hourly Maya and Leo promo and the
  // Happy New Year jingles are placed deliberately by placeScheduledJingles(), so they
  // stay out of the ordinary jingle rotation. Date-only jingles air only on their dates.
  function scheduledImagingFits(t, when) {
    if (!t) return true;
    if (t.hourlyPromo || t.newYearJingle) return false;
    if (Array.isArray(t.onlyDates)) {
      if (typeof when === "string" && DAYPARTS[when]) return false;
      return t.onlyDates.includes(stationDate(when));
    }
    return true;
  }
  function allowedDayparts(t) {
    if (Array.isArray(t.dayparts)) return t.dayparts;
    const id = String(t.id || ""),
      file = String(t.file || "");
    const text = (id + " " + file + " " + String(t.title || "")).toLowerCase();
    if (t.kind === "jingle") return ["morning", "midday", "evening", "night"];
    if (/(^|[-_ /])(night|sleep|bedtime|evening)([-_ /]|$)/.test(text))
      return ["night"];
    if (t.kind !== "song" && /(^|[-_ /])(morning|dawn)([-_ /]|$)/.test(text))
      return ["morning"];
    const name = file
      .split("/")
      .pop()
      .replace(/\.mp3$/, "");
    const songs = {
      "morning-will-find-us": ["morning"],
      "morning-will-find-us-2": ["morning"],
      "sweet-like-fanta-live": ["morning", "midday", "evening"],
      "hand-in-hand": ["morning", "midday", "evening", "night"],
      "i-will-make-it-to-the-top": ["morning", "midday", "evening"],
      "you-will-be-fine": ["midday", "evening", "night"],
      "i-cant-bear-this-pain-alone": ["evening", "night"],
      "i-cant-bear-this-pain-alone-2": ["night"],
    };
    if (t.kind === "song")
      return songs[name] || ["morning", "midday", "evening", "night"];
    const sermons = {
      "sermon-christianity-grace-for-today": ["morning", "midday"],
      "sermon-islam-with-hardship-comes-ease": [
        "morning",
        "midday",
        "evening",
        "night",
      ],
      "sermon-judaism-light-in-the-quiet-hours": ["evening", "night"],
      "sermon-buddhism-breathing-through-the-storm": ["evening", "night"],
      "sermon-hinduism-steady-heart-clear-path": [
        "morning",
        "midday",
        "evening",
      ],
      "sermon-sikhism-chardi-kala": ["morning", "midday", "evening", "night"],
      "sermon-interfaith-a-fresh-start": ["morning"],
    };
    if (sermons[name]) return sermons[name];
    let m;
    if ((m = /^topical-[a-z]+-[a-z]+-([a-z]+)$/.exec(id))) {
      return (
        {
          peace: ["midday", "evening", "night"],
          healing: ["midday", "evening", "night"],
          addiction: ["morning", "midday"],
          family: ["morning", "midday", "evening"],
          gratitude: ["morning", "midday", "evening"],
          guidance: ["morning", "midday"],
          grief: ["evening", "night"],
        }[m[1]] || ["morning", "midday", "evening", "night"]
      );
    }
    if ((m = /^(?:maya|daniel)-(.+)$/.exec(name))) {
      return (
        {
          marriage: ["evening", "night"],
          family: ["midday", "evening"],
          work: ["morning", "midday"],
          change: ["morning", "midday", "evening"],
          confidence: ["morning", "midday"],
          loss: ["evening", "night"],
          illness: ["midday", "evening", "night"],
          distress: ["midday", "evening", "night"],
          singleparent: ["midday", "evening"],
          financial: ["midday", "evening"],
          addiction: ["morning", "midday"],
        }[m[1]] || ["morning", "midday", "evening", "night"]
      );
    }
    return ["morning", "midday", "evening", "night"];
  }
  function spanOf(t) {
    return Number(t.segueAt) > 0 ? Number(t.segueAt) : t.duration;
  }
  function buildRegularPlaylist(
    manifest,
    studio,
    filter = "all",
    when = Date.now(),
    seedDepth = 2,
    seeding = false,
    seedFrom = null,
  ) {
    const part =
      typeof when === "string" && DAYPARTS[when] ? when : daypart(when).id;
    const special =
      typeof when === "string" && DAYPARTS[when] ? null : season(when);
    const timing = root.KoralifeRadioTiming || {};
    const prayers = [];
    const seen = new Set();
    for (const c of Object.values((manifest && manifest.clips) || {})) {
      if (!c || c.provider !== "Koralife Voice" || !c.file || seen.has(c.file))
        continue;
      seen.add(c.file);
      const duration = Number(c.durationSeconds);
      if (!(duration > 0)) continue;
      let m;
      if ((m = /^topical-([a-z]+)-[a-z]+-([a-z]+)$/.exec(c.id))) {
        const topic = TOPICS[m[2]] || "Prayer";
        prayers.push({
          id: c.id,
          file: c.file,
          voice: c.voice,
          faith: m[1],
          title: topic,
          topic: "Scripture & Prayer",
          duration,
          kind: "prayer",
        });
      } else if (
        (m =
          /^daily-(\d{4})-(\d{2})-(\d{2})-(morning|night)-([a-z]+)-[a-z]+$/.exec(
            c.id,
          ))
      ) {
        const special =
          m[2] === "01" && m[3] === "01"
            ? "New Year's Day"
            : m[2] === "12" && m[3] === "31"
              ? "New Year's Eve"
              : m[2] === "12" && m[3] === "25"
                ? "Christmas"
                : "Daily Prayer";
        const prayer = {
          id: c.id,
          file: c.file,
          voice: c.voice,
          faith: m[5],
          title: special + " · " + (m[4] === "morning" ? "Morning" : "Night"),
          topic: "Scripture & Prayer",
          duration,
          kind: "prayer",
        };
        if (m[2] === "12" && m[3] === "31") prayer.seasonal = "pre-new-year";
        if (m[2] === "01" && m[3] === "01") prayer.seasonal = "new-year";
        prayers.push(prayer);
      } else {
        prayers.push({
          id: c.id,
          file: c.file,
          voice: c.voice,
          faith: "other",
          title: "A quiet moment",
          topic: "Guided reflection",
          duration,
          kind: "reflection",
        });
      }
    }
    const featured = (studio || []).filter(
      (c) =>
        c &&
        c.file &&
        (c.kind === "song" ||
          c.kind === "jingle" ||
          c.kind === "sermon" ||
          c.kind === "drama" ||
          c.kind === "host"),
    );
    const reflections = (studio || []).filter(
      (c) =>
        c &&
        c.file &&
        !seen.has(c.file) &&
        !["song", "jingle", "sermon", "drama", "host"].includes(c.kind),
    );
    const all = [];
    let r = 0;
    prayers.forEach((p, i) => {
      all.push(p);
      if ((i + 1) % 2 === 0 && r < reflections.length)
        all.push(reflections[r++]);
    });
    while (r < reflections.length) all.push(reflections[r++]);
    const timingFor = (t) => {
      const cue = timing[t.file] || {};
      return { ...t, ...cue, dayparts: allowedDayparts(t) };
    };
    const fits = (t) =>
      allowedDayparts(t).includes(part) &&
      (!t.seasonal || !!(special && special.include.includes(t.seasonal))) &&
      (t.seasonal !== "watchnight" || isWatchnight(when)) &&
      scheduledImagingFits(t, when);
    all.splice(0, all.length, ...all.filter(fits).map(timingFor));
    featured.splice(
      0,
      featured.length,
      ...featured.filter(fits).map(timingFor),
    );
    const seasonal = [...featured, ...all].filter((t) => t.seasonal);
    if (special) {
      // Seasonal recordings receive their own place in the rotation.
      featured.splice(
        0,
        featured.length,
        ...featured.filter((t) => !t.seasonal),
      );
      all.splice(0, all.length, ...all.filter((t) => !t.seasonal));
      if (special.emphasize) {
        const score = (t) => {
          const text = (
            t.id +
            " " +
            t.title +
            " " +
            t.topic +
            " " +
            (t.tags || []).join(" ")
          ).toLowerCase();
          return special.emphasize.some((word) => text.includes(word)) ? 1 : 0;
        };
        all.sort((x, y) => score(y) - score(x));
        featured.sort((x, y) => score(y) - score(x));
      }
    }
    const dramas = featured.filter((c) => c.kind === "drama");
    // Feature the drama written for this Atlanta daypart, then rotate through all seven.
    const dramaOrder =
      {
        morning: [
          "the-quiet-table",
          "the-second-door",
          "the-porch-light",
          "the-unfinished-blueprint",
          "the-wrong-turn-on-peachtree",
          "the-last-train-out-of-midnight",
          "the-2am-call",
        ],
        midday: [
          "the-unfinished-blueprint",
          "the-second-door",
          "the-quiet-table",
          "the-wrong-turn-on-peachtree",
          "the-porch-light",
          "the-last-train-out-of-midnight",
          "the-2am-call",
        ],
        evening: [
          "the-wrong-turn-on-peachtree",
          "the-porch-light",
          "the-second-door",
          "the-last-train-out-of-midnight",
          "the-quiet-table",
          "the-unfinished-blueprint",
          "the-2am-call",
        ],
        night: [
          "the-2am-call",
          "the-last-train-out-of-midnight",
          "the-porch-light",
          "the-wrong-turn-on-peachtree",
          "the-quiet-table",
          "the-second-door",
          "the-unfinished-blueprint",
        ],
      }[part] || [];
    const dramaRank = (t) => {
      const i = dramaOrder.indexOf(
        String(t.id || "").replace(/^radio-drama-/, ""),
      );
      return i < 0 ? dramaOrder.length : i;
    };
    dramas.sort((x, y) => dramaRank(x) - dramaRank(y));
    const jingles = featured.filter((c) => c.kind === "jingle");
    const songs = featured.filter(
      (c) =>
        c.kind === "song" &&
        (!c.faith || c.faith === "all" || c.faith === filter),
    );
    const sermons = featured
      .filter((c) => c.kind === "sermon")
      .sort(
        (x, y) => Number(!!y.dedicatedDaypart) - Number(!!x.dedicatedDaypart),
      );

    // ---- Koralife arranged clock (28 Dec 2026): music-forward daypart rundowns ----
    // Each Atlanta daypart gets one fixed rundown that covers the whole daypart, so the
    // live clock plays a planned order instead of looping a short list.
    // Pattern: host open, songs, then breaks of varied station imaging, motivation and
    // Koralife Original dramas, with about three or four songs between breaks.
    const hosts = (studio || [])
      .filter((c) => c && c.file && c.kind === "host")
      .map(timingFor);
    const hostById = (id) => hosts.find((h) => h.id === id) || null;
    const songKey = (t) =>
      String(t.file || "")
        .split("/")
        .pop()
        .replace(/\.mp3$/, "")
        .replace(/-2$/, "");
    const faithOK = (t) =>
      !filter ||
      filter === "all" ||
      t.faith === filter ||
      t.faith === "all" ||
      (t.faith === "other" && false);
    const motivation = [];
    {
      const sermonsAll = [
        ...sermons,
        ...seasonal.filter((t) => t.kind === "sermon" && !sermons.includes(t)),
      ];
      const shortAll = [
        ...all,
        ...seasonal.filter((t) => t.kind !== "sermon" && !all.includes(t)),
      ];
      const pickFaith = (t) =>
        !filter || filter === "all" || t.faith === filter;
      // Interleave sermons and short prayers/reflections so motivation stays varied.
      const a = sermonsAll.filter(pickFaith),
        b = shortAll.filter(pickFaith);
      for (let i = 0; i < Math.max(a.length, b.length); i++) {
        if (i < a.length) motivation.push(a[i]);
        if (i < b.length) motivation.push(b[i]);
      }
      // Seasonal prayers and reflections are woven through the motivation rotation,
      // so year-end and New Year programming is heard across the daypart.
      const seasonalItems = motivation.filter((t) => t.seasonal);
      if (seasonalItems.length) {
        const rest = motivation.filter((t) => !t.seasonal);
        motivation.length = 0;
        let si = 0;
        rest.forEach((t, i) => {
          motivation.push(t);
          if (si < seasonalItems.length * 3) {
            motivation.push(seasonalItems[si % seasonalItems.length]);
            si++;
          }
        });
        while (si < seasonalItems.length) {
          motivation.push(seasonalItems[si % seasonalItems.length]);
          si++;
        }
      }
    }
    const partSeconds =
      {
        morning: 7 * 3600,
        midday: 6 * 3600,
        evening: 3 * 3600,
        night: 8 * 3600,
      }[part] || 6 * 3600;
    const out = [];
    let clock = 0;
    const lastAt = new Map();
    const push = (t) => {
      if (!t) return;
      if (clock >= partSeconds && !t.dramaTail) return;
      out.push(t);
      lastAt.set(t.id, clock);
      clock += spanOf(t);
    };
    const since = (t) =>
      lastAt.has(t.id) ? clock - lastAt.get(t.id) : Infinity;
    // Songs: rotate station music, and place one MC Confess track about every 15 minutes.
    // MC Confess tracks never play back-to-back, and the same one waits about an hour before returning.
    const isFounderSong = (t) =>
      t && (t.artist === "MC Confess" || t.voice === "MC Confess");
    const stationSongs = songs.filter((t) => !isFounderSong(t));
    const founderSongs = songs.filter(isFounderSong);
    let seededFounderAt = null,
      seededLastSongKey = "";
    let lastSongKey = "";
    let lastFounderAt = -15 * 60;
    // Fair rotation (29 Dec 2026): always play the song whose last play is furthest in the past,
    // so as more songs arrive no song repeats sooner than it has to. Reprises share their song's key.
    const songKeyLastPlayed = new Map();
    const songIdLastPlayed = new Map();
    // Carry each song's last play over from the previous daypart, so a song that closed one
    // daypart does not open the next one a few minutes later.
    // Carry each song's last play over from the daypart before, rebuilt exactly as it aired.
    // seedFrom is that aired list, prepared by airedSeedList(); null means start with no history.
    if (
      seedFrom &&
      seedFrom.length &&
      !(typeof when === "string" && DAYPARTS[when])
    ) {
      try {
        const segStart = countdownTimelineStart(when);
        const prev = seedFrom;
        let cursor = countdownTimelineStart(new Date(segStart - 1000));
        const prevEnd = segStart;
        for (let i = 0, n = 0; n < 4000; i++, n++) {
          const x = prev[i % prev.length];
          if (!x) break;
          if (cursor >= prevEnd) break;
          if (x.kind === "song") {
            const k = songKey(x);
            const rel = (cursor - segStart) / 1000;
            seededLastSongKey = k;
            if (x.artist === "MC Confess" || x.voice === "MC Confess")
              seededFounderAt = rel;
            if (!songKeyLastPlayed.has(k) || songKeyLastPlayed.get(k) < rel)
              songKeyLastPlayed.set(k, rel);
            if (!songIdLastPlayed.has(x.id) || songIdLastPlayed.get(x.id) < rel)
              songIdLastPlayed.set(x.id, rel);
          }
          cursor += spanOf(x) * 1000;
        }
      } catch (e) {}
    }
    // Apply what the previous daypart left behind (this used to run before the seeding above).
    if (seededFounderAt !== null) lastFounderAt = seededFounderAt;
    if (seededLastSongKey) lastSongKey = seededLastSongKey;
    const keyAge = (t) =>
      songKeyLastPlayed.has(songKey(t))
        ? clock - songKeyLastPlayed.get(songKey(t))
        : Infinity;
    const idAge = (t) =>
      songIdLastPlayed.has(t.id)
        ? clock - songIdLastPlayed.get(t.id)
        : Infinity;
    // Prefer the song heard longest ago; when a song has another version (a reprise), give the turn
    // to the version heard longest ago, so every recording stays in rotation.
    const older = (t) => [keyAge(t), idAge(t)];
    const isOlder = (a, b) => {
      const x = older(a),
        y = older(b);
      return x[0] > y[0] || (x[0] === y[0] && x[1] > y[1]);
    };
    const markSong = (t) => {
      songKeyLastPlayed.set(songKey(t), clock);
      songIdLastPlayed.set(t.id, clock);
      lastSongKey = songKey(t);
    };
    const nextStationSong = () => {
      const pool = stationSongs.length ? stationSongs : songs;
      if (!pool.length) return null;
      let best = null;
      for (const t of pool) {
        if (songKey(t) === lastSongKey && pool.length > 1) continue;
        if (!best || isOlder(t, best)) best = t;
      }
      const t = best || pool[0];
      markSong(t);
      return t;
    };
    const nextFounderSong = () => {
      if (!founderSongs.length) return null;
      let best = null,
        bestRested = null;
      for (const t of founderSongs) {
        if (songKey(t) === lastSongKey && founderSongs.length > 1) continue;
        if (!best || isOlder(t, best)) best = t;
        if (keyAge(t) >= 55 * 60 && (!bestRested || isOlder(t, bestRested)))
          bestRested = t;
      }
      const t = bestRested || best || founderSongs[0];
      markSong(t);
      lastFounderAt = clock;
      return t;
    };
    const nextSong = () => {
      if (!songs.length) return null;
      const prev = out[out.length - 1];
      const founderDue =
        founderSongs.length &&
        clock - lastFounderAt >= 15 * 60 &&
        !isFounderSong(prev);
      if (founderDue) return nextFounderSong();
      if (stationSongs.length) return nextStationSong();
      if (
        founderSongs.length &&
        !isFounderSong(prev) &&
        clock - lastFounderAt >= 8 * 60
      )
        return nextFounderSong();
      return nextStationSong();
    };
    // Station imaging: rotate all jingles and station IDs; never the same one twice in a row,
    // and prefer one not heard for at least 50 minutes.
    const imaging = [...jingles];
    let imagingCursor =
      Math.max(0, ["morning", "midday", "evening", "night"].indexOf(part)) * 3;
    let lastImaging = "";
    const nextImaging = () => {
      if (!imaging.length) return null;
      let fallback = null;
      for (let k = 0; k < imaging.length; k++) {
        const t = imaging[(imagingCursor + k) % imaging.length];
        if (t.id === lastImaging) continue;
        if (!fallback || since(t) > since(fallback)) fallback = t;
        if (since(t) >= 50 * 60) {
          imagingCursor = (imagingCursor + k + 1) % imaging.length;
          lastImaging = t.id;
          return t;
        }
      }
      const t = fallback || imaging[0];
      imagingCursor = (imaging.indexOf(t) + 1) % imaging.length;
      lastImaging = t.id;
      return t;
    };
    let motivationCursor = 0,
      lastMotivationTitle = "";
    const airedDedicated = new Set();
    const nextMotivation = () => {
      if (!motivation.length) return null;
      // Daypart sermons come first in the motivation rotation, so each daypart keeps its own voice.
      const pending = motivation.find(
        (t) =>
          t.kind === "sermon" &&
          t.dedicatedDaypart &&
          !airedDedicated.has(t.id),
      );
      if (pending) {
        airedDedicated.add(pending.id);
        lastMotivationTitle = pending.title;
        lastAt.set(pending.id, clock);
        return pending;
      }
      const seasonalPending = motivation.find(
        (t) => t.seasonal && !airedDedicated.has(t.id),
      );
      if (seasonalPending && airedDedicated.size < 12) {
        airedDedicated.add(seasonalPending.id);
        lastMotivationTitle = seasonalPending.title;
        return seasonalPending;
      }
      let fallback = null;
      for (let k = 0; k < motivation.length; k++) {
        const t = motivation[(motivationCursor + k) % motivation.length];
        if (t.title === lastMotivationTitle) continue;
        if (!fallback || since(t) > since(fallback)) fallback = t;
        if (since(t) >= 45 * 60) {
          motivationCursor = (motivationCursor + k + 1) % motivation.length;
          lastMotivationTitle = t.title;
          return t;
        }
      }
      const t = fallback || motivation[0];
      motivationCursor = (motivation.indexOf(t) + 1) % motivation.length;
      lastMotivationTitle = t.title;
      return t;
    };
    // Dramas: fixed daypart order, one drama about every 75 minutes, never the same drama twice in a daypart
    // unless every drama has already aired.
    let dramaCursor = 0,
      lastDramaAt = -Infinity;
    const airedDramas = new Set();
    const nextDrama = () => {
      if (!dramas.length) return null;
      for (let k = 0; k < dramas.length; k++) {
        const t = dramas[(dramaCursor + k) % dramas.length];
        if (!airedDramas.has(t.id)) {
          dramaCursor = (dramaCursor + k + 1) % dramas.length;
          airedDramas.add(t.id);
          return t;
        }
      }
      const t = dramas[dramaCursor % dramas.length];
      dramaCursor++;
      return t;
    };
    // Fixed repeating hour clock (28 Dec 2026):
    // station ID + host opener, 2 songs (one MC Confess), jingle, 3 songs,
    // jingle, short prayer, 2 songs (MC Confess), jingle, drama with intro and outro,
    // 2 songs, jingle, motivation, 3 songs (MC Confess), then the next hour.
    const prayerPool = [...all, ...seasonal].filter(
      (t) =>
        t.kind === "prayer" &&
        (!filter || filter === "all" || t.faith === filter),
    );
    const encouragePool = [...motivation, ...seasonal].filter(
      (t, i, arr) =>
        t.kind !== "prayer" &&
        arr.findIndex((x) => x.id === t.id) === i &&
        (!filter ||
          filter === "all" ||
          t.faith === filter ||
          t.faith === "all"),
    );
    const hourCount = Math.max(1, Math.ceil(partSeconds / 3000) + 1);
    let prayerCursor = 0,
      encourageCursor = 0;
    const airedEncourage = new Set();
    const airedPrayer = new Set();
    const nextPrayer = () => {
      const pool = prayerPool.length ? prayerPool : motivation;
      if (!pool.length) return null;
      const seasonalPending = pool.find(
        (t) => t.seasonal && !airedPrayer.has(t.id),
      );
      if (seasonalPending) {
        airedPrayer.add(seasonalPending.id);
        return seasonalPending;
      }
      // Year-end reflections are short prayers; use them in the prayer slot when the
      // motivation slot is reserved for this daypart's own sermons.
      const seasonalTalk = [...seasonal, ...encouragePool].filter(
        (t, i, arr) =>
          t.seasonal &&
          t.kind === "sermon" &&
          arr.findIndex((x) => x.id === t.id) === i &&
          (!filter ||
            filter === "all" ||
            t.faith === filter ||
            t.faith === "all"),
      );
      const seasonalSermon = seasonalTalk.find((t) => !airedPrayer.has(t.id));
      if (seasonalSermon) {
        airedPrayer.add(seasonalSermon.id);
        return seasonalSermon;
      }
      const t = pool[prayerCursor % pool.length];
      prayerCursor++;
      return t;
    };
    const nextEncourage = () => {
      const pool = encouragePool.length ? encouragePool : motivation;
      if (!pool.length) return null;
      const dedicated = pool.find(
        (t) => t.dedicatedDaypart && !airedEncourage.has(t.id),
      );
      if (dedicated) {
        airedEncourage.add(dedicated.id);
        return dedicated;
      }
      const seasonalPending = pool.find(
        (t) => t.seasonal && !airedEncourage.has(t.id),
      );
      if (seasonalPending) {
        airedEncourage.add(seasonalPending.id);
        return seasonalPending;
      }
      const t = pool[encourageCursor % pool.length];
      encourageCursor++;
      return t;
    };
    const stationIds = imaging.filter((j) => /radio-id-/.test(j.id));
    let stationIdCursor = Math.max(
      0,
      ["morning", "midday", "evening", "night"].indexOf(part),
    );
    const nextStationId = () => {
      const pool = stationIds.length ? stationIds : imaging;
      if (!pool.length) return nextImaging();
      let choice = null;
      for (let k = 0; k < pool.length; k++) {
        const t = pool[(stationIdCursor + k) % pool.length];
        if (t.id === lastImaging) continue;
        choice = t;
        stationIdCursor = (stationIdCursor + k + 1) % pool.length;
        break;
      }
      const t = choice || pool[stationIdCursor % pool.length];
      lastImaging = t.id;
      return t;
    };
    const dramasStable = [...dramas];
    const pushSongs = (count, founderSlot) => {
      for (let i = 0; i < count; i++) {
        if (i === founderSlot && founderSongs.length) {
          const prev = out[out.length - 1];
          if (!isFounderSong(prev)) {
            push(nextFounderSong());
            continue;
          }
        }
        push(nextStationSong());
      }
    };
    const countdownStart =
      typeof when === "string" && DAYPARTS[when]
        ? null
        : Math.round(countdownTimelineStart(when));
    const pushCountdown = () => {
      if (
        countdownStart === null ||
        !out.length ||
        out[out.length - 1].kind !== "jingle"
      )
        return;
      const c = countdownFor(new Date(countdownStart + clock * 1000));
      if (!c) return;
      const end = countdownFor(
        new Date(countdownStart + (clock + spanOf(c)) * 1000),
      );
      if (end && end.countdownDate === c.countdownDate) push(c);
    };
    for (let hour = 0; hour < hourCount && clock < partSeconds; hour++) {
      // Finish the hour that is already underway so each hour keeps prayer, drama and motivation.
      push(nextStationId());
      if (part !== "evening") push(hostById("radio-host-open-" + part));
      pushSongs(2, 1);
      push(nextImaging());
      pushCountdown();
      pushSongs(3, -1);
      push(nextImaging());
      push(nextPrayer());
      pushSongs(2, 0);
      push(nextImaging());
      const drama = dramasStable.length
        ? dramasStable[hour % dramasStable.length]
        : null;
      // Count the host intro too, so a drama never starts so late that it runs past the end of its daypart.
      const dramaIntroClip = hostById("radio-host-drama-intro");
      const dramaFits =
        drama &&
        clock + (dramaIntroClip ? spanOf(dramaIntroClip) : 0) + spanOf(drama) <
          partSeconds;
      if (dramaFits) {
        push(hostById("radio-host-drama-intro"));
        push(drama);
      }
      const outro = hostById("radio-host-drama-outro");
      if (outro && dramaFits) push({ ...outro, dramaTail: true });
      pushSongs(2, -1);
      push(nextImaging());
      pushCountdown();
      const encouragement = nextEncourage();
      if (encouragement) push(encouragement);
      push(hostById("radio-host-motivation-outro"));
      pushSongs(3, 1);
    }
    if (!out.length) return [];
    return out;
  }
  function buildLegacyPlaylist(
    manifest,
    studio,
    filter = "all",
    when = Date.now(),
  ) {
    const part =
      typeof when === "string" && DAYPARTS[when] ? when : daypart(when).id;
    const special =
      typeof when === "string" && DAYPARTS[when] ? null : season(when);
    const timing = root.KoralifeRadioTiming || {};
    const prayers = [];
    const seen = new Set();
    for (const c of Object.values((manifest && manifest.clips) || {})) {
      if (!c || c.provider !== "Koralife Voice" || !c.file || seen.has(c.file))
        continue;
      seen.add(c.file);
      const duration = Number(c.durationSeconds);
      if (!(duration > 0)) continue;
      let m;
      if ((m = /^topical-([a-z]+)-[a-z]+-([a-z]+)$/.exec(c.id))) {
        const topic = TOPICS[m[2]] || "Prayer";
        prayers.push({
          id: c.id,
          file: c.file,
          voice: c.voice,
          faith: m[1],
          title: topic,
          topic: "Scripture & Prayer",
          duration,
          kind: "prayer",
        });
      } else if (
        (m =
          /^daily-(\d{4})-(\d{2})-(\d{2})-(morning|night)-([a-z]+)-[a-z]+$/.exec(
            c.id,
          ))
      ) {
        const special =
          m[2] === "01" && m[3] === "01"
            ? "New Year's Day"
            : m[2] === "12" && m[3] === "31"
              ? "New Year's Eve"
              : m[2] === "12" && m[3] === "25"
                ? "Christmas"
                : "Daily Prayer";
        const prayer = {
          id: c.id,
          file: c.file,
          voice: c.voice,
          faith: m[5],
          title: special + " · " + (m[4] === "morning" ? "Morning" : "Night"),
          topic: "Scripture & Prayer",
          duration,
          kind: "prayer",
        };
        if (m[2] === "12" && m[3] === "31") prayer.seasonal = "pre-new-year";
        if (m[2] === "01" && m[3] === "01") prayer.seasonal = "new-year";
        prayers.push(prayer);
      } else {
        prayers.push({
          id: c.id,
          file: c.file,
          voice: c.voice,
          faith: "other",
          title: "A quiet moment",
          topic: "Guided reflection",
          duration,
          kind: "reflection",
        });
      }
    }
    const featured = (studio || []).filter(
      (c) =>
        c &&
        c.file &&
        (c.kind === "song" ||
          c.kind === "jingle" ||
          c.kind === "sermon" ||
          c.kind === "drama"),
    );
    const reflections = (studio || []).filter(
      (c) =>
        c &&
        c.file &&
        !seen.has(c.file) &&
        !["song", "jingle", "sermon", "drama"].includes(c.kind),
    );
    const all = [];
    let r = 0;
    prayers.forEach((p, i) => {
      all.push(p);
      if ((i + 1) % 2 === 0 && r < reflections.length)
        all.push(reflections[r++]);
    });
    while (r < reflections.length) all.push(reflections[r++]);
    const timingFor = (t) => {
      const cue = timing[t.file] || {};
      return { ...t, ...cue, dayparts: allowedDayparts(t) };
    };
    const fits = (t) =>
      allowedDayparts(t).includes(part) &&
      (!t.seasonal || !!(special && special.include.includes(t.seasonal))) &&
      (t.seasonal !== "watchnight" || isWatchnight(when)) &&
      scheduledImagingFits(t, when);
    all.splice(0, all.length, ...all.filter(fits).map(timingFor));
    featured.splice(
      0,
      featured.length,
      ...featured.filter(fits).map(timingFor),
    );
    const seasonal = [...featured, ...all].filter((t) => t.seasonal);
    if (special) {
      // Seasonal recordings receive their own place in the rotation.
      featured.splice(
        0,
        featured.length,
        ...featured.filter((t) => !t.seasonal),
      );
      all.splice(0, all.length, ...all.filter((t) => !t.seasonal));
      if (special.emphasize) {
        const score = (t) => {
          const text = (
            t.id +
            " " +
            t.title +
            " " +
            t.topic +
            " " +
            (t.tags || []).join(" ")
          ).toLowerCase();
          return special.emphasize.some((word) => text.includes(word)) ? 1 : 0;
        };
        all.sort((x, y) => score(y) - score(x));
        featured.sort((x, y) => score(y) - score(x));
      }
    }
    const dramas = featured.filter((c) => c.kind === "drama");
    // Feature the drama written for this Atlanta daypart, then rotate through all seven.
    const dramaOrder =
      {
        morning: [
          "the-quiet-table",
          "the-second-door",
          "the-porch-light",
          "the-unfinished-blueprint",
          "the-wrong-turn-on-peachtree",
          "the-last-train-out-of-midnight",
          "the-2am-call",
        ],
        midday: [
          "the-unfinished-blueprint",
          "the-second-door",
          "the-quiet-table",
          "the-wrong-turn-on-peachtree",
          "the-porch-light",
          "the-last-train-out-of-midnight",
          "the-2am-call",
        ],
        evening: [
          "the-wrong-turn-on-peachtree",
          "the-porch-light",
          "the-second-door",
          "the-last-train-out-of-midnight",
          "the-quiet-table",
          "the-unfinished-blueprint",
          "the-2am-call",
        ],
        night: [
          "the-2am-call",
          "the-last-train-out-of-midnight",
          "the-porch-light",
          "the-wrong-turn-on-peachtree",
          "the-quiet-table",
          "the-second-door",
          "the-unfinished-blueprint",
        ],
      }[part] || [];
    const dramaRank = (t) => {
      const i = dramaOrder.indexOf(
        String(t.id || "").replace(/^radio-drama-/, ""),
      );
      return i < 0 ? dramaOrder.length : i;
    };
    dramas.sort((x, y) => dramaRank(x) - dramaRank(y));
    const jingles = featured.filter((c) => c.kind === "jingle");
    const songs = featured.filter(
      (c) =>
        c.kind === "song" &&
        (!c.faith || c.faith === "all" || c.faith === filter),
    );
    const sermons = featured
      .filter((c) => c.kind === "sermon")
      .sort(
        (x, y) => Number(!!y.dedicatedDaypart) - Number(!!x.dedicatedDaypart),
      );
    songs.sort((x, y) => Number(!!y.addedRotation) - Number(!!x.addedRotation));
    jingles.sort(
      (x, y) => Number(!!y.addedRotation) - Number(!!x.addedRotation),
    );
    const programs = [];
    for (let i = 0; i < Math.max(songs.length, sermons.length); i++) {
      if (i < songs.length) programs.push([songs[i]]);
      if (i < sermons.length) programs.push([sermons[i]]);
    }
    // Keep the earlier short prayers and reflections together in small devotional segments.
    const devotional = [];
    for (let i = 0; i < all.length; i += 3)
      devotional.push(all.slice(i, i + 3));
    const blocks = [];
    if (!programs.length) blocks.push(...devotional);
    else {
      let d = 0;
      programs.forEach((p, i) => {
        blocks.push(p);
        const target = Math.round(
          ((i + 1) * devotional.length) / programs.length,
        );
        while (d < target) blocks.push(devotional[d++]);
      });
    }
    if (seasonal.length) {
      // Spread seasonal prayers evenly throughout the daypart.
      const initial = blocks.length;
      seasonal.forEach((t, i) => {
        const at = Math.min(
          blocks.length,
          1 +
            Math.floor(((i + 0.5) * Math.max(1, initial)) / seasonal.length) +
            i,
        );
        blocks.splice(at, 0, [t]);
      });
    }
    // Spread Koralife Original Dramas across every Atlanta daypart.
    // The existing weaving adds a station jingle after each program block.
    const initialBlocks = blocks.length;
    dramas.forEach((drama, i) => {
      const at = Math.min(
        blocks.length,
        (initialBlocks ? 1 : 0) +
          Math.floor((i * Math.max(1, initialBlocks - 1)) / dramas.length) +
          i,
      );
      blocks.splice(at, 0, [drama]);
    });
    let transitionJingles = jingles;
    if (
      dramas.length &&
      ["morning", "midday", "evening", "night"].includes(part)
    ) {
      // A varied drive-time rotation: alternate music, encouragement, reflection and drama.
      const groups = new Map();
      for (const t of all) {
        const key = t.topic || t.title;
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(t);
      }
      const spread = (items, offset = 0) =>
        items.map((item, i) => ({ item, score: (i + offset) / items.length }));
      const mixed = [...groups.values()]
        .flatMap((group, g, arr) => spread(group, (g + 0.5) / arr.length))
        .sort((x, y) => x.score - y.score)
        .map((x) => x.item);
      const shortSegments = [];
      for (let i = 0; i < mixed.length; i += 3)
        shortSegments.push(mixed.slice(i, i + 3));

      const seasonalSermons = seasonal.filter((t) => t.kind === "sermon");
      const otherSeasonal = seasonal.filter((t) => t.kind !== "sermon");
      const encouraging = [];
      for (
        let i = 0;
        i < Math.max(sermons.length, seasonalSermons.length);
        i++
      ) {
        if (i < sermons.length) encouraging.push([sermons[i]]);
        if (i < seasonalSermons.length) encouraging.push([seasonalSermons[i]]);
      }
      otherSeasonal.forEach((t, i) =>
        shortSegments.splice(Math.min(shortSegments.length, 1 + i * 3), 0, [t]),
      );

      // Bring each appropriate song back later in the rotation, keeping the music varied.
      const musicQueue = [...songs];
      if (songs.length > 1) musicQueue.push(...songs.slice(1), songs[0]);
      const musicBlocks = musicQueue.map((t) => [t]);
      // Distribute every category throughout the full rotation, avoiding long runs of one type.
      const varied = [
        ...spread(musicBlocks, 0),
        ...spread(encouraging, 0.35),
        ...spread(shortSegments, 0.7),
        ...spread(
          dramas.map((t) => [t]),
          0.45,
        ),
      ]
        .sort((x, y) => x.score - y.score)
        .map((x) => x.item);
      // Open with music, then bring in the first drama early.
      const firstSong = varied.findIndex((block) => block[0].kind === "song");
      if (firstSong > 0) varied.unshift(...varied.splice(firstSong, 1));
      const firstDrama = varied.findIndex((block) => block[0].kind === "drama");
      if (firstDrama > 2) varied.splice(2, 0, ...varied.splice(firstDrama, 1));
      // Separate consecutive sermons with a nearby prayer, reflection, or song.
      for (let i = 1; i < varied.length; i++) {
        if (
          varied[i][0].kind === "sermon" &&
          varied[i - 1][0].kind === "sermon"
        ) {
          const k = varied.findIndex(
            (block, j) =>
              j > i &&
              j <= i + 3 &&
              block[0].kind !== "sermon" &&
              block[0].kind !== "drama",
          );
          if (k > i) {
            const [separator] = varied.splice(k, 1);
            varied.splice(i, 0, separator);
          }
        }
      }
      blocks.splice(0, blocks.length, ...varied);

      // Keep most transitions brief while retaining every station jingle.
      const brief = jingles.filter((t) => t.duration <= 25);
      const longer = jingles.filter((t) => t.duration > 25);
      if (brief.length) {
        transitionJingles = [];
        let b = 0,
          l = 0;
        for (let i = 0; i < Math.max(blocks.length, jingles.length); i++) {
          if (longer.length && i % 8 === 7)
            transitionJingles.push(longer[l++ % longer.length]);
          else transitionJingles.push(brief[b++ % brief.length]);
        }
      }
    }
    const woven = [];
    let j = 0;
    for (let i = 0; i < blocks.length; i++) {
      const block = blocks[i],
        next = blocks[(i + 1) % blocks.length];
      woven.push(...block);
      const last = block[block.length - 1];
      // Some short reflections flow directly into the next program, leaving more airtime for content.
      const direct =
        dramas.length &&
        ["morning", "midday", "evening", "night"].includes(part) &&
        last &&
        ["prayer", "reflection"].includes(last.kind) &&
        next &&
        ["song", "sermon"].includes(next[0].kind);
      if (transitionJingles.length && !direct)
        woven.push(transitionJingles[j++ % transitionJingles.length]);
    }
    // Additional jingles remain available in other dayparts; never play two jingles consecutively.
    if (!filter || filter === "all") return woven;
    return [...seasonal, ...dramas, ...sermons, ...all].filter(
      (t) => t.faith === filter,
    );
  }
  // Song history chain (29 Dec 2026): rebuild each earlier daypart from a fixed start, each one
  // seeded by the one before it exactly as it aired, so a daypart always knows what really closed
  // the previous one. Results are cached per daypart.
  const SONG_CHAIN_EPOCH = Date.UTC(2026, 11, 20, 5, 0, 0);
  const songChainCache = new Map();
  function trimLoopJingle(list) {
    while (
      list.length > 1 &&
      list[list.length - 1].kind === "jingle" &&
      list[0].kind === "jingle"
    )
      list.pop();
    return list;
  }
  function airedSeedList(manifest, studio, filter, when) {
    if (typeof when === "string" && DAYPARTS[when]) return null;
    const target = countdownTimelineStart(when);
    if (!(target > SONG_CHAIN_EPOCH)) return null;
    const cacheKey = filter + "|" + target;
    if (songChainCache.has(cacheKey)) return songChainCache.get(cacheKey);
    // Find the segment just before the target, and the chain of segments leading to it.
    const starts = [];
    let cursor = target;
    for (let n = 0; n < 400; n++) {
      const prevWhen = new Date(cursor - 1000);
      if (cursor - prevWhen.getTime() >= 60000) break;
      const prevStart = countdownTimelineStart(prevWhen);
      if (!(prevStart < cursor)) break;
      starts.push({
        start: prevStart,
        when: prevWhen,
        watch: isWatchnight(prevWhen),
      });
      cursor = prevStart;
      if (prevStart <= SONG_CHAIN_EPOCH) break;
    }
    starts.reverse();
    let last = null;
    for (const seg of starts) {
      const key = filter + "|" + seg.start;
      let list;
      if (seg.watch) {
        list = null;
      } else if (songChainCache.has("aired|" + key)) {
        list = songChainCache.get("aired|" + key);
      } else {
        list = trimLoopJingle(
          buildRegularPlaylist(
            manifest,
            studio,
            filter,
            seg.when,
            2,
            false,
            last,
          ),
        );
        songChainCache.set("aired|" + key, list);
      }
      last = list;
    }
    songChainCache.set(cacheKey, last);
    return last;
  }

  // Hourly Maya and Leo promo (jingle 7) and Happy New Year jingles on New Year's Day only.
  // Runs on the finished schedule (after the live host presenter), replacing existing jingle
  // slots so jingles never become back-to-back. Judged by each slot's own Atlanta air time.
  let placingScheduled = false;
  function previousSegmentLastJingle(studio, when, start) {
    try {
      if (!(start > 0)) return "";
      placingScheduled = true;
      try {
        const prevWhen = new Date(start - 1000);
        if (isWatchnight(prevWhen)) return "";
        const list = buildPlaylist(
          root.KoralifeVoiceManifest,
          studio,
          "christian",
          prevWhen,
        );
        if (!list || !list.length) return "";
        const prevStart = countdownTimelineStart(prevWhen);
        // Walk the previous segment's own offsets. Sampling by time can skip a short jingle.
        let z = 0,
          last = "",
          guard = 0;
        while (guard++ < 8) {
          let found = false;
          for (let i = 0; i < list.length; i++) {
            const air = prevStart + z * 1000;
            if (air >= start - 200) return last;
            if (list[i] && list[i].kind === "jingle") {
              last = list[i].id;
              found = true;
            }
            z += spanOf(list[i]);
          }
          if (!found && guard > 1) break;
          if (prevStart + z * 1000 >= start - 200) break;
        }
        return last;
      } finally {
        placingScheduled = false;
      }
    } catch (e) {
      placingScheduled = false;
    }
    return "";
  }
  const NEW_YEAR_JINGLE_DATE = "2027-01-01";
  function placeScheduledJingles(list, studio, when) {
    if (!Array.isArray(list) || !list.length) return list;
    if (typeof when === "string" && DAYPARTS[when]) return list;
    if (isWatchnight(when) || list.some((t) => t && t.watchnight)) return list;
    const catalog = studio || [];
    const promo = catalog.find((t) => t && t.hourlyPromo && t.file) || null;
    const hny = catalog.filter((t) => t && t.newYearJingle && t.file);
    if (!promo && !hny.length) return list;
    const start = countdownTimelineStart(when);
    const out = list.slice();
    const at = [];
    let z = 0;
    for (const t of out) {
      at.push(z);
      z += spanOf(t);
    }
    const airTime = (i) => new Date(start + at[i] * 1000 + 200);
    const hourKey = (d) => {
      const p = stationParts(d);
      return p.year + "-" + p.month + "-" + p.day + "-" + p.hour;
    };
    const isJ = (t) => !!t && t.kind === "jingle";
    const standalone = (i) =>
      isJ(out[i]) &&
      !(i > 0 && isJ(out[i - 1])) &&
      !(i < out.length - 1 && isJ(out[i + 1]));
    const stamp = (t, flags) => ({
      ...t,
      kind: "jingle",
      dayparts: allowedDayparts(t),
      ...flags,
    });
    // Happy New Year jingles: every other jingle slot on Jan 1 (Atlanta), rotating the three,
    // never the same one twice in a row, mixed with the station jingles.
    if (hny.length) {
      // Jan 1 only: jingle slots alternate between a Happy New Year jingle and a station jingle,
      // and the Happy New Year jingles rotate 1, 2, 3, never the same one twice in a row.
      let slot = 0,
        turn = 0,
        prevJ = "";
      const hnyAt = [];
      for (let i = 0; i < out.length; i++) {
        if (!isJ(out[i])) continue;
        if (stationDate(airTime(i)) !== NEW_YEAR_JINGLE_DATE) {
          prevJ = out[i].id;
          continue;
        }
        if (slot++ % 2 === 1) {
          prevJ = out[i].id;
          continue;
        }
        let pick = hny[turn++ % hny.length];
        if (hny.length > 1 && pick.id === prevJ)
          pick = hny[turn++ % hny.length];
        out[i] = stamp(pick, { newYearJingle: true });
        hnyAt.push(i);
        prevJ = pick.id;
      }
      // Daypart edges: read what really aired before this segment from the played timeline,
      // and make sure the first Happy New Year jingle heard in this segment is not that one.
      if (!placingScheduled && hny.length > 1) {
        const prevLast = previousSegmentLastJingle(studio, when, start);
        for (const i of hnyAt) {
          if (airTime(i).getTime() >= start + 20 * 60 * 1000) break;
          if (prevLast && out[i].id === prevLast) {
            const idx = hny.findIndex((h) => h.id === out[i].id);
            out[i] = stamp(hny[(idx + 1) % hny.length], {
              newYearJingle: true,
            });
          }
          break;
        }
      }
    }
    // Jingle 7: about once an hour, in one jingle slot between :15 and :50 past the hour.
    if (promo) {
      const hours = new Map();
      for (let i = 0; i < out.length; i++) {
        if (!standalone(i)) continue;
        const d = airTime(i),
          k = hourKey(d);
        if (!hours.has(k)) hours.set(k, []);
        hours.get(k).push(i);
      }
      for (const [k, slots] of hours) {
        if (slots.some((i) => out[i].hourlyPromo)) continue;
        const minute = (i) => stationParts(airTime(i)).minute;
        let pick = slots.find(
          (i) => minute(i) >= 15 && minute(i) <= 50 && !out[i].newYearJingle,
        );
        if (pick === undefined) pick = slots.find((i) => !out[i].newYearJingle);
        if (pick === undefined) pick = slots[0];
        if (pick === undefined) continue;
        // Keep the slot's neighbours from matching the promo (they are not jingles anyway).
        out[pick] = stamp(promo, { hourlyPromo: true });
      }
    }
    return out;
  }
  // Place top-of-hour announcements at the first suitable break after the Atlanta hour.
  // All other recordings, including half-hour announcements and prayers, keep their order.
  function alignHourly(list, when) {
    if (
      !Array.isArray(list) ||
      !list.length ||
      typeof when === "string" ||
      isWatchnight(when)
    )
      return list;
    const sp = (t) =>
      Number(t.segueAt) > 0 ? Number(t.segueAt) : Number(t.duration) || 0;
    const hourly = (t) =>
      !!t &&
      t.role === "time" &&
      t.id &&
      t.id.indexOf("live-host-time-") === 0 &&
      t.id.endsWith("00") &&
      t.id.length === 19;
    const announcements = list.filter(hourly);
    if (!announcements.length) return list;
    const d = asDate(when),
      start = countdownTimelineStart(d);
    const part = daypart(d);
    let end = d.getTime() + part.remaining * 1000;
    const final = list.filter((t) => !hourly(t));
    const base = [];
    let total = 0;
    for (const t of final) {
      base.push(total);
      total += sp(t);
    }
    base.push(total);
    const dramaPair = (a, b) => a.kind === "drama" || b.kind === "drama";
    const safe = (k) => {
      if (k === 0) {
        return false;
      }
      const t = final[k],
        prev = final[k - 1];
      if (!t) return false;
      if (
        t.countdownDate ||
        prev.countdownDate ||
        prev.dramaTail ||
        dramaPair(t, prev)
      )
        return false;
      if (
        (t.role || "").indexOf("drama") === 0 ||
        ((prev.role || "").indexOf("drama") === 0 &&
          prev.role !== "drama-outro")
      )
        return false;
      if (t.role === "song-back" || prev.role === "song-intro") return false;
      if (
        prev.kind === "jingle" &&
        String(t.id || "").indexOf("radio-host-open-") === 0
      )
        return false;
      if (
        (prev.role || "").indexOf("prayer-lead") >= 0 ||
        (prev.role || "").endsWith("-lead-night-1")
      )
        return false;
      if (
        t.kind === "prayer" ||
        t.kind === "sermon" ||
        t.kind === "reflection"
      ) {
        if (prev.liveHost) return false;
      }
      if (prev.kind === "time" || prev.role === "time") return false;
      if (t.liveHost && prev.liveHost) {
        return prev.role === "song-back" || prev.role === "drama-outro";
      }
      return true;
    };
    const picks = [],
      placed = new Set();
    let added = 0,
      lastK = 0;
    for (let s = Math.ceil(start / 3600000) * 3600000; s < end; s += 3600000) {
      const p = stationParts(s);
      const id = "live-host-time-" + pad(p.hour) + "00";
      const a = announcements.find((x) => x.id === id && !placed.has(x));
      if (!a) continue;
      let best = -1;
      for (let k = lastK; k < final.length; k++) {
        const at = start + (base[k] + added) * 1000;
        if (at >= end) break;
        if (at < s) {
          // A segment that starts exactly on the hour may open with its station identity.
          continue;
        }
        if (!safe(k)) continue;
        if (k === 0 && s !== start) continue;
        best = k;
        break;
      }
      if (best >= 0) {
        picks.push({ k: best, a });
        placed.add(a);
        added += sp(a);
        lastK = best;
      }
    }
    // Preserve any announcement that could not be placed.
    for (const a of announcements) {
      if (placed.has(a)) continue;
      let idx = list.indexOf(a),
        k = final.length;
      for (let j = idx + 1; j < list.length; j++) {
        const q = final.indexOf(list[j]);
        if (q >= 0) {
          k = q;
          break;
        }
      }
      picks.push({ k, a });
    }
    picks.sort((a, b) => a.k - b.k);
    const out = [];
    let j = 0;
    for (let k = 0; k <= final.length; k++) {
      while (j < picks.length && picks[j].k === k) out.push(picks[j++].a);
      if (k < final.length) out.push(final[k]);
    }
    return out;
  }

  let buildingBase = false;
  let baseCore = null;
  function buildPlaylist(manifest, studio, filter = "all", when = Date.now()) {
    const regular = isWatchnight(when)
      ? buildLegacyPlaylist(manifest, studio, filter, when)
      : buildRegularPlaylist(
          manifest,
          studio,
          filter,
          when,
          2,
          false,
          airedSeedList(manifest, studio, filter, when),
        );
    if (!isWatchnight(when)) {
      // The daypart list repeats, so a closing station ID must not run straight into the opening one.
      while (
        regular.length > 1 &&
        regular[regular.length - 1].kind === "jingle" &&
        regular[0].kind === "jingle"
      )
        regular.pop();
      // Live host presenter (preview): presenter links and half-hour prayers on top of the hour clock.
      if (root.KoralifeLiveHost && !buildingBase) {
        buildingBase = true;
        try {
          const scheduled = placeScheduledJingles(
              root.KoralifeLiveHost.schedule(
                regular,
                baseCore,
                manifest,
                studio,
                filter,
                when,
              ),
              studio,
              when,
            );
          const withSponsors =
            root.KoralifeSponsorPlace && typeof when !== "string"
              ? root.KoralifeSponsorPlace(
                  scheduled,
                  baseCore,
                  root.KoralifeVoiceDrops.segmentStart(baseCore, new Date(when)),
                )
              : scheduled;
          const aligned = alignHourly(withSponsors, when);
          return root.KoralifeSponsorFinalPass
            ? root.KoralifeSponsorFinalPass(aligned, baseCore, when)
            : aligned;
        } finally {
          buildingBase = false;
        }
      }
      return placeScheduledJingles(regular, studio, when);
    }
    const unique = [],
      seen = new Set();
    for (const t of regular) {
      if (seen.has(t.file)) continue;
      seen.add(t.file);
      if (
        t.kind === "prayer" ||
        t.kind === "reflection" ||
        (t.kind === "sermon" && t.seasonal)
      )
        unique.push(t);
    }
    // Include a tradition's sermon only when that tradition has no separate prayer recording.
    for (const t of regular) {
      if (
        t.kind === "sermon" &&
        !unique.some((x) => x.faith === t.faith) &&
        !unique.includes(t)
      )
        unique.push(t);
    }
    const opening = unique.find((t) => t.seasonal === "watchnight");
    const seasonal = unique.filter((t) => t.seasonal && t !== opening);
    const prayers = unique.filter((t) => t.kind === "prayer" && !t.seasonal);
    const reflections = unique.filter(
      (t) => t.kind === "reflection" || (t.kind === "sermon" && !t.seasonal),
    );
    // Alternate traditions so every listener can find a familiar prayer.
    const groups = new Map();
    for (const t of prayers) {
      if (!groups.has(t.faith)) groups.set(t.faith, []);
      groups.get(t.faith).push(t);
    }
    const mixed = [];
    while ([...groups.values()].some((g) => g.length))
      for (const g of groups.values()) if (g.length) mixed.push(g.shift());
    const body = [...seasonal];
    for (let i = 0; i < Math.max(mixed.length, reflections.length); i++) {
      if (i < mixed.length) body.push(mixed[i]);
      if (i < reflections.length && i % 2 === 1) body.push(reflections[i]);
    }
    for (const t of reflections)
      if (t.kind === "sermon" && !body.includes(t)) body.push(t);
    const result = [];
    if (opening) result.push(opening);
    body.forEach((t, i) => {
      result.push(t);
      if (opening && (i + 1) % 8 === 0 && i < body.length - 1)
        result.push(opening);
    });
    return result.map((t) => ({ ...t, watchnight: true }));
  }
  function onDemandCatalog(manifest, studio) {
    const timing = root.KoralifeRadioTiming || {};
    const result = [],
      seen = new Set();
    const add = (t) => {
      if (!t || !t.file || seen.has(t.id)) return;
      seen.add(t.id);
      result.push({ ...t, ...(timing[t.file] || {}) });
    };
    for (const t of studio || [])
      if (
        t &&
        ["drama", "song", "sermon", "jingle", "reflection"].includes(t.kind)
      )
        add(t);
    for (const c of Object.values((manifest && manifest.clips) || {})) {
      if (
        !c ||
        c.provider !== "Koralife Voice" ||
        !c.file ||
        !(Number(c.durationSeconds) > 0)
      )
        continue;
      let m;
      if ((m = /^topical-([a-z]+)-[a-z]+-([a-z]+)$/.exec(c.id))) {
        add({
          id: c.id,
          file: c.file,
          voice: c.voice,
          faith: m[1],
          title: TOPICS[m[2]] || "Prayer",
          topic: "Scripture & Prayer",
          duration: Number(c.durationSeconds),
          kind: "prayer",
        });
      } else if (
        (m =
          /^daily-(\d{4})-(\d{2})-(\d{2})-(morning|night)-([a-z]+)-[a-z]+$/.exec(
            c.id,
          ))
      ) {
        const special =
          m[2] === "01" && m[3] === "01"
            ? "New Year's Day"
            : m[2] === "12" && m[3] === "31"
              ? "New Year's Eve"
              : m[2] === "12" && m[3] === "25"
                ? "Christmas"
                : "Daily Prayer";
        add({
          id: c.id,
          file: c.file,
          voice: c.voice,
          faith: m[5],
          title: special + " · " + (m[4] === "morning" ? "Morning" : "Night"),
          topic: "Scripture & Prayer",
          duration: Number(c.durationSeconds),
          kind: "prayer",
        });
      }
    }
    return result;
  }
  function position(list, time = Date.now()) {
    if (!list.length) return { index: 0, offset: 0, bridge: false, total: 0 };
    const total = list.reduce((n, t) => n + spanOf(t), 0);
    const d = asDate(time),
      part = daypart(time);
    let elapsed = part.elapsed;
    const start = new Date(d.getTime() - elapsed * 1000);
    const midnight = stationMidnight(d);
    if (midnight > start) {
      const previous = season(new Date(midnight.getTime() - 1)),
        currentSeason = season(midnight);
      if (
        (previous ? previous.id : null) !==
        (currentSeason ? currentSeason.id : null)
      )
        elapsed = Math.max(0, (d - midnight) / 1000);
    }
    if (isWatchnight(d) && list.some((t) => t.watchnight))
      elapsed = (d.getTime() - WATCHNIGHT_START) / 1000;
    let offset = elapsed % total;
    for (let i = 0; i < list.length; i++) {
      const span = spanOf(list[i]);
      if (offset < span) return { index: i, offset, bridge: false, total };
      offset -= span;
    }
    return { index: 0, offset: 0, bridge: false, total: 0 + total };
  }
  baseCore = {
    daypart,
    isWatchnight,
    buildPlaylist: (m, st, f, w) => buildPlaylist(m, st, f, w),
  };
  const core = {
    STATION_TIMEZONE,
    WATCHNIGHT_START,
    WATCHNIGHT_END,
    isWatchnight,
    nextBoundary,
    onDemandCatalog,
    FAITHS,
    countdownFor,
    DAYPARTS,
    BROADCAST_CALENDAR,
    daypart,
    season,
    broadcastKey,
    allowedDayparts,
    buildPlaylist,
    position,
  };
  if (typeof module !== "undefined" && module.exports) module.exports = core;
  root.KoralifeRadioCore = core;
  if (typeof document === "undefined") return;

  function mount() {
    const L = root.KoralifeLaunch;
    if (!L) return;
    const $ = (id) => document.getElementById(id);
    const section = L.add(
      "radio",
      "Radio",
      "radio-panel",
      '<span class="eyebrow">KORALIFE RADIO</span><h2>24-Hour Koralife Radio</h2>' +
        '<p class="muted">Broadcasting from Atlanta, USA · ET. A peaceful station of scripture, prayer, short sermons from many faiths, gentle reflections with Maya and Leo, and inspirational songs. Tune in at any hour; you can keep listening while you explore Koralife.</p>' +
        '<div class="radio-card"><div class="radio-top"><span class="radio-live"><span class="radio-dot" aria-hidden="true"></span><span id="radio-state">Ready to listen</span></span><span id="radio-mode" class="radio-mode" data-mode="live">Live Radio</span></div>' +
        '<div class="radio-art" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span><span></span><span></span></div>' +
        '<p id="radio-daypart" class="radio-daypart" style="margin:0 0 12px;color:#f0d49c;font-weight:700;overflow-wrap:anywhere"></p><span class="radio-label">Now Playing</span><h3 id="radio-title"></h3><p id="radio-guide" class="radio-guide"></p><span id="radio-badge" class="launch-badge"></span>' +
        '<div class="radio-progress" aria-hidden="true"><span id="radio-progress"></span></div>' +
        '<div class="radio-controls"><button type="button" id="radio-play" class="launch-green">Listen Live (24/7)</button><button type="button" id="radio-return-live" class="radio-return" hidden>Return to Live</button><button type="button" id="radio-share" class="radio-secondary radio-share">Share Koralife Radio</button></div><p id="radio-mode-note" class="radio-mode-note"></p><p id="radio-safety" class="radio-safety" hidden></p>' +
        '<p id="radio-status" class="radio-status" role="status" aria-live="polite"></p></div>' +
        '<div class="radio-options"><label for="radio-faith">Faith (optional)<select id="radio-faith"></select></label><button type="button" id="radio-music" class="secondary prayer-music-toggle">Soft music: On</button></div>' +
        '<p class="tiny muted" id="radio-note">Recorded readings are in English. Sermons and prayers are labeled by tradition and are always optional. Islamic prayers and sermons are always voice-only.</p>' +
        '<div class="launch-card" id="radio-watchnight"><h3>Watchnight Prayer</h3><p>December 31, 11:00 PM – 11:59 PM ET (Atlanta). Optional prayers from many faiths. New Year\'s Day programming begins automatically at 12:00 AM ET on January 1.</p></div>' +
        '<div class="launch-card"><h3>Koralife Originals</h3><p>Seven motivating stories to listen to whenever you choose.</p><button type="button" id="radio-open-originals" class="secondary">Browse Koralife Originals</button></div>' +
        '<div class="launch-card"><h3>Sermons on Demand</h3><p class="tiny muted">Choose a sermon to listen On Demand. Live Radio continues on Atlanta time.</p><ul id="radio-featured" class="radio-featured"></ul></div>' +
        '<div class="launch-card"><details id="radio-prayer-details"><summary>Prayers on Demand</summary><p class="tiny muted">Optional prayers, labeled by faith tradition.</p><ul id="radio-prayers" class="radio-featured"></ul></details></div>',
    );
    if (!section) return;
    const select = $("radio-faith");
    for (const [id, name] of Object.entries(FAITHS)) {
      const o = document.createElement("option");
      o.value = id;
      o.textContent = name;
      select.append(o);
    }

    const mini = document.createElement("aside");
    mini.id = "radio-mini";
    mini.hidden = true;
    mini.setAttribute("aria-label", "Koralife Radio mini player");
    mini.innerHTML =
      '<button type="button" id="radio-mini-open" class="radio-mini-info"><span>Koralife Radio</span><b id="radio-mini-title"></b><small id="radio-mini-guide"></small></button><button type="button" id="radio-mini-play" class="launch-green">Pause</button><button type="button" id="radio-mini-close" class="radio-mini-close" aria-label="Close radio">×</button><div id="radio-mini-mode" class="radio-mini-mode" hidden><span>On Demand</span><button type="button" id="radio-mini-return-live" class="radio-return">Return to Live</button></div>';
    document.body.append(mini);

    // One persistent media element carries the whole radio chain. Phones keep a single
    // already-playing element going while the screen is locked, but may refuse to start a
    // different element, and silence anything routed through Web Audio, in the background.
    const audioA = document.createElement("audio");
    const decks = [audioA];
    decks.forEach((d) => {
      d.id = "koralife-radio-audio";
      d.preload = "auto";
      d.setAttribute("playsinline", "");
      d.hidden = true;
      document.body.append(d);
    });
    let audio = audioA;
    // Segment changes stay on the same element and play straight to the speakers.
    // Web Audio is not used: phones suspend an AudioContext when the screen locks,
    // which would silence a radio element connected to it.
    function ensureFades() {}
    function setGain() {}
    function resetGain() {}
    const standby = () => audio;
    const unlocked = new Set(),
      unlocking = new Map();
    let handoffTimer = null,
      tailTimer = null,
      boundaryTimer = null;
    const cache = new Map(),
      CACHE_LIMIT = 5;
    let cacheEpoch = 0;

    const FAITH_KEY = "koralife-radio-faith-v2";
    function savedFaith() {
      try {
        const v = localStorage.getItem(FAITH_KEY);
        if (v && v !== "all" && Object.prototype.hasOwnProperty.call(FAITHS, v))
          return v;
      } catch {}
      return "christian";
    }
    function rememberFaith(v) {
      if (!Object.prototype.hasOwnProperty.call(FAITHS, v)) return;
      try {
        localStorage.setItem(FAITH_KEY, v);
      } catch {}
    }
    let filter = savedFaith(),
      schedule = daypart(),
      scheduleKey = broadcastKey(),
      mode = "live";
    select.value = filter;
    const livePlaylist = () => {
      const built = buildPlaylist(
        root.KoralifeVoiceManifest,
        root.KoralifeRadioCatalog,
        filter,
        Date.now(),
      );
      return root.KoralifeInfoSegments
        ? root.KoralifeInfoSegments.registerList(built)
        : built;
    };
    const playlist = livePlaylist;
    const FORGIVENESS_NOTE =
      "A gentle note: healing and forgiveness look different for everyone. You are never required to reconcile with, or return to, anyone who is unsafe or abusive. Your safety and your choices come first.";
    function enterDemand() {
      if (mode === "demand") return;
      mode = "demand";
      list = list.slice();
    }
    function isForgiveness(t) {
      return (
        !!t &&
        /forgiv|porch.light/i.test(
          [t.id, t.title, t.description, ...(t.tags || [])].join(" "),
        )
      );
    }
    let list = playlist();
    let index = position(list).index,
      active = false,
      playing = false,
      generation = 0,
      failures = 0;
    let musicOn = false,
      loaded = false,
      tailing = false,
      preloadToken = 0;
    const current = () => list[index];
    const ha = () => L.lang() === "ha";
    const tr = (en, h) => (ha() ? h : en);

    function music() {
      return root.KoralifeSoftMusic;
    }
    function isMusic(t) {
      return !!t && (t.kind === "song" || t.kind === "jingle");
    }
    function voiceOnly(t) {
      return (
        !!t &&
        (t.faith === "muslim" ||
          t.faith === "islam" ||
          t.voiceOnly === true ||
          /(^|[-_/])(muslim|islam)([-_/]|$)/i.test(
            String(t.id || "") + " " + String(t.file || ""),
          ))
      );
    }
    function noAddedMusic(t) {
      return (
        !t ||
        isMusic(t) ||
        voiceOnly(t) ||
        t.kind === "drama" ||
        t.kind === "sponsor" ||
        !!t.sponsorBreak
      );
    }
    function stopMusic() {
      if (musicOn) {
        musicOn = false;
        if (music()) music().stop();
      }
    }
    function syncMusic() {
      const t = current(),
        m = music();
      const want = !!(
        playing &&
        t &&
        m &&
        !noAddedMusic(t) &&
        m.enabled(t.faith)
      );
      if (want && !musicOn) {
        m.start();
        musicOn = true;
      } else if (!want) {
        stopMusic();
        if (voiceOnly(t) && m) m.stop();
      }
    }
    function category(t) {
      if (!t) return "";
      if (t.kind === "song") return "Music";
      if (t.kind === "jingle") return "Station Jingle";
      if (t.kind === "drama") return "Koralife Original Drama";
      if (t.sponsorBreak) return "Sponsored Message";
      if (t.kind === "host") return "Koralife Radio Host";
      if (t.kind === "sermon")
        return (
          (t.seasonal ? "Seasonal Prayer" : "Short Sermon") +
          " · " +
          FAITHS[t.faith] +
          " · Optional"
        );
      if (t.kind === "reflection") return "Guided reflection · Optional";
      return FAITHS[t.faith] + " · " + t.topic + " · Optional";
    }
    let progressValue = 0,
      progressDirty = true;
    function setProgress(value) {
      progressValue = Math.max(0, Math.min(1, Number(value) || 0));
      progressDirty = true;
      if (section.hidden || isEditing()) return;
      paintProgress();
    }
    function paintProgress() {
      if (!progressDirty) return;
      const el = $("radio-progress");
      const value = "scaleX(" + progressValue.toFixed(4) + ")";
      if (el.style.transform !== value) el.style.transform = value;
      progressDirty = false;
    }
    function isEditing(e = document.activeElement) {
      if (!e || e.nodeType !== 1) return false;
      if (
        e.isContentEditable ||
        e.tagName === "TEXTAREA" ||
        e.tagName === "SELECT"
      )
        return true;
      if (e.tagName !== "INPUT") return false;
      return ![
        "button",
        "submit",
        "reset",
        "checkbox",
        "radio",
        "range",
        "color",
        "file",
        "image",
        "hidden",
      ].includes(e.type);
    }
    function putText(el, value) {
      const text = String(value);
      if (el.textContent !== text) el.textContent = text;
    }
    function putAttr(el, name, value) {
      if (el.getAttribute(name) !== value) el.setAttribute(name, value);
    }
    function putClass(el, name, on) {
      if (el.classList.contains(name) !== on) el.classList.toggle(name, on);
    }

    let metadataKey = "",
      initialize = true;
    const playedOriginals = new Set();
    function render() {
      const t = current();
      const part = daypart(),
        special = season();
      const watch = isWatchnight();
      const liveLabel =
        mode === "demand"
          ? "On Demand · Your own listening"
          : (watch
              ? "Watchnight Prayer"
              : (special ? special.label + " · " : "") + part.label) +
            " · Live · Atlanta, USA · ET";
      putText($("radio-daypart"), liveLabel);
      const demand = mode === "demand";
      putText($("radio-mode"), demand ? "On Demand" : "Live Radio");
      putAttr($("radio-mode"), "data-mode", mode);
      putClass(section, "is-on-demand", demand);
      for (const id of [
        "radio-return-live",
        "radio-mini-mode",
        "home-radio-return-live",
      ]) {
        const e = $(id);
        if (e && e.hidden === demand) e.hidden = !demand;
      }
      putText(
        $("radio-mode-note"),
        demand
          ? "You are listening On Demand. Live Radio continues in Atlanta; return whenever you like."
          : "Live Radio · Synchronized with the Atlanta broadcast.",
      );
      const safety = $("radio-safety"),
        showSafety = isForgiveness(t);
      if (safety.hidden === showSafety) safety.hidden = !showSafety;
      putText(safety, showSafety ? FORGIVENESS_NOTE : "");
      const homeMode = $("home-radio-mode");
      if (homeMode)
        putText(
          homeMode,
          demand
            ? "On Demand"
            : watch
              ? "Watchnight Prayer · Live"
              : "24-Hour Radio · Atlanta",
        );
      const homePlay = $("home-listen-live");
      if (homePlay)
        putText(
          homePlay,
          playing && !demand ? "Listening Live" : "Listen Live",
        );
      for (const b of document.querySelectorAll("[data-original-play]")) {
        const id = b.dataset.originalPlay;
        const selected = demand && active && t && t.id === id;
        const text =
          selected && playing
            ? "Replay"
            : playedOriginals.has(id)
              ? "Replay"
              : "Play";
        putText(b, text);
        const ep = (root.KoralifeRadioCatalog || []).find((x) => x.id === id);
        putAttr(b, "aria-label", text + " on demand: " + (ep ? ep.title : ""));
        putClass(b.closest(".original-card"), "is-current", !!selected);
      }
      if (!t) {
        putText($("radio-title"), "No recordings for this selection");
        return;
      }
      const label = playing
        ? tr("Pause", "Dakata")
        : active || demand
          ? tr("Resume listening", "Ci gaba da saurare")
          : tr("Listen Live (24/7)", "Saurari kai tsaye (24/7)");
      putText(
        $("radio-mini-play"),
        playing ? tr("Pause", "Dakata") : tr("Play", "Kunna"),
      );
      putText(
        $("radio-mini-title"),
        t.artist ? t.title + " · " + t.artist : t.title,
      );
      putText(
        $("radio-mini-guide"),
        (demand ? "On Demand" : watch ? "Watchnight Prayer" : "Live") +
          " · " +
          category(t),
      );
      const radioOpen = !section.hidden;
      const hide = !active || radioOpen;
      if (mini.hidden !== hide) mini.hidden = hide;
      putClass(document.body, "radio-mini-visible", !mini.hidden);
      putClass(section, "is-playing", playing);
      updateMetadata(t);
      if (!radioOpen && !initialize) return;
      initialize = false;
      paintProgress();
      putText(
        $("radio-title"),
        t.artist ? t.title + " · " + t.artist : t.title,
      );
      putText(
        $("radio-guide"),
        t.sponsorBreak
          ? "Sponsored by " + t.sponsor
          : t.kind === "host"
            ? "Koralife Radio Host"
            : t.kind === "drama"
              ? "Koralife Original Drama · " + t.voice
            : isMusic(t)
              ? t.voice
              : tr("Read by ", "Mai karatu: ") + t.voice,
      );
      putText($("radio-badge"), category(t));
      putText(
        $("radio-state"),
        playing
          ? demand
            ? "Playing On Demand"
            : tr("On air", "Ana watsawa")
          : active || demand
            ? tr("Paused", "An dakata")
            : tr("Ready to listen", "Shirye don saurare"),
      );
      putText($("radio-play"), label);
      putAttr($("radio-play"), "aria-pressed", String(playing));
      const enabled =
        !noAddedMusic(t) && (music() ? music().enabled(t.faith) : true);
      const mb = $("radio-music");
      if (mb.disabled !== noAddedMusic(t)) mb.disabled = noAddedMusic(t);
      putAttr(mb, "data-faith", t.faith);
      putAttr(
        mb,
        "data-on-label",
        tr("Soft music: On", "Kiɗa mai laushi: A kunne"),
      );
      putAttr(
        mb,
        "data-off-label",
        tr("Soft music: Off", "Kiɗa mai laushi: A kashe"),
      );
      putText(mb, enabled ? mb.dataset.onLabel : mb.dataset.offLabel);
      putAttr(mb, "aria-pressed", String(enabled));
      for (const b of section.querySelectorAll("[data-radio-featured]")) {
        if (b.dataset.radioFeatured === t.id)
          putAttr(b, "aria-current", "true");
        else if (b.hasAttribute("aria-current"))
          b.removeAttribute("aria-current");
      }
    }
    function updateMetadata(t) {
      if ("mediaSession" in navigator && root.MediaMetadata) {
        try {
          navigator.mediaSession.playbackState = playing
            ? "playing"
            : active
              ? "paused"
              : "none";
        } catch {}
        const artist =
          t.artist ||
          (t.kind === "drama" ? "Koralife Original Drama" : "Koralife Radio");
        const key = t.title + "\n" + artist;
        if (key === metadataKey && navigator.mediaSession.metadata) return;
        try {
          navigator.mediaSession.metadata = new MediaMetadata({
            title: t.title,
            artist,
            album:
              t.kind === "drama"
                ? "Koralife Originals"
                : "24-Hour Koralife Radio",
            artwork: [192, 512].map((size) => ({
              src: new URL("koralife-radio-" + size + ".png", document.baseURI)
                .href,
              sizes: size + "x" + size,
              type: "image/png",
            })),
          });
          metadataKey = key;
        } catch {}
      }
    }

    function clearHandoff() {
      clearTimeout(handoffTimer);
      handoffTimer = null;
    }
    function clearTimers() {
      clearHandoff();
      clearTimeout(tailTimer);
      tailTimer = null;
      tailing = false;
    }
    function stopOthers() {
      try {
        if (root.KoralifeVoice) root.KoralifeVoice.stop();
      } catch {}
      try {
        if (typeof root.KoralifeStopLegacyAudio === "function")
          root.KoralifeStopLegacyAudio();
      } catch {}
      if (music()) music().stop();
      musicOn = false;
    }

    function evict() {
      if (cache.size <= CACHE_LIMIT) return;
      const protectedFiles = new Set(
        decks.map((d) => d.dataset.file).filter(Boolean),
      );
      for (const [file, entry] of cache) {
        if (cache.size <= CACHE_LIMIT) break;
        if (protectedFiles.has(file)) continue;
        cache.delete(file);
        if (entry.url) URL.revokeObjectURL(entry.url);
        else entry.discard = true;
      }
    }
    const updatedAudio = new Set([
      "audio/radio/hand-in-hand.mp3",
      "audio/radio/i-cant-bear-this-pain-alone-2.mp3",
      "audio/radio/i-cant-bear-this-pain-alone.mp3",
      "audio/radio/i-will-make-it-to-the-top.mp3",
      "audio/radio/koralife-atlanta-4.mp3",
      "audio/radio/koralife-atlanta.mp3",
      "audio/radio/koralife-radio-atlanta-jingle.mp3",
      "audio/radio/morning-will-find-us.mp3",
      "audio/radio/you-will-be-fine.mp3",
    ]);
    function fetchAudio(file) {
      if (cache.has(file)) {
        const entry = cache.get(file);
        cache.delete(file);
        cache.set(file, entry);
        return entry.promise;
      }
      if (typeof root.fetch !== "function" || !root.URL || !URL.createObjectURL)
        return Promise.resolve(file);
      const epoch = cacheEpoch;
      const entry = {
        url: null,
        promise: null,
        discard: false,
        controller:
          typeof AbortController !== "undefined" ? new AbortController() : null,
      };
      entry.promise = (async () => {
        try {
          if (
            root.KoralifeInfoSegments &&
            root.KoralifeInfoSegments.isDynamic(file)
          ) {
            const infoBlob = await root.KoralifeInfoSegments.resolve(file);
            if (epoch !== cacheEpoch || entry.discard)
              throw new Error("Information audio discarded");
            entry.url = URL.createObjectURL(infoBlob);
            evict();
            return entry.url;
          }
          const requestFile = updatedAudio.has(file)
            ? file + "?v=20261228-dayparts1"
            : file.startsWith("audio/radio/hype/")
              ? file + "?v=20261229-level2"
              : file;
          const response = await root.fetch(
            requestFile,
            entry.controller ? { signal: entry.controller.signal } : undefined,
          );
          if (!response.ok) throw new Error("Audio request failed");
          let blob = await response.blob();
          if (!blob.size) throw new Error("Empty audio");
          if (blob.type !== "audio/mpeg")
            blob = new Blob([blob], { type: "audio/mpeg" });
          if (epoch !== cacheEpoch || entry.discard) return file;
          entry.url = URL.createObjectURL(blob);
          evict();
          return entry.url;
        } catch (e) {
          if (cache.get(file) === entry) cache.delete(file);
          if (e && e.name === "AbortError") throw e;
          if (
            root.KoralifeInfoSegments &&
            root.KoralifeInfoSegments.isDynamic(file)
          )
            throw e;
          return file;
        }
      })();
      cache.set(file, entry);
      evict();
      return entry.promise;
    }
    function cached(file) {
      const entry = cache.get(file);
      if (entry && entry.url) {
        cache.delete(file);
        cache.set(file, entry);
        return entry.url;
      }
      return null;
    }

    // A short silent recording unlocks both media elements during the listener's first tap.
    let silenceUrl = null;
    function silentSource() {
      if (silenceUrl) return silenceUrl;
      const samples = 800,
        buffer = new ArrayBuffer(44 + samples),
        v = new DataView(buffer);
      const str = (o, s) => {
        for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i));
      };
      str(0, "RIFF");
      v.setUint32(4, 36 + samples, true);
      str(8, "WAVE");
      str(12, "fmt ");
      v.setUint32(16, 16, true);
      v.setUint16(20, 1, true);
      v.setUint16(22, 1, true);
      v.setUint32(24, 8000, true);
      v.setUint32(28, 8000, true);
      v.setUint16(32, 1, true);
      v.setUint16(34, 8, true);
      str(36, "data");
      v.setUint32(40, samples, true);
      new Uint8Array(buffer, 44).fill(128);
      silenceUrl = URL.createObjectURL(
        new Blob([buffer], { type: "audio/wav" }),
      );
      return silenceUrl;
    }
    function unlockDecks() {
      ensureFades();
      for (const d of decks) {
        if (unlocked.has(d) || unlocking.has(d)) continue;
        // Only unused decks are unlocked with silence; an existing recording is resumed directly.
        if (d.dataset.file) continue;
        const token = {};
        unlocking.set(d, token);
        d.muted = true;
        d.src = silentSource();
        let p;
        try {
          p = d.play();
        } catch {
          unlocking.delete(d);
          d.muted = false;
          continue;
        }
        Promise.resolve(p)
          .then(() => {
            unlocked.add(d);
            if (unlocking.get(d) === token) {
              unlocking.delete(d);
              d.pause();
              d.muted = false;
            }
          })
          .catch(() => {
            if (unlocking.get(d) === token) {
              unlocking.delete(d);
              d.muted = false;
            }
          });
      }
    }
    function loadDeck(d, file, source) {
      unlocking.delete(d);
      d.muted = false;
      d.preload = "auto";
      d.dataset.file = file;
      d.src = source;
      d.load();
    }
    function rewind(d) {
      try {
        if (d.currentTime !== 0) d.currentTime = 0;
      } catch {}
    }
    function selectDeck(d) {
      audio = d;
      audio.id = "koralife-radio-audio";
      standby().id = "koralife-radio-audio-b";
    }
    function upcoming() {
      if (!list.length) return [];
      const out = [];
      for (let k = 1; k <= Math.min(2, list.length - 1); k++)
        out.push(list[(index + k) % list.length]);
      return out;
    }
    function prepareStandby() {
      if (!active || !list.length) return;
      const token = ++preloadToken,
        g = generation;
      const items = upcoming();
      if (!items.length) return;
      const nextTrack = items[0];
      fetchAudio(nextTrack.file)
        .then((source) => {
          if (token !== preloadToken || g !== generation || !active) return;
          // The next recording is kept ready in the cache; it is loaded onto the same element when due.
          if (items[1]) fetchAudio(items[1].file).catch(() => {});
        })
        .catch(() => {});
    }
    function finishTail() {
      clearTimeout(tailTimer);
      tailTimer = null;
      if (!tailing) return;
      tailing = false;
      resetGain(audio);
      prepareStandby();
    }

    function cue(t, d = audio) {
      const duration =
        d && Number.isFinite(d.duration) && d.duration > 0
          ? d.duration
          : t.duration;
      if (mode === "demand" && t && t.kind === "drama") return duration;
      const target = Number(t && t.segueAt) > 0 ? Number(t.segueAt) : duration;
      return Math.min(target, duration);
    }
    function scheduleHandoff() {
      clearHandoff();
      const d = audio,
        t = current(),
        g = generation;
      if (!t || !active || !playing || !loaded || d.dataset.file !== t.file)
        return;
      if (d.paused || d.seeking) return;
      const remaining = (cue(t, d) - d.currentTime) / (d.playbackRate || 1);
      if (remaining <= 0.005) {
        advance();
        return;
      }
      // Wake shortly before the cue, then hand off at the exact cue without relying on timeupdate.
      const delay =
        remaining > 0.15 ? (remaining - 0.15) * 1000 : remaining * 1000;
      handoffTimer = setTimeout(
        () => {
          handoffTimer = null;
          if (g !== generation || d !== audio || !playing) return;
          const left = (cue(t, d) - d.currentTime) / (d.playbackRate || 1);
          if (left <= 0.005) {
            advance();
            return;
          }
          if (d.paused || d.seeking) return;
          handoffTimer = setTimeout(
            () => {
              handoffTimer = null;
              if (g !== generation || d !== audio || !playing) return;
              const rest = (cue(t, d) - d.currentTime) / (d.playbackRate || 1);
              if (rest <= 0.02) advance();
              else scheduleHandoff();
            },
            Math.max(0, left * 1000),
          );
        },
        Math.max(0, delay),
      );
    }

    function playCurrent() {
      const d = audio,
        g = generation;
      let p;
      try {
        p = d.play();
      } catch (e) {
        failed(g, e);
        return;
      }
      if (p && p.then)
        p.then(() => {
          unlocked.add(d);
          if (d === audio && g === generation && playing) scheduleHandoff();
          else if (d !== audio && !tailing) d.pause();
          else if (d === audio && !playing) d.pause();
        }).catch((e) => failed(g, e));
    }

    let lastLiveSync = 0,
      manualLiveSkip = false;
    let lastHypePlayed = -Infinity;
    let lastPlayedSongOverlay = false,
      lastPlayedSongHasDrop = false,
      lastPlayedSongDrop = "",
      lastDropIndex = -1,
      lastDropSongFile = "";
    function startTrack(i, offset = 0, automatic = false) {
      if (!list.length) return;
      // Never play a countdown announcement outside its own Atlanta date.
      const candidate = list[((i % list.length) + list.length) % list.length];
      if (candidate && candidate.countdownDate) {
        const allowed = countdownFor(Date.now());
        if (!allowed || allowed.countdownDate !== candidate.countdownDate)
          return startTrack(i + 1, 0, automatic);
      }
      if (root.KoralifeSponsors) {
        // Never air a sponsor message whose approval or dates no longer allow it.
        const candidateSponsor =
          list[((i % list.length) + list.length) % list.length];
        if (
          candidateSponsor &&
          candidateSponsor.sponsorBreak &&
          (!root.KoralifeSponsors.allowedNow(candidateSponsor, Date.now()) ||
            isWatchnight(Date.now()))
        ) {
          for (let k = 1; k < list.length; k++) {
            const j = (i + k) % list.length;
            if (!list[j].sponsorBreak) return startTrack(j, 0, automatic);
          }
        }
      }
      if (!previewReel && root.KoralifeHype && candidate && candidate.hype) {
        const now = Date.now();
        const blocked =
          !root.KoralifeHype.allowedTime(baseCore, now) ||
          now - lastHypePlayed < 30 * 60000;
        if (blocked) {
          for (let k = 1; k < list.length; k++) {
            const j = (((i + k) % list.length) + list.length) % list.length;
            if (!list[j].hype) return startTrack(j, 0, automatic);
          }
        }
        lastHypePlayed = now;
      }
      if (root.KoralifeInfoSegments)
        root.KoralifeInfoSegments.registerList(list);
      if (root.KoralifeStation && candidate && !previewReel) {
        const at = ((i % list.length) + list.length) % list.length;
        if (candidate.governor) {
          if (isWatchnight(Date.now())) return startTrack(i + 1, 0, automatic);
          const corrected = root.KoralifeStation.currentGovernor(
            candidate,
            Date.now(),
          );
          if (!corrected) return startTrack(i + 1, 0, automatic);
          if (corrected.id !== candidate.id) {
            list = list.slice();
            list[at] = corrected;
          }
        } else if (
          candidate.topHour &&
          (Date.now() - candidate.topHour > 12 * 60000 ||
            Date.now() < candidate.topHour - 60000)
        ) {
          // If the clock drifts, announce the station without a wrong time.
          const link =
            root.KoralifeStationClips && root.KoralifeStationClips["link-1"];
          if (link) {
            list = list.slice();
            list[at] = { ...link, role: "station-link" };
          }
        }
      }
      clearTimers();
      ++preloadToken;
      index = ((i % list.length) + list.length) % list.length;
      // Across schedule changes or a repeating list, never put voice drops on two songs in a row
      // and never repeat the same drop immediately. Restarting the same song keeps its audio.
      if (
        root.KoralifeVoiceDrops &&
        list[index] &&
        list[index].kind === "song"
      ) {
        const nowTrack = list[index];
        const songFile = nowTrack.voiceDrop
          ? nowTrack.voiceDrop.originalFile
          : nowTrack.file;
        const restart =
          !automatic &&
          lastDropIndex === index &&
          lastDropSongFile === songFile;
        if (!restart) {
          if (
            !previewReel &&
            nowTrack.voiceDrop &&
            lastPlayedSongOverlay &&
            (lastPlayedSongHasDrop ||
              lastPlayedSongDrop === nowTrack.voiceDrop.id)
          ) {
            const replacement = (
              root.KoralifeVoiceDropClips[nowTrack.id] || []
            ).find(
              (v) =>
                v.originalFile === songFile && v.drop !== lastPlayedSongDrop,
            );
            list = list.slice();
            list[index] =
              !lastPlayedSongHasDrop && replacement
                ? root.KoralifeVoiceDrops.apply(
                    { ...root.KoralifeVoiceDrops.strip(nowTrack) },
                    replacement,
                  )
                : root.KoralifeVoiceDrops.strip(nowTrack);
          }
          const chosen = list[index];
          lastPlayedSongOverlay = true;
          lastPlayedSongHasDrop = !!chosen.voiceDrop;
          if (chosen.voiceDrop) lastPlayedSongDrop = chosen.voiceDrop.id;
        }
        lastDropIndex = index;
        lastDropSongFile = songFile;
      }
      const t = current();
      ++generation;
      // Stay on the one radio element for every segment, including jingles and countdown clips.
      const ready = false;
      const overlap = false;
      active = true;
      playing = true;
      loaded = true;
      const startedAt = Date.now();
      lastLiveSync = startedAt;
      if (mode === "demand" && t.kind === "drama") playedOriginals.add(t.id);
      $("radio-status").textContent = "";
      setProgress(0);
      audio.setAttribute("data-voice", t.voice);
      audio.dataset.voiceOnly = String(voiceOnly(t));
      const d = audio,
        g = generation;
      resetGain(d);
      if (voiceOnly(t) && music()) music().stop();

      const begin = (source) => {
        if (g !== generation || d !== audio || !active) return;
        if (mode === "live" && playing && !failures && !manualLiveSkip) {
          if (broadcastKey() !== scheduleKey) {
            changeSchedule();
            return;
          }
          const live = position(list);
          if (live.index !== index) {
            const endingSoon =
              spanOf(list[live.index]) - live.offset < 2 &&
              (live.index + 1) % list.length === index;
            // Preserve normal handoffs, but catch up after a slow download.
            if (!endingSoon && (!automatic || Date.now() - startedAt > 4000)) {
              const p = livePosition();
              if (p.index !== index) {
                startTrack(p.index, p.offset, false);
                return;
              }
            }
          } else if (!automatic || Math.abs(live.offset - offset) > 4) {
            offset = live.offset;
          }
        }
        if (
          !ready ||
          (d.getAttribute("src") !== source && source.startsWith("blob:"))
        ) {
          if (!(ready && d.dataset.file === t.file))
            loadDeck(d, t.file, source);
        }
        if (offset > 0) {
          const seek = () => {
            if (g === generation) {
              if (mode === "live" && playing && !failures && !manualLiveSkip) {
                const live = position(list);
                if (live.index === index) offset = live.offset;
              }
              try {
                d.currentTime = offset;
              } catch {}
              scheduleHandoff();
            }
          };
          if (d.readyState >= 1) seek();
          else d.addEventListener("loadedmetadata", seek, { once: true });
        }
        if (playing) playCurrent();
        syncMusic();
        render();
        if (!tailing) prepareStandby();
        else {
          // Fetch the following recordings while the outgoing deck finishes its natural tail.
          const items = upcoming();
          if (items[0])
            fetchAudio(items[0].file)
              .then(() => {
                if (items[1] && g === generation)
                  return fetchAudio(items[1].file);
              })
              .catch(() => {});
        }
      };

      // Keep the element active while the next recording is already cached, so phones do not
      // treat the handoff as the end of background playback.
      const hit = cached(t.file);
      if (!hit) audio.pause();
      if (ready) {
        begin(d.getAttribute("src"));
      } else if (hit) {
        begin(hit);
      } else {
        // Clear the previous source identity while this deck waits for its recording.
        d.pause();
        unlocking.delete(d);
        d.muted = false;
        d.dataset.file = t.file;
        d.removeAttribute("src");
        syncMusic();
        render();
        fetchAudio(t.file)
          .then(begin)
          .catch((e) => failed(g, e));
      }
    }
    function advance() {
      if (!active || !playing || !loaded) return;
      if (previewReel && index + 1 >= list.length) {
        previewReel = false;
        manualLiveSkip = false;
        returnToLive();
        return;
      }
      if (broadcastKey() !== scheduleKey) {
        changeSchedule();
        return;
      }
      const t = current();
      // An On Demand drama returns to the music-heavy Live clock instead of chaining the next drama.
      if (mode === "demand" && t && t.kind === "drama") {
        returnToLive();
        return;
      }
      startTrack(index + 1, 0, true);
    }
    function failed(g, e) {
      if (g !== generation || !playing) return;
      if (e && e.name === "AbortError") return;
      if (e && e.name === "NotAllowedError") {
        pause();
        $("radio-status").textContent = tr(
          "Tap again to listen.",
          "Sake dannawa don saurare.",
        );
        return;
      }
      failures++;
      if (failures >= Math.min(3, list.length)) {
        pause();
        $("radio-status").textContent = tr(
          "Radio could not load this recording. Check your connection and try again.",
          "Radiyo bai iya ɗauko wannan sautin ba. Duba haɗin intanet ka sake gwadawa.",
        );
        return;
      }
      startTrack(index + 1);
    }
    function livePosition() {
      const p = position(list);
      if (!list.length) return p;
      const t = list[p.index];
      if (spanOf(t) - p.offset < 2)
        return { index: (p.index + 1) % list.length, offset: 0 };
      return p;
    }
    function refreshSchedule() {
      schedule = daypart();
      scheduleKey = broadcastKey();
      if (mode === "live") list = playlist();
      buildFeatured();
      armBoundary();
    }
    function changeSchedule() {
      manualLiveSkip = false;
      const wasPlaying = playing,
        wasActive = active;
      refreshSchedule();
      if (mode === "demand") {
        render();
        return;
      }
      const p = livePosition();
      if (wasPlaying && list.length) {
        // Join the new broadcast at its synchronized Atlanta position.
        startTrack(p.index, p.offset, false);
      } else {
        clearTimers();
        ++generation;
        ++preloadToken;
        for (const d of decks) {
          d.pause();
          delete d.dataset.file;
          d.removeAttribute("src");
          try {
            d.load();
          } catch {}
        }
        index = p.index;
        loaded = false;
        if (wasActive) active = true;
        stopMusic();
        setProgress(0);
        render();
      }
    }
    function armBoundary() {
      clearTimeout(boundaryTimer);
      const delay = Math.max(20, nextBoundary() + 20);
      boundaryTimer = setTimeout(
        () => {
          boundaryTimer = null;
          checkSchedule();
          armBoundary();
        },
        Math.min(delay, 2147483647),
      );
    }
    function checkSchedule() {
      if (broadcastKey() !== scheduleKey) {
        changeSchedule();
        return;
      }
      if (
        manualLiveSkip ||
        mode !== "live" ||
        !active ||
        !playing ||
        !loaded ||
        failures ||
        !list.length
      )
        return;
      if (
        !audio.getAttribute("src") ||
        audio.paused ||
        audio.seeking ||
        audio.readyState < 3
      )
        return;
      if (Date.now() - lastLiveSync < 5000) return;
      const p = position(list);
      if (
        p.index !== index ||
        Math.abs((audio.currentTime || 0) - p.offset) > 4
      ) {
        const target = livePosition();
        startTrack(target.index, target.offset, false);
      }
    }
    function returnToLive() {
      manualLiveSkip = false;
      mode = "live";
      filter = savedFaith();
      select.value = filter;
      stopOthers();
      if (music()) music().unlock();
      failures = 0;
      unlockDecks();
      refreshSchedule();
      const p = livePosition();
      if (list.length) startTrack(p.index, p.offset, false);
      render();
    }

    let previewReel = false,
      previewReelDone = false;
    const previewRequested = (() => {
      try {
        const q = new URLSearchParams(location.search);
        return (
          q.get("preview") === "1" ||
          (!!q.get("sponsor") && q.get("sponsor") !== "0") ||
          (!!q.get("overlay") && q.get("overlay") !== "0") ||
          (!!q.get("hype") && q.get("hype") !== "0") ||
          (!!q.get("encouragement") && q.get("encouragement") !== "0") ||
          ["station", "info", "georgia"].some(
            (k) => !!q.get(k) && q.get(k) !== "0",
          )
        );
      } catch {
        return false;
      }
    })();
    let overlayPreviewOffset = 0;
    const overlayQuery = (() => {
      try {
        return new URLSearchParams(location.search);
      } catch {
        return null;
      }
    })();
    const overlayPreview = !!(
      overlayQuery &&
      overlayQuery.get("overlay") &&
      overlayQuery.get("overlay") !== "0"
    );
    function previewReelList() {
      const clips = root.KoralifeLiveHostClips || {};
      const stationPreview =
        root.KoralifeStation && overlayQuery
          ? root.KoralifeStation.preview(catalog, overlayQuery)
          : null;
      if (stationPreview) {
        overlayPreviewOffset = 0;
        return stationPreview;
      }
      const hypePreview =
        root.KoralifeHype && overlayQuery
          ? root.KoralifeHype.preview(catalog, overlayQuery)
          : null;
      if (hypePreview) {
        overlayPreviewOffset = hypePreview.offset;
        return hypePreview.items;
      }
      const sponsorItems =
        root.KoralifeSponsors && overlayQuery
          ? root.KoralifeSponsors.preview(overlayQuery)
          : null;
      if (sponsorItems && sponsorItems.length) {
        overlayPreviewOffset = 0;
        const nextSong =
          catalog.find((t) => t.id === "radio-mama") ||
          catalog.find((t) => t.kind === "song");
        return [...sponsorItems, ...(nextSong ? [nextSong] : [])];
      }
      const forced =
        overlayPreview && root.KoralifeVoiceDrops
          ? root.KoralifeVoiceDrops.previewTrack(catalog, overlayQuery)
          : null;
      if (forced) {
        const forcedSlug = String(forced.track.id).replace(/^radio-/, "");
        overlayPreviewOffset = forced.offset;
        return [
          forced.track,
          clips["song-back-" + forcedSlug]
            ? { ...clips["song-back-" + forcedSlug] }
            : null,
          clips["maya-leo-1"] ? { ...clips["maya-leo-1"] } : null,
        ].filter(Boolean);
      }
      const pick = (n) => (clips[n] ? { ...clips[n] } : null);
      const part = daypart().id;
      const songs = catalog.filter((t) => t.kind === "song");
      const song = songs.find((t) => t.id === "radio-mama") || songs[0];
      const slug = song ? String(song.id).replace(/^radio-/, "") : "";
      const night = part === "night";
      const items = [
        pick("greet-" + part + "-1"),
        pick(
          "time-" +
            (() => {
              const p = stationParts(Date.now());
              return (
                String(p.hour).padStart(2, "0") + (p.minute < 30 ? "00" : "30")
              );
            })(),
        ),
        pick(night ? "halfhour-lead-night-1" : "halfhour-lead-1"),
        pick(night ? "prayer-night-healing" : "prayer-healing"),
        pick("song-intro-" + slug),
        song,
        pick("song-back-" + slug),
        pick("maya-leo-1"),
      ];
      return items.filter(Boolean);
    }
    function play() {
      if (playing) return;
      if (previewRequested && !previewReelDone && mode === "live") {
        previewReelDone = true;
        const reel = previewReelList();
        if (reel.length) {
          stopOthers();
          if (music()) music().unlock();
          failures = 0;
          unlockDecks();
          previewReel = true;
          manualLiveSkip = true;
          list = reel;
          active = true;
          playing = true;
          startTrack(0, overlayPreviewOffset, false);
          render();
          return;
        }
      }
      stopOthers();
      if (music()) music().unlock();
      failures = 0;
      unlockDecks();
      if (broadcastKey() !== scheduleKey) {
        refreshSchedule();
        if (mode === "live") loaded = false;
      }
      if (mode === "live" && !playing) {
        returnToLive();
        return;
      }
      if (!active) {
        if (mode === "demand" && list.length) {
          startTrack(index, 0);
          return;
        }
        returnToLive();
        return;
      }
      playing = true;
      if (!loaded) {
        startTrack(index);
        return;
      }
      if (!audio.getAttribute("src")) {
        startTrack(index);
        return;
      }
      if (audio.ended || audio.currentTime >= cue(current())) {
        startTrack(index + 1);
        return;
      }
      syncMusic();
      render();
      playCurrent();
      prepareStandby();
    }
    function pause() {
      if (!active) return;
      for (const deck of decks) resetGain(deck);
      enterDemand();
      const hadTail = tailing;
      clearTimers();
      playing = false;
      for (const d of decks) d.pause();
      if (hadTail) prepareStandby();
      stopMusic();
      render();
    }
    function stop() {
      clearTimers();
      generation++;
      ++preloadToken;
      active = false;
      playing = false;
      loaded = false;
      mode = "live";
      filter = savedFaith();
      select.value = filter;
      schedule = daypart();
      scheduleKey = broadcastKey();
      list = playlist();
      index = position(list).index;
      for (const d of decks) {
        unlocking.delete(d);
        d.muted = false;
        d.pause();
        delete d.dataset.file;
        d.removeAttribute("src");
        try {
          d.load();
        } catch {}
      }
      cacheEpoch++;
      for (const entry of cache.values()) {
        if (entry.controller) entry.controller.abort();
        if (entry.url) URL.revokeObjectURL(entry.url);
      }
      cache.clear();
      stopMusic();
      setProgress(0);
      render();
    }
    function next() {
      if (!list.length) return;
      // Next during On Demand returns to Live music, unless the listener picks another drama from Originals.
      if (mode === "demand") {
        returnToLive();
        return;
      }
      if (mode === "live") {
        checkSchedule();
        if (!active) index = position(list).index;
        // Skipping on Live Radio stays labeled Live, and is not pulled back to the clock.
        manualLiveSkip = true;
      }
      if (!active) {
        index = (index + 1) % list.length;
        loaded = false;
        render();
        return;
      }
      if (playing) {
        failures = 0;
        unlockDecks();
        startTrack(index + 1);
      } else {
        clearTimers();
        generation++;
        ++preloadToken;
        index = (index + 1) % list.length;
        for (const d of decks) d.pause();
        loaded = false;
        setProgress(0);
        render();
      }
    }
    function toggle() {
      if (playing) pause();
      else play();
    }
    function previous() {
      if (!list.length) return;
      if (mode === "live") {
        checkSchedule();
        enterDemand();
      }
      const i =
        audio.currentTime > 3 && active
          ? index
          : (index - 1 + list.length) % list.length;
      stopOthers();
      failures = 0;
      unlockDecks();
      startTrack(i, 0);
    }

    for (const d of decks) {
      d.addEventListener("playing", () => {
        if (unlocking.has(d) || !d.dataset.file) return;
        if (d === audio && active && playing) {
          failures = 0;
          syncMusic();
          render();
          scheduleHandoff();
        }
      });
      d.addEventListener("ended", () => {
        if (!d.dataset.file || unlocking.has(d)) return;
        if (d === audio) {
          if (d.getAttribute("src")) advance();
          return;
        }
        if (tailing && active) finishTail();
      });
      d.addEventListener("error", () => {
        if (
          d === audio &&
          active &&
          loaded &&
          d.dataset.file &&
          d.getAttribute("src")
        )
          failed(generation, new Error("audio"));
      });
      d.addEventListener("timeupdate", () => {
        if (d !== audio || !d.dataset.file) return;
        if (d.duration > 0 && Number.isFinite(d.duration))
          setProgress(d.currentTime / d.duration);
        scheduleHandoff();
      });
      d.addEventListener("waiting", () => {
        if (d === audio) clearHandoff();
      });
      d.addEventListener("seeking", () => {
        if (d === audio) clearHandoff();
      });
      d.addEventListener("seeked", () => {
        if (d === audio) scheduleHandoff();
      });
      d.addEventListener("ratechange", () => {
        if (d === audio) scheduleHandoff();
      });
    }

    $("radio-play").onclick = toggle;
    $("radio-mini-play").onclick = toggle;
    $("radio-return-live").onclick = returnToLive;
    $("radio-mini-return-live").onclick = returnToLive;
    $("radio-mini-close").onclick = stop;
    $("radio-mini-open").onclick = () => L.open("radio");

    const featuredList = $("radio-featured");
    const catalog = onDemandCatalog(
      root.KoralifeVoiceManifest,
      root.KoralifeRadioCatalog,
    );
    function playOnDemand(id) {
      const t = catalog.find((x) => x.id === id);
      if (!t) return false;
      if (broadcastKey() !== scheduleKey) checkSchedule();
      mode = "demand";
      filter = savedFaith();
      select.value = filter;
      if (t.kind === "drama") list = catalog.filter((x) => x.kind === "drama");
      else if (t.kind === "prayer")
        list = catalog.filter(
          (x) => x.kind === "prayer" && x.faith === t.faith,
        );
      else
        list = catalog.filter(
          (x) =>
            x.kind === t.kind && (t.kind !== "sermon" || x.faith === t.faith),
        );
      const i = list.findIndex((x) => x.id === id);
      stopOthers();
      if (music()) music().unlock();
      failures = 0;
      unlockDecks();
      startTrack(i, 0);
      render();
      return true;
    }
    function formatTime(duration) {
      const seconds = Math.round(duration);
      return (
        Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0")
      );
    }
    function addFeatured(container, t) {
      const li = document.createElement("li"),
        b = document.createElement("button");
      b.type = "button";
      b.className = "radio-featured-track";
      b.dataset.radioFeatured = t.id;
      const name = document.createElement("span"),
        label = document.createElement("strong"),
        detail = document.createElement("small"),
        time = document.createElement("span");
      label.textContent = t.title;
      detail.textContent = category(t);
      time.textContent = formatTime(t.duration);
      name.append(label, detail);
      b.append(name, time);
      li.append(b);
      container.append(li);
      b.onclick = () => playOnDemand(t.id);
      if (isForgiveness(t)) {
        const note = document.createElement("p");
        note.className = "forgiveness-note";
        note.textContent = FORGIVENESS_NOTE;
        li.append(note);
      }
    }
    let featuredBuilt = false;
    function buildFeatured() {
      if (!featuredList || featuredBuilt) return;
      featuredBuilt = true;
      featuredList.textContent = "";
      const faith = savedFaith();
      const ownFaith = (t) => t.faith === faith;
      const ordered = catalog.filter((t) => t.kind === "sermon" && ownFaith(t));
      // Seasonal recordings remain available on demand throughout the year.
      for (const t of ordered) addFeatured(featuredList, t);
      const prayers = $("radio-prayers");
      if (prayers) prayers.textContent = "";
      for (const t of catalog.filter((t) => t.kind === "prayer" && ownFaith(t)))
        addFeatured(prayers, t);
    }
    buildFeatured();

    function installShare() {
      if (document.getElementById("radio-share-dialog")) return;
      const style = document.createElement("style");
      style.id = "radio-share-style";
      style.textContent = `
#radio-share{flex:1 1 100%;}
#radio-share-dialog{border:0;border-radius:20px;background:#f5f2ea;color:#17313b;padding:0;width:min(420px,calc(100% - 28px));max-height:calc(100dvh - env(safe-area-inset-top,0px) - env(safe-area-inset-bottom,0px) - 24px);margin-top:max(12px,env(safe-area-inset-top,0px));margin-bottom:max(12px,env(safe-area-inset-bottom,0px));}
#radio-share-dialog::backdrop{background:#061a22b8;}
#radio-share-dialog .dialog-body{padding:18px 16px calc(16px + env(safe-area-inset-bottom,0px));}
#radio-share-dialog .dialog-head{display:flex;justify-content:space-between;align-items:flex-start;gap:8px;position:sticky;top:0;background:#f5f2ea;}
#radio-share-dialog h2{font:normal 1.45rem/1.15 Georgia,serif;margin:4px 0 8px;}
#radio-share-dialog .x{min-width:44px;min-height:44px;border:1px solid #c4d1c9;background:#fff;color:#17313b;border-radius:12px;font-size:26px;}
.radio-share-actions{display:grid;gap:8px;margin-top:8px;}
.radio-share-actions a,.radio-share-actions button{display:flex;align-items:center;justify-content:center;min-height:44px;border-radius:12px;border:1px solid #c4d1c9;background:#fff;color:#17313b;font-weight:700;text-decoration:none;padding:10px 12px;}
.radio-share-actions .launch-green{background:#1f7a4d;border-color:#1f7a4d;color:#fff;}
#radio-share-status{min-height:1.3em;margin:10px 0 0;}
`;
      document.head.append(style);
      const dialog = document.createElement("dialog");
      dialog.id = "radio-share-dialog";
      dialog.setAttribute("aria-labelledby", "radio-share-title");
      dialog.innerHTML =
        '<div class="dialog-body"><div class="dialog-head"><div><span class="eyebrow">KORALIFE RADIO</span><h2 id="radio-share-title">Share Koralife Radio</h2></div><button type="button" class="x" id="radio-share-close" aria-label="Close share">×</button></div><p>Listening to Koralife Radio — music and encouragement, 24/7</p><div class="radio-share-actions"><a id="radio-share-facebook" target="_blank" rel="noopener noreferrer">Facebook</a><a id="radio-share-x" target="_blank" rel="noopener noreferrer">X</a><a id="radio-share-whatsapp" target="_blank" rel="noopener noreferrer">WhatsApp</a><button type="button" id="radio-share-copy" class="launch-green">Copy link</button><button type="button" id="radio-share-instagram">Instagram: copy link</button><button type="button" id="radio-share-tiktok">TikTok: copy link</button></div><p id="radio-share-status" class="tiny muted" role="status" aria-live="polite"></p></div>';
      document.body.append(dialog);
      const url = "https://koralife.org/app.html?view=radio";
      const text =
        "Listening to Koralife Radio — music and encouragement, 24/7";
      dialog.querySelector("#radio-share-facebook").href =
        "https://www.facebook.com/sharer/sharer.php?u=" +
        encodeURIComponent(url);
      dialog.querySelector("#radio-share-x").href =
        "https://twitter.com/intent/tweet?text=" +
        encodeURIComponent(text) +
        "&url=" +
        encodeURIComponent(url);
      dialog.querySelector("#radio-share-whatsapp").href =
        "https://wa.me/?text=" + encodeURIComponent(text + " " + url);
      const status = dialog.querySelector("#radio-share-status");
      async function copyLink(note) {
        try {
          if (navigator.clipboard && navigator.clipboard.writeText)
            await navigator.clipboard.writeText(url);
          else {
            const area = document.createElement("textarea");
            area.value = url;
            area.setAttribute("readonly", "");
            area.style.position = "fixed";
            area.style.left = "-9999px";
            document.body.append(area);
            area.select();
            document.execCommand("copy");
            area.remove();
          }
          status.textContent = note;
        } catch {
          status.textContent = "Copy this link: " + url;
        }
      }
      dialog.querySelector("#radio-share-copy").onclick = () =>
        copyLink("Link copied.");
      dialog.querySelector("#radio-share-instagram").onclick = () =>
        copyLink("Link copied. Paste it in Instagram.");
      dialog.querySelector("#radio-share-tiktok").onclick = () =>
        copyLink("Link copied. Paste it in TikTok.");
      dialog.querySelector("#radio-share-close").onclick = () => dialog.close();
      dialog.addEventListener("click", (e) => {
        if (e.target === dialog) dialog.close();
      });
      const button = document.getElementById("radio-share");
      if (button)
        button.onclick = async () => {
          const phone =
            matchMedia("(pointer: coarse)").matches ||
            /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
          if (phone && typeof navigator.share === "function") {
            try {
              await navigator.share({ title: "Koralife Radio", text, url });
              return;
            } catch (err) {
              if (err && err.name === "AbortError") return;
            }
          }
          status.textContent = "";
          if (typeof dialog.showModal === "function") dialog.showModal();
          else dialog.setAttribute("open", "");
          dialog.querySelector("#radio-share-close").focus();
        };
    }
    installShare();

    function placeGuideCalls() {
      if (!home || document.getElementById("home-guide-calls")) return;
      const hero = home.querySelector(".hero");
      const source = [...document.querySelectorAll("#setup [data-live-guide]")];
      if (!hero || source.length < 2) return;
      const box = document.createElement("section");
      box.id = "home-guide-calls";
      box.className = "section home-guide-calls view-panel";
      box.dataset.panel = "home";
      box.hidden = !!hero.hidden;
      box.setAttribute("aria-label", "Talk live with Maya and Leo");
      const heading = document.createElement("p");
      heading.className = "live-talk-heading";
      heading.textContent = "Talk live with Maya / Leo";
      const row = document.createElement("p");
      row.className = "maya-live-preview";
      for (const src of source) {
        const b = src.cloneNode(true);
        b.removeAttribute("id");
        row.append(b);
      }
      const note = document.createElement("p");
      note.className = "muted tiny";
      note.textContent =
        "A quiet, judgment-free space to talk with Maya or Leo.";
      box.append(heading, row, note);
      hero.after(box);
    }
    const home = document.getElementById("home"),
      nav = document.querySelector(".main-nav");
    const quick = document.createElement("section");
    quick.id = "home-radio";
    quick.className = "home-radio view-panel";
    quick.dataset.panel = "home";
    quick.hidden = !!document.querySelector('[data-panel="home"]')?.hidden;
    quick.setAttribute("aria-label", "Listen to Koralife Radio");
    quick.innerHTML =
      '<div class="home-radio-copy"><span id="home-radio-mode">24-Hour Radio · Atlanta</span><b>A little encouragement for your day</b></div><div class="home-radio-actions"><button type="button" id="home-listen-live" class="launch-green">Listen Live</button><button type="button" id="home-radio-return-live" class="radio-return" hidden>Return to Live</button></div>';
    const doors = home && home.querySelector(".section.doors");
    if (doors) doors.after(quick);
    else if (home && nav) home.insertBefore(quick, nav);

    const originals = document.createElement("section");
    originals.id = "koralife-originals";
    originals.className = "section originals view-panel";
    originals.dataset.panel = "home";
    originals.hidden = quick.hidden;
    originals.setAttribute("aria-labelledby", "originals-heading");
    originals.innerHTML =
      '<span class="eyebrow">STORIES THAT LIFT YOU</span><h2 id="originals-heading">Koralife Originals</h2><p class="muted">Seven original radio dramas about courage, kindness, and beginning again. Listen On Demand while Live Radio continues. Some stories include Christian themes of faith; you are welcome to listen in your own way.</p><div class="originals-grid"></div>';
    const descriptions = {
      "the-last-train-out-of-midnight":
        "Let this remind you that even one small kindness can bring hope back into a difficult night.",
      "the-second-door":
        "If one door has closed, take heart: your next opportunity may be closer than you think.",
      "the-porch-light":
        "A tender story about taking the first step toward healing, at your own pace.",
      "the-quiet-table":
        "Whatever you have lost, there is still room for friendship and new beginnings.",
      "the-unfinished-blueprint":
        "It is never too late to begin the dream you have carried in your heart.",
      "the-wrong-turn-on-peachtree":
        "Slow down, breathe, and remember how much a little patience can change.",
      "the-2am-call":
        "When the night feels heavy, reaching out is a courageous first step.",
    };
    const durations = {
      "the-last-train-out-of-midnight": "2:50",
      "the-second-door": "4:02",
      "the-porch-light": "4:10",
      "the-quiet-table": "4:00",
      "the-unfinished-blueprint": "3:46",
      "the-wrong-turn-on-peachtree": "4:10",
      "the-2am-call": "3:45",
    };
    const dayNames = {
      morning: "Morning",
      midday: "Midday",
      evening: "Evening",
      night: "Night",
    };
    const grid = originals.querySelector(".originals-grid");
    catalog
      .filter((t) => t.kind === "drama")
      .forEach((t, i) => {
        const slug = t.id.replace(/^radio-drama-/, "");
        const card = document.createElement("article");
        card.className = "original-card";
        card.dataset.original = t.id;
        const meta = document.createElement("div");
        meta.className = "original-meta";
        const episode = document.createElement("span");
        episode.textContent = "Episode " + (i + 1);
        const day = document.createElement("span");
        day.className = "launch-badge";
        day.textContent = dayNames[t.primaryDaypart] || "Any time";
        const time = document.createElement("span");
        time.className = "original-duration";
        time.textContent = durations[slug] || formatTime(t.duration);
        meta.append(episode, day, time);
        const h = document.createElement("h3");
        h.textContent = t.title;
        const desc = document.createElement("p");
        desc.textContent =
          (t.description || "") + " " + (descriptions[slug] || "");
        card.append(meta, h, desc);
        if (isForgiveness(t)) {
          const note = document.createElement("p");
          note.className = "forgiveness-note";
          note.textContent = FORGIVENESS_NOTE;
          card.append(note);
        }
        const b = document.createElement("button");
        b.type = "button";
        b.className = "launch-green";
        b.dataset.originalPlay = t.id;
        b.textContent = "Play";
        b.onclick = () => playOnDemand(t.id);
        const row = document.createElement("div");
        row.className = "original-actions";
        const label = document.createElement("span");
        label.textContent = "On Demand";
        row.append(b, label);
        card.append(row);
        grid.append(card);
      });
    // Maya and Leo lead the home page. Radio and Originals stay secondary, below the help choices.
    if (quick && quick.parentElement) quick.after(originals);
    else if (doors) doors.after(originals);
    else if (home) home.append(originals);
    placeGuideCalls();

    function openOriginals() {
      const homeButton = document.querySelector('.main-nav [data-view="home"]');
      if (homeButton) homeButton.click();
      originals.scrollIntoView({ block: "start", behavior: "instant" });
      const h = $("originals-heading");
      h.tabIndex = -1;
      h.focus({ preventScroll: true });
    }
    $("radio-open-originals").onclick = openOriginals;
    $("home-listen-live").onclick = () => {
      if (mode !== "live" || !playing) returnToLive();
    };
    $("home-radio-return-live").onclick = returnToLive;

    $("radio-music").onclick = () => {
      const m = music(),
        t = current();
      if (!m || !t || noAddedMusic(t)) return;
      m.setPref(!m.enabled(t.faith));
      syncMusic();
      render();
    };
    select.onchange = () => {
      const wasPlaying = playing;
      filter = normalizeFaith(select.value);
      select.value = filter;
      rememberFaith(filter);
      featuredBuilt = false;
      buildFeatured();
      // Faith choice stays on Live Radio and joins the Atlanta clock for that faith.
      mode = "live";
      refreshSchedule();
      clearTimers();
      generation++;
      ++preloadToken;
      for (const d of decks) d.pause();
      const p = livePosition();
      if (wasPlaying && list.length) {
        unlockDecks();
        startTrack(p.index, p.offset, false);
      } else {
        index = p.index;
        loaded = false;
        stopMusic();
        setProgress(0);
        render();
      }
    };
    // Other recordings and live conversations take priority over the radio.
    document.addEventListener(
      "play",
      (e) => {
        const a = e.target;
        if (a && !decks.includes(a) && a.tagName === "AUDIO" && playing)
          pause();
      },
      true,
    );
    document.addEventListener(
      "click",
      (e) => {
        const t = e.target;
        if (!t || !t.closest) return;
        if (
          playing &&
          t.closest("[data-live-guide],#help,[data-voice-preview]")
        )
          pause();
        if (
          t.closest(".prayer-music-toggle") &&
          t.closest(".prayer-music-toggle").id !== "radio-music"
        ) {
          setTimeout(() => {
            // The shared prayer control may have stopped or changed the ambient pad.
            if (playing) {
              musicOn = false;
              if (music()) music().stop();
              syncMusic();
            }
            render();
          }, 0);
        }
      },
      true,
    );
    root.addEventListener("pagehide", stop);
    const observer = new MutationObserver(render);
    observer.observe(section, {
      attributes: true,
      attributeFilter: ["hidden"],
    });
    document.addEventListener("koralife:language", render);

    function syncEditing(e) {
      const editing = isEditing(e);
      putClass(document.body, "radio-editing", editing);
      if (!editing && !section.hidden && progressDirty) paintProgress();
    }
    document.addEventListener("focusin", (e) => syncEditing(e.target));
    document.addEventListener("focusout", () =>
      setTimeout(() => syncEditing(document.activeElement), 0),
    );

    setInterval(() => {
      checkSchedule();
      if (!active && mode === "live") {
        const p = position(list);
        if (p.index !== index) {
          index = p.index;
          render();
        }
      }
    }, 5000);
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) {
        checkSchedule();
        armBoundary();
      }
    });
    root.addEventListener("pageshow", () => {
      checkSchedule();
      armBoundary();
    });

    if ("mediaSession" in navigator) {
      const actions = {
        play,
        pause,
        nexttrack: null,
        previoustrack: null,
        stop,
        seekto: (details) => {
          if (
            !active ||
            !loaded ||
            !details ||
            !Number.isFinite(details.seekTime)
          )
            return;
          enterDemand();
          try {
            audio.currentTime = Math.max(
              0,
              Math.min(details.seekTime, audio.duration || current().duration),
            );
          } catch {}
          render();
        },
      };
      for (const [name, fn] of Object.entries(actions)) {
        try {
          navigator.mediaSession.setActionHandler(name, fn);
        } catch {}
      }
    }
    root.KoralifeRadio = {
      play,
      pause,
      stop,
      next,
      toggle,
      returnToLive,
      playOnDemand,
      liveState: () => {
        const l = livePlaylist(),
          p = position(l);
        return {
          index: p.index,
          offset: p.offset,
          track: l[p.index] || null,
          key: broadcastKey(),
        };
      },
      state: () => ({
        active,
        playing,
        index,
        filter,
        mode,
        count: list.length,
        track: current(),
        music: musicOn,
        deck: audio === audioA ? "A" : "B",
        preloaded: standby().dataset.file || null,
        preloadedSource: standby().getAttribute("src"),
        daypart: schedule.id,
        season: (season() || {}).id || null,
        cached: [...cache.keys()],
      }),
      get audio() {
        return audio;
      },
      decks,
    };
    armBoundary();
    render();
  }
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", mount);
  else mount();
})(typeof window !== "undefined" ? window : globalThis);
