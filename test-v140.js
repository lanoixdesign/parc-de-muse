// Tests v140 epingle avatar privee : batiment/appartement/poste/
// lieu ferme ou vehicule, joueur voit interieur/niveau, dehors
// amis/groupe mutuel seulement voient l'epingle monde/carte sans
// nom, inconnu seulement vehicule/batiment sans identite ni
// position interieure. Filtrage presence cote serveur, serveur
// isole /tmp, aucun journal de production touche.
'use strict';
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');
const zlib = require('zlib');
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

// Client : epingle degrade orange/rose/violet, tete sprite existant,
// pointe basse, aucun nom dessine, monde + carte.
assert.ok(iso.includes('function dessinerEpingle140'));
const debutPin = iso.indexOf('function dessinerEpingle140');
const finPin = iso.indexOf('/* Dessine un joueur', debutPin);
const pin = iso.slice(debutPin, finPin);
for (const couleur of ['#f59e0b', '#f43f5e', '#d946ef', '#7c3aed'])
  assert.ok(pin.includes(couleur), couleur);
assert.ok(pin.includes('vue.spriteJoueur'));
assert.ok(pin.includes('nomFrameJoueur(apparence140'));
assert.ok(!pin.includes('fillText'), 'nom sur epingle');
assert.ok(iso.includes('epingles140: mode === \'dehors\' ? epingles140Vue : []'));
assert.ok(iso.includes('positionsCreations140'));
assert.ok(iso.includes("creationId: vehiculeCreation120.creationId"));
assert.ok(iso.includes('membresPseudos140'));
assert.ok(iso.includes('groupe140:'));
// Serveur : filtrage par observateur, groupe mutuel, anonyme vehicule.
assert.ok(app.includes('function presenceIsoPour140(pseudo)'));
assert.ok(app.includes('function estAmiOuGroupe140'));
assert.ok(app.includes('a.groupe140.includes(cible)'));
assert.ok(app.includes('b.groupe140.includes(observateur)'));
assert.ok(app.includes("lieu: 'vehicule-anonyme140'"));
assert.ok(app.includes('presenceIso: presenceIsoPour140(pseudo)'));
assert.ok(!app.includes('presenceIso: presenceIsoFraiche()'),
  'presence complete encore envoyee a tous');

// Demarrage allege v140 : gzip serveur, meta interieur differee,
// images essentielles file bornee, SW shell minimal, logo 10 s garde.
assert.ok(app.includes("require('zlib')"));
assert.ok(app.includes('function fichierCache140'));
assert.ok(app.includes("'content-encoding': 'gzip'"));
assert.ok(iso.includes('window.__mimsparkLogoDuree = 10000'));
assert.ok(iso.includes('function chargerMetaInterieur140'));
assert.ok(iso.includes("fetchMetaIso('/iso-meta/meta.json')"));
assert.ok(!iso.includes("fetchMetaIso('/iso-meta/meta-interieur.json').then(metaChargee111)"));
assert.ok(iso.includes('imagesActives140 < 6'));
assert.ok(iso.includes('__mimsparkEntreePrete140'));
assert.ok(iso.includes('Connexion prioritaire, images en arrière-plan'));
assert.ok(iso.includes('requestIdleCallback(enregistrerSw140'));
const swTexte = fs.readFileSync(path.join(__dirname, 'sw.js'), 'utf8');
assert.ok(swTexte.includes("'/iso-meta/meta.json']"));
assert.ok(!swTexte.includes('meta-interieur.json\'];'),
  'meta interieur encore dans le shell SW');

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
  // Journal isole de test : appartement + voiture + amities Ami140.
  fs.mkdirSync(path.join(dossier, 'data'));
  const passe = new Date(Date.now() - 86400000).toISOString();
  const ev = (player, action, donnees) => JSON.stringify(
    { type: 'iso52', player, action, donnees, at: passe });
  const lignes = [
    ev('Dedans140', 'reserver', { parcelleId: 'parcelle-1' }),
    ev('Dedans140', 'construire', { batiment: {
      id: 'batiment-1', parcelleId: 'parcelle-1',
      proprietaire: 'Dedans140', type: 'appartement',
      sprite: 'apartment', x: 1, y: 1, empreinte: 'test140',
      etat: 'pret', debut: Date.now() - 86400000,
      fin: Date.now() - 3600000, vote: null } }),
    ev('Conducteur140', 'creation-libre', { creation: {
      id: 'creation-libre-1', description: 'une voiture rouge',
      categorie: 'objet', icone: '🚗', x: 18, y: 11,
      fin: Date.now() - 3600000,
      spec: { categorie: 'objet', voteRequis: false,
        comportements: [{ type: 'vehicule', terrain: 'terre',
          vitesse: 7.5, places: 4 }] } } }),
  ];
  for (const cible of ['Dedans140', 'Conducteur140']) {
    lignes.push(ev('Ami140', 'parler', { cible }));
    lignes.push(ev('Ami140', 'relation-proposer',
      { cible, type: 'amitie' }));
    lignes.push(ev(cible, 'relation-repondre',
      { cible: 'Ami140', type: 'amitie', accepter: true }));
  }
  fs.writeFileSync(path.join(dossier, 'data', 'journal.jsonl'),
    lignes.join('\n') + '\n');

  const port = 18740;
  const serveur = spawn(process.execPath, ['app.js'], { cwd: dossier,
    env: { ...process.env, PORT: String(port),
      PARC_ANTI_BOT_NOUVEAUX_PAR_ORIGINE_HEURE: '20' },
    stdio: ['ignore', 'pipe', 'pipe'] });
  let sortie = '';
  serveur.stdout.on('data', d => { sortie += d; });
  serveur.stderr.on('data', d => { sortie += d; });
  const base = 'http://127.0.0.1:' + port;
  let compteur = 0;
  const api = async (route, pseudo, corps) => {
    const complet = { pseudo,
      machineId: 'machine-' + pseudo + '-1234567890',
      __requeteId131: 'r-test140-' + (++compteur), ...corps };
    const r = await fetch(base + route, { headers: {
      'x-mimspark-transport': 'get-entete',
      'x-mimspark-corps': Buffer.from(JSON.stringify(complet), 'utf8')
        .toString('base64url') } });
    return { statut: r.status, d: await r.json().catch(() => ({})) };
  };
  const presence = (pseudo, x, y, lieu, extra) =>
    api('/api/iso/presence', pseudo, { lieu: lieu || 'dehors', x, y,
      direction: 'se', frame: 0, enMarche: false, voix: false,
      ...(extra || {}) });
  const parPseudo = (d, pseudo) =>
    (d.presenceIso || []).find(j => j.pseudo === pseudo);
  try {
    let sante = null;
    for (let i = 0; i < 50 && !sante; i++) {
      try { const r = await fetch(base + '/api/sante');
        if (r.ok) sante = await r.json(); } catch {}
      if (!sante) await new Promise(r => setTimeout(r, 200));
    }
    assert.ok(sante, 'serveur muet: ' + sortie);
    assert.strictEqual(sante.version, 149);
    const page = await (await fetch(base + '/')).text();
    assert.ok(page.includes('dessinerEpingle140'));
    // Mesure critique avant/apres : page gzip + meta gzip + 304.
    const repGzip = await fetch(base + '/',
      { headers: { 'accept-encoding': 'gzip' } });
    assert.strictEqual(repGzip.headers.get('content-encoding'), 'gzip');
    assert.ok((repGzip.headers.get('cache-control') || '')
      .includes('no-store'), 'HTML doit rester no-store anti-stale');
    const pageBrute = Buffer.from(await repGzip.arrayBuffer());
    const tailleGzip = Number(repGzip.headers.get('content-length'));
    assert.ok(tailleGzip > 0 && tailleGzip < pageBrute.length * 0.35,
      'gzip page insuffisant: ' + tailleGzip + '/' + pageBrute.length);
    assert.ok(zlib.gzipSync(pageBrute).length < pageBrute.length * 0.35);
    console.log('mesure140 page ' + pageBrute.length + ' -> gzip ' +
      tailleGzip + ' octets');
    const meta1 = await fetch(base + '/iso-meta/meta.json',
      { headers: { 'accept-encoding': 'gzip' } });
    assert.strictEqual(meta1.headers.get('content-encoding'), 'gzip');
    const etag = meta1.headers.get('etag');
    assert.ok(etag, 'meta sans ETag');
    await meta1.arrayBuffer();
    const meta2 = await fetch(base + '/iso-meta/meta.json',
      { headers: { 'if-none-match': etag } });
    assert.strictEqual(meta2.status, 304, 'meta retelechargee');
    const santeGzip = await fetch(base + '/api/sante',
      { headers: { 'accept-encoding': 'gzip' } });
    assert.strictEqual(santeGzip.status, 200);
    await santeGzip.arrayBuffer();

    const pseudos = ['Dedans140', 'Conducteur140', 'Coloc140',
      'Ami140', 'Groupe140', 'Usurp140', 'Inconnu140'];
    for (const pseudo of pseudos)
      assert.strictEqual((await api('/api/visite', pseudo, {})).statut,
        200, pseudo);

    for (const pseudo of ['Dedans140', 'Conducteur140'])
      assert.strictEqual((await api('/api/iso/apparence', pseudo,
        { apparence: { genre: 'femme', peau: '#f2c49b',
          cheveux: 'long', couleurCheveux: '#5b3418',
          haut: '#7c3aed', bas: '#2563eb' } })).statut, 200);

    // Cibles : Dedans dans l'appartement (groupe mutuel Groupe140),
    // Conducteur au volant, Coloc dans le meme interieur.
    await presence('Dedans140', 2.5, 3.5, 'interieur:batiment-1',
      { groupe140: ['Groupe140'] });
    await presence('Conducteur140', 20, 12, 'dehors',
      { epingle140: { contexte: 'vehicule',
          creationId: 'creation-libre-1' } });
    await presence('Coloc140', 4, 4, 'interieur:batiment-1', {});

    // Ami : epingles batiment (position du batiment, pas interieur)
    // et vehicule ; aucun lieu interieur, aucune declaration groupe.
    const ami = await presence('Ami140', 10, 10);
    const pinBat = parPseudo(ami.d, 'Dedans140');
    assert.ok(pinBat, 'ami sans epingle batiment');
    assert.strictEqual(pinBat.lieu, 'epingle140');
    assert.strictEqual(pinBat.epingle140.contexte, 'batiment');
    assert.strictEqual(pinBat.x, 2); assert.strictEqual(pinBat.y, 2);
    assert.ok(pinBat.apparence, 'avatar ami sans apparence');
    const pinVeh = parPseudo(ami.d, 'Conducteur140');
    assert.ok(pinVeh, 'ami sans epingle vehicule');
    assert.strictEqual(pinVeh.epingle140.contexte, 'vehicule');
    assert.strictEqual(pinVeh.x, 20); assert.strictEqual(pinVeh.y, 12);
    assert.ok(!JSON.stringify(ami.d.presenceIso)
      .includes('interieur:batiment-1'), 'lieu interieur envoye a ami');
    assert.ok(!JSON.stringify(ami.d.presenceIso).includes('groupe140'),
      'declaration groupe renvoyee');
    assert.ok(!parPseudo(ami.d, 'Coloc140'),
      'coloc non ami visible dehors');

    // Groupe mutuel : epingle batiment ; vehicule anonyme seulement.
    const groupe = await presence('Groupe140', 11, 10, 'dehors',
      { groupe140: ['Dedans140'] });
    assert.ok(parPseudo(groupe.d, 'Dedans140'), 'groupe mutuel sans pin');
    assert.ok(!parPseudo(groupe.d, 'Conducteur140'),
      'conducteur identifie pour groupe non lie');
    assert.ok((groupe.d.presenceIso || []).some(j =>
      j.pseudo === null && j.lieu === 'vehicule-anonyme140' &&
      j.x === 20 && j.y === 12 && !j.apparence),
      'vehicule anonyme absent pour groupe');

    // Declaration unilaterale + inconnu : aucune identite, aucun
    // interieur, seulement le vehicule anonyme en mouvement.
    for (const [pseudo, extra] of [
        ['Usurp140', { groupe140: ['Dedans140', 'Conducteur140'] }],
        ['Inconnu140', {}]]) {
      const rep = await presence(pseudo, 12, 10, 'dehors', extra);
      const texte = JSON.stringify(rep.d.presenceIso);
      assert.ok(!texte.includes('Dedans140'), pseudo + ' voit Dedans');
      assert.ok(!texte.includes('Conducteur140'),
        pseudo + ' voit Conducteur');
      assert.ok(!texte.includes('Coloc140'), pseudo + ' voit Coloc');
      assert.ok(!texte.includes('interieur:'), pseudo + ' voit interieur');
      assert.ok((rep.d.presenceIso || []).some(j =>
        j.pseudo === null && j.lieu === 'vehicule-anonyme140' &&
        j.epingle140.creationId === 'creation-libre-1'),
        pseudo + ' ne voit pas le vehicule bouger');
    }

    // Occupant : il se voit dans son interieur et voit son coloc
    // du meme lieu normalement ; les gens dehors ne lui sont pas
    // envoyes (pas de position exterieure depuis l'interieur).
    const dedans = await presence('Dedans140', 2.5, 3.5,
      'interieur:batiment-1', { groupe140: ['Groupe140'] });
    assert.strictEqual(parPseudo(dedans.d, 'Dedans140').lieu,
      'interieur:batiment-1');
    assert.ok(parPseudo(dedans.d, 'Coloc140'), 'coloc invisible dedans');
    assert.ok(!parPseudo(dedans.d, 'Ami140'), 'dehors envoye dedans');

    console.log('test-v140 : OK (ami epingles batiment+vehicule position batiment/vehicule sans lieu interieur, groupe mutuel pin, unilateral/inconnu aucune identite ni interieur vehicule anonyme seulement, occupant interieur+coloc, aucun groupe140 renvoye, sante 141)');
  } finally { serveur.kill(); }
})().catch(e => { console.error(e); process.exit(1); });
