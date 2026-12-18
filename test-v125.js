// Tests v125 — retest v124.
// Lancer : node test-v125.js (aucun reseau externe, serveur isole /tmp)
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
const ia = require('./ia-muse');

// Version 123 partout.
assert.ok(iso.includes('MimsPark · v125'));
assert.ok(iso.includes('<script data-boot="v125">'));
assert.ok(app.includes('version: 125, iso: true'));
assert.ok(sw.includes('mimspark-v125'));

// IA : etat serveur fiable expose, badge panneau + apercu, seulement si false.
assert.ok(app.includes('ia122: { configuree: IA120.iaConfiguree()'));
assert.ok(iso.includes('id="creation-ia-etat122"'));
assert.ok(iso.includes('id="creation-apercu-ia-etat122"'));
assert.ok(iso.includes('etat.ia122.configuree === false'));
assert.ok(iso.includes("fetch('/api/sante', { cache: 'no-store' })"));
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
assert.ok(iso.includes('cl.x, cl.y, 100 * ech'));
assert.ok(iso.includes('v124 opaque, v125 sens de conduite'));
assert.ok(iso.includes("joueur.pose = 'assis'; joueur.hauteurAssise = 30;"));
assert.ok(iso.includes("{ type: 'monter122', creationId: creation.id }"));
assert.ok(iso.includes("attente.type === 'monter122'"));
assert.ok(iso.includes('monterCreation122(creationAttente122);'));
assert.ok(iso.includes('tu monteras automatiquement'));

// Menu au-dessus de la barre d'outils.
assert.ok(iso.includes('#sidebar{height:calc(100dvh - 76px'));
assert.ok(iso.includes('bottom:calc(76px + env(safe-area-inset-bottom))!important'));

// v124 badge contraste + ellipsis catalogue.
assert.ok(iso.includes('#panneau-creation #creation-ia-etat122'));
assert.ok(iso.includes('background:#ffedd5!important;color:#431407!important'));
assert.ok(iso.includes('border:2px solid #ea580c!important'));
assert.ok(iso.includes('text-overflow:ellipsis!important'));
// Couleur demandee FR/EN fantome + pose + serveur.
const veloRouge = ia.specProcedurale('un vélo rouge');
assert.strictEqual(veloRouge.nom, 'Vélo rouge');
assert.strictEqual(veloRouge.couleur, '#dc2626');
assert.strictEqual(ia.specProcedurale('a blue bike').couleur, '#2563eb');
assert.ok(iso.includes('function couleurDemandee123'));
assert.ok(iso.includes("couleur: (couleurDemandee123(ap) || {}).hex"));
assert.ok(iso.includes('couleur: posApercu92 ? posApercu92.couleur : null'));
assert.ok(app.includes('creation.couleur = fiche.spec.couleur'));
assert.ok(!iso.includes("fg.nom + ' · ' + (fg.materiau || 'naturel')"));
// Velo canvas grand opaque, plus emoji.
assert.ok(iso.includes('function dessinerVelo123'));
assert.ok(iso.includes('dessinerVelo123(pcl, ech,'));
assert.ok(iso.includes('dessinerVelo123(pf, tailleFantome,'));
assert.ok(iso.includes('ctx.lineWidth = Math.max(7, 11 * u)'));
assert.ok(iso.includes('v124 opaque, v125 sens de conduite'));
// llms UTF-8 + version.
assert.ok(llms.includes('Version actuelle : v125'));
assert.ok(llms.includes('v123 : retest v122'));
assert.ok(!llms.includes('�'));
assert.ok(app.includes("'text/plain'") && app.includes('charset=utf-8'));

// v124 retest v123.
assert.ok(iso.includes('0.62 * Math.max(.7, Math.min(1.15, ech || 1))'));
assert.ok(!iso.includes('ech *= 2.35'));
assert.ok(iso.includes('creationPrioritaire124'));
assert.ok(iso.includes("monter120: 'Monter / descendre'"));
assert.ok(iso.includes('grid-auto-rows:98px!important'));
assert.ok(iso.includes('-webkit-line-clamp:2'));
assert.ok(iso.includes("ne:'NE', nw:'NO', se:'SE', sw:'SO'"));
assert.ok(iso.includes('#sidebar{overflow-y:auto!important'));
assert.ok(iso.includes('Écris ici au Maître du jeu'));
assert.ok(!iso.includes('Écris au\n     <strong>Maître du jeu</strong> ici'));
assert.ok(iso.includes("u.searchParams.set('v', '125')"));
assert.ok(iso.includes('reprises bornees') || iso.includes('nouvel essai automatique'));
assert.ok(iso.includes('HTTP '));

// v125 entree robuste meme onglet.
assert.ok(iso.includes('controleur par tentative') || iso.includes('chaque\n         tentative a son controleur'));
assert.ok(iso.includes('var maxTentatives125 = entree125 ? 5 : 1;'));
assert.ok(iso.includes("cache: 'no-store'"));
assert.ok(iso.includes('conflitSession125'));
assert.ok(iso.includes('Session précédente en cours de libération'));
assert.ok(iso.includes('window.__mimsparkEntreeEnCours125'));
assert.ok(iso.includes('__mimsparkMajEnAttente125'));
assert.ok(iso.includes('var entreeEnCours125 = false;'));
assert.ok(app.includes('Date.now() - 8000'));
assert.ok(app.includes('reessayerApresMs: 1800'));
// 99 % explique + chien de garde assets.
assert.ok(iso.includes('dernières images en arrière-plan'));
assert.ok(iso.includes('Connexion au parc en cours, nouvel essai automatique'));
assert.ok(iso.includes('une frame bloquee ne bloque plus a 99 %'));
assert.ok(iso.includes('image lente = arriere-plan, pas 99 % fige'));
// Velo zone complete, posture, orientation.
assert.ok(iso.includes('zone complete genereuse'));
assert.ok(iso.includes('Math.max(78, 118 * zoom)'));
assert.ok(iso.includes('Math.max(92, 132 * zoom)'));
assert.ok(iso.includes('hanches sur la selle'));
assert.ok(iso.includes('bras vers le guidon, jambes vers les pedales'));
assert.ok(iso.includes('sens de conduite'));
assert.ok(iso.includes("joueur.hauteurAssise = 30;"));
// Menu compact + MJ grammaire.
assert.ok(iso.includes('menu compact : tout le bas'));
assert.ok(iso.includes('height:min(86dvh'));
assert.ok(iso.includes('ou un besoin d’aide'));
assert.ok(!iso.includes('ou besoin d’aide'));

(async () => {
  const dossier = fs.mkdtempSync(path.join(os.tmpdir(), 'mimspark-v125-'));
  for (const f of ['app.js', 'ia-muse.js', 'iso.html', 'llms.txt',
      'mimspark.md', 'robots.txt', 'sitemap.xml', 'manifest.webmanifest',
      'sw.js', 'offline.html'])
    fs.copyFileSync(path.join(__dirname, f), path.join(dossier, f));
  fs.mkdirSync(path.join(dossier, 'iso-meta'));
  for (const f of fs.readdirSync(path.join(__dirname, 'iso-meta')))
    fs.copyFileSync(path.join(__dirname, 'iso-meta', f),
      path.join(dossier, 'iso-meta', f));
  const port = 18725;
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
    assert.strictEqual(sante.version, 125);
    assert.strictEqual(sante.iaConfiguree, false);
    assert.strictEqual(sante.archive3d, false);
    const page = await (await fetch(base + '/')).text();
    assert.ok(page.includes('MimsPark · v125'));
    assert.ok(page.includes('id="creation-ia-etat122"'));
    assert.ok(page.includes('grid-auto-rows:88px'));
    const repLlms = await fetch(base + '/llms.txt');
    assert.ok((repLlms.headers.get('content-type') || '').includes('charset=utf-8'));
    const txtLlms = await repLlms.text();
    assert.ok(txtLlms.includes('Version actuelle : v125'));
    assert.ok(txtLlms.includes('Micaël Lanoix'));
    console.log('test-v125 : OK (entree robuste, 99%, velo complet, menu, MJ, sante)');
  } finally {
    serveur.kill();
    fs.rmSync(dossier, { recursive: true, force: true });
  }
})().catch(e => { console.error(e); process.exit(1); });
