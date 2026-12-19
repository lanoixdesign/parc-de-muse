// Tests v129 entree rapide — GET en-tete d'abord, un seul retry POST,
// budget borne, codes precis par transport. Serveur isole /tmp.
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

assert.ok(iso.includes('MimsPark · v148'));
assert.ok(iso.includes('<script data-boot="v148">'));
assert.ok(iso.includes('window.__mimsparkVersion = 148'));
assert.ok(app.includes('const VERSION_SERVEUR138 = 148'));
assert.ok(sw.includes('mimspark-v148'));
assert.ok(llms.includes('Version actuelle : v148'));
// Sequence : GET d'abord, un seul retry, budget borne, progression.
assert.ok(iso.includes("['get-entete', 'post-json']"));
assert.ok(!iso.includes('maxTentatives125'));
assert.ok(!iso.includes('corpsFormulaire127'));
assert.ok(iso.includes('delaiTotal129: 7000'));
assert.ok(iso.includes('battementEnCours129'));
assert.ok(iso.includes('essai 1/'));
assert.ok(iso.includes('E-DELAI-'));
assert.ok(iso.includes('E-RESEAU-'));
// En-tete reel presence : quelques centaines d'octets, loin de 8 Ko.
const corpsPresence = { pseudo: 'Test129', machineId: 'x'.repeat(36),
  lieu: 'dehors', restaurer: true, x: 17.5, y: 14.6, direction: 'se',
  frame: 0, enMarche: false,
  apparence: { genre: 'femme', peau: 2, cheveux: 3, haut: 4, bas: 5 } };
const encodePresence = Buffer.from(JSON.stringify(corpsPresence), 'utf8')
  .toString('base64url');
assert.ok(encodePresence.length < 1000, String(encodePresence.length));

// Extraction reelle de parcIsoApi avec fetch simule.
const debutFn = iso.indexOf('window.parcIsoApi = function');
const finFn = iso.indexOf('function statutSync(texte)');
assert.ok(debutFn > 0 && finFn > debutFn);
const codeFn = iso.slice(debutFn, finFn)
  .replace('window.parcIsoApi =', 'parcIsoApiSimulee =');
function fabriquerApi(comportement, statuts) {
  const appels = [];
  const sandbox = {
    parcIsoApiSimulee: null,
    pseudoSync: 'Test129', machineIdSync: 'machine-test-129-1234567890',
    connecteSync: false,
    document: { getElementById: () => ({
      set textContent(v) { statuts.push(v); } }) },
    fetch: (chemin, options) => {
      appels.push({ chemin, method: options.method,
        headers: options.headers });
      return comportement(options, appels.length);
    },
    TextEncoder, AbortController, btoa, setTimeout, clearTimeout,
    Promise, Date, Math, Number, Object, JSON, Error, String,
  };
  const vm = require('vm');
  vm.createContext(sandbox);
  vm.runInContext(codeFn, sandbox);
  return { api: sandbox.parcIsoApiSimulee, appels };
}
const reponseOk = () => Promise.resolve({ ok: true, status: 200,
  text: () => Promise.resolve('{"ok":true}') });

(async () => {
  // 1) GET repond : aucun POST, progression essai 1/3.
  {
    const statuts = [];
    const { api, appels } = fabriquerApi(reponseOk, statuts);
    const d = await api('/api/pseudo/profils', {});
    assert.strictEqual(d.ok, true);
    assert.strictEqual(appels.length, 1);
    assert.strictEqual(appels[0].method, 'GET');
    assert.strictEqual(appels[0].headers['x-mimspark-transport'],
      'get-entete');
    assert.ok(!appels[0].chemin.includes('x-mimspark'));
    assert.ok(statuts.some(t => t.includes('essai 1/3')), statuts.join('|'));
  }
  // 2) GET pend, POST repond : un seul retry, dans le budget.
  {
    const statuts = [];
    const { api, appels } = fabriquerApi((options) =>
      options.method === 'GET'
        ? new Promise((_, rejeter) => options.signal
            .addEventListener('abort', () => {
              const e = new Error('abort'); e.name = 'AbortError';
              rejeter(e); }))
        : reponseOk(), statuts);
    const t0 = Date.now();
    const d = await api('/api/visite', {}, { delaiTotal129: 2000 });
    assert.strictEqual(d.ok, true);
    assert.deepStrictEqual(appels.map(a => a.method), ['GET', 'POST']);
    assert.ok(Date.now() - t0 < 2000, String(Date.now() - t0));
    assert.ok(statuts.some(t => t.includes('nouvel essai')), statuts.join('|'));
  }
  // 3) Les deux pendent : echec borne au budget, code precis double.
  {
    const statuts = [];
    const { api, appels } = fabriquerApi((options) =>
      new Promise((_, rejeter) => options.signal
        .addEventListener('abort', () => {
          const e = new Error('abort'); e.name = 'AbortError';
          rejeter(e); })), statuts);
    const t0 = Date.now();
    let erreur = null;
    try { await api('/api/pseudo/profils', {}, { delaiTotal129: 2000 }); }
    catch (e) { erreur = e; }
    assert.ok(erreur);
    assert.strictEqual(erreur.code, 'E-DELAI-GET+E-DELAI-POST');
    assert.deepStrictEqual(appels.map(a => a.method), ['GET', 'POST']);
    assert.ok(Date.now() - t0 < 2600, String(Date.now() - t0));
  }
  // 4) Erreurs reseau immediates : codes E-RESEAU par transport.
  {
    const { api } = fabriquerApi(() =>
      Promise.reject(new TypeError('Failed to fetch')), []);
    let erreur = null;
    try { await api('/api/pseudo/profils', {}); } catch (e) { erreur = e; }
    assert.strictEqual(erreur.code, 'E-RESEAU-GET+E-RESEAU-POST+E-RESEAU-GET');
  }
  // 5) Refus serveur non transitoire : aucun retry, code conserve.
  {
    const { api, appels } = fabriquerApi(() => Promise.resolve({
      ok: false, status: 400,
      text: () => Promise.resolve(
        '{"erreur":"machine manquante","code":"E-PROFILS-MACHINE"}') }), []);
    let erreur = null;
    try { await api('/api/pseudo/profils', {}); } catch (e) { erreur = e; }
    assert.strictEqual(erreur.code, 'E-PROFILS-MACHINE');
    assert.strictEqual(appels.length, 1);
  }

  // Serveur isole : GET en-tete profils/visite/presence + sante v129.
  const dossier = fs.mkdtempSync(path.join(os.tmpdir(), 'mimspark-v131-'));
  for (const f of ['app.js', 'ia-muse.js', 'iso.html', 'llms.txt',
      'mimspark.md', 'robots.txt', 'sitemap.xml',
      'manifest.webmanifest', 'sw.js', 'offline.html'])
    fs.copyFileSync(path.join(__dirname, f), path.join(dossier, f));
  fs.mkdirSync(path.join(dossier, 'iso-meta'));
  for (const f of fs.readdirSync(path.join(__dirname, 'iso-meta')))
    fs.copyFileSync(path.join(__dirname, 'iso-meta', f),
      path.join(dossier, 'iso-meta', f));
  const port = 18729;
  const serveur = spawn(process.execPath, ['app.js'], { cwd: dossier,
    env: { ...process.env, PORT: String(port) },
    stdio: ['ignore', 'pipe', 'pipe'] });
  let sortie = '';
  serveur.stdout.on('data', d => { sortie += d; });
  serveur.stderr.on('data', d => { sortie += d; });
  const base = 'http://127.0.0.1:' + port;
  const getEntete = async (route, corps) => {
    const r = await fetch(base + route, { headers: {
      'x-mimspark-transport': 'get-entete',
      'x-mimspark-corps': Buffer.from(JSON.stringify(corps), 'utf8')
        .toString('base64url') } });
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
    assert.strictEqual(sante.version, 148);
    const machine = 'machine-test-129-1234567890';
    const profils = await getEntete('/api/pseudo/profils',
      { pseudo: '', machineId: machine });
    assert.strictEqual(profils.statut, 200, JSON.stringify(profils));
    const visite = await getEntete('/api/visite',
      { pseudo: 'Test129', machineId: machine });
    assert.strictEqual(visite.statut, 200,
      JSON.stringify(visite.d).slice(0, 300));
    const presence = await getEntete('/api/iso/presence', {
      pseudo: 'Test129', machineId: machine, lieu: 'dehors',
      x: 17.5, y: 14.6, direction: 'se', frame: 0, enMarche: false,
      restaurer: true, apparence: { genre: 'femme' } });
    assert.strictEqual(presence.statut, 200,
      JSON.stringify(presence.d).slice(0, 300));
    assert.ok(presence.d.iso52);
    const mauvais = await fetch(base + '/api/pseudo/profils', { headers: {
      'x-mimspark-transport': 'get-entete', 'x-mimspark-corps': '***' } });
    assert.strictEqual(mauvais.status, 400);
    assert.strictEqual((await mauvais.json()).code, 'E-ENTETE-CORPS');
    // v131 : le GET en-tete est generalise (chat inclus) ; seules
    // les routes exclues (voix/photo/secrets) refusent ce transport.
    const chat131 = await getEntete('/api/chat',
      { pseudo: 'Test129', machineId: machine, message: 'salut' });
    assert.strictEqual(chat131.statut, 201, JSON.stringify(chat131));
    const voix131 = await getEntete('/api/iso/voix',
      { pseudo: 'Test129', machineId: machine, type: 'offre' });
    assert.strictEqual(voix131.statut, 405);
    assert.strictEqual(voix131.d.code, 'E-TRANSPORT-GET-INTERDIT');
    await new Promise(r => setTimeout(r, 300));
    assert.ok(!sortie.includes('Test129'), 'pseudo dans les logs');
    assert.ok(!sortie.includes(machine), 'machine dans les logs');
    console.log('test-v129 : OK (GET d abord, un retry POST, budget borne, codes par transport, serveur GET entree, sante 129)');
  } finally {
    serveur.kill();
  }
})().catch(e => { console.error(e); process.exit(1); });
