"use strict";
(() => {
const CURRENCIES = {
  NG:{country:"Nigeria", code:"NGN", symbol:"₦", rail:"Paystack"},
  US:{country:"United States", code:"USD", symbol:"$", rail:"Stripe"},
  GB:{country:"United Kingdom", code:"GBP", symbol:"£", rail:"Stripe"},
  EU:{country:"Europe", code:"EUR", symbol:"€", rail:"Stripe"},
  CA:{country:"Canada", code:"CAD", symbol:"$", rail:"Stripe"},
  GH:{country:"Ghana", code:"GHS", symbol:"₵", rail:"Stripe"},
  ZA:{country:"South Africa", code:"ZAR", symbol:"R", rail:"Stripe"},
  IN:{country:"India", code:"INR", symbol:"₹", rail:"Stripe"},
  KE:{country:"Kenya", code:"KES", symbol:"KSh", rail:"Stripe"}
};
const COUNTRY_NAME = {
  "Nigeria":"NG","United States":"US","United Kingdom":"GB","Canada":"CA","Ghana":"GH","South Africa":"ZA","India":"IN","Kenya":"KE"
};
function fromTimezone(){
  let tz = "";
  try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch {}
  if (tz === "Africa/Lagos") return "NG";
  if (tz === "Europe/London") return "GB";
  if (tz.startsWith("Europe/")) return "EU";
  if (["America/Toronto","America/Vancouver","America/Edmonton","America/Winnipeg","America/Halifax","America/St_Johns"].includes(tz)) return "CA";
  if (tz.startsWith("America/")) return "US";
  if (tz === "Africa/Accra") return "GH";
  if (tz === "Africa/Johannesburg") return "ZA";
  if (tz === "Asia/Kolkata" || tz === "Asia/Calcutta") return "IN";
  if (tz === "Africa/Nairobi") return "KE";
  return "US";
}
function detect(){
  const country = document.getElementById("country");
  if (country && COUNTRY_NAME[country.value]) return COUNTRY_NAME[country.value];
  return fromTimezone();
}
function money(region, amount){
  const c = CURRENCIES[region] || CURRENCIES.US;
  return c.symbol + amount + " " + c.code;
}
function apply(region){
  const c = CURRENCIES[region] || CURRENCIES.US;
  const sel = document.getElementById("currency-country");
  if (sel && sel.value !== region) sel.value = region;
  document.querySelectorAll("[data-currency-free]").forEach(el => { el.textContent = "Free · " + money(region, "0"); });
  document.querySelectorAll("[data-currency-plus]").forEach(el => { el.textContent = "Longer sessions · shown in " + c.symbol + " " + c.code; });
  const note = document.getElementById("currency-note");
  if (note) note.textContent = c.country + " is shown in " + c.code + " (" + c.symbol + "). Nigeria uses Paystack in naira. The United States and other countries use Stripe in local currency. Checkout is not open, and no payment is taken on this page.";
}
function mount(){
  const free = document.querySelector(".plan-grid article strong");
  if (free && !free.hasAttribute("data-currency-free")) {
    free.setAttribute("data-currency-free", "1");
  }
  const plus = document.querySelector(".plan-grid article.pro strong");
  if (plus && !plus.hasAttribute("data-currency-plus")) plus.setAttribute("data-currency-plus", "1");
  const sel = document.getElementById("currency-country");
  const region = detect();
  if (sel) {
    sel.value = region;
    sel.addEventListener("change", () => apply(sel.value));
  }
  const country = document.getElementById("country");
  if (country) country.addEventListener("change", () => apply(detect()));
  apply(region);
  const end = document.getElementById("live-session-support");
  if (end) end.addEventListener("click", async (e) => {
    const panel = document.getElementById("live-call");
    if (panel && panel.open) {
      const close = document.getElementById("live-call-close");
      if (close) close.click();
    }
  });
}
function placeSupportLast(){
  const section = document.getElementById("support-sponsorship");
  const main = document.querySelector("main");
  if (section && main && section.parentElement === main) main.appendChild(section);
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount); else mount();
window.addEventListener("load", placeSupportLast);
setTimeout(placeSupportLast, 0);
window.KoralifeCurrency = {detect, apply, CURRENCIES, fromTimezone};
})();
