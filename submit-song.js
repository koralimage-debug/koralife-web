"use strict";
(()=>{
 const form=document.getElementById("song-form");
 if(!form)return;
 const $=id=>document.getElementById(id);
 const started=$("formStartedAt");
 started.value=String(Date.now());
 const date=$("signatureDate");
 if(!date.value){const d=new Date();date.value=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");}

 // Production (koralife.org) is a static site, so it sends submissions to the Koralife server.
 const host=location.hostname;
 const endpoint=(host==="koralife.org"||host==="www.koralife.org")
  ?"https://koralife-staging.onrender.com/api/artist-submissions"
  :"/api/artist-submissions";

 const MAX_AUDIO=30*1024*1024,MAX_COVER=5*1024*1024;
 const AUDIO_EXT=/\.(mp3|wav|m4a)$/i,COVER_EXT=/\.(jpe?g|png|webp)$/i;
 const mb=n=>(n/1024/1024).toFixed(1)+" MB";

 function fileCheck(input,note,pattern,max,label){
  const f=input.files&&input.files[0];
  note.classList.remove("bad");
  if(!f){note.textContent="";return true;}
  if(!pattern.test(f.name)){note.textContent="Please choose "+label+".";note.classList.add("bad");return false;}
  if(f.size>max){note.textContent="This file is "+mb(f.size)+". The limit is "+mb(max).replace(".0","")+".";note.classList.add("bad");return false;}
  note.textContent=f.name+" ("+mb(f.size)+")";
  return true;
 }
 $("audio").addEventListener("change",()=>fileCheck($("audio"),$("audio-note"),AUDIO_EXT,MAX_AUDIO,"an MP3, WAV or M4A file"));
 $("cover").addEventListener("change",()=>fileCheck($("cover"),$("cover-note"),COVER_EXT,MAX_COVER,"a JPG, PNG or WebP image"));

 const proWhich=$("pro-which");
 form.querySelectorAll('input[name="proMember"]').forEach(r=>r.addEventListener("change",()=>{
  const yes=form.querySelector('input[name="proMember"]:checked');
  proWhich.hidden=!(yes&&yes.value==="yes");
 }));

 const labels={artistName:"Artist or stage name",legalName:"Legal name",email:"Email",phone:"Phone",country:"Country",songTitle:"Song title",genre:"Genre",faithCategory:"Faith category",cleanLyrics:"Clean lyrics confirmation",audio:"Audio file",audioType:"Audio file (MP3, WAV or M4A)",coverType:"Cover art (JPG, PNG or WebP)",links:"Links",consentOwnership:"Consent: ownership or permission",consentLicense:"Consent: license to Koralife",consentNoPayment:"Consent: no payment owed",consentWithdraw:"Consent: withdrawal with 30 days' notice",consentPro:"Consent: performing rights statement",consentSamples:"Consent: no uncleared samples",consentRemoval:"Consent: Koralife may decline or remove",proMember:"Performing rights membership (yes or no)",proOrganizations:"Which performing rights organization",signature:"Signature",signatureDate:"Date",consentVersion:"Consent version"};

 function showErrors(items){
  const box=$("form-errors");
  box.innerHTML="";
  if(!items.length){box.hidden=true;return;}
  const p=document.createElement("p");p.textContent="Please check the following:";p.style.margin="0";
  const ul=document.createElement("ul");
  for(const it of items){const li=document.createElement("li");li.textContent=it.text;ul.append(li);}
  box.append(p,ul);box.hidden=false;box.focus({preventScroll:true});
  box.scrollIntoView({block:"center",behavior:"smooth"});
 }

 function validate(){
  const bad=[];
  form.querySelectorAll(".invalid").forEach(e=>e.classList.remove("invalid"));
  const need=(name,test)=>{
   const els=[...form.querySelectorAll('[name="'+name+'"]')];
   const ok=test(els);
   if(!ok){bad.push({name,text:labels[name]||name});els.forEach(e=>{if(e.type!=="checkbox"&&e.type!=="radio")e.classList.add("invalid");});}
  };
  const val=n=>(form.elements[n]&&form.elements[n].value||"").trim();
  need("artistName",()=>val("artistName").length>0);
  need("legalName",()=>val("legalName").length>1);
  need("email",()=>/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val("email")));
  need("phone",()=>!val("phone")||/^[+\d][\d\s().-]{5,}$/.test(val("phone")));
  need("country",()=>val("country").length>1);
  need("songTitle",()=>val("songTitle").length>0);
  need("genre",()=>val("genre").length>0);
  need("faithCategory",els=>els.some(e=>e.checked));
  need("cleanLyrics",els=>els.some(e=>e.checked));
  const audio=$("audio").files[0];
  if(!audio)bad.push({name:"audio",text:labels.audio});
  else if(!fileCheck($("audio"),$("audio-note"),AUDIO_EXT,MAX_AUDIO,"an MP3, WAV or M4A file"))bad.push({name:"audio",text:labels.audioType});
  const cover=$("cover").files[0];
  if(cover&&!fileCheck($("cover"),$("cover-note"),COVER_EXT,MAX_COVER,"a JPG, PNG or WebP image"))bad.push({name:"cover",text:labels.coverType});
  for(const n of ["consentOwnership","consentLicense","consentNoPayment","consentWithdraw","consentPro","consentSamples","consentRemoval"])need(n,els=>els.some(e=>e.checked));
  const pro=form.querySelector('input[name="proMember"]:checked');
  need("proMember",()=>!!pro);
  if(pro&&pro.value==="yes")need("proOrganizations",()=>val("proOrganizations").length>0);
  need("signature",()=>val("signature").length>1);
  need("signatureDate",()=>/^\d{4}-\d{2}-\d{2}$/.test(val("signatureDate")));
  return bad;
 }

 // Keep the focused field and the submit button visible when the phone keyboard opens.
 function keepVisible(el){
  if(!el||!el.scrollIntoView)return;
  setTimeout(()=>{
   const vv=window.visualViewport;
   const r=el.getBoundingClientRect();
   const top=vv?vv.offsetTop:0,bottom=vv?vv.offsetTop+vv.height:window.innerHeight;
   if(r.top<top+12||r.bottom>bottom-12)el.scrollIntoView({block:"center",behavior:"smooth"});
  },300);
 }
 form.addEventListener("focusin",e=>{if(e.target.matches("input,textarea,select,button"))keepVisible(e.target);});
 if(window.visualViewport)window.visualViewport.addEventListener("resize",()=>{const a=document.activeElement;if(a&&form.contains(a))keepVisible(a);});

 form.addEventListener("submit",async e=>{
  e.preventDefault();
  const bad=validate();
  if(bad.length){showErrors(bad);return;}
  showErrors([]);
  const btn=$("submit-song");
  btn.disabled=true;btn.textContent="Sending your song…";
  try{
   const data=new FormData(form);
   if(!$("cover").files[0])data.delete("cover");
   const res=await fetch(endpoint,{method:"POST",body:data});
   let body={};try{body=await res.json();}catch{}
   if(res.status===202){
    form.hidden=true;
    const ok=$("song-success");ok.hidden=false;
    if(body.id)$("song-reference").textContent="Your reference: "+body.id;
    ok.focus({preventScroll:true});ok.scrollIntoView({block:"start"});
    return;
   }
   if(res.status===429)showErrors([{text:"Too many submissions from this connection. Please try again later."}]);
   else if(res.status===413)showErrors([{text:body.message||"The song must be 30 MB or smaller."}]);
   else if(Array.isArray(body.fields))showErrors(body.fields.map(f=>({text:labels[f]||f})));
   else showErrors([{text:body.message||"Your song could not be sent. Please try again, or email info@koralife.org."}]);
  }catch{
   showErrors([{text:"Your song could not be sent. Please check your connection and try again, or email info@koralife.org."}]);
  }finally{
   btn.disabled=false;btn.textContent="Sign and donate my song";
  }
 });
})();
