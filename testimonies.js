"use strict";
(()=>{
 function mount(){
  const L=window.KoralifeLaunch;if(!L)return;
  const $=id=>document.getElementById(id);
  const KEY="koralife.testimonies";
  const topics=["Peace","Family","Healing","Gratitude","Recovery","New Beginnings"];
  const section=L.add("testimonies","Testimonies","testimonies-panel",
   '<span class="eyebrow">TESTIMONIES</span><h2>Stories of hope, shared with care.</h2>'+
   '<p class="muted">Every journey holds a moment worth remembering. Share what brought you peace, strength, or a fresh beginning. You are welcome to remain anonymous.</p>'+
   '<div class="testimony-invitation"><span class="eyebrow">AN INVITATION FROM KORALIFE</span><h3>What has lifted your heart?</h3>'+
   '<p>As we begin this new year, Koralife invites you to share a moment of hope. Choose a theme below, or write freely in your own words.</p>'+
   '<div class="testimony-prompts">'+
   '<button type="button" data-testimony-topic="Peace"><b>Peace</b><span>When did you find a moment of calm?</span></button>'+
   '<button type="button" data-testimony-topic="Family"><b>Family</b><span>What kindness brought you closer to someone you love?</span></button>'+
   '<button type="button" data-testimony-topic="Healing"><b>Healing</b><span>What helped you through a difficult season?</span></button>'+
   '<button type="button" data-testimony-topic="Gratitude"><b>Gratitude</b><span>What are you thankful for today?</span></button>'+
   '<button type="button" data-testimony-topic="Recovery"><b>Recovery</b><span>Which small step gave you strength to continue?</span></button>'+
   '<button type="button" data-testimony-topic="New Beginnings"><b>New Beginnings</b><span>What hope are you carrying into this new chapter?</span></button>'+
   '</div></div>'+
   '<div class="launch-card testimony-form-card"><h3>Share your testimony</h3>'+
   '<p id="testimony-privacy" class="muted">Your privacy matters. Leave your name blank to share as Anonymous. There is no gossip here. Please leave out other people’s names and personal contact details.</p>'+
   '<form id="testimony-form" novalidate>'+
   '<label for="testimony-name">First name (optional)</label><input id="testimony-name" name="firstName" type="text" maxlength="40" autocomplete="off" autocapitalize="words" aria-describedby="testimony-name-help"><small id="testimony-name-help">Anonymous if left blank.</small>'+
   '<label for="testimony-topic">Topic (optional)</label><select id="testimony-topic" name="topic"><option value="">Choose a topic</option>'+
   topics.map(t=>'<option value="'+t+'">'+t+'</option>').join("")+'</select>'+
   '<label for="testimony-text">Your testimony</label><textarea id="testimony-text" name="text" rows="5" minlength="10" maxlength="1500" required aria-describedby="testimony-count"></textarea><small id="testimony-count">0 / 1500</small>'+
   '<p class="tiny muted">Your words will be saved on this device and sent privately to Koralife for review. Nothing is published without review.</p>'+
   '<div class="testimony-actions"><button type="submit" id="testimony-submit" class="launch-green">Share your testimony</button><button type="button" id="testimony-done" class="secondary">Done</button></div>'+
   '<p id="testimony-status" role="status" aria-live="polite"></p></form></div>'+
   '<div id="testimony-own" hidden><h3>Your testimonies</h3><div id="testimony-list"></div></div>');
  if(!section)return;

  const home=document.querySelector(".section.doors[data-panel='home']");
  if(home){
   const highlight=document.createElement("section");
   highlight.className="section view-panel testimony-home";highlight.id="testimony-home";highlight.dataset.panel="home";
   const isIndex=!/\/app\.html$/.test(location.pathname);
   const link=view=>{
     const code=L.lang();
     return (isIndex?"app.html":"")+"?view="+view+(code!=="en"?"&lang="+code:"");
   };
   highlight.innerHTML='<div><span class="eyebrow">TESTIMONIES &amp; RADIO</span><h2>Share a little hope. Rest in a gentle moment.</h2><p>Tell us what brought you peace, privately and anonymously if you wish, or listen to scripture, prayers, and reflections with Maya and Leo.</p></div><div class="testimony-home-actions"><a id="home-testimonies" class="launch-green" href="app.html?view=testimonies">Share your testimony</a><a id="home-radio" class="secondary" href="app.html?view=radio">24-Hour Koralife Radio</a></div>';
   home.insertAdjacentElement("afterend",highlight);
   for(const [id,view] of [["home-testimonies","testimonies"],["home-radio","radio"]]){
    const a=$(id);
    const update=()=>{a.href=isIndex?link(view):"#"+view;};
    update();document.addEventListener("koralife:language",update);
    a.addEventListener("click",e=>{
      if(!isIndex){e.preventDefault();L.open(view);}
    });
   }
  }

  const form=$("testimony-form"),name=$("testimony-name"),topic=$("testimony-topic"),text=$("testimony-text"),status=$("testimony-status"),submit=$("testimony-submit");
  const tr=(en,h)=>L.lang()==="ha"?h:en;
  function read(){try{const v=JSON.parse(localStorage.getItem(KEY)||"[]");return Array.isArray(v)?v:[];}catch{return memory;}}
  let memory=[];
  function write(items){memory=items;try{localStorage.setItem(KEY,JSON.stringify(items));return true;}catch{return false;}}
  function clean(s){
   return String(s||"").replace(/<(script|style|iframe|object|embed)\b[^>]*>[\s\S]*?(?:<\/\1\s*>|$)/gi,"").replace(/<[^>]*>/g,"").replace(/[<>]/g,"").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g,"").trim();
  }
  function render(){
   const items=read(),list=$("testimony-list");
   list.replaceChildren();
   $("testimony-own").hidden=!items.length;
   for(const item of items.slice().reverse()){
    const card=L.el("article",null,"launch-card testimony-card");
    const head=L.el("div",null,"testimony-card-head");
    head.append(L.el("b",item.firstName||"Anonymous"));
    if(item.topic)head.append(L.el("span",item.topic,"launch-badge"));
    card.append(head,L.el("p",item.text,"testimony-text"));
    card.append(L.el("p",tr("Saved on your device · Submitted for Koralife review","An ajiye a na'urarka · An aika don Koralife ya duba"),"testimony-saved"));
    if(item.delivery==="local")card.append(L.el("p",tr("The review service could not be reached. Your copy remains on this device.","Ba a iya isa ga sabis na dubawa ba. Kwafin ka yana nan a na'urarka."),"tiny muted"));
    const actions=L.el("div",null,"testimony-actions");
    if(item.delivery==="local"){
     const retry=L.el("button",tr("Send again","Sake aikawa"),"secondary");retry.type="button";
     retry.onclick=async()=>{retry.disabled=true;await deliver(item.id);};
     actions.append(retry);
    }
    const del=L.el("button",tr("Remove from this device","Cire daga wannan na'urar"),"secondary");del.type="button";
    del.onclick=()=>{write(read().filter(x=>x.id!==item.id));render();};
    actions.append(del);card.append(actions);list.append(card);
   }
  }
  const endpoint=location.hostname==="koralife-staging.onrender.com"||["localhost","127.0.0.1"].includes(location.hostname)
    ?"/api/testimonies":"https://koralife-staging.onrender.com/api/testimonies";
  async function deliver(id){
   const item=read().find(x=>x.id===id);if(!item)return;
   let delivery="local",remoteId="";
   const controller=new AbortController();
   const timeout=setTimeout(()=>controller.abort(),15000);
   try{
    const r=await fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json"},credentials:"omit",
      body:JSON.stringify({firstName:item.firstName==="Anonymous"?"":item.firstName,topic:item.topic,text:item.text}),signal:controller.signal});
    if(r.ok){const data=await r.json();if(data.status==="pending"){delivery="queued";remoteId=data.id||"";}}
   }catch{}finally{clearTimeout(timeout);}
   const items=read(),saved=items.find(x=>x.id===id);
   if(saved){saved.delivery=delivery;if(remoteId)saved.remoteId=remoteId;write(items);}
   render();
   return delivery;
  }
  let sending=false;
  form.addEventListener("submit",async e=>{
   e.preventDefault();if(sending)return;
   const firstName=clean(name.value),body=clean(text.value),chosen=topics.includes(topic.value)?topic.value:"";
   if(firstName&&!/^[\p{L}\p{M}][\p{L}\p{M}'’-]*$/u.test(firstName)){
    status.textContent=tr("Please enter only a first name, or leave it blank to remain anonymous.","Da fatan ka rubuta sunan farko kawai, ko ka bar shi don a ɓoye sunanka.");name.focus();return;
   }
   if(body.length<10||body.length>1500){
    status.textContent=tr("Please write between 10 and 1,500 characters.","Da fatan ka rubuta haruffa tsakanin 10 da 1,500.");text.focus();return;
   }
   const item={id:Date.now().toString(36)+Math.random().toString(36).slice(2,8),firstName:firstName||"Anonymous",topic:chosen,text:body,createdAt:new Date().toISOString(),delivery:"sending"};
   const items=read();items.push(item);
   const stored=write(items.slice(-50));
   sending=true;submit.disabled=true;
   status.textContent=stored?tr("Saved on your device · Submitted for Koralife review","An ajiye a na'urarka · An aika don Koralife ya duba"):tr("Sending for Koralife review…","Ana aikawa don Koralife ya duba…");
   render();
   const delivery=await deliver(item.id);
   sending=false;submit.disabled=false;
   if(delivery==="queued"){
    status.textContent=stored?tr("Saved on your device · Submitted for Koralife review","An ajiye a na'urarka · An aika don Koralife ya duba"):tr("Submitted for Koralife review.","An aika don Koralife ya duba.");
   }else if(stored){
    status.textContent=tr("Saved on your device. The review service could not be reached; you can send it again below.","An ajiye a na'urarka. Ba a iya isa ga sabis na dubawa ba; za ka iya sake aikawa a ƙasa.");
   }else{
    status.textContent=tr("Your testimony could not be saved or sent. Please try again.","Ba a iya ajiyewa ko aika shaida ba. Da fatan ka sake gwadawa.");
    return;
   }
   form.reset();updateCount();
  });
  function updateCount(){$("testimony-count").textContent=text.value.length+" / 1500";}
  text.addEventListener("input",updateCount);
  $("testimony-done").onclick=()=>{if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();};
  section.querySelectorAll("[data-testimony-topic]").forEach(b=>b.addEventListener("click",()=>{
   topic.value=b.dataset.testimonyTopic;
   text.focus({preventScroll:true});
   beginEditing(text);
  }));

  // Position the form once for the initial focus and, if needed, once when the
  // keyboard first opens. Safari owns all subsequent scrolling and panning.
  function keepVisible(){
   const active=document.activeElement;
   if(!active||!form.contains(active)||!active.matches("input,textarea,select"))return;
   const vv=window.visualViewport;
   if(vv&&vv.scale>1.05)return;
   const offset=vv?vv.offsetTop:0;
   const nav=document.querySelector(".main-nav");
   const navRect=nav?nav.getBoundingClientRect():null;
   const navBottom=navRect&&navRect.bottom>offset?Math.min(navRect.bottom,offset+navRect.height):offset;
   const top=Math.max(offset,navBottom)+12;
   const bottom=(vv?offset+vv.height:window.innerHeight)-12;
   const r=active.getBoundingClientRect();
   let delta=0;
   if(active===text){
    const actions=form.querySelector(".testimony-actions");
    const end=actions?actions.getBoundingClientRect().bottom:submit.getBoundingClientRect().bottom;
    if(end>bottom)delta=Math.min(end-bottom,Math.max(0,r.top-top));
   }
   if(r.top-delta<top)delta=r.top-top;
   else if(r.bottom-delta>bottom)delta=Math.max(delta,Math.min(r.bottom-bottom,r.top-top));
   if(Math.abs(delta)>=2)window.scrollBy({top:delta,behavior:"instant"});
  }

  let editingField=null,focusTimer=null;
  let positioned=false,keyboardPositioned=false,interrupted=false,keyboardSeen=false;
  function keyboardOpen(){
   const vv=window.visualViewport;
   return !!vv&&vv.scale<=1.05&&Math.max(window.innerHeight,document.documentElement.clientHeight)-vv.height>100;
  }
  function cancelPosition(){clearTimeout(focusTimer);focusTimer=null;}
  function schedulePosition(){
   if(!editingField||interrupted||focusTimer!==null)return;
   if(positioned&&(keyboardPositioned||!keyboardOpen()))return;
   focusTimer=setTimeout(()=>{
    focusTimer=null;
    if(!editingField||document.activeElement!==editingField||interrupted)return;
    const open=keyboardOpen();
    if(positioned&&(keyboardPositioned||!open))return;
    positioned=true;
    if(open)keyboardPositioned=true;
    keepVisible();
   },350);
  }
  function beginEditing(field){
   if(!field||!form.contains(field)||!field.matches("input,textarea,select"))return;
   if(editingField===field)return;
   cancelPosition();
   editingField=field;positioned=false;keyboardPositioned=false;interrupted=false;keyboardSeen=false;
   document.body.classList.add("testimony-editing");
   schedulePosition();
  }
  form.addEventListener("focusin",e=>beginEditing(e.target));
  form.addEventListener("focusout",()=>setTimeout(()=>{
   const active=document.activeElement;
   if(active&&form.contains(active)&&active.matches("input,textarea,select"))return;
   cancelPosition();editingField=null;
   document.body.classList.remove("testimony-editing");
  },0));
  function stopAutomaticPosition(){
   if(!editingField)return;
   interrupted=true;cancelPosition();
  }
  form.addEventListener("input",stopAutomaticPosition);
  window.addEventListener("wheel",stopAutomaticPosition,{passive:true});
  window.addEventListener("touchmove",stopAutomaticPosition,{passive:true});
  if(window.visualViewport)window.visualViewport.addEventListener("resize",()=>{
   if(!editingField||interrupted)return;
   // Ignore panning, repeated resize events, pinch zoom, and keyboard dismissal.
   if(!keyboardPositioned&&keyboardOpen()){
    // Give the keyboard one settling period, even if it opens during the initial delay.
    if(!keyboardSeen){keyboardSeen=true;cancelPosition();}
    schedulePosition();
   }
  });
  document.addEventListener("koralife:language",render);
  render();
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount);else mount();
})();
