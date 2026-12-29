(() => {
  const API = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? "http://127.0.0.1:18200" : "https://koralife-interview-api.onrender.com";
  const cue = new Audio();
  let ctx = null;
  let mode = "schedule";
  let listenId = null;
  let listenSeq = 0;
  let nextTime = 0;
  let heardLive = false;
  let fallback = "none";
  let stallSince = 0;
  let stableSince = 0;
  let card = null;
  let timer = null;

  function panel() {
    const card = document.querySelector(".radio-card");
    return document.querySelector(".radio-panel") || (card && card.parentElement) || document.getElementById("radio-play");
  }

  function ensureCard() {
    if (card) return card;
    const host = panel();
    if (!host) return null;
    card = document.createElement("div");
    card.id = "live-interview-card";
    card.hidden = true;
    card.innerHTML = '<p class="live-kicker"><span class="pulse"></span> LIVE INTERVIEW</p>' +
      '<div class="people"><figure><img id="live-guest-photo" src="koralife-radio-192.png" alt="Guest"><figcaption><strong id="live-guest-name">Guest</strong><span id="live-guest-topic"></span></figcaption></figure>' +
      '<figure><img src="micah-hart.svg" alt="Micah Hart"><figcaption><strong>Micah Hart</strong><span>Host</span></figcaption></figure></div>' +
      '<p class="live-elapsed" id="live-elapsed">0:00</p>';
    host.prepend(card);
    return card;
  }

  function fmt(sec) {
    sec = Math.max(0, Math.floor(sec));
    return Math.floor(sec / 60) + ":" + String(sec % 60).padStart(2, "0");
  }

  function showCard(info) {
    const el = ensureCard();
    if (!el) return;
    el.hidden = false;
    requestAnimationFrame(() => el.classList.add("visible"));
    document.getElementById("live-guest-name").textContent = info.guestName || "Guest";
    document.getElementById("live-guest-topic").textContent = info.guestTopic || "";
    const img = document.getElementById("live-guest-photo");
    img.src = info.photoUrl || "koralife-radio-192.png";
    img.alt = info.guestName || "Guest";
    const started = info.startedAt || Date.now();
    const elapsed = document.getElementById("live-elapsed");
    elapsed.textContent = fmt((Date.now() - started) / 1000);
    if (!timer) timer = setInterval(() => { elapsed.textContent = fmt((Date.now() - started) / 1000); }, 500);
  }

  function hideCard() {
    if (!card) return;
    card.classList.remove("visible");
    setTimeout(() => { if (card) card.hidden = true; }, 500);
    if (timer) { clearInterval(timer); timer = null; }
  }

  function pauseSchedule() {
    try { if (window.KoralifeRadio && window.KoralifeRadio.pause) window.KoralifeRadio.pause(); } catch (e) {}
    document.querySelectorAll("audio").forEach((a) => {
      if (a !== cue && !a.paused) a.pause();
    });
  }

  function resumeSchedule() {
    try { if (window.KoralifeRadio && window.KoralifeRadio.play) window.KoralifeRadio.play(); } catch (e) {}
  }

  function playCue(src) {
    return new Promise((resolve) => {
      cue.src = src;
      cue.onended = () => resolve();
      cue.onerror = () => resolve();
      cue.play().catch(() => resolve());
    });
  }

  async function ensureCtx() {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === "suspended") await ctx.resume();
  }

  async function playChunks() {
    if (!listenId) return;
    await ensureCtx();
    for (let i = 0; i < 3; i++) {
      const r = await fetch(API + "/api/live/chunk?id=" + encodeURIComponent(listenId) + "&seq=" + listenSeq, { cache: "no-store" });
      if (r.status === 204 || r.status === 404 || !r.ok) break;
      const buf = await r.arrayBuffer();
      listenSeq += 1;
      const decoded = await ctx.decodeAudioData(buf.slice(0));
      const src = ctx.createBufferSource();
      src.buffer = decoded;
      src.connect(ctx.destination);
      const now = ctx.currentTime;
      if (nextTime < now + 0.05) nextTime = now + 0.12;
      src.start(nextTime);
      nextTime += decoded.duration;
    }
  }

  async function enterLive(status, current) {
    pauseSchedule();
    listenId = status.broadcastId;
    listenSeq = Math.max(0, (status.latestSeq || 0) - 1);
    nextTime = 0;
    mode = "live";
    if (!heardLive) {
      heardLive = true;
      await playCue("host-intro.mp3");
    }
    if (current) showCard(current);
  }

  async function enterTrouble() {
    if (fallback === "trouble") return;
    fallback = "trouble";
    stallSince = stallSince || Date.now();
    stableSince = 0;
    hideCard();
    await playCue("host-trouble.mp3");
    if (fallback === "trouble") resumeSchedule();
  }

  async function enterBack(current) {
    fallback = "none";
    stallSince = 0;
    pauseSchedule();
    await playCue("host-back.mp3");
    mode = "live";
    if (current) showCard(current);
  }

  async function enterOutro() {
    if (mode === "ending" || (mode === "schedule" && !heardLive)) return;
    mode = "ending";
    hideCard();
    await playCue(fallback === "trouble" ? "host-signoff.mp3" : "host-outro.mp3");
    mode = "schedule";
    heardLive = false;
    fallback = "none";
    stallSince = 0;
    listenId = null;
    resumeSchedule();
  }

  async function tick() {
    let status = null;
    let current = null;
    try {
      status = await (await fetch(API + "/api/live/status", { cache: "no-store" })).json();
      current = await (await fetch(API + "/api/live-interview/current", { cache: "no-store" })).json();
    } catch (e) {
      if (heardLive) {
        if (!stallSince) stallSince = Date.now();
        if (Date.now() - stallSince > 180000) await enterOutro();
        else await enterTrouble();
      }
      return;
    }
    const live = Boolean(status && status.live && status.broadcastId);
    const paused = Boolean(current && current.paused);
    const stalled = Boolean(heardLive && status && status.latestSeq >= 0 && current && current.status === "live" && (current.connection === "stalled" || (current.audioAgeMs || 0) > 6000));

    if (paused && heardLive) {
      hideCard();
      resumeSchedule();
      mode = "paused";
      return;
    }
    if (mode === "paused" && live && !paused && !stalled) {
      await enterBack(current);
      return;
    }
    if (live && stalled && heardLive) {
      if (!stallSince) stallSince = Date.now();
      if (Date.now() - stallSince > 180000) await enterOutro();
      else await enterTrouble();
      return;
    }
    if (fallback === "trouble" && live && !stalled && !paused) {
      if (!stableSince) stableSince = Date.now();
      if (Date.now() - stableSince >= 3000) await enterBack(current);
      return;
    }
    if (live && !stalled && !paused) {
      if (mode !== "live" || listenId !== status.broadcastId) await enterLive(status, current);
      else if (current) showCard(current);
      if (mode === "live") await playChunks();
      return;
    }
    if (!live && heardLive) await enterOutro();
  }

  setInterval(tick, 800);
})();
