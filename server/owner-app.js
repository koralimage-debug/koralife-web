(() => {
  const loginCard = document.getElementById("loginCard");
  const ownerArea = document.getElementById("ownerArea");
  const loginStatus = document.getElementById("loginStatus");

  async function api(path, options) {
    const r = await fetch(path, { credentials: "same-origin", ...options });
    let data = {};
    try { data = await r.json(); } catch (e) {}
    return { ok: r.ok, status: r.status, data };
  }

  function showOwner(on) {
    loginCard.hidden = on;
    ownerArea.hidden = !on;
  }

  async function refreshList() {
    const r = await api("/owner/interviews/list");
    if (!r.ok) { showOwner(false); return; }
    showOwner(true);
    const box = document.getElementById("inviteList");
    box.textContent = "";
    const items = r.data.invites || [];
    if (!items.length) {
      const p = document.createElement("p");
      p.className = "note";
      p.textContent = "No invites yet.";
      box.appendChild(p);
      return;
    }
    for (const item of items) {
      const row = document.createElement("div");
      row.className = "invite";
      const title = document.createElement("p");
      title.textContent = item.guestName + " · " + (item.host === "grace" ? "Grace — Call-in host" : item.host === "grace_studio" ? "Grace — Studio interview" : "Micah Hart") + " · " + (item.topic || "Interview") + " · " + item.scheduledLabel;
      const meta = document.createElement("p");
      meta.className = "note";
      meta.textContent = item.guestEmail + " · " + item.status;
      row.appendChild(title);
      row.appendChild(meta);
      if (item.status === "valid") {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "secondary";
        btn.textContent = "Revoke invite";
        btn.addEventListener("click", async () => {
          await api("/owner/interviews/revoke", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ id: item.id })
          });
        
  async function refreshRecordings() {
    const r = await api("/owner/interviews/recordings");
    const box = document.getElementById("recordingList");
    if (!box) return;
    box.textContent = "";
    const items = (r.data && r.data.recordings) || [];
    if (!items.length) {
      const p = document.createElement("p");
      p.className = "note";
      p.textContent = "No recordings yet.";
      box.appendChild(p);
      return;
    }
    for (const item of items) {
      const row = document.createElement("div");
      row.className = "invite";
      const title = document.createElement("p");
      title.textContent = (item.guestName || "Guest") + (item.topic ? " · " + item.topic : "");
      row.appendChild(title);
      if (item.ready) {
        const a = document.createElement("a");
        a.href = "/owner/interviews/recording/" + encodeURIComponent(item.inviteId);
        a.textContent = "Download interview";
        row.appendChild(a);
      }
      box.appendChild(row);
    }
  }

  document.getElementById("pauseBtn").addEventListener("click", async () => {
    const r = await api("/owner/interviews/pause", { method: "POST" });
    document.getElementById("controlStatus").textContent = r.ok ? "Interview paused. Listeners return to music." : "Could not pause.";
  });
  document.getElementById("resumeBtn").addEventListener("click", async () => {
    const r = await api("/owner/interviews/resume", { method: "POST" });
    document.getElementById("controlStatus").textContent = r.ok ? "Interview resumed." : "Could not resume.";
  });

  refreshList();
  refreshRecordings();
        });
        row.appendChild(btn);
      }
      box.appendChild(row);
    }
  }

  document.getElementById("loginForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const password = document.getElementById("password").value;
    const r = await api("/owner/interviews/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ password })
    });
    if (!r.ok) {
      loginStatus.textContent = "That password was not accepted.";
      return;
    }
    document.getElementById("password").value = "";
    loginStatus.textContent = "";
    refreshList();
    refreshRecordings();
  });

  document.getElementById("createBtn").addEventListener("click", async () => {
    const status = document.getElementById("createStatus");
    status.textContent = "Creating invite…";
    const r = await api("/owner/interviews/create", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        guestName: document.getElementById("guestName").value.trim(),
        guestEmail: document.getElementById("guestEmail").value.trim(),
        topic: document.getElementById("topic").value.trim(),
        scheduled: document.getElementById("scheduled").value,
        host: document.getElementById("host").value,
        guestTitle: document.getElementById("guestTitle").value.trim(),
        guestBio: document.getElementById("guestBio").value.trim(),
        talkingPoints: document.getElementById("talkingPoints").value.split(String.fromCharCode(10)).map(p => p.trim()).filter(Boolean)
      })
    });
    if (!r.ok) {
      status.textContent = "The invite could not be created. Check the guest name, email, and scheduled time, and use no more than five talking points.";
      return;
    }
    status.textContent = "Invite created. Copy the message and send it after approval.";
    document.getElementById("resultCard").hidden = false;
    document.getElementById("inviteLink").value = r.data.link;
    document.getElementById("inviteMessage").value = r.data.message;
    refreshList();
  });

  async function copyValue(id) {
    const el = document.getElementById(id);
    try { await navigator.clipboard.writeText(el.value); }
    catch (e) { el.select(); document.execCommand("copy"); }
  }
  document.getElementById("copyLink").addEventListener("click", () => copyValue("inviteLink"));
  document.getElementById("copyMessage").addEventListener("click", () => copyValue("inviteMessage"));
  document.getElementById("signOut").addEventListener("click", async () => {
    await api("/owner/interviews/logout", { method: "POST" });
    showOwner(false);
  });

  refreshList();
})();
