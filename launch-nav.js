"use strict";
(()=>{
 const $=id=>document.getElementById(id);
 function open(view,focus=true){
   const panel=[...document.querySelectorAll("[data-panel]")].find(p=>p.dataset.panel===view);
   if(!panel)return;
   document.querySelectorAll("[data-panel]").forEach(p=>p.hidden=p.dataset.panel!==view);
   document.querySelectorAll("[data-view]").forEach(b=>{
     if(b.dataset.view===view)b.setAttribute("aria-current","page");else b.removeAttribute("aria-current");
   });
   if(focus){
     const h=panel.querySelector("h1,h2");
     if(h){h.tabIndex=-1;h.focus({preventScroll:true});}
     window.scrollTo({top:0,behavior:"instant"});
   }
   document.dispatchEvent(new CustomEvent("koralife:view",{detail:view}));
 }
 function add(view,label,id,html){
   const nav=document.querySelector(".main-nav"),main=$("home");
   if(!nav||!main)return null;
   let b=nav.querySelector('[data-view="'+view+'"]');
   if(!b){
     b=document.createElement("button");b.type="button";b.dataset.view=view;b.textContent=label;
     nav.insertBefore(b,nav.querySelector('[data-view="plus"]'));
     b.addEventListener("click",()=>open(view));
   }
   let section=$(id);
   if(!section){
     section=document.createElement("section");section.id=id;section.className="section view-panel launch-section";
     section.dataset.panel=view;section.hidden=true;section.innerHTML=html;
     const support=$("support-sponsorship");
     if(support&&support.parentElement===main)main.insertBefore(section,support);else main.append(section);
   }
   return section;
 }
 const codes={English:"en",Spanish:"es",French:"fr",Portuguese:"pt",Arabic:"ar",Yoruba:"yo",Igbo:"ig",Hausa:"ha"};
 function lang(){const s=$("language");return codes[s&&s.value]||"en";}
 function el(tag,text,cls){const n=document.createElement(tag);if(text!==undefined&&text!==null)n.textContent=text;if(cls)n.className=cls;return n;}
 window.KoralifeLaunch={open,add,lang,el};
 function deepLink(){
   const params=new URLSearchParams(location.search);
   const view=params.get("view")||location.hash.replace(/^#/,"");
   if(view==="testimonies"||view==="radio")open(view,false);
 }
 window.addEventListener("load",deepLink);
 window.addEventListener("hashchange",deepLink);
})();

(()=>{
 const labels={"en": ["Your AI guide", "Ready to begin", "Guided reflection"], "es": ["Tu guía de IA", "Listo para comenzar", "Reflexión guiada"], "fr": ["Votre guide IA", "Prêt à commencer", "Réflexion guidée"], "pt": ["Seu guia de IA", "Pronto para começar", "Reflexão guiada"], "ar": ["مرشدك بالذكاء الاصطناعي", "جاهز للبدء", "تأمل موجّه"], "yo": ["Olùtọ́sọ́nà AI rẹ", "Ó ti ṣetán láti bẹ̀rẹ̀", "Ìrònú pẹ̀lú ìtọ́sọ́nà"], "ig": ["Onye nduzi AI gị", "Ejikere ịmalite", "Ntụgharị uche nwere nduzi"], "ha": ["Jagoranka na AI", "A shirye don farawa", "Tunani mai jagora"]};
 function apply(){
   const L=window.KoralifeLaunch;
   const code=L?L.lang():"en";
   const t=labels[code]||labels.en;
   for(const e of document.querySelectorAll(".caption > span,.video-tag"))if(e.textContent!==t[0])e.textContent=t[0];
   for(const e of document.querySelectorAll(".art img,#room-art img")){
     const name=(e.getAttribute("src")||"").includes("daniel.svg")?"Leo":"Maya";
     e.alt=name+", "+t[0];
   }
   const state=document.getElementById("state");
   if(state){
     const value=state.textContent.trim();
     if(value!==t[1]&&Object.values(labels).some(x=>x[1]===value))state.textContent=t[1];
   }
   const mode=document.getElementById("session-mode");
   if(mode&&mode.textContent!==t[2]&&Object.values(labels).some(x=>x[2]===mode.textContent.trim()))mode.textContent=t[2];
 }
 function mount(){
   apply();
   document.addEventListener("koralife:language",apply);
   const observer=new MutationObserver(records=>{
     observer.disconnect();
     apply();
     observe();
   });
   function observe(){
     for(const id of ["state","session-mode","room-art"]){
       const e=document.getElementById(id);
       if(e)observer.observe(e,{subtree:true,childList:true,characterData:true});
     }
   }
   observe();
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount);else mount();
})();
