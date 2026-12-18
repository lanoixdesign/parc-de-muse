// Tests v128 discussion desktop + GET en-tete — POST entree qui pend : ping, formulaire, timeouts.
// Serveur isole /tmp, aucun journal reel touche.
'use strict';
const assert = require('assert');
const fs = require('fs');
const net = require('net');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');
const iso = fs.readFileSync(path.join(__dirname, 'iso.html'), 'utf8');
const app = fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8');
const sw = fs.readFileSync(path.join(__dirname, 'sw.js'), 'utf8');
const llms = fs.readFileSync(path.join(__dirname, 'llms.txt'), 'utf8');

assert.ok(iso.includes('MimsPark · v128'));
assert.ok(iso.includes('<script data-boot="v128">'));
assert.ok(iso.includes('window.__mimsparkVersion = 128'));
assert.ok(iso.includes("u.searchParams.set('v', String(window.__mimsparkVersion"));
assert.ok(!iso.includes("u.searchParams.set('v', '125')"));
assert.ok(!iso.includes("u.searchParams.set('v', '126')"));
assert.ok(app.includes('const VERSION_SERVEUR128 = 128'));
assert.ok(app.includes('version: VERSION_SERVEUR128, iso: true'));
assert.ok(sw.includes('mimspark-v128'));
assert.ok(llms.includes('Version actuelle : v128'));
// Discussion desktop : fixed viewport, scroll interne, saisie visible.
assert.ok(!iso.includes('#panneau-discuter{position:relative}'));
assert.ok(iso.includes('#panneau-discuter{position:fixed!important'));
assert.ok(iso.includes('height:min(560px,calc(100dvh - 82px'));
assert.ok(iso.includes('#panneau-discuter > #discuter-messages'));
assert.ok(iso.includes('min-height:0;overflow-y:auto'));
assert.ok(iso.includes('#panneau-discuter > .discuter-bas'));
assert.ok(iso.includes('@media (max-width:900px) and (orientation:portrait),(max-width:640px){\n    #panneau-discuter{left:8px;right:8px;width:auto;'));
// GET en-tete seulement routes entree, aucun secret URL.
assert.ok(app.includes("'get-entete'"));
assert.ok(app.includes("x-mimspark-corps"));
assert.ok(iso.includes('getEntete128'));
assert.ok(!iso.includes('x-mimspark-corps='));


// Diagnostic : debut/fin/duree/code, aucun champ perso dans les logs.
for (const marqueur of ['[entree127] debut', '[entree127] corps recu',
    '[entree127] fin', 'E-CORPS-DELAI', 'E-DELAI-SERVEUR',
    '/api/ping', 'analyserCorpsEntree127', 'phaseEntree127',
    'server.headersTimeout', 'server.keepAliveTimeout'])
  assert.ok(app.includes(marqueur), marqueur);
assert.ok(!/console\.(info|warn)\('\[entree128\][^)]*(pseudo|machineId|adresse)/.test(app));
// Pas de requestTimeout global bas (tuerait le SSE).
assert.ok(!/server\.requestTimeout\s*=/.test(app));

// Client : fallback formulaire + profil conserve.
assert.ok(iso.includes('corpsFormulaire127'));
assert.ok(iso.includes('application/x-www-form-urlencoded'));
assert.ok(iso.includes('parc-profil-choisi'));
assert.ok(iso.includes('getEntete128 ? 6000 : formulaire127 ? 6000 : 3500'));

(async () => {
  const dossier = fs.mkdtempSync(path.join(os.tmpdir(), 'mimspark-v128-'));
  for (const f of ['app.js','ia-muse.js','iso.html','llms.txt','mimspark.md',
      'robots.txt','sitemap.xml','manifest.webmanifest','sw.js','offline.html'])
    fs.copyFileSync(path.join(__dirname, f), path.join(dossier, f));
  fs.mkdirSync(path.join(dossier, 'iso-meta'));
  for (const f of fs.readdirSync(path.join(__dirname, 'iso-meta')))
    fs.copyFileSync(path.join(__dirname,'iso-meta',f), path.join(dossier,'iso-meta',f));
  const port = 18728;
  const serveur = spawn(process.execPath, ['app.js'], { cwd: dossier,
    env: { ...process.env, PORT: String(port) }, stdio: ['ignore','pipe','pipe'] });
  let sortie = '';
  serveur.stdout.on('data', d => { sortie += d; });
  serveur.stderr.on('data', d => { sortie += d; });
  const base = 'http://127.0.0.1:' + port;
  const postJson = async (route, corps) => {
    const r = await fetch(base + route, { method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(corps) });
    return { statut: r.status, d: await r.json().catch(() => ({})) };
  };
  const postForm = async (route, champs) => {
    const r = await fetch(base + route, { method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded',
        'x-mimspark-transport': 'formulaire' },
      body: new URLSearchParams(champs).toString() });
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
    assert.strictEqual(sante.version, 128);
    assert.strictEqual(sante.archive3d, false);

    // Ping diagnostic : GET, JSON, formulaire, texte, vide.
    const pingGet = await (await fetch(base + '/api/ping')).json();
    assert.strictEqual(pingGet.ping, true);
    assert.strictEqual(pingGet.version, 128);
    for (const [type, corps] of [
        ['application/json', '{}'],
        ['application/x-www-form-urlencoded', ''],
        ['text/plain', 'ping'],
        ['application/json', '']]) {
      const r = await fetch(base + '/api/ping', { method: 'POST',
        headers: { 'content-type': type }, body: corps });
      const d = await r.json();
      assert.strictEqual(r.status, 200, type + ' ' + JSON.stringify(d));
      assert.strictEqual(d.ping, true);
    }
    // Ping concurrent x20.
    const pings = await Promise.all(Array.from({ length: 20 }, () =>
      postJson('/api/ping', {})));
    assert.ok(pings.every(r => r.statut === 200 && r.d.ping));

    const machine = 'machine-test-128-1234567890';
    // Profils JSON + formulaire + concurrent.
    const profilsJson = await postJson('/api/pseudo/profils',
      { pseudo: '', machineId: machine });
    assert.strictEqual(profilsJson.statut, 200);
    const profilsForm = await postForm('/api/pseudo/profils',
      { pseudo: '', machineId: machine });
    assert.strictEqual(profilsForm.statut, 200, JSON.stringify(profilsForm));
    const profilsConc = await Promise.all(Array.from({ length: 20 },
      (_, i) => i % 2
        ? postForm('/api/pseudo/profils', { pseudo: '', machineId: machine })
        : postJson('/api/pseudo/profils', { pseudo: '', machineId: machine })));
    assert.ok(profilsConc.every(r => r.statut === 200));

    // Visite formulaire (creation liaison) puis presence formulaire
    // avec types coerces (nombres/booleens/apparence JSON).
    const visite = await postForm('/api/visite',
      { pseudo: 'Test128', machineId: machine });
    assert.strictEqual(visite.statut, 200, JSON.stringify(visite.d).slice(0, 300));
    assert.strictEqual(visite.d.identite.pseudo, 'Test128');
    const presence = await postForm('/api/iso/presence', {
      pseudo: 'Test128', machineId: machine, lieu: 'dehors',
      x: '17.5', y: '14.6', direction: 'se', frame: '0',
      enMarche: 'false', restaurer: 'true',
      apparence: JSON.stringify({ genre: 'femme' }) });
    assert.strictEqual(presence.statut, 200,
      JSON.stringify(presence.d).slice(0, 300));
    assert.ok(presence.d.iso52);
    // JSON toujours accepte apres formulaire.
    const visiteJson = await postJson('/api/visite',
      { pseudo: 'Test128', machineId: machine });
    assert.strictEqual(visiteJson.statut, 200);
    // Formulaire refuse hors routes d'entree.
    const formChat = await postForm('/api/chat',
      { pseudo: 'Test128', machineId: machine, message: 'salut' });
    assert.strictEqual(formChat.statut, 415);
    assert.strictEqual(formChat.d.code, 'E-CONTENU');

    // GET en-tete : profils/visite/presence, memes validations.
    const getEntete = async (route, corps) => {
      const encode = Buffer.from(JSON.stringify(corps), 'utf8')
        .toString('base64url');
      const r = await fetch(base + route, { headers: {
        'x-mimspark-transport': 'get-entete',
        'x-mimspark-corps': encode } });
      return { statut: r.status, d: await r.json().catch(() => ({})) };
    };
    const profilsGet = await getEntete('/api/pseudo/profils',
      { pseudo: '', machineId: machine });
    assert.strictEqual(profilsGet.statut, 200, JSON.stringify(profilsGet));
    const visiteGet = await getEntete('/api/visite',
      { pseudo: 'Test128', machineId: machine });
    assert.strictEqual(visiteGet.statut, 200, JSON.stringify(visiteGet.d).slice(0,300));
    const presenceGet = await getEntete('/api/iso/presence', {
      pseudo: 'Test128', machineId: machine, lieu: 'dehors',
      x: 17.5, y: 14.6, direction: 'se', frame: 0,
      enMarche: false, restaurer: true, apparence: { genre: 'femme' } });
    assert.strictEqual(presenceGet.statut, 200, JSON.stringify(presenceGet.d).slice(0,300));
    assert.ok(presenceGet.d.iso52);
    // GET refuse hors entree et en-tete invalide code.
    const chatGet = await getEntete('/api/chat',
      { pseudo: 'Test128', machineId: machine, message: 'salut' });
    assert.strictEqual(chatGet.statut, 404);
    const mauvais = await fetch(base + '/api/pseudo/profils', { headers: {
      'x-mimspark-transport': 'get-entete', 'x-mimspark-corps': '***' } });
    assert.strictEqual(mauvais.status, 400);
    assert.strictEqual((await mauvais.json()).code, 'E-ENTETE-CORPS');

    // Corps jamais termine : reponse codee 408, pas un pend infini.
    const reponsePartielle = await new Promise((resolve, reject) => {
      const debut = Date.now();
      const sock = net.connect(port, '127.0.0.1', () => {
        sock.write('POST /api/ping HTTP/1.1\r\nHost: x\r\n' +
          'Content-Type: application/json\r\nContent-Length: 100\r\n' +
          'Connection: close\r\n\r\n{}');
      });
      let recu = '';
      sock.on('data', d => { recu += d; });
      sock.on('end', () => resolve({ recu, duree: Date.now() - debut }));
      sock.on('error', reject);
      setTimeout(() => { sock.destroy();
        reject(new Error('corps partiel sans reponse: ' + recu)); }, 9000);
    });
    assert.ok(reponsePartielle.recu.includes('408'),
      reponsePartielle.recu.slice(0, 300));
    assert.ok(reponsePartielle.recu.includes('E-CORPS-DELAI'));
    assert.ok(reponsePartielle.duree < 8000, String(reponsePartielle.duree));

    // Logs debut/fin presents, sans pseudo/machine.
    await new Promise(r => setTimeout(r, 300));
    assert.ok(sortie.includes('[entree127] debut /api/ping'), sortie.slice(-2000));
    assert.ok(sortie.includes('[entree127] fin /api/pseudo/profils get-entete'));
    assert.ok(!sortie.includes('Test128'), 'pseudo dans les logs entree');
    assert.ok(!sortie.includes(machine), 'machine dans les logs entree');

    console.log('test-v128 : OK (discussion desktop, GET en-tete entree, ping/formulaire, concurrence, corps partiel 408, logs surs, sante)');
  } finally {
    serveur.kill();
  }
})().catch(e => { console.error(e); process.exit(1); });
