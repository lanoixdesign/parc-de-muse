// Tests v146 : HUD match discret en haut, pilule compacte,
// actions essentielles en icones, reglages replies, consigne
// courte seulement si necessaire, aucun grand panneau en bas.
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const lire = n => fs.readFileSync(path.join(__dirname, n), 'utf8');
const iso = lire('iso.html'), app = lire('app.js'), sw = lire('sw.js');
const llms = lire('llms.txt');

assert.ok(iso.includes('MimsPark · v146'));
assert.ok(iso.includes('<script data-boot="v146">'));
assert.ok(iso.includes('window.__mimsparkVersion = 146'));
assert.ok(app.includes('const VERSION_SERVEUR138 = 146'));
assert.ok(sw.includes('mimspark-v146-hud-match-discret-haut'));
assert.ok(llms.includes('Version actuelle : v146'));

// Pilule en haut, plus aucun positionnement en bas du HUD sport.
const cssHud = iso.slice(iso.indexOf('#hud-sport142{position:fixed'),
  iso.indexOf('#annonce-fermer{'));
assert.ok(cssHud.includes('top:calc(58px + env(safe-area-inset-top))'),
  'HUD en haut desktop');
assert.ok(cssHud.includes('top:calc(54px + env(safe-area-inset-top))'),
  'HUD en haut mobile');
assert.ok(!/bottom:/.test(cssHud), 'aucun grand panneau en bas');
assert.ok(cssHud.includes('width:fit-content'), 'pilule compacte');
assert.ok(cssHud.includes('#hud-sport-plus146[hidden]{display:none}'),
  'reglages replies par defaut');
assert.ok(cssHud.includes('#hud-sport-etape144[hidden]{display:none}'),
  'consigne masquee si inutile');
assert.ok(cssHud.includes(
  'body:has(#hud-sport142:not([hidden])) #compteur-nouvel-an108'),
  'compte a rebours cede la place pendant le match');

// Structure : une ligne score/temps/equipe/icones, plus replie.
for (const id of ['hud-sport-ligne146', 'hud-sport-titre',
  'hud-sport-score', 'hud-sport-temps', 'hud-sport-equipe146',
  'hud-sport-etape144', 'hud-sport-tirer144', 'hud-sport-jouer146',
  'hud-sport-bascule146', 'hud-sport-plus146', 'hud-sport-config',
  'hud-sport-fermer'])
  assert.ok(iso.includes('id="' + id + '"'), 'id ' + id);
assert.ok(!iso.includes('id="hud-sport-message"'),
  'message redondant retire, annonce du haut conservee');
assert.ok(!iso.includes('id="hud-sport-boutons"'),
  'ancienne rangee de boutons retiree');
assert.ok(iso.includes('aria-controls="hud-sport-plus146"'));
assert.ok(iso.includes('aria-expanded="false"'));
// Icones seulement, libelles en aria-label/title.
for (const s of ['aria-label="Équipe rouge"', 'aria-label="Équipe bleue"',
  'aria-label="Tirer"', 'aria-label="Jouer"',
  'aria-label="Remettre le score à 0–0"',
  'aria-label="Quitter le match"',
  'aria-label="Appliquer les réglages"'])
  assert.ok(iso.includes(s), s);
assert.ok(!iso.includes('▶️ Jouer') &&
  !iso.includes('title="Tirer">🎯 Tirer'),
  'plus de gros boutons texte');

// Logique d'affichage sobre.
assert.ok(iso.includes('var hudSportPlus146 = false;'),
  'repli par defaut');
assert.ok(iso.includes('hudSportPlus146 = !hudSportPlus146'),
  'recliquer les points replie');
assert.ok(iso.includes('b.hidden = !!m.monRole && !hudSportPlus146'),
  'choix equipe seulement sans role ou menu ouvert');
assert.ok(iso.includes(
  "!(m.phase === 'attente' || m.phase === 'pause')"),
  'jouer seulement avant depart/mi-temps');
assert.ok(iso.includes('etape144.hidden = !texteEtape144'),
  'consigne seulement si necessaire');
for (const courte of ['Entre par l’ouverture libre ',
  'Choisis ton équipe', 'Va sur le terrain',
  'Tu dribbles — relâche pour lancer',
  'Maintiens pour dribbler, relâche pour lancer',
  'Relâche pour tirer'])
  assert.ok(iso.includes(courte), 'consigne courte ' + courte);
for (const longue of ['suis la flèche, ou clique dans le terrain',
  'tu cours vite dans cette direction', 'Ballon au sol : maintiens'])
  assert.ok(!iso.includes(longue), 'consigne longue retiree ' + longue);
// Score/temps/equipe compacts, compteurs de joueurs retires.
assert.ok(iso.includes("' · P' + m.periode + '/' +"));
assert.ok(!iso.includes("' · 🔴' + m.rouges"),
  'compteurs joueurs retires du HUD');

// Syntaxe des scripts inline (hors JSON-LD).
const scripts = [...iso.matchAll(
  /<script(?![^>]*application\/ld\+json)[^>]*>([\s\S]*?)<\/script>/g)]
  .map(m => m[1]).filter(s => s.trim());
assert.ok(scripts.length >= 3, 'scripts inline trouves');
scripts.forEach((s, i) => {
  try { new Function(s); }
  catch (e) { assert.fail('script inline ' + i + ' : ' + e.message); }
});
// Maisons libres v146 : echelle sans chevauchement, systeme
// espacees, badge proche seulement, personnage inchange.
assert.ok(iso.includes('house: 1.32, house_b: 1.27'));
assert.ok(280 * 1.32 < 380 && 292 * 1.27 < 380,
  'largeur maison < 380px, parcelles voisines a 320px ecran');
assert.ok(iso.includes('var hauteur = 112 * z'),
  'personnage non retreci');
for (const src of [iso, app])
  assert.ok(src.includes(
    "'parcelle-2','parcelle-12','parcelle-13'") &&
    src.includes("'parcelle-21','parcelle-24','parcelle-25','parcelle-33','parcelle-36'"),
    'maisons systeme espacees client+serveur');
assert.ok(!iso.includes("'parcelle-22','parcelle-28'"),
  'ancienne colonne empilee retiree');
assert.ok(iso.includes('distVac146 < 7 && plusProche146'),
  'badge seulement maison libre la plus proche < 7 tuiles');
assert.ok(iso.includes("'🏠 Libre', zoom * .85"), 'badge discret');
assert.ok(!iso.includes('🏠 Libre · vide'), 'ancien badge repete retire');
// Sport v146 : collisions, routage, possession, reset, quitter.
for (const s of ['function rectGradin146', 'function dansGradin146',
  'if (dansGradin146(x, y, .18)) return false',
  'function cheminSport146', 'function destSport146',
  'function sortirGradins146', 'nouveau146 = destFinale146',
  'memeCote146', "type:'ballon146'", "type:'tir146'",
  'hudSportQuitte146', 'reposition146',
  'un seul panneau droite a la fois',
  'direction du tir = position reelle au relacher'])
  assert.ok(iso.includes(s), 'client ' + s);
for (const s of ['function rectGradin146', 'anti-coince',
  'repositionnerJoueurs146', 'reposition146:reposReset146',
  "choix !== 'spectateur' && !dansStade",
  'vitesseTir146', 'z=2.65 rayon .24'])
  assert.ok(app.includes(s), 'serveur ' + s);
assert.ok(iso.includes('r = 10 * zoom'), 'ballon recale');
assert.ok(iso.includes('z:2.65, rayon:.24'), 'arceau releve recale');
console.log('test-v146 OK');
// v146 disposition aeree + migration anciennes positions
assert.ok(iso.includes('var W = 58, H = 51'), 'monde elargi');
assert.ok(iso.includes('[[0, 4], [8, 4], [16, 3], [38, 3], [46, 4], [54, 4]]'),
  'parcelles espacees de 4 tuiles');
assert.ok(iso.includes('x:33, y:64, w:8, h:5') &&
  app.includes('x:33, y:64, w:8, h:5'), 'basket eloigne au sud');
assert.ok(iso.includes('Math.min(1.85, innerWidth / 880)'),
  'zoom par defaut plus proche');
assert.ok(iso.includes('function migrerPosition146') &&
  app.includes('function migrerEtat146'), 'migration client+serveur');
assert.ok(app.includes('reposition146:r142.reposition146'),
  'reset transmet le replacement');
