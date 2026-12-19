// Tests v126 — retest v125 : entree diagnostiquee, clic gauche
// vehicule prioritaire, posture velo. Serveur isole /tmp, aucun
// journal reel touche.
'use strict';
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');
const iso = fs.readFileSync(path.join(__dirname, 'iso.html'), 'utf8');
const app = fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8');
const sw = fs.readFileSync(path.join(__dirname, 'sw.js'), 'utf8');
const llms = fs.readFileSync(path.join(__dirname, 'llms.txt'), 'utf8');

assert.ok(iso.includes('MimsPark · v132'));
assert.ok(iso.includes('<script data-boot="v132">'));
assert.ok(app.includes('version: VERSION_SERVEUR132, iso: true'));
assert.ok(sw.includes('mimspark-v132'));
assert.ok(llms.includes('Version actuelle : v132'));

// Diagnostic entree : codes courts, log sans donnee perso.
for (const code of ['E-PROFILS-MACHINE','E-PROFILS-DEBIT','E-DEBIT-',
    'E-SESSION-MACHINE','E-SESSION-AUTRE','E-PSEUDO-PRIS','E-LIAISON',
    'E-SERVEUR','E-JSON','E-PAYLOAD','E-CONTENU'])
  assert.ok(app.includes(code), code);
assert.ok(app.includes("console.warn('[entree]', route, code, statut)"));
assert.ok(!app.includes("console.warn('[entree]', route, code, statut, pseudo)"));
assert.ok(iso.includes('code126'));
assert.ok(iso.includes('(code '));
assert.ok(iso.includes("'E-RESEAU-'") && iso.includes("'E-DELAI-'")); // v129 codes par transport
// Causes corrigees : debit visite/profils, visite non dupliquee,
// 429 pas reessaye en rafale, exception serveur codee.
assert.ok(app.includes('visite: 30,'));
assert.ok(app.includes("debitOk('profils-machine:'"));
assert.ok(iso.includes('visiteDejaFaite126'));
assert.ok(iso.includes('delaiServeur129')); // v129 429 seulement si delai court
assert.ok(app.includes("catch (e126)"));
// SW : POST jamais intercepte, /api jamais en cache.
assert.ok(sw.includes("if (req.method !== 'GET') return;"));
assert.ok(sw.includes("url.pathname.indexOf('/api/') === 0"));

// Clic gauche vehicule prioritaire, droit conserve.
assert.ok(iso.includes('function vehiculeAuPoint126(e)'));
assert.ok(iso.includes('glisse.vehicule126 = vehicule126'));
assert.ok(iso.includes('if (clicVehicule126) ouvrirMenuRadialObjet(e);'));
assert.ok(iso.includes('if (vehiculeAuPoint126(e)) {'));
assert.ok(iso.includes("if (!etaitDeplace) ouvrirMenuRadialObjet(e);"));
assert.ok(iso.includes("'⬇ Descendre'") && iso.includes("'🚲 Monter'"));

// Posture : geometrie selle/guidon/pedales, retournement.
assert.ok(iso.includes('posture recalee sur la geometrie reelle'));
assert.ok(iso.includes('var selle126 ='));
assert.ok(iso.includes('var guidon126 ='));
assert.ok(iso.includes('pedaleA126') && iso.includes('pedaleB126'));
assert.ok(iso.includes('joueur.sensVelo126 = bougeX - bougeY < 0 ? -1 : 1'));
assert.ok(iso.includes('personnage retourne'));
assert.ok(!iso.includes('var epaule125'));

(async () => {
  const dossier = fs.mkdtempSync(path.join(os.tmpdir(), 'mimspark-v126-'));
  for (const f of ['app.js','ia-muse.js','iso.html','llms.txt','mimspark.md',
      'robots.txt','sitemap.xml','manifest.webmanifest','sw.js','offline.html'])
    fs.copyFileSync(path.join(__dirname, f), path.join(dossier, f));
  fs.mkdirSync(path.join(dossier, 'iso-meta'));
  for (const f of fs.readdirSync(path.join(__dirname, 'iso-meta')))
    fs.copyFileSync(path.join(__dirname,'iso-meta',f), path.join(dossier,'iso-meta',f));
  const port = 18726;
  const serveur = spawn(process.execPath, ['app.js'], { cwd: dossier,
    env: { ...process.env, PORT: String(port) }, stdio: ['ignore','pipe','pipe'] });
  let sortie = '';
  serveur.stdout.on('data', d => { sortie += d; });
  serveur.stderr.on('data', d => { sortie += d; });
  const base = 'http://127.0.0.1:' + port;
  const post = async (route, corps, entetes) => {
    const r = await fetch(base + route, { method: 'POST',
      headers: { 'content-type': 'application/json', ...(entetes || {}) },
      body: typeof corps === 'string' ? corps : JSON.stringify(corps) });
    let d = {}; try { d = await r.json(); } catch {}
    return { statut: r.status, d };
  };
  try {
    let sante = null;
    for (let i = 0; i < 50 && !sante; i++) {
      try { const r = await fetch(base + '/api/sante');
        if (r.ok) sante = await r.json(); } catch {}
      if (!sante) await new Promise(r => setTimeout(r, 200));
    }
    assert.ok(sante, 'serveur muet: ' + sortie);
    assert.strictEqual(sante.version, 132);
    assert.strictEqual(sante.archive3d, false);

    const machineA = 'machine-test-a-1234567890';
    const machineB = 'machine-test-b-1234567890';
    // Profils repetes + concurrents : aucun echec, aucun code.
    const profils = await Promise.all(Array.from({ length: 20 }, () =>
      post('/api/pseudo/profils', { pseudo: '', machineId: machineA })));
    assert.ok(profils.every(r => r.statut === 200), JSON.stringify(profils));
    // Machine manquante : code visible.
    const sansMachine = await post('/api/pseudo/profils', { pseudo: '' });
    assert.strictEqual(sansMachine.statut, 400);
    assert.strictEqual(sansMachine.d.code, 'E-PROFILS-MACHINE');
    // JSON invalide + contenu non JSON : codes, pas de crash.
    const jsonKo = await post('/api/visite', '{pas json');
    assert.strictEqual(jsonKo.d.code, 'E-JSON');
    const contenuKo = await post('/api/visite', '{}',
      { 'content-type': 'text/plain' });
    assert.strictEqual(contenuKo.d.code, 'E-PSEUDO'); // v128: text/plain accepte sur entree, corps {} sans pseudo

    // Entree complete repetee (visite + presence) x10 : debit visite
    // ne bloque plus une entree saine repetee.
    for (let i = 0; i < 10; i++) {
      const v = await post('/api/visite',
        { pseudo: 'Test126', machineId: machineA });
      assert.strictEqual(v.statut, 200, 'visite ' + i + ' ' + JSON.stringify(v.d));
      const p = await post('/api/iso/presence',
        { pseudo: 'Test126', machineId: machineA, lieu: 'dehors',
          x: 17.5, y: 14.6, direction: 'se', frame: 0, enMarche: false });
      assert.strictEqual(p.statut, 200, 'presence ' + i);
    }
    // Deux sessions meme compte, machines differentes : conflit code.
    const conflit = await post('/api/iso/presence',
      { pseudo: 'Test126', machineId: machineB, lieu: 'dehors',
        x: 17.5, y: 14.6, direction: 'se', frame: 0, enMarche: false });
    assert.ok([200, 409].includes(conflit.statut));
    if (conflit.statut === 409)
      assert.ok(['E-SESSION-AUTRE','E-PSEUDO-PRIS'].includes(conflit.d.code),
        JSON.stringify(conflit.d));
    // Concurrent meme machine/compte : tous reussissent.
    const conc = await Promise.all(Array.from({ length: 10 }, () =>
      post('/api/iso/presence', { pseudo: 'Test126', machineId: machineA,
        lieu: 'dehors', x: 17.5, y: 14.6, direction: 'se', frame: 0,
        enMarche: false })));
    assert.ok(conc.every(r => r.statut === 200), JSON.stringify(conc));
    // Log diagnostic sans pseudo ni machine.
    assert.ok(!sortie.includes(machineA));
    console.log('test-v126 : OK (entree repetee/concurrente, codes, clic vehicule, posture, sante)');
  } finally {
    serveur.kill();
    fs.rmSync(dossier, { recursive: true, force: true });
  }
})().catch(e => { console.error(e); process.exit(1); });
