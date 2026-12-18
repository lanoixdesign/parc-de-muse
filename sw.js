/* MimsPark v95 — service worker PWA, fichiers texte jamais en fallback.
   Cache uniquement l'app shell et les assets publics surs.
   JAMAIS /api/, jamais donnees privees, journal, courrier, photos. */
'use strict';
var VERSION = 'mimspark-v101-construction-creation-separees';
var CACHE = VERSION + '-shell';
var CACHE_ASSETS = VERSION + '-assets';
var SHELL = ['/', '/offline.html', '/manifest.webmanifest',
  '/pwa/favicon-32.png', '/pwa/favicon-16.png', '/pwa/favicon.ico',
  '/pwa/icon-192.png', '/pwa/icon-512.png', '/pwa/icon-maskable-512.png',
  '/pwa/apple-touch-icon.png', '/pwa/logo-mimspark-transparent.png',
  '/pwa/icone-mimspark-transparent.png', '/pwa/logo-mimspark-horizontal-transparent.png',
  '/iso-meta/meta.json', '/iso-meta/meta-interieur.json', '/iso-meta/meta-joueurs.json'];
function assetSur(url) {
  return url.origin === self.location.origin &&
    (/^\/iso-assets\/(assets|assets-interieur|joueurs|animaux|betes)\/[a-z0-9_-]+\.webp$/i.test(url.pathname) ||
     /^\/pwa\/[a-z0-9_-]+\.(png|ico)$/i.test(url.pathname) ||
     /^\/iso-meta\/(meta|meta-interieur|meta-joueurs)\.json$/.test(url.pathname));
}
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return Promise.all(SHELL.map(function (u) {
      return c.add(u).catch(function () { /* un asset absent ne bloque pas l'installation */ });
    }));
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (noms) {
    return Promise.all(noms.filter(function (n) {
      return n.indexOf('mimspark-') === 0 && n !== CACHE && n !== CACHE_ASSETS;
    }).map(function (n) { return caches.delete(n); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('message', function (e) {
  if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting();
});
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url;
  try { url = new URL(req.url); } catch (err) { return; }
  if (url.origin !== self.location.origin) return;
  // Donnees vivantes et privees : reseau seulement, jamais en cache.
  if (url.pathname.indexOf('/api/') === 0 || url.pathname.indexOf('/data/') === 0) return;
  /* v93 : vrais fichiers texte, jamais le fallback app shell. */
  if (url.pathname === '/llms.txt' || url.pathname === '/mimspark.md' ||
      url.pathname === '/robots.txt' || url.pathname === '/sitemap.xml') return;
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(function (rep) {
      if (rep.ok && url.pathname === '/') {
        var copie = rep.clone();
        caches.open(CACHE).then(function (c) { c.put('/', copie); });
      }
      return rep;
    }).catch(function () {
      return caches.match('/').then(function (r) { return r || caches.match('/offline.html'); });
    }));
    return;
  }
  if (!assetSur(url)) return;
  e.respondWith(caches.match(req).then(function (enCache) {
    var reseau = fetch(req).then(function (rep) {
      if (rep.ok) {
        var copie = rep.clone();
        caches.open(CACHE_ASSETS).then(function (c) { c.put(req, copie); });
      }
      return rep;
    }).catch(function () { return enCache; });
    return enCache || reseau;
  }));
});
