// Tests v132 tuto nouveaux joueurs : guide interactif premiere
// entree nouveau profil, Passer toujours visible, rejouable menu/aide,
// surbrillance controles reels, aucune action reelle, memoire locale
// par profil, FR/EN, PC/mobile, clavier/lecteur d'ecran.
// Serveur isole /tmp, aucun journal/donnee/secret/asset touche.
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
// Boutons rejouer menu + aide, traduction EN.
assert.ok(iso.includes('id="tuto-rejouer-btn"'));
assert.ok(iso.includes('id="tuto-rejouer-aide-btn"'));
assert.ok((iso.match(/🎓 Rejouer le tuto/g) || []).length >= 2);
assert.ok(iso.includes('["Rejouer le tuto", "Replay the tutorial"]'));
// Carte non bloquante, Passer, points, nav, accessibilite.
assert.ok(iso.includes('#tuto132{position:fixed;inset:0;z-index:60;pointer-events:none}'));
assert.ok(iso.includes('id="tuto132-passer"'));
assert.ok(iso.includes('id="tuto132-points" role="progressbar"'));
assert.ok(iso.includes('aria-modal="false"'));
assert.ok(iso.includes('aria-live="polite"'));
assert.ok(iso.includes("ev.key === 'Escape'"));
assert.ok(iso.includes("ev.key === 'ArrowRight'"));
assert.ok(iso.includes("ev.key === 'ArrowLeft'"));
// Hooks premiere entree nouveau profil.
assert.ok(iso.includes('__mimsparkTuto132.marquerNouveau(p)'));
assert.ok(iso.includes('__mimsparkTuto132.proposerSiNouveau(p)'));
assert.ok(iso.includes('!accueilSauve.recuperation && window.__mimsparkTuto132'));

// Extraction reelle du script tuto : aucune action reelle possible.
const debut = iso.indexOf('/* v132 tuto nouveaux joueurs.');
const fin = iso.indexOf('\n</script>', debut);
assert.ok(debut > 0 && fin > debut);
const codeTuto = iso.slice(debut, fin);
for (const interdit of ['fetch(', 'parcIsoApi', '.click(', 'envoyerAction',
    'XMLHttpRequest', 'WebSocket'])
  assert.ok(!codeTuto.includes(interdit), 'tuto sans ' + interdit);

// Simulation DOM minimale du vrai script.
function element(id) {
  const el = {
    id: id || '', children: [], style: {}, dataset: {},
    textContent: '', className: '', hidden: false, disabled: false,
    attrs: {}, listeners: {},
    classList: {
      _s: new Set(),
      add(c) { this._s.add(c); }, remove(c) { this._s.delete(c); },
      contains(c) { return this._s.has(c); },
    },
    setAttribute(k, v) { this.attrs[k] = String(v); },
    getAttribute(k) { return this.attrs[k]; },
    addEventListener(type, fn) {
      (this.listeners[type] = this.listeners[type] || []).push(fn);
    },
    dispatch(type, ev) {
      (this.listeners[type] || []).forEach(fn => fn(ev || {}));
    },
    appendChild(c) { this.children.push(c); return c; },
    focus() { this.focused = true; },
    getBoundingClientRect() {
      return this.rect || { left: 10, top: 10, width: 44, height: 44 };
    },
  };
  Object.defineProperty(el, 'textContent', {
    get() { return this._texte || ''; },
    set(v) { this._texte = v; if (v === '') this.children = []; },
  });
  return el;
}
function fabriquerTuto({ langue = 'fr', mobile = false } = {}) {
  const ids = ['tuto132', 'tuto132-surlignage', 'tuto132-icone',
    'tuto132-titre', 'tuto132-phrase', 'tuto132-points',
    'tuto132-passer', 'tuto132-retour', 'tuto132-suivant',
    'tuto-rejouer-btn', 'tuto-rejouer-aide-btn', 'sidebar', 'menu-btn'];
  const els = {};
  ids.forEach(id => { els[id] = element(id); });
  els.tuto132.hidden = true;
  const cibles = {};
  ['#jeu', '#discuter-ouvrir', '[data-mode="explorer"]',
   '[data-mode="construction"]', '#creer-bas-droite',
   '#inventaire-btn', '#menu-btn'].forEach((sel, i) => {
    cibles[sel] = element(sel.replace(/[^a-z]/gi, ''));
    cibles[sel].id = sel === '#jeu' ? 'jeu' : 'cible' + i;
    cibles[sel].rect = { left: 20 + i * 50, top: 700, width: 44, height: 44 };
  });
  cibles['#jeu'].rect = { left: 0, top: 0, width: 1200, height: 800 };
  const stockage = new Map([['parcIsoLangue', langue],
    ['parc-pseudo', 'NouveauMim']]);
  const minuteurs = [];
  const sandbox = {
    console, JSON, Date, Math, String, Number, Object, Array,
    innerWidth: mobile ? 390 : 1280, innerHeight: mobile ? 800 : 900,
    localStorage: {
      getItem: k => stockage.has(k) ? stockage.get(k) : null,
      setItem: (k, v) => stockage.set(k, String(v)),
    },
    matchMedia: q => ({ matches: mobile && q.includes('coarse') }),
    setTimeout: fn => { minuteurs.push(fn); return minuteurs.length; },
    setInterval: () => 1, clearInterval: () => {},
    addEventListener: () => {},
    MutationObserver: class { observe() {} },
    document: {
      documentElement: { lang: langue },
      activeElement: null,
      getElementById: id => els[id] || null,
      querySelector: sel => cibles[sel] || null,
      createElement: () => element(''),
      contains: () => true,
    },
  };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(codeTuto, sandbox);
  return { api: sandbox.window.__mimsparkTuto132, els, cibles,
    stockage, minuteurs };
}

{
  // PC FR : nouveau profil -> proposition auto -> parcours complet.
  const { api, els, stockage, minuteurs } = fabriquerTuto();
  assert.strictEqual(api.proposerSiNouveau('NouveauMim'), false,
    'pas de tuto sans marquage nouveau');
  api.marquerNouveau('NouveauMim');
  assert.strictEqual(api.proposerSiNouveau('NouveauMim'), true);
  assert.strictEqual(els.tuto132.hidden, true, 'delai avant affichage');
  minuteurs.forEach(fn => fn());
  assert.strictEqual(els.tuto132.hidden, false);
  assert.strictEqual(els['tuto132-titre'].textContent, 'Se déplacer');
  assert.ok(els['tuto132-phrase'].textContent.includes('Clique dans le parc'));
  assert.strictEqual(els['tuto132-passer'].textContent, 'Passer');
  assert.strictEqual(els['tuto132-retour'].disabled, true);
  assert.strictEqual(els['tuto132-points'].children.length, 8);
  assert.strictEqual(els['tuto132-points'].attrs['aria-valuenow'], '1');
  const titres = ['Se déplacer', 'Actions', 'Discuter', 'Explorer',
    'Ta maison', 'Créer', 'Sac et MC', 'À toi de jouer !'];
  for (let i = 1; i < titres.length; i++) {
    els['tuto132-suivant'].dispatch('click');
    assert.strictEqual(els['tuto132-titre'].textContent, titres[i]);
    assert.strictEqual(els['tuto132-passer'].textContent, 'Passer');
    assert.strictEqual(els['tuto132-passer'].hidden,
      i === titres.length - 1,
      'Passer visible sauf etape finale ' + (i + 1));
    assert.strictEqual(els['tuto132-surlignage'].hidden, false,
      'surbrillance etape ' + (i + 1));
  }
  assert.ok(els['tuto132-phrase'].textContent.includes('rejoué'));
  assert.strictEqual(els['tuto132-suivant'].textContent, 'Commencer ✓');
  // Retour puis Terminer : memoire par profil, plus de proposition.
  els['tuto132-retour'].dispatch('click');
  assert.strictEqual(els['tuto132-titre'].textContent, 'Sac et MC');
  els['tuto132-suivant'].dispatch('click');
  els['tuto132-suivant'].dispatch('click');
  assert.strictEqual(els.tuto132.hidden, true);
  const memoire = JSON.parse(stockage.get('mimsparkTuto132'));
  assert.strictEqual(memoire.nouveaumim.vu, true);
  assert.strictEqual(memoire.nouveaumim.issue, 'termine');
  assert.strictEqual(api.proposerSiNouveau('NouveauMim'), false);
  // Rejouer depuis le menu, Passer immediat.
  els['tuto-rejouer-btn'].dispatch('click');
  assert.strictEqual(els.tuto132.hidden, false);
  els['tuto132-passer'].dispatch('click');
  assert.strictEqual(els.tuto132.hidden, true);
  assert.strictEqual(JSON.parse(stockage.get('mimsparkTuto132'))
    .nouveaumim.issue, 'passe');
  // Rejouer depuis l'aide, clavier fleches + Echap.
  els['tuto-rejouer-aide-btn'].dispatch('click');
  els.tuto132.dispatch('keydown', { key: 'ArrowRight', preventDefault() {} });
  assert.strictEqual(els['tuto132-titre'].textContent, 'Actions');
  els.tuto132.dispatch('keydown', { key: 'ArrowLeft', preventDefault() {} });
  assert.strictEqual(els['tuto132-titre'].textContent, 'Se déplacer');
  els.tuto132.dispatch('keydown', { key: 'Escape', preventDefault() {} });
  assert.strictEqual(els.tuto132.hidden, true);
}
{
  // Mobile EN : joystick + toucher court, libelles anglais.
  const { api, els } = fabriquerTuto({ langue: 'en', mobile: true });
  api.demarrer('NewMim');
  assert.strictEqual(els['tuto132-titre'].textContent, 'Getting around');
  assert.ok(els['tuto132-phrase'].textContent.includes('joystick'));
  assert.strictEqual(els['tuto132-passer'].textContent, 'Skip');
  els['tuto132-suivant'].dispatch('click');
  assert.ok(els['tuto132-phrase'].textContent.includes('Tap an object'));
  const etapes = api.etapes();
  assert.strictEqual(etapes.length, 8);
  assert.strictEqual(etapes.map(e => e.cible).join('|'),
    ['#jeu', '#jeu', '#discuter-ouvrir', '[data-mode="explorer"]',
     '[data-mode="construction"]', '#creer-bas-droite',
     '#inventaire-btn', '#menu-btn'].join('|'));
}

(async () => {
  // Serveur isole : sante v133 + page servie avec le tuto.
  const dossier = fs.mkdtempSync(path.join(os.tmpdir(), 'mimspark-v142-'));
  for (const f of ['app.js', 'ia-muse.js', 'iso.html', 'llms.txt',
      'mimspark.md', 'robots.txt', 'sitemap.xml',
      'manifest.webmanifest', 'sw.js', 'offline.html'])
    fs.copyFileSync(path.join(__dirname, f), path.join(dossier, f));
  fs.mkdirSync(path.join(dossier, 'iso-meta'));
  for (const f of fs.readdirSync(path.join(__dirname, 'iso-meta')))
    fs.copyFileSync(path.join(__dirname, 'iso-meta', f),
      path.join(dossier, 'iso-meta', f));
  const port = 18732;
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
    assert.ok(page.includes('id="tuto132"'));
    assert.ok(page.includes('🎓 Rejouer le tuto'));
  } finally {
    serveur.kill();
  }
  console.log('test-v132 : OK (tuto 8 etapes PC/mobile FR/EN, Passer ' +
    'toujours visible, rejouable menu/aide, memoire par profil, ' +
    'aucune action reelle, sante 133)');
})().catch(e => { console.error(e); process.exit(1); });
