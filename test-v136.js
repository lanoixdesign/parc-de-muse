// Tests v136 retours live v135 : profils une/deux lignes sans
// mot coupe, Agrandir/Reduire explicite desktop+mobile
// Construction/Discussion, user-select none panneaux sauf
// champs, micro libelles entiers cercles egaux, discussion
// sous-titre entier menu/X dedans, HUD visible, un seul Placer,
// etiquettes relevees. DOM simule + serveur isole /tmp.
'use strict';
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const vm = require('vm');
const { spawn } = require('child_process');
const iso = fs.readFileSync(path.join(__dirname, 'iso.html'), 'utf8');
const app = fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8');
const sw = fs.readFileSync(path.join(__dirname, 'sw.js'), 'utf8');
const llms = fs.readFileSync(path.join(__dirname, 'llms.txt'), 'utf8');

assert.ok(iso.includes('MimsPark · v149'));
assert.ok(iso.includes('<script data-boot="v149">'));
assert.ok(iso.includes('window.__mimsparkVersion = 149'));
assert.ok(app.includes('const VERSION_SERVEUR138 = 149'));
assert.ok(sw.includes('mimspark-v149-accueil-sans-hud-fontaine-apercu'));
assert.ok(llms.includes('Version actuelle : v149'));

// Profils : jamais de mot coupe, taille selon longueur.
assert.ok(iso.includes('overflow-wrap:normal!important;\n    word-break:normal!important;hyphens:none;text-wrap:balance'));
assert.ok(iso.includes('grid-template-columns:repeat(auto-fit,minmax(112px,1fr))!important'));
assert.ok(iso.includes('function tailleNomProfil136(pseudo)'));
assert.ok(iso.includes('nom.style.fontSize = tailleNomProfil136(profil.pseudo)'));
function extraire(debut, fin) {
  const a = iso.indexOf(debut), b = iso.indexOf(fin, a);
  assert.ok(a > 0 && b > a, debut);
  return iso.slice(a, b);
}
const bacProfil = { String };
vm.createContext(bacProfil);
vm.runInContext(extraire('function tailleNomProfil136',
  'function afficherSelecteur112') +
  '\nthis.__taille136 = tailleNomProfil136;', bacProfil);
assert.strictEqual(bacProfil.__taille136('Mimi'), 15);
assert.strictEqual(bacProfil.__taille136('TestMuse120'), 13);
assert.strictEqual(bacProfil.__taille136('TestQA181247'), 13);
assert.strictEqual(bacProfil.__taille136('UnPseudoTresLong123'), 11);

// User-select : panneaux non, champs oui.
assert.ok(iso.includes('#placement115,#barre-discussion,#barre-bas,#barre-haut{\n    -webkit-user-select:none;user-select:none}'));
assert.ok(iso.includes('[contenteditable="true"]{-webkit-user-select:text;user-select:text}'));
// Agrandir explicite partout, Discussion incluse.
assert.ok(iso.includes("'#panneau,.panneau2:not(#creation-detail),#sidebar'"));
assert.ok(!iso.includes("not(#panneau-discuter)"), 'discussion exclue des poignees');
assert.ok(iso.includes("poignee.textContent = '⤢ Agrandir'"));
assert.ok(iso.includes('poignee.textContent = poignee.dataset.libelle134'));
assert.ok(iso.includes('.panneau2:not(#creation-detail)>.poignee-panneau,'));
assert.ok(iso.includes('min-width:112px;height:34px'));
assert.ok(iso.includes("panneau.classList.toggle('agrandi136')"));
assert.ok(iso.includes('#panneau-discuter.agrandi136{top:64px!important'));
// HUD visible : panneaux/menu entre barre haute et HUD bas.
assert.ok(iso.includes('#barre-haut,#barre-bas,#barre-discussion{z-index:30!important}'));
assert.ok(iso.includes('top:64px!important;bottom:76px!important;height:auto!important'));
assert.ok(iso.includes('#sidebar{right:8px;height:calc(100dvh - 140px)!important'));
assert.ok(iso.includes('bottom:calc(76px + env(safe-area-inset-bottom))!important;\n      max-height:min(92dvh,calc(100dvh - 92px'));
// Micro : libelles entiers, cercles egaux.
assert.ok(iso.includes('.voix-modes135{grid-template-columns:repeat(3,minmax(0,1fr))}'));
assert.ok(iso.includes('overflow-wrap:normal;word-break:normal;hyphens:none;text-wrap:balance}'));
assert.ok(iso.includes('#barre-discussion #transcription-btn135{\n    width:42px!important;height:42px!important;min-width:42px'));
assert.ok(iso.includes('aspect-ratio:1/1;flex:0 0 42px'));
// Discussion : sous-titre entier, menu/X dedans.
assert.ok(iso.includes('#discuter-titre,#discuter-sous-titre{max-width:100%'));
assert.ok(iso.includes('padding:10px 92px 8px 14px!important'));
assert.ok(iso.includes('#discuter-menu-btn{top:10px!important;right:48px!important'));
assert.ok(iso.includes('#discuter-fermer-haut{top:10px!important;right:8px!important'));
assert.ok(iso.includes('#discuter-menu-interactions .fermer-fenetre99,'));
assert.ok(iso.includes('max-width:calc(100% - 20px);padding:42px 10px 10px!important'));
// Un seul Placer + etiquettes relevees.
assert.ok(iso.includes('var detailVisible136 = !!(detail136 &&'));
assert.ok(iso.includes("fantomeCreation.source === 'catalogue' && !detailVisible136"));
assert.ok(iso.includes('pf[1] - 42 * zoom * tailleFantome')); // v149 badge apercu, plus d'etiquette fantome
assert.ok(iso.includes('pp2[1] - 56 * zoom, pe.texte'));
assert.ok(iso.includes('pd[1] - 82 * zoom'));
assert.ok(iso.includes('#parcelle-barre{bottom:calc(132px'));

// DOM simule : vraie fonction installerPoignees89.
class FauxElement {
  constructor(id) {
    this.id = id || ''; this.children = []; this.dataset = {};
    this.attrs = {}; this.listeners = {}; this.textContent = '';
    this.className = ''; this.type = '';
    const classes = new Set();
    this.classList = {
      add: c => classes.add(c), remove: c => classes.delete(c),
      contains: c => classes.has(c),
      toggle: (c, force) => {
        const on = force === undefined ? !classes.has(c) : !!force;
        if (on) classes.add(c); else classes.delete(c);
        return on;
      } };
    const vars = {};
    this.style = { display: 'block',
      setProperty: (k, v) => { vars[k] = v; },
      removeProperty: k => { delete vars[k]; },
      vars };
  }
  get firstChild() { return this.children[0] || null; }
  querySelector(sel) {
    return this.children.find(e => e.className === 'poignee-panneau') || null;
  }
  insertBefore(el) { this.children.unshift(el); }
  setAttribute(k, v) { this.attrs[k] = v; }
  addEventListener(type, fn) { this.listeners[type] = fn; }
  getBoundingClientRect() {
    const v = this.style.vars['--hauteur-panneau134'];
    return { height: v ? parseFloat(v) : 438 };
  }
  click() { this.listeners.click(); }
}
function testerPoignees(feuille, largeur, hauteur) {
  const panneaux = [new FauxElement('panneau-construction-catalogue'),
    new FauxElement('panneau-discuter'), new FauxElement('sidebar')];
  let selecteur = '';
  const bac = {
    console, innerWidth: largeur, innerHeight: hauteur,
    document: {
      querySelectorAll: sel => { selecteur = sel; return panneaux; },
      createElement: () => new FauxElement('') },
    MutationObserver: class { observe() {} },
    addEventListener: () => {} };
  bac.window = { matchMedia: () => ({ matches: feuille }) };
  vm.createContext(bac);
  vm.runInContext(extraire('function installerPoignees89()',
    '\n  installerPoignees89();') + '\ninstallerPoignees89();', bac);
  assert.ok(!selecteur.includes('not(#panneau-discuter)'), selecteur);
  return panneaux.map(p => p.children[0]);
}
for (const poignee of testerPoignees(false, 1920, 959)) {
  assert.strictEqual(poignee.textContent, '⤢ Agrandir');
  poignee.click();
  assert.strictEqual(poignee.textContent, '⤡ Réduire');
  assert.strictEqual(poignee.attrs['aria-expanded'], 'true');
  poignee.click();
  assert.strictEqual(poignee.textContent, '⤢ Agrandir');
}
const poigneesMobile = testerPoignees(true, 390, 844);
for (const poignee of poigneesMobile) {
  poignee.click();
  assert.strictEqual(poignee.textContent, '⤡ Réduire');
}

(async () => {
  const dossier = fs.mkdtempSync(path.join(os.tmpdir(), 'mimspark-v142-'));
  for (const f of ['app.js', 'ia-muse.js', 'iso.html', 'llms.txt',
      'mimspark.md', 'robots.txt', 'sitemap.xml',
      'manifest.webmanifest', 'sw.js', 'offline.html'])
    fs.copyFileSync(path.join(__dirname, f), path.join(dossier, f));
  fs.mkdirSync(path.join(dossier, 'iso-meta'));
  for (const f of fs.readdirSync(path.join(__dirname, 'iso-meta')))
    fs.copyFileSync(path.join(__dirname, 'iso-meta', f),
      path.join(dossier, 'iso-meta', f));
  const port = 18736;
  const serveur = spawn(process.execPath, ['app.js'], { cwd: dossier,
    env: { ...process.env, PORT: String(port) },
    stdio: ['ignore', 'pipe', 'pipe'] });
  let sortie = '';
  serveur.stdout.on('data', d => { sortie += d; });
  serveur.stderr.on('data', d => { sortie += d; });
  try {
    let sante = null;
    for (let i = 0; i < 50 && !sante; i++) {
      try { const r = await fetch('http://127.0.0.1:' + port + '/api/sante');
        if (r.ok) sante = await r.json(); } catch {}
      if (!sante) await new Promise(r => setTimeout(r, 200));
    }
    assert.ok(sante, 'serveur muet: ' + sortie);
    assert.strictEqual(sante.version, 149);
    const page = await (await fetch('http://127.0.0.1:' + port + '/')).text();
    assert.ok(page.includes('MimsPark · v149'));
    assert.ok(page.includes('⤢ Agrandir'));
    console.log('test-v136 : OK (profils sans mot coupe, Agrandir explicite desktop/mobile Construction/Discussion, user-select panneaux sauf champs, micro cercles egaux, discussion entiere, HUD visible, un seul Placer, etiquettes relevees, sante 141)');
  } finally { serveur.kill(); }
})().catch(e => { console.error(e); process.exit(1); });
