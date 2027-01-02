
"use strict";
(() => {
  const frame = window.parent !== window;
  const params = new URLSearchParams(location.search);
  const requested = params.get("guide");

  if (frame && (requested === "maya" || requested === "leo")) {
    const guide = requested === "leo" ? "Daniel" : "Maya";
    let ended = false;
    let revealed = false;

    function notify(type) {
      window.parent.postMessage({source:"koralife-guide-call",type:type}, location.origin);
    }
    function callButton() {
      return document.querySelector('#home-guide-calls [data-live-guide="' + guide + '"]') ||
             document.querySelector('#setup [data-live-guide="' + guide + '"]');
    }
    function openCall() {
      const welcome=document.getElementById("welcome");
      if (!welcome || welcome.open) return;
      const b=callButton();
      const call=document.getElementById("live-call");
      if (b && call && !call.open) b.click();
    }
    function restoreCallView() {
      revealed=false;
      document.documentElement.classList.add("kl-guide-frame");
      document.documentElement.classList.remove("kl-guide-frame-full");
    }
    window.KoralifeGuideFrame={
      open() {
        ended=false;
        const welcome=document.getElementById("welcome");
        if (revealed) {
          restoreCallView();
          if (welcome && welcome.open) {
            document.querySelectorAll("dialog[open]").forEach(d=>{if(d!==welcome)d.close();});
          }
        }
        if (welcome && !welcome.open && welcome.dataset.klAgreed==="1") openCall();
        else if (welcome && !welcome.open) welcome.showModal();
      }
    };

    function init() {
      const welcome=document.getElementById("welcome");
      const agree=document.getElementById("welcome-continue");
      const check=document.getElementById("welcome-check");
      if (!welcome || !agree || !check) return;
      agree.addEventListener("click",() => {
        setTimeout(() => {
          if (!welcome.open && check.checked) {
            welcome.dataset.klAgreed="1";
            openCall();
          }
        },0);
      });
      for (const id of ["welcome-help","welcome-resources","welcome-knowledge"]) {
        const b=document.getElementById(id);
        if (b) b.addEventListener("click",() => {
          revealed=true;
          document.documentElement.classList.remove("kl-guide-frame");
          document.documentElement.classList.add("kl-guide-frame-full");
          notify("full");
        });
      }
      document.addEventListener("close",() => {
        setTimeout(() => {
          if (revealed || ended) return;
          if (!document.querySelector("dialog[open]")) {
            ended=true;
            notify("closed");
          }
        },100);
      },true);
      document.addEventListener("click",e => {
        const a=e.target.closest && e.target.closest("a[href]");
        if (!a || e.defaultPrevented || a.target==="_blank" || e.button!==0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        const raw=a.getAttribute("href");
        if (!raw || raw.startsWith("#")) return;
        const u=new URL(a.href,location.href);
        if (u.origin===location.origin && (u.protocol==="https:" || u.protocol==="http:")) {
          if (u.pathname===location.pathname && u.hash) return;
          e.preventDefault();
          window.top.location.href=u.href;
        }
      });
      notify("ready");
    }
    if (document.readyState==="loading") document.addEventListener("DOMContentLoaded",init);
    else init();
    return;
  }

  const button=document.getElementById("guide-call");
  if (!button) return;
  const slug=button.dataset.guide;
  const name=slug==="leo"?"Leo":"Maya";
  let overlay=null, iframe=null, ready=false, status=null, back=null, timer=null;
  let active=false;

  function hide() {
    if (!overlay) return;
    active=false;
    overlay.hidden=true;
    document.body.classList.remove("kl-guide-open");
    for (const el of document.querySelectorAll("[data-kl-inert]")) {
      el.inert=false;
      el.removeAttribute("data-kl-inert");
    }
    clearTimeout(timer);
    if (!ready && overlay) {
      overlay.remove();
      overlay=null;iframe=null;
      status=null;back=null;
    }
    button.focus({preventScroll:true});
  }

  function fail() {
    if (!active || ready || !status) return;
    status.replaceChildren();
    const p=document.createElement("p");
    p.textContent="The call could not open. Please try again.";
    const retry=document.createElement("button");
    retry.type="button";retry.className="kl-guide-secondary";retry.textContent="Return to " + name;
    retry.addEventListener("click",hide);
    status.append(p,retry);
  }

  function open(e) {
    e.preventDefault();
    if (active) return;
    active=true;
    if (!overlay) {
      overlay=document.createElement("div");
      overlay.className="kl-guide-overlay";
      overlay.setAttribute("role","dialog");
      overlay.setAttribute("aria-modal","true");
      overlay.setAttribute("aria-label","Call " + name);

      const loading=document.createElement("div");
      loading.className="kl-guide-loading";
      loading.setAttribute("aria-live","polite");
      const p=document.createElement("p");
      p.textContent="Opening your call with " + name + "…";
      const cancel=document.createElement("button");
      cancel.type="button";cancel.className="kl-guide-secondary";cancel.textContent="Cancel";
      cancel.addEventListener("click",hide);
      loading.append(p,cancel);
      status=loading;

      back=document.createElement("button");
      back.type="button";
      back.className="kl-guide-secondary kl-guide-back";
      back.textContent="Return to " + name;
      back.hidden=true;
      back.addEventListener("click",hide);

      iframe=document.createElement("iframe");
      iframe.className="kl-guide-iframe";
      iframe.title="Call " + name + " on Koralife";
      iframe.setAttribute("allow","microphone; camera; autoplay; clipboard-write; web-share");
      iframe.src="/?guide="+encodeURIComponent(slug);
      ready=false;
      overlay.append(loading,iframe,back);
      document.body.append(overlay);
      cancel.focus({preventScroll:true});
      timer=setTimeout(fail,20000);
    } else {
      overlay.classList.remove("kl-guide-full");
      back.hidden=true;
      iframe.contentWindow.KoralifeGuideFrame.open();
    }
    overlay.hidden=false;
    document.body.classList.add("kl-guide-open");
    for (const el of Array.from(document.body.children)) {
      if (el!==overlay && !el.inert) {
        el.inert=true;
        el.setAttribute("data-kl-inert","");
      }
    }
    if (ready) iframe.focus();
  }

  window.addEventListener("message",e => {
    if (e.origin!==location.origin || !iframe || e.source!==iframe.contentWindow) return;
    const d=e.data;
    if (!d || d.source!=="koralife-guide-call") return;
    if (d.type==="ready") {
      ready=true;
      clearTimeout(timer);
      status.hidden=true;
      iframe.classList.add("kl-ready");
      if (active) iframe.focus();
    } else if (d.type==="closed") {
      hide();
    } else if (d.type==="full") {
      overlay.classList.add("kl-guide-full");
      back.hidden=false;
    }
  });

  document.addEventListener("keydown",e => {
    if (active && !ready && e.key==="Escape") hide();
  });
  button.addEventListener("click",open);
})();
