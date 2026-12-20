// Tests v139 : poses procedurales du sprite joueur EXISTANT.
// Plus de personnage articule generique : nos sprites joueurs
// (visage, cheveux, vetements recolores) decoupes en pieces,
// articulations sur les ancrages, recette de pose parametrique
// reutilisable creee a mesure des demandes, apercu superpose.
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

assert.ok(iso.includes('MimsPark · v150'));
assert.ok(iso.includes('<script data-boot="v150">'));
assert.ok(iso.includes('window.__mimsparkVersion = 150'));
assert.ok(app.includes('const VERSION_SERVEUR138 = 150'));
assert.ok(sw.includes('mimspark-v150'));
assert.ok(llms.includes('Version actuelle : v150'));
assert.ok(iso.includes('function recettePose139'));
assert.ok(iso.includes('function dessinerJoueurSprite139'));
assert.ok(iso.includes('function dessinerPieceSprite139'));
assert.ok(!iso.includes('dessinerJoueurArticule138'),
  'personnage articule generique v138 supprime');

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
  '\nthis.__recette = recettePose139;' +
  '\nthis.__ensemble = dessinerEnsemble138;' +
  '\nthis.__apercu = dessinerPostureApercu138;', bac);

const femme = { genre: 'femme', cheveux: 'long', peau: '#f2c49b',
  couleurCheveux: '#7c2d12', haut: '#db2777', bas: '#0f766e' };
const homme = { genre: 'homme', cheveux: 'court', peau: '#8d5a3b',
  couleurCheveux: '#111827', haut: '#f59e0b', bas: '#1e3a8a' };
const velo = { description: 'un vélo bleu' };
const moto = { description: 'une moto rouge' };
const voiture = { description: 'une voiture' };
const bateau = { description: 'un bateau' };
const banc = { description: 'un banc en bois' };
const caisse = { description: 'une caisse',
  spec: { comportements: [{ type: 'porter' }] } };

// Recette conduire : pieces du sprite existant, frame selon apparence.
for (const [creation, app2, frame] of [
    [velo, femme, 'femme-long-se-0'], [moto, homme, 'homme-court-se-0'],
    [voiture, homme, 'homme-court-se-0'],
    [bateau, femme, 'femme-long-se-0']]) {
  const r = bac.__recette(bac.__profil(creation), app2,
    { enMarche: true, phase: 0.3 });
  assert.strictEqual(r.spriteJoueur, 'existant');
  assert.strictEqual(r.base, 'debout');
  assert.strictEqual(r.frame, frame, 'frame sprite existant ' + frame);
  assert.deepStrictEqual([...r.pieces.map(p => p.nom)],
    ['cuisseLoin', 'tibiaLoin', 'brasLoin', 'torse', 'cuisseProche',
     'tibiaProche', 'brasProche']);
  for (const p of r.pieces) {
    assert.ok(p.polygone.length >= 4, 'polygone piece ' + p.nom);
    assert.ok(p.jointSrc && p.cibleSrc && p.jointDst && p.cibleDst,
      'articulations ' + p.nom);
  }
}
// Mains sur l'ancre guidon/volant/poignee, pieds pedales/repose-pieds.
const rVelo = bac.__recette(bac.__profil(velo), femme,
  { enMarche: true, phase: 0.25 });
const brasVelo = rVelo.pieces.find(p => p.nom === 'brasProche');
assert.deepStrictEqual([...brasVelo.cibleDst],
  [...bac.__profil(velo).ancres.guidon], 'main sur guidon');
const tibiaVelo = rVelo.pieces.find(p => p.nom === 'tibiaProche');
const ped = bac.__profil(velo).ancres.pedalier;
assert.ok(Math.hypot(tibiaVelo.cibleDst[0] - ped[0],
  tibiaVelo.cibleDst[1] - ped[1]) < 11, 'pied sur pedale');
const rMoto = bac.__recette(bac.__profil(moto), homme, { enMarche: true });
assert.strictEqual(rMoto.pieces.find(p => p.nom === 'tibiaProche')
  .cibleDst[1], bac.__profil(moto).ancres.reposePieds[1],
  'pied moto repose-pieds');
assert.strictEqual(rMoto.parametres.animationPieds, 'fixes');
assert.strictEqual(rVelo.parametres.animationPieds, 'pedaler');
// Assis : frame assis existante ; porter : bras vers poignee.
const rBanc = bac.__recette(bac.__profil(banc), femme, {});
assert.strictEqual(rBanc.base, 'assis');
assert.strictEqual(rBanc.frame, 'femme-long-pose-assis-se');
const rPorter = bac.__recette(bac.__profil(caisse), femme, {});
assert.strictEqual(rPorter.frame, 'femme-long-se-0');
assert.ok(rPorter.pieces.some(p => p.nom === 'brasProche'));
// Nouvelle demande inconnue : recette derivee des parametres/ancres.
const inconnu = { description: 'un engin invente',
  spec: { rendu: { poseJoueur: 'conduire', forme: 'generique',
    parametres: { inclinaisonTorse: 12, animationPieds: 'fixes',
      mains: 'poignee' },
    ancres: { hanches: [-6, -58], poignee: [26, -60],
      reposePieds: [12, -18] } } } };
const rInconnu = bac.__recette(bac.__profil(inconnu), homme, {});
assert.strictEqual(rInconnu.spriteJoueur, 'existant');
assert.strictEqual(rInconnu.pieces.length, 7);
assert.deepStrictEqual(
  [...rInconnu.pieces.find(p => p.nom === 'brasProche').cibleDst],
  [26, -60], 'main sur poignee de la nouvelle demande');
// Profil client : descripteur recette toujours sprite existant.
assert.strictEqual(bac.__profil(velo).spriteJoueur, 'existant');
assert.strictEqual(bac.__profil(velo).recette.base, 'debout');
assert.strictEqual(bac.__profil(banc).recette.base, 'assis');

// Ordre calques + pieces sprite entre arriere et avant.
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
const spriteJoueur = (nom, app2) => ({ nom, apparence: app2 });
for (const [creation, app2, couleur] of [
    [velo, femme, '#2563eb'], [moto, homme, '#dc2626'],
    [banc, femme, '#0d9488'], [caisse, femme, '#f27d26']]) {
  const ctx = ctxEnregistreur();
  assert.strictEqual(bac.__ensemble(ctx, [200, 300], 1.4, creation,
    { conducteur: app2, enMarche: true, phase: 0.3, couleur,
      spriteJoueur }), true);
  const images = ctx.appels.filter(a => a.startsWith('image:') &&
    a !== 'image:objet');
  assert.ok(images.length >= 1, 'pieces sprite ' + creation.description);
  assert.ok(images.every(a => a.includes(app2.genre + '-' + app2.cheveux)),
    'identite sprite existant ' + creation.description);
}
// Sans frame chargee : aucun personnage de remplacement dessine.
const ctxSans = ctxEnregistreur();
bac.__ensemble(ctxSans, [200, 300], 1.4, velo,
  { conducteur: femme, couleur: '#2563eb' });
assert.ok(!ctxSans.appels.some(a => a.startsWith('image:')),
  'pas de personnage generique sans sprite');
// Apercu superpose : sprite existant + ancrages visibles.
const ctxApercu = ctxEnregistreur();
assert.strictEqual(bac.__apercu(ctxApercu, [200, 300], 1.4, moto, homme,
  { couleur: '#dc2626', spriteJoueur }), true);
assert.ok(ctxApercu.appels.includes('image:homme-court-se-0'));
assert.ok(ctxApercu.appels.join('|').includes('#f27d26'),
  'ancrages visibles apercu');

// Serveur : recette forcee sprite existant, hostile ignoree.
const ficheVelo = ia.specProcedurale('un vélo bleu');
assert.strictEqual(ficheVelo.rendu.spriteJoueur, 'existant');
assert.strictEqual(ficheVelo.rendu.recette.base, 'debout');
assert.ok(ficheVelo.rendu.recette.pieces.includes('brasProche'));
const ficheBanc = ia.specProcedurale('un banc');
assert.strictEqual(ficheBanc.rendu.recette.base, 'assis');
const hostile = ia.validerRendu138({ poseJoueur: 'conduire',
  spriteJoueur: 'personnage-invente',
  recette: { spriteJoueur: 'autre', base: 'pirate',
    pieces: ['tete-geante'] } }, [], 'objet');
assert.strictEqual(hostile.spriteJoueur, 'existant');
assert.strictEqual(hostile.recette.spriteJoueur, 'existant');
assert.strictEqual(hostile.recette.base, 'debout');
assert.ok(!hostile.recette.pieces.includes('tete-geante'));
assert.ok(iaSrc.includes('sprite joueur existant'));
assert.ok(iaSrc.includes('recette de pose parametrique'));
// Integration monde/ghost/porter : spriteJoueur transmis.
assert.ok((iso.match(/spriteJoueur: vue\.spriteJoueur/g) || []).length >= 2);
assert.ok(iso.includes('spriteJoueur: vue && vue.spriteJoueur'));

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
  const port = 18739;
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
    assert.strictEqual(sante.version, 150);
    assert.strictEqual(sante.iaConfiguree, false,
      'sans cle, IA honnetement non configuree');
    const page = await (await fetch('http://127.0.0.1:' + port + '/')).text();
    assert.ok(page.includes('MimsPark · v150'));
    assert.ok(page.includes('recettePose139'));
    assert.ok(!page.includes('dessinerJoueurArticule138'));
    console.log('test-v139 : OK (sprite joueur existant decoupe en pieces, recette parametrique conduire velo moto voiture bateau assis porter, mains ancrages pieds pedales, hostile recette forcee existant, sans frame aucun generique, apercu superpose, sante 141)');
  } finally { serveur.kill(); }
})().catch(e => { console.error(e); process.exit(1); });
