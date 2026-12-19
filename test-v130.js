// Tests v130 anti-cache radical — HTML/SW no-store, purge caches,
// version serveur au boot, reload horodate, entree GET v129 conservee.
'use strict';
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');
const iso = fs.readFileSync(path.join(__dirname, 'iso.html'), 'utf8');
const app = fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8');
const sw = fs.readFileSync(path.join(__dirname, 'sw.js'), 'utf8');
const llms = fs.readFileSync(path.join(__dirname, 'llms.txt'), 'utf8');

assert.ok(iso.includes('MimsPark · v144'));
assert.ok(iso.includes('<script data-boot="v144">'));
assert.ok(iso.includes('window.__mimsparkVersion = 144'));
assert.ok(app.includes('const VERSION_SERVEUR138 = 144'));
assert.ok(sw.includes('mimspark-v144-creation-droite-bascule-panneaux'));
assert.ok(llms.includes('Version actuelle : v144'));
// Headers serveur radicaux.
assert.ok(app.includes('ENTETES_SANS_CACHE131'));
assert.ok(app.includes("'no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0'"));
assert.ok(app.includes("'pragma': 'no-cache'"));
assert.ok(app.includes("'expires': '0'"));
assert.ok(app.includes("'x-mimspark-version'"));
assert.ok(app.includes("url.pathname === '/iso.html'"));
// Boot : sante no-store, mismatch un seul reload garde, menu serveur.
assert.ok(iso.includes('__mimsparkVerifierVersion130'));
assert.ok(iso.includes("fetch('/api/sante?t=' + Date.now(), { cache: 'no-store'"));
assert.ok(iso.includes("searchParams.set('maj130'"));
assert.ok(iso.includes("searchParams.set('t', String(Date.now()))"));
assert.ok(iso.includes('mimspark-maj130-'));
assert.ok(iso.includes('__mimsparkMajVersionMenu130'));
assert.ok(iso.includes('__mimsparkVersionServeur'));
assert.ok(iso.includes('window.__mimsparkRecharger130();'));
// Bouton reload : jamais version cliente perimee.
assert.ok(!iso.includes("searchParams.set('v', String(window.__mimsparkVersion"));
assert.ok(!iso.includes('window.__mimsparkVersion || 128'));
// SW : pas de HTML shell, navigation reseau, purge, claim.
assert.ok(!sw.includes("var SHELL = ['/',"));
assert.ok(sw.includes('self.skipWaiting()'));
assert.ok(sw.includes('self.clients.claim()'));
assert.ok(sw.includes('navigationReseau143(req.url)')); // v143 network-first patient
assert.ok(sw.includes("cache: 'no-store'"));
assert.ok(sw.includes("caches.match('/offline.html')"));
assert.ok(!sw.includes("caches.match('/')"));
assert.ok(sw.includes('PURGE_CACHES130'));
assert.ok(iso.includes("updateViaCache: 'none'"));
// Entree GET d'abord v129 conservee.
assert.ok(iso.includes("['get-entete', 'post-json']"));
assert.ok(iso.includes('delaiTotal129: 7000'));

(async () => {
  const dossier = fs.mkdtempSync(path.join(os.tmpdir(), 'mimspark-v131-'));
  for (const f of ['app.js', 'ia-muse.js', 'iso.html', 'llms.txt',
      'mimspark.md', 'robots.txt', 'sitemap.xml',
      'manifest.webmanifest', 'sw.js', 'offline.html'])
    fs.copyFileSync(path.join(__dirname, f), path.join(dossier, f));
  fs.mkdirSync(path.join(dossier, 'iso-meta'));
  for (const f of fs.readdirSync(path.join(__dirname, 'iso-meta')))
    fs.copyFileSync(path.join(__dirname, 'iso-meta', f),
      path.join(dossier, 'iso-meta', f));
  const port = 18730;
  const serveur = spawn(process.execPath, ['app.js'], { cwd: dossier,
    env: { ...process.env, PORT: String(port) },
    stdio: ['ignore', 'pipe', 'pipe'] });
  let sortie = '';
  serveur.stdout.on('data', d => { sortie += d; });
  serveur.stderr.on('data', d => { sortie += d; });
  const base = 'http://127.0.0.1:' + port;
  const verifierSansCache = (r, nom) => {
    const cc = r.headers.get('cache-control') || '';
    assert.ok(cc.includes('no-store'), nom + ' cache-control ' + cc);
    assert.ok(cc.includes('no-cache'), nom + ' no-cache ' + cc);
    assert.ok(cc.includes('must-revalidate'), nom + ' must-revalidate');
    assert.ok(cc.includes('max-age=0'), nom + ' max-age=0');
    assert.strictEqual(r.headers.get('pragma'), 'no-cache', nom);
    assert.strictEqual(r.headers.get('expires'), '0', nom);
    assert.strictEqual(r.headers.get('x-mimspark-version'), '144', nom);
  };
  try {
    let sante = null;
    for (let i = 0; i < 50 && !sante; i++) {
      try {
        const r = await fetch(base + '/api/sante');
        if (r.ok) { verifierSansCache(r, 'sante'); sante = await r.json(); }
      } catch {}
      if (!sante) await new Promise(r => setTimeout(r, 200));
    }
    assert.ok(sante, 'serveur muet: ' + sortie);
    assert.strictEqual(sante.version, 144);
    for (const route of ['/', '/iso.html', '/sw.js',
        '/manifest.webmanifest', '/offline.html', '/llms.txt']) {
      const r = await fetch(base + route + '?t=' + Date.now());
      assert.strictEqual(r.status, 200, route);
      verifierSansCache(r, route);
      const texte = await r.text();
      if (route === '/' || route === '/iso.html') {
        assert.ok(texte.includes('data-boot="v144"'), route);
        assert.ok(texte.includes('__mimsparkVerifierVersion130'), route);
      }
      if (route === '/sw.js') {
        assert.ok(texte.includes('mimspark-v144-creation-droite-bascule-panneaux'));
        assert.ok(texte.includes('clients.claim'));
      }
    }
    const redir = await fetch(base + '/iso', { redirect: 'manual' });
    assert.strictEqual(redir.status, 302);
    verifierSansCache(redir, '/iso');
    // Entree GET en-tete toujours fonctionnelle.
    const machine = 'machine-test-130-1234567890';
    const profils = await fetch(base + '/api/pseudo/profils', { headers: {
      'x-mimspark-transport': 'get-entete',
      'x-mimspark-corps': Buffer.from(JSON.stringify(
        { pseudo: '', machineId: machine }), 'utf8').toString('base64url') } });
    assert.strictEqual(profils.status, 200);
    verifierSansCache(profils, 'profils GET');
    await profils.json();
    await new Promise(r => setTimeout(r, 200));
    assert.ok(!sortie.includes(machine), 'machine dans les logs');
    console.log('test-v130 : OK (headers no-store HTML/iso/sw/sante, boot version serveur, SW purge/claim, entree GET conservee)');
  } finally {
    serveur.kill();
  }
})().catch(e => { console.error(e); process.exit(1); });
