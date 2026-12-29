"use strict";
// Hourly Koralife Radio sponsor breaks. One approved advertisement per break.
(function(root){
 const fmt=new Intl.DateTimeFormat("en-US",{timeZone:"America/New_York",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"});
 const pad=n=>String(n).padStart(2,"0");
 function parts(ms){const p={};for(const x of fmt.formatToParts(new Date(ms)))if(x.type!=="literal")p[x.type]=Number(x.value);p.hour%=24;return p;}
 function date(ms){const p=parts(ms);return p.year+"-"+pad(p.month)+"-"+pad(p.day);}
 const span=t=>Number(t&&t.segueAt)>0?Number(t.segueAt):Number(t&&t.duration)||0;
 const catalog=()=>root.KoralifeSponsorCatalog||{ads:[],introductions:[]};
 const prayer=t=>!!t&&(t.kind==="prayer"||t.kind==="sermon"||t.kind==="reflection"||/prayer|halfhour-lead|newyear-eve-lead|newyear-day-lead/.test(String(t.role||""))||/prayer/.test(String(t.id||"")));
 function active(ad,ms){
   if(!ad||ad.approved!==true||!ad.id||!ad.sponsor||!ad.file||!(Number(ad.duration)>0)||!ad.start)return false;
   const d=date(ms);
   if(d<ad.start)return false;
   if(ad.end&&d>ad.end)return false;
   return true;
 }
 function breakItems(ad,n,variation=n){
   if(Array.isArray(ad.jingles)){
     const choices=ad.jingles.filter(j=>j&&j.file&&Number(j.duration)>0);
     if(choices.length)ad={...ad,jingle:choices[Math.abs(variation)%choices.length]};
   }
   const intros=catalog().introductions||[];
   const intro=intros.length?intros[Math.abs(n)%intros.length]:null;
   const common={sponsor:ad.sponsor,sponsorAd:ad.id,sponsorBreak:true,faith:"all",topic:"Sponsored message"};
   const out=[];
   if(intro)out.push({...common,id:intro.id,file:intro.file,duration:intro.duration,segueAt:intro.duration,kind:"host",role:"sponsor-intro",voice:"Koralife Radio Host",title:"A message from "+ad.sponsor,text:intro.text});
   const commercial={...common,id:ad.id,file:ad.file,duration:Number(ad.duration),segueAt:Number(ad.duration),kind:"sponsor",role:"sponsor",voice:ad.sponsor,title:ad.sponsor,text:ad.text||"",website:ad.website||""};
   const j=ad.jingle&&ad.jingle.file&&Number(ad.jingle.duration)>0?{...common,id:ad.id+"-jingle",file:ad.jingle.file,duration:Number(ad.jingle.duration),segueAt:Number(ad.jingle.duration),kind:"sponsor",role:"sponsor-jingle",voice:ad.sponsor,title:ad.sponsor+" · Brand Jingle"}:null;
   if(j&&j.file&&ad.jingle.position!=="close")out.push(j);
   out.push(commercial);
   if(j&&ad.jingle.position==="close")out.push(j);
   return out;
 }
 const fresh=()=>({counts:{},last:"",lastAt:-Infinity,n:0});
 function clone(s){return {counts:{...s.counts},last:s.last,lastAt:s.lastAt,n:s.n};}

 function segmentEnd(core,start){
   const p=parts(start+1000);
   const ds=date(start+1000);
   let end=start+1000+core.daypart(new Date(start+1000)).remaining*1000;
   // The timeline also ends at midnight when the broadcast season changes.
   const minutesToMidnight=(24*60)-(p.hour*60+p.minute);
   let midnight=start+1000-( (start+1000)%60000 )+minutesToMidnight*60000;
   if(root.KoralifeVoiceDrops&&root.KoralifeVoiceDrops.segmentStart){
     if(midnight<end){
       const after=root.KoralifeVoiceDrops.segmentStart(core,midnight+1000);
       if(Math.abs(after-midnight)<2000)end=midnight;
     }
   }
   return Math.round(end/1000)*1000;
 }

 function decorate(list,core,start,stateIn){
   const state=clone(stateIn||fresh());
   const ads=catalog().ads||[];
   if(!list||!list.length||!ads.some(a=>a&&a.approved===true))return {out:list,state};
   const end=segmentEnd(core,start);
   const out=list.slice();
   // Target 15 minutes past each hour.
   const first=new Date(start);
   let hour=Math.floor(start/3600000)*3600000;
   const targets=[];
   for(;hour<end;hour+=3600000){
     const target=hour+15*60000;
     if(target>=start+2*60000&&target<end-2*60000)targets.push(target);
   }
   void first;

   for(const target of targets){
     if(core.isWatchnight(new Date(target)))continue;
     let eligible=ads.filter(a=>active(a,target));
     if(!eligible.length)continue;
     const choices=eligible.filter(a=>a.id!==state.last);
     if(!choices.length)continue;
     choices.sort((a,b)=>((state.counts[a.id]||0)-(state.counts[b.id]||0))||(ads.indexOf(a)-ads.indexOf(b)));
     const ad=choices[0];
     const pieces=breakItems(ad,state.n,state.counts[ad.id]||0);
     const length=pieces.reduce((n,t)=>n+span(t),0)*1000;

     const times=[];let z=start;
     for(const t of out){times.push(z);z+=span(t)*1000;}
     let best=-1,bestScore=Infinity;
     for(let i=1;i<out.length;i++){
       const prev=out[i-1],next=out[i];
       const at=times[i];
       if(Math.abs(at-target)>25*60000)continue;
       if(at+length>end-60000)continue;
       if(at-state.lastAt<40*60000)continue;
       if(!prev||!next)continue;
       // Insert only after a finished song or its closing announcement, before the next block.
       const finished=prev.kind==="song"||prev.role==="song-back";
       if(!finished||next.role==="song-back"||next.sponsorBreak)continue;
       if(next.kind==="drama"||next.role==="drama-outro"||prev.kind==="drama")continue;
       if(next.countdownDate)continue;
       if(core.isWatchnight(new Date(at))||core.isWatchnight(new Date(at+length)))continue;
       if(!active(ad,at)||!active(ad,at+length))continue;
       let near=false;
       for(let k=0;k<out.length;k++){
         const t=out[k];
         if(!prayer(t))continue;
         const a=times[k],b=a+span(t)*1000;
         if(b>at-120000&&a<at+length+120000){near=true;break;}
       }
       if(near)continue;
       // Later insertions extend the timeline; keep this break away from Watchnight too.
       if(core.isWatchnight(new Date(at+120000)))continue;
       const score=Math.abs(at-target)+(next.kind==="jingle"||next.role==="song-intro"||next.kind==="song"?0:60000);
       if(score<bestScore){best=i;bestScore=score;}
     }
     if(best<0)continue;
     const at=times[best];
     out.splice(best,0,...pieces);
     state.counts[ad.id]=(state.counts[ad.id]||0)+1;
     state.last=ad.id;state.lastAt=at;state.n++;
   }

   // Safety pass: if inserted breaks pushed anything into Watchnight, remove that break.
   let z=start,bad=new Set();
   for(let i=0;i<out.length;i++){
     const t=out[i];
     if(t.sponsorBreak&&(core.isWatchnight(new Date(z))||core.isWatchnight(new Date(Math.min(z+span(t)*1000,end))))){
       // Watchnight ends at midnight; only remove when the break itself reaches it.
       if(core.isWatchnight(new Date(z))||core.isWatchnight(new Date(z+span(t)*1000-1)))bad.add(i);
     }
     z+=span(t)*1000;
   }
   if(bad.size){
     const result=[];let group=[];
     const flush=()=>{if(group.length&&!group.some(x=>bad.has(x[0])))for(const x of group)result.push(x[1]);group=[];};
     out.forEach((t,i)=>{if(t.sponsorBreak)group.push([i,t]);else{flush();result.push(t);}});
     flush();
     return {out:result,state};
   }
   return {out,state};
 }

 const host=root.KoralifeLiveHost;
 if(host&&host.schedule){
   const original=host.schedule;
   const states=new Map(),results=new WeakMap();
   const seg=(core,ms)=>root.KoralifeVoiceDrops.segmentStart(core,ms);
   host.schedule=function(list,core,manifest,studio,filter,when){
     const out=original.apply(this,arguments);
     if(!out||!out.length||typeof when==="string")return out;
     const d=new Date(when);
     if(core.isWatchnight(d))return out;
     if(results.has(out))return results.get(out);
     const start=seg(core,d),key=s=>filter+"|"+s;
     const pending=[];let cursor=start-1000;
     while(pending.length<400){
       const prev=seg(core,cursor);
       if(prev>=cursor+1000||prev<Date.UTC(2026,11,20,5)||states.has(key(prev)))break;
       pending.push(prev);cursor=prev-1000;
     }
     let state=fresh();
     const before=pending.length?pending[pending.length-1]:start;
     if(states.has(key(seg(core,before-1000))))state=states.get(key(seg(core,before-1000)));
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

 function preview(query){
   const q=query&&query.get("sponsor");
   if(!q||q==="0")return null;
   const now=Date.now();
   let ads=(catalog().ads||[]).filter(a=>active(a,now));
   if(q==="all"){
     const items=[];ads.forEach((a,i)=>items.push(...breakItems(a,i)));return items;
   }
   if(q==="pivolta-jingles"){
     const a=ads.find(a=>a.id==="sponsor-pivolta");
     if(a)return (a.jingles||[a.jingle]).flatMap((j,i)=>breakItems(a,i,i));
   }
   const one=ads.find(a=>a.id===q||a.id==="sponsor-"+q);
   if(one)ads=[one,...ads.filter(a=>a!==one)];
   // A short break: the requested sponsor, or PIVOLTA Magazine first.
   return ads.length?breakItems(ads[0],0):[];
 }
 function allowedNow(t,ms=Date.now()){
   if(!t||!t.sponsorBreak)return true;
   const ad=(catalog().ads||[]).find(a=>a.id===t.sponsorAd);
   return active(ad,ms);
 }
 root.KoralifeSponsors={segmentEnd,decorate,active,allowedNow,preview,breakItems};
})(typeof window!=="undefined"?window:globalThis);
