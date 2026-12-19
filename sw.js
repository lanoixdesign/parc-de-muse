/* MimsPark v142 — service worker anti-cache : HTML jamais en cache, purge totale des anciens caches, skipWaiting + clients.claim. Fichiers texte jamais en fallback.
   Cache uniquement l'app shell et les assets publics surs.
   JAMAIS /api/, jamais donnees privees, journal, courrier, photos. */
'use strict';
var VERSION = 'mimspark-v142-enclos-sport-fonctionnel';
var CACHE = VERSION + '-shell';
var CACHE_ASSETS = VERSION + '-assets';
/* v140 : shell minimal a l'installation (4 requetes, pas 14) ;
   icones/meta-interieur en cache a l'usage, apres l'entree. */
var SHELL = ['/offline.html', '/manifest.webmanifest',
  '/pwa/logo-mimspark-transparent.png', '/iso-meta/meta.json'];
function assetSur(url) {
  return url.origin === self.location.origin &&
    (/^\/iso-assets\/(assets|assets-interieur|joueurs|animaux|betes)\/[a-z0-9_-]+\.webp$/i.test(url.pathname) ||
     /^\/pwa\/[a-z0-9_-]+\.(png|ico)$/i.test(url.pathname) ||
     /^\/iso-meta\/(meta|meta-interieur|meta-joueurs)\.json$/.test(url.pathname));
}
self.addEventListener('install', function (e) {
  /* v131 (anti-cache v130 conserve) : prise de controle immediate, shell recharge sans cache
     HTTP et surtout sans '/' : le HTML perime ne peut plus revenir. */
  e.waitUntil(Promise.all([
    caches.open(CACHE).then(function (c) {
      return Promise.all(SHELL.map(function (u) {
        return fetch(u, { cache: 'no-store' }).then(function (rep) {
          if (rep.ok) return c.put(u, rep);
        }).catch(function () { /* un asset absent ne bloque pas l'installation */ });
      }));
    }),
    self.skipWaiting()
  ]));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (noms) {
    return Promise.all(noms.filter(function (n) {
      return n !== CACHE && n !== CACHE_ASSETS;
    }).map(function (n) { return caches.delete(n); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('message', function (e) {
  if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting();
  if (e.data && e.data.type === 'PURGE_CACHES130') {
    e.waitUntil(caches.keys().then(function (noms) {
      return Promise.all(noms.filter(function (n) {
        return n !== CACHE && n !== CACHE_ASSETS;
      }).map(function (n) { return caches.delete(n); }));
    }));
  }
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
  if (url.pathname === '/sw.js' || url.pathname === '/iso.html') {
    e.respondWith(fetch(req.url, { cache: 'no-store',
      credentials: 'same-origin' }));
    return;
  }
  if (req.mode === 'navigate') {
    /* v130 : navigation toujours reseau no-store, jamais de HTML
       en cache ; hors-ligne, seule la page offline dediee repond. */
    e.respondWith(fetch(req.url, { cache: 'no-store',
      credentials: 'same-origin' }).catch(function () {
      return caches.match('/offline.html');
    }));
    return;
  }
  if (url.pathname === '/manifest.webmanifest' ||
      /^\/iso-meta\/(meta|meta-interieur|meta-joueurs)\.json$/.test(url.pathname)) {
    /* v140 : cache d'abord (versionne, purge a chaque version =
       jamais stale apres deploiement), revalidation en arriere-plan
       seulement pour la meta, sans bloquer l'entree. */
    e.respondWith(caches.match(req).then(function (enCache) {
      var reseau = fetch(req.url, { credentials: 'same-origin' })
        .then(function (rep) {
          if (rep.ok) {
            var copie140 = rep.clone();
            caches.open(CACHE).then(function (c) {
              c.put(req, copie140); });
          }
          return rep;
        });
      if (enCache) { reseau.catch(function () {}); return enCache; }
      return reseau.catch(function () { return caches.match(req); });
    }));
    return;
  }
  if (!assetSur(url)) return;
  /* v140 : asset en cache versionne = zero requete reseau (avant :
     revalidation systematique en concurrence avec l'entree). */
  e.respondWith(caches.match(req).then(function (enCache) {
    if (enCache) return enCache;
    return fetch(req).then(function (rep) {
      if (rep.ok) {
        var copie = rep.clone();
        caches.open(CACHE_ASSETS).then(function (c) {
          c.put(req, copie); });
      }
      return rep;
    });
  }));
});
