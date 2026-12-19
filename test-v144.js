// Tests v144 : menu Creation a droite comme Construction,
// bascule universelle des panneaux (recliquer ferme), etat actif.
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const lire = n => fs.readFileSync(path.join(__dirname, n), 'utf8');
const iso = lire('iso.html'), app = lire('app.js'), sw = lire('sw.js');
const llms = lire('llms.txt');

assert.ok(iso.includes('MimsPark · v149'));
assert.ok(iso.includes('<script data-boot="v149">'));
assert.ok(iso.includes('window.__mimsparkVersion = 149'));
assert.ok(app.includes('const VERSION_SERVEUR138 = 149'));
assert.ok(sw.includes('mimspark-v149-accueil-sans-hud-fontaine-apercu'));
assert.ok(llms.includes('Version actuelle : v149'));

// Creation a droite, comme Construction (desktop + mobile).
assert.ok(iso.includes('#panneau-creation{left:auto;right:0;'));
assert.ok(iso.includes('#panneau-creation{left:auto!important;right:8px!important;'));
assert.ok(iso.includes('width:min(340px,32vw)}'));
assert.ok(iso.includes('#panneau-creation > .fermer-fenetre99{position:absolute!important;'));
assert.ok(iso.includes('button.bascule144.actif'));
assert.ok(iso.includes('<script data-bascule="v144">'));

// Chaque regle : bouton, panneau et X existent dans le HTML.
const bloc = iso.split('<script data-bascule="v144">')[1].split('</script>')[0];
const regles = [...bloc.matchAll(
  /boutons: \[(.+?)\], panneau: (?:'([^']+)'|null), fermer: (?:'([^']+)'|null)/g)];
assert.ok(regles.length >= 20, 'registre bascule complet: ' + regles.length);
for (const [, boutons, panneau, fermer] of regles) {
  for (const sel of boutons.match(/'[^']+'/g).map(s => s.slice(1, -1))) {
    if (sel.startsWith('#'))
      assert.ok(iso.includes('id="' + sel.slice(1) + '"'), 'bouton ' + sel);
    else if (sel.includes('data-mode'))
      assert.ok(iso.includes(sel.replace(/[\[\]"]/g, '').replace('=', '="') + '"'),
        'bouton ' + sel);
  }
  if (panneau) assert.ok(iso.includes('id="' + panneau + '"'), 'panneau ' + panneau);
  if (fermer) assert.ok(iso.includes('id="' + fermer + '"'), 'fermer ' + fermer);
}
// Panneaux nommes par Micael explicitement presents.
for (const id of ['panneau-construction-catalogue', 'panneau-creation',
  'panneau-explorer', 'panneau-discuter', 'panneau-inventaire',
  'panneau-competences', 'panneau-carte', 'sidebar'])
  assert.ok(bloc.includes("panneau: '" + id + "'"), 'regle ' + id);

// Simulation DOM minimale du script de bascule.
class El {
  constructor(id) {
    this.id = id; this.style = {}; this.attrs = {}; this.hidden = false;
    this.classes = new Set();
    this.classList = {
      add: c => this.classes.add(c),
      toggle: (c, v) => { v ? this.classes.add(c) : this.classes.delete(c); },
      contains: c => this.classes.has(c),
      remove: c => this.classes.delete(c)
    };
  }
  setAttribute(k, v) { this.attrs[k] = v; }
  getAttribute(k) { return this.attrs[k] ?? null; }
  closest() { return this; }
  click() { if (this.onClick) this.onClick(); }
}
const els = {};
const el = id => els[id] || (els[id] = new El(id));
const parSelecteur = {};
for (const [, boutons, panneau, fermer] of regles) {
  if (panneau) el(panneau);
  if (fermer) {
    const f = el(fermer);
    f.onClick = () => {
      if (panneau === 'sidebar') el('sidebar').classes.delete('ouverte');
      else if (panneau) el(panneau).style.display = 'none';
    };
  }
  for (const sel of boutons.match(/'[^']+'/g).map(s => s.slice(1, -1))) {
    const b = sel.startsWith('#') ? el(sel.slice(1)) : new El(sel);
    parSelecteur[sel] = [b];
  }
}
let handler144 = null;
const document144 = {
  querySelectorAll: sel => parSelecteur[sel] || [],
  getElementById: id => els[id] || null,
  addEventListener: (nom, fn, capture) => {
    assert.strictEqual(nom, 'click'); assert.strictEqual(capture, true);
    handler144 = fn;
  }
};
const bac = { document: document144, window: {}, console,
  setTimeout: fn => { fn(); return 0; },
  MutationObserver: class { observe() {} } };
bac.window = bac;
vm.runInNewContext(bloc, bac);
assert.ok(bac.__mimsparkBascule144, 'api bascule exposee');

function recliquer(sel, panneau) {
  const bouton = parSelecteur[sel][0];
  let stoppe = false;
  handler144({ target: bouton, preventDefault() {},
    stopPropagation() { stoppe = true; },
    stopImmediatePropagation() { stoppe = true; } });
  assert.ok(stoppe, sel + ' : re-clic intercepte, pas de reouverture');
  if (panneau === 'sidebar')
    assert.ok(!el('sidebar').classes.has('ouverte'), 'menu ferme');
  else assert.strictEqual(el(panneau).style.display, 'none', panneau + ' ferme');
  assert.ok(!bouton.classes.has('actif'), sel + ' inactif apres fermeture');
  assert.strictEqual(bouton.getAttribute('aria-expanded'), 'false');
}
// Ouvrir (display block + sync) puis recliquer le meme bouton.
for (const [sel, panneau] of [
  ['[data-mode="explorer"]', 'panneau-explorer'],
  ['[data-mode="construction"]', 'panneau-construction-catalogue'],
  ['#creer-bas-droite', 'panneau-creation'],
  ['#creation-btn', 'panneau-creation'],
  ['#discuter-ouvrir', 'panneau-discuter'],
  ['#inventaire-btn', 'panneau-inventaire'],
  ['#competences-top-btn', 'panneau-competences'],
  ['#competences-btn', 'panneau-competences'],
  ['#carte-btn', 'panneau-carte'],
  ['#maitre-btn', 'panneau-maitre'],
  ['#legal-btn', 'panneau-legal108']
]) {
  el(panneau).style.display = 'block';
  bac.__mimsparkBascule144.synchroniser();
  const bouton = parSelecteur[sel][0];
  assert.ok(bouton.classes.has('actif'), sel + ' actif panneau ouvert');
  assert.strictEqual(bouton.getAttribute('aria-expanded'), 'true');
  recliquer(sel, panneau);
}
// Menu sidebar.
el('sidebar').classes.add('ouverte');
bac.__mimsparkBascule144.synchroniser();
assert.ok(parSelecteur['#menu-btn'][0].classes.has('actif'), 'menu actif');
recliquer('#menu-btn', 'sidebar');
// Panneau ferme : le clic n'est pas intercepte (ouverture normale).
let passe = true;
handler144({ target: parSelecteur['[data-mode="construction"]'][0],
  preventDefault() {}, stopPropagation() { passe = false; },
  stopImmediatePropagation() { passe = false; } });
assert.ok(passe, 'panneau ferme : ouverture laisse passer');

// Sport v144 : entree basket sud, guide, itineraire, profondeur, HUD.
const app144 = app;
for (const src of [iso, app144]) {
  assert.ok(src.includes("entree:{ cote:'sud', centre:37, largeur:2.0"),
    'entree basket sud client+serveur');
  assert.ok(src.includes("id:'gradin-basket-sud-ouest'"));
  assert.ok(src.includes("id:'gradin-basket-sud-est'"));
  assert.ok(!src.includes("id:'gradin-basket-sud',"), 'passage central libre');
}
assert.ok(iso.includes('function entreeSport144'));
assert.ok(iso.includes('function guideSport144'));
assert.ok(iso.includes('function itineraireSport144'));
assert.ok((iso.match(/etapesCible144\.shift\(\)/g) || []).length >= 3,
  'etapes itineraire consommees, blocage compris');
assert.ok(iso.includes('vue.guideSport144'), 'fleche guide dessinee');
assert.ok(iso.includes('Entrée libre basket'), 'etiquette entree basket');
assert.ok(iso.includes('function profondeurJoueur144'));
assert.ok(iso.includes('return d + 30;'), 'joueur au-dessus du terrain');
assert.ok(iso.includes('profondeurJoueur144(vue.joueur.x'));
assert.ok(!iso.includes('id="hud-sport-etape144"'), 'v147 aucune consigne permanente');
assert.ok(iso.includes('id="hud-sport-info-btn147"'), 'v147 bouton info');
assert.ok(iso.includes('id="hud-sport-tirer144"'));
assert.ok(iso.includes('id="hud-sport-bascule146"'));
assert.ok(iso.includes('id="hud-sport-plus146"'));
for (const etape of ['Choisis ton équipe', 'ballon au centre'])
  assert.ok(!iso.includes(etape), 'v147 consigne retiree ' + etape);
assert.ok(iso.includes('function tirerSport144'));
assert.ok(iso.includes("getElementById('hud-sport-tirer144')"));

// Controles match v144 : statique client.
for (const s144 of ['controleMatch144', 'demarrerControle144',
  'relacherControle144', "demarrerControle144('souris')",
  "demarrerControle144('joystick')", '? 3.6 : 4.2',
  "geste:'prendre144'", "geste:'dribble144'", "geste:'lacher144'",
  'jePossede144'])
  assert.ok(iso.includes(s144) || iso.includes(s144.replace("geste:'", "'")),
    'controle ' + s144);
assert.ok(app.includes("geste === 'prendre144'"));
assert.ok(app.includes('points:2'), 'seulement 2 points');
assert.ok(!app.includes('points:loin ? 3 : 2'));
assert.ok(app.includes('anti-triche vitesse match'));

// Controles match v144 : serveur possession/dribble/lacher.
const vm144 = require('vm');
function tranche144(src, a, b) {
  const i = src.indexOf(a), j = src.indexOf(b, i);
  assert.ok(i >= 0 && j > i, a); return src.slice(i, j);
}
const bac144 = { Math, console, presenceIso: new Map() };
vm144.createContext(bac144);
vm144.runInContext(
  tranche144(app, 'const ENCLOS_SPORT142', 'function maisonVacante141') +
  tranche144(app, 'const sports142', 'function analyserDescriptionIso52') +
  '\nthis.__t=TERRAINS141;this.__action=actionSport142;' +
  'this.__match=match142;this.__avancer=avancerMatch142;' +
  'this.__etat=etatSports142;', bac144);
const basket144 = bac144.__t.find(t => t.type === 'basket');
const foot144 = bac144.__t.find(t => t.type === 'foot');
let now144 = 2000000;
function presence144(pseudo, x, y) {
  bac144.presenceIso.set(pseudo,
    { pseudo, lieu:'dehors', x, y, vu:now144 });
}
function avancer144(m, secondes) {
  for (let s = 0; s < secondes; s += .1) {
    now144 += 100; bac144.__avancer(m, now144);
  }
}
// Basket : rejoindre, recuperer au sol, dribble suit, lacher, panier +2.
presence144('Dribbleur', basket144.x + 4, basket144.y + 2.5);
assert.ok(bac144.__action('Dribbleur', { geste:'rejoindre',
  terrainId:basket144.id, equipe:'rouge' }, now144).ok);
const mB144 = bac144.__match(basket144, now144);
presence144('Autre', basket144.x + 4, basket144.y + 2.5);
assert.ok(bac144.__action('Autre', { geste:'rejoindre',
  terrainId:basket144.id, equipe:'bleue' }, now144).ok);
assert.ok(bac144.__action('Dribbleur', { geste:'prendre144',
  terrainId:basket144.id, dx:1, dy:0 }, now144).ok, 'recuperation auto');
assert.strictEqual(mB144.possesseur144, 'Dribbleur');
assert.strictEqual(bac144.__action('Autre', { geste:'prendre144',
  terrainId:basket144.id, dx:1, dy:0 }, now144).statut, 409,
  'ballon deja possede');
assert.strictEqual(bac144.__action('Autre', { geste:'toucher',
  terrainId:basket144.id, dx:1, dy:0, puissance:.9 }, now144).statut, 409,
  'pas de vol pendant dribble');
now144 += 300;
presence144('Dribbleur', basket144.x + 5, basket144.y + 2.5);
assert.ok(bac144.__action('Dribbleur', { geste:'dribble144',
  terrainId:basket144.id, dx:1, dy:0 }, now144).ok);
bac144.__avancer(mB144, now144);
assert.ok(Math.abs(mB144.ballon.x - (basket144.x + 5.55)) < .01,
  'ballon devant le dribbleur');
const etatB144 = bac144.__etat('Dribbleur', now144);
assert.strictEqual(etatB144.matchs.find(m => m.id === basket144.id)
  .jePossede144, true, 'possession synchronisee');
now144 += 1000;
presence144('Dribbleur', basket144.x + 4.6, basket144.y + 2.5);
assert.ok(bac144.__action('Dribbleur', { geste:'lacher144',
  terrainId:basket144.id, dx:1, dy:0, puissance:99 }, now144).ok,
  'lacher puissance bornee');
assert.strictEqual(mB144.possesseur144, null);
assert.ok(mB144.ballon.vz <= 7.1, 'parabole bornee');
avancer144(mB144, 3);
assert.strictEqual(mB144.score.rouge, 2, 'panier +2 seulement');
// Foot : relacher = toucher puissance bornee, but.
presence144('Foot144', foot144.x + 7, foot144.y + 4);
assert.ok(bac144.__action('Foot144', { geste:'rejoindre',
  terrainId:foot144.id, equipe:'rouge' }, now144).ok);
const mF144 = bac144.__match(foot144, now144);
presence144('Foot144', mF144.ballon.x, mF144.ballon.y);
assert.ok(bac144.__action('Foot144', { geste:'toucher',
  terrainId:foot144.id, dx:1, dy:0, puissance:99 }, now144).ok);
assert.ok(Math.hypot(mF144.ballon.vx, mF144.ballon.vy) <= 7.81,
  'vitesse foot bornee');
avancer144(mF144, 4);
assert.strictEqual(mF144.score.rouge, 1, 'but apres relacher');

// Echelle maisons v146 : recalee sans chevauchement voisins
// (v144 x1,95 = 546px pour parcelles a 320px ecran).
assert.ok(iso.includes('ECHELLE_BATIMENT144'));
const echelles144 = { house:1.32, house_b:1.27, clinic:1.2,
  fire_station:1.21, police:1.27, warehouse:1.22, shop:1.25,
  apartment:1.15, office_mid:1.25 };
for (const [nom, e] of Object.entries(echelles144))
  assert.ok(iso.includes(nom + ': ' + e), 'echelle ' + nom);
assert.ok(280 * echelles144.house < 380, 'maison sans chevauchement');
assert.ok(292 * echelles144.house_b < 380, 'house_b sans chevauchement');
assert.ok(60 * echelles144.house > 70, 'porte maison lisible');
assert.ok(iso.includes('empreinte144: ECHELLE_BATIMENT144[b.sprite] ? [3, 3]'),
  'collision 3x3');

assert.ok(iso.includes('function vitesseLancer144'),
  'prediction lancer basket alignee serveur');
assert.ok(app.includes('Math.max(0, dist144 - depart144) / 1.28'),
  'lancer proche panier borne, pas de survol bout portant');

console.log('test-v144 OK');
