/* Koralife visit counter.
 * Sends one small, anonymous notice per page view to the private Koralife server.
 * No cookies, no stored identifiers, no outside tracking company.
 * It never blocks or changes the page; any failure is ignored.
 */
(function(){
 "use strict";
 try{
  if(window.__koralifeVisitSent)return;
 if(window.parent!==window){var guide=new URLSearchParams(location.search).get("guide");if(guide==="maya"||guide==="leo")return;}
  window.__koralifeVisitSent=true;
  if(navigator.webdriver)return;
  var host=location.hostname;
  var app=/^(capacitor|ionic):$/.test(location.protocol)||host==="localhost";
  if(!(host==="koralife.org"||host==="www.koralife.org"||app))return;
  var send=function(){
   try{
    var body=JSON.stringify({p:location.pathname||"/",r:document.referrer||""});
    var url="https://koralife-staging.onrender.com/api/v1/visits";
    if(navigator.sendBeacon){
     try{if(navigator.sendBeacon(url,new Blob([body],{type:"text/plain"})))return;}catch(e){}
    }
    if(window.fetch)fetch(url,{method:"POST",body:body,keepalive:true,mode:"cors",credentials:"omit",headers:{"Content-Type":"text/plain"}}).catch(function(){});
   }catch(e){}
  };
  if(document.readyState==="complete")setTimeout(send,0);
  else window.addEventListener("load",function(){setTimeout(send,0);},{once:true});
 }catch(e){}
})();
