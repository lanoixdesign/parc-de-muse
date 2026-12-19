// Tests v148 : suppression de la grande nappe ovale translucide
// au nord de la fontaine (ancien cercle de conversation reste aux
// coordonnees d'avant l'aeration v146), fantome de creation jamais
// permanent, aucun nom permanent, objet pose reperable.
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

// Plus de nappe : ni ancien centre, ni grande ellipse remplie.
assert.ok(!iso.includes('ecran(17, 13.4)'), 'ancien centre retire');
assert.ok(!iso.includes('230 * zoom, 105 * zoom'), 'grande ellipse retiree');
assert.ok(!iso.includes('var pcercle'), 'cercle conversation retire');
assert.ok(iso.includes('aucune nappe translucide permanente'));

// Fermer/changer de panneau annule l'apercu, partout.
for (const s148 of ['function annulerFantomeCreation148()',
  'fantomeCreation = null; apercuLibre = null;',
  "document.getElementById('creation-apercu')",
  'panneauCreation.classList.remove(\'apercu-actif119\')'])
  assert.ok(iso.includes(s148), 'annulation centrale ' + s148);
const appels = iso.match(/annulerFantomeCreation148\(\);/g) || [];
assert.ok(appels.length >= 7,
  'annulation branchee fermetures/changements/Echap : ' + appels.length);
for (const zone of ['function fermerConstructionCatalogue101() {\n    annulerFantomeCreation148();',
  'function ouvrirConstructionCatalogue101() {\n    annulerFantomeCreation148();',
  'function fermerModes88() {\n    annulerFantomeCreation148();',
  "if (e.key === 'Escape' && fantomeCreation) {\n      annulerFantomeCreation148();"])
  assert.ok(iso.includes(zone), 'branchement ' + zone.split('\n')[0]);

// Fantome borne, petit contour, aucun nom permanent.
assert.ok(iso.includes('Math.min(1.4, (fg.taille || 100) / 100)'),
  'taille fantome bornee');
assert.ok(iso.includes('42 * zoom * tailleFantome'), 'contour fantome reduit');
assert.ok(!iso.includes('fg.nom + \' · \' + ((couleurDemandee123(fg)'),
  'etiquette fantome retiree');
assert.ok(iso.includes('aucun nom permanent sur le fantome'));

// Objet pose : echelle bornee, socle discret, icone halo si fallback.
assert.ok(iso.includes(
  'var ech = Math.min(1.8, Math.max(0.5, (cl.taille || 100) / 100))'),
  'echelle creation bornee');
assert.ok(iso.includes('v148 socle discret'), 'socle creation');
assert.ok(iso.includes('34 * zoom * Math.min(ech, 1.4)'),
  'socle borne');
assert.ok(iso.includes('iconeCreation149(cl.description'),
  'icone creation lisible');
assert.ok(iso.includes('iconeCreation149(fg.description'),
  'icone fantome lisible');

// Le nom reste disponible au clic : menu radial de la creation.
assert.ok(iso.includes("menu = { titre: (creation.icone || '✨') + ' ' + creation.description"),
  'nom au clic seulement');

// Syntaxe des scripts inline (hors JSON-LD).
const scripts = [...iso.matchAll(
  /<script(?![^>]*application\/ld\+json)[^>]*>([\s\S]*?)<\/script>/g)]
  .map(m => m[1]).filter(s => s.trim());
assert.ok(scripts.length >= 3, 'scripts inline trouves');
for (const s of scripts) new Function(s);

console.log('test-v148 OK');
