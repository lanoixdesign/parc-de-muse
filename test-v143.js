// Tests v143 : navigation network-first patiente, jamais de faux
// hors-ligne sur reseau lent ou echec transitoire.
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const lire = n => fs.readFileSync(path.join(__dirname, n), 'utf8');
const iso = lire('iso.html'), app = lire('app.js'), sw = lire('sw.js');
const offline = lire('offline.html');

assert.ok(iso.includes('MimsPark · v144'));
assert.ok(iso.includes('<script data-boot="v144">'));
assert.ok(iso.includes('window.__mimsparkVersion = 144'));
assert.ok(app.includes('const VERSION_SERVEUR138 = 144'));
assert.ok(sw.includes('mimspark-v144-creation-droite-bascule-panneaux'));
assert.ok(sw.includes('DELAIS_NAVIGATION143 = [15000, 10000, 10000]'));
assert.ok(!sw.includes("fetch(req.url, { cache: 'no-store',\n      credentials: 'same-origin' }).catch(function () {\n      return caches.match('/offline.html');"),
  'ancien fallback immediat supprime');
// Page hors-ligne : auto-retry sante, purge, version serveur.
assert.ok(offline.includes('/api/sante?t='));
assert.ok(offline.includes('essayer143(false)'));
assert.ok(offline.includes("addEventListener('online'"));
assert.ok(offline.includes('PURGE_CACHES143'));
assert.ok(offline.includes("url.searchParams.set('v'"));
assert.ok(!offline.includes('onclick="location.reload()"'),
  'bouton ne recharge plus aveuglement');
// Boot : sante patiente + retries bornes.
assert.ok(iso.includes('__mimsparkSante130(6000)'));
assert.ok(iso.includes('__mimsparkEssaisVersion143'));

async function simuler(fetchImpl, cachesImpl) {
  const handlers = {};
  const bac = {
    console, URL, Promise, setTimeout, clearTimeout,
    AbortController, Response,
    fetch: fetchImpl,
    caches: cachesImpl,
    location: { origin: 'https://mimspark.fr' },
    skipWaiting: () => Promise.resolve(),
    clients: { claim: () => Promise.resolve() },
    addEventListener: (nom, fn) => { handlers[nom] = fn; }
  };
  bac.self = bac;
  vm.runInNewContext(sw, bac);
  return { api: bac.__mimsparkSw143, handlers };
}
const cachesBase = () => {
  const noms = ['mimspark-v142-enclos-sport-fonctionnel-shell',
    'mimspark-v144-creation-droite-bascule-panneaux-shell',
    'mimspark-v144-creation-droite-bascule-panneaux-assets', 'vieux-cache'];
  return {
    noms,
    keys: async () => noms.slice(),
    delete: async n => {
      const i = noms.indexOf(n); if (i >= 0) noms.splice(i, 1);
      return i >= 0;
    },
    match: async u => u === '/offline.html'
      ? new Response('OFFLINE', { status: 200 }) : undefined,
    open: async () => ({ put: async () => {} })
  };
};

(async () => {
  // 1. Serveur lent mais vivant : reponse reseau, jamais offline.
  let appels = 0;
  let sim = await simuler(async () => {
    appels++;
    await new Promise(r => setTimeout(r, 60));
    return new Response('PARC', { status: 200 });
  }, cachesBase());
  let rep = await sim.api.navigationReseau143('https://mimspark.fr/');
  assert.strictEqual(await rep.text(), 'PARC');
  assert.strictEqual(appels, 1);
  console.log('test-v143 serveur lent OK');

  // 2. Echec transitoire puis succes : retry, jamais offline.
  appels = 0;
  sim = await simuler(async () => {
    appels++;
    if (appels < 3) throw new TypeError('Failed to fetch');
    return new Response('PARC APRES RETRY', { status: 200 });
  }, cachesBase());
  const t0 = Date.now();
  rep = await sim.api.navigationReseau143('https://mimspark.fr/');
  assert.strictEqual(await rep.text(), 'PARC APRES RETRY');
  assert.strictEqual(appels, 3);
  assert.ok(Date.now() - t0 >= 2400, 'pauses entre essais respectees');
  console.log('test-v143 echec transitoire OK');

  // 3. Reponse HTTP d'erreur : serveur vivant, pas offline.
  sim = await simuler(async () =>
    new Response('ERREUR SERVEUR', { status: 503 }), cachesBase());
  rep = await sim.api.navigationReseau143('https://mimspark.fr/');
  assert.strictEqual(rep.status, 503);
  assert.strictEqual(await rep.text(), 'ERREUR SERVEUR');
  console.log('test-v143 HTTP erreur pas offline OK');

  // 4. Vrai hors-ligne : offline seulement apres 3 echecs.
  appels = 0;
  sim = await simuler(async () => {
    appels++; throw new TypeError('Failed to fetch');
  }, cachesBase());
  rep = await sim.api.navigationReseau143('https://mimspark.fr/');
  assert.strictEqual(await rep.text(), 'OFFLINE');
  assert.strictEqual(appels, 3);
  console.log('test-v143 vrai hors-ligne OK');

  // 5. Purge : anciens caches supprimes, caches v144 conserves.
  const caches = cachesBase();
  sim = await simuler(async () => new Response('x'), caches);
  await sim.api.purgerAnciensCaches143();
  assert.deepStrictEqual(caches.noms.sort(), [
    'mimspark-v144-creation-droite-bascule-panneaux-assets',
    'mimspark-v144-creation-droite-bascule-panneaux-shell']);
  console.log('test-v143 purge anciens caches OK');
  console.log('test-v143 OK');
})().catch(e => { console.error(e); process.exit(1); });
