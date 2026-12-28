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
