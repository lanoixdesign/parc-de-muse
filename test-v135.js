// Tests v135 transcription vocale de proximite : choix panneau
// micro voix/transcription/les deux, consentement, Web Speech
// FR/EN, interim local, final bulle ephemere proches meme lieu
// rayon voix, jamais chat public/journal/stockage, moderation
// sans stockage, anti-spam. Serveur isole /tmp.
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

// Panneau : trois choix clairs + explication ephemere.
for (const id of ['voix-mode-voix135', 'voix-mode-transcription135',
    'voix-mode-deux135', 'voix-interim135'])
  assert.ok(iso.includes('id="' + id + '"'), id);
assert.ok(iso.includes('🎙️ Voix de proximité'));
assert.ok(iso.includes('💬 Transcription en bulle'));
assert.ok(iso.includes('🎙️💬 Les deux'));
assert.ok(iso.includes('Elles ne vont ni dans la discussion publique ni dans le journal'));
assert.ok(iso.includes('Aucun audio n’est enregistré'));
// Web Speech FR/EN, interim local, final seulement envoye.
assert.ok(iso.includes('window.SpeechRecognition'));
assert.ok(iso.includes('window.webkitSpeechRecognition'));
assert.ok(iso.includes("? 'en-GB' : 'fr-FR'"));
assert.ok(iso.includes('reco135.interimResults = true'));
assert.ok(iso.includes('reco135.continuous = true'));
assert.ok(iso.includes("window.parcIsoApi('/api/iso/transcription'"));
assert.ok(iso.includes('transcription: transcriptionActive135 === true'));
assert.ok(iso.includes('d.transcriptions135'));
assert.ok(iso.includes('hautParleurCoupeVoix(t135.de)'));
assert.ok(iso.includes('Ton navigateur ne propose pas la transcription vocale'));
// Rond T a cote du micro : plein actif, barre inactif, bascule.
assert.ok(iso.includes('id="transcription-btn135"'));
assert.ok(iso.indexOf('id="voix-btn"') < iso.indexOf('id="transcription-btn135"'));
assert.ok(iso.includes('#transcription-btn135.actif'));
assert.ok(iso.includes('#transcription-btn135.inactif::after'));
assert.ok(iso.includes('transform:rotate(-45deg)'));
assert.ok(iso.includes('function basculerTranscription135()'));
assert.ok(iso.includes("getElementById('transcription-btn135')"));
assert.ok(iso.includes('Transcription active, cliquer pour arrêter'));
assert.ok(iso.includes('Transcription inactive, cliquer pour activer'));
assert.ok(iso.includes('mimsparkTranscriptionSession135'));
assert.ok(iso.includes('arreterTranscription135(true)'));
assert.ok(iso.includes('Transcription refusée'));
// Serveur : ephemere memoire, rayon, pas de record/chat dans la route.
assert.ok(app.includes('bullesTranscription135'));
assert.ok(app.includes('TRANSCRIPTION_RAYON135 = 12'));
assert.ok(app.includes("chemin === '/api/iso/transcription'"));
const debutRoute = app.indexOf("if (url.pathname === '/api/iso/transcription')");
const finRoute = app.indexOf("if (url.pathname === '/api/iso/action')", debutRoute);
assert.ok(debutRoute > 0 && finRoute > debutRoute);
const route = app.slice(debutRoute, finRoute);
assert.ok(!route.includes('record('), 'transcription journalisee');
assert.ok(!route.includes('chatMessages'), 'transcription dans chat public');
assert.ok(route.includes('analyserModeration108'));
assert.ok(route.includes('filtrer(brut135)'));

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
  const port = 18735;
  const serveur = spawn(process.execPath, ['app.js'], { cwd: dossier,
    env: { ...process.env, PORT: String(port),
      PARC_ANTI_BOT_NOUVEAUX_PAR_ORIGINE_HEURE: '10' },
    stdio: ['ignore', 'pipe', 'pipe'] });
  let sortie = '';
  serveur.stdout.on('data', d => { sortie += d; });
  serveur.stderr.on('data', d => { sortie += d; });
  const base = 'http://127.0.0.1:' + port;
  let compteur = 0;
  const api = async (route, pseudo, corps) => {
    const complet = { pseudo, machineId: 'machine-' + pseudo + '-1234567890',
      __requeteId131: 'r-test135-' + (++compteur), ...corps };
    const r = await fetch(base + route, { headers: {
      'x-mimspark-transport': 'get-entete',
      'x-mimspark-corps': Buffer.from(JSON.stringify(complet), 'utf8')
        .toString('base64url') } });
    return { statut: r.status, d: await r.json().catch(() => ({})) };
  };
  const presence = (pseudo, x, y, lieu, transcription) =>
    api('/api/iso/presence', pseudo, { lieu: lieu || 'dehors', x, y,
      direction: 'se', frame: 0, enMarche: false, voix: false,
      transcription: !!transcription });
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
    assert.ok(page.includes('Transcription en bulle'));

    for (const pseudo of ['Parleur135', 'Proche135', 'Loin135', 'Dedans135'])
      assert.strictEqual((await api('/api/visite', pseudo, {})).statut, 200);
    await presence('Parleur135', 10, 10, 'dehors', true);
    await presence('Proche135', 12, 10, 'dehors', false);
    await presence('Loin135', 30, 10, 'dehors', false);
    await presence('Dedans135', 10, 10, 'interieur:batiment-999', false);

    // Phrase finale unique : proche seulement.
    const phrase = 'Phrase ephemere unique 135 bonjour voisin';
    const envoi = await api('/api/iso/transcription', 'Parleur135',
      { texte: phrase });
    assert.strictEqual(envoi.statut, 201, JSON.stringify(envoi.d));
    assert.strictEqual(envoi.d.destinataires, 1);
    assert.strictEqual(envoi.d.ephemere, true);

    const proche = await presence('Proche135', 12, 10);
    assert.strictEqual(proche.d.transcriptions135.length, 1);
    assert.strictEqual(proche.d.transcriptions135[0].texte, phrase);
    assert.ok(!(proche.d.chat || []).some(m => m.message === phrase),
      'phrase dans discussion publique');
    // Lue une fois : battement suivant vide.
    const proche2 = await presence('Proche135', 12, 10);
    assert.strictEqual(proche2.d.transcriptions135.length, 0);
    const loin = await presence('Loin135', 30, 10);
    assert.strictEqual(loin.d.transcriptions135.length, 0, 'trop loin');
    const dedans = await presence('Dedans135', 10, 10,
      'interieur:batiment-999');
    assert.strictEqual(dedans.d.transcriptions135.length, 0, 'autre lieu');

    // Anti-spam immediat puis moderation asterisques.
    const spam = await api('/api/iso/transcription', 'Parleur135',
      { texte: 'trop vite' });
    assert.strictEqual(spam.statut, 429);
    await new Promise(r => setTimeout(r, 950));
    const grossier = await api('/api/iso/transcription', 'Parleur135',
      { texte: 'oh merde alors' });
    assert.strictEqual(grossier.statut, 201, JSON.stringify(grossier.d));
    assert.strictEqual(grossier.d.texte, 'oh *** alors');
    const proche3 = await presence('Proche135', 12, 10);
    assert.strictEqual(proche3.d.transcriptions135[0].texte, 'oh *** alors');

    // Sans transcription declaree en presence : refuse.
    await presence('Parleur135', 10, 10, 'dehors', false);
    await new Promise(r => setTimeout(r, 950));
    const refuse = await api('/api/iso/transcription', 'Parleur135',
      { texte: 'sans consentement' });
    assert.strictEqual(refuse.statut, 403);

    // Aucune phrase dans les fichiers data/journal du serveur isole.
    await new Promise(r => setTimeout(r, 300));
    const fichiersData = [];
    const parcourir = dir => {
      for (const nom of fs.readdirSync(dir)) {
        const chemin = path.join(dir, nom);
        if (fs.statSync(chemin).isDirectory()) parcourir(chemin);
        else fichiersData.push(chemin);
      }
    };
    if (fs.existsSync(path.join(dossier, 'data')))
      parcourir(path.join(dossier, 'data'));
    for (const f of fichiersData) {
      const contenu = fs.readFileSync(f, 'utf8');
      assert.ok(!contenu.includes(phrase), 'phrase journalisee: ' + f);
      assert.ok(!contenu.includes('oh *** alors'), 'bulle stockee: ' + f);
    }
    assert.ok(!sortie.includes(phrase), 'phrase dans logs serveur');
    console.log('test-v135 : OK (choix voix/transcription/deux, Web Speech FR/EN interim local, bulle proche meme lieu rayon 12, loin/autre lieu exclus, lue une fois, anti-spam, asterisques, aucun chat/journal/stockage, sante 141)');
  } finally { serveur.kill(); }
})().catch(e => { console.error(e); process.exit(1); });
