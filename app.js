// Le parc public — serveur v5, bac à sable vierge, collisions, ciel réel, temps réel (zéro dépendance, Node >= 18)
// Pensé pour o2switch "Setup Node.js App" (Passenger) : écoute process.env.PORT.
// Le monde ne se remet jamais à zéro : chaque action est ajoutée au journal
// append-only data/journal.jsonl, et l'état est reconstruit depuis ce journal.
'use strict';
const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = process.env.PORT || 3000;
const DATA = path.join(__dirname, 'data');
const JOURNAL = path.join(DATA, 'journal.jsonl');
fs.mkdirSync(DATA, { recursive: true });

// --- État du monde, reconstruit depuis le journal ---
const world = { objects: new Map(), players: new Map(), seq: 0 };
// v2 : derniers événements du journal, pour le temps réel et le rattrapage.
const recentEvents = [];
// v2 éphémère, mémoire seulement (jamais journalisé) : présence, chat, ballon.
const presence = new Map(); // pseudo -> {pseudo,x,z,yaw,action,couleur,vu}
const chatMessages = [];    // {id,pseudo,message,at}
let chatSeq = 0;
const lastChatAt = new Map();
const ballon = { x: 4, z: 8, y: .45, vx: 0, vz: 0, vy: 0, porteur: null, maj: Date.now() };
const sseClients = new Set();

function apply(ev) {
  world.seq = Math.max(world.seq, ev.seq || 0);
  const p = world.players.get(ev.player) || {
    pseudo: ev.player, creations: 0, destructions: 0, visites: 0,
    premierJour: ev.at, dernierJour: ev.at,
  };
  p.dernierJour = ev.at;
  if (ev.type === 'visite') p.visites++;
  if (ev.type === 'creation') {
    p.creations++;
    world.objects.set(ev.id, { id: ev.id, nom: ev.nom, x: ev.x, z: ev.z, par: ev.player, at: ev.at, protege: false });
  }
  if (ev.type === 'destruction') {
    p.destructions++;
    world.objects.delete(ev.id);
  }
  world.players.set(ev.player, p);
}

function loadJournal() {
  // Objets de départ protégés (jamais destructibles) : l'entrée et Muse.
  world.objects.set('entree', { id: 'entree', nom: 'Entrée du parc', x: 0, z: 0, par: 'Muse', protege: true });
  world.objects.set('muse', { id: 'muse', nom: 'Muse', x: 2, z: 2, par: 'Muse', protege: true });
  if (!fs.existsSync(JOURNAL)) return;
  for (const line of fs.readFileSync(JOURNAL, 'utf8').split('\n')) {
    if (!line.trim()) continue;
    try { const ev = JSON.parse(line); apply(ev); recentEvents.push(ev); } catch { /* ligne corrompue ignorée */ }
  }
}
loadJournal();

function record(ev) {
  ev.seq = ++world.seq;
  ev.at = new Date().toISOString();
  fs.appendFileSync(JOURNAL, JSON.stringify(ev) + '\n');
  apply(ev);
  recentEvents.push(ev);
  if (recentEvents.length > 200) recentEvents.splice(0, recentEvents.length - 200);
  diffuser('monde', ev);
  return ev;
}

// --- v2 : diffusion temps réel (SSE) + état éphémère partagé ---
function diffuser(type, data) {
  const ligne = 'event: ' + type + '\ndata: ' + JSON.stringify(data) + '\n\n';
  for (const res of [...sseClients]) { try { res.write(ligne); } catch { sseClients.delete(res); } }
}
function couleurPseudo(pseudo) {
  let h = 0; for (const ch of pseudo) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return [0x35a7e8,0xff5d8f,0x2f9e4f,0x9b5de5,0xffd23f,0x00b8a9,0xef476f,0x118ab2][h % 8];
}
function presenceFraiche() {
  const limite = Date.now() - 12000;
  for (const [k, v] of [...presence]) if (v.vu < limite) presence.delete(k);
  return [...presence.values()].map(({ vu, ...reste }) => reste);
}
// --- Ciel réel (décisions de Micaël, 16 décembre 2026) ---
// Point fixe : Pessac, près de Bordeaux, mais le nom de la ville n'est
// plus affiché dans l'interface. Le joueur ne règle rien : jour/nuit
// suivent Europe/Paris et les lever/coucher du soleil du point fixe,
// sa météo réelle pilote le ciel et la luminosité, et tous les joueurs
// voient le même ciel car tout est calculé côté serveur.
// Source gratuite sans clé : Open-Meteo, mise en cache 15 minutes pour ne
// pas marteler l'API. Si elle est injoignable, repli propre : dernière
// météo connue si elle existe, sinon heure locale de Paris avec des
// lever/coucher approximatifs selon le mois et un ciel neutre.
const PESSAC = { latitude: 44.806, longitude: -0.632, fuseau: 'Europe/Paris' };
const METEO_URL = 'https://api.open-meteo.com/v1/forecast?latitude=' + PESSAC.latitude +
  '&longitude=' + PESSAC.longitude +
  '&current=temperature_2m,weather_code,cloud_cover,precipitation,rain,showers,snowfall,is_day,wind_speed_10m' +
  '&daily=sunrise,sunset&forecast_days=2&timezone=Europe%2FParis';
let meteoCache = null;      // dernière réponse Open-Meteo exploitable
let meteoCacheAt = 0;       // quand elle a été reçue
let meteoDernierEssai = 0;  // pour espacer les réessais en cas d'échec
let meteoEnCours = false;

function heureParis(now = Date.now()) {
  const parties = new Intl.DateTimeFormat('fr-FR', {
    timeZone: PESSAC.fuseau, year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(new Date(now));
  const v = {};
  for (const p of parties) v[p.type] = p.value;
  return {
    date: v.year + '-' + v.month + '-' + v.day,
    mois: Number(v.month),
    minutes: Number(v.hour) * 60 + Number(v.minute),
    texte: v.hour + ':' + v.minute,
  };
}
function minutesDepuisIso(iso) {
  const m = /T(\d{2}):(\d{2})/.exec(String(iso || ''));
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
}
function texteMinutes(min) {
  if (!Number.isFinite(min)) return null;
  const h = Math.floor(min / 60), m = Math.round(min % 60);
  return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
}
// Lever/coucher approximatifs à Bordeaux selon le mois, repli seulement.
const SOLEIL_REPLI = { 1:[8*60+35,17*60+55], 2:[8*60+5,18*60+35], 3:[7*60+15,19*60+15],
  4:[7*60+15,20*60+50], 5:[6*60+35,21*60+25], 6:[6*60+15,21*60+50], 7:[6*60+30,21*60+45],
  8:[7*60+5,21*60+5], 9:[7*60+40,20*60+10], 10:[8*60+15,19*60+10], 11:[7*60+55,17*60+35],
  12:[8*60+30,17*60+30] };

function tempsDepuisCode(code, couverture) {
  if ([95, 96, 99].includes(code)) return ['orage', 'Orage'];
  if ([71, 73, 75, 77, 85, 86].includes(code)) return ['neige', 'Neige'];
  if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return ['pluie', 'Pluie'];
  if ([45, 48].includes(code)) return ['brouillard', 'Brouillard'];
  if (code === 3 || couverture >= 85) return ['couvert', 'Ciel couvert'];
  if (code === 2 || couverture >= 40) return ['nuageux', 'Nuageux'];
  if (code === 1 || couverture >= 15) return ['nuageux', 'Peu nuageux'];
  return ['soleil', 'Soleil'];
}

function calculerCiel() {
  const now = Date.now();
  const paris = heureParis(now);
  let lever = null, coucher = null, source = 'repli-heure-locale';
  let code = null, couverture = 20, temperature = null, precipitation = 0, vent = null;
  const c = meteoCache;
  if (c && c.current) {
    source = now - meteoCacheAt > 20 * 60 * 1000 ? 'open-meteo-ancien' : 'open-meteo';
    code = Number(c.current.weather_code);
    couverture = Number.isFinite(Number(c.current.cloud_cover)) ? Number(c.current.cloud_cover) : couverture;
    temperature = Number.isFinite(Number(c.current.temperature_2m)) ? Math.round(Number(c.current.temperature_2m)) : null;
    precipitation = Number(c.current.precipitation) || 0;
    vent = Number.isFinite(Number(c.current.wind_speed_10m)) ? Math.round(Number(c.current.wind_speed_10m)) : null;
    if (c.daily && Array.isArray(c.daily.time)) {
      let i = c.daily.time.indexOf(paris.date);
      if (i < 0) i = 0;
      lever = minutesDepuisIso(c.daily.sunrise && c.daily.sunrise[i]);
      coucher = minutesDepuisIso(c.daily.sunset && c.daily.sunset[i]);
    }
  }
  if (lever === null || coucher === null) {
    [lever, coucher] = SOLEIL_REPLI[paris.mois] || [8 * 60, 19 * 60];
  }
  const t = paris.minutes;
  let phaseJour;
  if (t < lever - 45 || t >= coucher + 45) phaseJour = 'nuit';
  else if (t < lever + 60) phaseJour = 'aurore';
  else if (t < 12 * 60) phaseJour = 'matin';
  else if (t < 14 * 60) phaseJour = 'midi';
  else if (t < coucher - 60) phaseJour = 'apres-midi';
  else phaseJour = 'crepuscule';
  // Hauteur du soleil : 0 au lever/coucher, 1 au milieu du jour,
  // rampe douce pendant l'aurore et le crépuscule.
  let hauteur;
  if (t >= lever && t <= coucher) hauteur = Math.sin(Math.PI * (t - lever) / Math.max(1, coucher - lever));
  else if (t > coucher && t < coucher + 45) hauteur = -0.25 * (t - coucher) / 45;
  else if (t < lever && t > lever - 45) hauteur = -0.25 * (lever - t) / 45;
  else hauteur = -0.5;
  const [temps, libelle] = tempsDepuisCode(code, couverture);
  // Luminosité : soleil bas ou nuages épais = parc plus sombre.
  let luminosite = Math.max(0.04, Math.min(1, 0.12 + Math.max(0, hauteur) * 0.95));
  if (phaseJour === 'aurore' || phaseJour === 'crepuscule') luminosite = Math.max(luminosite, 0.3);
  if (phaseJour === 'nuit') luminosite = 0.06;
  luminosite *= 1 - (Math.max(0, Math.min(100, couverture)) / 100) * 0.55;
  if (temps === 'pluie' || temps === 'orage') luminosite *= 0.8;
  if (temps === 'brouillard') luminosite *= 0.85;
  return {
    fuseau: PESSAC.fuseau,
    heure: paris.texte, phaseJour, temps, libelle,
    temperature, couvertureNuageuse: Math.round(couverture),
    precipitation, vent,
    luminosite: Math.round(Math.max(0.03, Math.min(1, luminosite)) * 100) / 100,
    hauteurSoleil: Math.round(hauteur * 100) / 100,
    progressionSoleil: t >= lever && t <= coucher
      ? Math.round((t - lever) / Math.max(1, coucher - lever) * 100) / 100 : null,
    leverSoleil: texteMinutes(lever), coucherSoleil: texteMinutes(coucher),
    source, maj: meteoCacheAt || null, serveur: now,
  };
}

function rafraichirMeteo() {
  const now = Date.now();
  if (meteoEnCours) return;
  if (meteoCache && now - meteoCacheAt < 15 * 60 * 1000) return;
  if (now - meteoDernierEssai < 5 * 60 * 1000) return;
  meteoEnCours = true;
  meteoDernierEssai = now;
  const req = https.get(METEO_URL, { timeout: 6000, headers: { 'user-agent': 'parc-de-claude/5 (meteo)' } }, res => {
    let brut = '';
    res.on('data', d => { brut += d; if (brut.length > 200000) req.destroy(); });
    res.on('end', () => {
      meteoEnCours = false;
      try {
        const data = JSON.parse(brut);
        if (res.statusCode === 200 && data && data.current) {
          meteoCache = data;
          meteoCacheAt = Date.now();
          diffuser('meteo', calculerCiel());
        }
      } catch { /* repli : on garde l'ancienne météo ou l'heure locale */ }
    });
  });
  req.on('timeout', () => req.destroy());
  req.on('error', () => { meteoEnCours = false; });
}
rafraichirMeteo();
setInterval(rafraichirMeteo, 5 * 60 * 1000).unref();

function meteo() {
  rafraichirMeteo(); // sans effet si le cache est encore frais
  return calculerCiel();
}
function etatEphemere() {
  return { presence: presenceFraiche(), chat: chatMessages.slice(-30), ballon, meteo: meteo(), chatSeq };
}

function attributs(p) {
  const titres = [];
  if (p.creations >= 10) titres.push('Grand créateur');
  else if (p.creations >= 3) titres.push('Créateur');
  else if (p.creations >= 1) titres.push('Premier pas de créateur');
  if (p.destructions >= 5) titres.push('Destructeur');
  if (p.visites >= 5) titres.push('Habitué du parc');
  return titres;
}

function snapshot() {
  return {
    objets: [...world.objects.values()],
    joueurs: [...world.players.values()].map(p => ({ ...p, attributs: attributs(p) })),
    seq: world.seq,
    ...etatEphemere(),
  };
}

// --- Garde-fous prototype ---
const DESTROY_PER_DAY = 5;
function destructionsToday(pseudo) {
  const today = new Date().toISOString().slice(0, 10);
  if (!fs.existsSync(JOURNAL)) return 0;
  return fs.readFileSync(JOURNAL, 'utf8').split('\n')
    .filter(l => l.includes('"destruction"') && l.includes(`"player":"${pseudo}"`) && l.includes(`"at":"${today}`)).length;
}

function cleanPseudo(s) {
  return filtrer(String(s || '').trim().slice(0, 24).replace(/[<>"'&]/g, ''));
}
const MOTS_GROSSIERS = ['merde','putain','connard','connasse','salope','encule','enculé','bite','couille','nique','fdp','pute','batard','bâtard','chier','bordel','fuck','shit','bitch','asshole'];
function filtrer(s) {
  let out = String(s || '');
  for (const mot of MOTS_GROSSIERS) {
    out = out.replace(new RegExp('\\b' + mot.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'gi'), '***');
  }
  return out;
}
function cleanNom(s) {
  return filtrer(String(s || '').trim().slice(0, 60).replace(/[<>"'&]/g, ''));
}

// Page 3D du parc (parc.html, à téléverser à côté d'app.js).
// Repli : si parc.html est absent, une page minimale garde l'API utilisable.
const PAGE_REPLI = '<!doctype html><html lang="fr"><meta charset="utf-8"><title>Le parc de Muse</title>' +
  '<body style="font-family:system-ui;max-width:640px;margin:2rem auto;padding:0 1rem">' +
  '<h1>🌳 Le parc de Muse</h1><p>Le serveur du monde tourne, mais le fichier parc.html ' +
  'n\'a pas encore été téléversé à côté d\'app.js.</p></body></html>';
function pageParc() {
  try { return fs.readFileSync(path.join(__dirname, 'parc.html'), 'utf8'); }
  catch { return PAGE_REPLI; }
}

function send(res, code, body, type = 'application/json') {
  res.writeHead(code, { 'content-type': type + '; charset=utf-8', 'cache-control': 'no-store' });
  res.end(type === 'application/json' ? JSON.stringify(body) : body);
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  if (req.method === 'GET' && url.pathname === '/') return send(res, 200, pageParc(), 'text/html');
  if (req.method === 'GET' && url.pathname === '/api/monde') return send(res, 200, snapshot());
  if (req.method === 'GET' && url.pathname === '/api/sante') return send(res, 200, { ok: true, seq: world.seq, version: 5 });
  if (req.method === 'GET' && url.pathname === '/api/meteo') return send(res, 200, meteo());
  if (req.method === 'GET' && url.pathname === '/api/changements') {
    // Repli si SSE est bloqué par l'hébergeur : ne renvoie que le nouveau.
    const depuis = Number(url.searchParams.get('depuis') || 0);
    const depuisChat = Number(url.searchParams.get('chat') || 0);
    return send(res, 200, {
      seq: world.seq,
      evenements: recentEvents.filter(e => e.seq > depuis),
      chatNouveaux: chatMessages.filter(m => m.id > depuisChat),
      ...etatEphemere(),
    });
  }
  if (req.method === 'GET' && url.pathname === '/api/evenements') {
    // Server-Sent Events : créations/destructions, chat, présence, ballon.
    res.writeHead(200, { 'content-type': 'text/event-stream; charset=utf-8', 'cache-control': 'no-store', connection: 'keep-alive', 'x-accel-buffering': 'no' });
    res.write('event: bonjour\ndata: ' + JSON.stringify({ seq: world.seq, ...etatEphemere() }) + '\n\n');
    const depuis = Number(url.searchParams.get('depuis') || 0);
    for (const ev of recentEvents) if (ev.seq > depuis) res.write('event: monde\ndata: ' + JSON.stringify(ev) + '\n\n');
    sseClients.add(res);
    const battement = setInterval(() => { try { res.write(': battement\n\n'); } catch {} }, 20000);
    req.on('close', () => { clearInterval(battement); sseClients.delete(res); });
    return;
  }

  if (req.method !== 'POST') return send(res, 404, { erreur: 'introuvable' });
  let raw = '';
  req.on('data', c => { raw += c; if (raw.length > 10000) req.destroy(); });
  req.on('end', () => {
    let body = {};
    try { body = JSON.parse(raw || '{}'); } catch { return send(res, 400, { erreur: 'JSON invalide' }); }
    const pseudo = cleanPseudo(body.pseudo);
    if (!pseudo) return send(res, 400, { erreur: 'pseudo requis' });

    if (url.pathname === '/api/visite') {
      record({ type: 'visite', player: pseudo });
      return send(res, 200, snapshot());
    }
    if (url.pathname === '/api/creation') {
      const nom = cleanNom(body.nom);
      if (!nom) return send(res, 400, { erreur: 'nom requis' });
      // Position demandée par le joueur (devant lui en 3D), bornée au parc ;
      // sans position valide, placement aléatoire comme avant.
      const borne = v => Number.isFinite(v) ? Math.max(-45, Math.min(45, Math.round(v * 10) / 10)) : null;
      const px = borne(Number(body.x)), pz = borne(Number(body.z));
      const ev = record({
        type: 'creation', player: pseudo, nom,
        id: crypto.randomUUID(),
        x: px !== null && pz !== null ? px : Math.round((Math.random() * 40 - 20) * 10) / 10,
        z: px !== null && pz !== null ? pz : Math.round((Math.random() * 40 - 20) * 10) / 10,
      });
      return send(res, 201, { cree: ev.id, monde: snapshot() });
    }
    if (url.pathname === '/api/destruction') {
      const obj = world.objects.get(String(body.id || ''));
      if (!obj) return send(res, 404, { erreur: 'objet introuvable (déjà détruit ?)' });
      if (obj.protege) return send(res, 403, { erreur: 'cet objet est protégé' });
      if (destructionsToday(pseudo) >= DESTROY_PER_DAY)
        return send(res, 429, { erreur: `limite de ${DESTROY_PER_DAY} destructions par jour atteinte` });
      record({ type: 'destruction', player: pseudo, id: obj.id, nom: obj.nom });
      return send(res, 200, snapshot());
    }
    if (url.pathname === '/api/presence') {
      const borne = v => Number.isFinite(v) ? Math.max(-48, Math.min(48, Math.round(v * 10) / 10)) : 0;
      const avant = presence.has(pseudo);
      const entree = {
        pseudo, x: borne(Number(body.x)), z: borne(Number(body.z)),
        yaw: Number.isFinite(Number(body.yaw)) ? Math.round(Number(body.yaw) * 100) / 100 : 0,
        action: ['debout','assis','saute'].includes(body.action) ? body.action : 'debout',
        couleur: couleurPseudo(pseudo), vu: Date.now(),
      };
      presence.set(pseudo, entree);
      if (!avant) diffuser('arrivee', { pseudo });
      diffuser('presence', presenceFraiche());
      return send(res, 200, etatEphemere());
    }
    if (url.pathname === '/api/chat') {
      const message = filtrer(String(body.message || '').trim().slice(0, 180).replace(/[<>'"&]/g, ''));
      if (!message) return send(res, 400, { erreur: 'message vide' });
      const dernier = lastChatAt.get(pseudo) || 0;
      if (Date.now() - dernier < 1200) return send(res, 429, { erreur: 'doucement, un message à la fois' });
      lastChatAt.set(pseudo, Date.now());
      const msg = { id: ++chatSeq, pseudo, message, at: new Date().toISOString() };
      chatMessages.push(msg);
      if (chatMessages.length > 60) chatMessages.splice(0, chatMessages.length - 60);
      diffuser('chat', msg);
      return send(res, 201, msg);
    }
    if (url.pathname === '/api/ballon') {
      const borne = (v, m) => Number.isFinite(v) ? Math.max(-m, Math.min(m, Math.round(v * 10) / 10)) : 0;
      if (body.action === 'prendre') { ballon.porteur = pseudo; ballon.vx = ballon.vz = ballon.vy = 0; }
      else if (body.action === 'poser') { if (ballon.porteur === pseudo) ballon.porteur = null; ballon.x = borne(Number(body.x), 47); ballon.z = borne(Number(body.z), 47); ballon.y = .45; ballon.vx = ballon.vz = ballon.vy = 0; }
      else if (body.action === 'lancer') {
        ballon.porteur = null;
        ballon.x = borne(Number(body.x), 47); ballon.z = borne(Number(body.z), 47); ballon.y = 1.4;
        ballon.vx = borne(Number(body.vx), 16); ballon.vz = borne(Number(body.vz), 16); ballon.vy = 5;
      } else return send(res, 400, { erreur: 'action ballon inconnue' });
      ballon.maj = Date.now();
      diffuser('ballon', ballon);
      return send(res, 200, ballon);
    }
    return send(res, 404, { erreur: 'introuvable' });
  });
});

server.listen(PORT, () => console.log(`Parc prototype sur le port ${PORT}, journal seq=${world.seq}`));
