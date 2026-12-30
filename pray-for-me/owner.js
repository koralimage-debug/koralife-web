(() => {
  const base = "/owner/pray-for-me";
  const login = document.getElementById("login");
  const dash = document.getElementById("dash");
  const statusEl = document.getElementById("status");
  const labels = { in_call: "Call in progress", processing: "Preparing recording", pending: "Waiting for review", care: "Needs care · not for air", on_air: "On air", dropped: "Dropped" };

  async function api(path, opts = {}) {
    const r = await fetch(base + path, { credentials: "same-origin", cache: "no-store", ...opts });
    let d = {};
    try { d = await r.json(); } catch (e) {}
    return { ok: r.ok, status: r.status, data: d };
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }

  document.getElementById("loginForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const password = document.getElementById("password").value;
    const r = await api("/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ password }) });
    if (!r.ok) { document.getElementById("loginStatus").textContent = r.status === 429 ? "Too many attempts. Please wait a few minutes." : "That password was not accepted."; return; }
    document.getElementById("password").value = "";
    load();
  });

  async function action(body) {
    statusEl.textContent = "Saving…";
    const r = await api("/action", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    if (!r.ok) statusEl.textContent = r.data.error === "no_audio" ? "There is no recording to put on air yet." : "That change could not be saved.";
    else statusEl.textContent = "Saved.";
    load();
  }

  function renderItem(i) {
    const div = document.createElement("section");
    div.className = "card";
    let html = `<div class="row" style="justify-content:space-between;margin-top:0"><strong>${esc(i.firstName)}</strong><span class="tag ${esc(i.status)}">${esc(labels[i.status] || i.status)}</span></div>`;
    html += `<p class="muted">${i.type === "call" ? "Call-in" : "Prayer request"} · ${esc(i.createdLabel)}${i.durationSeconds ? " · " + Math.round(i.durationSeconds) + " seconds" : ""}${i.airedCount ? " · aired " + i.airedCount + (i.airedCount === 1 ? " time" : " times") : ""}</p>`;
    if (i.request) html += `<p>${esc(i.request)}</p>`;
    if (i.crisis) html += `<div class="care-note">This caller may be in danger or distress. It is held back from air. If needed, share 988 (call or text) and the National Domestic Violence Hotline, 1-800-799-7233.</div>`;
    if (i.hasAudio) html += `<audio controls preload="none" src="${base}/audio?id=${encodeURIComponent(i.id)}"></audio>`;
    if (i.type === "call" && i.transcript && i.transcript.length) {
      html += `<div class="transcript">` + i.transcript.map(t => `<p><strong>${t.role === "agent" ? "Prayer host" : "Caller"}:</strong> ${esc(t.message)}</p>`).join("") + `</div>`;
      const checks = [];
      if (i.prayerEndedCorrectly !== null) checks.push(i.prayerEndedCorrectly ? "Prayer ends with “in Jesus' name we pray, Amen.”" : "Prayer ending not confirmed");
      if (i.dailyPrayerInvite !== null) checks.push(i.dailyPrayerInvite ? "Daily Prayer invitation spoken" : "Daily Prayer invitation missing");
      if (i.stationSaid !== null) checks.push(i.stationSaid ? "“This is Koralife Radio Atlanta” spoken" : "Station line missing");
      if (checks.length) html += `<p class="muted">${checks.map(esc).join(" · ")}</p>`;
    }
    if (i.note) html += `<p class="muted">${esc(i.note)}</p>`;
    div.innerHTML = html;
    const row = document.createElement("div");
    row.className = "row";
    const add = (text, cls, body) => { const b = document.createElement("button"); b.type = "button"; b.className = cls; b.textContent = text; b.addEventListener("click", () => action(body)); row.appendChild(b); };
    if (i.type === "request" && !i.hasAudio && i.status !== "dropped") add("Prepare prayer", "secondary", { id: i.id, action: "prepare" });
    if (i.type === "call" && !i.hasAudio && i.status !== "in_call") add("Check recording", "secondary", { id: i.id, action: "refresh" });
    if (i.status !== "on_air" && i.status !== "in_call" && i.hasAudio) add("Put on air", "primary", { id: i.id, action: "on_air" });
    if (i.status === "on_air") add("Take off air", "secondary", { id: i.id, action: "off_air" });
    if (i.status !== "dropped") add("Drop", "danger", { id: i.id, action: "drop" });
    div.appendChild(row);
    return div;
  }

  async function load() {
    const r = await api("/queue");
    if (r.status === 401) { login.hidden = false; dash.hidden = true; return; }
    if (!r.ok) { statusEl.textContent = "The queue could not be loaded."; return; }
    login.hidden = true; dash.hidden = false;
    const d = r.data;
    document.getElementById("stationTime").textContent = "Station time: " + d.stationTime + " · Call-in line is " + (d.open ? "open" : "closed") + " now";
    const c = d.counts;
    document.getElementById("counts").innerHTML = [["Calls", c.calls], ["Prayer requests", c.requests], ["Waiting for review", c.waiting], ["On air", c.onAir], ["Dropped", c.dropped]].map(([k, v]) => `<div class="count"><b>${v}</b>${k}</div>`).join("");
    const screening = document.getElementById("screening");
    const forceOpen = document.getElementById("forceOpen");
    screening.checked = d.settings.screening !== false;
    forceOpen.checked = d.settings.forceOpen === true;
    screening.onchange = () => action({ action: "screening", value: screening.checked });
    forceOpen.onchange = () => action({ action: "forceOpen", value: forceOpen.checked });
    const list = document.getElementById("list");
    list.innerHTML = "";
    if (!d.items.length) list.innerHTML = '<section class="card"><p class="muted">No calls or prayer requests yet.</p></section>';
    d.items.forEach(i => list.appendChild(renderItem(i)));
  }
  load();
  setInterval(() => { if (!dash.hidden && !document.querySelector("audio:focus")) { const playing = [...document.querySelectorAll("audio")].some(a => !a.paused); if (!playing) load(); } }, 20000);
})();
