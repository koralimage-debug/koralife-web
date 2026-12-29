"use strict";
// Short host voice drops laid over an occasional song. Each mix is prepared in advance,
// with the music ducked smoothly under the voice, so the radio keeps using its single
// audio element and continues with the phone screen locked.
(function(root){
 const data=()=>root.KoralifeVoiceDropClips||{};
 const cache=new WeakMap();
 function apply(t,v){
   return {...t,file:v.file,voiceDrop:{id:v.drop,text:v.text,position:v.position,at:v.at,duration:v.duration,originalFile:t.file}};
 }
 function strip(t){
   if(!t||!t.voiceDrop)return t;
   const out={...t,file:t.voiceDrop.originalFile};
   delete out.voiceDrop;
   return out;
 }
 function decorate(list,startMs,filter,previousDrop){
   const d=data();
   if(!list||!list.length||!Object.keys(d).length)return list;
   if(filter&&filter!=="all"&&filter!=="christian")return list;
   if(cache.has(list))return cache.get(list);
   const seed=Math.abs(Math.floor((Number(startMs)||0)/3600000));
   const out=list.slice();
   let songNo=0,lastDropSong=-100,cursor=seed%13,used=0,lastPos="end";
   let recent=previousDrop?[previousDrop]:[];
   // Alternate gaps of three and four songs. The first song of every schedule segment is
   // left plain, so two segments can never put voice drops on consecutive songs.
   let next=(seed%2)?2:3;
   for(let i=0;i<list.length;i++){
     const t=list[i];
     if(t&&t.kind==="song"){
       songNo++;
       if(songNo>=next&&songNo-lastDropSong>=2){
         const variants=(d[t.id]||[]).filter(v=>v.originalFile===t.file);
         const prev=list[i-1],following=list[i+1];
         const beforeIntro=prev&&prev.role==="song-intro";
         const afterBack=following&&following.role==="song-back";
         let best=null,bestScore=Infinity;
         for(const v of variants){
           if(recent.length&&recent[recent.length-1]===v.drop)continue;
           let score=0;
           const r=recent.indexOf(v.drop);
           if(r>=0)score+=20+r;
           if(v.position==="start"&&beforeIntro)score+=6;
           if(v.position==="end"&&afterBack)score+=6;
           if(v.position===lastPos)score+=2;
           score+=((v.order-cursor+13)%13)/13;
           if(score<bestScore){best=v;bestScore=score;}
         }
         if(best){
           out[i]=apply(t,best);
           lastDropSong=songNo;lastPos=best.position;used++;
           recent.push(best.drop);if(recent.length>4)recent.shift();
           cursor=(best.order+1)%13;
           next=songNo+((used+seed)%2?3:4);
         }
       }
     }
   }
   cache.set(list,out);
   return out;
 }
 function previewTrack(catalog,query){
   const mode=query&&query.get("overlay");
   if(!mode||mode==="0")return null;
   const want=mode==="end"?"end":"start";
   const song=(catalog||[]).find(t=>t.id==="radio-hand-in-hand")||(catalog||[]).find(t=>t.kind==="song");
   if(!song)return null;
   const variants=data()[song.id]||[];
   const v=variants.find(x=>x.position===want)||variants[0];
   if(!v)return null;
   const t=apply(song,v);
   return {track:t,offset:want==="end"?Math.max(0,v.at-3):0};
 }
 const host=root.KoralifeLiveHost;
 const clipCache=new Map();
 const fmt=new Intl.DateTimeFormat("en-US",{timeZone:"America/New_York",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"});
 const pad=n=>String(n).padStart(2,"0");
 function seasonOf(ms){
   const p={};for(const x of fmt.formatToParts(new Date(ms)))if(x.type!=="literal")p[x.type]=Number(x.value);
   const date=p.year+"-"+pad(p.month)+"-"+pad(p.day);
   const e=(root.KoralifeBroadcastCalendar||[]).find(e=>{const v=e.start.length===5?date.slice(5):date;return e.start<=e.end?(v>=e.start&&v<=e.end):(v>=e.start||v<=e.end);});
   return e?e.id:null;
 }
 function segmentStart(core,when){
   const d=new Date(when),part=core.daypart(d);
   let start=Math.round(d.getTime()-part.elapsed*1000);
   const p={};for(const x of fmt.formatToParts(d))if(x.type!=="literal")p[x.type]=Number(x.value);
   const midnight=d.getTime()-(((p.hour%24)*60+p.minute)*60+Math.floor(d.getTime()/1000)%60)*1000-d.getMilliseconds();
   if(midnight>start&&seasonOf(midnight-1)!==seasonOf(d.getTime()))start=midnight;
   return start;
 }
 if(host&&host.schedule){
   const original=host.schedule;
   host.schedule=function(list,core,manifest,studio,filter,when){
     const out=original.apply(this,arguments);
     if(!out||!out.length||typeof when==="string")return out;
     const d=new Date(when);
     if(core.isWatchnight(d))return out;
     if(filter&&filter!=="all"&&filter!=="christian")return out;
     const start=segmentStart(core,d);
     const keyFor=t=>filter+"|"+t;
     // Carry the last voice drop forward across daypart and season boundaries.
     const pending=[];
     let cursor=start-1000;
     while(pending.length<400){
       const prev=segmentStart(core,cursor);
       if(prev>=cursor+1000||prev<Date.UTC(2026,11,20,5))break;
       if(clipCache.has(keyFor(prev)))break;
       pending.push(prev);
       cursor=prev-1000;
     }
     let previousDrop="";
     const before=pending.length?pending[pending.length-1]:start;
     const priorStart=segmentStart(core,before-1000);
     if(clipCache.has(keyFor(priorStart)))previousDrop=clipCache.get(keyFor(priorStart));
     const lastAired=(arr,from,to)=>{
       let last="",z=0;
       for(const t of arr){
         if(from+z>=to)break;
         if(t.voiceDrop&&!core.isWatchnight(new Date(from+z)))last=t.voiceDrop.id;
         z+=(Number(t.segueAt)>0?Number(t.segueAt):Number(t.duration)||0)*1000;
       }
       return last;
     };
     for(let k=pending.length-1;k>=0;k--){
       const prev=pending[k],end=k>0?pending[k-1]:start;
       const whenPrev=new Date(prev+1000);
       let last="";
       if(!core.isWatchnight(whenPrev)){
         const base=core.buildPlaylist(manifest,studio,filter,whenPrev);
         const hosted=original(base,core,manifest,studio,filter,whenPrev);
         const decorated=decorate(hosted,prev,filter,previousDrop);
         last=lastAired(decorated,prev,end);
       }
       previousDrop=last||previousDrop;
       clipCache.set(keyFor(prev),previousDrop);
     }
     const result=decorate(out,start,filter,previousDrop);
     return result;
   };
 }
 root.KoralifeVoiceDrops={decorate,apply,strip,previewTrack,segmentStart};
})(typeof window!=="undefined"?window:globalThis);
