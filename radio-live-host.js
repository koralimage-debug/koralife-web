"use strict";
// Koralife Radio live host presenter (preview only, 29 Dec 2026).
// Adds recorded presenter segments and half-hour prayers for people in difficult situations
// on top of the arranged hour clock. The base clock is untouched, so songs, jingles, dramas,
// scheduled prayers and countdowns keep their order.
(function(root){
 const clips=()=>root.KoralifeLiveHostClips||{};
 const spanOf=t=>Number(t.segueAt)>0?Number(t.segueAt):Number(t.duration)||0;
 const fmt=new Intl.DateTimeFormat("en-US",{timeZone:"America/New_York",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"});
 function parts(ms){const p={};for(const x of fmt.formatToParts(new Date(ms)))if(x.type!=="literal")p[x.type]=Number(x.value);p.hour=p.hour%24;return p;}
 const pad=n=>String(n).padStart(2,"0");
 const daypartOf=h=>h>=5&&h<12?"morning":h>=12&&h<18?"midday":h>=18&&h<21?"evening":"night";
 const clip=name=>{const c=clips()[name];return c?{...c}:null;};
 const songSlug=t=>String(t.id||"").replace(/^radio-/,"");
 const dramaSlug=t=>String(t.id||"").replace(/^radio-drama-/,"");
 const isPrayerLike=t=>!!t&&(t.kind==="prayer"||t.kind==="sermon"||t.kind==="reflection");
 const isImaging=t=>!!t&&t.kind==="jingle";
 const DAY_PRAYERS=["healing","hardship-rent","grief","hardship-mortgage","finances","hardship-depression","loneliness","hardship-abuse","family","hardship-money","addiction","hardship-persecution","anxiety","hospital-prison","travellers","students","single-parents"];
 const NIGHT_PRAYERS=["night-anxiety","night-loneliness","night-grief","night-healing"];
 const EPOCH=Date.UTC(2026,11,20,5,0,0);
 // New Year's Eve (31 Dec) and New Year's Day (1 Jan) prayers, 29 Dec 2026.
 const NYE_PRAYERS=["01-thanksgiving","02-loved-ones","03-sick","04-jobs-debt","05-families","06-lonely","07-forgiveness","08-travel-night","09-young-people","10-nations","11-hope-2027","12-workers","13-anxious","14-crossover","16-church","15-faithful"];
 const NYD_PRAYERS=["01-dedication","02-blessing-2027","03-gratitude","04-hope","05-fresh-start","06-families-night"];
 const NYE_DATE="2026-12-31",NYD_DATE="2027-01-01";
 const WATCHNIGHT_START_MS=Date.parse("2026-12-31T23:00:00-05:00");
 // Happy New Year jingles live in the clip list under "hny-jingle-1..3" and are only used when present.
 function newYearJingles(){const out=[];for(let i=1;i<=3;i++){const c=clip("hny-jingle-"+i);if(c&&c.file)out.push({...c,kind:"jingle"});}return out;}
 const fresh=()=>({hny:0,dayPrayer:-1,nightPrayer:-1,lastPrayer:"",nye:-1,nyd:-1,nyeLead:0,nydLead:0,nydTurn:0,greet:{morning:0,midday:0,evening:0,night:0},id:0,maya:0,lead:0,halfLead:0,halfLeadNight:0,season:0,motiv:0,hours:0});
 const cache=new Map();

 const seasonOf=ms=>{const list=root.KoralifeBroadcastCalendar||[];const p=parts(ms);const date=p.year+"-"+pad(p.month)+"-"+pad(p.day);const e=list.find(e=>{const annual=e.start.length===5;const v=annual?date.slice(5):date;return e.start<=e.end?(v>=e.start&&v<=e.end):(v>=e.start||v<=e.end);});return e?e.id:null;};
 function segmentStart(core,when){
   const d=new Date(when),part=core.daypart(d);
   let start=d.getTime()-part.elapsed*1000;
   // Same rule as position(): when the season changes at midnight, the timeline restarts there.
   const p=parts(d);
   // Station midnight of d. The clock parts have no seconds, and the station offset is whole hours,
   // so the seconds come from the timestamp itself.
   const secondsIntoMinute=Math.floor(d.getTime()/1000)%60;
   let midnight=d.getTime()-(((p.hour%24)*60+p.minute)*60+secondsIntoMinute)*1000-d.getMilliseconds();
   if(midnight>start&&seasonOf(midnight-1)!==seasonOf(d.getTime()))start=midnight;
   return start;
 }

 // Presenter state entering this segment, carried from earlier dayparts so rotations continue.
 function enteringState(core,manifest,studio,filter,start,depth){
   const key=filter+"|"+start;
   if(cache.has(key))return cache.get(key);
   let state=fresh();
   if(depth<400&&start>EPOCH){
     const prevWhen=new Date(start-1000);
     const prevStart=segmentStart(core,prevWhen);
     if(prevStart<start){
       const prevBase=core.buildPlaylist(manifest,studio,filter,prevWhen);
       const prevIn=enteringState(core,manifest,studio,filter,prevStart,depth+1);
       state=decorate(prevBase,core,prevStart,prevIn,prevWhen,filter,manifest,studio).state;
     }
   }
   cache.set(key,state);
   return state;
 }

 function schedule(list,core,manifest,studio,filter,when){
   if(!list||!list.length||typeof when==="string")return list;
   const d=new Date(when);
   if(core.isWatchnight(d))return list;
   if(!Object.keys(clips()).length)return list;
   const start=segmentStart(core,d);
   const state=enteringState(core,manifest,studio,filter,start,0);
return decorate(list,core,start,state,d,filter,manifest,studio).out;
 }

 const decorated=new Map();
 function decorate(list,core,start,stateIn,when,filter,manifest,studio){
   const dkey=filter+"|"+start;
   if(decorated.has(dkey))return decorated.get(dkey);
   const state=JSON.parse(JSON.stringify(stateIn));
   const base=list.slice();
   const n=base.length;
   const before=Array.from({length:n+1},()=>[]);
   const after=Array.from({length:n},()=>[]);
   const baseAt=[];
   let c=0;
   for(const t of base){baseAt.push(c);c+=spanOf(t);}

   const safeBefore=i=>{
     if(i<=0||i>=n)return false;
     const t=base[i],prev=base[i-1];
     if(t.countdownDate)return false;
     if(prev.countdownDate)return false;
     if(t.kind==="drama")return false;
     if(prev.kind==="drama")return false;
     if(isImaging(prev)&&t.kind==="host"&&/radio-host-open-/.test(t.id))return false;
     if(prev.dramaTail)return false;
     return true;
   };

   // ---- presenter links ----
   const dateStr=ms=>{const p=parts(ms);return p.year+"-"+pad(p.month)+"-"+pad(p.day);};
   let hourOpens=0;
   for(let i=0;i<n;i++){
     const t=base[i],prev=i?base[i-1]:null,next=i+1<n?base[i+1]:null;
     const atMs=start+baseAt[i]*1000;
     const dp=daypartOf(parts(atMs).hour);
     if(t.kind==="host"&&/radio-host-open-/.test(t.id)){
       const k=hourOpens++;
       if(k%2===0){
         const g=clip("greet-"+dp+"-"+(state.greet[dp]++%3+1));
         if(g)after[i].push({...g,role:"greeting"});
         if(k%4===2||true){const ml=clip("maya-leo-"+(state.maya++%3+1));if(ml)after[i].push({...ml,role:"maya-leo"});}
         const ds=dateStr(atMs);
         let sn=null;
         if(ds==="2026-12-29")sn="season-dec29";
         else if(ds==="2026-12-30")sn="season-dec30";
         else if(ds==="2026-12-31")sn="season-dec31";
         else if(ds>="2027-01-01"&&ds<="2027-01-03")sn="season-newyear-"+(state.season++%3+1);
         if(sn){const sc=clip(sn);if(sc)after[i].push({...sc,role:"season"});}
       }
     }
     // Song intro before a song that follows a break, except right after the hour opener or a countdown.
     if(t.kind==="song"&&prev&&prev.kind!=="song"&&!prev.countdownDate&&!(prev.kind==="host"&&/radio-host-open-/.test(prev.id))){
       const intro=clip("song-intro-"+songSlug(t));
       if(intro)before[i].push({...intro,role:"song-intro"});
     }
     // Song back-announce after a song that is followed by a break, when it was not introduced.
     if(t.kind==="song"&&next&&next.kind!=="song"){
       const introduced=before[i].some(x=>x.role==="song-intro");
       const back=clip("song-back-"+songSlug(t));
       if(back&&!introduced)after[i].push({...back,role:"song-back"});
     }
     if(t.kind==="drama"){
       const slug=dramaSlug(t);
       if(prev&&prev.id==="radio-host-drama-intro"){const x=clip("drama-intro-"+slug);if(x)before[i-1].push({...x,role:"drama-intro"});}
       if(next&&next.id==="radio-host-drama-outro"){const x=clip("drama-outro-"+slug);if(x)after[i+1].push({...x,role:"drama-outro"});}
     }
     if(isPrayerLike(t)&&prev&&!isPrayerLike(prev)&&!prev.countdownDate&&safeBefore(i)){
       const x=clip("prayer-lead-"+(state.lead++%4+1));
       if(x)before[i].push({...x,role:"scheduled-prayer-lead"});
     }
     if(t.id==="radio-host-motivation-outro"){
       const x=clip("motivation-outro-"+(state.motiv++%3+1));
       if(x)after[i].push({...x,role:"motivation"});
     }
     // Gentle Maya and Leo reminder about once an hour, after a jingle that leads into songs.
     if(isImaging(t)&&next&&next.kind==="song"&&Math.floor(baseAt[i]/1800)%2===1){
       const x=clip("maya-leo-"+(state.maya++%3+1));
       if(x)after[i].push({...x,role:"maya-leo"});
     }
     if(isImaging(t)&&prev&&prev.kind==="song"&&!/radio-id-/.test(t.id)&&Math.floor(baseAt[i]/1800)%3===2&&safeBefore(i)){
       const x=clip("id-"+(state.id++%5+1));
       if(x)before[i].push({...x,role:"station-id"});
     }
   }

   // ---- assemble, tracking the real output clock ----
   const out=[];
   const outAt=[]; // output seconds at which base[i] starts
   let oc=0;
   const emit=x=>{out.push(x);oc+=spanOf(x);};
   for(let i=0;i<n;i++){
     for(const x of before[i])emit(x);
     outAt.push(oc);
     emit(base[i]);
     for(const x of after[i])emit(x);
   }
   const outEnd=oc;

   // ---- half-hour slots on the real output clock ----
   // Map output seconds to base index boundaries.
   const daypartEnd=(()=>{
     const p=core.daypart(new Date(start+1000));
     return p.remaining; // seconds from start+1s to daypart end, close enough
   })();
   const slots=[];
   for(let s=Math.ceil(start/1800000)*1800000;s<start+(daypartEnd-60)*1000;s+=1800000)slots.push(s);
   // Seconds from the segment start until this list stops being played: the daypart end, an earlier
   // midnight where the season changes (the timeline restarts there), or the start of Watchnight.
   const audibleEnd=(()=>{
     let end=start+(daypartEnd+1)*1000;
     const p0=parts(start+1000);
     const nextMidnight=start+1000+(((24-(p0.hour%24))*60-p0.minute)*60)*1000-((start+1000)%60000);
     if(nextMidnight<end&&seasonOf(nextMidnight-1)!==seasonOf(nextMidnight+1000))end=nextMidnight;
     if(start<WATCHNIGHT_START_MS&&WATCHNIGHT_START_MS<end)end=WATCHNIGHT_START_MS;
     return (end-start)/1000;
   })();

   // Last scheduled prayer of the previous daypart, relative to this segment start (negative seconds).
   let prevTailPrayerAt=null;
   let prevAiredHalfPrayer="";
   try{
     if(start>EPOCH){
       const prevWhen=new Date(start-1000);
       const prevStart=segmentStart(core,prevWhen);
       if(root.LHDEBUG)console.log('prev',new Date(start).toISOString(),new Date(prevStart).toISOString(),prevStart<start);
       if(prevStart<start){
         const prevList=schedule(core.buildPlaylist(manifest,studio,filter,prevWhen),core,manifest,studio,filter,prevWhen);
         let z=0;
         for(const t of prevList){
           const at=(prevStart-start)/1000+z;
           if(isPrayerLike(t)&&at<0&&at>-20*60)prevTailPrayerAt=at;
           if(t.halfHourPrayer&&at<0)prevAiredHalfPrayer=String(t.id||"").replace("live-host-prayer-","");
           z+=spanOf(t);
         }
       }
     }
   }catch(e){console.log('ERR',e.message)}
   const scheduledPrayerOut=[];
   out.forEach((t,k)=>{if(isPrayerLike(t)&&!t.halfHourPrayer)scheduledPrayerOut.push(k);});
   const outStartSec=[];
   {let z=0;for(const t of out){outStartSec.push(z);z+=spanOf(t);}}

   const inserts=[]; // {atOutIndex, items}
   const taken=new Set();
   for(const s of slots){
     const sec=(s-start)/1000;
     // boundary in output between items, nearest to the slot, that is safe
     let best=-1,bestDist=Infinity;
     for(let k=1;k<out.length;k++){
       const dist=Math.abs(outStartSec[k]-sec);
       if(dist>9*60)continue;
       // safe if the boundary is between base items and not inside presenter groups? allow before any item except fixed pairs
       const t=out[k],prev=out[k-1];
       if(t.countdownDate||prev.countdownDate)continue;
       if(t.kind==="drama"||prev.kind==="drama")continue;
       if(prev.dramaTail)continue;
       if(isImaging(prev)&&t.kind==="host"&&/radio-host-open-/.test(t.id))continue;
       if(t.liveHost&&prev.liveHost&&prev.role!=="song-back")continue;
       if(taken.has(k))continue;
       if(dist<bestDist){best=k;bestDist=dist;}
     }
     if(best<0)continue;
     taken.add(best);
     const p=parts(s);
     const airDp=daypartOf(parts(start+outStartSec[best]*1000).hour);
     const slotDp=daypartOf(p.hour);
     const night=slotDp==="night"&&airDp==="night";
     const pieces=[];
     const tc=clip("time-"+pad(p.hour)+pad(p.minute));
     if(tc)pieces.push({...tc,role:"time"});
     // Skip the extra prayer when a scheduled prayer is within 12 minutes of this spot.
     // A scheduled prayer anywhere in this half-hour window (or just before the slot) already covers it.
     // Covered when a scheduled prayer falls in this half-hour window.
     let near=false;
     {
       // Look for a safe boundary inside this half-hour window that is at least 11 minutes
       // from every scheduled prayer, so the new prayer never doubles up near one.
       let alt=-1,altDist=Infinity;
       for(let k=1;k<out.length;k++){
         const at=outStartSec[k];
         if(at<sec-3*60||at>=sec+27*60)continue;
         const t=out[k],prev=out[k-1];
         if(t.countdownDate||prev.countdownDate||t.kind==="drama"||prev.kind==="drama"||prev.dramaTail)continue;
         if(isImaging(prev)&&t.kind==="host"&&/radio-host-open-/.test(t.id))continue;
         if(taken.has(k)&&k!==best)continue;
         if(scheduledPrayerOut.some(q=>Math.abs(outStartSec[q]-at)<11*60))continue;
       // The previous daypart usually closes with a prayer or sermon, so keep the first
       // 12 minutes of a daypart free of the extra prayer.
       if(at<12*60&&start>EPOCH)continue;
         const dist=Math.abs(at-sec);
         if(dist<altDist){alt=k;altDist=dist;}
       }
       if(alt>=0){if(alt!==best){taken.delete(best);best=alt;taken.add(best);}}
       else near=true;
     }
     // Otherwise add one, unless a scheduled prayer is within 10 minutes of this spot (no doubling).
     if(!near&&scheduledPrayerOut.some(k=>Math.abs(outStartSec[k]-outStartSec[best])<10*60)){
       // try a later safe boundary inside the window, at least 10 minutes from scheduled prayers
       let alt=-1,altDist=Infinity;
       for(let k=1;k<out.length;k++){
         const at=outStartSec[k];
         if(at<sec||at>=sec+28*60)continue;
         const t=out[k],prev=out[k-1];
         if(t.countdownDate||prev.countdownDate||t.kind==="drama"||prev.kind==="drama"||prev.dramaTail)continue;
         if(isImaging(prev)&&t.kind==="host"&&/radio-host-open-/.test(t.id))continue;
         if(taken.has(k))continue;
         if(scheduledPrayerOut.some(q=>Math.abs(outStartSec[q]-at)<10*60))continue;
         if(at-sec<altDist){alt=k;altDist=at-sec;}
       }
       if(alt>=0){taken.delete(best);best=alt;taken.add(best);}
       else near=true;
     }
     const slotDate=dateStr(s);
     const christianOk=(!filter||filter==="all"||filter==="christian");
     // Only slots whose prayer will actually be heard from this list count toward the rotation.
     const heard=outStartSec[best]<audibleEnd-30;
     const nyeSlot=slotDate===NYE_DATE&&s<WATCHNIGHT_START_MS&&christianOk&&heard&&!!clip("nye-prayer-"+NYE_PRAYERS[0]);
     const nydSlot=slotDate===NYD_DATE&&christianOk&&heard&&!!clip("nyd-prayer-"+NYD_PRAYERS[0]);
     if(nyeSlot){
       // Keep the prayer inside the audible part of this segment.
       if(outStartSec[best]>audibleEnd-150){
         let alt=-1;
         for(let k=best-1;k>=1;k--){
           if(taken.has(k))continue;
           const t=out[k],prev=out[k-1];
           if(t.countdownDate||prev.countdownDate||t.kind==="drama"||prev.kind==="drama"||prev.dramaTail)continue;
           if(isImaging(prev)&&t.kind==="host"&&/radio-host-open-/.test(t.id))continue;
           if(outStartSec[k]<(s-start)/1000-12*60)break;
           alt=k;break;
         }
         if(alt>=0){taken.delete(best);best=alt;taken.add(best);}
       }
       // New Year's Eve: a New Year's Eve prayer at every half-hour slot, even where the regular
       // half-hour prayer would give way to a scheduled prayer. Rotate in a fixed order, no repeats
       // back-to-back; the crossover prayer falls on the last slot before Watchnight.
       state.nye=(state.nye+1)%NYE_PRAYERS.length;
       const name=NYE_PRAYERS[state.nye];
       state.lastPrayer="nye-"+name;
       const h=p.hour;
       const band=h<5?"early":h<12?"morning":h<18?"midday":h<21?"evening":"late";
       const lead=clip("nye-lead-"+band+"-"+(state.nyeLead++%2+1));
       const pr=clip("nye-prayer-"+name);
       if(lead)pieces.push({...lead,role:"newyear-eve-lead"});
       if(pr)pieces.push({...pr,role:"newyear-eve-prayer"});
     }else if(nydSlot&&(state.nydTurn++%2===0)){
       // New Year's Day: New Year's Day prayers alternate with the normal hardship prayers.
       state.nyd=(state.nyd+1)%NYD_PRAYERS.length;
       const name=NYD_PRAYERS[state.nyd];
       state.lastPrayer="nyd-"+name;
       const lead=clip((night?"nyd-lead-night-":"nyd-lead-")+(state.nydLead++%2+1));
       const pr=clip("nyd-prayer-"+name);
       if(lead)pieces.push({...lead,role:"newyear-day-lead"});
       if(pr)pieces.push({...pr,role:"newyear-day-prayer"});
     }else if(!near&&christianOk){
       const pool=night?NIGHT_PRAYERS:DAY_PRAYERS;
       const key=night?"nightPrayer":"dayPrayer";
       let idx=(state[key]+1)%pool.length;
       if(pool[idx]===state.lastPrayer)idx=(idx+1)%pool.length;
       // A season change at midnight can leave later, unaired prayers in the previous list's rotation.
       // Keep the first half-hour prayer of this segment different from the last one that actually aired.
       if(prevAiredHalfPrayer&&pool[idx]===prevAiredHalfPrayer)idx=(idx+1)%pool.length;
       state[key]=idx;
       const name=pool[idx];
       state.lastPrayer=name;
       const leadName=night?"halfhour-lead-night-"+(state.halfLeadNight++%2+1):"halfhour-lead-"+(state.halfLead++%3+1);
       const lead=clip(leadName),pr=clip("prayer-"+name);
       if(lead)pieces.push({...lead,role:"prayer-lead"});
       if(pr)pieces.push({...pr,role:"halfhour-prayer"});
     }
     inserts.push({k:best,pieces});
   }
   inserts.sort((a,b)=>a.k-b.k);
   const final=[];
   let ii=0;
   for(let k=0;k<out.length;k++){
     while(ii<inserts.length&&inserts[ii].k===k){for(const x of inserts[ii].pieces)final.push(x);ii++;}
     final.push(out[k]);
   }
   // Daypart edges: the next daypart opens with a station jingle, so this segment must not
   // run a jingle across its end, and its last jingle must not be the same one the next
   // daypart opens with. Drop a jingle that would be cut off, or that would repeat the opener.
   {
     const limit=daypartEnd;
     let z=0;
     for(let k=0;k<final.length;k++){
       const sp=spanOf(final[k]);
       if(z<limit&&z+sp>limit+1&&final[k].kind==="jingle"&&k>0){
         // Only if it starts within the last moments before the boundary or crosses it.
         if(limit-z<sp){final.splice(k,1);break;}
       }
       z+=sp;
     }
     // Cheap lookup: each daypart always opens with the same station jingle, so no playlist rebuild.
     const nextOpener={night:"radio-id-keep-the-hope-playing",morning:"radio-id-you-are-not-alone",midday:"radio-id-music-and-encouragement",evening:"radio-id-stay-with-us"};
     const here=String(core.daypart(new Date(start+1000)).key).split(":")[0];
     const nextWhen=new Date(start+(limit+2)*1000);
     const opener=core.isWatchnight(nextWhen)?null:(nextOpener[here]||null);
     if(opener){
       // The daypart list can be longer than the daypart, so the last jingle heard before
       // the boundary is the last jingle that starts before the boundary, not the last in the list.
       let last=-1,zz=0;
       for(let k=0;k<final.length;k++){
         if(zz>=limit)break;
         if(final[k].kind==="jingle")last=k;
         zz+=spanOf(final[k]);
       }
       if(last>0&&final[last].id===opener)final.splice(last,1);
     }
   }
   // Longer New Year prayers can push a late slot past the end of the segment, where it would
   // never be heard. Move any New Year prayer block that starts too late to an earlier safe spot.
   if(final.some(t=>t.role==="newyear-eve-prayer"||t.role==="newyear-day-prayer")){
     const starts=[];{let z=0;for(const t of final){starts.push(z);z+=spanOf(t);}}
     const isNY=t=>t.role==="newyear-eve-prayer"||t.role==="newyear-day-prayer";
     for(let k=0;k<final.length;k++){
       if(!isNY(final[k]))continue;
       let b=k;
       while(b>0&&(final[b-1].role==="newyear-eve-lead"||final[b-1].role==="newyear-day-lead"))b--;
       while(b>0&&final[b-1].role==="time")b--;
       const blockLen=(()=>{let n=0;for(let q=b;q<=k;q++)n+=spanOf(final[q]);return n;})();
       if(starts[b]+blockLen<=audibleEnd-5)continue;
       // find an earlier safe boundary, after the previous prayer block
       let prevEnd=0;
       for(let q=b-1;q>=0;q--){if(isNY(final[q])||final[q].halfHourPrayer){prevEnd=q+1;break;}}
       let target=-1;
       for(let q=b-1;q>prevEnd;q--){
         const t=final[q],prev=final[q-1];
         if(starts[q]<audibleEnd-blockLen-12*60)break;
         if(t.countdownDate||prev.countdownDate||t.kind==="drama"||prev.kind==="drama"||prev.dramaTail)continue;
         if(isImaging(prev)&&t.kind==="host"&&/radio-host-open-/.test(t.id))continue;
         if(t.liveHost&&prev.liveHost)continue;
         if(starts[q]+blockLen>audibleEnd-5)continue;
         target=q;break;
       }
       if(target>=0){
         const block=final.splice(b,k-b+1);
         final.splice(target,0,...block);
         starts.length=0;let z=0;for(const t of final){starts.push(z);z+=spanOf(t);}
       }
     }
   }
   // Happy New Year jingles: on New Year's Day only, they become the jingles between segments,
   // starting with the first jingle right after Watchnight ends at midnight. Rotate the three,
   // never the same one twice in a row (including across daypart edges).
   {
     const hny=newYearJingles();
     if(hny.length){
       const segDate=dateStr(start+1000);
       const nextDate=dateStr(start+1000+24*3600e3);
       if(segDate===NYD_DATE||nextDate===NYD_DATE){
         let prevJingle=previousDaypartLastJingle(core,manifest,studio,filter,start);
         let zz=0;
         for(let k=0;k<final.length;k++){
           const t=final[k];
           const at=zz;zz+=spanOf(t);
           if(t.kind!=="jingle")continue;
           // The overnight list runs past midnight, so judge each jingle by its own air date.
           if(dateStr(start+at*1000+200)!==NYD_DATE){prevJingle=t.id;continue;}
           let pick=hny[state.hny++%hny.length];
           if(hny.length>1&&prevJingle&&pick.id===prevJingle)pick=hny[state.hny++%hny.length];
           final[k]={...pick};
           prevJingle=pick.id;
         }
       }
     }
   }
   const result={out:final,state};
   decorated.set(dkey,result);
   return result;
 }

 function previousDaypartLastJingle(core,manifest,studio,filter,start){
   try{
     if(start<=EPOCH)return "";
     const prevWhen=new Date(start-1000);
     if(core.isWatchnight(prevWhen))return "";
     const prevStart=segmentStart(core,prevWhen);
     if(!(prevStart<start))return "";
     const prevList=schedule(core.buildPlaylist(manifest,studio,filter,prevWhen),core,manifest,studio,filter,prevWhen);
     // Only jingles that were actually heard before this segment started.
     const limit=(start-prevStart)/1000;
     let z=0,last="";
     for(const t of prevList){
       if(z>=limit-0.5)break;
       if(t.kind==="jingle")last=t.id;
       z+=spanOf(t);
     }
     return last;
   }catch(e){}
   return "";
 }

 root.KoralifeLiveHost={schedule};
})(typeof window!=="undefined"?window:globalThis);
