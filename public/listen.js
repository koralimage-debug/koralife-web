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
    const name = info.hostName || "Micah Hart";
    const image = document.getElementById("hostImageView");
    const label = document.getElementById("hostNameView");
    if (image) { image.src = name === "Grace" ? "grace.svg" : "micah-hart.svg"; image.alt = name; }
    if (label) label.textContent = name;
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
    modeLabel.textContent = next === "live" ? "Live Interview" : next === "sponsor" ? "Sponsor break" : next === "jingle" ? "Koralife Radio" : "Normal playlist";
    modeDot.classList.toggle("on", next === "live");
    detail.textContent = text;
    if (next !== "live" && next !== "sponsor") hideLiveCard();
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


  const cue = new Audio();
  let fallback = "none";
  let stallSince = 0;
  let stableSince = 0;
  let heardLive = false;
  let cuePlaying = false;
  let listenerDropped = false;

  let listenerHost = "Micah Hart";
  function playCue(src) {
    // Saved host clips are Micah's voice. Grace conducts her interviews alone.
    if (listenerHost === "Grace") return Promise.resolve();
    return new Promise((resolve) => {
      cuePlaying = true;
      cue.src = src;
      cue.onended = () => { cuePlaying = false; resolve(); };
      cue.onerror = () => { cuePlaying = false; resolve(); };
      cue.play().catch(() => { cuePlaying = false; resolve(); });
    });
  }

  async function enterTrouble() {
    if (fallback === "trouble" || fallback === "signoff") return;
    fallback = "trouble";
    stallSince = stallSince || Date.now();
    stableSince = 0;
    audio.pause();
    detail.textContent = "The line is having trouble. Stay with us.";
    await playCue("host-trouble.mp3");
    if (fallback === "trouble") {
      setMode("playlist", "The line is having trouble. Stay with us.");
      playPlaylist();
    }
  }

  async function enterBack() {
    fallback = "back";
    await playCue("host-back.mp3");
    fallback = "none";
    stallSince = 0;
    audio.pause();
    setMode("live", "And we're back with our guest.");
  }

  async function enterSignoff() {
    if (studioId && heardLive) {
      await finishStudio({ ended: null });
      return;
    }
    if (fallback === "signoff") return;
    fallback = "signoff";
    audio.pause();
    await playCue("host-signoff.mp3");
    listenId = null;
    heardLive = false;
    setMode("playlist", "The interview has ended. Back to the normal schedule.");
    if (playing) playPlaylist();
    fallback = "none";
    stallSince = 0;
  }

  const inserts = window.KoralifeInterviewInserts.createPlayer();
  let studioId = null;
  let studioBreak = "none";
  let studioEnding = false;
  let studioGeneration = 0;
  let liveSources = [];

  function delay(ms) { return new Promise(resolve => setTimeout(resolve, ms)); }

  async function scheduleChunk(id, seq) {
    const r = await fetch(api("/api/live/chunk?id=" + encodeURIComponent(id) + "&seq=" + seq), { cache: "no-store" });
    if (!r.ok || r.status === 204) return false;
    const buf = await r.arrayBuffer();
    listenSeq += 1;
    if (!playing) return true;
    await ensureCtx();
    const decoded = await ctx.decodeAudioData(buf.slice(0));
    if (!playing) return true;
    const src = ctx.createBufferSource();
    src.buffer = decoded;
    src.connect(ctx.destination);
    const now = ctx.currentTime;
    if (nextTime < now + 0.05) nextTime = now + 0.12;
    src.start(nextTime);
    nextTime += decoded.duration;
    liveSources.push(src);
    src.onended = () => { liveSources = liveSources.filter(x => x !== src); };
    return true;
  }

  async function drainStudio(id, finalSeq, ending = false) {
    const generation = studioGeneration;
    let limit = Number.isInteger(finalSeq) ? finalSeq : -1;
    // Keep the beginning of an insert close to the broadcaster if this listener
    // has fallen behind.
    if (limit - listenSeq > (ending ? 8 : 5)) listenSeq = Math.max(listenSeq, limit - (ending ? 8 : 2));
    while (playing && listenSeq <= limit && generation === studioGeneration) {
      if (!await scheduleChunk(id, listenSeq)) break;
    }
    const until = Date.now() + (ending ? 10000 : 2500);
    while (playing && ctx && nextTime > ctx.currentTime + 0.03 && Date.now() < until && generation === studioGeneration) {
      await delay(50);
    }
    for (const src of liveSources) { try { src.stop(); } catch (e) {} }
    liveSources = [];
    nextTime = 0;
  }

  function lastJingle() {
    try { return localStorage.getItem("koralife-last-interview-jingle") || sessionJingle; }
    catch (e) { return sessionJingle; }
  }
  let sessionJingle = null;

  async function finishStudio(status) {
    const id = studioId;
    if (!id || studioEnding) return;
    studioEnding = true;
    inserts.stop();
    audio.pause();
    const generation = ++studioGeneration;
    const ended = status.ended && status.ended.broadcastId === id ? status.ended :
      (status.recentEnded || []).find(x => x.broadcastId === id);
    try {
      let jingle = ended && ended.jingle;
      if (!jingle) {
        const fallbackPool = [
          { id: "local-one", url: "jingle-one.mp3", duration: 47.23, title: "Koralife Radio" },
          { id: "local-two", url: "jingle-two.mp3", duration: 53.37, title: "Koralife Radio" },
          { id: "local-three", url: "jingle-three.mp3", duration: 73.25, title: "Koralife Radio" }
        ];
        const alternatives = ((status.ended && status.ended.alternatives) || fallbackPool);
        const previous = lastJingle();
        const idx = alternatives.findIndex(x => x.id === previous);
        jingle = alternatives[(idx + 1) % alternatives.length];
      }
      if (jingle && jingle.id === lastJingle() && ended && ended.alternatives && ended.alternatives.length > 1) {
        const idx = ended.alternatives.findIndex(x => x.id === jingle.id);
        jingle = ended.alternatives[(idx + 1) % ended.alternatives.length];
      }
      setMode("jingle", "The interview has ended. Koralife Radio Atlanta.");
      try { await drainStudio(id, ended ? ended.finalSeq : -1, true); }
      catch (e) {
        for (const src of liveSources) { try { src.stop(); } catch (err) {} }
        liveSources = [];
        nextTime = 0;
      }
      if (playing && jingle && generation === studioGeneration) {
        document.getElementById("nowTitle").textContent = "Koralife Radio";
        sessionJingle = jingle.id;
        try { localStorage.setItem("koralife-last-interview-jingle", jingle.id); } catch (e) {}
        // If the normal playlist would begin with the same clip, move it along.
        if (jingle.url.split("/").pop() === playlist[playlistIndex % playlist.length]) playlistIndex += 1;
        await inserts.play(jingle);
      }
    } finally {
      studioId = null;
      studioBreak = "none";
      heardLive = false;
      fallback = "none";
      listenId = null;
      stallSince = 0;
      stableSince = 0;
      studioEnding = false;
      setMode("playlist", "The interview has ended. Back to the normal schedule.");
      if (playing) playPlaylist();
    }
  }

  async function handleStudio(status, current) {
    if (status.live && status.hostId === "grace_studio" && slotOpen) {
      if (heardLive && studioId && studioId !== status.broadcastId) {
        await finishStudio(status);
        return true;
      }
      return false;
    }
    if (studioId && heardLive) {
      await finishStudio(status);
      return true;
    }
    return false;
  }

  async function studioBreakState(status, current) {
    if (!studioId || !status.live || status.broadcastId !== studioId) return false;
    const b = status.sponsorBreak;
    if (b && b.active) {
      if (studioBreak === "none") {
        studioBreak = "playing";
        const started = Date.now();
        audio.pause();
        try { await drainStudio(studioId, b.startSeq); } catch (e) {}
        const elapsed = (b.elapsedMs + Date.now() - started) / 1000;
        setMode("sponsor", "A word from our sponsor" + (b.ad && b.ad.title ? ", " + b.ad.title : "") + ". Stay with us.");
        if (playing && b.ad && elapsed < b.ad.duration) {
          document.getElementById("nowTitle").textContent = b.ad.title || "Koralife Radio sponsor";
          // Play the whole advert when arriving near its beginning; seek only
          // when joining an already-running commercial substantially late.
          const offset = elapsed > 4 ? elapsed : 0;
          await inserts.play(b.ad, offset);
        }
        studioBreak = "done";
      }
      return true;
    }
    if (studioBreak === "done") {
      if (b && Number.isInteger(b.resumeSeq)) listenSeq = Math.max(b.resumeSeq, 0);
      else listenSeq = Math.max(0, status.latestSeq);
      // Avoid building a backlog after a delayed advert.
      if (status.latestSeq - listenSeq > 3) listenSeq = Math.max(0, status.latestSeq - 1);
      listenId = studioId;
      nextTime = 0;
      audio.pause();
      fallback = "none";
      stallSince = 0;
      stableSince = 0;
      studioBreak = "resumed";
      setMode("live", "And we're back with our guest.");
    }
    return false;
  }

  async function pullLive() {
    if (fetching) return;
    fetching = true;
    try {
      const statusRes = await fetch(api("/api/live/status"), { cache: "no-store" });
      const status = await statusRes.json();
      const current = await readCurrent();
      if (await handleStudio(status, current)) {
        fetching = false;
        return;
      }
      if (studioId && status.live && status.broadcastId === studioId && !current?.paused) {
        if (await studioBreakState(status, current)) {
          fetching = false;
          return;
        }
      }
      const paused = Boolean(current && current.paused);
      const stalled = Boolean(heardLive && status && status.latestSeq >= 0 && current && current.status === "live" && (current.connection === "stalled" || (current.audioAgeMs || 0) > 6000));
      const shouldLive = slotOpen && status.live && status.broadcastId && !paused && !stalled && fallback !== "trouble" && fallback !== "signoff";
      if (slotOpen && paused && heardLive) {
        audio.pause();
        if (mode !== "playlist") setMode("playlist", "The interview is paused. Back to music.");
        else if (playing && audio.paused) playPlaylist();
        fetching = false;
        return;
      }
      if (slotOpen && stalled && heardLive) {
        if (!stallSince) stallSince = Date.now();
        if (Date.now() - stallSince > 3 * 60 * 1000) {
          await enterSignoff();
        } else {
          await enterTrouble();
        }
        fetching = false;
        return;
      }
      if (slotOpen && fallback === "trouble" && current && current.status === "live" && !stalled && !paused) {
        if (!stableSince) stableSince = Date.now();
        if (Date.now() - stableSince >= 3000) await enterBack();
        fetching = false;
        return;
      }
      if (shouldLive) {
        if (mode !== "live" || listenId !== status.broadcastId) {
          audio.pause();
          listenId = status.broadcastId;
          listenSeq = Math.max(0, status.latestSeq - 1);
          nextTime = 0;
          const who = status.guestName ? " with " + status.guestName : "";
          if (current && current.status === "live") listenerHost = current.hostName || "Micah Hart";
          if (status.hostId === "grace_studio") {
            listenerHost = "Grace";
            studioId = status.broadcastId;
          } else {
            studioId = null;
            studioBreak = "none";
          }
          setMode("live", "Live Interview" + who + ". You are hearing " + listenerHost + " and the guest.");
          if (!heardLive) {
            heardLive = true;
            await playCue("host-intro.mp3");
          }
        }
        if (studioId && status.sponsorBreak && status.sponsorBreak.active) {
          await studioBreakState(status, current);
          fetching = false;
          return;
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
            if (studioId) {
              liveSources.push(src);
              src.onended = () => { liveSources = liveSources.filter(x => x !== src); };
            }
          }
        }
      } else if (!status.live && heardLive && fallback !== "signoff") {
        await playCue("host-outro.mp3");
        heardLive = false;
        fallback = "none";
        listenId = null;
        setMode("playlist", "The interview has ended. Back to the normal schedule.");
        if (playing) playPlaylist();
      } else if (mode === "live" || (playing && audio.paused && mode === "playlist")) {
        listenId = null;
        setMode("playlist", slotOpen ? "The Live Interview slot is open. Waiting for the host and guest. The normal playlist continues until they begin." : "Normal playlist. The Live Interview slot is closed.");
        if (playing && audio.paused) playPlaylist();
      } else if (!slotOpen) {
        if (mode !== "playlist") setMode("playlist", "Normal playlist.");
        else hideLiveCard();
      }
    } catch (e) {
      detail.textContent = "Reconnecting to Koralife Radio.";
      if (!navigator.onLine) {
        listenerDropped = true;
        fetching = false;
        return;
      }
      if (heardLive && slotOpen) {
        if (!stallSince) stallSince = Date.now();
        if (Date.now() - stallSince > 3 * 60 * 1000) await enterSignoff();
        else await enterTrouble();
      } else if (playing && mode === "playlist" && audio.paused) {
        playPlaylist();
      }
    }
    fetching = false;
  }

  
  window.addEventListener("online", async () => {
    if (!listenerDropped) return;
    listenerDropped = false;
    if (studioId) { pullLive(); return; }
    try {
      const status = await (await fetch(api("/api/live/status"), { cache: "no-store" })).json();
      if (status.live && status.broadcastId && slotOpen) {
        listenId = status.broadcastId;
        listenSeq = Math.max(0, status.latestSeq);
        nextTime = 0;
        fallback = "none";
        setMode("live", "Reconnected to the live interview.");
      } else {
        heardLive = false;
        listenId = null;
        setMode("playlist", "Normal playlist.");
        if (playing) playPlaylist();
      }
    } catch (e) {
      detail.textContent = "Reconnecting to Koralife Radio.";
    }
  });

  playBtn.addEventListener("click", async () => {
    playing = true;
    inserts.unlock();
    await ensureCtx();
    if (mode !== "live" && mode !== "sponsor" && mode !== "jingle") {
      setMode("playlist", slotOpen ? "The Live Interview slot is open. The normal playlist plays until the interview begins." : "Normal playlist.");
      playPlaylist();
    }
    pullLive();
  });

  slotBtn.addEventListener("click", () => {
    slotOpen = !slotOpen;
    slotBtn.textContent = slotOpen ? "Close the Live Interview slot" : "Open the Live Interview slot now";
    if (!slotOpen && studioId) {
      studioGeneration++;
      inserts.stop();
      for (const src of liveSources) { try { src.stop(); } catch (e) {} }
      liveSources = [];
      studioId = null;
      studioBreak = "none";
      heardLive = false;
      listenId = null;
      nextTime = 0;
      setMode("playlist", "Normal playlist. The Live Interview slot is closed.");
      if (playing) playPlaylist();
    } else if (!slotOpen && mode === "live") {
      setMode("playlist", "Normal playlist. The Live Interview slot is closed.");
      if (playing) playPlaylist();
    }
    pullLive();
  });

  stopBtn.addEventListener("click", () => {
    playing = false;
    audio.pause();
    inserts.stop();
    if (studioId) {
      for (const src of liveSources) { try { src.stop(); } catch (e) {} }
      liveSources = [];
      nextTime = 0;
    }
    detail.textContent = "Radio stopped.";
  });

  poll = setInterval(pullLive, 800);
})();
