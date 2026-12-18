// Tests v121 — corrections du test navigateur live v120.
// Lancer : node test-v121.js (aucun reseau externe, serveur isole /tmp)
'use strict';
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');

const iso = fs.readFileSync(path.join(__dirname, 'iso.html'), 'utf8');
const app = fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8');
const sw = fs.readFileSync(path.join(__dirname, 'sw.js'), 'utf8');

// Version coherente partout, plus aucun v119/v120 affiche comme courant.
assert.ok(iso.includes('MimsPark · v130'));
assert.ok(!iso.includes('MimsPark · v119'));
assert.ok(!iso.includes('MimsPark · v121'));
assert.ok(iso.includes('<script data-boot="v130">'));
assert.ok(app.includes('version: VERSION_SERVEUR130, iso: true'));
assert.ok(sw.includes('mimspark-v130'));

// Contraste apercu : fond fonce + texte blanc force.
assert.ok(iso.includes('#creation-apercu{background:rgba(46,16,101,.96)!important'));
assert.ok(iso.includes('#panneau-creation #creation-apercu-info{color:#fff!important'));

// Pile haut centre sans chevauchement.
assert.ok(iso.includes('#compteur-nouvel-an108{top:calc(58px'));
assert.ok(iso.includes('#annonce-haut{top:calc(92px'));
assert.ok(iso.includes('#competence-progression{top:calc(142px'));

// Erreur entree douce + retry, jamais Failed to fetch affiche tel quel.
assert.ok(iso.includes('id="entree-reessayer"'));
assert.ok(iso.includes('messageErreurEntree121'));
assert.ok(iso.includes('La connexion au parc a eu un petit souci'));
assert.ok(iso.includes('dernierEssaiEntree121();'));
assert.ok(!iso.includes("e && e.message || 'erreur'"));

// Catalogue : categories wrap, pas de scroll horizontal, bas visible.
assert.ok(iso.includes('#catalogue-categories{display:flex;flex-wrap:wrap!important;overflow:visible!important'));
assert.ok(iso.includes('#catalogue-grille{flex:1 1 auto;min-height:0!important'));
assert.ok(iso.includes('overflow-x:hidden!important;overflow-y:auto!important'));
assert.ok(iso.includes('#creation-batir{margin-top:8px'));

// Velo monte : plus grand + avatar assis conserve en roulant.
assert.ok(iso.includes('vehiculeCreationId121'));
assert.ok(!iso.includes('ech *= 2.35'));
assert.ok(iso.includes('joueur.surVehicule121 = true'));
assert.ok(iso.includes("joueur.pose = 'assis'; joueur.hauteurAssise = 12;"));

// Serveur isole : sante v122 + page servie v122, journal jetable.
(async () => {
  const dossier = fs.mkdtempSync(path.join(os.tmpdir(), 'mimspark-v121-'));
  for (const f of ['app.js', 'ia-muse.js', 'iso.html', 'llms.txt',
      'mimspark.md', 'robots.txt', 'sitemap.xml', 'manifest.webmanifest',
      'sw.js', 'offline.html'])
    fs.copyFileSync(path.join(__dirname, f), path.join(dossier, f));
  fs.mkdirSync(path.join(dossier, 'iso-meta'));
  for (const f of fs.readdirSync(path.join(__dirname, 'iso-meta')))
    fs.copyFileSync(path.join(__dirname, 'iso-meta', f),
      path.join(dossier, 'iso-meta', f));
  const port = 18721;
  const serveur = spawn(process.execPath, ['app.js'], {
    cwd: dossier,
    env: { ...process.env, PORT: String(port), MIMSPARK_IA_MOCK: '1' },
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
    assert.strictEqual(sante.version, 130);
    assert.strictEqual(sante.iso, true);
    assert.strictEqual(sante.archive3d, false);
    const page = await (await fetch(base + '/')).text();
    assert.ok(page.includes('MimsPark · v130'));
    assert.ok(page.includes('data-boot="v130"'));
    console.log('test-v121 : OK (version, contraste, pile haut, entree douce, catalogue, velo, sante)');
  } finally {
    serveur.kill();
    fs.rmSync(dossier, { recursive: true, force: true });
  }
})().catch(e => { console.error(e); process.exit(1); });
