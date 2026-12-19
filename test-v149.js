// Tests v149 : accueil/selecteur sans HUD, Explorer fontaine
// au bord libre avec trace contourne, tuiles retour terrain,
// apercu creation sprite ou icone objet claire.
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const lire = n => fs.readFileSync(path.join(__dirname, n), 'utf8');
const iso = lire('iso.html'), app = lire('app.js'), sw = lire('sw.js');
const llms = lire('llms.txt'), readme = lire('README.md');

assert.ok(iso.includes('MimsPark · v149'));
assert.ok(iso.includes('<script data-boot="v149">'));
assert.ok(iso.includes('window.__mimsparkVersion = 149'));
assert.ok(app.includes('const VERSION_SERVEUR138 = 149'));
assert.ok(sw.includes('mimspark-v149-accueil-sans-hud-fontaine-apercu'));
assert.ok(llms.includes('Version actuelle : v149'));
assert.ok(readme.includes('## v149'));

// Accueil : etat initial statique, HUD cache, apparence seule
// exception, retrait seulement apres entree reussie/prototype.
assert.ok(iso.includes('<body class="entree149">'));
assert.ok(iso.includes(
  'body.entree149 > *:not(#chargement-logo):not(#voile-entree)' +
  ':not(#panneau.accueil)'));
assert.ok(iso.includes('visibility:hidden!important;' +
  'pointer-events:none!important'));
assert.ok(iso.includes('#chargement-logo{z-index:90!important}'));
assert.ok(iso.includes('#voile-entree{z-index:80!important;'));
assert.ok(iso.includes('#panneau.accueil{z-index:85!important}'));
assert.ok(iso.includes('max-height:calc(100dvh - 24px'));
assert.ok(iso.includes('overscroll-behavior:contain'));
assert.ok(iso.includes('#voile-entree button{min-height:48px}'));
assert.ok(iso.includes('min-height:48px;font-size:16px'));
assert.ok(iso.includes('#profil-entrer,#profil-creer-nouveau' +
  '{min-height:52px}'));
const retraits = iso.match(
  /document\.body\.classList\.remove\('entree149'\)/g) || [];
assert.strictEqual(retraits.length, 3,
  'retrait entree reussie + prototype deconnexion/retour');
assert.ok(iso.includes(
  "document.body.classList.remove('entree149');\n" +
  '          voile.remove(); entrerSync(p);'));

// Fonctions pures : icone objet et arrivee fontaine.
function extraire(debut, fin) {
  const a = iso.indexOf(debut), b = iso.indexOf(fin, a);
  assert.ok(a > 0 && b > a, debut);
  return iso.slice(a, b);
}
const bac = { Math, console };
vm.createContext(bac);
vm.runInContext(
  extraire('function iconeCreation149', '\nfunction analyserCreationLibre') +
  '\nthis.__icone=iconeCreation149;', bac);
assert.strictEqual(bac.__icone('un éléphant gris'), '🐘');
assert.strictEqual(bac.__icone('une voiture rouge'), '🚗');
assert.strictEqual(bac.__icone('un banc en bois'), '🪑');
assert.strictEqual(bac.__icone('un objet totalement inconnu'), '🧩');
assert.notStrictEqual(bac.__icone('quelque chose'), '✨');

const bac2 = { Math, console,
  estLibre: (monde, x, y) => !(x >= 27 && x < 29 && y >= 23 && y < 25) };
vm.createContext(bac2);
vm.runInContext(
  extraire('function arriveeExplorer149', '\nfunction celluleCarte') +
  '\nthis.__arrivee=arriveeExplorer149;', bac2);
const lieu = { id: 'fontaine', x: 28, y: 24 };
const sud = bac2.__arrivee(lieu, { x: 28, y: 30 }, {});
const nord = bac2.__arrivee(lieu, { x: 28, y: 18 }, {});
const ouest = bac2.__arrivee(lieu, { x: 20, y: 24 }, {});
for (const p of [sud, nord, ouest])
  assert.ok(!(p.x >= 27 && p.x < 29 && p.y >= 23 && p.y < 25),
    'arrivee hors bassin ' + JSON.stringify(p));
assert.ok(sud.y > 25 && nord.y < 23 && ouest.x < 27,
  'arrivee du cote du joueur');

// Explorer branche sur arrivee + trace reel, fermeture propre.
assert.ok(iso.includes(
  'var arrivee149 = arriveeExplorer149(e.lieu, joueur, monde);'));
assert.ok(iso.includes('cheminPoints149: mode === \'dehors\''));
assert.ok(iso.includes('pointsChemin149.length - 1'));
assert.ok(!iso.includes('Math.sin(tChemin * Math.PI) * 18 * zoom'),
  'ancienne droite Explorer retiree');
assert.ok(iso.includes('cheminExplorer.y - joueur.y) < 0.45'));
assert.ok(iso.includes('function pousser149(n)'));
assert.ok(iso.includes('function retirer149()'));

// Retour terrain : tuiles immediates, place fontaine reelle,
// assets exterieurs redemandes pendant le fondu.
assert.ok(iso.includes('v149 retour terrain'));
assert.ok(iso.includes("images['ground_pavers']"));
assert.ok(iso.includes('x >= 26 && x <= 30 && y >= 23 && y <= 25'));
assert.ok(!iso.includes('ecran(15, 12), ecran(20, 12)'),
  'ancienne place decalee retiree');
assert.ok(iso.includes(
  'if (retour) demanderAssets141(zoneVisible141(retour.x, retour.y,'));

// Apercu : sprite IA panneau + preload, catalogue prioritaire,
// icone objet en badge, plus de placeholder etincelles.
assert.ok(iso.includes('function demanderSpriteApercu149'));
assert.ok(iso.includes('demanderSpriteApercu149(ap, assetApercu92,'));
assert.ok(iso.includes('if (ap.spriteIa) {'));
assert.ok(iso.includes('imgIa149.src = ap.spriteIa;'));
assert.ok(iso.includes("d120.spec.icone !== '✨'"));
assert.ok(iso.includes('iconeCreation149(fg.description'));
assert.ok(iso.includes('iconeCreation149(cl.description'));
assert.ok(!iso.includes("ctx.fillText(fg.icone || '✨'"));
assert.ok(!iso.includes("ctx.fillText(cl.icone || '✨'"));

// Retouche lampe : kit dans le sac, migration piles conservees,
// prendre/ranger, HUD seulement en main.
const bac3 = { Math, console,
  OBJETS_INVENTAIRE: { pain: {}, livre: {}, stylo: {}, lampe: {} },
  SACS: { aucun: {}, 'grand-sac': {} },
  niveauExercice: () => 0, OBJETS_NES_LE: 123 };
vm.createContext(bac3);
vm.runInContext(
  extraire('function assurerInventaire', '\nfunction etatExercice') +
  extraire('function inventaireInitial', '\n/* Usure') +
  '\nthis.__init=inventaireInitial;this.__assurer=assurerInventaire;' +
  'this.__dansSac=lampeDansSac149;this.__enMain=lampeEnMain149;' +
  'this.__prendre=prendreLampe149;this.__ranger=rangerLampe149;', bac3);
const invNeuf = bac3.__init();
assert.strictEqual(invNeuf.lampeDansSac149, true, 'kit: lampe dans sac');
assert.strictEqual(bac3.__dansSac(invNeuf), true);
assert.strictEqual(bac3.__enMain(invNeuf), false);
// Profil existant lampe portee, piles 37 % : migration sans perte.
const invAncien = { sac: 'grand-sac',
  objets: { pain: 1, lampe: 1 }, ages: {}, usure: { lampe: 37 },
  exercice: { distance: 0, niveau: 0 }, livresEcrits: [] };
bac3.__assurer(invAncien);
assert.strictEqual(invAncien.lampeDansSac149, true, 'migration sac');
assert.strictEqual(invAncien.usure.lampe, 37, 'piles conservees');
assert.strictEqual(invAncien.objets.lampe, 1, 'lampe conservee');
// Prendre puis ranger, piles toujours intactes.
assert.strictEqual(bac3.__prendre(invAncien).piles, 37);
assert.strictEqual(bac3.__enMain(invAncien), true);
bac3.__assurer(invAncien);
assert.strictEqual(bac3.__enMain(invAncien), true,
  'en main conserve apres migration');
assert.strictEqual(bac3.__ranger(invAncien).piles, 37);
assert.strictEqual(bac3.__dansSac(invAncien), true);
// UI/serveur branches.
assert.ok(iso.includes("categorie('🎒 Sac à dos'"));
assert.ok(iso.includes("'✋ Prendre', prendreLampeSac"));
assert.ok(iso.includes("'🎒 Ranger', rangerLampeSac"));
assert.ok(iso.includes("operation: 'prendre-lampe'"));
assert.ok(iso.includes("operation: 'ranger-lampe-sac'"));
assert.ok(iso.includes(
  "boutonLampe.style.display = lampeEnMain() ? 'flex' : 'none'"));
assert.ok(iso.includes('if (!lampeEnMain()) lampeAllumee = false;'));
assert.ok(iso.includes('faisceauLampe: lampeEnMain() &&'));
assert.ok(app.includes("d.operation === 'prendre-lampe'"));
assert.ok(app.includes("d.operation === 'ranger-lampe-sac'"));
assert.ok(app.includes('lampeDansSac149: true'));

// Syntaxe des scripts inline (hors JSON-LD).
const scripts = [...iso.matchAll(
  /<script(?![^>]*application\/ld\+json)[^>]*>([\s\S]*?)<\/script>/g)]
  .map(m => m[1]).filter(s => s.trim());
assert.ok(scripts.length >= 3, 'scripts inline trouves');
for (const s of scripts) new Function(s);

console.log('test-v149 OK');
