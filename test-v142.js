// Tests v142 : enclos sportif fonctionnel, physique/score/temps
// serveur autoritatif, anti-triche, aire de jeux, rendu iso couches.
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const iso = fs.readFileSync(path.join(__dirname, 'iso.html'), 'utf8');
const app = fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8');
const readme = fs.readFileSync(path.join(__dirname, 'README.md'), 'utf8');
assert.ok(iso.includes('MimsPark · v143'));
assert.ok(app.includes('const VERSION_SERVEUR138 = 143'));
assert.ok(iso.includes('id="hud-sport142"'));
assert.ok(iso.includes('ancragesSport142'));
assert.ok(readme.includes('Antahonist') && readme.includes('ThirdAngle'));
assert.ok(readme.includes('aucun fichier tiers intégré'));
function slice(src, a, b) {
  const i = src.indexOf(a), j = src.indexOf(b, i);
  assert.ok(i >= 0 && j > i, a); return src.slice(i, j);
}
const bac = { Math, console, presenceIso: new Map() };
vm.createContext(bac);
vm.runInContext(
  slice(app, 'const ENCLOS_SPORT142', 'function maisonVacante141') +
  slice(app, 'const sports142', 'function analyserDescriptionIso52') +
  '\nthis.__t=TERRAINS141;this.__e=ENCLOS_SPORT142;' +
  'this.__action=actionSport142;this.__etat=etatSports142;' +
  'this.__match=match142;this.__avancer=avancerMatch142;' +
  'this.__places=placesGradins142;this.__cloture=clotureSport142;' +
  'this.__dansCloture=dansClotureSport142;', bac);
const foot = bac.__t.find(t => t.type === 'foot');
const basket = bac.__t.find(t => t.type === 'basket');
const jeux = bac.__t.find(t => t.type === 'jeux');
assert.strictEqual(foot.w / foot.h, 1.75);
assert.strictEqual(basket.w / basket.h, 1.6);
for (const t of bac.__t) {
  assert.ok(t.x >= bac.__e.x && t.y >= bac.__e.y &&
    t.x + t.w <= bac.__e.x + bac.__e.w &&
    t.y + t.h <= bac.__e.y + bac.__e.h, 'dans enclos ' + t.id);
  assert.ok(t.y + t.h <= 38, 'dans zone sure');
}
assert.strictEqual(jeux.spriteExistant, 'playground');
let now = 1000000;
function presence(pseudo, x, y) {
  bac.presenceIso.set(pseudo, { pseudo, lieu: 'dehors', x, y, vu: now });
}
function avancer(m, secondes) {
  for (let s = 0; s < secondes; s += .1) { now += 100; bac.__avancer(m, now); }
}
// Foot : rejoindre, configurer, demarrer, taper, but, score 1-0.
presence('Rouge1', foot.x + foot.w / 2, foot.y + foot.h / 2);
assert.ok(bac.__action('Rouge1', { geste:'rejoindre',
  terrainId:foot.id, equipe:'rouge' }, now).ok);
presence('Bleue1', foot.x + 2, foot.y + 2);
assert.ok(bac.__action('Bleue1', { geste:'rejoindre',
  terrainId:foot.id, equipe:'bleue' }, now).ok);
presence('Spec1', foot.x + 1, foot.y + 1);
assert.ok(bac.__action('Spec1', { geste:'rejoindre',
  terrainId:foot.id, equipe:'spectateur' }, now).ok);
assert.strictEqual(bac.__action('Rouge1', { geste:'configurer',
  terrainId:foot.id, dureePeriode:999, nbPeriodes:2 }, now).statut, 400);
assert.ok(bac.__action('Rouge1', { geste:'configurer',
  terrainId:foot.id, dureePeriode:60, nbPeriodes:2 }, now).ok);
assert.ok(bac.__action('Rouge1', { geste:'demarrer',
  terrainId:foot.id }, now).ok);
const mFoot = bac.__match(foot, now);
assert.strictEqual(bac.__action('Spec1', { geste:'toucher',
  terrainId:foot.id, dx:1, dy:0, puissance:1 }, now).statut, 403,
  'spectateur ne touche pas');
presence('Bleue1', foot.x + .5, foot.y + .5);
assert.strictEqual(bac.__action('Bleue1', { geste:'toucher',
  terrainId:foot.id, dx:1, dy:0, puissance:1 }, now).statut, 409,
  'anti-triche : trop loin du ballon');
presence('Rouge1', mFoot.ballon.x, mFoot.ballon.y);
assert.ok(bac.__action('Rouge1', { geste:'toucher',
  terrainId:foot.id, dx:1, dy:0, puissance:.95 }, now).ok);
avancer(mFoot, 4);
assert.strictEqual(mFoot.score.rouge, 1, 'but detecte');
assert.ok(mFoot.message.includes('1–0'));
assert.strictEqual(mFoot.ballon.x, foot.x + foot.w / 2, 'recentre');
// Temps : fin periode 1 -> mi-temps, reprise, fin -> gagnante.
now = mFoot.finPeriode + 1; bac.__avancer(mFoot, now);
assert.strictEqual(mFoot.phase, 'pause');
assert.ok(mFoot.message.includes('Mi-temps'));
presence('Rouge1', foot.x + 7, foot.y + 4);
assert.ok(bac.__action('Rouge1', { geste:'demarrer',
  terrainId:foot.id }, now).ok);
now = mFoot.finPeriode + 1; bac.__avancer(mFoot, now);
assert.strictEqual(mFoot.phase, 'termine');
assert.ok(mFoot.message.includes('Rouge gagne'));
assert.ok(mFoot.message.includes('1–0'));
// Reset score.
presence('Rouge1', foot.x + 7, foot.y + 4);
assert.ok(bac.__action('Rouge1', { geste:'reset',
  terrainId:foot.id }, now).ok);
assert.deepStrictEqual({ ...mFoot.score }, { rouge:0, bleue:0 });
// Basket : dribble rebond + tir 2/3 points, egalite annoncee.
presence('Rouge2', basket.x + basket.w / 2, basket.y + basket.h / 2);
assert.ok(bac.__action('Rouge2', { geste:'rejoindre',
  terrainId:basket.id, equipe:'rouge' }, now).ok);
assert.ok(bac.__action('Rouge2', { geste:'configurer',
  terrainId:basket.id, dureePeriode:60, nbPeriodes:1 }, now).ok);
assert.ok(bac.__action('Rouge2', { geste:'demarrer',
  terrainId:basket.id }, now).ok);
const mBasket = bac.__match(basket, now);
presence('Rouge2', mBasket.ballon.x, mBasket.ballon.y);
assert.ok(bac.__action('Rouge2', { geste:'toucher',
  terrainId:basket.id, dx:1, dy:0, puissance:.4 }, now).ok);
avancer(mBasket, .3);
assert.ok(mBasket.ballon.z > 0, 'dribble rebondit');
avancer(mBasket, 3);
mBasket.ballon = { x:basket.x + basket.w / 2, y:basket.y + basket.h / 2,
  z:0, vx:0, vy:0, vz:0 };
now += 1000;
presence('Rouge2', mBasket.ballon.x, mBasket.ballon.y);
assert.ok(bac.__action('Rouge2', { geste:'toucher',
  terrainId:basket.id, dx:1, dy:0, puissance:.85 }, now).ok);
avancer(mBasket, 2);
assert.ok(mBasket.score.rouge >= 2, 'panier detecte: ' + mBasket.score.rouge);
now = mBasket.finPeriode + 1; bac.__avancer(mBasket, now);
assert.strictEqual(mBasket.phase, 'termine');
assert.ok(mBasket.message.includes('Rouge gagne'));
// Aire de jeux fonctionnelle + occupation.
presence('JoueurJeux', jeux.x + 2, jeux.y + 2);
assert.ok(bac.__action('JoueurJeux', { geste:'jeux',
  equipement:'balancoire' }, now).ok);
const etat = bac.__etat('JoueurJeux', now);
assert.strictEqual(etat.aireJeux.occupations.balancoire, 1);
assert.strictEqual(etat.matchs.length, 2);
console.log('test-v142 OK');
// v142 retours live : califourchon monture + chargement logo seul.
assert.ok(iso.includes("poseJoueur: 'califourchon'"));
assert.ok(iso.includes('inconnuMonte142'), 'fallback epingle inconnu');
assert.ok(iso.includes("html.chargement142 body > *:not(#chargement-logo)"));
assert.ok(!iso.includes('partLogo * 10'), 'temps logo sans points %');
const iaSrc142 = fs.readFileSync(path.join(__dirname, 'ia-muse.js'), 'utf8');
assert.ok(iaSrc142.includes("'califourchon'"));
assert.ok(iaSrc142.includes("defaut.poseJoueur === 'califourchon'"));
console.log('test-v142 califourchon+chargement OK');
// Entree fiable v142 : GET, POST, GET ; pas d'erreur si profil local.
assert.ok(iso.includes("['get-entete', 'post-json', 'get-entete']"));
assert.ok(iso.includes('profil local visible = pas d'));
assert.ok(iso.includes('retry automatique doux'));
assert.ok(iso.includes('texteEntree142'));
console.log('test-v142 entree fiable OK');
// 404 console v142 : aucun fichier inexistant demande.
assert.ok(!iso.includes("'pecher', 'tenir'"));
assert.ok(!iso.includes("'tresor', 'coffre'"));
const appSrc142 = fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8');
assert.ok(appSrc142.includes("www.mimspark.fr"));
assert.ok(iso.includes('document.hidden'));
console.log('test-v142 404+www+raf OK');
// Retouche Micael : cadre sans filet, panneaux verre transparent, cerceau simple.
assert.ok(!iso.includes('filet en mailles'), 'aucun filet foot');
assert.ok(!iso.includes('var carre=['), 'aucun carre cible basket');
assert.ok(iso.includes('cerceau-arriere142') &&
  iso.includes('cerceau-avant142'), 'cerceau arcs arriere/avant');
assert.ok(iso.includes(
  "['panneau142', g.x + cySport + (g.sens > 0 ? -.12 : .12)]"),
  'perspective basket: cerceau gauche devant panneau, droit derriere');
assert.ok(iso.includes("ctx.fillStyle = 'rgba(186,230,253,.16)'") &&
  iso.includes("ctx.strokeStyle = 'rgba(71,85,105,.58)'"),
  'panneaux basket verre transparent bord discret');
assert.ok(!iso.includes("g.sens > 0 ? '#f8fafc' : '#64748b'"),
  'aucune face opaque basket');
assert.ok(iso.includes('montant-loin142') && iso.includes('barre142'),
  'cadre foot en couches profondeur');
assert.ok(readme.includes('cadre de but 4,4 m') &&
  readme.includes('cerceau à 2,58 m') &&
  readme.includes('capacité 76 places'));
// Echelle ancrages client = serveur.
const bacIso = { Math, console };
vm.createContext(bacIso);
vm.runInContext(
  slice(iso, 'var TERRAINS141', 'function maisonVacante141') +
  '\nthis.__ancrages=ancragesSport142;this.__places=placesGradins142;' +
  'this.__gradins=GRADINS142;this.__terrains=TERRAINS141;' +
  'this.__cloture=clotureSport142;this.__dansCloture=dansClotureSport142;' +
  'this.__segments=segmentsClotureSport142;' +
  'this.__distanceSegment=distanceSegment142;', bacIso);
const ancFoot = bacIso.__ancrages(
  bacIso.__terrains.find(t => t.type === 'foot'));
const ancBasket = bacIso.__ancrages(
  bacIso.__terrains.find(t => t.type === 'basket'));
assert.strictEqual(ancFoot[0].hauteur, 1.72);
assert.strictEqual(ancFoot[0].bouche, 2.2);
assert.strictEqual(ancBasket[0].z, 2.45);
assert.strictEqual(ancBasket[0].rayon, .30);
const places142 = bacIso.__places();
assert.strictEqual(places142.length, 76, 'capacite gradins');
assert.ok(places142.every(p => p.x >= 1 && p.x <= 34 &&
  p.y >= 28.3 && p.y <= 37.7), 'gradins dans enclos');
assert.ok(!bacIso.__gradins.some(g => g.cote === 'nord' &&
  g.x < 17.5 && g.x2 > 17.5), 'portail nord libre');
assert.ok(places142.filter(p => p.rangee === 1)
  .every(p => p.hauteurAssise === 28), 'assise rang1 0,45m');
console.log('test-v142 cadre/panneau-transparent/cerceau/gradins echelle OK');
// Cerceau : touche excentree -> centre -> descente -> score differe.
presence('Rouge2', basket.x + basket.w / 2, basket.y + basket.h / 2);
assert.ok(bac.__action('Rouge2', { geste:'reset',
  terrainId:basket.id }, now).ok);
assert.ok(bac.__action('Rouge2', { geste:'demarrer',
  terrainId:basket.id }, now).ok);
const ax142 = basket.x + basket.w - .9, ay142 = basket.y + basket.h / 2;
mBasket.derniereEquipe = 'rouge';
mBasket.dernierToucherPos = { x:basket.x + 4, y:ay142 };
mBasket.ballon = { x:ax142 - .24, y:ay142, z:2.52,
  vx:.5, vy:0, vz:-2 };
avancer(mBasket, .12);
assert.ok(mBasket.panierEnCours142, 'cerceau touche, panier en cours');
assert.strictEqual(mBasket.score.rouge, 0, 'score pas encore compte');
avancer(mBasket, .7);
assert.strictEqual(mBasket.score.rouge, 2, 'score apres traversee centre');
assert.strictEqual(mBasket.ballon.x, basket.x + basket.w / 2);
// Contact exterieur cerceau : rebond, pas de panier.
mBasket.ballon = { x:ax142 - .42, y:ay142, z:2.52,
  vx:.5, vy:0, vz:-2 };
avancer(mBasket, .12);
assert.ok(!mBasket.panierEnCours142 && mBasket.ballon.vz > 0,
  'rebond exterieur cerceau');
assert.strictEqual(mBasket.score.rouge, 2);
console.log('test-v142 cerceau touche/centre/rebond OK');
// Gradins serveur : place unique, spectateur synchronise, liberation.
const place142 = bac.__places().find(p => p.terrainId === foot.id);
presence('SpectGradin', place142.x, place142.y + .8);
const assis142 = bac.__action('SpectGradin', { geste:'gradin',
  terrainId:foot.id, placeId:place142.id }, now);
assert.ok(assis142.ok && assis142.place.id === place142.id);
assert.strictEqual(mFoot.joueurs.SpectGradin, 'spectateur');
let etatGradins142 = bac.__etat('SpectGradin', now);
assert.strictEqual(etatGradins142.gradins.capacite, 76);
assert.strictEqual(etatGradins142.gradins.occupes, 1);
assert.strictEqual(etatGradins142.gradins.maPlace, place142.id);
presence('AutreGradin', place142.x, place142.y + .8);
assert.strictEqual(bac.__action('AutreGradin', { geste:'gradin',
  terrainId:foot.id, placeId:place142.id }, now).statut, 409,
  'place deja prise');
assert.ok(bac.__action('SpectGradin', { geste:'quitter-gradin',
  terrainId:foot.id }, now).ok);
etatGradins142 = bac.__etat('SpectGradin', now);
assert.strictEqual(etatGradins142.gradins.occupes, 0);
console.log('test-v142 gradins serveur OK');
// Clotures stades : panneaux verts, entrees distinctes, gradins dedans.
const clFoot142 = bac.__cloture(foot), clBasket142 = bac.__cloture(basket);
assert.deepStrictEqual(
  { cote:clFoot142.entree.cote, centre:clFoot142.entree.centre },
  { cote:'nord', centre:17.5 }, 'entree foot nord distincte');
assert.deepStrictEqual(
  { cote:clBasket142.entree.cote, centre:clBasket142.entree.centre },
  { cote:'ouest', centre:32.5 }, 'entree basket ouest distincte');
for (const p of bac.__places()) {
  const t = p.terrainId === foot.id ? foot : basket;
  assert.ok(bac.__dansCloture(t, p.x, p.y),
    'gradin accessible dans le stade ' + p.id);
}
const segsFoot142 = bacIso.__segments(
  bacIso.__terrains.find(t => t.type === 'foot'));
const segsBasket142 = bacIso.__segments(
  bacIso.__terrains.find(t => t.type === 'basket'));
for (const segs of [segsFoot142, segsBasket142]) {
  assert.ok(segs.some(s => s.entree), 'portillon present');
  assert.ok(segs.filter(s => !s.entree).every(s =>
    s.avant === (s.cote === 'sud' || s.cote === 'est')),
    'avant sud/est, arriere nord/ouest');
}
assert.ok(iso.includes("avant ? 'rgba(74,222,128,.16)' : '#237a3c'"),
  'avant transparent leger, arriere vert opaque');
assert.ok(iso.includes('if (!seg142.entree && distanceSegment142'),
  'joueur bloque panneaux, passage portillon');
// Ballon : rebond panneau et grille du portillon controle.
mFoot.phase = 'attente'; mFoot.majLe = now;
mFoot.ballon = { x:17.5, y:clFoot142.y + .3, z:0, vx:0, vy:-3, vz:0 };
avancer(mFoot, .2);
assert.ok(mFoot.ballon.y >= clFoot142.y + .23 && mFoot.ballon.vy > 0,
  'ballon rebondit sur entree foot controlee');
mBasket.phase = 'attente'; mBasket.majLe = now;
mBasket.ballon = { x:clBasket142.x + .3, y:32.5, z:0, vx:-3, vy:0, vz:0 };
avancer(mBasket, .2);
assert.ok(mBasket.ballon.x >= clBasket142.x + .23 && mBasket.ballon.vx > 0,
  'ballon rebondit sur entree basket controlee');
// Acces : gradins/spectateur seulement apres le portillon.
presence('DehorsStade', place142.x, clFoot142.y - .6);
assert.strictEqual(bac.__action('DehorsStade', { geste:'gradin',
  terrainId:foot.id, placeId:place142.id }, now).statut, 403,
  'gradin refuse depuis exterieur cloture');
presence('DehorsBasket', clBasket142.x - .6, 32.5);
assert.strictEqual(bac.__action('DehorsBasket', { geste:'rejoindre',
  terrainId:basket.id, equipe:'spectateur' }, now).statut, 403,
  'spectateur refuse depuis exterieur cloture');
presence('DedansBasket', basket.x + 4, 29.1);
assert.ok(bac.__action('DedansBasket', { geste:'rejoindre',
  terrainId:basket.id, equipe:'spectateur' }, now).ok,
  'spectateur dans stade/gradins accepte');
console.log('test-v142 clotures stades/entrees/rebonds OK');
