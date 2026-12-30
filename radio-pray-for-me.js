/* Koralife Radio Atlanta - Pray for Me morning call-in (preview). */
(function () {
  "use strict";
  var API = (function () {
    var h = location.hostname;
    if (/onrender\.com$/.test(h) || h === "localhost" || h === "127.0.0.1") return "";
    return window.KORALIFE_PRAY_API || "";
  })();
  var OPEN_TEXT = "Call in: Pray for Me";
  var CLOSED_TEXT = "Pray for Me call-in is live every morning 7–9 AM ET";
  var state = { open: false, checked: 0 };
  var onAir = { items: [], fetchedAt: 0, lastId: "" };

  function stationHour() {
    try {
      var now = window.KoralifeRadioNow ? window.KoralifeRadioNow() : Date.now();
      var h = Number(new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", hour: "2-digit", hourCycle: "h23" }).format(new Date(now)));
      return h % 24;
    } catch (e) { return new Date().getHours(); }
  }
  function inDaypart() { var h = stationHour(); return h >= 7 && h < 9; }

  function refreshStatus() {
    return fetch(API + "/api/pray-for-me/status", { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (d) {
      state.open = Boolean(d.open); state.checked = Date.now(); paintButton();
    }).catch(function () {});
  }

  // ---------- on-air prayers between songs (preview schedule) ----------
  function loadOnAir() {
    return fetch(API + "/api/pray-for-me/on-air" + (previewMorning() ? "?previewMorning=1" : ""), { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (d) {
      onAir.items = Array.isArray(d.items) ? d.items : []; onAir.fetchedAt = Date.now();
    }).catch(function () {});
  }
  window.KoralifePrayForMe = {
    inDaypart: inDaypart,
    nextBetweenSongs: function (finished) {
      if (!inDaypart()) return null;
      if (!finished || finished.prayForMe) return null;
      if (finished.kind !== "song") return null;
      if (Date.now() - onAir.fetchedAt > 60000) loadOnAir();
      if (!onAir.items.length) return null;
      var idx = 0;
      if (onAir.lastId) {
        var at = onAir.items.findIndex(function (i) { return i.id === onAir.lastId; });
        idx = at >= 0 ? (at + 1) % onAir.items.length : 0;
      }
      var item = onAir.items[idx];
      onAir.lastId = item.id;
      try { fetch(API + "/api/pray-for-me/aired", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ id: item.id }) }).catch(function () {}); } catch (e) {}
      return {
        id: "pray-for-me-" + item.id, file: API + item.audio + (previewMorning() ? "?previewMorning=1" : ""), title: "Pray for Me · Prayer for " + item.firstName,
        artist: "Koralife Radio Atlanta", kind: "prayer", voice: "Koralife Radio Atlanta", faith: "christian",
        duration: 0, segueAt: 0, serverItem: true, prayForMe: true, category: "Pray for Me · Morning Call-In"
      };
    }
  };

  // ---------- call-in panel ----------
  var panel, btn;
  function el(tag, attrs, html) {
    var e = document.createElement(tag);
    for (var k in (attrs || {})) e.setAttribute(k, attrs[k]);
    if (html != null) e.innerHTML = html;
    return e;
  }
  function previewMorning() { return Boolean(document.getElementById("radio-preview-clock")) && inDaypart(); }
  function lineOpen() { return state.open || previewMorning(); }
  function paintButton() {
    if (!btn) return;
    btn.textContent = lineOpen() ? OPEN_TEXT : CLOSED_TEXT;
    btn.classList.toggle("pfm-closed", !lineOpen());
  }

  function buildPanel() {
    panel = el("div", { id: "pfm-panel", role: "dialog", "aria-modal": "true", "aria-labelledby": "pfm-title", hidden: "" });
    panel.innerHTML =
      '<div class="pfm-sheet">' +
        '<div class="pfm-head"><div><p class="pfm-eyebrow">Koralife Radio Atlanta</p><h2 id="pfm-title">Pray for Me</h2></div>' +
        '<div class="pfm-head-actions"><button type="button" class="pfm-close" id="pfm-keyboard-done" hidden>Done</button><button type="button" class="pfm-close" id="pfm-close" aria-label="Close Pray for Me">Close</button></div></div>' +
        '<div class="pfm-body">' +
          '<section id="pfm-call" hidden>' +
            '<p>Call in and share what is on your heart. Our prayer host will pray for you.</p>' +
            '<label for="pfm-name">Your first name</label>' +
            '<input id="pfm-name" type="text" maxlength="20" autocomplete="given-name" enterkeyhint="done">' +
            '<label class="pfm-check"><input id="pfm-consent" type="checkbox"> <span>Your first name and prayer may be heard on air.</span></label>' +
            '<button type="button" class="pfm-primary" id="pfm-start">Start my call</button>' +
          '</section>' +
          '<section id="pfm-live" hidden>' +
            '<p class="pfm-pill"><span class="pfm-dot"></span><span id="pfm-live-label">Connected with the prayer host</span></p>' +
            '<p class="pfm-caption" id="pfm-caption" aria-live="polite"></p>' +
            '<button type="button" class="pfm-secondary" id="pfm-end">End call</button>' +
          '</section>' +
          '<section id="pfm-request" hidden>' +
            '<p class="pfm-closed-note">Pray for Me call-in is live every morning 7–9 AM ET.</p>' +
            '<p>Leave a prayer request and our prayer host will pray for you on the next morning show.</p>' +
            '<label for="pfm-rname">Your first name</label>' +
            '<input id="pfm-rname" type="text" enterkeyhint="done" maxlength="20" autocomplete="given-name">' +
            '<label for="pfm-rtext">Your prayer request</label>' +
            '<textarea id="pfm-rtext" rows="4" maxlength="600"></textarea>' +
            '<label class="pfm-check"><input id="pfm-rconsent" type="checkbox"> <span>Your first name and prayer may be heard on air.</span></label>' +
            '<button type="button" class="pfm-primary" id="pfm-send">Send my prayer request</button>' +
          '</section>' +
          '<section id="pfm-done" hidden><p id="pfm-done-text"></p><p id="pfm-care" class="pfm-care" hidden>If you are in danger or thinking about hurting yourself, please call or text 988, the Suicide and Crisis Lifeline. If you are facing abuse, call the National Domestic Violence Hotline at 1-800-799-7233.</p></section>' +
          '<p class="pfm-status" id="pfm-status" role="status" aria-live="polite"></p>' +
          '<p class="pfm-note">Please share only your first name. Koralife offers prayer and encouragement, not emergency care. If you are in danger, call 911. For crisis support, call or text 988.</p>' +
        '</div>' +
      '</div>';
    document.body.appendChild(panel);
    panel.querySelector("#pfm-close").addEventListener("click", closePanel);
    panel.addEventListener("click", function (e) { if (e.target === panel) closePanel(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !panel.hidden) closePanel(); });
    panel.querySelector("#pfm-start").addEventListener("click", startCall);
    panel.querySelector("#pfm-end").addEventListener("click", function () { endCall("Thank you for calling Pray for Me. Your prayer has been received."); });
    panel.querySelector("#pfm-send").addEventListener("click", sendRequest);
    var doneBtn = panel.querySelector("#pfm-keyboard-done");
    var body = panel.querySelector(".pfm-body");
    function typingField() {
      var f = document.activeElement;
      return f && panel.contains(f) && f.matches("input[type=text], textarea") ? f : null;
    }
    function typingState() {
      var f = typingField();
      doneBtn.hidden = !f;
      panel.classList.toggle("pfm-typing", Boolean(f));
    }
    function syncViewport() {
      if (!window.visualViewport) return;
      panel.style.height = window.visualViewport.height + "px";
      panel.style.top = window.visualViewport.offsetTop + "px";
    }
    function revealTyping() {
      var f = typingField();
      if (!f || panel.hidden) return;
      var b = body.getBoundingClientRect();
      var fr = f.getBoundingClientRect();
      var section = f.closest("section");
      var action = section && section.querySelector(".pfm-primary");
      var statusEl = panel.querySelector("#pfm-status");
      var end = action ? action.getBoundingClientRect().bottom : fr.bottom;
      if (statusEl && statusEl.textContent) end = Math.max(end, statusEl.getBoundingClientRect().bottom);
      var top = b.top + 8, bottom = b.bottom - 8;
      if (end - fr.top <= bottom - top) {
        // Keep the field, consent and main action together above the keyboard.
        if (end > bottom) body.scrollTop += end - bottom;
        else if (fr.top < top) body.scrollTop -= top - fr.top;
      } else {
        // On a very small screen, keep the active field fully visible.
        body.scrollTop += fr.top - top;
      }
      fr = f.getBoundingClientRect();
      if (fr.top < top) body.scrollTop -= top - fr.top;
    }
    function scheduleReveal() { setTimeout(revealTyping, 350); }
    panel.querySelectorAll("input, textarea").forEach(function (f) {
      f.addEventListener("focus", function () { typingState(); scheduleReveal(); });
      f.addEventListener("blur", function () { setTimeout(typingState, 0); });
      if (f.matches("input[type=text]")) f.addEventListener("keydown", function (e) {
        if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); f.blur(); }
      });
    });
    // Keep focus until the tap completes, so the header does not move under the finger.
    doneBtn.addEventListener("mousedown", function (e) { e.preventDefault(); });
    doneBtn.addEventListener("click", function () {
      var f = typingField();
      if (f) f.blur();
      typingState();
    });
    // Prevent controls from moving between pressing and releasing while typing.
    panel.querySelectorAll(".pfm-check, .pfm-primary").forEach(function (control) {
      control.addEventListener("mousedown", function (e) {
        if (typingField()) e.preventDefault();
      });
    });
    panel.querySelectorAll(".pfm-check input").forEach(function (check) {
      check.addEventListener("click", function () {
        var f = typingField();
        if (f) f.blur();
      });
    });
    if (window.visualViewport) {
      window.visualViewport.addEventListener("resize", function () { syncViewport(); scheduleReveal(); });
      window.visualViewport.addEventListener("scroll", syncViewport);
    }
  }
  function show(id) {
    ["pfm-call", "pfm-live", "pfm-request", "pfm-done"].forEach(function (s) { panel.querySelector("#" + s).hidden = s !== id; });
  }
  function status(t) { panel.querySelector("#pfm-status").textContent = t || ""; }
  async function openPanel() {
    if (!panel) buildPanel();
    await refreshStatus();
    status("");
    show(lineOpen() ? "pfm-call" : "pfm-request");
    if (window.visualViewport) {
      panel.style.height = window.visualViewport.height + "px";
      panel.style.top = window.visualViewport.offsetTop + "px";
    }
    panel.hidden = false;
    document.documentElement.classList.add("pfm-lock");
    panel.querySelector("#pfm-close").focus();
  }
  function closePanel() {
    if (conversation) endCall("");
    panel.hidden = true;
    document.documentElement.classList.remove("pfm-lock");
    if (btn) btn.focus();
  }

  function mount() {
    var card = document.querySelector("#radio-panel .radio-card") || document.querySelector(".radio-card");
    if (!card || document.getElementById("pfm-open")) return Boolean(card);
    var wrap = el("div", { "class": "pfm-entry" });
    wrap.innerHTML = '<p class="pfm-entry-title">Pray for Me · Morning Call-In</p><button type="button" id="pfm-open" class="pfm-open"></button><p class="pfm-entry-note">Every morning, 7–9 AM ET. Call in and let our prayer host pray for you.</p>';
    card.parentNode.insertBefore(wrap, card.nextSibling);
    btn = wrap.querySelector("#pfm-open");
    btn.addEventListener("click", openPanel);
    paintButton();
    refreshStatus();
    loadOnAir();
    setInterval(refreshStatus, 60000);
    setInterval(loadOnAir, 60000);
    return true;
  }
  var tries = 0;
  (function wait() { if (mount() || tries++ > 40) return; setTimeout(wait, 250); })();

  // ---------- live call ----------
  var conversation = null, call = null, sdkPromise = null, micStream = null;
  function loadSdk() {
    if (window.KoralifeVoiceClient && window.KoralifeVoiceClient.Conversation) return Promise.resolve(window.KoralifeVoiceClient);
    if (!sdkPromise) sdkPromise = new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = "koralife-voice-client.js"; s.async = true;
      s.onload = function () { window.KoralifeVoiceClient && window.KoralifeVoiceClient.Conversation ? resolve(window.KoralifeVoiceClient) : reject(new Error("sdk")); };
      s.onerror = function () { sdkPromise = null; reject(new Error("sdk")); };
      document.head.appendChild(s);
    });
    return sdkPromise;
  }
  function pauseRadio() {
    try { if (window.KoralifeRadio && window.KoralifeRadio.state && window.KoralifeRadio.state().playing) { window.KoralifeRadio.pause(); return true; } } catch (e) {}
    return false;
  }
  var radioWasPlaying = false;
  async function startCall() {
    var name = panel.querySelector("#pfm-name").value.trim();
    var consent = panel.querySelector("#pfm-consent").checked;
    if (!name) { status("Please enter your first name."); return; }
    if (!consent) { status("Please agree before starting your call: your first name and prayer may be heard on air."); return; }
    var startBtn = panel.querySelector("#pfm-start");
    startBtn.disabled = true;
    status("Connecting you with the prayer host…");
    try {
      micStream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
    } catch (e) {
      startBtn.disabled = false;
      status("The microphone could not be opened. Please allow microphone access and try again.");
      return;
    }
    var sdk;
    try { sdk = await loadSdk(); } catch (e) { startBtn.disabled = false; status("The call could not be loaded. Please try again."); stopMic(); return; }
    var grant;
    try {
      var r = await fetch(API + "/api/pray-for-me/call/start", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ firstName: name, consent: true, previewMorning: previewMorning() }) });
      grant = await r.json();
      if (r.status === 409) { startBtn.disabled = false; state.open = false; paintButton(); show("pfm-request"); status("Pray for Me call-in is live every morning 7–9 AM ET. You can leave a prayer request for the next show."); stopMic(); return; }
      if (!r.ok || !grant.signedUrl) throw new Error("grant");
    } catch (e) {
      startBtn.disabled = false; status("The call could not start just now. Please try again in a moment."); stopMic(); return;
    }
    call = { id: grant.callId, token: grant.callToken, conversationId: "" };
    radioWasPlaying = pauseRadio();
    try {
      conversation = await sdk.Conversation.startSession({
        signedUrl: grant.signedUrl,
        dynamicVariables: { caller_name: grant.firstName, call_id: grant.callId },
        onConnect: function () {
          try { call.conversationId = conversation && conversation.getId ? conversation.getId() : ""; } catch (e) {}
          show("pfm-live"); status("");
        },
        onMessage: function (m) {
          if (m && m.message) panel.querySelector("#pfm-caption").textContent = String(m.message).replace(/\[[^\]]+\]/g, "").replace(/\s+/g, " ").trim();
        },
        onDisconnect: function () { endCall("Thank you for calling Pray for Me. Your prayer has been received."); },
        onError: function () { status("The connection had a problem. You can end the call and try again."); }
      });
    } catch (e) {
      startBtn.disabled = false; status("The call could not connect. Please try again."); stopMic();
      notifyEnd();
    }
  }
  function stopMic() { if (micStream) { micStream.getTracks().forEach(function (t) { t.stop(); }); micStream = null; } }
  function notifyEnd() {
    if (!call) return;
    var c = call; call = null;
    try { fetch(API + "/api/pray-for-me/call/end", { method: "POST", headers: { "content-type": "application/json", "x-call-token": c.token }, body: JSON.stringify({ callId: c.id, conversationId: c.conversationId }), keepalive: true }).catch(function () {}); } catch (e) {}
  }
  async function endCall(message) {
    var conv = conversation; conversation = null;
    if (conv) {
      try { if (call && conv.getId) call.conversationId = conv.getId() || call.conversationId; } catch (e) {}
      try { await conv.endSession(); } catch (e) {}
    }
    notifyEnd();
    stopMic();
    panel.querySelector("#pfm-start").disabled = false;
    if (message) {
      show("pfm-done");
      panel.querySelector("#pfm-done-text").textContent = message + " It will be reviewed before it goes on air.";
      status("");
    }
    if (radioWasPlaying) { radioWasPlaying = false; try { window.KoralifeRadio.play(); } catch (e) {} }
  }

  async function sendRequest() {
    var name = panel.querySelector("#pfm-rname").value.trim();
    var text = panel.querySelector("#pfm-rtext").value.trim();
    var consent = panel.querySelector("#pfm-rconsent").checked;
    if (!name) { status("Please enter your first name."); return; }
    if (text.length < 3) { status("Please write your prayer request."); return; }
    if (!consent) { status("Please agree before sending: your first name and prayer may be heard on air."); return; }
    status("Sending your prayer request…");
    try {
      var r = await fetch(API + "/api/pray-for-me/request", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ firstName: name, request: text, consent: true }) });
      var d = await r.json();
      if (!r.ok) throw new Error("send");
      show("pfm-done");
      panel.querySelector("#pfm-done-text").textContent = "Thank you, " + name + ". Your prayer request has been received for the next morning Pray for Me show.";
      panel.querySelector("#pfm-care").hidden = !d.care;
      status("");
      panel.querySelector("#pfm-rtext").value = "";
    } catch (e) { status("Your prayer request could not be sent just now. Please try again in a moment."); }
  }
})();
