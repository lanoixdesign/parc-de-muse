// Tests v120 — IA Muse branchée (mock local, aucune clé, aucun réseau).
// Lancer : node test-v120.js
'use strict';
process.env.MIMSPARK_IA_MOCK = '1';
delete process.env.MODEL_API_KEY;
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');
const IA = require('./ia-muse');

(async () => {
  // --- Fiches procédurales/mock des exemples demandés ---
  const velo = IA.specProcedurale('un vélo que je peux enfourcher');
  assert.strictEqual(velo.comportements[0].type, 'vehicule');
  assert.strictEqual(velo.comportements[0].terrain, 'terre');
  const bateau = IA.specProcedurale('un bateau pour naviguer');
  assert.strictEqual(bateau.comportements[0].terrain, 'eau');
  const lampe = IA.specProcedurale('une lampe de poche avec une lumière rouge');
  assert.strictEqual(lampe.comportements[0].type, 'lumiere');
  assert.strictEqual(lampe.comportements[0].couleur, '#dc2626');
  const pipi = IA.specProcedurale('je veux faire pipi');
  assert.strictEqual(pipi.nouvelleAction, true);
  assert.strictEqual(pipi.voteRequis, true);
  const elephant = IA.specProcedurale('un éléphant');
  assert.strictEqual(elephant.comportements[0].type, 'vehicule');

  // --- Validation stricte : aucun code, bornes, liste blanche ---
  const hostile = IA.validerSpec({
    nom: '<script>alert(1)</script>', icone: '💥',
    comportements: [
      { type: 'vehicule', terrain: 'ciel', vitesse: 9999, places: 99 },
      { type: 'code', js: 'process.exit()' },
      { type: 'lumiere', couleur: 'javascript:alert(1)', rayon: 999 },
      { type: 'action', libelle: 'Voler', pose: 'vol', effet: 'argent',
        quantite: 9999 },
    ],
  }, 'test hostile');
  assert.strictEqual(hostile.comportements.length, 3);
  assert.strictEqual(hostile.comportements[0].terrain, 'terre');
  assert.ok(hostile.comportements[0].vitesse <= 13);
  assert.ok(!JSON.stringify(hostile).includes('process.exit'));
  assert.ok(!hostile.nom.includes('<'));
  assert.strictEqual(hostile.comportements[2].pose, 'tenir');
  assert.strictEqual(hostile.comportements[2].effet, null);
  assert.strictEqual(hostile.voteRequis, true);

  // --- Source honnête ---
  const fiche = await IA.ficheCreation('un vélo', 'testeur');
  assert.strictEqual(fiche.source, 'mock');
  assert.strictEqual(IA.iaConfiguree(), false);
  const reponse = await IA.reponseMaitreDuJeu('autre',
    'comment créer un vélo ?', 'fr', 'testeur');
  assert.strictEqual(reponse.source, 'mock');
  assert.ok(reponse.texte.includes('Créer'));
  assert.strictEqual(await IA.spriteDepuisIa(velo, 'un vélo'), null);
  assert.strictEqual(await IA.suggestionModerationIa('test', 'testeur'), null);
  assert.strictEqual(IA.cleCacheCreation('Un Vélo !'),
    IA.cleCacheCreation('un velo'));

  // --- Intégration serveur isolée (copie /tmp, journal jetable) ---
  const dossier = fs.mkdtempSync(path.join(os.tmpdir(), 'mimspark-v120-'));
  for (const f of ['app.js', 'ia-muse.js', 'iso.html', 'llms.txt',
      'mimspark.md', 'robots.txt', 'sitemap.xml', 'manifest.webmanifest',
      'sw.js', 'offline.html'])
    fs.copyFileSync(path.join(__dirname, f), path.join(dossier, f));
  fs.mkdirSync(path.join(dossier, 'iso-meta'));
  for (const f of fs.readdirSync(path.join(__dirname, 'iso-meta')))
    fs.copyFileSync(path.join(__dirname, 'iso-meta', f),
      path.join(dossier, 'iso-meta', f));
  const port = 18720;
  const serveur = spawn(process.execPath, ['app.js'], {
    cwd: dossier,
    env: { ...process.env, PORT: String(port), MIMSPARK_IA_MOCK: '1' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let erreurs = '';
  serveur.stderr.on('data', d => { erreurs += d; });
  const base = 'http://127.0.0.1:' + port;
  const attendre = async () => {
    for (let i = 0; i < 50; i++) {
      try {
        const r = await fetch(base + '/api/sante');
        if (r.ok) return r.json();
      } catch {}
      await new Promise(r => setTimeout(r, 200));
    }
    throw new Error('serveur muet: ' + erreurs);
  };
  try {
    const sante = await attendre();
    assert.strictEqual(sante.version, 127); // v121 : sante coherente
    assert.strictEqual(sante.iaConfiguree, false);
    assert.strictEqual(sante.iaMock, true);
    const post = async corps => {
      const r = await fetch(base + '/api/iso/action', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ pseudo: 'testeur120',
          machineId: 'machine-test-v120-0001', ...corps }),
      });
      return { statut: r.status, data: await r.json() };
    };
    const visite = await fetch(base + '/api/visite', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ pseudo: 'testeur120',
        machineId: 'machine-test-v120-0001' }) });
    assert.strictEqual(visite.status, 200, await visite.text());
    const apercu = await post({ action: 'creation-apercu-ia',
      description: 'un vélo que je peux enfourcher' });
    assert.strictEqual(apercu.statut, 200, JSON.stringify(apercu.data));
    assert.strictEqual(apercu.data.source, 'mock');
    assert.strictEqual(apercu.data.spec.comportements[0].type, 'vehicule');
    const creation = await post({ action: 'creation-libre',
      description: 'un vélo que je peux enfourcher', x: 18.5, y: 14.6 });
    assert.strictEqual(creation.statut, 200, JSON.stringify(creation.data));
    const posee = creation.data.iso52.creationsLibres
      .find(c => c.id === creation.data.creationId);
    assert.ok(posee && posee.spec && posee.etat === 'pret');
    const actionVote = await post({ action: 'creation-libre',
      description: 'je veux faire pipi', x: 19.5, y: 14.6 });
    assert.strictEqual(actionVote.data.voteRequis, true);
    const enVote = actionVote.data.iso52.creationsLibres
      .find(c => c.id === actionVote.data.creationId);
    assert.ok(enVote.vote && enVote.etat === 'chantier');
    const mj = await post({ action: 'maitre-du-jeu', typeMessage: 'autre',
      texte: 'comment créer une lampe rouge ?', langue: 'fr',
      lieu: 'dehors', x: 18, y: 14 });
    assert.strictEqual(mj.statut, 200, JSON.stringify(mj.data));
    assert.ok(mj.data.reponse && mj.data.reponse.includes('Créer'));
    assert.strictEqual(mj.data.source, 'mock');
    const sprite404 = await fetch(base +
      '/sprites-ia/000000000000000000000000.png');
    assert.strictEqual(sprite404.status, 404);
    console.log('test-v120 : OK (fiche, validation, vote action, MJ, santé)');
  } finally {
    serveur.kill();
    fs.rmSync(dossier, { recursive: true, force: true });
  }
})().catch(e => { console.error(e); process.exit(1); });
