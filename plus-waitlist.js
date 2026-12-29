"use strict";
(() => {
 const $ = id => document.getElementById(id);
 const endpoint = ["koralife-staging.onrender.com","localhost","127.0.0.1"].includes(location.hostname)
   ? "/api/plus-waitlist" : "https://koralife-staging.onrender.com/api/plus-waitlist";
 const successText = "You're on the list. We'll email you when Koralife Plus opens.";

 function mount() {
   if ($("koralife-plus-coming")) return;
   const anchor = document.querySelector("main .doors") || $("home-guide-calls");
   if (!anchor) return;

   const card = document.createElement("section");
   card.id = "koralife-plus-coming";
   card.className = "view-panel";
   card.dataset.panel = "home";
   card.hidden = anchor.hidden;
   card.setAttribute("aria-labelledby", "kw-card-title");
   card.innerHTML =
     '<div class="kw-card-top"><span class="kw-eyebrow">COMING SOON</span><span class="kw-price">$19.99/month</span></div>' +
     '<h2 id="kw-card-title">Koralife Plus</h2>' +
     '<p>A little more care, just for you. Maya calls to check on you at times you choose, up to 3 short check-ins a week, respecting quiet hours. Includes 30 extra minutes a month to talk with Maya or Leo.</p>' +
     '<button type="button" id="kw-open" class="kw-primary" aria-haspopup="dialog" aria-controls="koralife-plus-waitlist-dialog">Notify me</button>' +
     '<small>No payment now.</small>';
   anchor.after(card);
   window.addEventListener("load", () => {
     if (anchor.isConnected && anchor.nextElementSibling !== card) anchor.after(card);
   });

   const dialog = document.createElement("dialog");
   dialog.id = "koralife-plus-waitlist-dialog";
   dialog.setAttribute("aria-labelledby", "kw-dialog-title");
   dialog.innerHTML =
     '<div class="kw-safe-probe" id="kw-safe-probe" aria-hidden="true"></div>' +
     '<div class="kw-head"><div><span class="kw-eyebrow">KORALIFE PLUS · COMING SOON</span><h2 id="kw-dialog-title">Be the first to know</h2></div>' +
     '<button type="button" class="dialog-urgent kw-urgent" data-dialog-urgent="">Free urgent help</button>' +
     '<button type="button" id="kw-close" aria-label="Close">Close</button></div>' +
     '<div class="kw-body" id="kw-body">' +
       '<form id="kw-form" novalidate>' +
         '<div class="kw-field kw-email"><label for="kw-email">Email address</label><input id="kw-email" name="email" type="email" inputmode="email" autocomplete="email" autocapitalize="none" spellcheck="false" maxlength="254" required aria-describedby="kw-consent kw-error"></div>' +
         '<div class="kw-field kw-name"><label for="kw-name">First name <span>(optional)</span></label><input id="kw-name" name="name" type="text" autocomplete="given-name" autocapitalize="words" maxlength="40" aria-describedby="kw-error"></div>' +
         '<div class="kw-trap" aria-hidden="true"><label for="kw-website">Leave this field empty</label><input id="kw-website" name="website" type="text" tabindex="-1" autocomplete="off"></div>' +
         '<p class="kw-consent" id="kw-consent">Email me when Koralife Plus opens. No payment now. <a href="privacy.html" target="_blank" rel="noopener">Privacy Policy</a></p>' +
         '<p class="kw-error" id="kw-error" role="alert" hidden></p>' +
         '<button type="submit" id="kw-join" class="kw-primary">Join the list</button>' +
       '</form>' +
       '<div id="kw-success" role="status" aria-live="polite" hidden><p id="kw-success-text"></p><button type="button" id="kw-done" class="kw-primary">Done</button></div>' +
     '</div>';
   const urgent = dialog.querySelector(".kw-urgent");
   urgent.id = "kw-urgent";
   document.body.append(dialog);

   const open = $("kw-open"), close = $("kw-close"), form = $("kw-form");
   const email = $("kw-email"), name = $("kw-name"), join = $("kw-join"), error = $("kw-error");
   const probe = $("kw-safe-probe"), body = $("kw-body");
   let busy = false, joined = false, previousOverflow = "";

   function fit() {
     if (!dialog.open) return;
     const vv = window.visualViewport;
     const height = vv ? vv.height : window.innerHeight;
     const offset = vv ? vv.offsetTop : 0;
     const style = getComputedStyle(probe);
     const safeTop = parseFloat(style.paddingTop) || 0;
     const safeBottom = parseFloat(style.paddingBottom) || 0;
     const editing = document.activeElement === email || document.activeElement === name;
     const compact = height - safeTop - safeBottom < 540 || (editing && height < window.innerHeight - 80);
     dialog.classList.toggle("kw-compact", compact);
     const tiny = height - safeTop - safeBottom < 300;
     dialog.classList.toggle("kw-tiny", tiny);
     const gap = tiny ? 4 : compact ? 6 : 10;
     const top = offset + safeTop + gap;
     const available = Math.max(0, height - safeTop - safeBottom - gap * 2);
     dialog.style.maxHeight = available + "px";
     const actual = dialog.getBoundingClientRect().height;
     const centered = Math.round(top + Math.max(0, (available - actual) / 2));
     dialog.style.top = (compact ? top : Math.min(centered, top + Math.max(0, (available - actual)))) + "px";

     dialog.scrollTop = 0;
     if (editing && compact) {
       const field = document.activeElement.closest(".kw-field");
       const b = body.getBoundingClientRect();
       let f = field.getBoundingClientRect();
       const j = join.getBoundingClientRect();
       if (j.height && j.bottom > b.bottom && j.bottom - f.top <= b.height)
         body.scrollTop += j.bottom - b.bottom;
       f = field.getBoundingClientRect();
       if (f.top < b.top) body.scrollTop -= b.top - f.top;
       else if (f.bottom > b.bottom) body.scrollTop += f.bottom - b.bottom;
     }
   }
   function scheduleFit() {
     fit();
     requestAnimationFrame(fit);
   }
   function showError(message, field) {
     error.textContent = message;
     error.hidden = !message;
     for (const input of [email,name]) {
       if (message && input === field) input.setAttribute("aria-invalid","true");
       else input.removeAttribute("aria-invalid");
     }
     scheduleFit();
   }

   open.addEventListener("click", () => {
     if (dialog.open) return;
     previousOverflow = document.body.style.overflow;
     document.body.style.overflow = "hidden";
     dialog.showModal();
     body.scrollTop = 0;
     close.focus({preventScroll:true});
     scheduleFit();
   });
   function dismiss() { if (dialog.open) dialog.close(); }
   close.addEventListener("click",dismiss);
   $("kw-done").addEventListener("click",dismiss);
   dialog.addEventListener("close", () => {
     document.body.style.overflow = previousOverflow;
     if (!joined && !busy) showError("");
     open.focus({preventScroll:true});
   });
   dialog.addEventListener("click", e => {
     if (e.target !== dialog) return;
     const r = dialog.getBoundingClientRect();
     if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dismiss();
   });
   dialog.addEventListener("focusin",scheduleFit);
   dialog.addEventListener("focusout", () => setTimeout(fit,0));
   window.addEventListener("resize",scheduleFit);
   if (window.visualViewport) {
     window.visualViewport.addEventListener("resize",scheduleFit);
     window.visualViewport.addEventListener("scroll",scheduleFit);
   }
   for (const input of [email,name]) input.addEventListener("input",() => {
     if (!error.hidden) showError("");
   });

   form.addEventListener("submit", async e => {
     e.preventDefault();
     if (busy || joined) return;
     const address = email.value.trim();
     if (!address || address.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address) || !email.validity.valid) {
       email.focus({preventScroll:true});
       showError("Please enter a valid email address.",email);
       return;
     }
     showError("");
     busy = true;
     join.disabled = true;
     join.textContent = "Joining…";
     form.setAttribute("aria-busy","true");
     const controller = new AbortController();
     const timer = setTimeout(() => controller.abort(),15000);
     try {
       const response = await fetch(endpoint,{
         method:"POST",
         credentials:"omit",
         cache:"no-store",
         headers:{"Content-Type":"application/json"},
         body:JSON.stringify({
           email:address,
           name:name.value.trim(),
           consent:true,
           website:$("kw-website").value,
           source:location.pathname.endsWith("/app.html") ? "app" : "home"
         }),
         signal:controller.signal
       });
       const data = await response.json().catch(() => ({}));
       if (!response.ok || data.ok !== true) {
         if (data.error === "invalid_email") showError("Please enter a valid email address.",email);
         else if (data.error === "invalid_name") showError("Please enter a first name of up to 40 characters.",name);
         else if (response.status === 429) showError("You've made several attempts. Please wait a few minutes and try again.");
         else showError("We couldn't save your email. Please try again in a moment.");
         return;
       }
       joined = true;
       form.hidden = true;
       form.reset();
       $("kw-success-text").textContent = successText;
       $("kw-success").hidden = false;
       open.textContent = "You're on the list";
       if (dialog.open) close.focus({preventScroll:true});
     } catch {
       showError("We couldn't save your email. Please check your connection and try again.");
     } finally {
       clearTimeout(timer);
       busy = false;
       join.disabled = false;
       join.textContent = "Join the list";
       form.removeAttribute("aria-busy");
       scheduleFit();
     }
   });
 }
 if (document.readyState === "loading") document.addEventListener("DOMContentLoaded",mount);
 else mount();
})();
