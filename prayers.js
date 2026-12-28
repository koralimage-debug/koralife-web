"use strict";
(()=>{
const lib=window.KoralifePrayerLibrary;
if(!lib)return;
const langMap={English:"en",Spanish:"es",French:"fr",Portuguese:"pt",Arabic:"ar",Yoruba:"yo",Igbo:"ig"};
const topicTheme={marriage:"family",family:"family",singleparent:"family",work:"guidance",change:"gratitude",confidence:"peace",loss:"grief",illness:"healing",distress:"peace",financial:"guidance",addiction:"addiction"};
let audioEl=null, audioBtn=null;
function stopLibraryAudio(){
 if(audioEl){const a=audioEl;audioEl=null;a.onended=a.onerror=null;a.pause();a.removeAttribute("src");a.load()}
 if(audioBtn){audioBtn.textContent="Listen / Read aloud";audioBtn=null}
}
function audioFor(faith,lang,theme){
 return lib.audio[faith+"-"+lang+"-"+theme]||"";
}
function playLibraryAudio(button,file){
 if(audioEl){stopLibraryAudio();return}
 const a=new Audio();audioEl=a;audioBtn=button;
 a.preload="auto";a.setAttribute("aria-label","Prayer read in a deep studio voice");
 a.onended=()=>{if(audioEl===a)stopLibraryAudio()};
 a.onerror=()=>{if(audioEl===a){stopLibraryAudio();button.textContent="Prayer audio unavailable. You can read the prayer above."}};
 button.textContent="Stop";
 a.src=file;
 const p=a.play();if(p&&p.catch)p.catch(()=>{if(audioEl===a){stopLibraryAudio();button.textContent="Prayer audio unavailable. You can read the prayer above."}});
}
function entry(faith,lang,theme){
 return lib.entries[faith]&&lib.entries[faith][lang]&&lib.entries[faith][lang][theme];
}
function fillSelect(sel,items){
 sel.replaceChildren(...items.map(it=>{const o=document.createElement("option");o.value=it.id;o.textContent=it.title;return o}));
}
function renderLibrary(){
 const faith=document.getElementById("prayer-faith").value;
 const lang=document.getElementById("prayer-language").value;
 const theme=document.getElementById("prayer-theme").value;
 const box=document.getElementById("prayer-library-result");
 const data=entry(faith,lang,theme);
 box.replaceChildren();
 box.dir=lang==="ar"?"rtl":"ltr";
 if(!data){box.textContent="Choose a faith, a language, and a prayer.";return}
 const title=document.createElement("h3");
 title.textContent=(lib.themes.find(t=>t.id===theme)||{}).title||"Prayer";
 const passage=document.createElement("p");
 passage.className="prayer-scripture";
 passage.textContent="\u201c"+data.scripture+"\u201d \u2014 "+data.ref;
 const prayer=document.createElement("p");
 prayer.textContent=data.prayer;
 box.append(title,passage);
 if(data.url){
  const a=document.createElement("a");a.href=data.url;a.target="_blank";a.rel="noopener noreferrer";a.textContent="Open this passage";box.append(a);
 }
 box.append(prayer);
 const file=audioFor(faith,lang,theme);
 const row=document.createElement("div");row.className="prayer-listen-row";
 const hear=document.createElement("button");hear.type="button";hear.className="secondary prayer-listen-btn";hear.id="library-hear-prayer";hear.textContent="Listen / Read aloud";
 hear.onclick=()=>{
  if(file){playLibraryAudio(hear,file); if(window.KoralifeSoftMusic&&window.KoralifeSoftMusic.enabled(faith)&&hear.textContent!=="Listen / Read aloud") window.KoralifeSoftMusic.start(); return;}
  if(!("speechSynthesis" in window)) return;
  if(speechSynthesis.speaking){speechSynthesis.cancel(); hear.textContent="Listen / Read aloud"; if(window.KoralifeSoftMusic) window.KoralifeSoftMusic.stop(); return;}
  const u=new SpeechSynthesisUtterance((data.scripture||"")+". "+(data.prayer||""));
  u.lang={en:"en-US",es:"es-ES",fr:"fr-FR",pt:"pt-BR",ar:"ar-SA",yo:"yo-NG",ig:"ig-NG"}[lang]||"en-US";
  hear.textContent="Stop";
  u.onend=u.onerror=()=>{hear.textContent="Listen / Read aloud"; if(window.KoralifeSoftMusic) window.KoralifeSoftMusic.stop();};
  if(window.KoralifeSoftMusic&&window.KoralifeSoftMusic.enabled(faith)) window.KoralifeSoftMusic.start();
  speechSynthesis.speak(u);
 };
 row.append(hear);
 const music=document.createElement("button");music.type="button";music.className="secondary prayer-music-toggle";
 const paint=()=>{const on=window.KoralifeSoftMusic?window.KoralifeSoftMusic.enabled(faith):faith!=="muslim"; music.textContent=on?"Soft music: On":"Soft music: Off"; music.setAttribute("aria-pressed",String(on));};
 paint();
 music.onclick=()=>{if(!window.KoralifeSoftMusic)return; const on=window.KoralifeSoftMusic.enabled(faith); window.KoralifeSoftMusic.setPref(!on); if(on) window.KoralifeSoftMusic.stop(); paint();};
 row.append(music);
 box.append(row);
 if(faith==="muslim"){const note=document.createElement("p");note.className="tiny muted prayer-music-note";note.textContent="Pure voice is the default for Islamic prayers. You can turn soft music on anytime.";box.append(note);}
 const live=document.createElement("div");live.className="pray-live-row";
 ["Maya","Daniel"].forEach(guide=>{
  const src=[...document.querySelectorAll("[data-live-guide]")].find(el=>el.getAttribute("data-live-guide")===guide&&!el.hasAttribute("data-pray-live"));
  const b=document.createElement("button");b.type="button";b.className="secondary maya-live-link"+(guide==="Daniel"?" daniel-live-link":"");
  b.setAttribute("data-live-guide",guide);b.setAttribute("data-pray-live","1");
  if(src){b.setAttribute("data-live-agent",src.getAttribute("data-live-agent")||"");b.setAttribute("lang",src.getAttribute("lang")||lang);}
  const top=document.createElement("span");top.className="live-start-top";top.textContent="Click to pray";
  const sub=document.createElement("span");sub.className="live-start-sub";
  const langName={en:"English",es:"Español",fr:"Français",pt:"Português",ar:"العربية",yo:"Yorùbá",ig:"Igbo"}[lang]||"English";
  const shown=guide==="Daniel"?(lang==="ar"?"ليو":"Leo"):(lang==="ar"?"مايا":"Maya");
  sub.textContent=shown+" ("+langName+")";
  b.append(top,sub);
  b.addEventListener("click",()=>{
   window.KoralifePrayerIntent={faith,lang,scripture:data.scripture,ref:data.ref,prayer:data.prayer,feel:"Are you feeling better?"};
   if(window.KoralifeSoftMusic&&window.KoralifeSoftMusic.enabled(faith)) window.KoralifeSoftMusic.start();
  },true);
  live.append(b);
 });
 box.append(live);
}
function preferredLang(){
 const sel=document.getElementById("language");
 const name=sel?sel.value:"English";
 return langMap[name]||"en";
}
function mount(){
 const nav=document.querySelector(".main-nav");
 if(nav&&!document.querySelector('[data-view="prayers"]')){
  const b=document.createElement("button");b.type="button";b.dataset.view="prayers";b.textContent="Prayers";
  const plus=nav.querySelector('[data-view="plus"]');
  nav.insertBefore(b, plus||null);
  b.addEventListener("click",()=>{
   document.querySelectorAll("[data-panel]").forEach(p=>p.hidden=p.dataset.panel!=="prayers");
   document.querySelectorAll("[data-view]").forEach(x=>{if(x.dataset.view==="prayers")x.setAttribute("aria-current","page");else x.removeAttribute("aria-current")});
   const lang=document.getElementById("prayer-language");
   if(lang)lang.value=preferredLang();
   renderLibrary();
   window.scrollTo({top:0,behavior:"instant"});
  });
 }
 const main=document.getElementById("home");
 if(main&&!document.getElementById("prayer-library")){
  const section=document.createElement("section");
  section.className="section view-panel";
  section.id="prayer-library";
  section.dataset.panel="prayers";
  section.hidden=true;
  section.innerHTML='<span class="eyebrow">PRAYERS</span><h2>Prayers for what you are carrying.</h2><p class="muted">Choose a faith or tradition, a language, and a prayer. Each prayer opens with a passage from that tradition and closes in its own way. Prayer is optional and is not a substitute for care.</p><div class="prayer-controls"><label>Faith / Tradition<select id="prayer-faith"></select></label><label>Language<select id="prayer-language"></select></label><label>Prayer<select id="prayer-theme"></select></label></div><div id="prayer-library-result" class="prayer-library-result" aria-live="polite"></div><p class="tiny muted">If you are in immediate danger, use Urgent help. In the United States, call or text 988 for emotional crisis support.</p>';
  main.append(section);
  fillSelect(document.getElementById("prayer-faith"), lib.faiths);
  fillSelect(document.getElementById("prayer-language"), lib.languages);
  fillSelect(document.getElementById("prayer-theme"), lib.themes);
  document.getElementById("prayer-faith").value="christian";
  document.getElementById("prayer-language").value=preferredLang();
  document.getElementById("prayer-theme").value="peace";
  for(const id of ["prayer-faith","prayer-language","prayer-theme"]) document.getElementById(id).addEventListener("change",()=>{stopLibraryAudio();renderLibrary()});
  renderLibrary();
 }
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount);else mount();
window.KoralifePrayers={entry,audioFor,topicTheme,langMap,stopLibraryAudio,playLibraryAudio};
})();
