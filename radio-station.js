"use strict";
// Live station format and pluggable information segments (preview).
(function (root) {
  const MIN = 60000;
  const clips = () => root.KoralifeStationClips || {};
  const clip = (k) => (clips()[k] ? { ...clips()[k] } : null);
  const span = (t) =>
    Number(t && t.segueAt) > 0
      ? Number(t.segueAt)
      : Number(t && t.duration) || 0;
  const pad = (n) => String(n).padStart(2, "0");
  const fmt = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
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
  const christian = (f) => !f || f === "all" || f === "christian";

  // A provider implements load(context) and returns {text, file?, audio?: Blob,
  // audioUrl?, parts?: [{file,duration,text}]}. Replace one with register().
  // schedule(context) is synchronous and may return a recorded track for the timeline.
  const providers = new Map();
  function register(name, provider) {
    if (!provider || typeof provider.load !== "function")
      throw new Error("An information segment needs a load function");
    providers.set(name, provider);
  }
  async function getJSON(url, options = {}) {
    const controller =
      typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer = controller
      ? setTimeout(() => controller.abort(), options.timeout || 7000)
      : null;
    try {
      const response = await root.fetch(url, {
        ...(controller ? { signal: controller.signal } : {}),
        cache: options.cache || "default",
      });
      if (!response.ok)
        throw new Error("Information request failed: " + response.status);
      return await response.json();
    } finally {
      if (timer) clearTimeout(timer);
    }
  }
  async function load(name, context = {}) {
    const provider = providers.get(name);
    if (!provider) throw new Error("Unknown information segment: " + name);
    const result = await provider.load({ now: Date.now(), ...context });
    if (!result || typeof result.text !== "string")
      throw new Error("Invalid information segment: " + name);
    return result;
  }

  function condition(code) {
    code = Number(code);
    if (code === 0) return "w-clear";
    if (code === 1 || code === 2) return "w-partly";
    if (code === 3) return "w-cloudy";
    if (code === 45 || code === 48) return "w-fog";
    if (code === 56 || code === 57 || code === 66 || code === 67)
      return "w-ice";
    if (code >= 51 && code <= 55) return "w-drizzle";
    if ((code >= 71 && code <= 77) || code === 85 || code === 86)
      return "w-snow";
    if (code >= 95) return "w-storm";
    if ((code >= 61 && code <= 65) || (code >= 80 && code <= 82))
      return "w-rain";
    return null;
  }
  function textCondition(text) {
    const s = String(text || "").toLowerCase();
    if (s.includes("thunder")) return "w-storm";
    if (s.includes("freezing") || s.includes("ice")) return "w-ice";
    if (s.includes("snow") || s.includes("sleet")) return "w-snow";
    if (s.includes("drizzle")) return "w-drizzle";
    if (s.includes("rain") || s.includes("shower")) return "w-rain";
    if (s.includes("fog") || s.includes("mist") || s.includes("haze"))
      return "w-fog";
    if (
      s.includes("partly") ||
      s.includes("mostly sunny") ||
      s.includes("mostly clear") ||
      s.includes("few clouds")
    )
      return "w-partly";
    if (s.includes("cloud") || s.includes("overcast")) return "w-cloudy";
    if (s.includes("clear") || s.includes("sunny") || s.includes("fair"))
      return "w-clear";
    return null;
  }
  let weatherCache = null,
    weatherPending = null;
  async function openMeteo() {
    const u =
      "https://api.open-meteo.com/v1/forecast?latitude=33.7490&longitude=-84.3880&current=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&temperature_unit=fahrenheit&timezone=America%2FNew_York&forecast_days=2";
    const d = await getJSON(u);
    if (!d.current || !Number.isFinite(d.current.temperature_2m) || !d.daily)
      throw new Error("Weather unavailable");
    return {
      current: d.current.temperature_2m,
      condition: condition(d.current.weather_code),
      high: d.daily.temperature_2m_max?.[0],
      low: d.daily.temperature_2m_min?.[0],
      tomorrow: d.daily.temperature_2m_max?.[1],
      precip: d.daily.precipitation_probability_max?.[0],
      source: "Open-Meteo",
    };
  }
  async function nationalWeather() {
    const results = await Promise.all([
      getJSON("https://api.weather.gov/stations/KATL/observations/latest"),
      getJSON("https://api.weather.gov/gridpoints/FFC/51,87/forecast"),
    ]);
    const o = results[0].properties,
      f = results[1].properties?.periods || [];
    if (!o || !o.temperature || !Number.isFinite(o.temperature.value))
      throw new Error("Weather unavailable");
    if (Date.now() - Date.parse(o.timestamp) > 3 * 3600000)
      throw new Error("Weather observation is old");
    const now = Date.now(),
      today = date(now),
      tomorrow = date(now + 86400000);
    const day = f.find(
      (p) => p.isDaytime && p.startTime.slice(0, 10) === today,
    );
    const night = f.find((p) => !p.isDaytime);
    const next = f.find(
      (p) => p.isDaytime && p.startTime.slice(0, 10) === tomorrow,
    );
    return {
      current: (o.temperature.value * 9) / 5 + 32,
      condition: textCondition(o.textDescription),
      high: day ? day.temperature : null,
      low: night ? night.temperature : null,
      tomorrow: next ? next.temperature : null,
      precip: (day || f[0])?.probabilityOfPrecipitation?.value ?? null,
      source: "National Weather Service",
    };
  }
  async function weatherData() {
    if (weatherCache && Date.now() - weatherCache.at < 10 * MIN)
      return weatherCache.data;
    if (weatherPending) return weatherPending;
    weatherPending = (async () => {
      try {
        let d;
        try {
          d = await openMeteo();
        } catch {
          d = await nationalWeather();
        }
        weatherCache = { at: Date.now(), data: d };
        return d;
      } finally {
        weatherPending = null;
      }
    })();
    return weatherPending;
  }
  function numberParts(n) {
    n = Math.round(n);
    if (!Number.isFinite(n) || Math.abs(n) > 120)
      throw new Error("Temperature outside recorded range");
    const out = [];
    if (n < 0) out.push("w-minus");
    n = Math.abs(n);
    if (clips()["n-" + n]) out.push("n-" + n);
    else if (n > 100) {
      out.push("n-100", "n-" + (n - 100));
    } else throw new Error("Missing number recording");
    return out;
  }
  const WEATHER_SECONDS = 30;
  register("weather", {
    async load(context) {
      const d = await weatherData(),
        keys = [];
      const add = (...xs) => keys.push(...xs.filter(Boolean));
      const hour = parts(context.now || Date.now()).hour;
      add(
        Math.floor((context.now || Date.now()) / 3600000) % 2
          ? "w-intro-2"
          : "w-intro-1",
        ...numberParts(d.current),
        "w-degrees",
        d.condition,
      );
      if (hour < 18 && Number.isFinite(d.high))
        add("w-high", ...numberParts(Math.max(d.high, d.current)), "w-degrees");
      if (hour >= 18) {
        if (d.source === "National Weather Service" && Number.isFinite(d.low))
          add("w-low", ...numberParts(d.low), "w-degrees");
      }
      if (hour < 18 && Number.isFinite(d.precip))
        add(
          d.precip >= 50 ? "w-umbrella" : d.precip >= 20 ? "w-some" : "w-dry",
        );
      if (Number.isFinite(d.tomorrow))
        add("w-tomorrow", ...numberParts(d.tomorrow), "w-degrees");
      add("w-close");
      let pieces = keys.map((k) => clips()[k]).filter(Boolean);
      let total = pieces.reduce((n, p) => n + p.duration, 0);
      // Preserve the current conditions and tomorrow's forecast if all phrases exceed the slot.
      if (total > WEATHER_SECONDS) {
        pieces = keys
          .filter((k) => !["w-umbrella", "w-some", "w-dry"].includes(k))
          .map((k) => clips()[k])
          .filter(Boolean);
      }
      return {
        text: pieces.map((p) => p.text).join(" "),
        parts: pieces,
        data: d,
      };
    },
  });

  let briefCache = null;
  async function briefs() {
    if (briefCache && Date.now() - briefCache.at < 5 * MIN)
      return briefCache.items;
    const d = await getJSON("data/atlanta-briefs.json", { cache: "no-cache" });
    if (!Array.isArray(d.items))
      throw new Error("Invalid Atlanta brief collection");
    briefCache = { at: Date.now(), items: d.items };
    return d.items;
  }
  const briefIds = [
    "atlanta-beltline",
    "atlanta-piedmont",
    "atlanta-libraries",
    "atlanta-music",
    "atlanta-academy",
    "atlanta-aquarium",
    "atlanta-botanical",
    "atlanta-community",
  ].filter((x) => x !== "atlanta-academy");
  function briefActive(b, ms) {
    if (!b || b.approved !== true) return false;
    const d = date(ms);
    return (!b.start || d >= b.start) && (!b.end || d <= b.end);
  }
  register("atlanta-brief", {
    schedule(context) {
      const ids = briefIds.filter((k) => clips()[k]);
      return ids.length
        ? clip(ids[Math.abs(context.index || 0) % ids.length])
        : null;
    },
    async load(context) {
      const now = context.now || Date.now();
      const active = (await briefs()).filter((b) => briefActive(b, now));
      if (!active.length) throw new Error("No approved Atlanta briefs");
      let b = active.find((b) => b.id === context.id);
      if (!b) b = active[Math.abs(context.index || 0) % active.length];
      const recorded = clips()[b.id];
      if (b.audio) return { text: b.text, audioUrl: b.audio, title: b.title };
      if (!recorded) throw new Error("Atlanta brief has no recording");
      if (b.text !== recorded.text)
        throw new Error("Atlanta brief text needs a matching recording");
      return { text: b.text, file: recorded.file, title: b.title };
    },
  });

  function governorKey(ms, index = 0) {
    const p = parts(ms),
      d = date(ms);
    if (d < "2026-12-29") return null;
    if (d < "2027-01-12") return "gov-" + ((Math.abs(index) % 3) + 1);
    if (d === "2027-01-12")
      return p.hour < 11 ? "gov-today" : "gov-today-after";
    return "gov-after-1";
  }
  function governor(ms, index = 0) {
    const k = governorKey(ms, index),
      c = k && clip(k);
    return c ? { ...c, governor: true, governorIndex: index } : null;
  }

  function timeline(out, start) {
    let z = start;
    return out.map((t) => {
      const a = z;
      z += span(t) * 1000;
      return a;
    });
  }
  function isPrayer(t) {
    return (
      !!t &&
      (["prayer", "sermon", "reflection"].includes(t.kind) ||
        String(t.role || "").includes("prayer") ||
        String(t.id || "").includes("prayer"))
    );
  }
  function safe(out, i, relaxed = false) {
    const prev = out[i - 1],
      next = out[i];
    if (!prev || !next) return false;
    const natural =
      prev.kind === "song" ||
      prev.role === "song-back" ||
      (prev.kind === "jingle" && i > 1);
    const finished =
      relaxed &&
      (["prayer", "sermon", "reflection"].includes(prev.kind) ||
        prev.role === "motivation" ||
        prev.role === "season" ||
        prev.role === "maya-leo") &&
      next.kind === "song";
    if (!natural && !finished) return false;
    if (
      next.role === "song-back" ||
      next.role === "drama-outro" ||
      next.kind === "drama" ||
      next.dramaTail
    )
      return false;
    if (prev.countdownDate || next.countdownDate || prev.hype || next.hype)
      return false;
    if (
      prev.sponsorBreak ||
      next.sponsorBreak ||
      prev.stationSegment ||
      next.stationSegment
    )
      return false;
    if (
      prev.kind === "jingle" &&
      String(next.id || "").startsWith("radio-host-open")
    )
      return false;
    return true;
  }
  function relocate(out, start, target, core, end, options = {}) {
    const times = timeline(out, start);
    let best = -1,
      bestScore = Infinity;
    const before = options.before ?? 0,
      after = options.after ?? 12;
    const length = options.length || 0;
    for (let i = 1; i < out.length; i++) {
      const at = times[i];
      if (at < target - before * MIN) continue;
      if (at > target + after * MIN || at >= end - MIN) break;
      if (!safe(out, i, options.relaxed)) continue;
      if (at + length > end - 30000) continue;
      if (
        core.isWatchnight(new Date(at)) ||
        core.isWatchnight(new Date(at + length))
      )
        continue;
      let bad = false;
      for (
        let k = i - 1;
        k >= 0 && times[k] + span(out[k]) * 1000 > at - 3 * MIN;
        k--
      ) {
        const t = out[k];
        if (options.info && t.stationSegment) {
          bad = true;
          break;
        }
        if (
          options.sensitive &&
          root.KoralifeHype &&
          root.KoralifeHype.sensitive(t) &&
          times[k] + span(t) * 1000 > at - (options.relaxed ? 1000 : MIN)
        ) {
          bad = true;
          break;
        }
        if (options.christianSpoken && t.hype) {
          bad = true;
          break;
        }
      }
      for (let k = i; !bad && k < out.length && times[k] < at + 3 * MIN; k++) {
        const t = out[k];
        if (options.info && t.stationSegment) {
          bad = true;
          break;
        }
        if (
          options.sensitive &&
          root.KoralifeHype &&
          root.KoralifeHype.sensitive(t) &&
          times[k] < at + (options.relaxed ? length + 1000 : MIN)
        ) {
          bad = true;
          break;
        }
        if (options.christianSpoken && t.hype) {
          bad = true;
          break;
        }
      }
      if (bad) continue;
      // Avoid following a sponsor immediately.
      for (let k = Math.max(0, i - 1); k <= Math.min(out.length - 1, i); k++)
        if (out[k].sponsorBreak) bad = true;
      if (bad) continue;
      if (options.sameHour && parts(at).hour !== parts(target).hour) continue;
      const score = Math.abs(at - target);
      if (score < bestScore) {
        best = i;
        bestScore = score;
      }
    }
    return best;
  }

  function weatherTrack(ms) {
    return {
      id: "station-weather",
      file: "info-segment:weather:" + Math.round(ms),
      duration: WEATHER_SECONDS,
      segueAt: WEATHER_SECONDS,
      kind: "host",
      role: "station-weather",
      voice: "Koralife Radio Host",
      faith: "all",
      title: "Atlanta Weather",
      topic: "Koralife Radio Host",
      text: "Current Atlanta weather and forecast.",
      stationSegment: true,
      infoSegment: "weather",
    };
  }
  function briefTrack(ms, index, context = {}) {
    const p = providers.get("atlanta-brief");
    const c =
      p && typeof p.schedule === "function"
        ? p.schedule({ now: ms, index, ...context })
        : null;
    if (!c && p && typeof p.schedule === "function") return null;
    const duration = c ? c.duration : 30;
    return {
      ...(c || {
        id: "station-atlanta-brief",
        duration,
        kind: "host",
        role: "station-brief",
        voice: "Koralife Radio Host",
        faith: "all",
        title: "Atlanta Brief",
      }),
      file: "info-segment:atlanta-brief:" + Math.round(ms),
      duration,
      segueAt: duration,
      stationSegment: true,
      infoSegment: "atlanta-brief",
      infoId: c ? c.id.replace("station-", "") : "",
      infoIndex: index,
    };
  }

  function decorate(list, core, start, filter) {
    if (!list || !list.length || !Object.keys(clips()).length) return list;
    let out = list.slice();
    let end = root.KoralifeSponsors.segmentEnd(core, start);
    const watch = Date.parse("2026-12-31T23:00:00-05:00");
    if (start < watch && end > watch) end = watch;
    const hours = [];
    for (let h = Math.floor(start / 3600000) * 3600000; h < end; h += 3600000)
      if (h >= start - 1000) hours.push(h);

    // Hourly time checks stay exactly where the production clock places them (cdc3057).
    // Only the programme introduction is added, directly after the hourly time check.
    for (const h of hours) {
      if (core.isWatchnight(new Date(h))) continue;
      const p = parts(h + 1000);
      const atDaypart = Math.abs(h - start) < 2000;
      const programmeHours = [0, 2, 7, 9, 14, 16, 19, 23];
      const daypart = core.daypart(new Date(h + 1000)).id;
      if (
        !(atDaypart || programmeHours.includes(p.hour)) ||
        !clip("program-" + daypart)
      )
        continue;
      const prog = {
        ...clip("program-" + daypart),
        title: "Koralife Radio · " + core.daypart(new Date(h + 1000)).label,
      };
      const oldName = "live-host-time-" + pad(p.hour) + "00";
      const times = timeline(out, start);
      const at = out.findIndex(
        (t, i) =>
          t &&
          t.role === "time" &&
          String(t.id || "").replace(/^live-host-/, "") ===
            oldName.replace(/^live-host-/, "") &&
          times[i] >= h - 10 * MIN &&
          times[i] < h + 60 * MIN,
      );
      if (at < 0) continue;
      if (out[at + 1] && out[at + 1].id === prog.id) continue;
      out = out.slice();
      out.splice(at + 1, 0, prog);
    }

    // Information segments are built from registered providers.
    for (const h of hours) {
      const p = parts(h + 1000);
      const dayNumber = Math.floor((h - 5 * 3600000) / 86400000);
      const addInfo = (target, item) => {
        if (!item) return;
        const opts = {
          before: 5,
          after: 12,
          info: true,
          sensitive: item.infoSegment !== "governor" && !item.governor,
          christianSpoken: !!item.governor,
          length: span(item) * 1000,
        };
        let i = relocate(out, start, target, core, end, opts);
        if (i < 0)
          i = relocate(out, start, target, core, end, {
            ...opts,
            before: 10,
            after: 18,
            relaxed: true,
          });
        if (i < 0)
          i = relocate(out, start, target, core, end, {
            ...opts,
            before: 15,
            after: 22,
            relaxed: true,
            sensitive: false,
          });
        if (i >= 0) out.splice(i, 0, item);
      };
      // Weather every 90 minutes: :20 on even hours and :50... use alternating schedule below.
      // Anchor 90-minute weather intervals to the local day: 00:20, 01:50, 03:20, ...
      if (p.hour % 3 === 0) addInfo(h + 20 * MIN, weatherTrack(h + 20 * MIN));
      if (p.hour % 3 === 1) addInfo(h + 50 * MIN, weatherTrack(h + 50 * MIN));

      if (p.hour % 2 === 1)
        addInfo(
          h + 18 * MIN,
          briefTrack(
            h + 18 * MIN,
            Math.abs(dayNumber * 12 + Math.floor(p.hour / 2)),
          ),
        );
      if (p.hour % 2 === 0 && p.hour % 6 === 4)
        addInfo(
          h + 45 * MIN,
          briefTrack(
            h + 45 * MIN,
            Math.abs(dayNumber * 12 + Math.floor(p.hour / 2)) + 3,
          ),
        );

      if (christian(filter) && p.hour % 3 === 0) {
        const index = Math.abs(dayNumber * 8 + Math.floor(p.hour / 3));
        addInfo(h + 38 * MIN, governor(h + 38 * MIN, index));
      }
    }

    // Short listener links roughly every half hour.
    for (const h of hours) {
      const p = parts(h + 1000);
      const target = h + (p.hour % 2 ? 35 : 8) * MIN;
      const c = clip("link-" + ((Math.abs(Math.floor(h / 3600000)) % 3) + 1));
      if (!c) continue;
      const i = relocate(out, start, target, core, end, {
        before: 5,
        after: 12,
        info: true,
        sensitive: true,
        length: span(c) * 1000,
      });
      if (i >= 0) out.splice(i, 0, { ...c, role: "station-link" });
    }

    // If a late insertion crossed a governor date or ceremony boundary, use the correct version.
    const times = timeline(out, start);
    for (let i = 0; i < out.length; i++) {
      const t = out[i];
      if (t && t.governor) {
        const key = governorKey(times[i], t.governorIndex);
        if (key && t.id !== "station-" + key)
          out[i] = governor(times[i], t.governorIndex);
        else if (!key) {
          out.splice(i, 1);
          i--;
          times.splice(i + 1, 1);
        }
      }
    }
    // Voice-drop removal around hype moments must not leave the same drop twice in a row.
    let lastDrop = "";
    for (let i = 0; i < out.length; i++) {
      const t = out[i];
      if (!t || !t.voiceDrop) continue;
      if (t.voiceDrop.id === lastDrop) {
        out[i] = root.KoralifeVoiceDrops.strip(t);
        continue;
      }
      lastDrop = t.voiceDrop.id;
    }

    return out;
  }

  const host = root.KoralifeLiveHost;
  if (host && host.schedule) {
    const original = host.schedule,
      cache = new WeakMap();
    host.schedule = function (list, core, manifest, studio, filter, when) {
      const out = original.apply(this, arguments);
      if (!out || !out.length || typeof when === "string") return out;
      const d = new Date(when);
      if (core.isWatchnight(d)) return out;
      if (cache.has(out) && cache.get(out).filter === filter)
        return cache.get(out).result;
      const result = decorate(
        out,
        core,
        root.KoralifeVoiceDrops.segmentStart(core, d),
        filter,
      );
      cache.set(out, { filter, result });
      return result;
    };
  }

  // Resolve dynamic information into one recording for the existing radio audio element.
  const dynamic = new Map();
  function trackFile(file, t) {
    dynamic.set(file, t);
  }
  const reports = new Map();
  function stripMp3(buffer) {
    const b = new Uint8Array(buffer);
    let a = 0,
      z = b.length;
    if (b.length > 10 && b[0] === 73 && b[1] === 68 && b[2] === 51) {
      a =
        10 +
        ((b[6] & 127) << 21) +
        ((b[7] & 127) << 14) +
        ((b[8] & 127) << 7) +
        (b[9] & 127) +
        (b[5] & 16 ? 10 : 0);
    }
    if (
      z - a >= 128 &&
      b[z - 128] === 84 &&
      b[z - 127] === 65 &&
      b[z - 126] === 71
    )
      z -= 128;
    return b.subarray(a, z);
  }
  const audioParts = new Map();
  async function getAudio(file) {
    if (!audioParts.has(file)) {
      const p = root
        .fetch(file)
        .then((r) => {
          if (!r.ok) throw new Error("Information audio unavailable");
          return r.arrayBuffer();
        })
        .then(stripMp3);
      audioParts.set(file, p);
      p.catch(() => audioParts.delete(file));
    }
    return audioParts.get(file);
  }
  function registerList(list) {
    for (const t of list || []) if (t && t.infoSegment) dynamic.set(t.file, t);
    return list;
  }
  async function resolve(file) {
    const t = dynamic.get(file);
    if (!t) throw new Error("Unknown information recording");
    const now = Date.now();
    let result;
    try {
      result = await load(t.infoSegment, {
        now:
          t.infoSegment === "weather"
            ? now
            : root.KoralifeRadioNow
              ? root.KoralifeRadioNow()
              : now,
        id: t.infoId,
        index: t.infoIndex || 0,
      });
    } catch (e) {
      // Never announce unavailable or stale information as current.
      const fallback = clip("link-1");
      if (!fallback) throw e;
      result = { text: fallback.text, file: fallback.file, fallback: true };
    }
    reports.set(file, result);
    t.text = result.text;
    if (result.title) t.title = result.title;
    if (result.audio instanceof Blob) return result.audio;
    if (result.audioUrl) {
      const r = await root.fetch(result.audioUrl);
      if (!r.ok) throw new Error("Information audio unavailable");
      return await r.blob();
    }
    if (result.file && !result.fallback) {
      const r = await root.fetch(result.file);
      if (!r.ok) throw new Error("Information audio unavailable");
      return new Blob([await r.arrayBuffer()], { type: "audio/mpeg" });
    }
    const pieces = result.fallback ? [clip("link-1")] : result.parts;
    if (!pieces || !pieces.length)
      throw new Error("Information segment has no audio");
    const used = pieces.reduce((n, p) => n + p.duration, 0);
    const all = pieces.map((p) => p.file);
    let remaining = t.previewInfo
      ? 0.25
      : Math.max(0, Number(t.duration || 0) - used);
    for (let n = 6; n >= 0; n--) {
      const silence = clips()["_silence-" + n];
      if (!silence) continue;
      while (remaining >= silence.duration - 0.01) {
        all.push(silence.file);
        remaining -= silence.duration;
      }
    }
    const buffers = await Promise.all(all.map(getAudio));
    return new Blob(buffers, { type: "audio/mpeg" });
  }

  function preview(catalog, query) {
    if (!query) return null;
    const q = query.get("station"),
      info = query.get("info"),
      gov = query.get("georgia");
    let items = null;
    const now = root.KoralifeRadioNow ? root.KoralifeRadioNow() : Date.now(),
      p = parts(now);
    if (gov && gov !== "0") {
      const keys = {
        before: "gov-1",
        first: "gov-1",
        1: "gov-1",
        2: "gov-2",
        3: "gov-3",
        today: "gov-today",
        afternoon: "gov-today-after",
        after: "gov-after-1",
      };
      if (gov === "all")
        items = [
          "gov-1",
          "gov-2",
          "gov-3",
          "gov-today",
          "gov-today-after",
          "gov-after-1",
        ].map(clip);
      else items = [clip(keys[gov] || governorKey(now) || "gov-1")];
    } else if (info && info !== "0") {
      if (info === "weather") items = [weatherTrack(now)];
      else if (info === "atlanta" || info === "brief")
        items = [briefTrack(now, 0)];
      else if (info === "all") items = [weatherTrack(now), briefTrack(now, 0)];
    } else if (q && q !== "0") {
      const dp =
        p.hour >= 5 && p.hour < 12
          ? "morning"
          : p.hour >= 12 && p.hour < 18
            ? "midday"
            : p.hour >= 18 && p.hour < 21
              ? "evening"
              : "night";
      items = [
        clip("top-" + pad(p.hour)),
        clip("program-" + dp),
        clip("link-1"),
      ];
    }
    if (!items) return null;
    items = items.filter(Boolean);
    for (const item of items)
      if (item.infoSegment === "weather") item.previewInfo = true;
    const song =
      (catalog || []).find((t) => t.id === "radio-hand-in-hand") ||
      (catalog || []).find((t) => t.kind === "song");
    if (song) items.push({ ...song });
    registerList(items);
    return items;
  }
  function currentGovernor(t, ms = Date.now()) {
    if (!t || !t.governor) return t;
    const g = governor(ms, t.governorIndex || 0);
    return g;
  }
  root.KoralifeInfoSegments = {
    register,
    load,
    isDynamic: (file) => String(file || "").startsWith("info-segment:"),
    resolve,
    registerList,
    report: (file) => reports.get(file),
  };
  root.KoralifeStation = {
    decorate,
    preview,
    currentGovernor,
    governorKey,
    numberParts,
  };
  if (root.document && typeof root.fetch === "function")
    briefs().catch(() => {});
})(typeof window !== "undefined" ? window : globalThis);
