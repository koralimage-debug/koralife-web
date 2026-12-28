"use strict";
(function(root){
const books={
 Jn:"J"+"ohn",Ps:"Psalm",Psa:"Psalms",Matt:"Matthew",Mt:"Matthew",Mk:"Mark",Lk:"Luke",
 Rom:"Romans",Phil:"Philippians",Isa:"Isaiah",Jer:"Jeremiah",Prov:"Proverbs",Lam:"Lamentations",
 Gal:"Galatians",Eph:"Ephesians",Col:"Colossians",Cor:"Corinthians",Pet:"Peter",Thess:"Thessalonians",
 Tim:"Timothy",Heb:"Hebrews",Jas:"James",Rev:"Revelation",Gen:"Genesis",Exod:"Exodus",Ex:"Exodus",
 Deut:"Deuteronomy",Josh:"Joshua",Mic:"Micah",Zeph:"Zephaniah",Nah:"Nahum",Eccl:"Ecclesiastes",
 Num:"Numbers",Lev:"Leviticus",Hab:"Habakkuk",Zech:"Zechariah",Mal:"Malachi",Dan:"Daniel",
 Ezek:"Ezekiel",Hos:"Hosea",Neh:"Nehemiah",Chr:"Chronicles",Sam:"Samuel",Kgs:"Kings"
};
const localized={
 es:{Jn:"Juan",Ps:"Salmos",Matt:"Mateo",Rom:"Romanos",Phil:"Filipenses",Isa:"Isaías",Jer:"Jeremías",Prov:"Proverbios",Lam:"Lamentaciones",Gal:"Gálatas",Eph:"Efesios",Col:"Colosenses",Cor:"Corintios",Pet:"Pedro",Thess:"Tesalonicenses",Tim:"Timoteo",Heb:"Hebreos",Jas:"Santiago",Gen:"Génesis",Josh:"Josué",Mic:"Miqueas",Zeph:"Sofonías",Nah:"Nahúm",Deut:"Deuteronomio",Exod:"Éxodo",Mk:"Marcos",Lk:"Lucas",Rev:"Apocalipsis",Eccl:"Eclesiastés",Num:"Números"},
 fr:{Jn:"Jean",Ps:"Psaume",Matt:"Matthieu",Rom:"Romains",Phil:"Philippiens",Isa:"Ésaïe",Jer:"Jérémie",Prov:"Proverbes",Lam:"Lamentations",Gal:"Galates",Eph:"Éphésiens",Col:"Colossiens",Cor:"Corinthiens",Pet:"Pierre",Thess:"Thessaloniciens",Tim:"Timothée",Heb:"Hébreux",Jas:"Jacques",Gen:"Genèse",Josh:"Josué",Mic:"Michée",Zeph:"Sophonie",Nah:"Nahum",Deut:"Deutéronome",Exod:"Exode",Mk:"Marc",Lk:"Luc",Rev:"Apocalypse",Eccl:"Ecclésiaste",Num:"Nombres"},
 pt:{Jn:"João",Ps:"Salmo",Matt:"Mateus",Rom:"Romanos",Phil:"Filipenses",Isa:"Isaías",Jer:"Jeremias",Prov:"Provérbios",Lam:"Lamentações",Gal:"Gálatas",Eph:"Efésios",Col:"Colossenses",Cor:"Coríntios",Pet:"Pedro",Thess:"Tessalonicenses",Tim:"Timóteo",Heb:"Hebreus",Jas:"Tiago",Gen:"Gênesis",Josh:"Josué",Mic:"Miqueias",Zeph:"Sofonias",Nah:"Naum",Deut:"Deuteronômio",Exod:"Êxodo",Mk:"Marcos",Lk:"Lucas",Rev:"Apocalipse",Eccl:"Eclesiastes",Num:"Números"}
};
function clean(s){return String(s||"").replace(/\s+/g," ").trim();}
function sentence(s,lang){
 s=clean(s).replace(/^[“”"]+|[“”"]+$/g,"").trim();
 if(!s)return "";
 if(lang==="en")s=s[0].toUpperCase()+s.slice(1);
 if(!/[.!?。؟۔…]["'’”)]*$/.test(s))s=s.replace(/[,;:،]+$/,"")+".";
 return s;
}
const translations={
 es:{Numbers:"Números",Jeremiah:"Jeremías",Psalms:"Salmos",Psalm:"Salmo","Bhagavad Gita":"Bhagavad Gita","Buddhist teaching on impermanence":"Enseñanza budista sobre la impermanencia","Universal spiritual reflection":"Reflexión espiritual universal"},
 fr:{Numbers:"Nombres",Jeremiah:"Jérémie",Psalms:"Psaumes",Psalm:"Psaume","Buddhist teaching on impermanence":"Enseignement bouddhiste sur l’impermanence","Universal spiritual reflection":"Réflexion spirituelle universelle"},
 pt:{Numbers:"Números",Jeremiah:"Jeremias",Psalms:"Salmos",Psalm:"Salmo","Buddhist teaching on impermanence":"Ensinamento budista sobre a impermanência","Universal spiritual reflection":"Reflexão espiritual universal"},
 ar:{Numbers:"العدد",Jeremiah:"إرميا",Psalms:"المزامير",Psalm:"مزمور","Bhagavad Gita":"بهاغافاد غيتا","Buddhist teaching on impermanence":"تعليم بوذي عن عدم الدوام","Universal spiritual reflection":"تأمل روحي عالمي"},
 yo:{"Universal spiritual reflection":"Ìrònlè àgbáyé","Buddhist teaching on impermanence":"Ẹ̀kọ́ Buddhist nípa àìdúró"},
 ha:{"Universal spiritual reflection":"Tunanin ruhaniya ga kowa","Buddhist teaching on impermanence":"Koyarwar Buddha game da sauyi"},
 ig:{"Universal spiritual reflection":"Ntụgharị uche mmụọ nke onye ọ bụla","Buddhist teaching on impermanence":"Nkuzi Buddhist banyere mgbanwe"}
};
function citation(ref,lang){
 let c=clean(String(ref||"").split("·")[0]).replace(/s*((?:excerpt|excerpts))s*/ig,"").trim();
 if(!c)return "";
 const tr=translations[lang]||{};
 for(const k of Object.keys(tr).sort((x,y)=>y.length-x.length)){
   if(c===k||c.startsWith(k+" ")){c=tr[k]+c.slice(k.length);break;}
 }
 c=c.replace(/\b([1-3]\s+)?([A-Z][A-Za-z]*)\.?(?=\s+\d)/g,(all,num,book)=>{
   const expanded=(localized[lang]&&localized[lang][book])||((lang==="en")?books[book]:null);
   const name=expanded||book;
   if(num){
     const ordinal={en:["","First","Second","Third"],es:["","Primera de","Segunda de","Tercera de"],fr:["","Première","Deuxième","Troisième"],pt:["","Primeira","Segunda","Terceira"]}[lang];
     return (ordinal?ordinal[Number(num.trim())]:num.trim())+" "+name;
   }
   return name;
 });
 const words={
  en:["chapter","verse","verses","to"],es:["capítulo","versículo","versículos","al"],
  fr:["chapitre","verset","versets","à"],pt:["capítulo","versículo","versículos","a"],
  ar:["","الآية","الآيات","إلى"],yo:["orí","ẹsẹ","àwọn ẹsẹ","sí"],ig:["isi","amaokwu","amaokwu","ruo"],ha:["babi","aaya","ayoyi","zuwa"]
 }[lang]||["chapter","verse","verses","to"];
 if(/^(Qur’an|Qur'an|Quran|Corán|Coran|Alcorão|القرآن|Al-Kurani|Koran)\b/.test(c)){
   if(lang==="en")words[0]="surah";
   if(lang==="ar"){words[0]="سورة";}
 }
 c=c.replace(/(\d+)\s*[:：]\s*(\d+)(?:\s*[-–]\s*(\d+))?/g,(_,ch,v,v2)=>
   (words[0]?words[0]+" ":"")+ch+", "+(v2?words[2]:words[1])+" "+v+(v2?" "+words[3]+" "+v2:""));
 if(lang==="en")c=c.replace(/(\d+)\.(\d+)\.(\d+)/,"$1, $2, $3");
 return sentence(c,lang);
}
function compose(data){
 const lang=data.lang||"en";
 if(data.prayer===undefined)return clean(data.text);
 const first=[sentence(data.scripture,lang),citation(data.ref,lang)].filter(Boolean).join(" ");
 return first+' <break time="1.0s" /> '+clean(data.prayer);
}
function hash(s){
 let a=2166136261,b=5381;
 for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,16777619)>>>0;b=(Math.imul(b,33)^c)>>>0;}
 return a.toString(16).padStart(8,"0")+b.toString(16).padStart(8,"0");
}
function key(data,voice){
 const content=data.prayer===undefined?clean(data.text):[clean(data.scripture),clean(data.ref),clean(data.prayer)].join("|");
 return hash((data.lang||"en")+"|"+voice+"|"+content);
}
root.KoralifeVoiceText={compose,citation,key,clean};
if(typeof module!=="undefined"&&module.exports)module.exports=root.KoralifeVoiceText;
})(typeof window!=="undefined"?window:globalThis);


// Koralife shared voice player
"use strict";
(()=>{
const T=window.KoralifeVoiceText;
const manifest=window.KoralifeVoiceManifest||{clips:{}};
const endpoint=location.hostname==="koralife-staging.onrender.com"?"/api/tts":"https://koralife-staging.onrender.com/api/tts";
const messages={
 en:{preparing:"Preparing voice...",stop:"Stop",unavailable:"This voice recording is not available right now. You can read the words above, or tap Click to pray to pray live with Maya or Leo.",retry:"Tap again to play",read:"Read by"},
 es:{preparing:"Preparando la voz...",stop:"Detener",unavailable:"Esta grabación no está disponible en este momento. Puedes leer las palabras de arriba o pulsar Pulsa para orar para orar en vivo con Maya o Leo.",retry:"Toca de nuevo para escuchar",read:"Leído por"},
 fr:{preparing:"Préparation de la voix...",stop:"Arrêter",unavailable:"Cet enregistrement n’est pas disponible pour le moment. Vous pouvez lire le texte ci-dessus ou appuyer sur Appuyer pour prier afin de prier en direct avec Maya ou Leo.",retry:"Appuyez à nouveau pour écouter",read:"Lu par"},
 pt:{preparing:"Preparando a voz...",stop:"Parar",unavailable:"Esta gravação não está disponível neste momento. Pode ler as palavras acima ou tocar em Toque para orar para orar ao vivo com Maya ou Leo.",retry:"Toque novamente para ouvir",read:"Lido por"},
 ar:{preparing:"جارٍ تحضير الصوت...",stop:"إيقاف",unavailable:"هذا التسجيل الصوتي غير متاح الآن. يمكنك قراءة الكلمات أعلاه أو الضغط على زر الصلاة للتحدث مباشرة مع مايا أو ليو.",retry:"اضغط مرة أخرى للاستماع",read:"بصوت"},
 yo:{preparing:"A ń pèsè ohùn...",stop:"Dúró",unavailable:"Ohùn yìí kò sí lọ́wọ́lọ́wọ́. Ẹ lè ka àwọn ọ̀rọ̀ tó wà lókè, tàbí tẹ bọ́tìnì àdúrà láti bá Maya tàbí Leo gbàdúrà.",retry:"Tẹ̀ ẹ́ lẹ́ẹ̀kan sí i",read:"Ohùn"},
 ha:{preparing:"Ana shirya murya...",stop:"Tsaya",unavailable:"Wannan rikodin murya ba ya samuwa a yanzu. Za ka iya karanta kalmomin da ke sama, ko ka danna Danna don addu'a don yin addu'a kai tsaye da Maya ko Leo.",retry:"Sake dannawa don saurare",read:"Mai karatu:"},
 ig:{preparing:"Ana akwado olu...",stop:"Kwụsị",unavailable:"Olu a adịghị ugbu a. Ị nwere ike ịgụ okwu ndị dị n'elu, ma ọ bụ pịa bọtịnụ ekpere ka gị na Maya ma ọ bụ Leo kpee ekpere.",retry:"Pịa ọzọ ka ị nụrụ",read:"Olu"}
};
let current=null;
const dynamicCache=new Map();
const msg=lang=>messages[lang]||messages.en;
function lookup(data,voice){return manifest.clips[T.key(data,voice)]||null;}
function dailyVoice(day){return Number(day)%2===1?"Leo":"Maya";}
function topicalVoice(faith,theme){
 const lib=window.KoralifePrayerLibrary;
 const ti=Math.max(0,lib.themes.findIndex(t=>t.id===theme));
 const fi=Math.max(0,lib.faiths.findIndex(f=>f.id===faith));
 return (ti+fi)%2===0?"Leo":"Maya";
}
function musicStop(){if(window.KoralifeSoftMusic)window.KoralifeSoftMusic.stop();}
function musicStart(s){
 if(!s||current!==s||!s.audio||s.audio.paused)return;
 if(s.data.faith!=="muslim"&&s.data.faith!=="islam"&&s.opts.music!==false&&window.KoralifeSoftMusic&&window.KoralifeSoftMusic.enabled(s.data.faith||"other")){
   if(!s.musicPlaying){window.KoralifeSoftMusic.start();s.musicPlaying=true;}
 }
}
function pauseMusic(s){if(s&&s.musicPlaying){s.musicPlaying=false;musicStop();}}
function noteFor(s){
 const b=s.opts.button;
 if(!b)return null;
 let anchor=b.closest(".prayer-listen-row")||b;
 let n=anchor.nextElementSibling;
 if(!n||!n.classList.contains("voice-status")){
   n=document.createElement("p");n.className="tiny muted voice-status";n.setAttribute("role","status");n.setAttribute("aria-live","polite");
   anchor.insertAdjacentElement("afterend",n);
 }
 return n;
}
function setNote(s,text){
 if(s.opts.onStatus){s.opts.onStatus(text);return;}
 const n=noteFor(s);if(n){n.textContent=text;n.hidden=!text;}
}
function finish(s,unavailable=false){
 if(!s||current!==s)return;
 current=null;
 clearTimeout(s.timer);
 if(s.controller)s.controller.abort();
 if(s.audio){
   const a=s.audio;
   a.onended=a.onerror=a.onplaying=a.onpause=a.onwaiting=null;
   a.pause();a.removeAttribute("src");
   try{a.load();}catch{}
   if(a.parentNode)a.remove();
 }
 if(s.objectUrl)URL.revokeObjectURL(s.objectUrl);
 pauseMusic(s);
 if(s.opts.button){s.opts.button.textContent=s.opts.label;s.opts.button.removeAttribute("aria-busy");}
 if(unavailable){
   const text=s.opts.unavailable||msg(s.data.lang).unavailable;
   setNote(s,text);
 }else setNote(s,"");
 if(s.opts.onEnd)s.opts.onEnd(unavailable);
}
function stop(){if(current)finish(current);}
function stopOthers(){
 try{if(typeof window.KoralifeStopLegacyAudio==="function")window.KoralifeStopLegacyAudio();}catch{}
}
function payload(data,voice){
 const p={lang:data.lang||"en",voice};
 if(data.prayer!==undefined){p.scripture=T.clean(data.scripture);p.ref=T.clean(data.ref);p.prayer=T.clean(data.prayer);}
 else p.text=T.clean(data.text);
 return p;
}
function silentWav(){
 // A very short silent WAV unlocks the same audio element on iOS during the tap.
 const bytes=new Uint8Array(46),v=new DataView(bytes.buffer);
 const put=(o,s)=>{for(let i=0;i<s.length;i++)bytes[o+i]=s.charCodeAt(i);};
 put(0,"RIFF");v.setUint32(4,38,true);put(8,"WAVE");put(12,"fmt ");v.setUint32(16,16,true);
 v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,16000,true);
 v.setUint16(32,2,true);v.setUint16(34,16,true);put(36,"data");v.setUint32(40,2,true);
 return URL.createObjectURL(new Blob([bytes],{type:"audio/wav"}));
}
function play(data,voice,opts){
 if(window.KoralifeRadio&&window.KoralifeRadio.state().playing)window.KoralifeRadio.pause();
 const b=opts.button;
 if(current&&current.opts.button===b){stop();return;}
 stop();stopOthers();musicStop();
 data={...data,lang:data.lang||"en"};
 const s={data,voice,opts,audio:null,musicPlaying:false,controller:null,objectUrl:null,timer:null};
 current=s;
 setNote(s,"");
 const clip=lookup(data,voice);
 const a=new Audio();s.audio=a;
 a.id="koralife-voice-audio";a.preload="auto";a.controls=!!opts.controls;
 a.setAttribute("playsinline","");
 a.setAttribute("data-voice",voice);
 a.setAttribute("aria-label",(voice==="Leo"?"Leo":"Maya")+" — "+(data.prayer!==undefined?"prayer":"reflection"));
 if(opts.container)opts.container.insertAdjacentElement("afterend",a);
 if(b){b.textContent=opts.stopLabel||msg(data.lang).stop;}
 let unlocking=false;
 a.onplaying=()=>{
   if(current!==s||unlocking)return;
   clearTimeout(s.timer);
   if(b){b.textContent=opts.stopLabel||msg(data.lang).stop;b.removeAttribute("aria-busy");}
   setNote(s,"");
   musicStart(s);
   if(opts.onPlaying)opts.onPlaying();
 };
 a.onpause=()=>{if(current!==s||unlocking)return;pauseMusic(s);if(opts.onPause)opts.onPause();};
 a.onwaiting=()=>{if(current===s&&!unlocking)pauseMusic(s);};
 a.onended=()=>{if(current===s&&!unlocking)finish(s);};
 a.onerror=()=>{if(current===s&&!unlocking)finish(s,true);};
 const start=src=>{
   if(current!==s)return;
   a.src=src;
   let p;
   try{p=a.play();}catch(e){finish(s,true);return;}
   if(p&&p.catch)p.catch(e=>{
     if(current!==s)return;
     if(e&&e.name==="NotAllowedError"&&b){
       // Some mobile browsers require another tap after a network fetch.
       clearTimeout(s.timer);
       b.textContent=msg(data.lang).retry;b.removeAttribute("aria-busy");
       setNote(s,msg(data.lang).retry);
       s.retry=()=>{b.textContent=opts.stopLabel||msg(data.lang).stop;start(src);};
     }else finish(s,true);
   });
 };
 if(clip){start(clip.file);return;}
 if(b){b.textContent=msg(data.lang).preparing;b.setAttribute("aria-busy","true");}
 setNote(s,msg(data.lang).preparing);
 // Unlock audio context and element synchronously within the user's gesture.
 if(opts.music!==false&&window.KoralifeSoftMusic&&window.KoralifeSoftMusic.unlock)window.KoralifeSoftMusic.unlock();
 unlocking=true;
 const silent=silentWav();
 try{
   a.src=silent;
   const p=a.play();
   const done=()=>{URL.revokeObjectURL(silent);};
   if(p&&p.then)p.then(done,done);else done();
 }catch{URL.revokeObjectURL(silent);}
 s.controller=new AbortController();
 s.timer=setTimeout(()=>{if(current===s)finish(s,true);},20000);
 const k=T.key(data,voice);
 const load=dynamicCache.has(k)?Promise.resolve(dynamicCache.get(k)):fetch(endpoint,{
   method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload(data,voice)),
   credentials:"omit",signal:s.controller.signal
 }).then(async r=>{
   if(!r.ok)throw new Error("voice unavailable");
   if(!String(r.headers.get("content-type")||"").toLowerCase().includes("audio/mpeg"))throw new Error("invalid audio");
   const blob=await r.blob();
   if(!blob.size)throw new Error("empty audio");
   if(dynamicCache.size>=12)dynamicCache.delete(dynamicCache.keys().next().value);
   dynamicCache.set(k,blob);
   return blob;
 });
 load.then(blob=>{
   if(current!==s)return;
   clearTimeout(s.timer);
   a.pause();unlocking=false;
   s.objectUrl=URL.createObjectURL(blob);
   start(s.objectUrl);
 }).catch(()=>{if(current===s)finish(s,true);});
}
function toggle(data,voice,opts){
 if(current&&current.opts.button===opts.button&&current.retry){const retry=current.retry;current.retry=null;retry();return;}
 play(data,voice,opts);
}
function toggleMusic(faith){
 const m=window.KoralifeSoftMusic;if(!m||faith==="muslim"||faith==="islam")return;
 const on=m.enabled(faith);m.setPref(!on);
 if(on){musicStop();if(current)current.musicPlaying=false;}
 else if(current)musicStart(current);
 document.querySelectorAll(".prayer-music-toggle").forEach(btn=>{
   const f=btn.dataset.faith||faith;
   const enabled=m.enabled(f);
   btn.setAttribute("aria-pressed",String(enabled));
   if(btn.dataset.onLabel)btn.textContent=enabled?btn.dataset.onLabel:btn.dataset.offLabel;
 });
}
function label(container,voice,lang){
 const p=document.createElement("p");p.className="tiny muted prayer-voice-label";
 const names={Maya:lang==="ar"?"مايا":"Maya",Leo:lang==="ar"?"ليو":"Leo"};
 p.textContent=msg(lang).read+" "+names[voice];
 container.append(p);return p;
}
document.addEventListener("click",e=>{
 const t=e.target;if(!t||!t.closest)return;
 if(t.closest("[data-live-guide]")){stop();}
 else if(t.closest("[data-view],[data-voice-preview]")){stop();if(!(window.KoralifeRadio&&window.KoralifeRadio.state().playing&&t.closest("[data-view]")))musicStop();}
},true);
document.addEventListener("visibilitychange",()=>{if(document.hidden){stop();}});
window.addEventListener("pagehide",()=>{stop();musicStop();});
document.addEventListener("play",e=>{
 const a=e.target;
 if(current&&a&&a!==current.audio&&a.tagName==="AUDIO")stop();
},true);
window.KoralifeVoice={toggle,play,stop,lookup,dailyVoice,topicalVoice,toggleMusic,label,payload,
 active:()=>current?{button:current.opts.button,voice:current.voice,audio:current.audio,faith:current.data.faith}:null,
 stopFor(button){if(current&&(!button||current.opts.button===button))stop();}};

function mountHome(){
 const doors=document.querySelector(".door-grid");
 if(!doors||document.getElementById("home-reflection"))return;
 const text="Take a moment to notice where you are. You do not have to solve every difficulty at once. Let yourself pause, and when you are ready, choose one kind, manageable action. You can ask a trusted person for help.";
 const data={text,lang:"en",faith:"other"};
 if(!lookup(data,"Maya"))return;
 const card=document.createElement("div");card.id="home-reflection";card.className="home-reflection";
 const h=document.createElement("h3");h.textContent="A quiet moment";
 const p=document.createElement("p");p.textContent=text;
 const row=document.createElement("div");row.className="prayer-listen-row";
 const b=document.createElement("button");b.type="button";b.id="home-reflection-listen";b.className="secondary prayer-listen-btn";b.textContent="Listen to reflection";
 b.onclick=()=>toggle(data,"Maya",{button:b,label:"Listen to reflection",stopLabel:"Stop",unavailable:"This voice recording is not available right now. You can read the reflection above, or talk live with Maya or Leo."});
 row.append(b);card.append(h,p,row);
 const parent=doors.closest("section");parent.append(card);
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mountHome);else mountHome();
})();
