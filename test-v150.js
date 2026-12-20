// Tests v150 : reseau d'eau connecte peche/nage/navigation,
// plage+mer sud-ouest, chaine nord sentier/col/neige, plateau
// dans les nuages, carte elargie sans perte journal.
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const lire = n => fs.readFileSync(path.join(__dirname, n), 'utf8');
const iso = lire('iso.html'), app = lire('app.js'), sw = lire('sw.js');
const llms = lire('llms.txt'), readme = lire('README.md'),
  fiche = lire('mimspark.md');

assert.ok(iso.includes('MimsPark · v150'));
assert.ok(iso.includes('window.__mimsparkVersion = 150'));
assert.ok(app.includes('const VERSION_SERVEUR138 = 150'));
assert.ok(sw.includes('mimspark-v150-rivieres-mer-montagne-plateau'));
assert.ok(llms.includes('Version actuelle : v150'));
assert.ok(readme.includes('## v150'));
assert.ok(fiche.includes('plateau sommital dans les nuages'));

// Syntaxe des scripts executables (hors JSON-LD).
for (const m of iso.matchAll(/<script(?![^>]*ld\+json)[^>]*>([\s\S]*?)<\/script>/gi))
  new Function(m[1]);
new Function(app.replace(/^#![^\n]*/, ''));
new Function(sw);

// Fonctions pures reelles extraites de iso.html.
function extraire(debut, fin) {
  const a = iso.indexOf(debut), b = iso.indexOf(fin, a);
  assert.ok(a > 0 && b > a, debut);
  return iso.slice(a, b);
}
const bac = { Math, console, estLibre: () => true };
vm.createContext(bac);
vm.runInContext(
  extraire('/* ---------- v150 : geographie continue',
    '\nfunction dessinerCarte') +
  '\nthis.__t=terrain150;this.__p=passable150;' +
  'this.__itin=itineraire150;this.__reseau=RESEAU_EAU150;' +
  'this.__sentier=SENTIER_MONTAGNE150;this.__carte=CARTE;' +
  'this.__cellule=celluleCarte;this.__pct=pourcentageExploration;' +
  'this.__lieux=DECOUVERTES;this.__plateau=PLATEAU150;', bac);
const T = bac.__t, P = bac.__p;

// Reseau connecte : chaque axe echantillonne est eau navigable
// au centre, et chaque affluent touche le fleuve principal.
function echantillons(points) {
  const out = [];
  for (let i = 0; i < points.length - 1; i++) {
    const [ax, ay] = points[i], [bx, by] = points[i + 1];
    const n = Math.max(2, Math.ceil(Math.hypot(bx - ax, by - ay) / 2));
    for (let j = 0; j <= n; j++)
      out.push([ax + (bx - ax) * j / n, ay + (by - ay) * j / n]);
  }
  return out;
}
for (const r of bac.__reseau)
  for (const [x, y] of echantillons(r.points)) {
    const t = T(x, y);
    assert.ok(t.eau && t.navigable && P(x, y, 'bateau'),
      r.id + ' navigable ' + x + ',' + y + ' ' + JSON.stringify(t));
    assert.ok(P(x, y, 'pied'), r.id + ' nageable');
  }
const principal = bac.__reseau[0].points;
for (const affluent of bac.__reseau.slice(1)) {
  const fin = affluent.points[affluent.points.length - 1];
  assert.ok(principal.some(p => p[0] === fin[0] && p[1] === fin[1]),
    affluent.id + ' rejoint le fleuve principal');
}
assert.strictEqual(T(30, -34).type, 'riviere', 'riviere nord existante');
assert.ok(T(-106, 142).type === 'mer', 'embouchure dans la mer');
assert.ok(!P(30, -20, 'bateau') || T(30, -20).navigable,
  'bateau seulement en eau profonde');
assert.ok(!P(24, -34, 'bateau'), 'berge bloquee pour bateau');
assert.ok(T(27.2, -34).peche, 'peche depuis la berge');

// Plage/mer tres loin sud-ouest : progression sable -> profond.
assert.strictEqual(T(-98, 114).type, 'plage');
assert.strictEqual(T(-99, 115).type, 'sable-mouille');
assert.strictEqual(T(-102, 118).type, 'mer');
assert.ok(T(-111, 127).profondeur > T(-102, 118).profondeur);
assert.ok(P(-111, 127, 'bateau') && P(-111, 127, 'pied'));
assert.ok(!P(-98, 114, 'bateau'), 'bateau pas sur le sable');
assert.ok(T(-98, 114).peche || T(-99, 115).peche);

// Montagne nord : sentier/col/plateau praticables, pentes
// raides bloquees, neige aux sommets, plateau plat.
for (const [x, y] of echantillons(bac.__sentier))
  assert.ok(P(x, y, 'pied') && !T(x, y).raide,
    'sentier praticable ' + x + ',' + y);
assert.ok(Math.abs(T(8, -132).altitude - 7.2) < .05, 'plateau plat');
assert.strictEqual(T(8, -132).type, 'sentier');
assert.strictEqual(T(14, -132).type, 'plateau');
assert.ok(P(8, -119, 'pied'), 'col praticable');
let raides = 0, neiges = 0;
for (let y = -170; y <= -90; y += 2)
  for (let x = -130; x <= 130; x += 2) {
    const t = T(x, y);
    if (t.raide) { raides++; assert.ok(!P(x, y, 'pied')); }
    if (t.type === 'neige') neiges++;
  }
assert.ok(raides > 100, 'collisions pentes reelles: ' + raides);
assert.ok(neiges > 20, 'neige sommets: ' + neiges);
let flancRaide = null;
for (let y = -160; y <= -100 && !flancRaide; y++)
  for (let x = -80; x <= 100; x++)
    if (T(x, y).raide) { flancRaide = [x, y]; break; }
assert.ok(flancRaide && !P(flancRaide[0], flancRaide[1],
  'vehicule-terre'), 'vehicule pas en pente raide');

// Explorer : destinations + itineraires etapes + retour.
const ids = bac.__lieux.map(l => l.id);
for (const id of ['plage-sud-ouest', 'mer-sud-ouest',
    'col-montagne', 'plateau-nuages', 'riviere-nord'])
  assert.ok(ids.includes(id), 'destination ' + id);
for (const id of ['plage-sud-ouest', 'mer-sud-ouest',
    'col-montagne', 'plateau-nuages']) {
  const lieu = bac.__lieux.find(l => l.id === id);
  const route = bac.__itin(lieu, { x: 28, y: 24 });
  assert.ok(route.length >= 4, id + ' etapes');
  assert.deepStrictEqual(
    [route[route.length - 1].x, route[route.length - 1].y],
    [lieu.x, lieu.y]);
  const retour = bac.__itin(lieu, { x: lieu.x, y: lieu.y });
  assert.strictEqual(retour.length, 1, id + ' pas de recul anti-blocage');
}

// Carte : ancre -64 conservee, anciennes cellules intactes,
// nouvelles zones incluses, pourcentage sur nouveau total.
assert.strictEqual(bac.__cellule(28, 24), '11,11');
assert.strictEqual(bac.__cellule(-98, 114), '-5,22');
assert.strictEqual(bac.__cellule(8, -132), '9,-9');
assert.strictEqual(bac.__carte.nbX * bac.__carte.nbY, 34 * 46);
assert.ok(bac.__pct(['11,11']) > 0 && bac.__pct(['11,11']) < 1);
assert.ok(iso.includes('RESEAU_EAU150.forEach'),
  'geographie dessinee sur carte');
assert.ok(iso.includes('SENTIER_MONTAGNE150.forEach'),
  'sentier dessine sur carte');

// Rendu/collisions/contextuel/lazy/anti-blocage branches.
for (const s of [
  'function ecran150(x, y)', 'SOMMETS150.forEach',
  'Nuages bas autour du plateau', "nom:'palm_tree'",
  "images['ground_water']", 'CACHE_CHUNKS150',
  "passable150(x, y, 'bateau')",
  "passable150(x, y, 'vehicule-terre')",
  'terrainPresEau150(joueur.x, joueur.y)',
  "ajouter('pecher', 'pecher'",
  "id === 'regarder-paysage150'",
  'v150 anti-blocage long trajet',
  'bateau reste en eau navigable',
  'ground_water.webp', 'palm_tree.webp',
  'p.x > -240 && p.x < 190 && p.y > -250 && p.y < 230'])
  assert.ok(iso.includes(s), 'client: ' + s);
assert.ok(!iso.includes('chunk.riviere >= 0'),
  'anciens troncons aleatoires retires');

// Serveur : meme geometrie, peche validee/journalisee,
// exploration elargie, pente bloquee, vehicules bornes.
for (const s of [
  'function terrain150(x, y)', 'const CARTE150',
  'function celluleValide150(c)', "case 'peche150'",
  "action === 'peche150'", 'dernieresPeches150',
  'Présence fraîche requise pour pêcher',
  'Un bateau reste en eau navigable',
  'une pente raide ne se franchit pas',
  'CARTE150.total'])
  assert.ok(app.includes(s), 'serveur: ' + s);
assert.ok(!app.includes('slice(0, 400)'), 'ancien plafond carte retire');

console.log('test-v150 OK');
