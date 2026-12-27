"use strict";
(()=>{
const q=id=>document.getElementById(id);
const views=new Set(["home","guided","knowledge","chapters","help","plus"]);
function openView(view, focus=true){
 if(!views.has(view))return;
 document.querySelectorAll("[data-panel]").forEach(p=>p.hidden=p.dataset.panel!==view);
 document.querySelectorAll("[data-view]").forEach(b=>{if(b.dataset.view===view||(view==="guided"&&b.dataset.view==="home")||(view==="help"&&b.dataset.view==="home"))b.setAttribute("aria-current","page");else b.removeAttribute("aria-current")});
 if(focus){const p=document.querySelector('[data-panel="'+view+'"]');const heading=p?.querySelector("h1,h2");if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true})}window.scrollTo({top:0,behavior:"instant"})}
}
for(const b of document.querySelectorAll("[data-view]"))b.addEventListener("click",()=>openView(b.dataset.view));
q("start").onclick=()=>openView("guided");
q("help-door").onclick=()=>openView("help");
q("financial-chapter").onclick=()=>window.KoralifeGuided.open("financial");
q("addiction-chapter").onclick=()=>window.KoralifeGuided.open("addiction");
q("work-chapter").onclick=()=>window.KoralifeGuided.open("work");
q("help-official").onclick=()=>q("resource-home").click();
q("help-financial").onclick=()=>window.KoralifeKnowledge.openFor("financial",q("country").value);
document.querySelector(".brand").addEventListener("click",e=>{e.preventDefault();openView("home")});
openView("home",false);
})();
