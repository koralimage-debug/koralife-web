(() => {
  // One audio element, unlocked by the listener's or guest's own button press.
  function silentWav() {
    const n = 160, b = new Uint8Array(44 + n), v = new DataView(b.buffer);
    const str = (o, s) => { for (let i = 0; i < s.length; i++) b[o + i] = s.charCodeAt(i); };
    str(0, "RIFF"); v.setUint32(4, 36 + n, true); str(8, "WAVE"); str(12, "fmt ");
    v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, 8000, true); v.setUint32(28, 8000, true);
    v.setUint16(32, 1, true); v.setUint16(34, 8, true);
    str(36, "data"); v.setUint32(40, n, true); b.fill(128, 44);
    return "data:audio/wav;base64," + btoa(String.fromCharCode(...b));
  }

  function createPlayer() {
    const el = new Audio();
    el.preload = "auto";
    let generation = 0;
    let cancel = null;
    let active = false;
    function stop() {
      generation++;
      if (cancel) { const c = cancel; cancel = null; c(); }
      el.pause();
      active = false;
    }
    function unlock() {
      if (active) return;
      try {
        el.src = silentWav();
        const p = el.play();
        if (p && p.catch) p.catch(() => {});
      } catch (e) {}
    }
    function play(item, offset = 0) {
      stop();
      if (!item || !item.url) return Promise.resolve(false);
      const g = generation;
      return new Promise((resolve) => {
        let timer = null;
        let finished = false;
        const remaining = Math.max(0, Number(item.duration || 30) - offset);
        active = true;
        function finish(ok) {
          if (finished) return;
          finished = true;
          clearTimeout(timer);
          if (g === generation) {
            el.onended = null;
            el.onerror = null;
            el.onloadedmetadata = null;
            active = false;
            cancel = null;
          }
          resolve(ok);
        }
        cancel = () => finish(false);
        timer = setTimeout(() => { if (g === generation) el.pause(); finish(false); }, (remaining + 8) * 1000);
        el.onended = () => finish(true);
        el.onerror = () => finish(false);
        el.onloadedmetadata = () => {
          if (offset > 0) { try { el.currentTime = offset; } catch (e) {} }
        };
        el.src = item.url;
        try {
          const p = el.play();
          if (p && p.catch) p.catch(() => finish(false));
        } catch (e) { finish(false); }
      });
    }

    return { play, stop, unlock, element: el };
  }

  let guestPlayer = null;
  function sharedGuestPlayer() {
    if (!guestPlayer) guestPlayer = createPlayer();
    return guestPlayer;
  }

  const BREAK_LINE = "Stay with us — we'll be right back after this word from our sponsors on Koralife Radio Atlanta.";

  function createStudio(options) {
    const plan = options.plan;
    const player = sharedGuestPlayer();
    let cancelled = false;
    let began = 0;
    let timer = null;
    let phase = "waiting";
    let speaking = false;
    let cueAt = 0;
    let prompted = false;
    let toolAttached = false;
    let breakPromise = null;
    let announcedAt = 0;
    const waiters = new Set();

    function wait(ms) {
      if (cancelled) return Promise.resolve();
      return new Promise(resolve => {
        const w = () => { clearTimeout(t); waiters.delete(w); resolve(); };
        const t = setTimeout(w, Math.max(0, ms));
        waiters.add(w);
      });
    }
    async function waitForSpeech(max = 8000) {
      const until = Date.now() + max;
      while (!cancelled && speaking && Date.now() < until) await wait(100);
    }
    function safe(fn) { try { fn(); } catch (e) {} }

    async function request(action) {
      const r = await fetch((window.KORALIFE_API || "") + "/api/live/break?id=" + encodeURIComponent(plan.controlId) + "&action=" + action, {
        method: "POST", headers: { "x-broadcast-key": plan.controlKey }
      });
      if (!r.ok) throw new Error("break");
      return (await r.json()).sponsorBreak;
    }

    function resumeText(played) {
      return (played ? "The sponsor break has finished. The interview is back on air. " : "The sponsor break is over. The interview is back on air. ") +
        'Speak now. Start with "Welcome back to Koralife Radio Atlanta…" and in one sentence remind listeners who ' + options.guestName +
        ' is and that you are discussing ' + options.topic + '. Then continue the interview with one question to the guest. Do not take another sponsor break.';
    }

    function hold(on) {
      const c = options.conversation();
      if (c) {
        safe(() => c.setMicMuted && c.setMicMuted(on));
        safe(() => c.setVolume && c.setVolume({ volume: on ? 0 : 1 }));
      }
      safe(() => options.onHold(on));
    }

    function runBreak() {
      if (breakPromise) return breakPromise;
      phase = "breaking";
      breakPromise = (async () => {
        await waitForSpeech();
        if (cancelled) return "The interview has ended.";
        hold(true);
        let played = false;
        let started = false;
        try {
          const b = await request("begin");
          if (cancelled) return "The interview has ended.";
          if (b && b.active && b.ad) {
            started = true;
            const localStart = Date.now();
            const offset = b.elapsedMs > 3000 ? b.elapsedMs / 1000 : 0;
            player.play(b.ad, offset);
            // A shared clock keeps the host off air even if local playback is blocked,
            // and gives listeners time to finish the same advert.
            const total = Math.max(0, b.ad.duration * 1000 - (b.elapsedMs || 0)) + (options.shared ? 4000 : 300);
            await wait(total - (Date.now() - localStart));
            played = true;
          }
        } catch (e) {
          // If the control request fails, return to the interview rather than leaving Grace silent.
        } finally {
          player.stop();
          if (started && !cancelled) {
            try { await request("end"); }
            catch (e) { try { await request("end"); } catch (_) {} }
          }
          if (!cancelled) hold(false);
          phase = "done";
        }
        if (cancelled) return "The interview has ended.";
        return resumeText(played);
      })();
      return breakPromise;
    }

    function startFallback() {
      if (cancelled || breakPromise) return;
      runBreak().then((result) => {
        if (cancelled || toolAttached) return;
        const c = options.conversation();
        if (c && c.sendUserMessage) safe(() => c.sendUserMessage("Producer cue: " + result));
      });
    }

    function tool() {
      if (cancelled) return Promise.resolve("The interview has ended. Do not continue.");
      if (!plan.sponsorBreak) return Promise.resolve("This interview is too short for a sponsor break. Do not take a break. Continue the interview.");
      if (!began || Date.now() - began < (plan.midpointSeconds - 30) * 1000) {
        return Promise.resolve("It is not time for the sponsor break yet. Continue the interview until the producer sends the midpoint cue.");
      }
      if (phase === "done") return Promise.resolve("The only sponsor break is already finished. Continue the interview without another break.");
      if (phase === "closing") return Promise.resolve("It is time to close this interview. Do not take a sponsor break. Give your full closing.");
      toolAttached = true;
      return runBreak();
    }

    function tick() {
      if (cancelled || !began || !plan.sponsorBreak) return;
      if (phase !== "waiting" && phase !== "cued") return;
      const now = Date.now();
      const elapsed = now - began;
      if (elapsed >= plan.closingSeconds * 1000) {
        if (!breakPromise) phase = "closing";
        return;
      }
      const c = options.conversation();
      if (!c) return;
      if (phase === "waiting" && elapsed >= plan.midpointSeconds * 1000) {
        phase = "cued";
        cueAt = now;
        safe(() => c.sendContextualUpdate('Producer cue: This long interview has reached its midpoint. After the guest finishes speaking, take the one sponsor break. Say: "' + BREAK_LINE + '" Then call start_sponsor_break and remain silent until it returns.'));
      }
      if (phase === "cued") {
        if (announcedAt && now - announcedAt >= 2000 && !speaking) {
          startFallback();
          return;
        }
        if (!prompted && now - cueAt >= 15000 && !speaking) {
          prompted = true;
          safe(() => c.sendUserMessage('Producer cue: It is time for the midpoint sponsor break. Say: "' + BREAK_LINE + '" Then call start_sponsor_break and remain silent until the break is over.'));
        }
        if (now - cueAt >= 45000 && !speaking) startFallback();
        else if (now - cueAt >= 60000) startFallback();
      }
    }

    return {
      unlock: player.unlock,
      tool,
      start() {
        if (began || cancelled) return;
        began = Date.now();
        timer = setInterval(tick, 500);
      },
      mode(m) { speaking = m === "speaking"; },
      message(msg) {
        if (!msg || cancelled || phase !== "cued") return;
        if (msg.role !== "agent" && msg.source !== "ai") return;
        const text = String(msg.message || "").toLowerCase();
        if (text.includes("word from our sponsors") || text.includes("after this word from our sponsor")) {
          if (!announcedAt) announcedAt = Date.now();
        }
      },
      active() { return phase === "breaking"; },
      closing() { if (phase === "waiting" || phase === "cued") phase = "closing"; },
      cancel() {
        if (cancelled) return;
        cancelled = true;
        clearInterval(timer);
        player.stop();
        for (const w of [...waiters]) w();
      }
    };
  }

  window.KoralifeInterviewInserts = { createPlayer, createStudio, BREAK_LINE, unlockGuest: () => sharedGuestPlayer().unlock() };
})();
