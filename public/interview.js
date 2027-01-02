(() => {
  const startBtn = document.getElementById("startBtn");
  const endBtn = document.getElementById("endBtn");
  const statusEl = document.getElementById("status");
  const setup = document.getElementById("setup");
  const livePanel = document.getElementById("livePanel");
  const timerEl = document.getElementById("timer");
  const caption = document.getElementById("caption");
  const liveDot = document.getElementById("liveDot");
  const liveLabel = document.getElementById("liveLabel");

  let conversation = null;
  let sdkPromise = null;
  let startedAt = 0;
  let tick = null;
  let broadcast = null;
  let mixer = null;
  let micStream = null;

  function setStatus(text) { statusEl.textContent = text; }

  const inviteToken = new URLSearchParams(location.search).get("invite") || "";
  let conversationId = "";
  let hostName = "Micah Hart";
  let invitedName = "";
  let closingCue = null;
  let studio = null;
  let uploadQueue = Promise.resolve();

  async function checkInvite() {
    const gate = document.getElementById("inviteGate");
    const area = document.getElementById("guestArea");
    if (!inviteToken) return;
    try {
      const r = await fetch((window.KORALIFE_API || "") + "/api/interview/invite?invite=" + encodeURIComponent(inviteToken), { cache: "no-store" });
      const data = await r.json();
      if (!r.ok || !data.ok) {
        const dl = await fetch((window.KORALIFE_API || "") + "/api/interview/recording-status?invite=" + encodeURIComponent(inviteToken), { cache: "no-store" });
        const info = await dl.json().catch(() => ({}));
        if (dl.ok && info.ready) {
          if (info.hostName) document.getElementById("hostIntro").textContent = "Thank you for joining " + info.hostName + " on Koralife Radio.";
          gate.hidden = true;
          area.hidden = false;
          document.getElementById("setup").hidden = true;
          document.getElementById("livePanel").hidden = false;
          const link = document.getElementById("downloadLink");
          link.hidden = false;
          link.href = (window.KORALIFE_API || "") + "/api/interview/recording?invite=" + encodeURIComponent(inviteToken);
          document.getElementById("liveLabel").textContent = "Your interview is ready";
          document.getElementById("endBtn").hidden = true;
          return;
        }
        return;
      }
      gate.hidden = true;
      area.hidden = false;
      invitedName = data.guestName || "";
      hostName = data.host === "grace" || data.host === "grace_studio" ? "Grace" : "Micah Hart";
      document.getElementById("hostIntro").textContent = "You are the guest. " + hostName + ", your Koralife Radio host, will welcome you and guide a conversation about your story, for listeners who need encouragement.";
      if (data.host === "grace_studio") {
        document.getElementById("hostIntro").textContent = "You are the featured guest. Grace will introduce you to Koralife Radio listeners and interview you about your background, your work and your plans.";
        if (data.topic) {
          document.getElementById("guestTopic").readOnly = true;
        }
        document.querySelector('label[for="guestTopic"]').firstChild.textContent = "Interview topic ";
      }
      liveLabel.textContent = "On air with " + hostName;
      document.getElementById("conversationLength").hidden = !(data.host === "grace" || data.host === "grace_studio");
      if (data.guestName) document.getElementById("guestName").value = data.guestName;
      if (data.topic) document.getElementById("guestTopic").value = data.topic;
    } catch (e) {}
  }
  checkInvite();


  function loadSdk() {
    if (window.KoralifeVoiceClient && window.KoralifeVoiceClient.Conversation) return Promise.resolve(window.KoralifeVoiceClient);
    if (!sdkPromise) sdkPromise = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = "koralife-voice-client.js";
      s.async = true;
      s.onload = () => window.KoralifeVoiceClient && window.KoralifeVoiceClient.Conversation ? resolve(window.KoralifeVoiceClient) : reject(new Error("sdk"));
      s.onerror = () => { sdkPromise = null; reject(new Error("sdk")); };
      document.head.appendChild(s);
    });
    return sdkPromise;
  }

  function fmt(sec) {
    sec = Math.max(0, Math.floor(sec));
    return Math.floor(sec / 60) + ":" + String(sec % 60).padStart(2, "0");
  }

  function encodeWav(floatSamples, sampleRate) {
    const n = floatSamples.length;
    const buffer = new ArrayBuffer(44 + n * 2);
    const view = new DataView(buffer);
    const write = (offset, str) => { for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i)); };
    write(0, "RIFF");
    view.setUint32(4, 36 + n * 2, true);
    write(8, "WAVE");
    write(12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    write(36, "data");
    view.setUint32(40, n * 2, true);
    let o = 44;
    for (let i = 0; i < n; i++, o += 2) {
      const s = Math.max(-1, Math.min(1, floatSamples[i]));
      view.setInt16(o, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    }
    return buffer;
  }

  function attachRemoteStream(stream) {
    if (!mixer || !stream) return;
    try { mixer.ctx.createMediaStreamSource(stream).connect(mixer.mix); } catch (e) {}
  }

  function installPlaybackTap(onContext) {
    const desc = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, "srcObject");
    if (desc && desc.set && !HTMLMediaElement.prototype.__koralifeTap) {
      Object.defineProperty(HTMLMediaElement.prototype, "srcObject", {
        configurable: true,
        enumerable: desc.enumerable,
        get() { return desc.get.call(this); },
        set(value) {
          desc.set.call(this, value);
          if (value instanceof MediaStream && value.getAudioTracks().length) attachRemoteStream(value);
        }
      });
      HTMLMediaElement.prototype.__koralifeTap = true;
    }
    const OrigPC = window.RTCPeerConnection;
    if (OrigPC && !OrigPC.__koralifeTap) {
      const Wrapped = function (...args) {
        const pc = new OrigPC(...args);
        pc.addEventListener("track", (event) => {
          if (event.track && event.track.kind === "audio") {
            try { onContext(new MediaStream([event.track])); } catch (e) {}
          }
        });
        return pc;
      };
      Wrapped.prototype = OrigPC.prototype;
      Wrapped.__koralifeTap = true;
      window.RTCPeerConnection = Wrapped;
    }
    const connect = AudioNode.prototype.connect;
    if (!connect.__koralifeTap) {
      AudioNode.prototype.connect = function (target, ...rest) {
        const result = connect.call(this, target, ...rest);
        try {
          if (target && mixer && target === this.context.destination && this.context === mixer.ctx) {
            connect.call(this, mixer.mix);
          }
        } catch (e) {}
        return result;
      };
      AudioNode.prototype.connect.__koralifeTap = true;
    }
  }

  async function startMixer(shareLive) {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === "suspended") await ctx.resume();
    const mix = ctx.createGain();
    mix.gain.value = 1;
    mixer = { ctx, mix, chunks: [], timer: null, processor: null };
    micStream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
    const micSource = ctx.createMediaStreamSource(micStream);
    const micGain = ctx.createGain();
    micGain.gain.value = 0.85;
    micSource.connect(micGain);
    micGain.connect(mix);

    installPlaybackTap((stream) => {
      try { ctx.createMediaStreamSource(stream).connect(mix); } catch (e) {}
    });

    if (!shareLive) return;

    const processor = ctx.createScriptProcessor(4096, 1, 1);
    const silent = ctx.createGain();
    silent.gain.value = 0;
    mix.connect(processor);
    processor.connect(silent);
    silent.connect(ctx.destination);
    const pending = [];
    let pendingLen = 0;
    const targetRate = 16000;
    processor.onaudioprocess = (event) => {
      const input = event.inputBuffer.getChannelData(0);
      pending.push(mixer && mixer.held ? new Float32Array(input.length) : new Float32Array(input));
      pendingLen += input.length;
      const need = Math.floor(ctx.sampleRate * 1.0);
      if (pendingLen >= need) flush();
    };
    function flush() {
      if (!pendingLen) return;
      const merged = new Float32Array(pendingLen);
      let off = 0;
      for (const part of pending) { merged.set(part, off); off += part.length; }
      pending.length = 0;
      pendingLen = 0;
      const ratio = ctx.sampleRate / targetRate;
      const outLen = Math.floor(merged.length / ratio);
      const out = new Float32Array(outLen);
      for (let i = 0; i < outLen; i++) out[i] = merged[Math.floor(i * ratio)] || 0;
      if (outLen) sendChunk(encodeWav(out, targetRate));
    }
    mixer.flush = flush;
    mixer.processor = processor;
  }

  function sendChunk(buffer) {
    if (!broadcast) return Promise.resolve();
    if (broadcast.studio) {
      const target = broadcast;
      const task = uploadQueue.then(() => uploadChunk(buffer, target));
      uploadQueue = task.catch(() => {});
      return task;
    }
    return uploadChunk(buffer, broadcast);
  }

  async function uploadChunk(buffer, target) {
    if (!target) return;
    try {
      await fetch((window.KORALIFE_API || "") + "/api/live/chunk?id=" + encodeURIComponent(target.id), {
        method: "POST",
        headers: { "content-type": "audio/wav", "x-broadcast-key": target.key },
        body: buffer
      });
    } catch (e) {}
  }

  async function stopBroadcast() {
    if (broadcast && broadcast.studio) {
      const target = broadcast;
      if (mixer && mixer.processor) {
        mixer.processor.onaudioprocess = null;
        if (mixer.flush) mixer.flush();
      }
      const ended = (async () => {
        try { await uploadQueue; } catch (e) {}
        try {
          await fetch((window.KORALIFE_API || "") + "/api/live/end?id=" + encodeURIComponent(target.id), {
            method: "POST", headers: { "x-broadcast-key": target.key }
          });
        } catch (e) {}
      })();
      broadcast = null;
      await Promise.race([ended, new Promise(resolve => setTimeout(resolve, 3000))]);
    }
    if (broadcast) {
      try {
        await fetch((window.KORALIFE_API || "") + "/api/live/end?id=" + encodeURIComponent(broadcast.id), {
          method: "POST",
          headers: { "x-broadcast-key": broadcast.key }
        });
      } catch (e) {}
      broadcast = null;
    }
    if (mixer && mixer.processor) {
      try { mixer.processor.disconnect(); } catch (e) {}
    }
    if (micStream) micStream.getTracks().forEach((t) => t.stop());
    if (mixer && mixer.ctx) { try { await mixer.ctx.close(); } catch (e) {} }
    mixer = null;
  }


  let preparedPhoto = null;

  function loadImage(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("image")); };
      img.src = url;
    });
  }

  async function preparePhoto(file) {
    const img = await loadImage(file);
    const max = 640;
    const scale = Math.min(1, max / Math.max(img.naturalWidth || img.width, img.naturalHeight || img.height));
    const w = Math.max(1, Math.round((img.naturalWidth || img.width) * scale));
    const h = Math.max(1, Math.round((img.naturalHeight || img.height) * scale));
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0, w, h);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.86));
    if (!blob) throw new Error("photo");
    return blob;
  }

  const photoInput = document.getElementById("guestPhoto");
  const photoPreview = document.getElementById("photoPreview");
  photoInput.addEventListener("change", async () => {
    preparedPhoto = null;
    photoPreview.hidden = true;
    const file = photoInput.files && photoInput.files[0];
    if (!file) return;
    try {
      preparedPhoto = await preparePhoto(file);
      photoPreview.src = URL.createObjectURL(preparedPhoto);
      photoPreview.hidden = false;
      setStatus("");
    } catch (e) {
      photoInput.value = "";
      setStatus("That photo could not be used. Please choose a JPEG, PNG or WebP picture.");
    }
  });

  async function startInterview() {
    const micConsent = document.getElementById("micConsent").checked;
    const recordConsent = document.getElementById("recordConsent").checked;
    const shareLive = document.getElementById("liveShare").checked;
    const broadcastConsent = document.getElementById("broadcastConsent").checked;
    if (!micConsent) { setStatus("Please agree to use your microphone before starting."); return; }
    if (!recordConsent) { setStatus("Please agree to the recording before starting."); return; }
    if ((shareLive || preparedPhoto) && !broadcastConsent) {
      setStatus("Please agree that your photo and voice may be broadcast on Koralife Radio.");
      return;
    }
    startBtn.disabled = true;
    setStatus("Connecting you with " + hostName + "…");
    const guestName = document.getElementById("guestName").value.trim() || (hostName === "Grace" ? invitedName : "");
    const guestTopic = document.getElementById("guestTopic").value.trim();
    try {
      await startMixer(shareLive);
    } catch (e) {
      startBtn.disabled = false;
      setStatus("The microphone could not be opened. Please allow microphone access and try again.");
      return;
    }
    let sdk;
    try { sdk = await loadSdk(); }
    catch (e) {
      startBtn.disabled = false;
      setStatus("The interview could not be loaded. Please try again.");
      await stopBroadcast();
      return;
    }
    let photoId = null;
    if (preparedPhoto && broadcastConsent) {
      try {
        const up = await fetch((window.KORALIFE_API || "") + "/api/interview/photo", {
          method: "POST",
          headers: { "content-type": "image/jpeg", "x-invite-token": inviteToken },
          body: preparedPhoto
        });
        const photo = await up.json();
        if (up.ok && photo.photoId) photoId = photo.photoId;
      } catch (e) {}
    }
    let grant;
    try {
      const r = await fetch((window.KORALIFE_API || "") + "/api/interview/start", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ guestName, guestTopic, shareLive, photoId, broadcastConsent, invite: inviteToken })
      });
      grant = await r.json();
      if (!r.ok || !grant.signedUrl) throw new Error("grant");
    } catch (e) {
      startBtn.disabled = false;
      setStatus("The interview could not start just now. Please try again in a moment.");
      await stopBroadcast();
      return;
    }
    if (grant.broadcastId && grant.broadcastKey) {
      broadcast = { id: grant.broadcastId, key: grant.broadcastKey, studio: Boolean(grant.studio) };
    }
    if (grant.host === "grace_studio" && grant.studio) {
      studio = window.KoralifeInterviewInserts.createStudio({
        plan: grant.studio,
        shared: Boolean(broadcast),
        guestName: grant.guestName || guestName || "your guest",
        topic: grant.dynamicVariables?.guest_topic_spoken || grant.guestTopic || "their life and work",
        conversation: () => conversation,
        onHold: (on) => {
          if (mixer) mixer.held = on;
          liveLabel.textContent = on ? "Sponsor break — please wait a moment" : (shareLive ? "On air with " + hostName + ", shared live" : "On air with " + hostName);
        }
      });
    }
    try {
      conversation = await sdk.Conversation.startSession({
        signedUrl: grant.signedUrl,
        ...(studio ? {
          clientTools: { start_sponsor_break: studio.tool },
          onModeChange: ({ mode }) => { if (studio) studio.mode(mode); }
        } : {}),
        dynamicVariables: grant.dynamicVariables || {
          guest_name: guestName,
          guest_topic: guestTopic
        },
        onConnect: () => {
          if (studio) studio.start();
          if (hostName === "Grace" && !closingCue) {
            closingCue = setTimeout(() => {
              if (studio) studio.closing();
              try {
                if (conversation && conversation.sendContextualUpdate) conversation.sendContextualUpdate("It is time to bring this short interview to a close. On your next turn, react briefly to the guest and give your full grateful closing.");
              } catch (e) {}
            }, studio ? grant.studio.closingSeconds * 1000 : 220000);
          }
          try { conversationId = conversation && conversation.getId ? conversation.getId() : ""; } catch (e) {}
          setup.hidden = true;
          livePanel.hidden = false;
          startedAt = Date.now();
          liveDot.classList.add("on");
          liveLabel.textContent = shareLive ? "On air with " + hostName + ", shared live" : "On air with " + hostName;
          tick = setInterval(() => { timerEl.textContent = fmt((Date.now() - startedAt) / 1000); }, 500);
        },
        onMessage: (msg) => {
          if (studio) studio.message(msg);
          if (msg && msg.message) caption.textContent = String(msg.message).replace(/\[[^\]]+\]/g, "").replace(/\s+/g, " ").trim();
        },
        onDisconnect: () => { finishUi("The interview has ended. Thank you for joining Koralife Radio."); },
        onError: () => { setStatus("The connection had a problem. You can end and try again."); }
      });
    } catch (e) {
      startBtn.disabled = false;
      setStatus("The interview could not connect. Please try again.");
      if (studio) { studio.cancel(); studio = null; }
      await stopBroadcast();
    }
  }

  async function finishUi(message) {
    if (studio) { studio.cancel(); studio = null; }
    if (closingCue) clearTimeout(closingCue);
    closingCue = null;
    if (tick) clearInterval(tick);
    tick = null;
    liveDot.classList.remove("on");
    await stopBroadcast();

    const id = conversationId || (conversation && conversation.getId ? conversation.getId() : "");
    if (inviteToken && id) {
      try {
        await fetch((window.KORALIFE_API || "") + "/api/interview/complete", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ invite: inviteToken, conversationId: id })
        });
      } catch (e) {}
      pollDownload();
    }
    conversation = null;
    livePanel.hidden = true;
    setup.hidden = false;
    startBtn.disabled = false;
    setStatus(message);
  }


  async function pollDownload() {
    const link = document.getElementById("downloadLink");
    if (!link || !inviteToken) return;
    for (let i = 0; i < 20; i++) {
      try {
        const r = await fetch((window.KORALIFE_API || "") + "/api/interview/recording-status?invite=" + encodeURIComponent(inviteToken), { cache: "no-store" });
        const data = await r.json();
        if (r.ok && data.ready) {
          link.hidden = false;
          link.href = (window.KORALIFE_API || "") + "/api/interview/recording?invite=" + encodeURIComponent(inviteToken);
          livePanel.hidden = false;
          setup.hidden = true;
          return;
        }
      } catch (e) {}
      await new Promise((resolve) => setTimeout(resolve, 2000));
    }
  }


  let droppedAt = 0;
  window.addEventListener("offline", () => { droppedAt = Date.now(); });
  window.addEventListener("online", () => {
    if (!conversation || !droppedAt) return;
    droppedAt = 0;
    try {
      if (conversation.sendContextualUpdate && !(studio && studio.active())) {
        conversation.sendContextualUpdate("The connection dropped for a moment and has just returned. Acknowledge the reconnection naturally and warmly, then continue the interview.");
      }
    } catch (e) {}
  });

  startBtn.addEventListener("click", () => {
    if (hostName === "Grace") window.KoralifeInterviewInserts.unlockGuest();
    startInterview();
  });
  endBtn.addEventListener("click", async () => {
    if (studio) studio.cancel();
    if (conversation) {
      try { if (conversation.getId) conversationId = conversation.getId() || conversationId; } catch (e) {}
      try { await conversation.endSession(); } catch (e) {}
    }
    await finishUi("The interview has ended. Thank you for joining Koralife Radio.");
  });
})();
