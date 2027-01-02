/* Koralife Radio anonymous listener statistics.
 * Reusable by the website and the Koralife Radio apps.
 * Sends only a temporary random session ID, platform, daypart and playback state.
 */
(function(root){
 "use strict";
 if(root.KoralifeRadioStats)return;
 var script=root.document&&root.document.currentScript;
 var KEY="koralife-radio-listener-v1";
 var DEFAULT_ENDPOINT="https://koralife-staging.onrender.com/api/v1/radio/heartbeat";
 var INTERVAL=60000;
 var UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
 var PREVIEW_HOSTS=["koralife-staging.onrender.com","koralife-radio-host-preview.onrender.com","koralife-interview-preview.onrender.com"];

 function station(t){
  try{
   var parts={},f=new Intl.DateTimeFormat("en-US",{timeZone:"America/New_York",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",hourCycle:"h23"});
   f.formatToParts(new Date(t)).forEach(function(p){parts[p.type]=p.value;});
   var h=Number(parts.hour)%24;
   return {day:parts.year+"-"+parts.month+"-"+parts.day,daypart:h>=5&&h<12?"morning":h>=12&&h<18?"midday":h>=18&&h<21?"evening":"night"};
  }catch(e){
   var d=new Date(t),hour=d.getUTCHours();
   return {day:d.toISOString().slice(0,10),daypart:hour>=5&&hour<12?"morning":hour>=12&&hour<18?"midday":hour>=18&&hour<21?"evening":"night"};
  }
 }
 function randomId(){
  var c=root.crypto;
  if(!c)return null;
  if(typeof c.randomUUID==="function")return c.randomUUID();
  if(typeof c.getRandomValues!=="function")return null;
  var b=c.getRandomValues(new Uint8Array(16));
  b[6]=(b[6]&15)|64;b[8]=(b[8]&63)|128;
  var s="";
  for(var i=0;i<b.length;i++)s+=(b[i]+256).toString(16).slice(1);
  return s.slice(0,8)+"-"+s.slice(8,12)+"-"+s.slice(12,16)+"-"+s.slice(16,20)+"-"+s.slice(20);
 }
 function detectPlatform(){
  try{
   var cap=root.Capacitor;
   if(cap){
    var p=typeof cap.getPlatform==="function"?cap.getPlatform():cap.platform;
    var native=typeof cap.isNativePlatform==="function"?cap.isNativePlatform():true;
    if(native&&(p==="ios"||p==="android"))return p;
   }
   var loc=root.location;
   if(loc){
    if(loc.protocol==="capacitor:"||loc.protocol==="ionic:")return "ios";
    if(loc.search&&typeof URLSearchParams==="function"){
     var app=new URLSearchParams(loc.search).get("app");
     if(app){
      var low=app.toLowerCase();
      if(low==="ios"||low==="android")return low;
     }
    }
    if(loc.protocol==="https:"&&loc.hostname==="localhost"){
     var ua=root.navigator&&root.navigator.userAgent||"";
     if(/android/i.test(ua))return "android";
    }
   }
   try{
    if(root.sessionStorage&&root.sessionStorage.getItem("koralife.openedFromIosRadioApp")==="1")return "ios";
   }catch(e){}
  }catch(e){}
  return "web";
 }

 function create(options){
  options=options||{};
  var endpoint=options.endpoint||DEFAULT_ENDPOINT;
  var now=options.now||function(){return Date.now();};
  var storageKey=options.storageKey||KEY;
  var memory=null,playing=false,lastSent=0,lastPlayed=false,destroyed=false,suspended=false;
  var queue=Promise.resolve(),retryAt=0,cleanups=[];

  function read(){
   try{
    var raw=root.sessionStorage.getItem(storageKey);
    if(!raw)return memory;
    var value=JSON.parse(raw);
    if(value&&typeof value.id==="string"&&UUID.test(value.id)&&typeof value.day==="string")return value;
   }catch(e){}
   return memory;
  }
  function save(value){
   memory=value;
   try{
    if(value)root.sessionStorage.setItem(storageKey,JSON.stringify(value));
    else root.sessionStorage.removeItem(storageKey);
   }catch(e){}
  }
  function identity(createNew){
   var current=read(),day=station(now()).day;
   if(current&&current.day===day)return current;
   if(current)save(null);
   if(!createNew)return null;
   var id=randomId();
   if(!id)return null;
   var next={id:id,day:day};save(next);return next;
  }
  function platform(){
   var p=options.platform||detectPlatform();
   return p==="ios"||p==="android"?p:"web";
  }
  function part(){
   try{
    var p=typeof options.getDaypart==="function"?options.getDaypart():null;
    if(p==="morning"||p==="midday"||p==="evening"||p==="night")return p;
   }catch(e){}
   return station(now()).daypart;
  }
  function send(session,active){
   if(!session)return;
   var payload={sessionId:session.id,platform:platform(),daypart:part(),active:!!active};
   queue=queue.then(function(){
    if(typeof root.fetch!=="function")return;
    if(now()<retryAt)return;
    var controller=typeof root.AbortController==="function"?new root.AbortController():null;
    var timeout=controller?root.setTimeout(function(){controller.abort();},8000):null;
    return root.fetch(endpoint,{
     method:"POST",
     headers:{"Content-Type":"application/json"},
     body:JSON.stringify(payload),
     credentials:"omit",
     referrerPolicy:"no-referrer",
     keepalive:true,
     mode:"cors",
     signal:controller?controller.signal:undefined
    }).then(function(response){
     if(response.status===429){
      var seconds=Number(response.headers&&response.headers.get("Retry-After"));
      retryAt=now()+Math.min(300,Math.max(60,seconds||60))*1000;
     }else if(response.status===410){
      var current=read();
      if(current&&current.id===payload.sessionId){save(null);lastSent=0;}
     }
    }).catch(function(){}).then(function(){if(timeout)root.clearTimeout(timeout);});
   }).catch(function(){});
  }
  function sendNow(active){
   var session=identity(active);
   if(!session)return;
   if(now()<retryAt)return;
   // Bound the queue if the network is unavailable.
   lastSent=now();
   send(session,active);
  }
  function update(active){
   if(destroyed||suspended)return;
   active=!!active;
   var t=now(),stored=read(),rotated=!!(stored&&stored.day!==station(t).day);
   if(rotated){
    // Do not link yesterday's identifier to today's identifier.
    save(null);
   }
   if(active){
    if(!lastPlayed||rotated||!lastSent||t-lastSent>=INTERVAL||t<lastSent)sendNow(true);
   }else if(lastPlayed){
    sendNow(false);
   }
   playing=active;lastPlayed=active;
  }
  function check(){
   if(destroyed||suspended)return;
   var active=playing;
   if(typeof options.isPlaying==="function"){
    try{active=!!options.isPlaying();}catch(e){active=false;}
   }
   update(active);
  }
  function listen(target,name,fn,capture){
   if(!target||typeof target.addEventListener!=="function")return;
   target.addEventListener(name,fn,capture||false);
   cleanups.push(function(){target.removeEventListener(name,fn,capture||false);});
  }
  function end(){
   if(lastPlayed)sendNow(false);
   lastPlayed=false;playing=false;
  }
  listen(root,"pagehide",function(){end();suspended=true;});
  listen(root,"pageshow",function(){suspended=false;check();});
  if(root.document)listen(root.document,"visibilitychange",function(){if(!root.document.hidden)check();});

  var existing=read();
  if(existing&&existing.day!==station(now()).day)save(null);
  var timer=root.setInterval(check,1000);

  return {
   setActive:update,
   check:check,
   on:listen,
   destroy:function(){
    if(destroyed)return;
    end();destroyed=true;root.clearInterval(timer);
    cleanups.forEach(function(fn){fn();});cleanups=[];
   }
  };
 }

 function attachAudio(audio,options){
  options=options||{};
  var opts={},k;
  for(k in options)if(Object.prototype.hasOwnProperty.call(options,k))opts[k]=options[k];
  opts.isPlaying=function(){return !audio.paused&&!audio.ended;};
  var tracker=create(opts);
  ["play","playing","pause","ended"].forEach(function(name){tracker.on(audio,name,tracker.check);});
  tracker.on(audio,"timeupdate",tracker.check);
  return tracker;
 }

 function attachRadio(options){
  options=options||{};
  var opts={},k;
  for(k in options)if(Object.prototype.hasOwnProperty.call(options,k))opts[k]=options[k];
  opts.isPlaying=function(){
   var r=root.KoralifeRadio;
   return !!(r&&typeof r.state==="function"&&r.state().playing);
  };
  var tracker=create(opts);
  // Event-driven updates also work while the phone is locked and timers slow down.
  if(root.document){
   ["playing","pause","ended","timeupdate"].forEach(function(name){
    tracker.on(root.document,name,function(e){
     var r=root.KoralifeRadio;
     if(r&&e&&(e.target===r.audio||(Array.isArray(r.decks)&&r.decks.indexOf(e.target)>=0)))root.setTimeout(tracker.check,0);
    },true);
   });
  }
  return tracker;
 }

 root.KoralifeRadioStats={create:create,attachAudio:attachAudio,attachRadio:attachRadio};

 try{
  if(script&&script.getAttribute("data-auto")==="true"){
   var host=root.location?root.location.hostname:"";
   var previewOnly=script.getAttribute("data-preview-only")==="true";
   var allowed=!previewOnly||PREVIEW_HOSTS.indexOf(host)>=0||host==="localhost"||host==="127.0.0.1";
   if(allowed){
    var endpoint=script.getAttribute("data-endpoint")||undefined;
    if(!endpoint&&host==="koralife-staging.onrender.com")endpoint="/api/v1/radio/heartbeat";
    attachRadio({endpoint:endpoint,platform:script.getAttribute("data-platform")||undefined});
   }
  }
 }catch(e){/* Listening must never depend on statistics. */}
})(typeof window!=="undefined"?window:globalThis);
