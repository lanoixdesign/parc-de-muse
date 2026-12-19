// Tests v138 : moteur generique CALQUES + POSES + ANCRAGES.
// Objet couche arriere/avant, joueur articule identite conservee
// entre les couches, poses conduire/assis/porter/tenir/couche,
// meme pose conduire velo+moto+voiture+bateau parametres differents,
// fiche spec.rendu couches/masqueAvant/ancres/source licence,
// sprite propre IA ou licence libre documentee, jamais internet
// sans licence claire, apercu superpose, fallback procedural.
// Geometrie/ordre reels extraits d'iso.html + serveur isole /tmp.
'use strict';
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const vm = require('vm');
const { spawn } = require('child_process');
const iso = fs.readFileSync(path.join(__dirname, 'iso.html'), 'utf8');
const app = fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8');
const iaSrc = fs.readFileSync(path.join(__dirname, 'ia-muse.js'), 'utf8');
const sw = fs.readFileSync(path.join(__dirname, 'sw.js'), 'utf8');
const llms = fs.readFileSync(path.join(__dirname, 'llms.txt'), 'utf8');
const ia = require('./ia-muse.js');

assert.ok(iso.includes('MimsPark · v145'));
assert.ok(iso.includes('<script data-boot="v145">'));
assert.ok(iso.includes('window.__mimsparkVersion = 145'));
assert.ok(app.includes('const VERSION_SERVEUR138 = 145'));
assert.ok(sw.includes('mimspark-v145'));
assert.ok(llms.includes('Version actuelle : v145'));
// Plus aucun rendu special velo v137.
assert.ok(!iso.includes('dessinerVeloConducteur'));
assert.ok(!iso.includes('geometrieVelo'));
assert.ok(iso.includes('function dessinerEnsemble138'));
assert.ok(iso.includes('function resoudrePose138'));
assert.ok(iso.includes('function dessinerJoueurSprite139'));
assert.ok(!iso.includes('dessinerJoueurArticule138'), 'plus de personnage articule generique');
assert.ok(iso.includes('function dessinerObjetCalque138'));
assert.ok(iso.includes('masqueAvant138'));

// --- Moteur reel extrait du client ---
function extraire(debut, fin) {
  const a = iso.indexOf(debut), b = iso.indexOf(fin, a);
  assert.ok(a > 0 && b > a, debut);
  return iso.slice(a, b);
}
const bac = { Math, console,
  normaliserApparence: a => Object.assign({ genre: 'homme',
    peau: '#e8b08a', cheveux: 'court', couleurCheveux: '#3b2a1a',
    haut: '#2563eb', bas: '#334155' }, a || {}),
  nomFrameJoueur: (a, d, f) => { a = bac.normaliserApparence(a);
    return a.genre + '-' + (a.cheveux === 'aucun' ? 'court' : a.cheveux) +
      '-se-' + f; },
  nomFramePose: (a, p) => { a = bac.normaliserApparence(a);
    return a.genre + '-' + (a.cheveux === 'aucun' ? 'court' : a.cheveux) +
      '-pose-' + (p === 'tenir' ? 'lire' : p) + '-se'; } };
vm.createContext(bac);
vm.runInContext(extraire('function assombrir138',
  '\nfunction dessiner(ctx, images, META, monde, vue)') +
  '\nthis.__profil = profilRendu138;' +
  '\nthis.__pose = resoudrePose138;' +
  '\nthis.__ensemble = dessinerEnsemble138;' +
  '\nthis.__apercu = dessinerPostureApercu138;', bac);

const velo = { description: 'un vélo bleu' };
const moto = { description: 'une moto rouge' };
const voiture = { description: 'une voiture' };
const bateau = { description: 'un bateau' };
const banc = { description: 'un banc en bois' };
const lampe = { description: 'une lampe torche',
  spec: { comportements: [{ type: 'porter' }] } };
// Meme pose conduire, formes/ancrages/parametres differents.
for (const c of [velo, moto, voiture, bateau])
  assert.strictEqual(bac.__profil(c).poseJoueur, 'conduire');
assert.strictEqual(bac.__profil(velo).parametres.animationPieds, 'pedaler');
assert.strictEqual(bac.__profil(moto).parametres.animationPieds, 'fixes');
assert.strictEqual(bac.__profil(voiture).parametres.mains, 'volant');
assert.strictEqual(bac.__profil(bateau).parametres.mains, 'poignee');
assert.ok(bac.__profil(velo).ancres.pedalier);
assert.ok(bac.__profil(moto).ancres.reposePieds);
assert.ok(bac.__profil(voiture).ancres.volant);
assert.strictEqual(bac.__profil(banc).poseJoueur, 'assis');
assert.strictEqual(bac.__profil(lampe).poseJoueur, 'porter');
for (const c of [velo, moto, voiture, bateau, banc, lampe]) {
  const r = bac.__profil(c);
  assert.ok(r.couches.arriere.length && r.couches.avant.length,
    'couches arriere/avant ' + c.description);
}
// Solveur : mains sur l'ancre, pieds pedales opposees / repose-pieds.
const poseVelo = bac.__pose(bac.__profil(velo),
  { phase: 0.25, enMarche: true });
assert.deepStrictEqual([...poseVelo.brasProche.cible],
  [...bac.__profil(velo).ancres.guidon]);
const ped = bac.__profil(velo).ancres.pedalier;
assert.ok(Math.abs((poseVelo.jambeProche.cible[0] +
  poseVelo.jambeLoin.cible[0]) / 2 - ped[0]) < 6, 'pedales opposees');
const poseMoto = bac.__pose(bac.__profil(moto), { enMarche: true });
assert.ok(Math.abs(poseMoto.jambeProche.cible[1] -
  bac.__profil(moto).ancres.reposePieds[1]) < 0.01, 'pied repose-pieds');
const poseBanc = bac.__pose(bac.__profil(banc), {});
assert.ok(poseBanc.hanche[1] > -50 && poseBanc.jambeProche.cible[1] === 0,
  'assis pieds au sol');
const couche = bac.__pose(bac.__profil({ description: 'un lit',
  spec: { rendu: { poseJoueur: 'couche', forme: 'generique',
    ancres: { hanches: [0, -24], appui: [38, -14] } } } }), {});
assert.ok(couche.tete[0] > couche.hanche[0] + 25, 'couche corps horizontal');
// Ancienne fiche v137 velo/vehicule convertie en conduire.
assert.strictEqual(bac.__profil({ description: 'x',
  spec: { rendu: { poseJoueur: 'velo' } } }).poseJoueur, 'conduire');

// --- Ordre des calques : arriere -> joueur -> avant ---
function ctxEnregistreur() {
  const appels = [];
  const ctx = { appels, save() {}, restore() {}, translate() {},
    scale() {}, rotate() {}, beginPath() {}, closePath() {},
    moveTo() {}, lineTo() {}, quadraticCurveTo() {}, arc() {},
    ellipse() {}, rect() {}, fillRect() {},
    fill() { appels.push('fill:' + ctx.fillStyle); },
    stroke() { appels.push('stroke:' + ctx.strokeStyle); },
    clip(mode) { appels.push('clip:' + mode); },
    drawImage(img) { appels.push('image:' + (img && img.nom || 'objet')); } };
  return ctx;
}
const apparence = { peau: '#e8b08a', cheveux: 'long',
  couleurCheveux: '#7c2d12', haut: '#db2777', bas: '#0f766e',
  genre: 'femme' };
const ctx1 = ctxEnregistreur();
assert.strictEqual(bac.__ensemble(ctx1, [200, 300], 1.4, velo,
  { conducteur: apparence, enMarche: true, phase: 0.3,
    couleur: '#2563eb',
    spriteJoueur: (nom, app) => ({ nom, apparence: app }) }), true);
const texte1 = ctx1.appels.join('|');
assert.ok(texte1.indexOf('#2563eb') >= 0, 'cadre couleur demandee');
assert.ok(texte1.indexOf('image:femme-long-se-0') >
  texte1.indexOf('#2563eb'), 'sprite joueur existant apres couche arriere');
assert.ok(texte1.lastIndexOf('#fde68a') >
  texte1.indexOf('image:femme-long-se-0'),
  'couche avant apres joueur');
// Identite : frame du sprite existant selon genre/cheveux.
assert.strictEqual((texte1.match(/image:femme-long-se-0/g) || []).length, 7,
  '7 pieces du sprite existant pour conduire');
// Sprite unique : masque avant decoupe, joueur entre les deux clips.
const ctx2 = ctxEnregistreur();
const creationIa = { description: 'un engin inconnu',
  spec: { rendu: { sourceSprite: 'ia-propre', forme: 'generique',
    poseJoueur: 'conduire', masqueAvant: { x: .5, y: .3, w: .5, h: .7 },
    ancres: { hanches: [0, -52], guidon: [24, -60] } } } };
assert.strictEqual(bac.__ensemble(ctx2, [200, 300], 1.4, creationIa,
  { conducteur: apparence,
    spriteJoueur: (nom, app) => ({ nom, apparence: app }),
    image: { img: {}, boite: [-46, -92, 92, 92] } }), true);
const clips = ctx2.appels.map((a, i) => [a, i])
  .filter(([a]) => a.startsWith('clip') || a.startsWith('image'));
assert.strictEqual(clips[0][0], 'clip:evenodd', 'arriere = sprite moins masque');
assert.strictEqual(clips[1][0], 'image:objet');
assert.ok(clips[2][0].startsWith('clip'), 'piece joueur entre couches');
assert.ok(ctx2.appels.some(a => a === 'image:femme-long-se-0'),
  'sprite joueur existant entre couches');
assert.strictEqual(clips[clips.length - 2][0], 'clip:nonzero',
  'avant = masque');
assert.strictEqual(clips[clips.length - 1][0], 'image:objet');
// Apercu superpose avec ancrages.
const ctx3 = ctxEnregistreur();
assert.strictEqual(bac.__apercu(ctx3, [200, 300], 1.4, moto, apparence,
  { couleur: '#dc2626',
    spriteJoueur: (nom, app) => ({ nom, apparence: app }) }), true);
assert.ok(ctx3.appels.join('|').includes('#f27d26'), 'ancrages visibles');

// --- Fiche serveur v138 ---
const ficheVelo = ia.specProcedurale('un vélo bleu');
assert.strictEqual(ficheVelo.rendu.poseJoueur, 'conduire');
assert.strictEqual(ficheVelo.rendu.forme, 'deux-roues');
assert.strictEqual(ficheVelo.rendu.parametres.animationPieds,
  'pedaler');
assert.ok(ficheVelo.rendu.couches.arriere.includes('roue-arriere'));
assert.ok(ficheVelo.rendu.couches.avant.includes('guidon'));
const ficheMoto = ia.specProcedurale('une moto rouge');
assert.strictEqual(ficheMoto.rendu.poseJoueur, 'conduire');
assert.strictEqual(ficheMoto.rendu.parametres.animationPieds, 'fixes');
assert.ok(ficheMoto.rendu.ancres.reposePieds);
const ficheBanc = ia.specProcedurale('un banc');
assert.strictEqual(ficheBanc.rendu.poseJoueur, 'assis');
assert.ok(ficheBanc.rendu.couches.avant.includes('accoudoir'));
// Validation hostile bornee, couches/masque filtres, pas d'URL licence.
const hostile = ia.validerRendu138({ sourceSprite: 'internet',
  licence: 'https://exemple.invalid/sprite.png', poseJoueur: 'voler',
  forme: 'fusée', echelle: 99, orientation: 'partout',
  couches: { arriere: ['roue-arriere', 'pirate'],
    avant: ['guidon', 'guidon'] },
  masqueAvant: { x: -2, y: .2, w: 5, h: .5 },
  parametres: { inclinaisonTorse: 999, animationPieds: 'danser',
    mains: 'pieds', ecartMembres: 99 },
  ancres: { selle: [999, -999], pirate: [0, 0] } }, [], 'objet');
assert.strictEqual(hostile.sourceSprite, 'procedural');
assert.strictEqual(hostile.poseJoueur, 'debout');
assert.strictEqual(hostile.echelle, 1.8);
assert.deepStrictEqual(hostile.couches,
  { arriere: ['roue-arriere'], avant: ['guidon'] });
assert.deepStrictEqual(hostile.masqueAvant, { x: 0, y: .2, w: 1, h: .5 });
assert.strictEqual(hostile.parametres.inclinaisonTorse, 90);
assert.strictEqual(hostile.parametres.animationPieds, 'fixes');
assert.deepStrictEqual(hostile.ancres.selle, [110, -140]);
assert.ok(!('pirate' in hostile.ancres));
assert.ok(!/https?:/.test(hostile.licence));
// Legacy serveur velo -> conduire.
assert.strictEqual(ia.validerRendu138({ poseJoueur: 'velo' }, [],
  'objet').poseJoueur, 'conduire');
// Prompt IA : sprite propre, couches, masque, ancrages demandes.
assert.ok(iaSrc.includes('jamais la copie'));
assert.ok(iaSrc.includes('licence libre claire'));
assert.ok(iaSrc.includes('"couches"'));
assert.ok(iaSrc.includes('"masqueAvant"'));
assert.ok(iaSrc.includes('"parametres"'));
assert.ok(app.includes("fiche.spec.rendu.sourceSprite = 'ia-propre'"));
assert.ok(!/sprites-ia\/.*https?:/.test(app),
  'aucune URL externe de sprite servie');
// Integration monde/apercu/siege/porter.
assert.ok(iso.includes('creationPose138'));
assert.ok(iso.includes('creationPortee138'));
assert.ok(iso.includes('dessinerPostureApercu138(ctx, pf,'));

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
  const port = 18738;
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
    assert.strictEqual(sante.version, 145);
    assert.strictEqual(sante.iaConfiguree, false,
      'sans cle, IA honnetement non configuree');
    const page = await (await fetch('http://127.0.0.1:' + port + '/')).text();
    assert.ok(page.includes('MimsPark · v145'));
    assert.ok(page.includes('dessinerEnsemble138'));
    console.log('test-v138 : OK (calques arriere/joueur/avant, poses conduire assis porter couche, meme conduire velo moto voiture bateau, identite conservee, masque sprite IA, fiche couches ancrages licence, apercu superpose, sante 141)');
  } finally { serveur.kill(); }
})().catch(e => { console.error(e); process.exit(1); });
