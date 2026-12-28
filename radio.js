"use strict";
(function(root){
 const FAITHS={all:"All Faiths",christian:"Christianity",muslim:"Islam",jewish:"Judaism",hindu:"Hinduism",buddhist:"Buddhism",sikh:"Sikhism",other:"Interfaith"};
 const TOPICS={peace:"Peace & Anxiety",healing:"Healing & Health",addiction:"Recovery & Freedom",family:"Family & Relationships",gratitude:"Gratitude & New Beginnings",guidance:"Guidance & Wisdom",grief:"Grief & Comfort"};
 const BRIDGE=0;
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
   const featured=(studio||[]).filter(c=>c&&c.file&&(c.kind==="song"||c.kind==="jingle"||c.kind==="sermon"));
   const reflections=(studio||[]).filter(c=>c&&c.file&&!seen.has(c.file)&&!["song","jingle","sermon"].includes(c.kind));
   const all=[];
   let r=0;
   prayers.forEach((p,i)=>{
     all.push(p);
     if((i+1)%2===0&&r<reflections.length)all.push(reflections[r++]);
   });
   while(r<reflections.length)all.push(reflections[r++]);
   const jingles=featured.filter(c=>c.kind==="jingle");
   const songs=featured.filter(c=>c.kind==="song");
   const sermons=featured.filter(c=>c.kind==="sermon");
   songs.sort((x,y)=>Number(!!y.addedRotation)-Number(!!x.addedRotation));
   jingles.sort((x,y)=>Number(!!y.addedRotation)-Number(!!x.addedRotation));
   const programs=[];
   for(let i=0;i<Math.max(songs.length,sermons.length);i++){
     if(i<songs.length)programs.push([songs[i]]);
     if(i<sermons.length)programs.push([sermons[i]]);
   }
   // Keep the earlier short prayers and reflections together in small devotional segments.
   const devotional=[];
   for(let i=0;i<all.length;i+=3)devotional.push(all.slice(i,i+3));
   const blocks=[];
   if(!programs.length)blocks.push(...devotional);
   else{
     let d=0;
     programs.forEach((p,i)=>{
       blocks.push(p);
       const target=Math.round((i+1)*devotional.length/programs.length);
       while(d<target)blocks.push(devotional[d++]);
     });
   }
   const woven=[];
   let j=0;
   for(const block of blocks){
     woven.push(...block);
     if(jingles.length)woven.push(jingles[j++%jingles.length]);
   }
   while(j<jingles.length)woven.push(jingles[j++]);
   if(!filter||filter==="all")return woven;
   return [...sermons,...all].filter(t=>t.faith===filter);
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
    '<p class="muted">A peaceful station of scripture, prayer, short sermons from many faiths, gentle reflections with Maya and Leo, and inspirational songs. Tune in at any hour; you can keep listening while you explore Koralife.</p>'+
    '<div class="radio-card"><div class="radio-top"><span class="radio-live"><span class="radio-dot" aria-hidden="true"></span><span id="radio-state">Ready to listen</span></span><span>24 / 7</span></div>'+
    '<div class="radio-art" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span><span></span><span></span></div>'+
    '<span class="radio-label">Now Playing</span><h3 id="radio-title"></h3><p id="radio-guide" class="radio-guide"></p><span id="radio-badge" class="launch-badge"></span>'+
    '<div class="radio-progress" aria-hidden="true"><span id="radio-progress"></span></div>'+
    '<div class="radio-controls"><button type="button" id="radio-play" class="launch-green">Listen Live (24/7)</button><button type="button" id="radio-next" class="radio-secondary">Next</button></div>'+
    '<p id="radio-status" class="radio-status" role="status" aria-live="polite"></p></div>'+
    '<div class="radio-options"><label for="radio-faith">Faith<select id="radio-faith"></select></label><button type="button" id="radio-music" class="secondary prayer-music-toggle">Soft music: On</button></div>'+
    '<p class="tiny muted" id="radio-note">Recorded readings are in English. Islamic prayers and sermons are always voice-only.</p>'+
    '<div class="launch-card"><h3>Coming up next</h3><p id="radio-upnext"></p></div>'+
    '<div class="launch-card"><h3>Songs, Sermons &amp; Station Jingles</h3><ul id="radio-featured" class="radio-featured"></ul></div>');
   if(!section)return;
   const select=$("radio-faith");
   for(const [id,name] of Object.entries(FAITHS)){const o=document.createElement("option");o.value=id;o.textContent=name;select.append(o);}

   const mini=document.createElement("aside");
   mini.id="radio-mini";mini.hidden=true;mini.setAttribute("aria-label","Koralife Radio mini player");
   mini.innerHTML='<button type="button" id="radio-mini-open" class="radio-mini-info"><span>Koralife Radio</span><b id="radio-mini-title"></b><small id="radio-mini-guide"></small></button><button type="button" id="radio-mini-play" class="launch-green">Pause</button><button type="button" id="radio-mini-next" class="radio-secondary">Next</button><button type="button" id="radio-mini-close" class="radio-mini-close" aria-label="Close radio">×</button>';
   document.body.append(mini);

   const audioA=document.createElement("audio"),audioB=document.createElement("audio");
   const decks=[audioA,audioB];
   decks.forEach((d,i)=>{
     d.id=i===0?"koralife-radio-audio":"koralife-radio-audio-b";
     d.preload="auto";d.setAttribute("playsinline","");d.hidden=true;
     document.body.append(d);
   });
   let audio=audioA;
   const standby=()=>audio===audioA?audioB:audioA;
   const unlocked=new Set(),priming=new Map();
   let handoffTimer=null,tailTimer=null;

   const featuredTracks=(root.KoralifeRadioCatalog||[]).filter(c=>c.kind==="song"||c.kind==="jingle"||c.kind==="sermon");
   let filter="all",list=buildPlaylist(root.KoralifeVoiceManifest,root.KoralifeRadioCatalog,filter);
   let index=position(list).index,active=false,playing=false,bridge=false,generation=0,failures=0;
   let musicOn=false,loaded=false;
   const current=()=>list[index];
   const ha=()=>L.lang()==="ha";
   const tr=(en,h)=>ha()?h:en;

   function music(){return root.KoralifeSoftMusic;}
   function isMusic(t){return !!t&&(t.kind==="song"||t.kind==="jingle");}
   function voiceOnly(t){return !!t&&(t.faith==="muslim"||t.voiceOnly===true);}
   function noAddedMusic(t){return !t||isMusic(t)||voiceOnly(t);}
   function stopMusic(){if(musicOn){musicOn=false;if(music())music().stop();}}
   function syncMusic(){
     const t=current(),m=music();
     const want=!!(playing&&t&&m&&!noAddedMusic(t)&&m.enabled(t.faith));
     if(want&&!musicOn){m.start();musicOn=true;}
     else if(!want){
       stopMusic();
       if(voiceOnly(t)&&m)m.stop();
     }
   }
   function category(t){
     if(!t)return "";
     if(t.kind==="song")return "Music";
     if(t.kind==="jingle")return "Station Jingle";
     if(t.kind==="sermon")return "Short Sermon · "+FAITHS[t.faith];
     return FAITHS[t.faith]+" · "+t.topic;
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
     putText($("radio-mini-guide"),category(t));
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
     putText($("radio-badge"),category(t));
     putText($("radio-state"),playing?tr("On air","Ana watsawa"):active?tr("Paused","An dakata"):tr("Ready to listen","Shirye don saurare"));
     putText($("radio-play"),label);
     putAttr($("radio-play"),"aria-pressed",String(playing));
     const n=list[(index+1)%list.length];
     let preview=n?n.title+" — "+category(n):"";
     if(n&&n.kind==="jingle"&&list.length>2){
       const following=list[(index+2)%list.length];
       preview+=". Then: "+following.title+" — "+category(following);
     }
     putText($("radio-upnext"),preview);
     const enabled=!noAddedMusic(t)&&(music()?music().enabled(t.faith):true);
     const mb=$("radio-music");
     if(mb.disabled!==noAddedMusic(t))mb.disabled=noAddedMusic(t);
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
   function clearTimers(){
     clearTimeout(handoffTimer);handoffTimer=null;
     clearTimeout(tailTimer);tailTimer=null;
   }
   function stopOthers(){
     try{if(root.KoralifeVoice)root.KoralifeVoice.stop();}catch{}
     try{if(typeof root.KoralifeStopLegacyAudio==="function")root.KoralifeStopLegacyAudio();}catch{}
     if(music())music().stop();
     musicOn=false;
   }
   function loadDeck(d,file){
     d.preload="auto";
     d.src=file;
     d.load();
   }
   function rewind(d){
     try{if(d.currentTime!==0)d.currentTime=0;}catch{}
   }
   function finishPriming(d){
     if(!priming.has(d))return;
     const saved=priming.get(d);
     priming.delete(d);
     if(d!==audio){d.pause();rewind(d);}
     else rewind(d);
     d.muted=saved.muted;
   }
   function preloadNext(){
     if(!active||!list.length)return;
     const d=standby(),n=list[(index+1)%list.length];
     if(!n)return;
     if(priming.has(d))finishPriming(d);
     d.pause();
     if(d.getAttribute("src")!==n.file||d.error)loadDeck(d,n.file);
     else rewind(d);
   }
   function selectDeck(d){
     audio=d;
     audio.id="koralife-radio-audio";
     standby().id="koralife-radio-audio-b";
   }
   function primeStandby(){
     if(!active||!playing||!list.length)return;
     const d=standby();
     if(unlocked.has(d)||priming.has(d)||!d.getAttribute("src"))return;
     const token={muted:d.muted};
     priming.set(d,token);
     d.muted=true;
     let p;
     try{p=d.play();}catch{
       priming.delete(d);d.muted=token.muted;return;
     }
     Promise.resolve(p).then(()=>{
       unlocked.add(d);
       if(priming.get(d)===token)finishPriming(d);
     }).catch(()=>{
       if(priming.get(d)===token){priming.delete(d);d.muted=token.muted;}
     });
   }
   function playCurrent(){
     const d=audio,g=generation;
     let p;
     try{p=d.play();}catch(e){failed(g,e);return;}
     if(p&&p.then)p.then(()=>{
       unlocked.add(d);
       if(g!==generation||d!==audio||!playing){
         if(d!==audio||!playing){if(!priming.has(d))d.pause();}
       }
     }).catch(e=>failed(g,e));
   }
   function startTrack(i,offset=0,automatic=false){
     if(!list.length)return;
     clearTimers();bridge=false;
     index=((i%list.length)+list.length)%list.length;
     const t=current();
     ++generation;
     const previous=audio,other=standby();
     let useOther=other.getAttribute("src")===t.file&&!other.error;
     if(priming.has(other))finishPriming(other);
     if(priming.has(previous))finishPriming(previous);

     const overlap=automatic&&!previous.ended&&!voiceOnly(t)&&previous.dataset.voiceOnly!=="true"&&previous.readyState>=2;
     if(useOther){
       selectDeck(other);
       rewind(audio);
     }else{
       previous.pause();
       // Use the idle deck for a new selection, leaving the previous deck available to preload.
       other.pause();
       selectDeck(other);
       loadDeck(audio,t.file);
     }
     active=true;playing=true;loaded=true;
     $("radio-status").textContent="";
     setProgress(0);
     audio.setAttribute("data-voice",t.voice);
     audio.dataset.voiceOnly=String(voiceOnly(t));
     const d=audio,g=generation;
     if(offset>0){
       const seek=()=>{if(g===generation){try{d.currentTime=offset;}catch{}}};
       if(d.readyState>=1)seek();else d.addEventListener("loadedmetadata",seek,{once:true});
     }
     if(voiceOnly(t)&&music())music().stop();
     // Start the prepared deck before doing any further loading or rendering.
     playCurrent();
     syncMusic();
     render();
     if(overlap){
       tailTimer=setTimeout(()=>{
         tailTimer=null;
         if(g===generation)preloadNext();
       },Math.max(30,Math.min(300,((previous.duration-previous.currentTime)||0)*1000+20)));
     }else{
       previous.pause();
       preloadNext();
     }
   }
   function advance(){
     if(!active||!playing||!loaded)return;
     startTrack(index+1,0,true);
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
       primeStandby();
       return;
     }
     playing=true;
     if(!loaded){startTrack(index);primeStandby();return;}
     if(audio.ended){startTrack(index+1);primeStandby();return;}
     syncMusic();render();
     playCurrent();
     preloadNext();
     primeStandby();
   }
   function pause(){
     if(!active)return;
     const hadTail=tailTimer!==null;
     clearTimers();
     playing=false;
     for(const d of decks){
       if(priming.has(d))finishPriming(d);
       d.pause();
     }
     if(hadTail)preloadNext();
     stopMusic();render();
   }
   function stop(){
     clearTimers();generation++;
     active=false;playing=false;bridge=false;loaded=false;
     for(const d of decks){
       if(priming.has(d)){d.muted=priming.get(d).muted;priming.delete(d);}
       d.pause();d.removeAttribute("src");
       try{d.load();}catch{}
     }
     stopMusic();
     setProgress(0);
     render();
   }
   function next(){
     if(!list.length)return;
     if(!active){
       index=(index+1)%list.length;render();return;
     }
     if(playing){failures=0;startTrack(index+1);primeStandby();}
     else{
       clearTimers();generation++;index=(index+1)%list.length;bridge=false;
       const other=standby();
       audio.pause();other.pause();
       if(other.getAttribute("src")===current().file&&!other.error){selectDeck(other);rewind(audio);}
       else{selectDeck(other);loadDeck(audio,current().file);}
       loaded=true;preloadNext();
       setProgress(0);render();
     }
   }
   function toggle(){if(playing)pause();else play();}

   function checkHandoff(d){
     if(d!==audio||!active||!playing||!loaded||d.paused||d.seeking)return;
     const duration=d.duration;
     if(!(duration>0)||!Number.isFinite(duration))return;
     const remaining=(duration-d.currentTime)/(d.playbackRate||1);
     if(remaining<=0.25){advance();return;}
     if(remaining<=1.5&&handoffTimer===null){
       const g=generation;
       handoffTimer=setTimeout(()=>{
         handoffTimer=null;
         if(g===generation)checkHandoff(d);
       },Math.max(10,(remaining-0.25)*1000));
     }
   }
   for(const d of decks){
     d.addEventListener("playing",()=>{
       if(priming.has(d))return;
       if(d===audio&&active&&playing){failures=0;syncMusic();render();}
     });
     d.addEventListener("ended",()=>{
       if(d===audio){advance();return;}
       if(tailTimer!==null&&active){
         clearTimeout(tailTimer);tailTimer=null;
         preloadNext();
       }
     });
     d.addEventListener("error",()=>{
       if(d===audio&&active&&loaded&&d.getAttribute("src"))failed(generation,new Error("audio"));
     });
     d.addEventListener("timeupdate",()=>{
       if(d!==audio)return;
       if(d.duration>0&&Number.isFinite(d.duration))setProgress(d.currentTime/d.duration);
       checkHandoff(d);
     });
     d.addEventListener("seeking",()=>{
       if(d===audio){clearTimeout(handoffTimer);handoffTimer=null;}
     });
   }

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
   const ordered=[...featuredTracks.filter(t=>t.kind==="song"),...featuredTracks.filter(t=>t.kind==="sermon"),...featuredTracks.filter(t=>t.kind==="jingle")];
   for(const t of ordered){
     const li=document.createElement("li"),b=document.createElement("button");
     b.type="button";b.className="radio-featured-track";b.dataset.radioFeatured=t.id;
     const name=document.createElement("span"),label=document.createElement("strong"),detail=document.createElement("small"),time=document.createElement("span");
     label.textContent=t.title;detail.textContent=category(t);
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
       failures=0;startTrack(i);primeStandby();
     };
   }
   $("radio-music").onclick=()=>{
     const m=music(),t=current();if(!m||!t||noAddedMusic(t))return;
     m.setPref(!m.enabled(t.faith));
     syncMusic();render();
   };
   select.onchange=()=>{
     const wasPlaying=playing;
     filter=select.value;
     list=buildPlaylist(root.KoralifeVoiceManifest,root.KoralifeRadioCatalog,filter);
     const p=position(list);
     clearTimers();bridge=false;generation++;
     for(const d of decks){if(priming.has(d))finishPriming(d);}
     if(wasPlaying){startTrack(p.index);primeStandby();}
     else{
       index=p.index;for(const d of decks)d.pause();loaded=false;
       stopMusic();setProgress(0);render();
     }
   };

   // Other recordings and live conversations take priority over the radio.
   document.addEventListener("play",e=>{
     const a=e.target;
     if(a&&!decks.includes(a)&&a.tagName==="AUDIO"&&playing)pause();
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
     state:()=>({active,playing,bridge,index,filter,count:list.length,track:current(),music:musicOn,deck:audio===audioA?"A":"B",preloaded:standby().getAttribute("src")}),
     get audio(){return audio;},decks};
   render();
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount);else mount();
})(typeof window!=="undefined"?window:globalThis);
