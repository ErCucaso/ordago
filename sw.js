/* Guarda el juego en el móvil: abre al instante y sin cobertura. V debe ser igual que VER en app.js. */
var V=6, C='ordago-'+V, INI=self.registration.scope;
function bajar(exige){ /* solo se guarda la página si ha llegado entera */
  return fetch(new Request(INI,{cache:'no-cache'})).then(function(r){
    if(!r.ok)throw 0;
    return r.clone().text().then(function(t){if(exige&&t.indexOf('VER='+V+';')<0)throw 0;return caches.open(C)}).then(function(c){return c.put(INI,r)})});
}
self.addEventListener('install',function(e){self.skipWaiting();e.waitUntil(bajar(true))});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return /^ordago-/.test(k)&&k!==C}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}).then(function(){revisar()}));
});
/* una página abierta con otra versión se recarga una vez; la partida sigue donde estaba */
function revisar(){
  self.clients.matchAll({type:'window'}).then(function(cs){cs.forEach(function(c){
    var m=new MessageChannel(),t=setTimeout(ir,1500);
    function ir(){try{c.navigate(c.url).catch(function(){})}catch(e){}}
    m.port1.onmessage=function(e){clearTimeout(t);if(e.data!==V)ir()};
    c.postMessage('version',[m.port2]);
  })});
}
self.addEventListener('fetch',function(e){
  if(e.request.mode!=='navigate')return;
  e.respondWith(caches.open(C).then(function(c){return c.match(INI)}).then(function(g){
    if(!g)return fetch(e.request);
    e.waitUntil(bajar(false).catch(function(){}));   /* la copia se renueva por detrás para la próxima vez */
    return g;
  }));
});
