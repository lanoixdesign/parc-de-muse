/* MimsPark v149 — navigation network-first patiente : un reseau lent ou un echec transitoire ne sert jamais la page hors-ligne. HTML jamais en cache, purge totale des anciens caches, skipWaiting + clients.claim. Fichiers texte jamais en fallback.
   Cache uniquement l'app shell et les assets publics surs.
   JAMAIS /api/, jamais donnees privees, journal, courrier, photos. */
'use strict';
var VERSION = 'mimspark-v149-accueil-sans-hud-fontaine-apercu';
var CACHE = VERSION + '-shell';
var CACHE_ASSETS = VERSION + '-assets';
/* v140 : shell minimal a l'installation (4 requetes, pas 14) ;
   icones/meta-interieur en cache a l'usage, apres l'entree. */
var SHELL = ['/offline.html', '/manifest.webmanifest',
  '/pwa/logo-mimspark-transparent.png', '/iso-meta/meta.json'];

/* v143 retour live Micael : page hors-ligne affichee alors que le
   serveur repondait. Une navigation ne tombe donc sur offline.html
   qu'apres plusieurs essais reseau patients. Le fetch se resout des
   les en-tetes recus : un serveur lent mais vivant gagne toujours
   contre la page hors-ligne. Toute reponse HTTP, meme en erreur,
   est rendue telle quelle : elle prouve que le serveur repond. */
var DELAIS_NAVIGATION143 = [15000, 10000, 10000];
var PAUSES_NAVIGATION143 = [700, 1800];
function attendre143(ms) {
  return new Promise(function (resoudre) { setTimeout(resoudre, ms); });
}
function fetchPatient143(url, delai) {
  var controleur = typeof AbortController !== 'undefined'
    ? new AbortController() : null;
  var minuteur = controleur ? setTimeout(function () {
    controleur.abort(); }, delai) : null;
  return fetch(url, { cache: 'no-store', credentials: 'same-origin',
    signal: controleur ? controleur.signal : undefined })
    .then(function (rep) {
      if (minuteur) clearTimeout(minuteur);
      return rep;
    }, function (err) {
      if (minuteur) clearTimeout(minuteur);
      throw err;
    });
}
function navigationReseau143(url) {
  var essai = function (i) {
    return fetchPatient143(url, DELAIS_NAVIGATION143[i])
      .catch(function (err) {
        if (i + 1 >= DELAIS_NAVIGATION143.length) throw err;
        return attendre143(PAUSES_NAVIGATION143[i] || 1800)
          .then(function () { return essai(i + 1); });
      });
  };
  return essai(0).catch(function () {
    return caches.match('/offline.html').then(function (horsLigne) {
      return horsLigne || new Response(
        'MimsPark est momentanement injoignable. Reessaie dans un instant.',
        { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
    });
  });
}
function purgerAnciensCaches143() {
  return caches.keys().then(function (noms) {
    return Promise.all(noms.filter(function (n) {
      return n !== CACHE && n !== CACHE_ASSETS;
    }).map(function (n) { return caches.delete(n); }));
  });
}
self.__mimsparkSw143 = { navigationReseau143: navigationReseau143,
  fetchPatient143: fetchPatient143,
  purgerAnciensCaches143: purgerAnciensCaches143,
  DELAIS_NAVIGATION143: DELAIS_NAVIGATION143 };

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
  e.waitUntil(purgerAnciensCaches143()
    .then(function () { return self.clients.claim(); }));
});
self.addEventListener('message', function (e) {
  if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting();
  if (e.data && (e.data.type === 'PURGE_CACHES130' ||
      e.data.type === 'PURGE_CACHES143')) {
    e.waitUntil(purgerAnciensCaches143());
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
    e.respondWith(fetchPatient143(req.url, 15000).catch(function () {
      return fetchPatient143(req.url, 10000);
    }));
    return;
  }
  if (req.mode === 'navigate') {
    /* v143 : navigation network-first patiente, jamais de HTML en
       cache ; offline.html seulement apres 3 echecs reseau. */
    e.respondWith(navigationReseau143(req.url));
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
