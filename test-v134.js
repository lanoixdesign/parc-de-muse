// Tests v134 retours live v133 viewport 500x619 + marche :
// Construction grille visible, Carte bornee, poignee Agrandir
// reelle tous panneaux, countdown sous panneaux, annonces/
// destination bornes, profils lisibles, version menu visible,
// libelles francais naturels, meteo degres C, badge MC clic
// intercepte, marche synchronisee depart/arret neutres,
// hysteresis 8 directions, autres mims interpoles.
// DOM/CSS simules 390x844, 500x619, 1920x959. Serveur isole /tmp.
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

// Version dans l'en-tete du menu, visible sans defilement.
assert.ok(iso.indexOf('id="version-menu"') <
  iso.indexOf('id="creation-btn"'), 'version avant les entrees menu');
assert.ok(iso.indexOf('id="version-menu"') >
  iso.indexOf('id="sidebar-entete"'));

// Countdown sous panneaux/menu, annonces/destination bornes.
assert.ok(iso.includes('#compteur-nouvel-an108{z-index:8!important'));
assert.ok(iso.includes('#panneau,.panneau2{z-index:22!important}'));
assert.ok(iso.includes('#sidebar{z-index:23!important}'));
assert.ok(iso.includes('#explorer-arret{z-index:12!important'));
assert.ok(iso.includes('max-width:min(620px,calc(100vw - 24px))'));
assert.ok(iso.includes('#annonce-haut{z-index:19!important;width:fit-content!important'));
// Meteo degres C + badge MC clic intercepte.
assert.ok(iso.includes("temperatureMeteo + ' °C'"));
assert.ok(!iso.includes("temperatureMeteo + '°'"));
assert.ok(iso.includes("document.getElementById('titre').addEventListener(type134"));
// Profils lisibles sans ellipse.
assert.ok(iso.includes('.profil-nom{white-space:normal!important'));
assert.ok(iso.includes('nom.title = profil.pseudo'));
// Responsive panneaux : hauteur reelle, grille visible, carte bornee.
assert.ok(iso.includes('--hauteur-panneau134:62dvh'));
assert.ok(iso.includes('#panneau-construction-catalogue #catalogue-grille{\n      flex:1 1 auto!important;min-height:150px!important'));
assert.ok(iso.includes('#carte-canvas{flex:1 1 auto;min-height:0'));
assert.ok(iso.includes('max-height:calc(100dvh - 190px)'));

// Fonctions reelles extraites : catalogue + marche.
function extraire(debut, fin) {
  const a = iso.indexOf(debut), b = iso.indexOf(fin, a);
  assert.ok(a > 0 && b > a, debut);
  return iso.slice(a, b);
}
const codeCatalogue = extraire('function categorieAsset',
  'function filtrerCatalogue') +
  extraire('function filtrerCatalogue', '\n\n\n/* v92');
const codeMarche = extraire('function directionDepuis',
  'function hexVersRgb');
const bac = { console, Math, String, Number, Object, Array };
bac.window = bac;
vm.createContext(bac);
vm.runInContext(codeCatalogue + '\n' + codeMarche +
  '\nthis.__api134={nomAsset,catalogueAssets,directionDepuis,' +
  'directionMarche134,avancerPhaseMarche,frameMarche,pasMarcheVisuel,' +
  'majMarche134,avancerAutreMim134};', bac);
const api = bac.__api134;

// Libelles francais naturels, aucun doublon sur tout le catalogue.
const metaExt = JSON.parse(fs.readFileSync(
  path.join(__dirname, 'iso-meta/meta.json'), 'utf8'));
const metaInt = JSON.parse(fs.readFileSync(
  path.join(__dirname, 'iso-meta/meta-interieur.json'), 'utf8'));
const catalogue = api.catalogueAssets(metaExt, metaInt);
const libelles = catalogue.map(e => e.nom);
assert.strictEqual(new Set(libelles).size, libelles.length,
  'doublons: ' + libelles.filter((x, i) =>
    libelles.indexOf(x) !== i).join(', '));
assert.strictEqual(api.nomAsset('sunny_bath_mat_x'),
  'Tapis de bain · orientation X');
assert.strictEqual(api.nomAsset('sunny_coffee_table'), 'Table basse');
assert.strictEqual(api.nomAsset('parking_u'),
  'Place de stationnement · U');
assert.strictEqual(api.nomAsset('parking_v'),
  'Place de stationnement · V');
assert.strictEqual(api.nomAsset('sunny_bookshelf_x'),
  'Bibliothèque · orientation X');
assert.strictEqual(api.nomAsset('sunny_fridge_x_open'),
  'Réfrigérateur ouvert · orientation X');
assert.strictEqual(api.nomAsset('sunny_wall_blue_door_x'),
  'Mur bleu avec porte · orientation X');
for (const fautif of ['Bain tapis', 'Café table', 'Stationnement U',
    'Stationnement V', 'Frigo', 'biblio'])
  assert.ok(!libelles.some(x => x.includes(fautif)),
    'libelle fautif restant: ' + fautif);

// Marche locale : depart neutre, phase par distance, arret neutre.
{
  const j = { direction: 'se', enMarche: false, frame: 3, phase: .7 };
  // Petit pas de depart : frame contact, pas de saut de phase.
  api.majMarche134(j, .01, .01);
  assert.strictEqual(j.enMarche, true);
  assert.strictEqual(j.frame, 0, 'depart frame contact');
  assert.ok(j.phase < .05, 'phase repart de zero: ' + j.phase);
  // Distance reelle : 1,15 tuile = un cycle complet (4 frames).
  const j2 = { direction: 'se', enMarche: false, frame: 0, phase: 0 };
  api.majMarche134(j2, .575, .575); // hypot ~0,81
  const avant = j2.phase;
  api.majMarche134(j2, .575, .575);
  assert.ok(Math.abs(j2.phase - avant - .81 * .87) < .02,
    'phase proportionnelle a la distance');
  assert.ok(Math.abs(api.avancerPhaseMarche(0, 1.15) - 1) < .01,
    'cycle ~1,15 tuile');
  // Vitesse : marche 1,9 tuile/s < 2 cycles/s, course 3,1 < 3.
  assert.ok(api.avancerPhaseMarche(0, 1.9) < 2);
  assert.ok(api.avancerPhaseMarche(0, 3.1) < 3);
  // Frames jambes/bras opposees : 0,1,2,3 puis retour.
  assert.deepStrictEqual([0, .25, .5, .75, 1].map(api.frameMarche),
    [0, 1, 2, 3, 0]);
  // Arret : pose neutre immediate.
  api.majMarche134(j2, 0, 0);
  assert.strictEqual(j2.enMarche, false);
  assert.strictEqual(j2.frame, 0);
  assert.strictEqual(j2.phase, 0);
  // Rebond doux borne.
  for (let ph = 0; ph < 1; ph += .05) {
    const v = api.pasMarcheVisuel(ph);
    assert.ok(v.rebond >= 0 && v.rebond <= 3.2);
    assert.ok(Math.abs(v.balancement) <= 1.4);
  }
}
// 8 directions + hysteresis frontiere.
{
  const dirs = { e: [1, -1], se: [1, 0], s: [1, 1], so: [0, 1],
    o: [-1, 1], no: [-1, 0], n: [-1, -1], ne: [0, -1] };
  for (const [dir, [dx, dy]] of Object.entries(dirs))
    assert.strictEqual(api.directionDepuis(dx, dy), dir, dir);
  // Pres de la frontiere se/s, on garde se (pas de clignotement).
  const frontiere = api.directionMarche134('se', 1, .62);
  assert.strictEqual(frontiere, 'se');
  // Vrai changement franc : bascule.
  assert.strictEqual(api.directionMarche134('se', 1, 1), 's');
  assert.strictEqual(api.directionMarche134('se', -1, 1), 'o');
}
// Autres mims : interpolation, phase affichee, arret neutre.
{
  let etat = null;
  etat = api.avancerAutreMim134(etat,
    { x: 10, y: 10, direction: 'se' }, .016);
  assert.strictEqual(etat.enMarche, false);
  assert.strictEqual(etat.frame, 0);
  // Cible a 1,9 tuile : avance sans teleportation, en marche.
  const cible = { x: 11.9, y: 10, direction: 'se' };
  let framesVues = new Set();
  for (let i = 0; i < 120 && etat.enMarche !== false || i < 3; i++) {
    const avantX = etat.x;
    etat = api.avancerAutreMim134(etat, cible, 1 / 60);
    assert.ok(etat.x - avantX <= 3.4 / 60 + 1e-9,
      'pas de teleportation');
    if (etat.enMarche) framesVues.add(etat.frame);
    if (i > 200) break;
  }
  assert.ok(Math.abs(etat.x - 11.9) < .02, 'arrive a la cible');
  assert.strictEqual(etat.enMarche, false, 'arret a l arrivee');
  assert.strictEqual(etat.frame, 0, 'pose neutre a l arret');
  assert.ok(framesVues.size >= 3,
    'cycle jambes/bras visible: ' + [...framesVues].join(','));
  // Changement de lieu lointain : snap neutre, pas de traversee.
  etat = api.avancerAutreMim134(etat,
    { x: 40, y: 40, direction: 'no' }, .016);
  assert.strictEqual(etat.x, 40);
  assert.strictEqual(etat.enMarche, false);
  assert.strictEqual(etat.frame, 0);
}

// DOM/CSS simule : poignees Construction/Carte/menu, 3 viewports.
function simulerPoignees(largeur, hauteur) {
  const codePoignee = extraire('function installerPoignees89()',
    '  installerPoignees89();') + 'installerPoignees89();';
  function element(id) {
    const el = {
      id: id || '', children: [], dataset: {}, attrs: {},
      listeners: {}, scrollTop: 0,
      style: { _vars: {},
        setProperty(k, v) { this._vars[k] = v; },
        removeProperty(k) { delete this._vars[k]; } },
      classList: { _s: new Set(),
        add(c) { this._s.add(c); }, remove(c) { this._s.delete(c); },
        contains(c) { return this._s.has(c); },
        toggle(c, force) {
          if (force === undefined) force = !this._s.has(c);
          if (force) this._s.add(c); else this._s.delete(c);
          return force; } },
      setAttribute(k, v) { this.attrs[k] = String(v); },
      addEventListener(type, fn) {
        (this.listeners[type] = this.listeners[type] || []).push(fn); },
      dispatch(type, ev) {
        (this.listeners[type] || []).forEach(fn => fn(ev || {})); },
      querySelector() { return null; },
      insertBefore(child) { this.children.unshift(child); return child; },
      setPointerCapture() {},
      getBoundingClientRect() {
        const v = this.style._vars['--hauteur-panneau134'];
        const defaut = hauteur * (hauteur <= 720 ? .62 : .52);
        const h = this.classList.contains('replie') ? 58
          : v ? parseFloat(v) : defaut;
        return { height: h, width: Math.min(340, largeur - 16),
          left: 8, top: hauteur - h };
      } };
    return el;
  }
  const panneaux = ['panneau-construction-catalogue', 'panneau-carte',
    'sidebar'].map(element);
  panneaux.forEach(p => { p.style.display = 'block'; });
  panneaux[2].classList.add('ouverte');
  const sandbox = { console, Math, String, Number,
    innerWidth: largeur, innerHeight: hauteur,
    addEventListener: () => {},
    MutationObserver: class { observe() {} },
    document: { querySelectorAll: () => panneaux,
      createElement: () => element('') } };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(codePoignee, sandbox);
  for (const panneau of panneaux) {
    const poignee = panneau.children[0];
    assert.ok(poignee && poignee.className === 'poignee-panneau',
      panneau.id + ' poignee');
    const defaut = panneau.getBoundingClientRect().height;
    assert.ok(defaut > hauteur * .45,
      panneau.id + ' defaut visible ' + defaut);
    assert.ok(!panneau.classList.contains('replie'));
    poignee.dispatch('click'); // Agrandir : 92 % mobile, classe desktop v136
    if (largeur > 700)
      assert.ok(panneau.classList.contains('agrandi136'),
        panneau.id + ' agrandi136 desktop');
    else
      assert.ok(Math.abs(panneau.getBoundingClientRect().height -
        hauteur * .92) < 1, panneau.id + ' agrandi 92%');
    assert.ok(!panneau.classList.contains('replie'),
      panneau.id + ' pas replie apres Agrandir');
    assert.strictEqual(poignee.attrs['aria-expanded'], 'true');
    assert.ok(poignee.dataset.libelle134.includes('Réduire'));
    poignee.dispatch('click'); // Reduire : retour defaut
    if (largeur > 700)
      assert.ok(!panneau.classList.contains('agrandi136'),
        panneau.id + ' reduit desktop');
    else
      assert.ok(Math.abs(panneau.getBoundingClientRect().height -
        defaut) < 1, panneau.id + ' retour defaut');
    assert.ok(poignee.dataset.libelle134.includes('Agrandir'));
    // Glisser vers le haut : hauteur libre bornee 92 %.
    poignee.dispatch('pointerdown',
      { clientY: hauteur - 40, pointerId: 1, preventDefault() {} });
    poignee.dispatch('pointermove',
      { clientY: 20, pointerId: 1, preventDefault() {} });
    assert.ok(panneau.getBoundingClientRect().height <=
      hauteur * .92 + 1);
    poignee.dispatch('pointerup', {});
  }
  return true;
}
simulerPoignees(390, 844);
simulerPoignees(500, 619);
simulerPoignees(1920, 959);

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
  const port = 18734;
  const serveur = spawn(process.execPath, ['app.js'], { cwd: dossier,
    env: { ...process.env, PORT: String(port) },
    stdio: ['ignore', 'pipe', 'pipe'] });
  let sortie = '';
  serveur.stdout.on('data', d => { sortie += d; });
  serveur.stderr.on('data', d => { sortie += d; });
  try {
    let sante = null;
    for (let i = 0; i < 50 && !sante; i++) {
      try { const r = await fetch('http://127.0.0.1:' + port +
        '/api/sante'); if (r.ok) sante = await r.json(); } catch {}
      if (!sante) await new Promise(r => setTimeout(r, 200));
    }
    assert.ok(sante, 'serveur muet: ' + sortie);
    assert.strictEqual(sante.version, 149);
    const page = await (await fetch('http://127.0.0.1:' + port +
      '/')).text();
    assert.ok(page.includes('MimsPark · v149'));
    assert.ok(page.includes('⤢ Agrandir') ||
      page.includes('data-libelle134'));
    console.log('test-v134 : OK (500x619/390x844/1920x959 poignees ' +
      'Construction/Carte/menu, countdown sous panneaux, libelles ' +
      'naturels sans doublon, meteo °C, badge MC, marche synchronisee ' +
      'depart/arret neutres, hysteresis 8 directions, autres mims ' +
      'interpoles, sante 134)');
  } finally { serveur.kill(); }
})().catch(e => { console.error(e); process.exit(1); });
