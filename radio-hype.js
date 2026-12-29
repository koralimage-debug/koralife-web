"use strict";
// Occasional DJ hype stingers and the founder's rotating encouragement line.
(function(root){
 const MIN=60000;
 const fmt=new Intl.DateTimeFormat("en-US",{timeZone:"America/New_York",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"});
 function parts(ms){const p={};for(const x of fmt.formatToParts(new Date(ms)))if(x.type!=="literal")p[x.type]=Number(x.value);p.hour%=24;return p;}
 const span=t=>Number(t&&t.segueAt)>0?Number(t.segueAt):Number(t&&t.duration)||0;
 const clips=()=>root.KoralifeHypeClips||{hypes:[],encouragement:null};
 const ENERGETIC=new Set([
   "radio-i-will-make-it-to-the-top",
   "radio-sweet-like-fanta-live",
   "radio-out-of-the-way",
   "radio-aje-wa",
   "radio-no-pain-no-gain-instrumental",
   "radio-i-am-alive",
   "radio-give-me-a-chance",
   "radio-halleluyah"
 ]);
 function grief(t){
   if(!t||t.kind!=="song")return false;
   if(t.id==="radio-no-pain-no-gain-instrumental")return false;
   return /grief|griev|mourn|funeral|bereav|sadness|(^|[\s_-])sad([\s_-]|$)|cant-bear-this-pain|loss-of/i.test([t.id,t.title,t.topic,...(t.tags||[])].join(" "));
 }
 const energetic=t=>!!t&&t.kind==="song"&&ENERGETIC.has(t.id)&&!grief(t);
 function sensitive(t){
   if(!t)return false;
   if(["prayer","sermon","reflection","drama","testimony"].includes(t.kind)||t.dramaTail||t.watchnight||grief(t))return true;
   return /prayer|halfhour-lead|newyear-eve-lead|newyear-day-lead|nye-|drama|sermon|reflection|motivation|testimon|watchnight/i.test(String(t.id||"")+" "+String(t.role||""));
 }
 function allowedTime(core,ms){
   const p=parts(ms);
   return p.hour>=7&&p.hour<21&&!core.isWatchnight(new Date(ms));
 }
 const fresh=()=>({lastAt:-Infinity,n:0,motiv:0});
 function eligible(out,times,i,core,start,end){
   const prev=out[i-1],next=out[i],at=times[i];
   if(!prev||!next)return null;
   if(at<start+3*MIN||at>end-3*MIN)return null;
   if(!allowedTime(core,at)||!allowedTime(core,at+5000))return null;
   if(core.isWatchnight(new Date(at+10*MIN)))return null;
   if(next.countdownDate||prev.sponsorBreak||next.sponsorBreak||next.role==="song-back")return null;
   let mode="";
   if(energetic(next))mode="before-song";
   if(prev.kind==="jingle"&&prev.id!=="radio-id-you-are-not-alone"){
     const after=next.role==="song-intro"?out[i+1]:next;
     if(energetic(after))mode="after-jingle";
   }
   if(!mode)return null;
   for(let k=0;k<out.length;k++){
     const t=out[k],a=times[k],b=a+span(t)*1000;
     if(!t)continue;
     if(sensitive(t)&&b>at-2*MIN&&a<at+2*MIN+5000)return null;
     if(t.sponsorBreak&&b>at-MIN&&a<at+2*MIN)return null;
   }
   return mode;
 }
 function timeline(out,start){const times=[];let z=start;for(const t of out){times.push(z);z+=span(t)*1000;}return times;}

 function decorate(list,core,start,stateIn){
   const state={...(stateIn||fresh())};
   const c=clips();
   if(!list||!list.length||!c.hypes||!c.hypes.length)return {out:list,state};
   const out=list.slice();
   const end=root.KoralifeSponsors.segmentEnd(core,start);

   // Every fourth host encouragement line rotates to the founder's line.
   if(c.encouragement){
     for(let i=0;i<out.length;i++){
       const t=out[i];
       if(!t||t.role!=="motivation"||!/^live-host-motivation-outro-/.test(t.id||""))continue;
       const n=state.motiv++;
       if(n%4===3){
         const prev=out[i-1],before=out[i-2];
         const sad=[prev,before].some(x=>x&&/grief|funeral|bereav/i.test(String(x.id||"")+" "+String(x.title||"")));
         if(!sad)out[i]={...c.encouragement};
       }
     }
   }

   const p=parts(start+1000);
   if(p.hour>=21||p.hour<5)return {out,state};
   let attempts=0;
   while(attempts++<40){
     const times=timeline(out,start);
     const gap=(state.n%4===1?36:state.n%4===2?34:state.n%4===3?37:35)*MIN;
     const last=state.lastAt;
     const earliest=Math.max(start,last+30*MIN);
     const target=Number.isFinite(last)&&last>start-12*60*MIN?Math.max(start+3*MIN,last+gap):start+8*MIN;
     let best=-1,bestScore=Infinity,bestMode="";
     for(let i=1;i<out.length;i++){
       const at=times[i];
       if(at<earliest||at<target-3*MIN)continue;
       if(at>=end-3*MIN)break;
       // Search a limited window first; expand only when no suitable place exists.
       if(best>=0&&at>times[best]+8*MIN)break;
       const mode=eligible(out,times,i,core,start,end);
       if(!mode)continue;
       const wanted=state.n%2===0?"after-jingle":"before-song";
       const score=at+(mode===wanted?0:2*MIN);
       if(score<bestScore){best=i;bestScore=score;bestMode=mode;}
     }
     if(best<0)break;
     const at=times[best];
     const h={...c.hypes[state.n%c.hypes.length],hypePlacement:bestMode};
     // Keep the hype stinger separate from an overlaid host line at the next song opening.
     let k=best;
     if(out[k]&&out[k].role==="song-intro")k++;
     if(out[k]&&out[k].voiceDrop&&out[k].voiceDrop.position==="start"&&out[k].voiceDrop.at<30){
       out[k]=root.KoralifeVoiceDrops.strip(out[k]);
     }
     if(best>0&&out[best-1]&&out[best-1].voiceDrop&&out[best-1].voiceDrop.position==="end"){
       out[best-1]=root.KoralifeVoiceDrops.strip(out[best-1]);
     }
     out.splice(best,0,h);
     state.lastAt=at;state.n++;
   }
   return {out,state};
 }

 const host=root.KoralifeLiveHost;
 if(host&&host.schedule){
   const original=host.schedule;
   const states=new Map(),results=new WeakMap();
   const seg=(core,ms)=>root.KoralifeVoiceDrops.segmentStart(core,new Date(ms));
   host.schedule=function(list,core,manifest,studio,filter,when){
     const out=original.apply(this,arguments);
     if(!out||!out.length||typeof when==="string")return out;
     const d=new Date(when);
     if(core.isWatchnight(d))return out;
     if(results.has(out))return results.get(out);
     const start=seg(core,d.getTime()),key=s=>filter+"|"+s;
     // Hype only airs from 7 AM to 9 PM. Looking back two dayparts covers each broadcast day.
     const pending=[];let cursor=start-1000;
     for(let j=0;j<3;j++){
       const prev=seg(core,cursor);
       if(prev>=cursor+1000||states.has(key(prev)))break;
       pending.push(prev);cursor=prev-1000;
     }
     let state=fresh();
     const before=pending.length?pending[pending.length-1]:start;
     if(states.has(key(seg(core,before-1000))))state={...states.get(key(seg(core,before-1000)))};
     for(let k=pending.length-1;k>=0;k--){
       const prev=pending[k],whenPrev=new Date(prev+1000);
       if(!core.isWatchnight(whenPrev)){
         const base=core.buildPlaylist(manifest,studio,filter,whenPrev);
         const previous=original(base,core,manifest,studio,filter,whenPrev);
         state=decorate(previous,core,prev,state).state;
       }
       states.set(key(prev),state);
     }
     const result=decorate(out,core,start,state);
     states.set(key(start),result.state);
     results.set(out,result.out);
     return result.out;
   };
 }

 function preview(catalog,query){
   if(!query)return null;
   const h=query.get("hype"),e=query.get("encouragement")||query.get("overlay");
   const c=clips(),songs=(catalog||[]).filter(t=>t&&t.kind==="song");
   if(h&&h!=="0"){
     const song=songs.find(t=>t.id==="radio-i-will-make-it-to-the-top")||songs.find(energetic);
     let chosen=[c.hypes[0]];
     if(h==="all")chosen=c.hypes.slice();
     else if(/^[1-6]$/.test(h)&&c.hypes[Number(h)-1])chosen=[c.hypes[Number(h)-1]];
     chosen=chosen.filter(Boolean).map(x=>({...x}));
     return chosen.length?{items:[...chosen,...(song?[{...song}]:[])],offset:0}:null;
   }
   if((e==="1"&&query.get("encouragement"))||e==="walk"){
     const song=songs.find(t=>t.id==="radio-you-will-be-fine")||songs.find(t=>(root.KoralifeVoiceDropClips?.[t.id]||[]).some(v=>v.drop==="13-stand-up"));
     const v=song&&(root.KoralifeVoiceDropClips?.[song.id]||[]).find(v=>v.drop==="13-stand-up");
     const items=[];
     if(v)items.push(root.KoralifeVoiceDrops.apply(song,v));
     if(c.encouragement)items.push({...c.encouragement});
     return items.length?{items,offset:v?Math.max(0,v.at-3):0}:null;
   }
   return null;
 }
 root.KoralifeHype={decorate,preview,allowedTime,sensitive,energetic};
})(typeof window!=="undefined"?window:globalThis);
