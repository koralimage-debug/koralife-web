"use strict";
(() => {
 const $ = id => document.getElementById(id);
 const links = {
 "once5": "https://donate.stripe.com/5kQ00c7rg94H9mT4lkebu0y",
 "once10": "https://donate.stripe.com/5kQ28k6ncbcP6aH198ebu0z",
 "once25": "https://donate.stripe.com/00w8wI8vkep1bv17xwebu0A",
 "once50": "https://donate.stripe.com/aFa5kw12S3Kn2YvdVUebu0B",
 "custom": "https://donate.stripe.com/bJe28k7rg6Wz1Ur198ebu0C",
 "monthly5": "https://buy.stripe.com/8x2aEQ9zogx956D054ebu0D",
 "monthly10": "https://buy.stripe.com/4gMaEQ26W80DaqX5poebu0E"
};
 const message = "Koralife is free for anyone who needs help. Your support keeps Maya, Leo and the radio going.";
 let dialog, trigger, mode = "once", selected = "once10";

 function el(tag, text, cls, id) {
   const n = document.createElement(tag);
   if (text !== undefined && text !== null) n.textContent = text;
   if (cls) n.className = cls;
   if (id) n.id = id;
   return n;
 }
 function triggerButton(id, text, cls) {
   const b = el("button", text, cls, id);
   b.type = "button";
   b.dataset.openSupport = "";
   b.setAttribute("aria-haspopup", "dialog");
   b.setAttribute("aria-controls", "koralife-support-dialog");
   return b;
 }
 function render() {
   const monthly = mode === "monthly";
   dialog.querySelectorAll("[data-support-mode]").forEach(b => {
     b.setAttribute("aria-pressed", String(b.dataset.supportMode === mode));
   });
   const grid = $("ks-amounts");
   grid.classList.toggle("ks-monthly", monthly);
   grid.replaceChildren();
   const amounts = monthly ? [5,10] : [5,10,25,50];
   for (const amount of amounts) {
     const key = (monthly ? "monthly" : "once") + amount;
     const b = el("button", "$" + amount, "ks-amount");
     b.type = "button";
     b.dataset.supportAmount = key;
     b.setAttribute("aria-pressed", String(selected === key));
     b.setAttribute("aria-label", "$" + amount + (monthly ? " per month" : " one time"));
     if (monthly) b.append(el("span", "per month"));
     b.addEventListener("click", () => {
       selected = key;
       render();
       grid.querySelector('[data-support-amount="' + key + '"]').focus({preventScroll:true});
     });
     grid.append(b);
   }
   const custom = $("ks-custom");
   custom.hidden = monthly;
   custom.setAttribute("aria-pressed", String(selected === "custom"));
   const go = $("ks-continue");
   go.href = links[selected];
   if (selected === "custom") go.textContent = "Choose your amount";
   else {
     const amount = selected.replace(/\D/g, "");
     go.textContent = "Give $" + amount + (monthly ? " each month" : "");
   }
   $("ks-frequency-note").textContent = monthly
     ? "Your chosen amount is charged every month until you cancel. To cancel, email info@koralife.org and we will stop future payments."
     : (selected === "custom"
       ? "Choose any one-time amount from $1 to $1,000 on the secure payment page."
       : "A single contribution. You will not be charged again.");
 }

 function build() {
   dialog = el("dialog", null, "ks-dialog", "koralife-support-dialog");
   dialog.setAttribute("aria-labelledby", "ks-title");
   dialog.innerHTML = `
<div class="ks-head"><div><span class="ks-eyebrow">KORALIFE</span><h2 id="ks-title">Support Koralife</h2></div><button type="button" id="ks-close" aria-label="Close support">Close</button></div>
<div class="ks-scroll">
 <div id="ks-giving">
  <p class="ks-intro" id="ks-intro"></p>
  <div class="ks-modes" role="group" aria-label="How often would you like to give?">
   <button type="button" data-support-mode="once" aria-pressed="true">One time</button>
   <button type="button" data-support-mode="monthly" aria-pressed="false">Monthly</button>
  </div>
  <div id="ks-amounts" class="ks-amounts" role="group" aria-label="Contribution amount in US dollars"></div>
  <button type="button" id="ks-custom" class="ks-custom" aria-pressed="false">Other amount</button>
  <p id="ks-frequency-note" class="ks-note" aria-live="polite"></p>
  <a id="ks-continue" class="ks-primary"></a>
  <p class="ks-fine">Secure payment in US dollars to Koral Image LLC. Support is always optional, and help on Koralife remains free. Contributions are voluntary and are not tax-deductible donations.</p>
 </div>
 <div id="ks-thanks" hidden>
  <div class="ks-heart" aria-hidden="true">♥</div>
  <p class="ks-intro">Your kindness means so much to us. Because of people like you, someone who needs a listening ear can talk with Maya or Leo and find hope through Koralife Radio.</p>
  <p class="ks-intro">May the goodness you have shared come back to you. Every contribution helps us keep Koralife free for anyone who needs it.</p>
  <button type="button" id="ks-return" class="ks-primary">Return to Koralife</button>
  <p class="ks-fine">Questions about your contribution, or need to cancel monthly support? Email <a href="mailto:info@koralife.org?subject=Koralife%20support">info@koralife.org</a>.</p>
 </div>
</div>`;
   const urgent = el("button","Free urgent help","dialog-urgent");
   urgent.type = "button";
   urgent.dataset.dialogUrgent = "";
   dialog.querySelector(".ks-scroll").append(urgent);
   document.body.append(dialog);
   $("ks-intro").textContent = message;
   dialog.querySelectorAll("[data-support-mode]").forEach(b => b.addEventListener("click", () => {
     mode = b.dataset.supportMode;
     selected = mode === "monthly" ? "monthly5" : "once10";
     render();
   }));
   $("ks-custom").addEventListener("click", () => { selected = "custom"; render(); });
   $("ks-close").addEventListener("click", () => dialog.close());
   $("ks-return").addEventListener("click", () => dialog.close());
   dialog.addEventListener("click", e => {
     if (e.target !== dialog) return;
     const r = dialog.getBoundingClientRect();
     if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
   });
   dialog.addEventListener("close", () => {
     const u = new URL(location.href);
     if (u.searchParams.get("support") === "thanks") {
       u.searchParams.delete("support");
       try { history.replaceState(history.state, "", u.pathname + u.search + u.hash); } catch {}
     }
     const target = trigger && trigger.isConnected && trigger.getClientRects().length ? trigger : null;
     if (target) target.focus({preventScroll:true});
     else {
       const welcome = $("welcome");
       if (welcome && welcome.open) $("welcome-check")?.focus({preventScroll:true});
     }
     trigger = null;
   });
   render();
 }

 function show(thanks = false, source = null) {
   if (!dialog) build();
   trigger = source;
   $("ks-title").textContent = thanks ? "Thank you for supporting Koralife" : "Support Koralife";
   $("ks-giving").hidden = thanks;
   $("ks-thanks").hidden = !thanks;
   if (!dialog.open) dialog.showModal();
   dialog.querySelector(".ks-scroll").scrollTop = 0;
   $("ks-close").focus({preventScroll:true});
 }

 function mount() {
   // Contributions are currently in US dollars; keep the existing currency display with Plus.
   const currency = document.querySelector("#support-sponsorship .currency-switch");
   const membership = $("membership");
   if (currency && membership) membership.append(currency);

   for (const id of ["support-sponsorship-button","live-session-support"]) {
     const a = $(id);
     if (a) {
       a.dataset.openSupport = "";
       a.setAttribute("aria-haspopup", "dialog");
       a.setAttribute("aria-controls", "koralife-support-dialog");
     }
   }
   const footer = document.querySelector("footer .footer-info nav");
   if (footer && !$("ks-footer")) footer.append(triggerButton("ks-footer","Support Koralife","ks-footer"));
   if (membership && !$("ks-plus")) {
     const box = el("div",null,"ks-plus","ks-plus");
     box.append(el("h3","Help keep Koralife free"),el("p",message),triggerButton("ks-plus-button","Support Koralife","ks-secondary"));
     const note = membership.querySelector(".membership-note");
     if (note) note.after(box); else membership.append(box);
   }

   function addRadio() {
     const card = document.querySelector("#radio-panel .radio-card");
     if (!card) return false;
     if (!$("ks-radio")) (document.getElementById("radio-donate-row") || card).after(triggerButton("ks-radio","Support Koralife Radio","ks-radio"));
     return true;
   }
   if (!addRadio()) {
     const ob = new MutationObserver(() => { if (addRadio()) ob.disconnect(); });
     ob.observe(document.body,{childList:true,subtree:true});
   }

   document.addEventListener("click", async e => {
     const b = e.target.closest?.("[data-open-support]");
     if (!b) return;
     e.preventDefault();
     e.stopImmediatePropagation();
     let source = b;
     if (b.id === "live-session-support") {
       const panel = $("live-call");
       if (panel && panel.open) $("live-call-close")?.click();
       source = $("ks-footer");
     }
     show(false,source);
   },true);

   const params = new URLSearchParams(location.search);
   if (params.get("support") === "thanks") {
     const openThanks = () => show(true);
     if (document.readyState === "complete") openThanks();
     else window.addEventListener("load",openThanks,{once:true});
   } else if (params.get("support") === "open") {
     if (document.readyState === "complete") show(false);
     else window.addEventListener("load",() => show(false),{once:true});
   }
 }
 if (document.readyState === "loading") document.addEventListener("DOMContentLoaded",mount); else mount();
})();
