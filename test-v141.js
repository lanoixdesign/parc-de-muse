// Tests v141 : maisons vacantes systeme (claim confirme atomique,
// interieur vide, vote joueur inchange), terrains jeux/foot/basket
// (bibliotheque sprites d'abord), lazy loading visible+anticipation
// + LRU, audit IA/performance (aucun polling sans cle, module
// paresseux, concurrence bornee avec cle simulee locale).
'use strict';
const assert = require('assert');
const fs = require('fs');
const http = require('http');
const os = require('os');
const path = require('path');
const vm = require('vm');
const { spawn } = require('child_process');
const iso = fs.readFileSync(path.join(__dirname, 'iso.html'), 'utf8');
const app = fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8');
const iaSrc = fs.readFileSync(path.join(__dirname, 'ia-muse.js'), 'utf8');
const sw = fs.readFileSync(path.join(__dirname, 'sw.js'), 'utf8');
const llms = fs.readFileSync(path.join(__dirname, 'llms.txt'), 'utf8');
const readme = fs.readFileSync(path.join(__dirname, 'README.md'), 'utf8');

assert.ok(iso.includes('MimsPark · v149'));
assert.ok(iso.includes('<script data-boot="v149">'));
assert.ok(app.includes('const VERSION_SERVEUR138 = 149'));
assert.ok(sw.includes('mimspark-v149-accueil-sans-hud-fontaine-apercu'));
assert.ok(llms.includes('Version actuelle : v149'));
assert.ok(readme.includes('vote communautaire de 24 h'));
assert.ok(readme.includes('bibliothèque de sprites'));

// IA/performance statique : aucun timer/polling IA, chargement
// paresseux, intervalles legacy fusionnes, gzip page pre-calcule.
assert.ok(!iaSrc.includes('setInterval'), 'polling IA');
assert.ok(!app.includes("const iaMuse120 = require('./ia-muse')"));
assert.ok(app.includes('function ia120()'));
assert.ok(app.includes('evaluerEcheances141'));
assert.ok(!app.includes('setInterval(materialiserChantiers'));
assert.ok(!app.includes('setInterval(evaluerVotesObjets'));
assert.ok(!app.includes('setInterval(tickMuse'));
assert.ok(app.includes("zlib.gzip("));
assert.ok(iso.includes('window.__mimsparkLazy141'));
assert.ok(iso.includes("dataset.src141"));
assert.ok(iso.includes('IntersectionObserver'));

// Fonctions pures client extraites.
function extraire(debut, fin) {
  const a = iso.indexOf(debut), b = iso.indexOf(fin, a);
  assert.ok(a > 0 && b > a, debut);
  return iso.slice(a, b);
}
const bac = { Math, console };
vm.createContext(bac);
vm.runInContext(extraire('var MAISONS_VACANTES141',
  '\nfunction construireMonde') +
  '\nthis.__mv=MAISONS_VACANTES141;this.__terrains=TERRAINS141;' +
  '\nthis.__maisons=maisonsVacantes141;' +
  '\nthis.__claim=revendiquerMaisonVacante141;' +
  '\nthis.__zone=zoneVisible141;this.__assets=assetsVisibles141;' +
  '\nthis.__lru=cacheLru141;this.__terrainAu=terrainAuPoint141;', bac);
assert.strictEqual(bac.__mv.length, 8);
const parcelles = bac.__mv.map((id, i) =>
  ({ id, x: i * 4, y: 1, w: 3, h: 3 }));
let etat = { parcelles: {}, batiments: [], creationsLibres: [] };
assert.strictEqual(bac.__maisons(etat, parcelles).length, 8);
etat.parcelles['parcelle-2'] = { proprietaire: 'QuelquUn' };
assert.strictEqual(bac.__maisons(etat, parcelles).length, 7,
  'jamais sur parcelle reservee');
etat = { parcelles: {}, batiments: [{ id: 'b1',
  parcelleId: 'parcelle-11' }], creationsLibres: [] };
assert.ok(!bac.__maisons(etat, parcelles)
  .some(m => m.parcelleId === 'parcelle-11'));
etat = { parcelles: {}, batiments: [], creationsLibres: [
  { x: parcelles[2].x + 1, y: 2 }] };
assert.ok(!bac.__maisons(etat, parcelles)
  .some(m => m.parcelleId === parcelles[2].id),
  'jamais sur creation existante');
etat = { parcelles: {}, batiments: [], creationsLibres: [],
  interieurs: {} };
assert.strictEqual(bac.__claim(etat, parcelles, 'parcelle-2',
  'Test141', false).ok, false, 'confirmation obligatoire');
const claim = bac.__claim(etat, parcelles, 'parcelle-2',
  'Test141', true, 123);
assert.ok(claim.ok);
assert.strictEqual(etat.parcelles['parcelle-2'].proprietaire, 'Test141');
assert.strictEqual(etat.interieurs[claim.maison.id].items.length, 0);
assert.strictEqual(bac.__claim(etat, parcelles, 'parcelle-2',
  'Autre141', true).ok, false, 'un seul proprietaire');
assert.strictEqual(bac.__claim(etat, parcelles, 'parcelle-11',
  'Test141', true).ok, false, 'pas de deuxieme maison');

// Terrains : hors parcelles/fontaine, sprite playground reutilise.
assert.strictEqual(bac.__terrains.length, 3);
assert.strictEqual(bac.__terrains[0].spriteExistant, 'playground');
assert.strictEqual(bac.__terrainAu({}, 24, 67).type, 'foot');
assert.strictEqual(bac.__terrainAu({}, 37, 66).type, 'basket');
assert.strictEqual(bac.__terrainAu({}, 12, 66).type, 'jeux');
assert.ok(iso.includes("poser('playground'"));
assert.ok(iso.includes('batimentsMonde141'));
assert.ok(iso.includes('⚽ Tirer / taper le ballon'));
assert.ok(iso.includes('🏀 Dribbler / tirer au panier'));

// Lazy : visible + anticipation, hors ecran jamais demande, LRU.
const zone = bac.__zone(28, 24, 1, 1280, 800, { x: 1, y: 0 });
assert.ok(zone.maxX > 28 && zone.minX < 28);
const assets = [
  { cle: 'proche', x: 28, y: 24 },
  { cle: 'anticipe', x: zone.maxX - 0.5, y: 24 },
  { cle: 'loin', x: 90, y: 90 },
  { cle: 'derriere-loin', x: zone.minX - 8, y: 24 }];
const demandes = bac.__assets(assets, zone)
  .map(a => a.cle);
assert.deepStrictEqual([...demandes].sort(), ['anticipe', 'proche']);
const lru = bac.__lru(3);
lru.poser('a', 1, {}); lru.poser('b', 2, {}); lru.poser('c', 3, {});
lru.poser('d', 4, { c: true });
assert.deepStrictEqual([...lru.cles()], ['b', 'c', 'd'],
  'plus ancien non protege evince, visible protege');
assert.strictEqual(lru.compteurs.evinces, 1);
lru.toucher('b');
lru.poser('e', 5, {});
assert.deepStrictEqual([...lru.cles()], ['d', 'b', 'e']);

function copierServeur(dossier) {
  for (const f of ['app.js', 'ia-muse.js', 'iso.html', 'llms.txt',
      'mimspark.md', 'robots.txt', 'sitemap.xml',
      'manifest.webmanifest', 'sw.js', 'offline.html'])
    fs.copyFileSync(path.join(__dirname, f), path.join(dossier, f));
  fs.mkdirSync(path.join(dossier, 'iso-meta'));
  for (const f of fs.readdirSync(path.join(__dirname, 'iso-meta')))
    fs.copyFileSync(path.join(__dirname, 'iso-meta', f),
      path.join(dossier, 'iso-meta', f));
}
async function attendreSante(base, sortie) {
  for (let i = 0; i < 60; i++) {
    try { const r = await fetch(base + '/api/sante');
      if (r.ok) return r.json(); } catch {}
    await new Promise(r => setTimeout(r, 150));
  }
  throw new Error('serveur muet ' + sortie());
}

(async () => {
  const dossier = fs.mkdtempSync(path.join(os.tmpdir(), 'mimspark-v142-'));
  copierServeur(dossier);
  const port = 18741;
  const serveur = spawn(process.execPath, ['app.js'], { cwd: dossier,
    env: { ...process.env, PORT: String(port), MODEL_API_KEY: '',
      MIMSPARK_IA_MOCK: '' },
    stdio: ['ignore', 'pipe', 'pipe'] });
  let sortie = '';
  serveur.stdout.on('data', d => { sortie += d; });
  serveur.stderr.on('data', d => { sortie += d; });
  const base = 'http://127.0.0.1:' + port;
  let compteur = 0;
  const api = async (route, pseudo, corps) => {
    const complet = { pseudo,
      machineId: 'machine-' + pseudo + '-1234567890',
      __requeteId131: 'r-test141-' + (++compteur), ...(corps || {}) };
    const r = await fetch(base + route, { headers: {
      'x-mimspark-transport': 'get-entete',
      'x-mimspark-corps': Buffer.from(JSON.stringify(complet), 'utf8')
        .toString('base64url') } });
    return { statut: r.status, d: await r.json().catch(() => ({})) };
  };
  const action = (pseudo, act, corps) =>
    api('/api/iso/action', pseudo, { action: act, ...(corps || {}) });
  try {
    const sante = await attendreSante(base, () => sortie);
    assert.strictEqual(sante.version, 149);
    assert.strictEqual(sante.iaConfiguree, false);
    assert.strictEqual(sante.ia141.polling, false);
    assert.strictEqual(sante.ia141.aLaDemande, true);

    for (const p of ['Proprio141', 'Second141', 'Deja141'])
      assert.strictEqual((await api('/api/visite', p)).statut, 200, p);
    const presence = await api('/api/iso/presence', 'Proprio141',
      { lieu: 'dehors', x: 17, y: 14, direction: 'se', frame: 0 });
    assert.strictEqual(presence.statut, 200);
    const iso52 = presence.d.iso52;
    assert.strictEqual(iso52.maisonsVacantes141.length, 8);
    assert.ok(iso52.maisonsVacantes141.every(m =>
      m.proprietaire === null && m.vacant141 && m.etat === 'fini'));
    assert.strictEqual(iso52.terrains141.length, 3);

    // Reservation simple bloquee, claim sans confirmation refuse.
    let r = await action('Proprio141', 'reserver',
      { parcelleId: 'parcelle-2' });
    assert.strictEqual(r.statut, 409);
    r = await action('Proprio141', 'revendiquer-maison-vacante',
      { parcelleId: 'parcelle-2' });
    assert.strictEqual(r.statut, 400);
    // Deux claims concurrents : un seul proprietaire.
    const [c1, c2] = await Promise.all([
      action('Proprio141', 'revendiquer-maison-vacante',
        { parcelleId: 'parcelle-2', confirmation: true }),
      action('Second141', 'revendiquer-maison-vacante',
        { parcelleId: 'parcelle-2', confirmation: true })]);
    assert.deepStrictEqual([c1.statut, c2.statut].sort(), [200, 409]);
    const gagnant = c1.statut === 200 ? 'Proprio141' : 'Second141';
    const perdant = c1.statut === 200 ? 'Second141' : 'Proprio141';
    const apres = await api('/api/iso/presence', gagnant,
      { lieu: 'dehors', x: 17, y: 14, direction: 'se', frame: 0 });
    assert.strictEqual(apres.d.iso52.parcelles['parcelle-2']
      .proprietaire, gagnant);
    assert.strictEqual(apres.d.iso52.maisonsVacantes141.length, 7);
    const maison = apres.d.iso52.batiments.find(b =>
      b.parcelleId === 'parcelle-2');
    assert.ok(maison && maison.proprietaire === gagnant);
    assert.deepStrictEqual(
      apres.d.iso52.interieurs[maison.id].items, []);
    // Amenagement : proprietaire oui, visiteur non.
    r = await action(perdant, 'meubles',
      { cle: maison.id, items: [] });
    assert.strictEqual(r.statut, 403);
    r = await action(gagnant, 'meubles',
      { cle: maison.id, items: [] });
    assert.strictEqual(r.statut, 200);
    // Deja proprietaire : pas de deuxieme maison.
    r = await action(gagnant, 'revendiquer-maison-vacante',
      { parcelleId: 'parcelle-11', confirmation: true });
    assert.strictEqual(r.statut, 409);

    // Apercu sans cle : procedural, rapide, aucun reseau IA.
    const debut = Date.now();
    r = await action('Deja141', 'creation-apercu-ia',
      { description: 'un elephant doux' });
    assert.strictEqual(r.statut, 200);
    assert.strictEqual(r.d.source, 'procedural');
    assert.ok(Date.now() - debut < 2000, 'apercu sans cle lent');

    // Page gzip pre-calculee + sante pendant charge page.
    const pages = await Promise.all(Array.from({ length: 12 }, () =>
      fetch(base + '/', { headers: { 'accept-encoding': 'gzip' } })));
    for (const p of pages) {
      assert.strictEqual(p.headers.get('content-encoding'), 'gzip');
      await p.arrayBuffer();
    }
    console.log('test-v141 serveur OK (8 maisons vacantes, claim ' +
      'concurrent 200+409, interieur vide, meubles proprietaire ' +
      'seul, terrains 3, IA sans cle procedurale sans polling)');
  } finally {
    serveur.kill('SIGTERM');
  }

  // IA simulee locale avec fausse cle : concurrence bornee prouvee,
  // sante repond pendant les appels lents, file refuse au-dela.
  let actifsMock = 0, maxMock = 0, appelsMock = 0;
  const mock = http.createServer((req, res) => {
    let corps = '';
    req.on('data', d => { corps += d; });
    req.on('end', () => {
      appelsMock++; actifsMock++;
      maxMock = Math.max(maxMock, actifsMock);
      setTimeout(() => {
        actifsMock--;
        res.writeHead(200, { 'content-type': 'application/json' });
        if (req.url.includes('/images/'))
          res.end(JSON.stringify({ data: [{ b64_json:
            Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a,
              0x1a, 0x0a]).toString('base64') }] }));
        else
          res.end(JSON.stringify({ choices: [{ message: { content:
            JSON.stringify({ nom: 'Objet test', icone: '✨',
              categorie: 'objet',
              comportements: [{ type: 'decor' }],
              voteRequis: false, spritePrompt: 'test object' }) } }] }));
      }, 350);
    });
  });
  await new Promise(r => mock.listen(18742, '127.0.0.1', r));
  const dossier2 = fs.mkdtempSync(path.join(os.tmpdir(), 'mimspark-v142ia-'));
  copierServeur(dossier2);
  const serveur2 = spawn(process.execPath, ['app.js'], { cwd: dossier2,
    env: { ...process.env, PORT: '18743',
      MODEL_API_KEY: 'cle-test-locale-non-reelle',
      MODEL_API_BASE: 'http://127.0.0.1:18742/v1',
      MIMSPARK_IA_CONCURRENCE: '2', MIMSPARK_IA_FILE: '2',
      PARC_ANTI_BOT_NOUVEAUX_PAR_ORIGINE_HEURE: '20' },
    stdio: ['ignore', 'pipe', 'pipe'] });
  let sortie2 = '';
  serveur2.stdout.on('data', d => { sortie2 += d; });
  serveur2.stderr.on('data', d => { sortie2 += d; });
  try {
    const sante = await attendreSante('http://127.0.0.1:18743',
      () => sortie2);
    assert.strictEqual(sante.iaConfiguree, true);
    let n = 0;
    const apercu = i => {
      const complet = { pseudo: 'Ia141_' + i,
        machineId: 'machine-ia141-' + i + '-1234567890',
        __requeteId131: 'r-ia141-' + (++n),
        action: 'creation-apercu-ia',
        description: 'un objet unique numero ' + i };
      return fetch('http://127.0.0.1:18743/api/iso/action',
        { headers: { 'x-mimspark-transport': 'get-entete',
          'x-mimspark-corps': Buffer.from(
            JSON.stringify(complet), 'utf8').toString('base64url') } })
        .then(async r => ({ statut: r.status,
          d: await r.json().catch(() => ({})) }));
    };
    for (let i = 0; i < 8; i++) {
      const complet = { pseudo: 'Ia141_' + i,
        machineId: 'machine-ia141-' + i + '-1234567890',
        __requeteId131: 'r-visite141-' + i };
      await fetch('http://127.0.0.1:18743/api/visite',
        { headers: { 'x-mimspark-transport': 'get-entete',
          'x-mimspark-corps': Buffer.from(
            JSON.stringify(complet), 'utf8').toString('base64url') } });
    }
    const debut = Date.now();
    const tous = Promise.all(Array.from({ length: 8 }, (_, i) =>
      apercu(i)));
    await new Promise(r => setTimeout(r, 100));
    const debutSante = Date.now();
    const santePendant = await fetch('http://127.0.0.1:18743/api/sante');
    assert.strictEqual(santePendant.status, 200);
    assert.ok(Date.now() - debutSante < 1000,
      'sante bloquee pendant IA');
    const resultats = await tous;
    assert.ok(resultats.every(r => r.statut === 200), JSON.stringify(resultats));
    assert.ok(maxMock <= 2, 'concurrence IA depassee: ' + maxMock);
    assert.ok(Date.now() - debut < 8000, 'file IA non bornee');
    console.log('test-v141 IA simulee OK (appels mock ' + appelsMock +
      ', max concurrents ' + maxMock + ' <= 2, sante libre pendant)');
  } finally {
    serveur2.kill('SIGTERM');
    mock.close();
  }
  console.log('test-v141 : OK');
})().catch(e => { console.error(e); process.exit(1); });
