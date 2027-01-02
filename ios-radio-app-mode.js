"use strict";
/* When koralife.org is opened from the Koralife Radio iPhone app (?app=ios),
   hide every Support, donation, Stripe and Plus payment control for that visit. */
(() => {
  const KEY = "koralife.openedFromIosRadioApp";
  let active = false;
  try {
    const q = new URLSearchParams(location.search);
    if ((q.get("app") || "").toLowerCase() === "ios") {
      active = true;
      try { sessionStorage.setItem(KEY, "1"); } catch {}
    } else {
      try { active = sessionStorage.getItem(KEY) === "1"; } catch {}
    }
  } catch {}
  if (!active) return;

  const root = document.documentElement;
  root.classList.add("koralife-ios-radio-app");
  const selectors = [
    "[data-open-support]",
    "#support-sponsorship-button",
    "#live-session-support",
    "#ks-radio", "#ks-footer", "#ks-plus", "#ks-plus-button",
    "#koralife-support-dialog",
    "#support-sponsorship",
    "#radio-donate", "#radio-donate-row",
    'a[href*="submit-song.html"]',
    'a[href*="stripe.com"]',
    'a[href*="paystack."]',
    'a[href*="paypal."]',
    "#live-daily-pack20", "#live-daily-pack45", ".live-daily-packs",
    "#kw-open", ".kw-price",
    ".currency-switch", "#currency-country"
  ];
  const sel = selectors.join(",");
  const style = document.createElement("style");
  style.textContent = selectors.map(s => "html.koralife-ios-radio-app " + s).join(",") + "{display:none!important}";
  (document.head || root).appendChild(style);

  function hide(el) {
    if (!el || el.dataset.iosRadioHidden === "1") return;
    el.dataset.iosRadioHidden = "1";
    el.hidden = true;
    el.setAttribute("aria-hidden", "true");
    el.style.setProperty("display", "none", "important");
  }
  function apply() {
    document.querySelectorAll(sel).forEach(hide);
    const d = document.getElementById("koralife-support-dialog");
    if (d && d.open) { try { d.close(); } catch {} }
    // Keep the flag on links to other koralife.org pages.
    document.querySelectorAll('a[href]').forEach(a => {
      try {
        const u = new URL(a.getAttribute("href"), location.href);
        if (u.origin === location.origin && !u.searchParams.has("app") && /\.html$|\/$/.test(u.pathname)) {
          u.searchParams.set("app", "ios");
          a.setAttribute("href", u.pathname.replace(/^\//, "") + u.search + u.hash);
        }
      } catch {}
    });
  }
  document.addEventListener("click", e => {
    const t = e.target && e.target.closest && e.target.closest(sel + ", [data-open-support]");
    if (!t) return;
    e.preventDefault();
    e.stopImmediatePropagation();
  }, true);
  const start = () => {
    apply();
    new MutationObserver(apply).observe(root, { childList: true, subtree: true });
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
