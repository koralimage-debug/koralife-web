"use strict";
(()=>{
const q=id=>document.getElementById(id),consent=q("plus-optin"),sample=q("plus-sample"),checkin=q("plus-checkin"),step=q("plus-step"),saved=q("plus-saved");
let voiceActive=false;
function stopAudio(){if(voiceActive&&"speechSynthesis" in window)speechSynthesis.cancel();voiceActive=false;q("plus-listen").textContent="Hear short reflection"}
function clear(){consent.checked=false;sample.disabled=true;checkin.value="";step.value="";q("plus-save").disabled=true;saved.replaceChildren();saved.hidden=true;q("plus-delete").hidden=true}
function update(){sample.disabled=!consent.checked;q("plus-save").disabled=!(consent.checked&&checkin.value&&step.value)}
q("plus-demo").onclick=()=>{clear();q("plus-dialog").showModal()};
q("plus-close").onclick=()=>q("plus-dialog").close();
q("plus-dialog").addEventListener("close",()=>{clear();stopAudio()});
consent.onchange=()=>{if(!consent.checked)clear();update()};
checkin.onchange=step.onchange=update;
q("plus-save").onclick=()=>{if(!consent.checked||!checkin.value||!step.value)return;const head=document.createElement("h3"),p=document.createElement("p");head.textContent="Your sample plan";p.textContent=checkin.selectedOptions[0].textContent+" · "+step.selectedOptions[0].textContent;saved.replaceChildren(head,p);saved.hidden=false;q("plus-delete").hidden=false};
q("plus-delete").onclick=clear;
q("plus-listen").onclick=()=>{
 if(voiceActive){stopAudio();return}
 if(!("speechSynthesis" in window)){q("plus-audio-status").textContent="On-device voice is unavailable. Read the reflection above.";return}
 const voice=speechSynthesis.getVoices().find(v=>v.localService&&/^en([-_]|$)/i.test(v.lang));if(!voice){q("plus-audio-status").textContent="No on-device English voice is available. Read the reflection above.";return}
 const u=new SpeechSynthesisUtterance(q("plus-reflection").textContent);u.voice=voice;u.rate=.85;u.onend=u.onerror=stopAudio;voiceActive=true;q("plus-listen").textContent="Stop reflection";speechSynthesis.speak(u)
};
document.addEventListener("visibilitychange",()=>{if(document.hidden){stopAudio();clear()}});
window.addEventListener("pagehide",()=>{clear();stopAudio()});
})();
