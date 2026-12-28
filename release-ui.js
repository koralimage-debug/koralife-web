"use strict";
(()=>{
 const $=id=>document.getElementById(id);
 function openHelp(){
   if(window.KoralifeHelp)window.KoralifeHelp();
 }
 function addDialogHelp(dialog){
   if(!dialog||dialog.id==="human"||dialog.id==="welcome"||dialog.id==="live-call")return;
   if(dialog.querySelector("[data-dialog-urgent]"))return;
   const body=dialog.querySelector(".dialog-body")||dialog;
   const b=document.createElement("button");
   b.type="button";b.className="dialog-urgent";b.dataset.dialogUrgent="";
   b.textContent="Free urgent help";
   const head=body.querySelector(":scope > .dialog-head");
   if(head)head.after(b);else body.prepend(b);
 }
 document.querySelectorAll("dialog").forEach(addDialogHelp);
 new MutationObserver(records=>{
   for(const record of records)for(const node of record.addedNodes){
     if(node.nodeType!==1)continue;
     if(node.matches("dialog"))addDialogHelp(node);
     node.querySelectorAll?.("dialog").forEach(addDialogHelp);
   }
 }).observe(document.body,{childList:true,subtree:true});

 document.addEventListener("click",e=>{
   const b=e.target.closest?.("[data-urgent-open],[data-dialog-urgent]");
   if(!b)return;
   e.preventDefault();
   openHelp();
 });

 function editable(e){
   if(!e||e.nodeType!==1)return false;
   if(e.isContentEditable||e.tagName==="TEXTAREA"||e.tagName==="SELECT")return true;
   return e.tagName==="INPUT"&&!["button","submit","reset","checkbox","radio","range","color","file","image","hidden"].includes(e.type);
 }
 let timer=null;
 function viewport(){
   const v=window.visualViewport;
   return {top:v?v.offsetTop:0,bottom:v?v.offsetTop+v.height:window.innerHeight,height:v?v.height:window.innerHeight};
 }
 function keepFormVisible(){
   const e=document.activeElement;
   if(!editable(e)){document.body.classList.remove("form-editing");return;}
   document.body.classList.add("form-editing");
   if(!window.matchMedia("(max-width:900px)").matches)return;
   // Native apps provide their own keyboard positioning and action toolbar.
   if(window.KoralifeNative)return;
   // The testimony form has its own stable keyboard positioning.
   if(e.closest("#testimony-form"))return;
   const v=viewport();
   const dialog=e.closest("dialog");
   const form=e.closest("form,fieldset,.live-memory")||dialog;
   const scroller=dialog||document.scrollingElement||document.documentElement;
   const nav=document.querySelector(".main-nav");
   let top=v.top+12;
   if(!dialog&&nav){
     const n=nav.getBoundingClientRect();
     if(n.bottom>0&&n.top<=v.top+100)top=Math.max(top,n.bottom+8);
   }
   const bottom=v.bottom-12;
   const r=e.getBoundingClientRect();
   let submit=null;
   if(form){
     const candidates=[...form.querySelectorAll('button[type="submit"],button.primary,#continue,#live-call-start')].filter(x=>x.getClientRects().length&&!x.hidden);
     submit=candidates.find(x=>e.compareDocumentPosition(x)&Node.DOCUMENT_POSITION_FOLLOWING)||candidates[0]||null;
   }
   let delta=0;
   if(r.top<top)delta=r.top-top;
   else if(r.bottom>bottom)delta=Math.min(r.bottom-bottom,r.top-top);
   if(submit){
    const sr=submit.getBoundingClientRect();
    // Keep the field and its completion control together whenever both fit.
    if(sr.bottom>r.top&&sr.bottom-r.top<=bottom-top){
      if(sr.bottom-delta>bottom)delta=sr.bottom-bottom;
    }
   }
   if(Math.abs(delta)>1){
     if(dialog)dialog.scrollTop+=delta;
     else window.scrollBy({top:delta,behavior:"instant"});
   }
 }
 function schedule(){
   clearTimeout(timer);
   timer=setTimeout(keepFormVisible,120);
 }
 document.addEventListener("focusin",e=>{
   if(editable(e.target)){document.body.classList.add("form-editing");schedule();}
 });
 document.addEventListener("focusout",()=>setTimeout(()=>{
   if(!editable(document.activeElement))document.body.classList.remove("form-editing");
 },0));
 if(window.visualViewport){
   const update=()=>{
     const v=window.visualViewport;
     const height=Math.round(v.height)+"px";
     if(document.documentElement.style.getPropertyValue("--visible-height")===height)return;
     document.documentElement.style.setProperty("--visible-height",height);
     document.body.classList.toggle("keyboard-open",editable(document.activeElement)&&v.height<window.innerHeight-100);
     schedule();
   };
   window.visualViewport.addEventListener("resize",update);
 }
 window.addEventListener("resize",schedule);

 // Label the daily prayer with the tradition selected by the listener.
 const companion=$("daily-prayer-companion");
 function labelCompanion(){
   const root=$("daily-prayer-companion");if(!root)return;
   const selects=[...root.querySelectorAll("select")];
   const faith=selects.find(s=>[...s.options].some(o=>o.value==="muslim")&&[...s.options].some(o=>o.value==="christian"));
   let note=root.querySelector("#companion-tradition");
   if(!note){
     note=document.createElement("p");note.id="companion-tradition";note.className="tiny prayer-tradition";
     const h=root.querySelector("h2");
     if(h)h.after(note);else root.prepend(note);
   }
   const names={christian:"Christianity",muslim:"Islam",jewish:"Judaism",hindu:"Hinduism",buddhist:"Buddhism",sikh:"Sikhism",other:"Interfaith"};
   const text=(faith&&names[faith.value]?names[faith.value]+" · ":"")+"Optional prayer. Faith is always your choice.";
   if(note.textContent!==text)note.textContent=text;
 }
 if(companion){
   labelCompanion();
   companion.addEventListener("change",()=>setTimeout(labelCompanion,0));
   new MutationObserver(()=>{if(!companion.querySelector("#companion-tradition"))labelCompanion();}).observe(companion,{childList:true});
 }
})();
