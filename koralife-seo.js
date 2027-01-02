"use strict";
(() => {
  function mount() {
    const home = document.getElementById("home");
    const downloads = document.getElementById("kl-home-downloads");
    const calls = document.getElementById("home-guide-calls");
    if (home && downloads && calls && calls.nextElementSibling !== downloads) calls.after(downloads);

    if (calls && !calls.querySelector(".kl-home-guide-link")) {
      const heading=calls.querySelector(":scope > .live-talk-heading");
      if (heading && heading.textContent==="Talk live with Maya / Leo") {
        heading.innerHTML='Talk live with <a class="kl-home-guide-link" href="/maya.html">Maya</a> / <a class="kl-home-guide-link" href="/leo.html">Leo</a>';
      }
    }

    const links = [
      ["radio-panel", "/radio.html", "About Koralife Radio Atlanta"],
      ["radio-panel", "/dramas.html", "Koralife Original Drama"],
      ["koralife-originals", "/dramas.html", "About Koralife Original Drama"],
      ["companion-panel", "/prayers.html", "Read daily prayers"]
    ];
    const prayerButton = document.querySelector('.main-nav [data-view="prayers"]');
    if (prayerButton && home) {
      const prayerPanel = [...home.querySelectorAll("[data-panel]")].find(e => e.dataset.panel === "prayers");
      if (prayerPanel && !prayerPanel.querySelector(".kl-section-links")) {
        const p=document.createElement("p");p.className="kl-section-links";
        p.innerHTML='<a href="/prayers.html">Read daily prayers</a> · <a href="/yoruba-prayers.html">Yoruba prayers</a> · <a href="/igbo-prayers.html">Igbo prayers</a>';
        const h=prayerPanel.querySelector("h2");
        if(h)h.after(p);else prayerPanel.append(p);
      }
    }
    for (const [id, url, label] of links) {
      const el=document.getElementById(id);
      if(!el || el.querySelector('a[href="'+url+'"]')) continue;
      let p=el.querySelector(":scope > .kl-section-links, :scope > .radio-card .kl-section-links");
      if(id==="radio-panel"){
        p=el.querySelector("#radio-store-availability");
        if(p){
          p.append(document.createTextNode(" · "));
          const a=document.createElement("a");a.href=url;a.textContent=label;a.className="kl-inline";p.append(a);
        }
        continue;
      }
      if(!p){p=document.createElement("p");p.className="kl-section-links";el.append(p);}
      else p.append(document.createTextNode(" · "));
      const a=document.createElement("a");a.href=url;a.textContent=label;p.append(a);
    }
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount);else mount();
  window.addEventListener("load",mount);
})();
