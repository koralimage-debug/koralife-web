(() => {
  const playBtn = document.getElementById("playBtn");
  const slotBtn = document.getElementById("slotBtn");
  const stopBtn = document.getElementById("stopBtn");
  const modeLabel = document.getElementById("modeLabel");
  const modeDot = document.getElementById("modeDot");
  const detail = document.getElementById("detail");
  const clock = document.getElementById("clock");
  const player = document.getElementById("player");
  const liveCard = document.getElementById("liveCard");
  const guestPhotoView = document.getElementById("guestPhotoView");
  const guestNameView = document.getElementById("guestNameView");
  const guestTopicView = document.getElementById("guestTopicView");
  const elapsedEl = document.getElementById("elapsed");

  const playlist = ["jingle-one.mp3", "jingle-two.mp3", "jingle-three.mp3"];
  const playlistNames = ["Koralife Radio", "Koralife Radio", "Koralife Radio"];
  let playlistIndex = 0;
  let audio = new Audio();
  let playing = false;
  let slotOpen = false;
  let mode = "playlist";
  let ctx = null;
  let nextTime = 0;
  let poll = null;
  let listenSeq = 0;
  let listenId = null;
  let fetching = false;
  let cardTimer = null;
  let liveStartedAt = 0;
  let fadeTimer = null;

  function api(path) { return (window.KORALIFE_API || "") + path; }

  function nyClock() {
    return new Intl.DateTimeFormat("en-US", {
      timeZone: "America/New_York",
      weekday: "short", hour: "numeric", minute: "2-digit"
    }).format(new Date()) + " ET";
  }
  function updateClock() { clock.textContent = nyClock(); }
  setInterval(updateClock, 15000);
  updateClock();

  function fmt(sec) {
    sec = Math.max(0, Math.floor(sec));
    return Math.floor(sec / 60) + ":" + String(sec % 60).padStart(2, "0");
  }

  function showLiveCard(info) {
    if (fadeTimer) { clearTimeout(fadeTimer); fadeTimer = null; }
    liveCard.hidden = false;
    player.classList.add("show-live");
    requestAnimationFrame(() => liveCard.classList.add("visible"));
    guestNameView.textContent = info.guestName || "Guest";
    guestTopicView.textContent = info.guestTopic || "";
    if (info.photoUrl) {
      guestPhotoView.src = info.photoUrl;
      guestPhotoView.alt = info.guestName ? info.guestName : "Guest";
    } else {
      guestPhotoView.src = "koralife-radio-192.png";
      guestPhotoView.alt = "Koralife Radio";
    }
    liveStartedAt = info.startedAt || Date.now();
    elapsedEl.textContent = fmt((Date.now() - liveStartedAt) / 1000);
    if (!cardTimer) cardTimer = setInterval(() => {
      elapsedEl.textContent = fmt((Date.now() - liveStartedAt) / 1000);
    }, 500);
  }

  function hideLiveCard() {
    if (liveCard.hidden && !liveCard.classList.contains("visible")) return;
    liveCard.classList.remove("visible");
    player.classList.remove("show-live");
    if (cardTimer) { clearInterval(cardTimer); cardTimer = null; }
    if (fadeTimer) clearTimeout(fadeTimer);
    fadeTimer = setTimeout(() => { liveCard.hidden = true; }, 560);
  }

  function setMode(next, text) {
    mode = next;
    modeLabel.textContent = next === "live" ? "Live Interview" : "Normal playlist";
    modeDot.classList.toggle("on", next === "live");
    detail.textContent = text;
    if (next !== "live") hideLiveCard();
  }

  function playPlaylist() {
    if (!playing) return;
    if (mode !== "playlist") audio.pause();
    const i = playlistIndex % playlist.length;
    audio.src = playlist[i];
    document.getElementById("nowTitle").textContent = playlistNames[i];
    playlistIndex += 1;
    audio.play().catch(() => {});
  }
  audio.addEventListener("ended", () => {
    if (playing && mode === "playlist") playPlaylist();
  });

  async function ensureCtx() {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === "suspended") await ctx.resume();
  }

  async function readCurrent() {
    const r = await fetch(api("/api/live-interview/current"), { cache: "no-store" });
    if (!r.ok) return null;
    return r.json();
  }

  async function pullLive() {
    if (fetching) return;
    fetching = true;
    try {
      const statusRes = await fetch(api("/api/live/status"), { cache: "no-store" });
      const status = await statusRes.json();
      const current = await readCurrent();
      const shouldLive = slotOpen && status.live && status.broadcastId;
      if (shouldLive) {
        if (mode !== "live" || listenId !== status.broadcastId) {
          audio.pause();
          listenId = status.broadcastId;
          listenSeq = Math.max(0, status.latestSeq - 1);
          nextTime = 0;
          const who = status.guestName ? " with " + status.guestName : "";
          setMode("live", "Live Interview" + who + ". You are hearing Micah Hart and the guest.");
        }
        if (current && current.status === "live") showLiveCard(current);
        if (playing) {
          await ensureCtx();
          for (let i = 0; i < 3; i++) {
            const r = await fetch(api("/api/live/chunk?id=" + encodeURIComponent(listenId) + "&seq=" + listenSeq), { cache: "no-store" });
            if (r.status === 204 || r.status === 404) break;
            if (!r.ok) break;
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
      } else if (mode === "live" || (playing && audio.paused && mode === "playlist")) {
        listenId = null;
        setMode("playlist", slotOpen ? "The Live Interview slot is open. Waiting for the host and guest. The normal playlist continues until they begin." : "Normal playlist. The Live Interview slot is closed.");
        if (playing && audio.paused) playPlaylist();
      } else if (!slotOpen) {
        if (mode !== "playlist") setMode("playlist", "Normal playlist.");
        else hideLiveCard();
      }
    } catch (e) {
      detail.textContent = "The radio could not check the live interview just now.";
    }
    fetching = false;
  }

  playBtn.addEventListener("click", async () => {
    playing = true;
    await ensureCtx();
    if (mode !== "live") {
      setMode("playlist", slotOpen ? "The Live Interview slot is open. The normal playlist plays until the interview begins." : "Normal playlist.");
      playPlaylist();
    }
    pullLive();
  });

  slotBtn.addEventListener("click", () => {
    slotOpen = !slotOpen;
    slotBtn.textContent = slotOpen ? "Close the Live Interview slot" : "Open the Live Interview slot now";
    if (!slotOpen && mode === "live") {
      setMode("playlist", "Normal playlist. The Live Interview slot is closed.");
      if (playing) playPlaylist();
    }
    pullLive();
  });

  stopBtn.addEventListener("click", () => {
    playing = false;
    audio.pause();
    detail.textContent = "Radio stopped.";
  });

  poll = setInterval(pullLive, 800);
})();
