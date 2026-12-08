/* Vistoria offline A&V: guarda o app no aparelho para abrir sem internet.
   Ao publicar uma versão nova do index.html, troque o número abaixo (v1 -> v2...). */
var CACHE = 'vistoria-offline-v1';
var ARQUIVOS = ['./', './index.html', './manifest.webmanifest', './icone-192.png', './icone-512.png', './icone-maskable-512.png', './apple-touch-icon.png'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ARQUIVOS); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(function (r) {
    var rede = fetch(e.request).then(function (resp) {
      if (resp && resp.ok && new URL(e.request.url).origin === location.origin) { var copia = resp.clone(); caches.open(CACHE).then(function (c) { c.put(e.request, copia); }); }
      return resp;
    }).catch(function () { return r; });
    return r || rede;   /* abre do aparelho na hora; se tiver internet, atualiza por trás */
  }));
});
