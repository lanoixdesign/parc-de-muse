// Tests v131 maison placable + GET en-tete generalise +
// Construction mobile extensible. Serveur isole /tmp, aucun
// journal/donnee/secret/asset du depot touche.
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

assert.ok(iso.includes('MimsPark · v149'));
assert.ok(iso.includes('<script data-boot="v149">'));
assert.ok(iso.includes('window.__mimsparkVersion = 149'));
assert.ok(app.includes('const VERSION_SERVEUR138 = 149'));
assert.ok(sw.includes('mimspark-v149-accueil-sans-hud-fontaine-apercu'));
assert.ok(llms.includes('Version actuelle : v149'));
// Transport generalise + exclusions + seuil + anti-doublon.
assert.ok(app.includes('ROUTES_GET_ENTETE_INTERDITES131'));
assert.ok(app.includes('LIMITE_ENTETE_ENCODE131 = 6000'));
assert.ok(app.includes('LIMITE_ENTETE_DECODE131 = 4500'));
assert.ok(app.includes('E-TRANSPORT-GET-INTERDIT'));
assert.ok(app.includes('__requeteId131'));
assert.ok(iso.includes('getEntete131'));
assert.ok(iso.includes('corpsEntete129.length > 6000'));
for (const route of ['/api/photo/ajouter', '/api/iso/voix',
    '/api/pseudo/recuperer', '/api/pseudo/reinitialiser']) {
  assert.ok(app.includes(route), route);
  assert.ok(iso.includes(route), route);
}
// Parcours maison visible et confirme serveur.
assert.ok(iso.includes('🏠 Bâtir ma maison'));
assert.ok(iso.includes('🌱 Choisir une parcelle libre'));
assert.ok(iso.includes('✓ Placer ma maison · lancer le chantier'));
assert.ok(iso.includes('⏳ Réservation…'));
assert.ok(iso.includes('⏳ Lancement du chantier…'));
assert.ok(iso.includes('Parcelle réservée !'));
assert.ok(iso.includes('Chantier lancé sur ta parcelle !'));
assert.ok(iso.includes('construction-etapes131'));
// Mobile : hauteur par variable, 46 -> 92, catalogue flexible.
assert.ok(iso.includes('--hauteur-construction131:46dvh'));
assert.ok(iso.includes('min(92dvh'));
assert.ok(iso.includes("setProperty('--hauteur-construction131'"));
assert.ok(iso.includes('Clic = Agrandir a 92 %')); // v134 unifie
assert.ok(iso.includes('pointercancel'));

// Extraction reelle de parcIsoApi : action GET d'abord, voix POST,
// gros corps POST.
const debutFn = iso.indexOf('window.parcIsoApi = function');
const finFn = iso.indexOf('function statutSync(texte)');
assert.ok(debutFn > 0 && finFn > debutFn);
const codeFn = iso.slice(debutFn, finFn)
  .replace('window.parcIsoApi =', 'parcIsoApiSimulee =');
function fabriquerApi() {
  const appels = [];
  const sandbox = {
    parcIsoApiSimulee: null,
    pseudoSync: 'Test131', machineIdSync: 'machine-test-131-1234567890',
    connecteSync: true,
    document: { getElementById: () => ({ textContent: '' }) },
    fetch: (chemin, options) => {
      appels.push({ chemin, method: options.method,
        headers: options.headers, body: options.body || '' });
      return Promise.resolve({ ok: true, status: 200,
        text: () => Promise.resolve('{"ok":true}') });
    },
    TextEncoder, AbortController, btoa, setTimeout, clearTimeout,
    Promise, Date, Math, Number, Object, JSON, Error, String,
  };
  const vm = require('vm');
  vm.createContext(sandbox);
  vm.runInContext(codeFn, sandbox);
  return { api: sandbox.parcIsoApiSimulee, appels };
}

(async () => {
  {
    const { api, appels } = fabriquerApi();
    await api('/api/iso/action', { action: 'construire',
      parcelleId: 'parcelle-1', description: 'une petite maison' });
    assert.strictEqual(appels.length, 1);
    assert.strictEqual(appels[0].method, 'GET');
    assert.strictEqual(appels[0].headers['x-mimspark-transport'],
      'get-entete');
    const corps = JSON.parse(Buffer.from(
      appels[0].headers['x-mimspark-corps'], 'base64url')
      .toString('utf8'));
    assert.strictEqual(corps.action, 'construire');
    assert.ok(/^[A-Za-z0-9_-]{8,64}$/.test(corps.__requeteId131));
    assert.ok(!appels[0].chemin.includes('x-mimspark'));
  }
  {
    const { api, appels } = fabriquerApi();
    await api('/api/iso/voix', { type: 'offre', donnees: {} });
    assert.strictEqual(appels[0].method, 'POST');
    await api('/api/iso/action', { action: 'meubles',
      items: Array.from({ length: 80 }, (_, i) =>
        ({ nom: 'meuble-' + i, x: i, y: i, texte: 'x'.repeat(60) })) });
    assert.strictEqual(appels[1].method, 'POST',
      'gros corps = POST direct');
  }

  // Serveur isole : maison complete parcelle libre -> chantier sans vote v145.
  const dossier = fs.mkdtempSync(path.join(os.tmpdir(), 'mimspark-v131-'));
  for (const f of ['app.js', 'ia-muse.js', 'iso.html', 'llms.txt',
      'mimspark.md', 'robots.txt', 'sitemap.xml',
      'manifest.webmanifest', 'sw.js', 'offline.html'])
    fs.copyFileSync(path.join(__dirname, f), path.join(dossier, f));
  fs.mkdirSync(path.join(dossier, 'iso-meta'));
  for (const f of fs.readdirSync(path.join(__dirname, 'iso-meta')))
    fs.copyFileSync(path.join(__dirname, 'iso-meta', f),
      path.join(dossier, 'iso-meta', f));
  const port = 18731;
  const serveur = spawn(process.execPath, ['app.js'], { cwd: dossier,
    env: { ...process.env, PORT: String(port) },
    stdio: ['ignore', 'pipe', 'pipe'] });
  let sortie = '';
  serveur.stdout.on('data', d => { sortie += d; });
  serveur.stderr.on('data', d => { sortie += d; });
  const base = 'http://127.0.0.1:' + port;
  const pseudo = 'Test131';
  const machine = 'machine-test-131-1234567890';
  let compteur = 0;
  const getEntete = async (route, corps, idForce) => {
    const corpsComplet = { pseudo, machineId: machine,
      __requeteId131: idForce || ('r-test131-' + (++compteur)),
      ...corps };
    const r = await fetch(base + route, { headers: {
      'x-mimspark-transport': 'get-entete',
      'x-mimspark-corps': Buffer.from(JSON.stringify(corpsComplet),
        'utf8').toString('base64url') } });
    return { statut: r.status, d: await r.json().catch(() => ({})),
      corpsComplet };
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

    const visite = await getEntete('/api/visite', {});
    assert.strictEqual(visite.statut, 200,
      JSON.stringify(visite.d).slice(0, 300));

    // 1) Reserver une parcelle libre par GET en-tete.
    const reserve = await getEntete('/api/iso/action',
      { action: 'reserver', parcelleId: 'parcelle-1' });
    assert.strictEqual(reserve.statut, 200,
      JSON.stringify(reserve.d).slice(0, 400));
    assert.strictEqual(
      reserve.d.iso52.parcelles['parcelle-1'].proprietaire, pseudo);

    // 2) Placer la maison : chantier 3 h sans vote v145.
    const construire = await getEntete('/api/iso/action',
      { action: 'construire', parcelleId: 'parcelle-1',
        description: 'une petite maison avec un jardin fleuri',
        taille: 100 }, 'r-maison131-abcdef');
    assert.strictEqual(construire.statut, 200,
      JSON.stringify(construire.d).slice(0, 400));
    const batiments = construire.d.iso52.batiments.filter(
      b => b.parcelleId === 'parcelle-1');
    assert.strictEqual(batiments.length, 1);
    assert.strictEqual(batiments[0].etat, 'chantier');
    assert.strictEqual(batiments[0].type, 'maison');
    assert.strictEqual(batiments[0].vote, null);
    assert.ok(Math.abs((batiments[0].fin - batiments[0].debut) -
      3 * 3600 * 1000) < 5000);

    // 3) Retry POST meme id : meme reponse, pas de 2e maison.
    const retry = await fetch(base + '/api/iso/action', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify(construire.corpsComplet) });
    assert.strictEqual(retry.status, 200);
    const retryD = await retry.json();
    assert.strictEqual(retryD.iso52.batiments.filter(
      b => b.parcelleId === 'parcelle-1').length, 1);

    // 4) Discussion GET, voix exclue, en-tete invalide/trop long.
    const chat = await getEntete('/api/chat',
      { message: 'bonjour le parc' });
    assert.strictEqual(chat.statut, 201, JSON.stringify(chat.d));
    const voix = await getEntete('/api/iso/voix',
      { type: 'offre', donnees: {} });
    assert.strictEqual(voix.statut, 405);
    assert.strictEqual(voix.d.code, 'E-TRANSPORT-GET-INTERDIT');
    const mauvais = await fetch(base + '/api/iso/action', { headers: {
      'x-mimspark-transport': 'get-entete', 'x-mimspark-corps': '***' } });
    assert.strictEqual(mauvais.status, 400);
    assert.strictEqual((await mauvais.json()).code, 'E-ENTETE-CORPS');
    const tropLong = await fetch(base + '/api/iso/action', { headers: {
      'x-mimspark-transport': 'get-entete',
      'x-mimspark-corps': 'A'.repeat(6001) } });
    assert.strictEqual(tropLong.status, 400);
    assert.strictEqual((await tropLong.json()).code, 'E-ENTETE-CORPS');

    await new Promise(r => setTimeout(r, 300));
    assert.ok(!sortie.includes(pseudo), 'pseudo dans les logs');
    assert.ok(!sortie.includes(machine), 'machine dans les logs');
    console.log('test-v131 : OK (maison parcelle libre -> chantier 3 h sans vote par GET, anti-doublon POST, discussion GET, voix exclue, mobile 46-92)');
  } finally {
    serveur.kill();
  }
})().catch(e => { console.error(e); process.exit(1); });
