// Tests v122 — retest live v121.
// Lancer : node test-v122.js (aucun reseau externe, serveur isole /tmp)
'use strict';
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');
const iso = fs.readFileSync(path.join(__dirname, 'iso.html'), 'utf8');
const app = fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8');
const sw = fs.readFileSync(path.join(__dirname, 'sw.js'), 'utf8');

// Version 122 partout.
assert.ok(iso.includes('MimsPark · v144'));
assert.ok(iso.includes('<script data-boot="v144">'));
assert.ok(app.includes('version: VERSION_SERVEUR138, iso: true'));
assert.ok(sw.includes('mimspark-v144'));

// IA : etat serveur fiable expose, badge panneau + apercu, seulement si false.
assert.ok(app.includes('ia122: { configuree: IA_ENV141.configuree'));
assert.ok(iso.includes('id="creation-ia-etat122"'));
assert.ok(iso.includes('id="creation-apercu-ia-etat122"'));
assert.ok(iso.includes('etat.ia122.configuree === false'));
assert.ok(!iso.includes("fetch('/api/sante', { cache: 'no-store' })"), 'v141: pas de fetch sante a l ouverture Creer');
assert.ok(iso.includes('ap.iaConfiguree = d120.iaConfiguree'));
assert.ok(!iso.includes("ap.sourceIa === 'procedural' ? ' · IA non activée'"));

// Catalogue : lignes stables, scroll vertical reel, aucun horizontal.
assert.ok(iso.includes('grid-auto-rows:88px!important'));
assert.ok(iso.includes('grid-auto-rows:82px!important'));
assert.ok(iso.includes('align-content:start!important'));
assert.ok(iso.includes('overflow-x:hidden!important;overflow-y:auto!important'));
assert.ok(iso.includes('touch-action:pan-y'));
assert.ok(iso.includes('height:88px!important;min-height:88px!important'));
assert.ok(iso.includes('#catalogue-categories{display:flex;flex-wrap:wrap!important'));
assert.ok(iso.includes('#creation-batir{flex:0 0 auto'));

// Velo : opaque, grand, avatar assis aligne, monter depuis loin automatique.
assert.ok(!iso.includes('ech *= 2.35'));
assert.ok(iso.includes('dessinerEnsembleMonde138(cl, pcl, ech,'));
assert.ok(iso.includes('vue.joueur.sensVelo126'));
assert.ok(iso.includes('joueur.hauteurAssise = assise138'));
assert.ok(iso.includes("{ type: 'monter122', creationId: creation.id }"));
assert.ok(iso.includes("attente.type === 'monter122'"));
assert.ok(iso.includes('monterCreation122(creationAttente122);'));
assert.ok(iso.includes('tu monteras automatiquement'));

// Menu au-dessus de la barre d'outils.
assert.ok(iso.includes('#sidebar{height:calc(100dvh - 76px'));
assert.ok(iso.includes('bottom:calc(76px + env(safe-area-inset-bottom))!important'));

(async () => {
  const dossier = fs.mkdtempSync(path.join(os.tmpdir(), 'mimspark-v122-'));
  for (const f of ['app.js', 'ia-muse.js', 'iso.html', 'llms.txt',
      'mimspark.md', 'robots.txt', 'sitemap.xml', 'manifest.webmanifest',
      'sw.js', 'offline.html'])
    fs.copyFileSync(path.join(__dirname, f), path.join(dossier, f));
  fs.mkdirSync(path.join(dossier, 'iso-meta'));
  for (const f of fs.readdirSync(path.join(__dirname, 'iso-meta')))
    fs.copyFileSync(path.join(__dirname, 'iso-meta', f),
      path.join(dossier, 'iso-meta', f));
  const port = 18722;
  const serveur = spawn(process.execPath, ['app.js'], {
    cwd: dossier,
    env: { ...process.env, PORT: String(port) },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let erreurs = '';
  serveur.stderr.on('data', d => { erreurs += d; });
  const base = 'http://127.0.0.1:' + port;
  try {
    let sante = null;
    for (let i = 0; i < 50 && !sante; i++) {
      try {
        const r = await fetch(base + '/api/sante');
        if (r.ok) sante = await r.json();
      } catch {}
      if (!sante) await new Promise(r => setTimeout(r, 200));
    }
    assert.ok(sante, 'serveur muet: ' + erreurs);
    assert.strictEqual(sante.version, 144);
    assert.strictEqual(sante.iaConfiguree, false);
    assert.strictEqual(sante.archive3d, false);
    const page = await (await fetch(base + '/')).text();
    assert.ok(page.includes('MimsPark · v144'));
    assert.ok(page.includes('id="creation-ia-etat122"'));
    assert.ok(page.includes('grid-auto-rows:88px'));
    console.log('test-v122 : OK (IA fiable, catalogue, velo auto, menu, sante)');
  } finally {
    serveur.kill();
    fs.rmSync(dossier, { recursive: true, force: true });
  }
})().catch(e => { console.error(e); process.exit(1); });
