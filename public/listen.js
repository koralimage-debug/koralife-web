(() => {
  const playBtn = document.getElementById("playBtn");
  const slotBtn = document.getElementById("slotBtn");
  const stopBtn = document.getElementById("stopBtn");
  const modeLabel = document.getElementById("modeLabel");
  const modeDot = document.getElementById("modeDot");
  const detail = document.getElementById("detail");
  const clock = document.getElementById("clock");

  const playlist = ["jingle-one.mp3", "jingle-two.mp3", "jingle-three.mp3"];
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

  function nyClock() {
    return new Intl.DateTimeFormat("en-US", {
      timeZone: "America/New_York",
      weekday: "short", hour: "numeric", minute: "2-digit"
    }).format(new Date()) + " ET";
  }
  function updateClock() { clock.textContent = nyClock(); }
  setInterval(updateClock, 15000);
  updateClock();

  function setMode(next, text) {
    mode = next;
    modeLabel.textContent = next === "live" ? "Live Interview" : "Normal playlist";
    modeDot.classList.toggle("on", next === "live");
    detail.textContent = text;
  }

  function playPlaylist() {
    if (!playing) return;
    if (mode !== "playlist") {
      audio.pause();
    }
    audio.src = playlist[playlistIndex % playlist.length];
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

  async function pullLive() {
    if (!playing || fetching) return;
    fetching = true;
    try {
      const statusRes = await fetch((window.KORALIFE_API || "") + "/api/live/status", { cache: "no-store" });
      const status = await statusRes.json();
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
        await ensureCtx();
        for (let i = 0; i < 3; i++) {
          const r = await fetch((window.KORALIFE_API || "") + "/api/live/chunk?id=" + encodeURIComponent(listenId) + "&seq=" + listenSeq, { cache: "no-store" });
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
      } else if (mode === "live" || (playing && audio.paused && mode === "playlist")) {
        listenId = null;
        setMode("playlist", slotOpen ? "The Live Interview slot is open. Waiting for the host and guest. The normal playlist continues until they begin." : "Normal playlist. The Live Interview slot is closed.");
        if (audio.paused) playPlaylist();
      } else if (!slotOpen && mode !== "playlist") {
        setMode("playlist", "Normal playlist.");
      }
    } catch (e) {
      detail.textContent = "The radio could not check the live interview just now.";
    }
    fetching = false;
  }

  playBtn.addEventListener("click", async () => {
    playing = true;
    await ensureCtx();
    setMode("playlist", slotOpen ? "The Live Interview slot is open. The normal playlist plays until the interview begins." : "Normal playlist.");
    playPlaylist();
    if (poll) clearInterval(poll);
    poll = setInterval(pullLive, 700);
    pullLive();
  });

  slotBtn.addEventListener("click", () => {
    slotOpen = !slotOpen;
    slotBtn.textContent = slotOpen ? "Close the Live Interview slot" : "Open the Live Interview slot now";
    if (!playing) return;
    if (!slotOpen && mode === "live") {
      setMode("playlist", "Normal playlist. The Live Interview slot is closed.");
      playPlaylist();
    }
    pullLive();
  });

  stopBtn.addEventListener("click", () => {
    playing = false;
    audio.pause();
    if (poll) clearInterval(poll);
    poll = null;
    detail.textContent = "Radio stopped.";
  });
})();
