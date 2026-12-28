"use strict";
(()=>{
const q=id=>document.getElementById(id),consent=q("plus-optin"),sample=q("plus-sample"),checkin=q("plus-checkin"),step=q("plus-step"),saved=q("plus-saved");
let voiceActive=false;
function stopAudio(){if(voiceActive&&window.KoralifeVoice)window.KoralifeVoice.stopFor(q("plus-listen"));voiceActive=false;q("plus-listen").textContent="Hear short reflection"}
function clear(){consent.checked=false;sample.disabled=true;checkin.value="";step.value="";q("plus-save").disabled=true;saved.replaceChildren();saved.hidden=true;q("plus-delete").hidden=true}
function update(){sample.disabled=!consent.checked;q("plus-save").disabled=!(consent.checked&&checkin.value&&step.value)}
q("plus-demo").onclick=()=>{clear();q("plus-dialog").showModal()};
q("plus-close").onclick=()=>q("plus-dialog").close();
q("plus-dialog").addEventListener("close",()=>{clear();stopAudio()});
consent.onchange=()=>{if(!consent.checked)clear();update()};
checkin.onchange=step.onchange=update;
q("plus-save").onclick=()=>{if(!consent.checked||!checkin.value||!step.value)return;const head=document.createElement("h3"),p=document.createElement("p");head.textContent="Your plan";p.textContent=checkin.selectedOptions[0].textContent+" · "+step.selectedOptions[0].textContent;saved.replaceChildren(head,p);saved.hidden=false;q("plus-delete").hidden=false};
q("plus-delete").onclick=clear;
q("plus-listen").onclick=()=>{
 if(voiceActive){stopAudio();return}
 const status=q("plus-audio-status");
 const unavailable="This voice recording is not available right now. You can read the reflection above, or talk live with Maya or Leo.";
 if(!window.KoralifeVoice){status.textContent=unavailable;return}
 voiceActive=true;
 window.KoralifeVoice.toggle({text:q("plus-reflection").textContent,lang:"en",faith:"other"},"Maya",{
   button:q("plus-listen"),label:"Hear short reflection",stopLabel:"Stop reflection",music:false,unavailable,
   onStatus:t=>{status.textContent=t||"Optional recorded voice. No microphone or recording.";},
   onEnd:()=>{voiceActive=false;}
 });
};
document.addEventListener("visibilitychange",()=>{if(document.hidden){stopAudio();clear()}});
window.addEventListener("pagehide",()=>{clear();stopAudio()});
})();
