// Tests v145 : maison personnelle sans vote, chantier 3 h ;
// autres batiments vote 24 h conserve. Serveur isole /tmp.
'use strict';
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');
const lire = n => fs.readFileSync(path.join(__dirname, n), 'utf8');
const iso = lire('iso.html'), app = lire('app.js'), sw = lire('sw.js');
const llms = lire('llms.txt');
assert.ok(iso.includes('MimsPark · v149'));
assert.ok(iso.includes('<script data-boot="v149">'));
assert.ok(app.includes('const VERSION_SERVEUR138 = 149'));
assert.ok(sw.includes('mimspark-v149-accueil-sans-hud-fontaine-apercu'));
assert.ok(llms.includes('Version actuelle : v149'));
assert.ok(app.includes('const ISO52_TYPES = { maison: 3,'));
assert.ok(iso.includes("delaiHeures: 3 }"));
assert.ok(iso.includes('Ta maison personnelle : aucun vote, chantier environ 3 h'));
assert.ok(iso.includes('Autres bâtiments : vote de la communauté 24 h'));
assert.ok(iso.includes("voteRequis: analyse.type !== 'maison'"));
assert.ok(app.includes("vote: analyse.type === 'maison' ? null"));

(async () => {
  const dossier = fs.mkdtempSync(path.join(os.tmpdir(), 'mimspark-v148-'));
  for (const f of ['app.js','ia-muse.js','iso.html','llms.txt','mimspark.md',
      'robots.txt','sitemap.xml','manifest.webmanifest','sw.js','offline.html'])
    fs.copyFileSync(path.join(__dirname, f), path.join(dossier, f));
  fs.mkdirSync(path.join(dossier, 'iso-meta'));
  for (const f of fs.readdirSync(path.join(__dirname, 'iso-meta')))
    fs.copyFileSync(path.join(__dirname, 'iso-meta', f),
      path.join(dossier, 'iso-meta', f));
  const port = 18745;
  let serveur = spawn(process.execPath, ['app.js'], { cwd: dossier,
    env: { ...process.env, PORT: String(port) },
    stdio: ['ignore','pipe','pipe'] });
  let sortie = '';
  serveur.stdout.on('data', d => { sortie += d; });
  serveur.stderr.on('data', d => { sortie += d; });
  const base = 'http://127.0.0.1:' + port;
  let n = 0;
  const post = async (route, pseudo, corps) => {
    const r = await fetch(base + route, { method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ pseudo,
        machineId: 'machine-' + pseudo + '-1234567890',
        __requeteId131: 'r-v145-' + (++n) + '-abcdef', ...corps }) });
    return { statut: r.status, d: await r.json().catch(() => ({})) };
  };
  try {
    let sante = null;
    for (let i = 0; i < 50 && !sante; i++) {
      try { const r = await fetch(base + '/api/sante');
        if (r.ok) sante = await r.json(); } catch {}
      if (!sante) await new Promise(r => setTimeout(r, 200));
    }
    assert.ok(sante, 'serveur muet: ' + sortie);
    assert.strictEqual(sante.version, 149);

    // Parcelle -> maison personnelle : chantier 3 h, vote null.
    await post('/api/visite', 'Maison145', {});
    let r = await post('/api/iso/action', 'Maison145',
      { action: 'reserver', parcelleId: 'parcelle-1' });
    assert.strictEqual(r.statut, 200, JSON.stringify(r.d).slice(0, 300));
    r = await post('/api/iso/action', 'Maison145',
      { action: 'construire', parcelleId: 'parcelle-1',
        description: 'une petite maison avec un jardin', taille: 100 });
    assert.strictEqual(r.statut, 200, JSON.stringify(r.d).slice(0, 300));
    const maison = r.d.iso52.batiments.find(b => b.parcelleId === 'parcelle-1');
    assert.ok(maison);
    assert.strictEqual(maison.type, 'maison');
    assert.strictEqual(maison.etat, 'chantier');
    assert.strictEqual(maison.vote, null);
    assert.ok(Math.abs((maison.fin - maison.debut) - 3 * 3600 * 1000) < 5000,
      'duree maison ' + (maison.fin - maison.debut));

    // Autre batiment : vote 24 h conserve.
    await post('/api/visite', 'Boutique145', {});
    r = await post('/api/iso/action', 'Boutique145',
      { action: 'reserver', parcelleId: 'parcelle-2' });
    // parcelle-2 peut porter une maison vacante : repli parcelle-3.
    let parcelleBoutique = 'parcelle-2';
    if (r.statut !== 200) {
      parcelleBoutique = 'parcelle-3';
      r = await post('/api/iso/action', 'Boutique145',
        { action: 'reserver', parcelleId: parcelleBoutique });
    }
    assert.strictEqual(r.statut, 200, JSON.stringify(r.d).slice(0, 300));
    r = await post('/api/iso/action', 'Boutique145',
      { action: 'construire', parcelleId: parcelleBoutique,
        description: 'une boutique de fleurs', taille: 100 });
    assert.strictEqual(r.statut, 200, JSON.stringify(r.d).slice(0, 300));
    const boutique = r.d.iso52.batiments.find(
      b => b.parcelleId === parcelleBoutique);
    assert.ok(boutique);
    assert.strictEqual(boutique.type, 'boutique');
    assert.ok(boutique.vote, 'vote boutique conserve');
    assert.ok(Math.abs((boutique.vote.fin - boutique.vote.debut) -
      24 * 3600 * 1000) < 5000);
    // Migration anciens chantiers : journal historique conserve,
    // etat derive plafonne au redeploiement (redemarrage serveur).
    await post('/api/visite', 'Maison145b', {});
    r = await post('/api/iso/action', 'Maison145b',
      { action: 'reserver', parcelleId: 'parcelle-4' });
    if (r.statut !== 200) {
      r = await post('/api/iso/action', 'Maison145b',
        { action: 'reserver', parcelleId: 'parcelle-5' });
    }
    assert.strictEqual(r.statut, 200, JSON.stringify(r.d).slice(0, 300));
    const parcelleMaisonB = r.d.iso52.batiments ? Object.keys(r.d.iso52.parcelles)
      .find(id => r.d.iso52.parcelles[id].proprietaire === 'Maison145b') : null;
    r = await post('/api/iso/action', 'Maison145b',
      { action: 'construire', parcelleId: parcelleMaisonB,
        description: 'une maison moderne blanche', taille: 100 });
    assert.strictEqual(r.statut, 200, JSON.stringify(r.d).slice(0, 300));
    serveur.kill();
    await new Promise(res => setTimeout(res, 400));
    const journal = path.join(dossier, 'data', 'journal.jsonl');
    const lignesAvant = fs.readFileSync(journal, 'utf8').trim().split('\n');
    const maintenant = Date.now();
    const lignes = lignesAvant.map(l => {
      const ev = JSON.parse(l);
      const b = ev.donnees && ev.donnees.batiment;
      if (b && b.parcelleId === 'parcelle-1') {
        b.debut = maintenant - 4 * 3600 * 1000;
        b.fin = maintenant + 2 * 3600 * 1000;
        b.vote = { debut: b.debut, fin: b.debut + 24 * 3600 * 1000,
          pour: 0, contre: 0, votes: {} };
      }
      if (b && b.parcelleId === parcelleMaisonB) {
        b.debut = maintenant - 3600 * 1000;
        b.fin = maintenant + 5 * 3600 * 1000;
        b.vote = { debut: b.debut, fin: b.debut + 24 * 3600 * 1000,
          pour: 0, contre: 0, votes: {} };
      }
      return JSON.stringify(ev);
    });
    fs.writeFileSync(journal, lignes.join('\n') + '\n');
    serveur = spawn(process.execPath, ['app.js'], { cwd: dossier,
      env: { ...process.env, PORT: String(port) },
      stdio: ['ignore','pipe','pipe'] });
    serveur.stdout.on('data', d => { sortie += d; });
    serveur.stderr.on('data', d => { sortie += d; });
    let sante2 = null;
    for (let i = 0; i < 50 && !sante2; i++) {
      try { const rr = await fetch(base + '/api/sante');
        if (rr.ok) sante2 = await rr.json(); } catch {}
      if (!sante2) await new Promise(res => setTimeout(res, 200));
    }
    assert.ok(sante2, 'serveur migration muet: ' + sortie);
    r = await post('/api/iso/presence', 'Maison145', { x: 24, y: 13 });
    assert.strictEqual(r.statut, 200, JSON.stringify(r.d).slice(0, 300));
    const bats = r.d.iso52.batiments;
    const vieille = bats.find(b => b.parcelleId === 'parcelle-1');
    assert.strictEqual(vieille.etat, 'fini', 'maison 4 h terminee');
    assert.strictEqual(vieille.vote, null);
    const recente = bats.find(b => b.parcelleId === parcelleMaisonB);
    assert.strictEqual(recente.etat, 'chantier');
    assert.strictEqual(recente.vote, null);
    assert.ok(Math.abs(recente.fin -
      (recente.debut + 3 * 3600 * 1000)) < 5000, 'fin plafonnee debut+3 h');
    const bout2 = bats.find(b => b.parcelleId === parcelleBoutique);
    assert.ok(bout2.vote, 'boutique vote conserve apres migration');
    const lignesApres = fs.readFileSync(journal, 'utf8').trim().split('\n');
    assert.ok(lignesApres.length >= lignes.length,
      'historique journal non efface');
    const iso145 = fs.readFileSync(path.join(__dirname, 'iso.html'), 'utf8');
    assert.ok(!iso145.includes('Chicane de portillon'), 'aucun vantail');
    assert.ok(iso145.includes('largeur:1.8') && iso145.includes('largeur:2.0'),
      'ouvertures foot 1.8 basket 2.0');
    assert.ok(iso145.includes('limite invisible'), 'ballon contenu invisible');
    console.log('test-v145 : OK (maison 3 h sans vote, boutique vote 24 h, migration anciens chantiers, entrees libres stades)');
  } finally { serveur.kill(); }
})().catch(e => { console.error(e); process.exit(1); });
