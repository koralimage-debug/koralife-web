"use strict";
(function(root){
 const FAITHS={all:"All Faiths",christian:"Christianity",muslim:"Islam",jewish:"Judaism",hindu:"Hinduism",buddhist:"Buddhism",other:"Interfaith"};
 const TOPICS={peace:"Peace & Anxiety",healing:"Healing & Health",addiction:"Recovery & Freedom",family:"Family & Relationships",gratitude:"Gratitude & New Beginnings",guidance:"Guidance & Wisdom",grief:"Grief & Comfort"};
 const BRIDGE=4;
 function buildPlaylist(manifest,studio,filter="all"){
   const prayers=[];
   const seen=new Set();
   for(const c of Object.values((manifest&&manifest.clips)||{})){
     if(!c||c.provider!=="ElevenLabs"||!c.file||seen.has(c.file))continue;
     seen.add(c.file);
     const duration=Number(c.durationSeconds);
     if(!(duration>0))continue;
     let m;
     if((m=/^topical-([a-z]+)-[a-z]+-([a-z]+)$/.exec(c.id))){
       const topic=TOPICS[m[2]]||"Prayer";
       prayers.push({id:c.id,file:c.file,voice:c.voice,faith:m[1],title:topic,topic:"Scripture & Prayer",duration,kind:"prayer"});
     }else if((m=/^daily-(\d{4})-(\d{2})-(\d{2})-(morning|night)-([a-z]+)-[a-z]+$/.exec(c.id))){
       const special=m[2]==="01"&&m[3]==="01"?"New Year's Day":m[2]==="12"&&m[3]==="31"?"New Year's Eve":m[2]==="12"&&m[3]==="25"?"Christmas":"Daily Prayer";
       prayers.push({id:c.id,file:c.file,voice:c.voice,faith:m[5],title:special+" · "+(m[4]==="morning"?"Morning":"Night"),topic:"Scripture & Prayer",duration,kind:"prayer"});
     }else{
       prayers.push({id:c.id,file:c.file,voice:c.voice,faith:"other",title:"A quiet moment",topic:"Guided reflection",duration,kind:"reflection"});
     }
   }
   const featured=(studio||[]).filter(c=>c&&c.file&&(c.kind==="song"||c.kind==="jingle"));
   const reflections=(studio||[]).filter(c=>c&&c.file&&!seen.has(c.file)&&c.kind!=="song"&&c.kind!=="jingle");
   const all=[];
   let r=0;
   prayers.forEach((p,i)=>{
     all.push(p);
     if((i+1)%2===0&&r<reflections.length)all.push(reflections[r++]);
   });
   while(r<reflections.length)all.push(reflections[r++]);
   const jingles=featured.filter(c=>c.kind==="jingle");
   const songs=featured.filter(c=>c.kind==="song");
   let woven=all;
   if(jingles.length||songs.length){
     woven=[];
     let j=0,k=0,segment=0;
     const addJingle=()=>{if(jingles.length)woven.push(jingles[j++%jingles.length]);};
     const addSong=()=>{if(songs.length)woven.push(songs[k++%songs.length]);};
     all.forEach((t,i)=>{
       woven.push(t);
       const n=i+1;
       if(n===2||(n>2&&(n-2)%6===0)){
         if(segment%2===0)addJingle();else addSong();
         segment++;
       }
     });
     while(j<jingles.length)addJingle();
     while(k<songs.length)addSong();
   }
   if(!filter||filter==="all")return woven;
   return all.filter(t=>t.faith===filter);
 }
 function position(list,time=Date.now()){
   if(!list.length)return {index:0,offset:0,bridge:false,total:0};
   const total=list.reduce((n,t)=>n+t.duration+BRIDGE,0);
   const day=((time%86400000)+86400000)%86400000/1000;
   let offset=day%total;
   for(let i=0;i<list.length;i++){
     const span=list[i].duration+BRIDGE;
     if(offset<span){
       if(offset>=list[i].duration)return {index:(i+1)%list.length,offset:0,bridge:true,total};
       return {index:i,offset,bridge:false,total};
     }
     offset-=span;
   }
   return {index:0,offset:0,bridge:false,total};
 }
 const core={FAITHS,BRIDGE,buildPlaylist,position};
 if(typeof module!=="undefined"&&module.exports)module.exports=core;
 root.KoralifeRadioCore=core;
 if(typeof document==="undefined")return;

 function mount(){
   const L=root.KoralifeLaunch;if(!L)return;
   const $=id=>document.getElementById(id);
   const section=L.add("radio","Radio","radio-panel",
    '<span class="eyebrow">KORALIFE RADIO</span><h2>24-Hour Koralife Radio</h2>'+
    '<p class="muted">A peaceful station of scripture, prayer, gentle reflections with Maya and Leo, and inspirational songs. Tune in at any hour; you can keep listening while you explore Koralife.</p>'+
    '<div class="radio-card"><div class="radio-top"><span class="radio-live"><span class="radio-dot" aria-hidden="true"></span><span id="radio-state">Ready to listen</span></span><span>24 / 7</span></div>'+
    '<div class="radio-art" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span><span></span><span></span></div>'+
    '<span class="radio-label">Now Playing</span><h3 id="radio-title"></h3><p id="radio-guide" class="radio-guide"></p><span id="radio-badge" class="launch-badge"></span>'+
    '<div class="radio-progress" aria-hidden="true"><span id="radio-progress"></span></div>'+
    '<div class="radio-controls"><button type="button" id="radio-play" class="launch-green">Listen Live (24/7)</button><button type="button" id="radio-next" class="radio-secondary">Next</button></div>'+
    '<p id="radio-status" class="radio-status" role="status" aria-live="polite"></p></div>'+
    '<div class="radio-options"><label for="radio-faith">Faith<select id="radio-faith"></select></label><button type="button" id="radio-music" class="secondary prayer-music-toggle">Soft music: On</button></div>'+
    '<p class="tiny muted" id="radio-note">Recorded readings are in English. Pure voice is the default for Islamic prayers unless you choose to turn soft music on.</p>'+
    '<div class="launch-card"><h3>Coming up next</h3><p id="radio-upnext"></p></div>'+
    '<div class="launch-card"><h3>Songs &amp; Station IDs</h3><ul id="radio-featured" class="radio-featured"></ul></div>');
   if(!section)return;
   const select=$("radio-faith");
   for(const [id,name] of Object.entries(FAITHS)){const o=document.createElement("option");o.value=id;o.textContent=name;select.append(o);}

   const mini=document.createElement("aside");
   mini.id="radio-mini";mini.hidden=true;mini.setAttribute("aria-label","Koralife Radio mini player");
   mini.innerHTML='<button type="button" id="radio-mini-open" class="radio-mini-info"><span>Koralife Radio</span><b id="radio-mini-title"></b><small id="radio-mini-guide"></small></button><button type="button" id="radio-mini-play" class="launch-green">Pause</button><button type="button" id="radio-mini-next" class="radio-secondary">Next</button><button type="button" id="radio-mini-close" class="radio-mini-close" aria-label="Close radio">×</button>';
   document.body.append(mini);

   const audio=document.createElement("audio");
   audio.id="koralife-radio-audio";audio.preload="none";audio.setAttribute("playsinline","");audio.hidden=true;
   document.body.append(audio);

   const featuredTracks=(root.KoralifeRadioCatalog||[]).filter(c=>c.kind==="song"||c.kind==="jingle");
   let filter="all",list=buildPlaylist(root.KoralifeVoiceManifest,root.KoralifeRadioCatalog,filter);
   let index=position(list).index,active=false,playing=false,bridge=false,timer=null,generation=0,failures=0;
   let musicOn=false,bridgeRemaining=BRIDGE*1000,bridgeStarted=0,loaded=false;
   const current=()=>list[index];
   const ha=()=>L.lang()==="ha";
   const tr=(en,h)=>ha()?h:en;

   function music(){return root.KoralifeSoftMusic;}
   function isMusic(t){return !!t&&(t.kind==="song"||t.kind==="jingle");}
   function stopMusic(){if(musicOn){musicOn=false;if(music())music().stop();}}
   function syncMusic(){
     const t=current(),m=music();
     const want=!!(playing&&t&&m&&!isMusic(t)&&m.enabled(t.faith));
     if(want&&!musicOn){m.start();musicOn=true;}
     else if(!want)stopMusic();
   }
   let progressValue=0,progressDirty=true;
   function setProgress(value){
     progressValue=Math.max(0,Math.min(1,Number(value)||0));
     progressDirty=true;
     if(section.hidden||isEditing())return;
     paintProgress();
   }
   function paintProgress(){
     if(!progressDirty)return;
     const el=$("radio-progress");
     const value="scaleX("+progressValue.toFixed(4)+")";
     if(el.style.transform!==value)el.style.transform=value;
     progressDirty=false;
   }
   function isEditing(e=document.activeElement){
     if(!e||e.nodeType!==1)return false;
     if(e.isContentEditable||e.tagName==="TEXTAREA"||e.tagName==="SELECT")return true;
     if(e.tagName!=="INPUT")return false;
     return !["button","submit","reset","checkbox","radio","range","color","file","image","hidden"].includes(e.type);
   }
   function putText(el,value){
     const text=String(value);
     if(el.textContent!==text)el.textContent=text;
   }
   function putAttr(el,name,value){
     if(el.getAttribute(name)!==value)el.setAttribute(name,value);
   }
   function putClass(el,name,on){
     if(el.classList.contains(name)!==on)el.classList.toggle(name,on);
   }
   let metadataKey="";
   let initialize=true;
   function render(){
     const t=current();if(!t)return;
     const label=playing?tr("Pause","Dakata"):active?tr("Resume listening","Ci gaba da saurare"):tr("Listen Live (24/7)","Saurari kai tsaye (24/7)");
     putText($("radio-mini-play"),playing?tr("Pause","Dakata"):tr("Play","Kunna"));
     putText($("radio-mini-title"),t.title);
     putText($("radio-mini-guide"),t.voice+" · "+FAITHS[t.faith]);
     const radioOpen=!section.hidden;
     const hide=!active||radioOpen;
     if(mini.hidden!==hide)mini.hidden=hide;
     putClass(document.body,"radio-mini-visible",!mini.hidden);
     putClass(section,"is-playing",playing);
     updateMetadata(t);
     if(!radioOpen&&!initialize){return;}
     initialize=false;
     paintProgress();
     putText($("radio-title"),t.title);
     putText($("radio-guide"),isMusic(t)?t.voice:tr("Read by ","Mai karatu: ")+t.voice);
     putText($("radio-badge"),FAITHS[t.faith]+" · "+t.topic);
     putText($("radio-state"),playing?(bridge?tr("A gentle pause","Ɗan hutu"):tr("On air","Ana watsawa")):active?tr("Paused","An dakata"):tr("Ready to listen","Shirye don saurare"));
     putText($("radio-play"),label);
     putAttr($("radio-play"),"aria-pressed",String(playing));
     const n=list[(index+1)%list.length];
     putText($("radio-upnext"),n?n.title+" — "+n.voice+" · "+FAITHS[n.faith]:"");
     const enabled=!isMusic(t)&&(music()?music().enabled(t.faith):t.faith!=="muslim");
     const mb=$("radio-music");
     if(mb.disabled!==isMusic(t))mb.disabled=isMusic(t);
     putAttr(mb,"data-faith",t.faith);
     putAttr(mb,"data-on-label",tr("Soft music: On","Kiɗa mai laushi: A kunne"));
     putAttr(mb,"data-off-label",tr("Soft music: Off","Kiɗa mai laushi: A kashe"));
     putText(mb,enabled?mb.dataset.onLabel:mb.dataset.offLabel);
     putAttr(mb,"aria-pressed",String(enabled));
     for(const b of section.querySelectorAll("[data-radio-featured]")){
       if(b.dataset.radioFeatured===t.id)putAttr(b,"aria-current","true");
       else if(b.hasAttribute("aria-current"))b.removeAttribute("aria-current");
     }
   }
   function updateMetadata(t){
     if("mediaSession" in navigator&&root.MediaMetadata){
       const artist=isMusic(t)?t.voice:t.voice+" · Koralife Radio";
       const key=t.title+"\n"+artist;
       if(key===metadataKey&&navigator.mediaSession.metadata)return;
       try{
         navigator.mediaSession.metadata=new MediaMetadata({title:t.title,artist,album:"24-Hour Koralife Radio"});
         metadataKey=key;
       }catch{}
     }
   }
   function clearBridge(){clearTimeout(timer);timer=null;}
   function stopOthers(){
     try{if(root.KoralifeVoice)root.KoralifeVoice.stop();}catch{}
     try{if(typeof root.KoralifeStopLegacyAudio==="function")root.KoralifeStopLegacyAudio();}catch{}
     if(music())music().stop();
     musicOn=false;
   }
   function startTrack(i,offset=0){
     if(!list.length)return;
     clearBridge();bridge=false;
     index=((i%list.length)+list.length)%list.length;
     const t=current(),g=++generation;
     active=true;playing=true;loaded=true;
     $("radio-status").textContent="";
     setProgress(0);
     audio.src=t.file;
     audio.setAttribute("data-voice",t.voice);
     if(offset>0){
       audio.addEventListener("loadedmetadata",()=>{if(g===generation){try{audio.currentTime=offset;}catch{}}},{once:true});
     }
     // Keep the ambient pad continuous when the next track uses the same music setting.
     syncMusic();
     render();
     let p;
     try{p=audio.play();}catch(e){failed(g,e);return;}
     if(p&&p.catch)p.catch(e=>failed(g,e));
   }
   function failed(g,e){
     if(g!==generation||!playing)return;
     if(e&&e.name==="AbortError")return;
     if(e&&e.name==="NotAllowedError"){
       pause();$("radio-status").textContent=tr("Tap again to listen.","Sake dannawa don saurare.");return;
     }
     failures++;
     if(failures>=Math.min(3,list.length)){
       pause();$("radio-status").textContent=tr("Radio could not load this recording. Check your connection and try again.","Radiyo bai iya ɗauko wannan sautin ba. Duba haɗin intanet ka sake gwadawa.");return;
     }
     startTrack(index+1);
   }
   function play(){
     if(playing)return;
     stopOthers();
     if(music())music().unlock();
     failures=0;
     if(!active){
       list=buildPlaylist(root.KoralifeVoiceManifest,root.KoralifeRadioCatalog,filter);
       const p=position(list);
       // Begin the scheduled recording at its opening so every listener hears the scripture first.
       startTrack(p.index);
       return;
     }
     playing=true;
     if(bridge){scheduleBridge();syncMusic();render();return;}
     if(!loaded){startTrack(index);return;}
     const g=generation;
     syncMusic();render();
     try{const p=audio.play();if(p&&p.catch)p.catch(e=>failed(g,e));}catch(e){failed(g,e);}
   }
   function pause(){
     if(!active)return;
     if(bridge&&playing){bridgeRemaining=Math.max(0,bridgeRemaining-(Date.now()-bridgeStarted));}
     clearBridge();
     playing=false;audio.pause();stopMusic();render();
   }
   function stop(){
     clearBridge();generation++;
     active=false;playing=false;bridge=false;loaded=false;
     audio.pause();stopMusic();
     audio.removeAttribute("src");
     try{audio.load();}catch{}
     setProgress(0);
     render();
   }
   function scheduleBridge(){
     clearBridge();bridgeStarted=Date.now();
     timer=setTimeout(()=>{timer=null;if(playing&&bridge)startTrack(index+1);},bridgeRemaining);
   }
   function next(){
     if(!list.length)return;
     if(!active){
       index=(index+1)%list.length;render();return;
     }
     if(playing){failures=0;startTrack(index+1);}
     else{
       generation++;index=(index+1)%list.length;bridge=false;clearBridge();
       audio.src=current().file;loaded=true;
       setProgress(0);render();
     }
   }
   function toggle(){if(playing)pause();else play();}

   audio.addEventListener("playing",()=>{if(active&&playing){failures=0;syncMusic();render();}});
   audio.addEventListener("ended",()=>{
     if(!active||!playing)return;
     bridge=true;
     const t=current();
     bridgeRemaining=(music()&&music().enabled(t.faith)?BRIDGE:1.5)*1000;
     syncMusic();scheduleBridge();render();
   });
   audio.addEventListener("error",()=>{if(active&&loaded&&audio.getAttribute("src"))failed(generation,new Error("audio"));});
   audio.addEventListener("timeupdate",()=>{
     if(audio.duration>0&&Number.isFinite(audio.duration))setProgress(audio.currentTime/audio.duration);
   });

   $("radio-play").onclick=toggle;
   $("radio-mini-play").onclick=toggle;
   $("radio-next").onclick=()=>{
     if(!active){play();return;}
     next();
   };
   $("radio-mini-next").onclick=next;
   $("radio-mini-close").onclick=stop;
   $("radio-mini-open").onclick=()=>L.open("radio");
   const featuredList=$("radio-featured");
   const ordered=[...featuredTracks.filter(t=>t.kind==="song"),...featuredTracks.filter(t=>t.kind==="jingle")];
   for(const t of ordered){
     const li=document.createElement("li"),b=document.createElement("button");
     b.type="button";b.className="radio-featured-track";b.dataset.radioFeatured=t.id;
     const name=document.createElement("span"),label=document.createElement("strong"),detail=document.createElement("small"),time=document.createElement("span");
     label.textContent=t.title;detail.textContent=t.topic;
     const seconds=Math.round(t.duration);
     time.textContent=Math.floor(seconds/60)+":"+String(seconds%60).padStart(2,"0");
     name.append(label,detail);b.append(name,time);li.append(b);featuredList.append(li);
     b.onclick=()=>{
       if(filter!=="all"){
         filter="all";select.value="all";
         list=buildPlaylist(root.KoralifeVoiceManifest,root.KoralifeRadioCatalog,filter);
       }
       const i=list.findIndex(x=>x.id===t.id);
       if(i<0)return;
       stopOthers();
       if(music())music().unlock();
       failures=0;startTrack(i);
     };
   }
   $("radio-music").onclick=()=>{
     const m=music(),t=current();if(!m||!t||isMusic(t))return;
     m.setPref(!m.enabled(t.faith));
     syncMusic();render();
   };
   select.onchange=()=>{
     const wasPlaying=playing;
     filter=select.value;
     list=buildPlaylist(root.KoralifeVoiceManifest,root.KoralifeRadioCatalog,filter);
     const p=position(list);
     clearBridge();bridge=false;generation++;
     if(wasPlaying){startTrack(p.index);}
     else{
       index=p.index;audio.pause();loaded=false;
       setProgress(0);render();
     }
   };

   // Other recordings and live conversations take priority over the radio.
   document.addEventListener("play",e=>{
     const a=e.target;
     if(a&&a!==audio&&a.tagName==="AUDIO"&&playing)pause();
   },true);
   document.addEventListener("click",e=>{
     const t=e.target;if(!t||!t.closest)return;
     if(playing&&t.closest("[data-live-guide],#help,[data-voice-preview]"))pause();
     if(t.closest(".prayer-music-toggle")&&t.closest(".prayer-music-toggle").id!=="radio-music"){
       setTimeout(()=>{
         // The shared prayer control may have stopped or changed the ambient pad.
         if(playing){musicOn=false;if(music())music().stop();syncMusic();}
         render();
       },0);
     }
   },true);
   root.addEventListener("pagehide",stop);
   const observer=new MutationObserver(render);
   observer.observe(section,{attributes:true,attributeFilter:["hidden"]});
   document.addEventListener("koralife:language",render);

   function syncEditing(e){
     const editing=isEditing(e);
     putClass(document.body,"radio-editing",editing);
     if(!editing&&!section.hidden&&progressDirty)paintProgress();
   }
   document.addEventListener("focusin",e=>syncEditing(e.target));
   document.addEventListener("focusout",()=>setTimeout(()=>syncEditing(document.activeElement),0));

   setInterval(()=>{if(!active){const p=position(list);if(p.index!==index){index=p.index;render();}}},15000);

   if("mediaSession" in navigator){
     const actions={play,pause,nexttrack:next,stop};
     for(const [name,fn] of Object.entries(actions)){try{navigator.mediaSession.setActionHandler(name,fn);}catch{}}
   }
   root.KoralifeRadio={play,pause,stop,next,toggle,
     state:()=>({active,playing,bridge,index,filter,count:list.length,track:current(),music:musicOn}),
     audio};
   render();
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount);else mount();
})(typeof window!=="undefined"?window:globalThis);
