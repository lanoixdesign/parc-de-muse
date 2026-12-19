// Tests v147 : HUD match sans consigne permanente, choix
// d'equipe instinctif icones rouge/bleue seulement, toute
// explication derriere le petit bouton (i) fermable.
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const lire = n => fs.readFileSync(path.join(__dirname, n), 'utf8');
const iso = lire('iso.html'), app = lire('app.js'), sw = lire('sw.js');
const llms = lire('llms.txt');

assert.ok(iso.includes('MimsPark · v149'));
assert.ok(iso.includes('<script data-boot="v149">'));
assert.ok(iso.includes('window.__mimsparkVersion = 149'));
assert.ok(app.includes('const VERSION_SERVEUR138 = 149'));
assert.ok(sw.includes('mimspark-v149-accueil-sans-hud-fontaine-apercu'));
assert.ok(llms.includes('Version actuelle : v149'));

// Aucune instruction permanente : plus d'etape, plus de textes.
assert.ok(!iso.includes('hud-sport-etape144'), 'etape retiree');
assert.ok(!iso.includes('texteEtape144'), 'logique consigne retiree');
for (const t of ['Choisis ton équipe', 'ballon au centre',
  'Va sur le terrain', 'Tu dribbles — relâche',
  'Entre par l’ouverture libre'])
  assert.ok(!iso.includes(t), 'consigne retiree : ' + t);
assert.ok(!app.includes('ballon au centre'), 'serveur sans explication');
assert.ok(!app.includes('Tu joues'), 'retour equipe icone seule');
assert.ok(!app.includes('Ballon récupéré :'),
  'retour possession icone seule');

// Choix d'equipe instinctif : rouge/bleue dans la ligne,
// spectateur replie derriere les points.
const ligne = iso.slice(iso.indexOf('id="hud-sport-ligne146"'),
  iso.indexOf('id="hud-sport-info147"'));
assert.ok(ligne.includes('data-sport142="rouge"'), 'rouge dans la ligne');
assert.ok(ligne.includes('data-sport142="bleue"'), 'bleue dans la ligne');
assert.ok(!ligne.includes('data-sport142="spectateur"'),
  'spectateur hors ligne principale');
const plus = iso.slice(iso.indexOf('id="hud-sport-plus146"'),
  iso.indexOf('id="compteur-nouvel-an108"'));
assert.ok(plus.includes('data-sport142="spectateur"'),
  'spectateur derriere les points');
assert.ok(!/Rouge|Bleue/.test(ligne.replace(/aria-label="[^"]*"/g, '')
  .replace(/title="[^"]*"/g, '')), 'aucun texte equipe visible');

// Bouton (i) petit, panneau masque par defaut, bascule + fermer.
assert.ok(ligne.includes('id="hud-sport-info-btn147"'), 'bouton (i)');
assert.ok(ligne.includes('aria-controls="hud-sport-info147"'));
assert.ok(ligne.includes('aria-expanded="false"'));
assert.ok(iso.includes('#hud-sport142 #hud-sport-info-btn147{width:26px'),
  'bouton (i) petit');
assert.ok(iso.includes('#hud-sport-info147[hidden]{display:none}'),
  'explication masquee par defaut');
assert.ok(iso.includes('id="hud-sport-info147" role="note" hidden'),
  'panneau info masque au depart');
assert.ok(iso.includes('var hudSportInfo147 = false;'), 'ferme par defaut');
assert.ok(iso.includes('hudSportInfo147 = !hudSportInfo147'),
  'recliquer (i) ferme');
assert.ok(iso.includes("getElementById('hud-sport-info-fermer147')"),
  'bouton fermer explicite');
assert.ok(iso.includes('hudSportInfo147 = false; majHudSport142();'),
  'fermer referme le panneau');
assert.ok(iso.includes('info147.hidden = !hudSportInfo147'));
assert.ok(iso.includes("infoBtn147.setAttribute('aria-expanded'"),
  'aria-expanded synchronise');

// Texte clair et concis, par sport, seulement dans le panneau.
for (const t of ['🔴 ou 🔵 : ton équipe · ▶️ : jouer',
  'Maintiens près du ballon : tu dribbles.',
  'Relâche : tu lances (2 points).',
  'Maintiens : tu cours vers le ballon.',
  'Relâche près du ballon : tu tires.',
  '⋯ : regarder, score, réglages, quitter.'])
  assert.ok(iso.includes(t), 'texte info : ' + t);

// Tirer reste contextuel, sans consigne.
assert.ok(iso.includes('var montrerTirer144 = !!m.monRole'));
assert.ok(iso.includes('distBallon144 <= 1.25'));

// Syntaxe des scripts inline (hors JSON-LD).
const scripts = [...iso.matchAll(
  /<script(?![^>]*application\/ld\+json)[^>]*>([\s\S]*?)<\/script>/g)]
  .map(m => m[1]).filter(s => s.trim());
assert.ok(scripts.length >= 3, 'scripts inline trouves');
for (const s of scripts) new Function(s);

// Retouche sortie stade : ligne verte/HUD/destination/role
// detaches des le franchissement de la cloture vers l'exterieur.
for (const s147 of ['var stadePrecedent147 = null, stadeDetache147 = {}',
  'function stadeAuJoueur147()', 'function detacherStade147(t, prevenirServeur)',
  'function majSortieStade147()', 'majSortieStade147();',
  'if (stadeDetache147[t.id]) return;',
  "geste:'quitter', terrainId:t.id",
  'sortie147:true', 'm147.monRole = null',
  'delete stadeDetache147[t.id]; return;'])
  assert.ok(iso.includes(s147), 'sortie stade client ' + s147);
assert.ok(iso.includes(
  'dansClotureSport142(t, destFinale147.x, destFinale147.y)'),
  'destination sportive annulee, balade exterieure respectee');
assert.ok(!iso.includes('Ballon au centre'), 'annonce entree icone seule');
for (const s147 of ['function detacherJoueurSport147(pseudo, x, y, lieu)',
  'detacherJoueurSport147(pseudo, posX144, posY144, lieu);',
  "message:body.sortie147 ? '' : 'Tu quittes le match.'"])
  assert.ok(app.includes(s147), 'sortie stade serveur ' + s147);
assert.ok(!app.includes('Ballon au centre'), 'serveur sans texte ballon centre');

console.log('test-v147 OK');
