// Koralife Radio app shell cache: keeps the app and the station scripts available for the next launch.
var SHELL="koralife-radio-shell-v1",STATION="koralife-radio-station-v1";
var SHELL_FILES=["./index.html","./radio.html","./manifest.webmanifest","./icon-192.png","./icon-512.png"];
self.addEventListener("install",function(e){
  e.waitUntil(caches.open(SHELL).then(function(c){return Promise.all(SHELL_FILES.map(function(f){return c.add(new Request(f,{cache:"reload"})).catch(function(){});}));}).then(function(){return self.skipWaiting();}));
});
self.addEventListener("activate",function(e){
  e.waitUntil(caches.keys().then(function(keys){return Promise.all(keys.filter(function(k){return k!==SHELL&&k!==STATION;}).map(function(k){return caches.delete(k);}));}).then(function(){return self.clients.claim();}));
});
self.addEventListener("fetch",function(e){
  var req=e.request;if(req.method!=="GET")return;
  var url=new URL(req.url);
  if(url.origin===self.location.origin){
    e.respondWith(fetch(req).then(function(res){var copy=res.clone();caches.open(SHELL).then(function(c){c.put(req,copy);});return res;}).catch(function(){return caches.match(req,{ignoreSearch:true}).then(function(hit){return hit||caches.match("./index.html");});}));
    return;
  }
  if(url.origin==="https://koralife.org"&&/\.(js|png|svg|jpg)$/.test(url.pathname)){
    e.respondWith(fetch(req).then(function(res){if(res&&(res.ok||res.type==="opaque")){var copy=res.clone();caches.open(STATION).then(function(c){c.put(req,copy);});}return res;}).catch(function(){return caches.match(req,{ignoreSearch:true});}));
  }
});
