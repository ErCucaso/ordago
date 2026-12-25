/* Guarda el juego en el móvil: si alguien recarga sin cobertura, la página abre igual. */
var C='ordago-1';
self.addEventListener('install',function(e){self.skipWaiting();e.waitUntil(caches.open(C).then(function(c){return c.add(new Request(self.registration.scope,{cache:'reload'}))}).catch(function(){}))});
self.addEventListener('activate',function(e){e.waitUntil(self.clients.claim())});
self.addEventListener('fetch',function(e){
  if(e.request.mode!=='navigate')return;
  e.respondWith(caches.open(C).then(function(c){
    return c.match(self.registration.scope).then(function(g){
      var red=fetch(e.request).then(function(r){if(r.ok)c.put(self.registration.scope,r.clone());return r});
      if(!g)return red;
      red.catch(function(){});
      return Promise.race([red.catch(function(){return g}),new Promise(function(s){setTimeout(function(){s(g)},2500)})]);
    })}));
});
