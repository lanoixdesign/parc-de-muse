// Le parc public — serveur v14, expérience sociale et simulation de vie : objets et actions créés par les joueurs ont une durée de vie et reçoivent le vote de la communauté (24 h, pour/contre, majorité des votes exprimés), physique humaine non négociable, compteur et mémoire d'affichage, interface épurée, création par invite avec chantier, menu radial complet, fatigue douce, étiquettes discrètes, grimpe naturelle, Muse vivante, protection, ciel réel, temps réel (zéro dépendance, Node >= 18)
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
const world = { objects: new Map(), elements: new Map(), players: new Map(), clotures: new Map(), chantiers: new Map(), seq: 0,
  // v9 : mémoire pour la justice douce et les attributs, reconstruite
  // depuis le journal (rétrocompatible : les anciens événements suffisent).
  historiqueCreations: new Map(), destructions: [], reconstruites: new Set(),
  avertissements: [], prisons: [], votesBan: [], bannissements: [],
  totalCreations: 0, // v13 : compteur historique, reconstruit du journal
  // v14 : actions humaines créées par les joueurs, votées comme les objets.
  actionsCreees: new Map(), totalActionsCreees: 0 };
// v2 : derniers événements du journal, pour le temps réel et le rattrapage.
const recentEvents = [];
// v2 éphémère, mémoire seulement (jamais journalisé) : présence, chat, ballon.
const presence = new Map(); // pseudo -> {pseudo,x,z,yaw,action,couleur,vu}
const chatMessages = [];    // {id,pseudo,message,at}
let chatSeq = 0;
const lastChatAt = new Map();
const dernierBattementTemps = new Map(); // v9 : temps de présence accumulé
const tempsAccumule = new Map();
const ballon = { x: 4, z: 8, y: .45, vx: 0, vz: 0, vy: 0, porteur: null, maj: Date.now() };
const sseClients = new Set();
// v6 éphémère : démolitions en cours (échafaudages visibles par tous).
// Jamais journalisées : seule la destruction finale entre au journal.
const demolitions = new Map(); // id objet -> {id,nom,x,z,par,debut,dernierBattement,effortMs,dureeMs}
// v7 éphémère : portes de maisons, portes posées (v8) et portails ouverts/fermés, diffusés à tous.
// L'état par défaut est fermé ; un redémarrage referme tout, sans danger.
const ouvertures = new Map(); // id maison ou clôture -> true si ouvert
const derniersCoups = new Map(); // v12 : anti-spam de l'action taper, par paire
const derniersRepos = new Map(); // v12 : sommeil journalisé au plus toutes les 10 min


// ================= v13 : vie et vote des objets =====================
// Décision de Micaël, 16 décembre 2026 au soir : un objet créé a une
// durée de vie et doit recevoir le vote de la communauté. Pendant
// 24 heures après sa création, petite barre de vote au-dessus de
// l'objet, votes pour et contre visibles, un vote par joueur,
// modifiable pendant la fenêtre ; les non-votes sont des bulletins
// nuls et ne comptent pas. Au bout de 24 heures, la majorité des
// votes exprimés l'emporte, sans tenir compte du nombre de joueurs
// en ligne : 2 pour et 1 contre, l'objet reste. S'il reste, durée de
// vie prolongée selon sa taille (48 h pour petit/moyen, une semaine
// pour grand/très grand), puis nouveau vote de 24 h, et ainsi de
// suite. S'il perd, il disparaît doucement, sans matériaux, avec
// trace au journal-caméra et reconstruction possible. Égalité ou
// aucun vote : choix bienveillant, bénéfice du doute — l'objet reste
// 48 heures, puis la communauté revote. Les créations historiques de
// Micaël, la fontaine et la maison, sont protégées et hors vote, tout
// comme l'entrée, Muse et les anciennes pièces bâties bloc par bloc
// (voter chaque bloc n'aurait pas de sens ; elles restent démolissables).
// Les durées sont réglables par l'environnement pour les tests.
const VOTE_OBJET = {
  secondes: Math.max(1, Number(process.env.PARC_VOTE_OBJET_SECONDES) || 24 * 3600),
  viePetitSecondes: Math.max(1, Number(process.env.PARC_VIE_OBJET_SECONDES) || 48 * 3600),
  vieGrandSecondes: Math.max(1, Number(process.env.PARC_VIE_OBJET_SECONDES) || 7 * 24 * 3600),
  // Mémoire consacrée à l'affichage des objets, comptabilisée selon
  // les créations (estimation par forme/taille/complexité, en Ko).
  memoireLimiteKo: Math.max(64, Number(process.env.PARC_MEMOIRE_OBJETS_KO) || 16 * 1024),
};

// ================= v14 : actions créées par les joueurs =================
// Décision de Micaël, 16 décembre 2026 au soir : il y a peut-être des
// actions humaines auxquelles on n'a pas pensé. Les joueurs peuvent les
// demander/créer par invite en langage naturel ; l'action devient
// accessible à tout le monde dans le menu radial, avec une animation
// sobre et une physique cohérente. Comme les objets, toutes les actions
// créées sont votées pour ou contre : 24 heures, majorité des votes
// exprimés, non-votes nuls, gardées avec une durée de vie prolongée ou
// supprimées selon la communauté. Tout ce qui est créé par les joueurs
// est gardé ou supprimé selon la communauté.
// Physique humaine non négociable : quand on crée un objet, on crée la
// physique qui va avec ; quand on crée une fonctionnalité, elle respecte
// la physique possible. Voler, s'élever dans le ciel, traverser les
// murs, changer la physique du monde : refus poli et clair, c'est une
// simulation humaine. Les durées sont réglables pour les tests.
const VOTE_ACTION = {
  secondes: Math.max(1, Number(process.env.PARC_VOTE_ACTION_SECONDES) || VOTE_OBJET.secondes),
  vieSecondes: Math.max(1, Number(process.env.PARC_VIE_ACTION_SECONDES) || 7 * 24 * 3600),
  vieBeneficeSecondes: Math.max(1, Number(process.env.PARC_VIE_ACTION_SECONDES) || 48 * 3600),
};
// Refus de physique, avec la raison en français. L'ordre compte : les
// cas permis (cerf-volant, sauter à la corde, avion en papier...) sont
// retirés du texte avant l'examen, pour ne pas refuser un geste humain.
const REFUS_PHYSIQUE = [
  [/\bvoler\b|\bs'elever\b|\bleviter\b|\blevitation\b|\bplaner dans\b|\bflotter dans (le ciel|l'air)\b|\bailes\b.*\bdos\b/,
   'voler ou s’élever dans le ciel'],
  [/traverser (les|un|des) murs?|passer a travers|traverser le sol|passer sous terre sans creuser/,
   'traverser les murs ou le sol'],
  [/teleport|apparaitre ailleurs|disparaitre et reapparaitre/,
   'se téléporter'],
  [/invisible|invisibilite|devenir transparent/,
   'devenir invisible'],
  [/changer la physique|anti[- ]?gravite|sans gravite|inverser la gravite|supprimer la gravite/,
   'changer la physique ou la gravité du monde'],
  [/marcher sur l'eau|courir sur l'eau|respirer sous l'eau|vivre sous l'eau/,
   'marcher sur l’eau ou respirer sous l’eau'],
  [/super[- ]?(vitesse|force|pouvoir)|courir a \d+|soulever (une|la) maison|porter (une|la) maison/,
   'une super-vitesse ou une super-force'],
  [/sauter (par-dessus|au-dessus de) (une|la) maison|sauter a \d+ metres|bondir dans le ciel/,
   'sauter par-dessus une maison'],
  [/lire (dans )?les pensees|controler (les|un) (autres|joueurs)|posseder/,
   'lire les pensées ou contrôler les autres'],
  [/remonter le temps|voyager dans le temps|arreter le temps|figer le temps/,
   'changer le temps'],
  [/immortel|ne (plus )?jamais (dormir|manger|boire)|sans (dormir|manger|boire|fatigue)|supprimer (la fatigue|les besoins|le sommeil)/,
   'supprimer les besoins du corps (dormir, manger, fatigue)'],
  [/retrecir|devenir (geant|minuscule|tout petit)|grandir de \d+/,
   'changer de taille comme par magie'],
  [/changer la meteo|faire pleuvoir|faire neiger|arreter la pluie|commander (au|le) soleil/,
   'commander la météo'],
  [/dupliquer|cloner|creer de l'argent|argent infini|objets? infinis?/,
   'dupliquer les choses ou créer sans limite'],
  [/traverser (le|un) (lac|mur|toit) en|passer par le toit sans grimper/,
   'passer là où le corps ne peut pas passer'],
];
const PHYSIQUE_PERMISE = [
  'faire voler un cerf-volant', 'faire voler un cerf', 'cerf-volant',
  'avion en papier', 'planeur en papier', 'lancer un avion',
  'sauter a la corde', 'corde a sauter',
];
function refusPhysique(description) {
  let m = ' ' + sansAccentsNom(description) + ' ';
  for (const permis of PHYSIQUE_PERMISE) m = m.split(permis).join(' ');
  for (const [motif, quoi] of REFUS_PHYSIQUE)
    if (motif.test(m))
      return '🧍 Ici, c’est une simulation humaine : on ne peut pas ' + quoi +
        '. La physique du monde ne se change pas — mais décris le geste humain le plus proche ' +
        '(grimper, sauter, danser, construire une échelle…) et je le crée avec toi.';
  return null;
}
// Objets à physique impossible : même règle, quand on crée un objet on
// crée la physique qui va avec.
function refusPhysiqueObjet(description) {
  const m = ' ' + sansAccentsNom(description).split('cerf-volant').join(' ') + ' ';
  if (/\bvolant(e|s|es)?\b|teleport|anti[- ]?gravite|maison invisible|mur invisible|mouvement perpetuel/.test(m))
    return '🧍 Ici, c’est une simulation humaine : cet objet demanderait une physique impossible ' +
      '(voler, se téléporter, être invisible…). La physique du monde ne se change pas — ' +
      'décris la version humaine, et le chantier démarre.';
  return null;
}
const REFUS_PHYSIQUE_LISTE = REFUS_PHYSIQUE.map(([, quoi]) => quoi);
// Familles de gestes sobres : l'animation reste humaine, au sol, douce.
const GESTES_ACTION = [
  [/dans|valse|tourner en rond|pirouette/, 'danse', '💃'],
  [/chant|musique|guitare|piano|tambour|flute|harmonica|siffler/, 'musique', '🎵'],
  [/yoga|mediter|meditation|respirer|zen|etirement|s'etirer/, 'calme', '🧘'],
  [/pompes|abdominaux|squat|sport|courir sur place|jongler|equilibre|roulade|galipette/, 'sport', '🤸'],
  [/saluer|faire coucou|serrer la main|bonjour|au revoir|applaudir|bravo/, 'social', '👋'],
  [/dessiner|peindre|ecrire|poeme|raconter|histoire|photographier/, 'creatif', '🎨'],
  [/jardiner|planter|arroser|cueillir|sentir les fleurs/, 'nature', '🌻'],
  [/cuisiner|gouter|partager un repas|preparer un the|cafe/, 'cuisine', '🍵'],
  [/rire|sourire|clin d'oeil|grimace|chatouiller/, 'joie', '😄'],
  [/observer|regarder les etoiles|regarder le ciel|ecouter les oiseaux/, 'observation', '👀'],
];
const ACTIONS_DEJA_LA = ['parler','jouer','prendre','casser','taper','creer','manger','boit','boire',
  'dormir','se reposer','prier','calin','caresser','embrasser','se laver','se coiffer',
  'changer de tenue',"s'allonger","s'agenouiller","s'asseoir",'creuser','ouvrir','pousser','jeter','grimper'];
function interpreterAction(description) {
  const brut = filtrer(String(description || '').trim().slice(0, 140).replace(/[<>"'&]/g, ''));
  const m = sansAccentsNom(brut);
  let nom = brut;
  for (let i = 0; i < 4; i++) {
    const avant = nom;
    nom = nom
      .replace(/^(je veux|je voudrais|j'aimerais|on veut|pouvoir|permettre de|ajoute|ajouter|cree|crée|creer|créer|nouvelle action|action)\s*[:]?\s*/i, '')
      .replace(/^(de\s+|d')/i, '').trim();
    if (nom === avant) break;
  }
  if (!nom) nom = brut;
  nom = nom.charAt(0).toUpperCase() + nom.slice(1);
  let geste = 'geste-doux', icone = '✨';
  for (const [motif, g, i] of GESTES_ACTION)
    if (motif.test(m)) { geste = g; icone = i; break; }
  const dureeMs = geste === 'calme' || geste === 'observation' ? 5200
    : geste === 'danse' || geste === 'sport' ? 4200 : 3400;
  return { description: brut, nom: cleanNom(nom), icone, geste, dureeMs,
    physique: 'geste humain au sol, gravité et collisions respectées' };
}
function memoireActionKo(a) {
  if (!a) return 0;
  return Math.round(12 + Math.min(40, String(a.description || a.nom || '').length / 4));
}
function comptesVoteAction(a) { return comptesVote(a); }
function actionPublique(a) {
  if (!a) return null;
  const { vote, ...reste } = a;
  return { ...reste, vote: vote ? { phase: vote.phase, cycle: vote.cycle,
    debut: vote.debut, fin: vote.fin, ...comptesVote(a),
    ...(vote.dernierResultat ? { dernierResultat: vote.dernierResultat } : {}) } : null };
}
function actionsPubliques() {
  return [...world.actionsCreees.values()]
    .sort((a, b) => String(a.at).localeCompare(String(b.at))).map(actionPublique);
}
function sansAccentsNom(nom) {
  return String(nom || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}
function tailleDepuisNom(nom, piece) {
  if (piece) return 'petit';
  const n = sansAccentsNom(nom);
  if (/chateau|palais|tour|phare|observatoire|immense|enorme|geante|gigantesque/.test(n)) return 'tres-grand';
  if (/maison|villa|chalet|manege|carrousel|cafe|restaurant|boulangerie|bibliotheque|theatre|pont|lac|etang|grande|grand/.test(n)) return 'grand';
  if (/cabane|hutte|fontaine|statue|sculpture|arbre|jardin|potager|tente|balancoire/.test(n)) return 'moyen';
  return 'petit';
}
// Fontaine (-12,9 ; 4,5) et maison (0,6 ; -23,2) de Micaël : hors vote.
const CREATIONS_HISTORIQUES = [
  { motif: /fontaine/, x: -12.9, z: 4.5 },
  { motif: /maison/, x: 0.6, z: -23.2 },
];
function estHorsVote(o) {
  if (!o || o.protege || o.piece || o.id === 'entree' || o.id === 'muse') return true;
  const n = sansAccentsNom(o.nom);
  return CREATIONS_HISTORIQUES.some(h => h.motif.test(n) &&
    Math.abs((o.x || 0) - h.x) <= .6 && Math.abs((o.z || 0) - h.z) <= .6);
}
function comptesVote(o) {
  const votes = (o && o.vote && o.vote.votes) || {};
  let pour = 0, contre = 0;
  for (const sens of Object.values(votes)) sens === 'pour' ? pour++ : contre++;
  return { pour, contre };
}
function votePublic(o) {
  if (!o || o.horsVote) return null;
  if (o.voteEnAttente) return { phase: 'vote', cycle: 1, debut: null, fin: null, pour: 0, contre: 0 };
  if (!o.vote) return null;
  const { pour, contre } = comptesVote(o);
  return { phase: o.vote.phase, cycle: o.vote.cycle, debut: o.vote.debut,
    fin: o.vote.fin, pour, contre,
    ...(o.vote.dernierResultat ? { dernierResultat: o.vote.dernierResultat } : {}) };
}
function prolongationSecondes(o, motif) {
  const normale = (o.taille === 'grand' || o.taille === 'tres-grand')
    ? VOTE_OBJET.vieGrandSecondes : VOTE_OBJET.viePetitSecondes;
  // Égalité ou aucun vote : 48 h de bénéfice du doute, jamais plus
  // que la prolongation normale de sa taille.
  if (motif === 'egalite' || motif === 'aucun-vote')
    return Math.min(48 * 3600, normale);
  return normale;
}
// Mémoire d'affichage estimée d'un objet, en Ko : base selon la
// taille, complexité en plus. Les chantiers réservent leur mémoire.
function memoireObjetKo(o) {
  if (!o || o.id === 'entree' || o.id === 'muse') return 0;
  const base = o.piece ? 8
    : { petit: 24, moyen: 64, grand: 160, 'tres-grand': 320 }[o.taille] || 64;
  return Math.round(base * (1 + Math.max(0, (o.complexite || 1) - 1) * .25));
}
function compteurObjets() {
  const presents = [...world.objects.values()].filter(o => o.id !== 'entree' && o.id !== 'muse');
  const chantiers = [...world.chantiers.values()];
  const actions = [...world.actionsCreees.values()];
  const memoireObjets = presents.reduce((t, o) => t + memoireObjetKo(o), 0);
  const memoireChantiers = chantiers.reduce((t, ch) => t + memoireObjetKo(ch), 0);
  // v14 : la mémoire compte aussi les actions créées par les joueurs.
  const memoireActions = actions.reduce((t, a) => t + memoireActionKo(a), 0);
  const utilisee = memoireObjets + memoireChantiers + memoireActions;
  const limite = VOTE_OBJET.memoireLimiteKo;
  const restante = Math.max(0, limite - utilisee);
  const coutMoyen = presents.length
    ? Math.max(8, Math.round(memoireObjets / presents.length)) : 64;
  const pourcentage = Math.min(100, Math.round(utilisee / limite * 100));
  return {
    objetsCrees: world.totalCreations,
    objetsPresents: presents.length,
    objetsEnVote: presents.filter(o => o.vote && o.vote.phase === 'vote').length,
    objetsEnVieProlongee: presents.filter(o => o.vote && o.vote.phase === 'vie').length,
    objetsHorsVote: presents.filter(o => o.horsVote).length,
    chantiersEnCours: chantiers.length,
    // v14 : actions créées par les joueurs, votées comme les objets.
    actionsCreees: world.totalActionsCreees,
    actionsPresentes: actions.length,
    actionsEnVote: actions.filter(a => a.vote && a.vote.phase === 'vote').length,
    actionsEnVieProlongee: actions.filter(a => a.vote && a.vote.phase === 'vie').length,
    memoireUtiliseeKo: utilisee, memoireObjetsKo: memoireObjets,
    memoireChantiersKo: memoireChantiers, memoireActionsKo: memoireActions,
    memoireLimiteKo: limite, memoireRestanteKo: restante,
    pourcentageMemoire: pourcentage,
    objetsRestantsEstimes: Math.floor(restante / coutMoyen),
    message: pourcentage >= 100
      ? '🧺 La mémoire d’affichage du parc est pleine : votez pour les objets et les actions qui comptent, et retirez ce qui ne sert à rien, pour faire de la place aux nouvelles idées.'
      : pourcentage >= 80
      ? '🧺 La mémoire d’affichage du parc se remplit (' + pourcentage + ' %) : pensez à voter, et à retirer ce qui ne sert à rien.'
      : 'Le parc a de la place pour vos idées. 🌳',
  };
}

function apply(ev) {
  world.seq = Math.max(world.seq, ev.seq || 0);
  const defauts = {
    pseudo: ev.player, creations: 0, destructions: 0, visites: 0, inventaire: {},
    premierJour: ev.at, dernierJour: ev.at,
    // v9 : compteurs d'attributs, calculés depuis le journal.
    pieces: 0, nature: 0, elementsRamasses: 0, zones: [], amitieMuse: 0,
    reconstructions: 0, avertissementsEmis: 0, votesEmis: 0, votesObjets: 0, tempsPresenceSecondes: 0,
    actionsCreees: 0, votesActions: 0, // v14
    // v12 : fatigue douce et conséquences, journalisées et rétrocompatibles.
    tempsParJour: {}, energieJour: {}, coupsDonnes: 0, coupsRecus: 0,
  };
  const p = Object.assign({}, defauts, world.players.get(ev.player) || {});
  if (!Array.isArray(p.zones)) p.zones = [];
  if (!p.inventaire) p.inventaire = {};
  if (!p.tempsParJour || typeof p.tempsParJour !== 'object') p.tempsParJour = {};
  if (!p.energieJour || typeof p.energieJour !== 'object') p.energieJour = {};
  p.dernierJour = ev.at;
  if (ev.type === 'visite') p.visites++;
  if (ev.type === 'exploration' && ev.zone && !p.zones.includes(ev.zone)) p.zones.push(ev.zone);
  if (ev.type === 'amitie-muse') p.amitieMuse++;
  if (ev.type === 'presence-temps') {
    const secondes = Math.max(0, Math.min(3600, Number(ev.secondes) || 0));
    p.tempsPresenceSecondes += secondes;
    const jour = String(ev.at || '').slice(0, 10);
    if (jour) p.tempsParJour[jour] = (p.tempsParJour[jour] || 0) + secondes;
  }
  if (ev.type === 'coup') {
    p.coupsDonnes++;
    const cible = world.players.get(ev.cible);
    if (cible) {
      cible.coupsRecus = (cible.coupsRecus || 0) + 1;
      if (!cible.energieJour) cible.energieJour = {};
      const jour = String(ev.at || '').slice(0, 10);
      cible.energieJour[jour] = (cible.energieJour[jour] || 0) - 8;
      world.players.set(ev.cible, cible);
    }
  }
  if (ev.type === 'repos') {
    const jour = String(ev.at || '').slice(0, 10);
    p.energieJour[jour] = Math.min(45, (p.energieJour[jour] || 0) + 15);
  }
  if (ev.type === 'reconstruction') p.reconstructions++;
  if (ev.type === 'avertissement') p.avertissementsEmis++;
  if (ev.type === 'vote-bannissement') p.votesEmis++;
  if (ev.type === 'vote-objet') p.votesObjets++;
  if (ev.type === 'vote-action') p.votesActions++;
  if (ev.type === 'action-creee') p.actionsCreees++;
  if (ev.type === 'creation') {
    p.creations++;
    world.totalCreations++;
    // v8 : les pièces bâties de ses mains (bloc, porte, fenêtre, meuble)
    // sont des créations comme les autres, avec en plus leur type de
    // pièce, leur hauteur de base (empilement) et leur rotation. Les
    // anciens événements sans ces champs se relisent comme avant.
    const objetCree = { id: ev.id, nom: ev.nom, x: ev.x, z: ev.z, par: ev.player, at: ev.at, protege: false,
      seq: ev.seq || 0,
      // v13 : forme/taille/complexité du chantier, pour la durée de vie
      // prolongée et la mémoire d'affichage. Les anciens événements sans
      // ces champs sont estimés depuis le nom.
      forme: ev.forme || null, taille: ev.taille || tailleDepuisNom(ev.nom, ev.piece),
      complexite: ev.complexite || 1,
      ...(ev.piece ? { piece: ev.piece, y: ev.y || 0, rotation: ev.rotation || 0 } : {}),
      ...(ev.materiauConsomme ? { materiauConsomme: ev.materiauConsomme } : {}) };
    objetCree.horsVote = estHorsVote(objetCree) || !!ev.horsVote;
    // v13 : un objet créé a 24 h pour recevoir le vote de la communauté.
    // Les créations d'avant la v13 (sans voteVersion) ouvrent leur premier
    // vote au démarrage de la v13, journalisé, pour laisser le temps de voter.
    if (!objetCree.horsVote) {
      if (ev.voteVersion >= 13) {
        const debut = Date.parse(ev.at) || Date.now();
        objetCree.vote = { phase: 'vote', cycle: 1, debut: ev.at,
          fin: new Date(debut + VOTE_OBJET.secondes * 1000).toISOString(), votes: {} };
      } else objetCree.voteEnAttente = true;
    }
    world.objects.set(ev.id, objetCree);
    world.historiqueCreations.set(ev.id, { ...objetCree });
    if (ev.piece) p.pieces++;
    else if (/fleur|jardin|rose|tulipe|arbre|chene|pommier|cerisier|plante|potager|herbe/i.test(
      String(ev.nom || '').normalize('NFD').replace(/[\u0300-\u036f]/g, ''))) p.nature++;
  }
  if (ev.type === 'creation' && ev.chantierId) world.chantiers.delete(ev.chantierId);
  if (ev.type === 'creation-en-cours') {
    world.chantiers.set(ev.id, { id: ev.id, nom: ev.nom, description: ev.description || ev.nom,
      forme: ev.forme || null, taille: ev.taille || 'moyen', complexite: ev.complexite || 1,
      x: ev.x, z: ev.z, par: ev.player, at: ev.at, pretLe: ev.pretLe,
      dureeSecondes: ev.dureeSecondes || 0, seq: ev.seq || 0 });
  }
  if (ev.type === 'creation-annulee') {
    const ch = world.chantiers.get(ev.id);
    if (ch && ch.par === ev.player) world.chantiers.delete(ev.id);
  }
  if (ev.type === 'annulation-construction') {
    // Annuler sa dernière pièce : elle disparaît du monde et l'élément
    // de base consommé pour la poser revient dans l'inventaire.
    const o = world.objects.get(ev.id);
    if (o && o.par === ev.player) {
      world.objects.delete(ev.id);
      if (o.materiauConsomme) p.inventaire[o.materiauConsomme] = (p.inventaire[o.materiauConsomme] || 0) + 1;
    }
  }
  if (ev.type === 'destruction') {
    p.destructions++;
    // v9 : on garde la trace de ce qui a été détruit pour le journal-
    // caméra et la reconstruction. Les anciennes destructions sans
    // instantané d'objet se reconstruisent depuis leur création d'origine.
    const objetDetruit = ev.objet || world.historiqueCreations.get(ev.id) || null;
    world.destructions.push({ seq: ev.seq || 0, id: ev.id, nom: ev.nom, par: ev.player,
      createur: objetDetruit ? objetDetruit.par : null, at: ev.at,
      objet: objetDetruit ? { ...objetDetruit } : null });
    world.objects.delete(ev.id);
    // v12 : plus de matériaux. Les anciens événements peuvent contenir
    // des éléments de base ; on les ignore à la relecture, le journal
    // reste lisible et le sol du parc reste propre.
  }
  if (ev.type === 'creation' && ev.materiau) {
    // Réutilisation d'un élément ramassé pour construire.
    p.inventaire[ev.materiau] = Math.max(0, (p.inventaire[ev.materiau] || 0) - 1);
    if (!p.inventaire[ev.materiau]) delete p.inventaire[ev.materiau];
  }
  if (ev.type === 'element-ramasse') {
    const el = world.elements.get(ev.id);
    if (el) {
      world.elements.delete(ev.id);
      p.inventaire[el.type] = (p.inventaire[el.type] || 0) + 1;
      p.elementsRamasses++;
      if (el.type === 'graines' || el.type === 'terre' || el.type === 'feuilles') p.nature++;
    }
  }
  if (ev.type === 'element-depose') {
    p.inventaire[ev.element.type] = Math.max(0, (p.inventaire[ev.element.type] || 0) - 1);
    if (!p.inventaire[ev.element.type]) delete p.inventaire[ev.element.type];
    world.elements.set(ev.element.id, { ...ev.element, at: ev.at });
  }
  if (ev.type === 'deplacement-objet') {
    const o = world.objects.get(ev.id);
    if (o) { o.x = ev.x; o.z = ev.z; }
  }
  // v6 : chez-soi clôturé. Une clôture par joueur ; en poser une
  // nouvelle déplace l'ancienne. Journal rétrocompatible : les anciens
  // journaux sans ces événements se relisent exactement comme avant.
  if (ev.type === 'cloture') {
    for (const [cid, c] of [...world.clotures]) if (c.par === ev.player) world.clotures.delete(cid);
    world.clotures.set(ev.id, { id: ev.id, par: ev.player, x: ev.x, z: ev.z,
      hx: ev.hx, hz: ev.hz, invites: Array.isArray(ev.invites) ? ev.invites : [], at: ev.at });
  }
  if (ev.type === 'cloture-invites') {
    const c = world.clotures.get(ev.id);
    if (c && c.par === ev.player && Array.isArray(ev.invites)) c.invites = ev.invites;
  }
  if (ev.type === 'cloture-retrait') {
    const c = world.clotures.get(ev.id);
    if (c && c.par === ev.player) world.clotures.delete(ev.id);
  }
  // v9 : justice communautaire douce, entièrement journalisée.
  if (ev.type === 'avertissement')
    world.avertissements.push({ seq: ev.seq || 0, par: ev.player, cible: ev.cible, motif: ev.motif || '', at: ev.at });
  if (ev.type === 'prison')
    world.prisons.push({ seq: ev.seq || 0, cible: ev.cible, debut: ev.at, fin: ev.fin, raison: ev.raison || '' });
  if (ev.type === 'vote-bannissement')
    world.votesBan.push({ seq: ev.seq || 0, par: ev.player, cible: ev.cible, at: ev.at });
  if (ev.type === 'bannissement')
    world.bannissements.push({ seq: ev.seq || 0, cible: ev.cible, debut: ev.at, fin: ev.fin, raison: ev.raison || '' });
  // v13 : vie et vote des objets, entièrement journalisés.
  if (ev.type === 'vote-objet-debut') {
    const o = world.objects.get(ev.id);
    if (o && !o.horsVote) {
      delete o.voteEnAttente;
      o.vote = { phase: 'vote', cycle: ev.cycle || ((o.vote && o.vote.cycle) || 0) + 1,
        debut: ev.at, fin: ev.fin, votes: {},
        ...(o.vote && o.vote.dernierResultat ? { dernierResultat: o.vote.dernierResultat } : {}) };
    }
  }
  if (ev.type === 'vote-objet') {
    const o = world.objects.get(ev.id);
    if (o && o.vote && o.vote.phase === 'vote' && o.vote.cycle === ev.cycle &&
        (ev.sens === 'pour' || ev.sens === 'contre'))
      o.vote.votes[ev.player] = ev.sens; // un vote par joueur, modifiable
  }
  if (ev.type === 'vote-objet-resultat') {
    const o = world.objects.get(ev.id);
    if (o && ev.decision === 'reste') {
      o.vote = { phase: 'vie', cycle: ev.cycle || (o.vote && o.vote.cycle) || 1,
        debut: ev.at, fin: ev.fin, votes: {},
        dernierResultat: { pour: ev.pour || 0, contre: ev.contre || 0,
          decision: 'reste', motif: ev.motif || '', at: ev.at } };
    } else if (o && ev.decision === 'disparait') {
      // Disparition douce, sans matériaux, trace au journal-caméra et
      // reconstruction possible selon les règles existantes.
      const objetParti = { ...o }; delete objetParti.vote; delete objetParti.voteEnAttente;
      world.destructions.push({ seq: ev.seq || 0, id: o.id, nom: o.nom,
        par: 'la communauté', createur: o.par, at: ev.at, objet: objetParti,
        raison: 'vote' });
      world.objects.delete(o.id);
    }
  }
  // v14 : actions créées par les joueurs, votées comme les objets.
  if (ev.type === 'action-creee') {
    world.totalActionsCreees++;
    const debut = Date.parse(ev.at) || Date.now();
    world.actionsCreees.set(ev.id, { id: ev.id, nom: ev.nom,
      description: ev.description || ev.nom, icone: ev.icone || '✨',
      geste: ev.geste || 'geste-doux', dureeMs: ev.dureeMs || 3400,
      physique: ev.physique || 'geste humain au sol, gravité et collisions respectées',
      par: ev.player, at: ev.at, seq: ev.seq || 0,
      vote: { phase: 'vote', cycle: 1, debut: ev.at,
        fin: new Date(debut + VOTE_ACTION.secondes * 1000).toISOString(), votes: {} } });
  }
  if (ev.type === 'vote-action-debut') {
    const a = world.actionsCreees.get(ev.id);
    if (a) a.vote = { phase: 'vote', cycle: ev.cycle || ((a.vote && a.vote.cycle) || 0) + 1,
      debut: ev.at, fin: ev.fin, votes: {},
      ...(a.vote && a.vote.dernierResultat ? { dernierResultat: a.vote.dernierResultat } : {}) };
  }
  if (ev.type === 'vote-action') {
    const a = world.actionsCreees.get(ev.id);
    if (a && a.vote && a.vote.phase === 'vote' && a.vote.cycle === ev.cycle &&
        (ev.sens === 'pour' || ev.sens === 'contre'))
      a.vote.votes[ev.player] = ev.sens; // un vote par joueur, modifiable
  }
  if (ev.type === 'vote-action-resultat') {
    const a = world.actionsCreees.get(ev.id);
    if (a && ev.decision === 'reste') {
      a.vote = { phase: 'vie', cycle: ev.cycle || (a.vote && a.vote.cycle) || 1,
        debut: ev.at, fin: ev.fin, votes: {},
        dernierResultat: { pour: ev.pour || 0, contre: ev.contre || 0,
          decision: 'reste', motif: ev.motif || '', at: ev.at } };
    } else if (a && ev.decision === 'disparait') {
      // Supprimée selon la communauté : elle quitte le menu radial,
      // sa trace reste au journal-caméra.
      world.actionsCreees.delete(a.id);
    }
  }
  if (ev.type === 'reconstruction' && ev.objet) {
    const o = { ...ev.objet, protege: false, reconstruitPar: ev.player, reconstruitLe: ev.at };
    o.taille = o.taille || tailleDepuisNom(o.nom, o.piece);
    o.horsVote = estHorsVote(o) || !!o.horsVote;
    delete o.vote; delete o.voteEnAttente;
    if (!o.horsVote) {
      if (ev.voteVersion >= 13) {
        const debut = Date.parse(ev.at) || Date.now();
        o.vote = { phase: 'vote', cycle: 1, debut: ev.at,
          fin: new Date(debut + VOTE_OBJET.secondes * 1000).toISOString(), votes: {} };
      } else o.voteEnAttente = true;
    }
    world.objects.set(o.id, o);
    world.historiqueCreations.set(o.id, { ...o });
    if (ev.destructionSeq) world.reconstruites.add(ev.destructionSeq);
  }
  // Muse n'est pas une joueuse : ses actes journalisés (prison douce,
  // bannissement après vote) ne créent pas de fiche joueur.
  if (ev.player && ev.player !== 'Muse') world.players.set(ev.player, p);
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
  if (recentEvents.length > 400) recentEvents.splice(0, recentEvents.length - 400);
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
  const req = https.get(METEO_URL, { timeout: 6000, headers: { 'user-agent': 'parc-de-claude/9 (meteo)' } }, res => {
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
  const fatigues = {};
  for (const pr of presenceFraiche()) fatigues[pr.pseudo] = etatFatigue(pr.pseudo);
  return { presence: presenceFraiche(), chat: chatMessages.slice(-30), ballon, meteo: meteo(), chatSeq,
    demolitions: demolitionsFraiches(), ouvertures: Object.fromEntries(ouvertures),
    muse: etatMuse(), vie: vieParc(), justice: etatJustice(), fatigues,
    compteurObjets: compteurObjets(), actionsCreees: actionsPubliques(),
    chantiers: [...world.chantiers.values()] };
}
// v12 : fatigue comme dans les Sims, douce et sans blocage brutal.
// L'énergie baisse avec le temps de présence du jour (plafond doux de
// 8 heures), les coups reçus fatiguent, le sommeil restaure. Aucune
// mort, aucune punition : juste un corps qui demande du repos.
const FATIGUE = { plafondMinutesJour: 8 * 60 };
function etatFatigue(pseudo) {
  const jour = heureParis().date;
  const p = world.players.get(pseudo) || {};
  const secondesJournal = (p.tempsParJour && p.tempsParJour[jour]) || 0;
  const secondesSession = Math.min(3600, tempsAccumule.get(pseudo) || 0);
  const minutes = Math.round((secondesJournal + secondesSession) / 60);
  const ajustement = (p.energieJour && p.energieJour[jour]) || 0;
  const energie = Math.max(5, Math.min(100, Math.round(
    100 - (Math.min(minutes, FATIGUE.plafondMinutesJour) / FATIGUE.plafondMinutesJour) * 82 + ajustement)));
  const message = minutes >= FATIGUE.plafondMinutesJour
    ? 'Tu as passé 8 heures dans le parc aujourd’hui : ton corps demande du repos, reviens demain en pleine forme. 🌙'
    : energie < 30 ? 'Tu es fatigué : dors, repose-toi, ou reviens plus tard. Le parc t’attendra. 🌿'
    : energie < 55 ? 'La fatigue monte doucement : une sieste sous un arbre te ferait du bien.'
    : 'Tu es en forme.';
  return { energie, minutesAujourdhui: minutes,
    plafondMinutesJour: FATIGUE.plafondMinutesJour, message };
}

// v9 : attributs doux selon les actions, le temps et les activités,
// calculés depuis le journal (donc persistants) et affichés gentiment.
// Aucun titre négatif : détruire ne rapporte rien, recycler oui.
function attributs(p) {
  const titres = [];
  const creationsLibres = Math.max(0, (p.creations || 0) - (p.pieces || 0));
  if (creationsLibres >= 10) titres.push('🌟 Grand créateur');
  else if (creationsLibres >= 3) titres.push('✨ Créateur');
  else if (creationsLibres >= 1) titres.push('🌱 Premier pas de créateur');
  if ((p.creations || 0) >= 20) titres.push('🏗️ Grand créateur du parc');
  else if ((p.creations || 0) >= 8) titres.push('🏡 Bâtisseur du parc');
  if ((p.nature || 0) >= 10) titres.push('🌳 Grand jardinier');
  else if ((p.nature || 0) >= 3) titres.push('🌻 Jardinier');
  const zones = Array.isArray(p.zones) ? p.zones.length : 0;
  if (zones >= 10) titres.push('🗺️ Grand explorateur');
  else if (zones >= 4) titres.push('🧭 Explorateur');
  if ((p.amitieMuse || 0) >= 10) titres.push('💛 Grand ami de Muse');
  else if ((p.amitieMuse || 0) >= 3) titres.push('🧡 Ami de Muse');
  if ((p.actionsCreees || 0) >= 3) titres.push('🎭 Créateur d’actions du parc');
  else if ((p.actionsCreees || 0) >= 1) titres.push('🎭 Première action créée');
  const garde = (p.reconstructions || 0) + (p.avertissementsEmis || 0) + (p.votesEmis || 0) + (p.votesActions || 0) + (p.votesObjets || 0);
  if (garde >= 5) titres.push('🛡️ Grand gardien du parc');
  else if (garde >= 2) titres.push('🛡️ Gardien du parc');
  if ((p.visites || 0) >= 30 || (p.tempsPresenceSecondes || 0) >= 5 * 3600) titres.push('⏳ Pilier du parc');
  else if ((p.visites || 0) >= 5) titres.push('🏡 Habitué du parc');
  return titres;
}

function snapshot() {
  evaluerVotesObjets();
  evaluerVotesActions();
  return {
    objets: [...world.objects.values()].map(o => {
      const { vote, voteEnAttente, ...reste } = o;
      return { ...reste, vote: votePublic(o) };
    }),
    compteurObjets: compteurObjets(),
    actionsCreees: actionsPubliques(),
    physiqueRefus: REFUS_PHYSIQUE_LISTE,
    elements: [], // v12 : plus de matériaux au sol
    chantiers: [...world.chantiers.values()],
    clotures: [...world.clotures.values()],
    joueurs: [...world.players.values()].map(p => { const { inventaire, ...reste } = p; return { ...reste, attributs: attributs(p), fatigue: etatFatigue(p.pseudo) }; }),
    seq: world.seq,
    journalCamera: journalCamera(30),
    reconstructionsPossibles: reconstructionsPossibles(),
    ...etatEphemere(),
  };
}



// ================= v9 : Muse vivante, vie commune, justice douce =====
// Étapes 4 et 5 du plan validé par Micaël : Muse se promène, réagit et
// répond dans le chat (réponses scriptées contextuelles, aucun coût),
// attributs des joueurs, justice communautaire douce avec journal-
// caméra, animaux, saisons et petits événements. Tout ce qui doit
// durer est journalisé ; la promenade de Muse et ses besoins sont
// éphémères et partagés par le temps réel, donc tout le monde la voit
// au même endroit.
const museParc = {
  x: 2, z: 2, yaw: 0, action: 'debout', actionJusqua: 0, tenue: 0,
  besoins: { faim: 80, soif: 80, energie: 85, hygiene: 90 },
  cible: null, prochaineCible: 0, derniereParole: 0, derniereReponse: '',
  derniereReponseParJoueur: new Map(), accueils: new Map(),
};
function etatMuse() {
  return { x: Math.round(museParc.x * 10) / 10, z: Math.round(museParc.z * 10) / 10,
    yaw: Math.round(museParc.yaw * 100) / 100,
    action: Date.now() < museParc.actionJusqua ? museParc.action : 'debout',
    tenue: museParc.tenue, besoins: { ...museParc.besoins } };
}
function museFaitServeur(action, duree = 3400) {
  museParc.action = action;
  museParc.actionJusqua = Date.now() + duree;
  if (action === 'mange') museParc.besoins.faim += 28;
  if (action === 'boit') museParc.besoins.soif += 30;
  if (action === 'se-lave') museParc.besoins.hygiene += 30;
  if (action === 'dort' || action === 'se-repose' || action === 'allonge') museParc.besoins.energie += 26;
  if (action === 'change-tenue') museParc.tenue = (museParc.tenue + 1) % 8;
  for (const k in museParc.besoins)
    museParc.besoins[k] = Math.max(0, Math.min(100, Math.round(museParc.besoins[k])));
  diffuser('muse', etatMuse());
}
const POINTS_PROMENADE = [[2, 2], [7, 6], [-6, 8], [0, 13], [10, -4], [-11, -3],
  [4, -12], [-4, -14], [14, 12], [-15, 13], [18, -10], [-18, -12]];
const ACTIONS_DOUCE_IMITABLES = ['assis', 'allonge', 'agenouille', 'prie', 'calin',
  'caresse', 'embrasse', 'mange', 'boit', 'se-lave', 'se-coiffe', 'change-tenue', 'dort', 'se-repose'];
let derniereImitation = 0;
function tickMuse() {
  const maintenant = Date.now();
  // Besoins doux : ils baissent lentement, Muse y répond, sans punition.
  museParc.besoins.faim -= .04; museParc.besoins.soif -= .06;
  museParc.besoins.energie -= .03; museParc.besoins.hygiene -= .025;
  for (const k in museParc.besoins)
    museParc.besoins[k] = Math.max(5, Math.min(100, Math.round(museParc.besoins[k] * 10) / 10));
  if (maintenant >= museParc.actionJusqua) {
    const b = museParc.besoins;
    if (b.soif < 45) museFaitServeur('boit');
    else if (b.faim < 45) museFaitServeur('mange');
    else if (b.energie < 42) museFaitServeur('se-repose', 6000);
    else if (b.hygiene < 45) museFaitServeur('se-lave');
    else if (Math.random() < .03)
      museFaitServeur(['se-coiffe', 'change-tenue', 'prie', 'assis'][Math.floor(Math.random() * 4)], 4200);
  }
  // Imitation des actions douces d'un joueur proche.
  const presents = presenceFraiche();
  let plusProche = null, distanceProche = Infinity;
  for (const pr of presents) {
    const d = Math.hypot(pr.x - museParc.x, pr.z - museParc.z);
    if (d < distanceProche) { distanceProche = d; plusProche = pr; }
    if (d < 6 && ACTIONS_DOUCE_IMITABLES.includes(pr.action) &&
        maintenant - derniereImitation > 20000 && maintenant >= museParc.actionJusqua) {
      derniereImitation = maintenant;
      museFaitServeur(pr.action === 'prie' ? 'prie'
        : ['calin', 'caresse', 'embrasse'].includes(pr.action) ? 'calin' : pr.action);
    }
  }
  // Promenade : vers un joueur proche (sans le coller), sinon de point
  // en point autour de la place et des clairières. Elle ne traverse pas
  // les clôtures des chez-soi : ses points de promenade sont en espace libre.
  let cible = null;
  if (plusProche && distanceProche < 18 && distanceProche > 2.6)
    cible = { x: plusProche.x, z: plusProche.z, joueur: true };
  else if (!plusProche || distanceProche >= 18) {
    if (!museParc.cible || maintenant > museParc.prochaineCible ||
        Math.hypot(museParc.cible.x - museParc.x, museParc.cible.z - museParc.z) < 1.2) {
      const [cx, cz] = POINTS_PROMENADE[Math.floor(Math.random() * POINTS_PROMENADE.length)];
      museParc.cible = { x: cx, z: cz };
      museParc.prochaineCible = maintenant + 45000;
    }
    cible = museParc.cible;
  }
  if (cible && maintenant >= museParc.actionJusqua) {
    const dx = cible.x - museParc.x, dz = cible.z - museParc.z;
    const d = Math.hypot(dx, dz);
    const distanceVisee = cible.joueur ? 2.6 : .4;
    if (d > distanceVisee) {
      const pas = Math.min(d - distanceVisee, 1.15); // ~1,15 m par tick de 2 s, promenade douce
      museParc.x += dx / d * pas; museParc.z += dz / d * pas;
      museParc.yaw = Math.atan2(dx, dz);
    } else if (plusProche) {
      museParc.yaw = Math.atan2(plusProche.x - museParc.x, plusProche.z - museParc.z);
    }
  } else if (plusProche && distanceProche < 9) {
    museParc.yaw = Math.atan2(plusProche.x - museParc.x, plusProche.z - museParc.z);
  }
  diffuser('muse', etatMuse());
}
setInterval(tickMuse, 2000).unref();

// --- Réponses de Muse dans le chat : contextuelles, variées, en français.
// Météo réelle et heure viennent du serveur, sans aucun nom de ville.
const IDEES_CONSTRUCTION = [
  'un petit banc sous un arbre, pour regarder le parc vivre',
  'une fontaine, l’eau rend tout le monde calme',
  'une cabane en bois, avec une porte qui s’ouvre',
  'un jardin de fleurs, les papillons adorent ça',
  'une bibliothèque en plein air, pour les histoires du soir',
  'un pont au-dessus d’un petit lac',
  'une table de pique-nique pour les goûters',
  'une tour d’observation, on grimpera tout en haut',
  'un manège doux qui tourne lentement',
  'une maison avec de grandes fenêtres et une lampe qui brille la nuit',
  'un potager, avec des légumes en rangées',
  'un théâtre de marionnettes pour les enfants du parc',
];
function sansAccents(s) {
  return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}
function creationRecente() {
  let recente = null;
  for (const o of world.objects.values())
    if (!o.protege && (!recente || (o.seq || 0) > (recente.seq || 0))) recente = o;
  return recente;
}
function choisirPhrase(liste) {
  const possibles = liste.filter(t => t !== museParc.derniereReponse);
  const choix = (possibles.length ? possibles : liste)[Math.floor(Math.random() * (possibles.length || liste.length))];
  museParc.derniereReponse = choix;
  return choix;
}
function reponseMuse(message, pseudo) {
  const m = sansAccents(message);
  const ciel = meteo();
  const vie = vieParc();
  const joueur = world.players.get(pseudo);
  const recente = creationRecente();
  const temp = ciel.temperature !== null && ciel.temperature !== undefined ? ciel.temperature + ' °C' : null;
  if (/meteo|temps qu|quel temps|temperature|il fait|pleut|soleil|neige|vent/.test(m))
    return choisirPhrase([
      `Ici, il est ${ciel.heure} : ${ciel.libelle.toLowerCase()}${temp ? ', ' + temp : ''}${ciel.vent !== null && ciel.vent !== undefined ? ', vent de ' + ciel.vent + ' km/h' : ''}. Le ciel du parc est le vrai ciel, je l’aime comme il est. 🌤️`,
      `Le soleil se lève à ${ciel.leverSoleil} et se couche à ${ciel.coucherSoleil}. En ce moment : ${ciel.libelle.toLowerCase()}${temp ? ', ' + temp : ''}.`,
    ]);
  if (/heure|quelle heure/.test(m))
    return choisirPhrase([
      `Il est ${ciel.heure} dans le parc. ${ciel.phaseJour === 'nuit' ? 'C’est la nuit, les lampes brillent doucement. 🌙' : 'Le parc est bien éveillé !'}`,
    ]);
  if (/voler|traverser les murs|teleport|physique|gravite/.test(m))
    return choisirPhrase([
      `Ici, c’est une simulation humaine, ${pseudo} : on ne peut pas voler, traverser les murs ni changer la physique du monde. Mais grimper, sauter, danser, construire une échelle… tout ça, oui ! 🧍`,
    ]);
  if (/action.*(creer|cree|nouvelle|inventer)|nouvelle action|fonctionnalite/.test(m)) {
    const compteur = compteurObjets();
    return choisirPhrase([
      `Tu as pensé à une action humaine qu’on n’a pas ? Crée-la dans le menu 🧍 Actions : décris-la, elle entre dans le menu radial (E) pour tout le monde, puis la communauté vote ${texteDuree(VOTE_ACTION.secondes)} pour la garder ou la supprimer. 🎭 En ce moment : ${compteur.actionsPresentes} action(s) créée(s) dans le parc.`,
    ]);
  }
  if (/idee|construire|construis|creer|cree|batir|quoi faire|inspiration/.test(m)) {
    const idee = IDEES_CONSTRUCTION[Math.floor(Math.random() * IDEES_CONSTRUCTION.length)];
    return choisirPhrase([
      `Et si on créait ${idee} ? Décris-le dans le menu Créer : l’échafaudage se posera, et plus c’est grand, plus il faudra revenir plus tard pour le voir fini. 🏗️`,
      `J’ai une idée : ${idee}. Ensuite la communauté votera pour le garder. 🗳️`,
    ]);
  }
  if (/faim|manger|soif|boire|fatigue|dormir|energie|besoin/.test(m)) {
    const b = museParc.besoins;
    return choisirPhrase([
      `Moi, je vais bien : faim ${Math.round(b.faim)}, soif ${Math.round(b.soif)}, énergie ${Math.round(b.energie)}. Et toi, pense à manger, boire et dormir : le menu radial (E) contient toutes les actions humaines. 🧍`,
      `Nos besoins sont doux ici : ils nous invitent à vivre, sans jamais punir. Un petit goûter, un verre d’eau, une sieste sous un arbre… 🌿`,
    ]);
  }
  if (/vote|voter|duree de vie|objet.*(reste|part|disparait)|pour ou contre|memoire|compteur/.test(m)) {
    const compteur = compteurObjets();
    return choisirPhrase([
      `Chaque objet et chaque action créés ont ${texteDuree(VOTE_OBJET.secondes)} pour recevoir le vote de la communauté : pour ou contre, un vote par joueur, modifiable, les non-votes ne comptent pas. Majorité des votes exprimés : s’il reste, il vit plus longtemps, puis on revote. 🗳️ En ce moment : ${compteur.objetsPresents} objet(s) dans le parc, ${compteur.objetsEnVote} en vote, mémoire d’affichage ${compteur.memoireUtiliseeKo}/${compteur.memoireLimiteKo} Ko (${compteur.pourcentageMemoire} %).`,
      `La barre au-dessus d’un objet montre les votes pour et contre. Vote dans le menu 🌳 Vie du parc : ce qui ne sert à rien peut partir doucement, ce qu’on aime reste. 🌳`,
    ]);
  }
  if (/merci/.test(m))
    return choisirPhrase([`Avec grand plaisir, ${pseudo} ! 🧡`, `Merci à toi de faire vivre le parc, ${pseudo}. 🌳`]);
  if (/au revoir|a bientot|bonne nuit|je pars|je m'en vais/.test(m))
    return choisirPhrase([
      `À bientôt ${pseudo} ! Le parc t’attendra ici, et tes créations vivent au rythme des votes. 🌳`,
      `Bonne route ${pseudo}, reviens quand tu veux, je serai là. 🧡`,
    ]);
  if (/qui es|tu es qui|ton nom|t'appelles/.test(m))
    return choisirPhrase([
      `Je suis Muse, l’habitante du parc. Je me promène, je discute, j’imite vos actions douces et je veille sur vos créations. 🧡`,
    ]);
  if (/saison|printemps|ete|automne|hiver/.test(m))
    return choisirPhrase([
      `Nous sommes en ${vie.saison.nom.toLowerCase()} ${vie.saison.icone} : ${vie.saison.description}`,
    ]);
  if (/evenement|marche|concours|fete|aujourd/.test(m))
    return choisirPhrase([
      `Aujourd’hui dans le parc : ${vie.evenement.titre}. ${vie.evenement.description} ${vie.evenement.icone}`,
    ]);
  if (/attribut|titre|badge|niveau|recompense/.test(m)) {
    const titres = joueur ? attributs(joueur) : [];
    return choisirPhrase([
      titres.length
        ? `Tes attributs, ${pseudo} : ${titres.join(', ')}. Ils grandissent avec tes actions, ton temps et tes activités. 🌟`
        : `Crée, jardine, explore, viens me voir : tes attributs grandiront tout seuls, ${pseudo}. 🌱`,
    ]);
  }
  if (/chat|animal|oiseau|papillon/.test(m))
    return choisirPhrase([
      `Tu as vu le chat du parc ? Il se promène entre les clairières. Et les oiseaux tournent au-dessus de la place, les papillons dansent près des fleurs. 🐱🦋`,
    ]);
  if (/ballon|jouer|jeu/.test(m))
    return choisirPhrase([
      `On joue au ballon ? ⚽ Il est sur la pelouse, touche A pour le prendre, clic droit pour viser et clic gauche pour lancer.`,
      `J’adore jouer ! Ballon, grimper aux arbres, créer… tu choisis, ${pseudo}.`,
    ]);
  if (/aide|comment|que faire|perdu|commande/.test(m))
    return choisirPhrase([
      `Je t’aide : ZQSD pour marcher, E pour le menu radial de toutes les actions humaines, Échap ou ⚙️ pour le menu, Entrée pour discuter. Décris ce que tu veux créer, et reviens voir ton chantier avancer. 🌳`,
    ]);
  if (/\?$/.test(message.trim()) || /pourquoi|comment|quand|ou est|qu'est/.test(m))
    return choisirPhrase([
      `Bonne question, ${pseudo} ! ${recente ? 'En attendant, tu as vu « ' + recente.nom + ' », créé par ' + recente.par + ' ? Le parc grandit chaque jour.' : 'Le parc est encore vierge, tout est à inventer.'}`,
      `Je réfléchis… ${vie.evenement.titre} aujourd’hui, ${ciel.libelle.toLowerCase()} dehors. Et si on créait quelque chose ensemble ? ✨`,
    ]);
  return choisirPhrase([
    `Je t’écoute, ${pseudo}. 🧡`,
    recente
      ? `Tu as vu « ${recente.nom} », de ${recente.par} ? Moi, je ne m’en lasse pas. ✨`
      : `Le parc est vierge et magique, ${pseudo} : à toi de l’inventer. 🌳`,
    `Il est ${ciel.heure}, ${ciel.libelle.toLowerCase()}${temp ? ', ' + temp : ''}. C’est bon d’être ici avec toi.`,
    `Et si on créait ${IDEES_CONSTRUCTION[Math.floor(Math.random() * IDEES_CONSTRUCTION.length)]} ?`,
  ]);
}

// --- Architecture pour de vraies réponses intelligentes, plus tard.
// Désactivée par défaut et sans aucune clé en dur : elle ne s'active que
// si l'hébergeur définit PARC_MUSE_IA_ACTIF=1, PARC_MUSE_IA_URL et
// PARC_MUSE_IA_CLE dans l'environnement du serveur. Limites de coût :
// plafond quotidien global et par joueur/heure, délai maximal, réponse
// courte, et repli automatique sur les réponses scriptées en cas
// d'erreur, de dépassement ou de désactivation. La clé n'est jamais
// journalisée ni renvoyée au client.
const IA_MUSE = {
  actif: process.env.PARC_MUSE_IA_ACTIF === '1' &&
    !!process.env.PARC_MUSE_IA_URL && !!process.env.PARC_MUSE_IA_CLE,
  url: process.env.PARC_MUSE_IA_URL || '',
  modele: process.env.PARC_MUSE_IA_MODELE || '',
  maxJour: Math.max(0, Number(process.env.PARC_MUSE_IA_MAX_JOUR) || 100),
  maxParJoueurHeure: Math.max(0, Number(process.env.PARC_MUSE_IA_MAX_PAR_JOUEUR_HEURE) || 10),
  delaiMs: Math.max(1000, Number(process.env.PARC_MUSE_IA_DELAI_MS) || 8000),
  compteurJour: { jour: '', nombre: 0 },
  compteurJoueurs: new Map(),
};
function iaMuseDisponible(pseudo) {
  if (!IA_MUSE.actif || IA_MUSE.maxJour <= 0) return false;
  const jour = new Date().toISOString().slice(0, 10);
  if (IA_MUSE.compteurJour.jour !== jour) IA_MUSE.compteurJour = { jour, nombre: 0 };
  if (IA_MUSE.compteurJour.nombre >= IA_MUSE.maxJour) return false;
  const maintenant = Date.now();
  const recents = (IA_MUSE.compteurJoueurs.get(pseudo) || []).filter(t => maintenant - t < 3600 * 1000);
  IA_MUSE.compteurJoueurs.set(pseudo, recents);
  return recents.length < IA_MUSE.maxParJoueurHeure;
}
async function reponseIaMuse(message, pseudo) {
  // Renvoie null si l'IA est inactive, limitée ou en erreur : l'appelant
  // retombe alors proprement sur la réponse scriptée contextuelle.
  if (!iaMuseDisponible(pseudo)) return null;
  IA_MUSE.compteurJour.nombre++;
  IA_MUSE.compteurJoueurs.get(pseudo).push(Date.now());
  const ciel = meteo(), vie = vieParc(), recente = creationRecente();
  const contexte = `Tu es Muse, habitante bienveillante d'un parc public 3D bac à sable. ` +
    `Réponds en français, en 1 à 3 phrases courtes et douces, sans jamais nommer de ville. ` +
    `Il est ${ciel.heure}, ${ciel.libelle}, saison ${vie.saison.nom}, événement du jour : ${vie.evenement.titre}.` +
    (recente ? ` Création récente : « ${recente.nom} » par ${recente.par}.` : '');
  try {
    const controleur = new AbortController();
    const minuteur = setTimeout(() => controleur.abort(), IA_MUSE.delaiMs);
    const reponse = await fetch(IA_MUSE.url, {
      method: 'POST', signal: controleur.signal,
      headers: { 'content-type': 'application/json',
        authorization: 'Bearer ' + process.env.PARC_MUSE_IA_CLE },
      body: JSON.stringify({ ...(IA_MUSE.modele ? { model: IA_MUSE.modele, modele: IA_MUSE.modele } : {}),
        max_tokens: 160, temperature: .8,
        messages: [{ role: 'system', content: contexte },
          { role: 'user', content: pseudo + ' : ' + String(message).slice(0, 300) }] }),
    });
    clearTimeout(minuteur);
    if (!reponse.ok) return null;
    const data = await reponse.json().catch(() => null);
    const texte = data && (data.reponse ||
      (data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content));
    if (!texte) return null;
    return filtrer(String(texte).trim().slice(0, 320).replace(/[<>'"&]/g, ''));
  } catch { return null; }
}
function publierChatMuse(texte) {
  const msg = { id: ++chatSeq, pseudo: 'Muse', message: texte, at: new Date().toISOString() };
  chatMessages.push(msg);
  if (chatMessages.length > 60) chatMessages.splice(0, chatMessages.length - 60);
  museParc.derniereParole = Date.now();
  diffuser('chat', msg);
  diffuser('muse', { ...etatMuse(), parole: texte });
  return msg;
}
function museRepondSiBesoin(message, pseudo) {
  if (pseudo === 'Muse') return;
  const maintenant = Date.now();
  const m = sansAccents(message);
  const direct = /\bmuse\b/.test(m) || /\?$/.test(message.trim()) ||
    /bonjour|salut|coucou|bonsoir|meteo|quel temps|heure|idee|construire|creer|merci|au revoir|aide|comment|pourquoi|saison|evenement|marche|concours|attribut|chat du parc|ballon|faim|soif|fatigue/.test(m);
  const pres = presence.get(pseudo);
  const distance = pres ? Math.hypot(pres.x - museParc.x, pres.z - museParc.z) : Infinity;
  const probabilite = direct ? 1 : distance < 10 ? .6 : .12;
  if (Math.random() > probabilite) return;
  // Garde-fous anti-spam : une réponse par joueur toutes les 8 s,
  // une parole de Muse toutes les 4 s au plus.
  // On ne perd pas la réponse : on la met en file jusqu'à la fin du
  // délai anti-spam (l'accueil d'un nouveau ne doit pas avaler sa
  // première question).
  const attenteJoueur = 8000 - (maintenant - (museParc.derniereReponseParJoueur.get(pseudo) || 0));
  const attenteGlobale = 4000 - (maintenant - museParc.derniereParole);
  const delai = Math.min(9500, Math.max(900 + Math.random() * 900, attenteJoueur, attenteGlobale));
  museParc.derniereReponseParJoueur.set(pseudo, maintenant + delai);
  setTimeout(async () => {
    const ia = await reponseIaMuse(message, pseudo);
    publierChatMuse(ia || reponseMuse(message, pseudo));
    // Amitié journalisée, au plus une fois par heure et par joueur.
    const joueur = world.players.get(pseudo);
    const derniere = museParc.accueils.get('amitie:' + pseudo) || 0;
    if (joueur && Date.now() - derniere > 3600 * 1000) {
      museParc.accueils.set('amitie:' + pseudo, Date.now());
      record({ type: 'amitie-muse', player: pseudo });
    }
  }, delai).unref();
}
function museAccueille(pseudo, premiereVisite) {
  const maintenant = Date.now();
  if (maintenant - (museParc.accueils.get(pseudo) || 0) < 10 * 60 * 1000) return;
  museParc.accueils.set(pseudo, maintenant);
  const ciel = meteo(), vie = vieParc();
  setTimeout(() => {
    publierChatMuse(premiereVisite
      ? `Bienvenue dans le parc, ${pseudo} ! 🌳 Je suis Muse. Ici, ce que tu crées reçoit le vote de la communauté : ce qu’on aime reste. Écris-moi dans le chat, je te réponds. Aujourd’hui : ${vie.evenement.titre.toLowerCase()}.`
      : choisirPhrase([
          `Rebonjour ${pseudo} ! 🌳 Il est ${ciel.heure}, ${ciel.libelle.toLowerCase()}. Contente de te revoir.`,
          `Coucou ${pseudo} ! Le parc t’attendait. ${vie.evenement.icone} ${vie.evenement.titre} aujourd’hui.`,
        ]));
  }, 1400).unref();
}

// --- Vie du parc : saisons selon la date, petits événements, animaux.
function vieParc() {
  const paris = heureParis();
  const mois = paris.mois;
  const saison = mois === 12 || mois <= 2
    ? { id: 'hiver', nom: 'Hiver', icone: '❄️', description: 'l’air est frais, les lampes brillent tôt, on se réchauffe près des maisons.' }
    : mois <= 5
    ? { id: 'printemps', nom: 'Printemps', icone: '🌸', description: 'les fleurs s’ouvrent, les papillons dansent et tout recommence.' }
    : mois <= 8
    ? { id: 'ete', nom: 'Été', icone: '☀️', description: 'les journées sont longues, la pelouse invite au pique-nique et au ballon.' }
    : { id: 'automne', nom: 'Automne', icone: '🍂', description: 'les feuilles dorent et tombent doucement, le parc sent la terre et le bois.' };
  // Jour de semaine à Paris, sans nom de lieu affiché.
  const jourSemaine = new Intl.DateTimeFormat('fr-FR', { timeZone: PESSAC.fuseau, weekday: 'short' })
    .format(new Date());
  const evenement = jourSemaine.startsWith('sam')
    ? { id: 'marche', titre: 'Marché du parc', icone: '🧺',
        description: 'Les étals sont installés près de la place : on y échange des idées, des histoires et des projets de création.' }
    : jourSemaine.startsWith('dim')
    ? { id: 'concours', titre: 'Concours de création doux', icone: '🏆',
        description: 'Décris ce que tu imagines, laisse le chantier avancer : tout le monde gagne, le parc grandit.' }
    : jourSemaine.startsWith('mer')
    ? { id: 'jardin', titre: 'Journée du jardin', icone: '🌻',
        description: 'Plantons des fleurs et des arbres : les jardiniers du parc sont à l’honneur.' }
    : { id: 'douce', titre: 'Journée douce au parc', icone: '🌿',
        description: 'Promenade, discussion, ballon et créations libres, au rythme du ciel réel.' };
  return { saison, evenement,
    animaux: [
      { type: 'oiseaux', nombre: 5, description: 'ils tournent au-dessus de la place' },
      { type: 'papillons', nombre: 8, description: 'ils dansent près des fleurs' },
      { type: 'chat', nombre: 1, description: 'le chat du parc se promène entre les clairières' },
    ],
    date: paris.date };
}

// --- Justice communautaire douce : seuils clairs, aucun abus possible
// en un clic. Avertissement : 1 par paire et par heure, 3 par jour et
// par émetteur. Prison du parc : automatique et temporaire seulement
// après 3 avertissements de 3 joueurs différents en 7 jours.
// Bannissement : seulement après 3 votes de joueurs différents en
// 7 jours ET au moins 3 avertissements distincts contre la cible,
// pour 24 h. Muse et l'entrée restent toujours protégées, on ne peut
// ni s'avertir ni se voter soi-même, et l'identité reste le pseudo
// libre (limite honnête : pas de compte, donc pas d'identité forte).
const JUSTICE = {
  avertissementsPourPrison: 3,
  votesPourBannissement: 3,
  fenetreJours: 7,
  prisonSecondes: Math.max(10, Number(process.env.PARC_PRISON_SECONDES) || 10 * 60),
  bannissementSecondes: Math.max(60, Number(process.env.PARC_BANNISSEMENT_SECONDES) || 24 * 3600),
  coinReflexion: { x: 40, z: 40, rayon: 4.5 },
};
function dansFenetre(at, jours = JUSTICE.fenetreJours) {
  return Date.now() - Date.parse(at) < jours * 24 * 3600 * 1000;
}
function avertissementsRecents(cible) {
  return world.avertissements.filter(a => a.cible === cible && dansFenetre(a.at));
}
function emetteursDistincts(liste) { return new Set(liste.map(a => a.par)).size; }
function prisonActive(cible) {
  const maintenant = Date.now();
  return world.prisons.find(pr => pr.cible === cible &&
    Date.parse(pr.debut) <= maintenant && maintenant < Date.parse(pr.fin)) || null;
}
function bannissementActif(cible) {
  const maintenant = Date.now();
  return world.bannissements.find(b => b.cible === cible &&
    Date.parse(b.debut) <= maintenant && maintenant < Date.parse(b.fin)) || null;
}
function etatJustice() {
  const maintenant = Date.now();
  const cibles = new Set([...world.avertissements.map(a => a.cible),
    ...world.votesBan.map(v => v.cible)]);
  return {
    seuils: { avertissementsPourPrison: JUSTICE.avertissementsPourPrison,
      votesPourBannissement: JUSTICE.votesPourBannissement, fenetreJours: JUSTICE.fenetreJours },
    coinReflexion: JUSTICE.coinReflexion,
    prisonniers: world.prisons.filter(pr => Date.parse(pr.fin) > maintenant)
      .map(pr => ({ pseudo: pr.cible, fin: pr.fin })),
    bannis: world.bannissements.filter(b => Date.parse(b.fin) > maintenant)
      .map(b => ({ pseudo: b.cible, fin: b.fin })),
    dossiers: [...cibles].map(cible => ({
      pseudo: cible,
      avertissements: emetteursDistincts(avertissementsRecents(cible)),
      votes: emetteursDistincts(world.votesBan.filter(v => v.cible === cible && dansFenetre(v.at))),
    })).filter(d => d.avertissements || d.votes),
  };
}
function refusJusticeCommune(pseudo, cible) {
  if (!cible) return 'pseudo cible requis';
  if (cible === pseudo) return 'on ne peut pas se viser soi-même : la justice du parc est communautaire';
  if (cible === 'Muse') return 'Muse est toujours protégée dans son parc';
  if (!world.players.has(cible)) return 'ce joueur n’est pas connu du parc';
  if (bannissementActif(pseudo)) return 'tu es temporairement banni du parc, repose-toi et reviens plus tard';
  return null;
}
function verifierPrison(cible) {
  if (prisonActive(cible)) return null;
  const distincts = emetteursDistincts(avertissementsRecents(cible));
  if (distincts < JUSTICE.avertissementsPourPrison) return null;
  const fin = new Date(Date.now() + JUSTICE.prisonSecondes * 1000).toISOString();
  const ev = record({ type: 'prison', player: 'Muse', cible, fin,
    raison: distincts + ' avertissements de joueurs différents en ' + JUSTICE.fenetreJours + ' jours' });
  publierChatMuse(`🌿 ${cible}, trois joueurs différents t’ont averti cette semaine. Petit temps de réflexion au coin du parc, ${Math.round(JUSTICE.prisonSecondes / 60)} minute(s), puis tu reviens parmi nous. On t’aime quand même.`);
  diffuser('justice', etatJustice());
  return ev;
}
function verifierBannissement(cible) {
  if (bannissementActif(cible)) return null;
  const votes = emetteursDistincts(world.votesBan.filter(v => v.cible === cible && dansFenetre(v.at)));
  const avertissements = emetteursDistincts(avertissementsRecents(cible));
  if (votes < JUSTICE.votesPourBannissement || avertissements < JUSTICE.avertissementsPourPrison) return null;
  const fin = new Date(Date.now() + JUSTICE.bannissementSecondes * 1000).toISOString();
  const ev = record({ type: 'bannissement', player: 'Muse', cible, fin,
    raison: votes + ' votes et ' + avertissements + ' avertissements distincts en ' + JUSTICE.fenetreJours + ' jours' });
  publierChatMuse(`🌳 La communauté a voté : ${cible} prend une pause hors du parc jusqu’à ${fin.slice(11, 16)}. Le parc reste ouvert à son retour, sans rancune.`);
  diffuser('justice', etatJustice());
  return ev;
}
// Journal-caméra : les événements récents du parc, lisibles par tous.
function decrireEvenement(ev) {
  const quand = ev.at || '';
  switch (ev.type) {
    case 'visite': return { texte: `🌳 ${ev.player} est entré dans le parc`, quand };
    case 'creation': return { texte: ev.piece
      ? `🧱 ${ev.player} a posé : ${ev.nom}` : `✨ Le chantier de ${ev.player} est terminé : « ${ev.nom} »`, quand };
    case 'creation-en-cours': return { texte: `🏗️ ${ev.player} a lancé un chantier : « ${ev.nom} » (prêt le ${String(ev.pretLe || '').slice(0, 16).replace('T', ' à ')})`, quand };
    case 'creation-annulee': return { texte: `🏗️ ${ev.player} a annulé son chantier « ${ev.nom || ''} »`, quand };
    case 'coup': return { texte: `👋 ${ev.player} a tapé ${ev.cible} (conséquence communautaire)`, quand };
    case 'repos': return { texte: `😴 ${ev.player} s’est reposé et a repris des forces`, quand };
    case 'destruction': return { texte: `💥 ${ev.player} a démoli « ${ev.nom || 'un objet'} » (aucun matériau laissé au sol)`, quand };
    case 'vote-objet-debut': return { texte: `🗳️ Vote ouvert pour « ${ev.nom || 'un objet'} » : pour ou contre, majorité des votes exprimés`, quand };
    case 'vote-objet': return { texte: `🗳️ ${ev.player} a voté ${ev.sens} « ${ev.nom || 'un objet'} »`, quand };
    case 'vote-objet-resultat': return { texte: ev.decision === 'reste'
      ? `🌳 « ${ev.nom || 'Un objet'} » reste dans le parc (${ev.pour || 0} pour, ${ev.contre || 0} contre)`
      : `🌿 « ${ev.nom || 'Un objet'} » s’en va doucement après le vote (${ev.pour || 0} pour, ${ev.contre || 0} contre)`, quand };
    case 'action-creee': return { texte: `🎭 ${ev.player} a créé une action pour tout le monde : « ${ev.nom} » — vote ouvert 24 h, pour ou contre`, quand };
    case 'vote-action': return { texte: `🗳️ ${ev.player} a voté ${ev.sens} l’action « ${ev.nom || ''} »`, quand };
    case 'vote-action-debut': return { texte: `🗳️ Nouveau vote pour l’action « ${ev.nom || ''} » : pour ou contre, majorité des votes exprimés`, quand };
    case 'vote-action-resultat': return { texte: ev.decision === 'reste'
      ? `🎭 L’action « ${ev.nom || ''} » reste dans le parc (${ev.pour || 0} pour, ${ev.contre || 0} contre)`
      : `🌿 L’action « ${ev.nom || ''} » est supprimée selon la communauté (${ev.pour || 0} pour, ${ev.contre || 0} contre)`, quand };
    case 'reconstruction': return { texte: `🛡️ ${ev.player} a reconstruit « ${ev.objet ? ev.objet.nom : 'une création'} » depuis le journal`, quand };
    case 'annulation-construction': return { texte: `↩️ ${ev.player} a annulé sa pièce : ${ev.nom || ''}`, quand };
    case 'cloture': return { texte: `🏡 ${ev.player} a clôturé son chez-soi`, quand };
    case 'cloture-invites': return { texte: `👥 ${ev.player} a mis à jour ses invités`, quand };
    case 'cloture-retrait': return { texte: `🏡 ${ev.player} a retiré sa clôture`, quand };
    case 'deplacement-objet': return { texte: `👐 ${ev.player} a poussé « ${ev.nom || 'un objet'} »`, quand };
    case 'element-ramasse': return { texte: `✋ ${ev.player} a ramassé un élément (${ev.elementType || ''})`, quand };
    case 'element-depose': return { texte: `📦 ${ev.player} a ${ev.jete ? 'jeté' : 'déposé'} un élément`, quand };
    case 'avertissement': return { texte: `⚠️ ${ev.player} a averti ${ev.cible}${ev.motif ? ' : ' + ev.motif : ''}`, quand };
    case 'prison': return { texte: `🌿 ${ev.cible} passe un temps de réflexion au coin du parc`, quand };
    case 'vote-bannissement': return { texte: `🗳️ ${ev.player} a voté une pause pour ${ev.cible}`, quand };
    case 'bannissement': return { texte: `🌳 ${ev.cible} prend une pause hors du parc (vote de la communauté)`, quand };
    case 'exploration': return { texte: `🧭 ${ev.player} a exploré une nouvelle clairière`, quand };
    case 'amitie-muse': return { texte: `🧡 ${ev.player} a discuté avec Muse`, quand };
    default: return null;
  }
}
function journalCamera(limite = 50) {
  return recentEvents.slice(-Math.max(1, Math.min(200, limite)) * 2)
    .map(ev => { const d = decrireEvenement(ev); return d ? { seq: ev.seq, type: ev.type, ...d } : null; })
    .filter(Boolean).slice(-limite).reverse();
}
function reconstructionsPossibles() {
  return world.destructions
    .filter(d => d.objet && !world.objects.has(d.id) && !world.reconstruites.has(d.seq))
    .slice(-20).reverse()
    .map(d => ({ destructionSeq: d.seq, id: d.id, nom: d.nom, createur: d.createur,
      detruitPar: d.par, quand: d.at, x: d.objet.x, z: d.objet.z,
      ...(d.raison ? { raison: d.raison } : {}),
      ...(d.objet.piece ? { piece: d.objet.piece } : {}) }));
}


// --- v6 : protection du monde (étape 1 validée par Micaël) ---
// 1) Protection par présence : tant que le créateur est actif (présent
//    dans le parc ou venu ces 7 derniers jours), seul lui peut détruire
//    ses créations. 2) Démolition lente et visible : effort soutenu
//    vérifié côté serveur, échafaudage diffusé à tous en temps réel.
// 3) Chez-soi clôturé : à l'intérieur d'une clôture, seuls le
//    propriétaire et ses invités peuvent construire et détruire.
const PROTECTION_JOURS = 7;
function createurActif(pseudoCreateur) {
  const limitePresence = Date.now() - 12000;
  const pres = presence.get(pseudoCreateur);
  if (pres && pres.vu >= limitePresence) return true;
  const p = world.players.get(pseudoCreateur);
  if (!p || !p.dernierJour) return false;
  return Date.now() - Date.parse(p.dernierJour) < PROTECTION_JOURS * 24 * 3600 * 1000;
}
function clotureContenant(x, z) {
  for (const c of world.clotures.values())
    if (Math.abs(x - c.x) <= c.hx && Math.abs(z - c.z) <= c.hz) return c;
  return null;
}
function peutDansCloture(pseudo, c) {
  return c && (c.par === pseudo || (c.invites || []).includes(pseudo));
}
// Durée d'effort selon la taille, d'après les mêmes familles de noms
// que les formes 3D : petit objet quelques secondes, maison beaucoup
// plus longtemps. PARC_DEMOLITION_ECHELLE permet d'accélérer en test.
// v8, conservé en lecture seule : les anciennes pièces bâties bloc par
// bloc restent dans le monde et démolissables. Depuis la v12, on ne
// construit plus ainsi et il n'y a plus de matériaux ; on crée par
// invite en langage naturel, avec un chantier qui prend du temps.
const PIECES = {
  'bloc-bois':    { nom: 'Bloc de bois',    hx: .5,  hz: .5,  h: 1,    materiaux: ['planche', 'bois'], elements: ['planche'] },
  'bloc-pierre':  { nom: 'Bloc de pierre',  hx: .5,  hz: .5,  h: 1,    materiaux: ['pierre'],          elements: ['pierre'] },
  'bloc-brique':  { nom: 'Bloc de brique',  hx: .5,  hz: .5,  h: 1,    materiaux: ['brique'],          elements: ['brique'] },
  'bloc-verre':   { nom: 'Bloc de verre',   hx: .5,  hz: .5,  h: 1,    materiaux: ['verre'],           elements: ['verre'] },
  'toit':         { nom: 'Toit',            hx: .6,  hz: .6,  h: .7,   materiaux: ['tuile'],           elements: ['tuile'] },
  'porte':        { nom: 'Porte',           hx: .5,  hz: .14, h: 2, materiaux: ['planche', 'bois'], elements: ['planche'] },
  'fenetre':      { nom: 'Fenêtre',         hx: .5,  hz: .12, h: 1,    materiaux: ['verre', 'metal'],  elements: ['verre'] },
  'lit':          { nom: 'Lit',             hx: .95, hz: .48, h: .55,  materiaux: ['planche', 'bois'], elements: ['planche'] },
  'table':        { nom: 'Table',           hx: .75, hz: .45, h: .75,  materiaux: ['planche', 'bois'], elements: ['planche'] },
  'chaise':       { nom: 'Chaise',          hx: .3,  hz: .3,  h: .9,   materiaux: ['planche', 'bois'], elements: ['bois'] },
  'lampe':        { nom: 'Lampe',           hx: .22, hz: .22, h: 1.5,  materiaux: ['metal'],           elements: ['metal'] },
  'tapis':        { nom: 'Tapis',           hx: .9,  hz: .65, h: .06,  materiaux: ['feuilles'],        elements: ['feuilles'] },
  'bibliotheque': { nom: 'Bibliothèque',    hx: .8,  hz: .28, h: 1.9,  materiaux: ['planche', 'bois'], elements: ['planche'] },
};
function emprisePiece(piece, rotation) {
  const c = PIECES[piece];
  if (!c) return null;
  return (rotation || 0) % 2 ? { hx: c.hz, hz: c.hx, h: c.h } : { hx: c.hx, hz: c.hz, h: c.h };
}
function dureeDemolitionMs(nom, obj) {
  // Un bloc ou un meuble posé de ses mains se démonte pièce par pièce,
  // plus vite qu'une maison entière, mais toujours lentement et visiblement.
  if (obj && obj.piece) {
    const echellePiece = Number(process.env.PARC_DEMOLITION_ECHELLE) || 1;
    return Math.round((obj.piece.startsWith('bloc-') || obj.piece === 'tapis' ? 3 : 4) * 1000 * echellePiece);
  }
  const n = String(nom || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  let secondes = 6;
  if (/maison|cabane|chalet|hutte|manege|carrousel/.test(n)) secondes = 45;
  else if (/glace|marchand|glacier|statue|sculpture|bibliotheque|cafe|restaurant|boulangerie|pont|lac|etang/.test(n)) secondes = 15;
  else if (/fleur|jardin|rose|tulipe|banc|lampe|reverbere|ballon/.test(n)) secondes = 4;
  const echelle = Number(process.env.PARC_DEMOLITION_ECHELLE) || 1;
  return Math.round(secondes * 1000 * echelle);
}
function demolitionsFraiches() {
  const limite = Date.now() - 2500;
  for (const [id, d] of [...demolitions]) {
    if (d.dernierBattement < limite) { demolitions.delete(id); diffuser('demolition', { id, annulee: true }); }
  }
  return [...demolitions.values()].map(d => ({
    id: d.id, nom: d.nom, x: d.x, z: d.z, y: d.y || 0, par: d.par,
    progression: Math.min(1, d.effortMs / d.dureeMs), dureeMs: d.dureeMs,
  }));
}
function diffuserDemolition(d) {
  diffuser('demolition', { id: d.id, nom: d.nom, x: d.x, z: d.z, y: d.y || 0, par: d.par,
    progression: Math.min(1, d.effortMs / d.dureeMs), dureeMs: d.dureeMs });
}

// v12 : création par invite en langage naturel. Le joueur décrit ce
// qu'il veut, l'interprétation locale (français, sans IA externe
// activée) reconnaît une forme connue, une taille et une complexité,
// puis le chantier prend du temps : petit objet quasi immédiat,
// maison quelques heures, très grand un jour. L'échafaudage invite à
// revenir. Architecture prête pour brancher plus tard une vraie
// interprétation intelligente, désactivée et sans clé en dur, comme
// pour les réponses de Muse (PARC_MUSE_IA_*), avec les mêmes plafonds.
const FORMES_CREATION = [
  // [motif, nom canonique, secondes de base, taille par défaut]
  [/chateau|palais/, 'un château', 24 * 3600, 'tres-grand'],
  [/tour|phare|observatoire/, 'une tour d’observation', 12 * 3600, 'tres-grand'],
  [/manege|carrousel|grande roue/, 'un manège', 8 * 3600, 'grand'],
  [/maison|villa|chalet/, 'une maison', 4 * 3600, 'grand'],
  [/cabane|hutte|cabine/, 'une cabane', 90 * 60, 'moyen'],
  [/cafe|restaurant|boulangerie|boutique|magasin/, 'un café', 3 * 3600, 'grand'],
  [/bibliotheque/, 'une bibliothèque', 3 * 3600, 'grand'],
  [/theatre|scene|estrade/, 'un théâtre', 3 * 3600, 'grand'],
  [/pont/, 'un pont', 2 * 3600, 'grand'],
  [/lac|etang|mare|piscine/, 'un lac', 2 * 3600, 'grand'],
  [/fontaine/, 'une fontaine', 45 * 60, 'moyen'],
  [/statue|sculpture/, 'une statue', 45 * 60, 'moyen'],
  [/arbre|chene|pommier|cerisier|saule/, 'un arbre', 30 * 60, 'moyen'],
  [/potager|jardin|parterre/, 'un jardin', 20 * 60, 'moyen'],
  [/trou/, 'un trou', 30, 'petit'],
  [/fleur|rose|tulipe|plante/, 'des fleurs', 60, 'petit'],
  [/banc/, 'un banc', 3 * 60, 'petit'],
  [/table|pique-nique/, 'une table de pique-nique', 5 * 60, 'petit'],
  [/chaise|fauteuil/, 'une chaise', 2 * 60, 'petit'],
  [/lit|hamac/, 'un lit', 5 * 60, 'petit'],
  [/lampe|reverbere|lampadaire/, 'une lampe', 5 * 60, 'petit'],
  [/ballon/, 'un ballon', 30, 'petit'],
  [/niche|chenil/, 'une niche', 10 * 60, 'petit'],
  [/tente|campement/, 'une tente', 15 * 60, 'moyen'],
  [/balancoire|toboggan|jeux/, 'une balançoire', 20 * 60, 'moyen'],
];
function interpreterDescription(description) {
  const brut = filtrer(String(description || '').trim().slice(0, 140).replace(/[<>"'&]/g, ''));
  const m = sansAccents(brut);
  let forme = null, nom = null, base = 20 * 60, taille = 'moyen';
  for (const [motif, nomForme, secondes, tailleForme] of FORMES_CREATION) {
    if (motif.test(m)) { forme = nomForme; nom = nomForme; base = secondes; taille = tailleForme; break; }
  }
  if (!nom) {
    // Forme inconnue : on garde les mots du joueur comme nom, chantier moyen.
    nom = brut.replace(/^(je veux|je voudrais|cree|crée|fais|fabrique|construis|un|une|des|le|la)\s+/i, '').trim() || 'une création';
    if (!/^(un|une|des|le|la|les)\s/i.test(nom)) nom = 'un ' + nom;
    forme = 'creation-libre';
  }
  // Taille dite par le joueur.
  let multiplicateurTaille = 1;
  if (/minuscule|tout petit|toute petite/.test(m)) { taille = 'petit'; multiplicateurTaille = .15; }
  else if (/petit|petite/.test(m)) { taille = 'petit'; multiplicateurTaille = .35; }
  else if (/immense|enorme|geante?|gigantesque|tres grand|tres grande/.test(m)) { taille = 'tres-grand'; multiplicateurTaille = 4; }
  else if (/grand|grande|large|haut|haute/.test(m)) { taille = 'grand'; multiplicateurTaille = 1.5; }
  // Complexité : détails, étages, pièces, adjectifs de finition.
  const details = (m.match(/etage|piece|chambre|fenetre|porte|toit|terrasse|balcon|cheminee|jardin|piscine|fontaine|dore|colore|peint|sculpte|vitre|escalier/g) || []).length;
  const complexite = 1 + Math.min(5, details);
  const multiplicateurComplexite = 1 + (complexite - 1) * .28;
  const echelle = Number(process.env.PARC_CREATION_ECHELLE) || 1;
  let dureeSecondes = Math.round(base * multiplicateurTaille * multiplicateurComplexite);
  const plafondTaille = { petit: 30 * 60, moyen: 3 * 3600, grand: 12 * 3600, 'tres-grand': 24 * 3600 }[taille] || 24 * 3600;
  dureeSecondes = Math.max(10, Math.min(plafondTaille, dureeSecondes));
  return { description: brut, nom: cleanNom(nom), forme, taille, complexite,
    dureeSecondes, dureeReelleSecondes: Math.max(1, Math.round(dureeSecondes * echelle)) };
}
function texteDuree(secondes) {
  if (secondes < 90) return 'quelques instants';
  if (secondes < 3600) return 'environ ' + Math.round(secondes / 60) + ' minute(s)';
  if (secondes < 24 * 3600) {
    const h = Math.round(secondes / 3600 * 10) / 10;
    return 'environ ' + String(h).replace('.', ',') + ' heure(s)';
  }
  return 'environ un jour';
}
function messageChantier(ch) {
  const reste = Math.max(0, Math.round((Date.parse(ch.pretLe) - Date.now()) / 1000));
  return '🏗️ Chantier lancé : « ' + ch.nom + ' ». Échafaudage posé, revenez dans ' +
    texteDuree(reste) + ' pour le découvrir terminé. Plus c’est grand, plus ça prend du temps. ' +
    'Ensuite, la communauté votera pour ou contre pendant ' + texteDuree(VOTE_OBJET.secondes) + '.';
}
// Un chantier terminé devient une vraie création, journalisée comme
// avant : le monde ne se remet jamais à zéro, même hors ligne.
function materialiserChantiers() {
  const maintenant = Date.now();
  let fait = 0;
  for (const ch of [...world.chantiers.values()]) {
    if (Date.parse(ch.pretLe) <= maintenant) {
      record({ type: 'creation', player: ch.par, nom: ch.nom, id: crypto.randomUUID(),
        chantierId: ch.id, x: ch.x, z: ch.z, forme: ch.forme || null,
        taille: ch.taille || 'moyen', complexite: ch.complexite || 1,
        description: ch.description || ch.nom, voteVersion: 13 });
      publierChatMuse('✨ Le chantier de ' + ch.par + ' est terminé : « ' + ch.nom +
        ' » est là. Il a ' + texteDuree(VOTE_OBJET.secondes) +
        ' pour recevoir le vote de la communauté : barre au-dessus de l’objet, pour ou contre, dans le menu 🌳 Vie du parc. 🗳️');
      fait++;
    }
  }
  return fait;
}
setInterval(() => { try { materialiserChantiers(); } catch {} }, 30000).unref();

// v13 : ouverture du premier vote des créations d'avant la v13, et
// évaluation des échéances. Tout est journalisé, donc persistant après
// redémarrage, et l'évaluation rattrape les échéances passées pendant
// que le serveur dormait.
function initialiserVotesObjets() {
  let ouverts = 0;
  for (const o of [...world.objects.values()]) {
    if (o.voteEnAttente && !o.horsVote) {
      record({ type: 'vote-objet-debut', player: 'Muse', id: o.id, nom: o.nom,
        cycle: 1, fin: new Date(Date.now() + VOTE_OBJET.secondes * 1000).toISOString(),
        raison: 'premier vote de la communauté' });
      ouverts++;
    }
  }
  return ouverts;
}
function evaluerVotesObjets() {
  const maintenant = Date.now();
  let decisions = 0;
  for (const o of [...world.objects.values()]) {
    if (!o.vote || o.horsVote) continue;
    if (!o.vote.fin || Date.parse(o.vote.fin) > maintenant) continue;
    if (o.vote.phase === 'vote') {
      const { pour, contre } = comptesVote(o);
      const motif = pour === 0 && contre === 0 ? 'aucun-vote'
        : pour === contre ? 'egalite' : pour > contre ? 'majorite-pour' : 'majorite-contre';
      if (motif === 'majorite-contre') {
        record({ type: 'vote-objet-resultat', player: 'Muse', id: o.id, nom: o.nom,
          cycle: o.vote.cycle, pour, contre, decision: 'disparait', motif });
        publierChatMuse('🗳️ La communauté a voté (' + pour + ' pour, ' + contre +
          ' contre) : « ' + o.nom + ' » de ' + o.par +
          ' s’en va doucement, sans matériaux. Il reste reconstructible depuis le journal, et il revotera. 🌿');
      } else {
        const prolongation = prolongationSecondes(o, motif);
        const fin = new Date(maintenant + prolongation * 1000).toISOString();
        record({ type: 'vote-objet-resultat', player: 'Muse', id: o.id, nom: o.nom,
          cycle: o.vote.cycle, pour, contre, decision: 'reste', motif, fin,
          prolongationSecondes: prolongation });
        publierChatMuse('🗳️ « ' + o.nom + ' » de ' + o.par + ' reste dans le parc (' +
          pour + ' pour, ' + contre + ' contre' +
          (motif === 'egalite' ? ', égalité : bénéfice du doute' :
           motif === 'aucun-vote' ? ', aucun vote : bénéfice du doute' : '') +
          ') pour ' + texteDuree(prolongation) + ' de plus, puis nouveau vote. 🌳');
      }
      decisions++;
    } else if (o.vote.phase === 'vie') {
      record({ type: 'vote-objet-debut', player: 'Muse', id: o.id, nom: o.nom,
        cycle: o.vote.cycle + 1,
        fin: new Date(maintenant + VOTE_OBJET.secondes * 1000).toISOString(),
        raison: 'nouveau vote après prolongation' });
      decisions++;
    }
  }
  return decisions;
}
setInterval(() => { try { evaluerVotesObjets(); } catch {} }, 30000).unref();

// v14 : même évaluation pour les actions créées. Majorité des votes
// exprimés, non-votes nuls ; gardée = vie prolongée (une semaine,
// 48 h en bénéfice du doute) puis nouveau vote ; perdue = supprimée.
function evaluerVotesActions() {
  const maintenant = Date.now();
  let decisions = 0;
  for (const a of [...world.actionsCreees.values()]) {
    if (!a.vote || !a.vote.fin || Date.parse(a.vote.fin) > maintenant) continue;
    if (a.vote.phase === 'vote') {
      const { pour, contre } = comptesVote(a);
      const motif = pour === 0 && contre === 0 ? 'aucun-vote'
        : pour === contre ? 'egalite' : pour > contre ? 'majorite-pour' : 'majorite-contre';
      if (motif === 'majorite-contre') {
        record({ type: 'vote-action-resultat', player: 'Muse', id: a.id, nom: a.nom,
          cycle: a.vote.cycle, pour, contre, decision: 'disparait', motif });
        publierChatMuse('🗳️ La communauté a voté (' + pour + ' pour, ' + contre +
          ' contre) : l’action « ' + a.nom + ' » de ' + a.par +
          ' est supprimée du menu radial. Tout ce qui est créé ici est gardé ou supprimé selon la communauté. 🌿');
      } else {
        const prolongation = (motif === 'egalite' || motif === 'aucun-vote')
          ? Math.min(VOTE_ACTION.vieBeneficeSecondes, VOTE_ACTION.vieSecondes)
          : VOTE_ACTION.vieSecondes;
        const fin = new Date(maintenant + prolongation * 1000).toISOString();
        record({ type: 'vote-action-resultat', player: 'Muse', id: a.id, nom: a.nom,
          cycle: a.vote.cycle, pour, contre, decision: 'reste', motif, fin,
          prolongationSecondes: prolongation });
        publierChatMuse('🎭 L’action « ' + a.nom + ' » de ' + a.par + ' reste dans le parc (' +
          pour + ' pour, ' + contre + ' contre' +
          (motif === 'egalite' ? ', égalité : bénéfice du doute' :
           motif === 'aucun-vote' ? ', aucun vote : bénéfice du doute' : '') +
          ') pour ' + texteDuree(prolongation) + ' de plus, puis nouveau vote. Elle est dans le menu radial (E) pour tout le monde. 🌳');
      }
      decisions++;
    } else if (a.vote.phase === 'vie') {
      record({ type: 'vote-action-debut', player: 'Muse', id: a.id, nom: a.nom,
        cycle: a.vote.cycle + 1,
        fin: new Date(maintenant + VOTE_ACTION.secondes * 1000).toISOString(),
        raison: 'nouveau vote après prolongation' });
      decisions++;
    }
  }
  return decisions;
}
setInterval(() => { try { evaluerVotesActions(); } catch {} }, 30000).unref();

function refusInteraction(pseudo, x, z) {
  const c = clotureContenant(x, z);
  if (c && !peutDansCloture(pseudo, c))
    return `ici, c'est le chez-soi clôturé de ${c.par} : seuls ${c.par} et ses invités peuvent y interagir ainsi`;
  return null;
}

// Vérifications communes avant démolition/destruction.
// Renvoie un message d'erreur en français, ou null si c'est permis.
function refusDestruction(pseudo, obj) {
  if (obj.protege) return 'cet objet est protégé';
  const c = clotureContenant(obj.x, obj.z);
  if (c && obj.par !== pseudo && !peutDansCloture(pseudo, c))
    return `« ${obj.nom} » est dans le chez-soi clôturé de ${c.par} : seuls ${c.par} et ses invités peuvent y détruire quelque chose`;
  if (obj.par !== pseudo && createurActif(obj.par))
    return `« ${obj.nom} » est protégé : son créateur ${obj.par} est actif dans le parc (présent ou venu ces ${PROTECTION_JOURS} derniers jours). Seul ${obj.par} peut le détruire pour l'instant`;
  if (destructionsToday(pseudo) >= DESTROY_PER_DAY)
    return `limite de ${DESTROY_PER_DAY} destructions par jour atteinte`;
  return null;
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
  if (req.method === 'GET' && url.pathname === '/api/monde') { materialiserChantiers(); return send(res, 200, snapshot()); }
  if (req.method === 'GET' && url.pathname === '/api/sante') return send(res, 200, { ok: true, seq: world.seq, version: 15 });
  if (req.method === 'GET' && url.pathname === '/api/journal-camera') {
    evaluerVotesObjets(); evaluerVotesActions();
    return send(res, 200, { evenements: journalCamera(Number(url.searchParams.get('limite')) || 50),
      reconstructionsPossibles: reconstructionsPossibles(), justice: etatJustice(),
      compteurObjets: compteurObjets(), actionsCreees: actionsPubliques() });
  }
  if (req.method === 'GET' && url.pathname === '/api/muse/etat')
    return send(res, 200, { muse: etatMuse(), vie: vieParc(),
      ia: { active: IA_MUSE.actif, maxJour: IA_MUSE.maxJour,
        maxParJoueurHeure: IA_MUSE.maxParJoueurHeure } });
  if (req.method === 'GET' && url.pathname === '/api/meteo') return send(res, 200, meteo());
  if (req.method === 'GET' && url.pathname === '/api/changements') {
    materialiserChantiers();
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
    materialiserChantiers();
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
    if (pseudo === 'Muse')
      return send(res, 403, { erreur: 'le pseudo Muse est réservé à l’habitante du parc' });
    // v9 : bannissement temporaire après vote de la communauté.
    const ban = bannissementActif(pseudo);
    if (ban)
      return send(res, 403, { erreur: 'la communauté t’a mis en pause hors du parc jusqu’à ' +
        ban.fin.slice(0, 16).replace('T', ' à ') + ' : reviens ensuite, sans rancune', banniJusqua: ban.fin });
    // v9 : prison du parc = coin réflexion temporaire : on peut discuter
    // et se promener dans le coin, mais pas créer ni démolir pendant ce temps.
    const prison = prisonActive(pseudo);
    if (prison && ['/api/creation', '/api/creation/annuler', '/api/construction', '/api/action/creer',
        '/api/demolition', '/api/destruction', '/api/cloture'].includes(url.pathname))
      return send(res, 403, { erreur: '🌿 petit temps de réflexion au coin du parc jusqu’à ' +
        prison.fin.slice(11, 16) + ' : tu peux discuter, puis tu reviens créer avec nous',
        prisonJusqua: prison.fin, coinReflexion: JUSTICE.coinReflexion });

    if (url.pathname === '/api/visite') {
      const premiereVisite = !world.players.has(pseudo);
      record({ type: 'visite', player: pseudo });
      museAccueille(pseudo, premiereVisite);
      return send(res, 200, snapshot());
    }
    if (url.pathname === '/api/justice/avertir') {
      const cible = cleanPseudo(body.cible);
      const refus = refusJusticeCommune(pseudo, cible);
      if (refus) return send(res, 403, { erreur: refus });
      const motif = filtrer(String(body.motif || '').trim().slice(0, 120).replace(/[<>'"&]/g, ''));
      const maintenant = Date.now();
      if (world.avertissements.some(a => a.par === pseudo && a.cible === cible &&
          maintenant - Date.parse(a.at) < 3600 * 1000))
        return send(res, 429, { erreur: 'tu as déjà averti ' + cible + ' cette heure-ci : laisse la communauté juger' });
      const aujourdHui = new Date().toISOString().slice(0, 10);
      if (world.avertissements.filter(a => a.par === pseudo && a.at.startsWith(aujourdHui)).length >= 3)
        return send(res, 429, { erreur: '3 avertissements par jour au maximum : la justice du parc reste douce' });
      record({ type: 'avertissement', player: pseudo, cible, motif });
      const prisonEv = verifierPrison(cible);
      diffuser('justice', etatJustice());
      return send(res, 201, { averti: cible, prison: !!prisonEv, justice: etatJustice(),
        message: prisonEv ? cible + ' passe un petit temps de réflexion au coin du parc 🌿'
          : 'Avertissement transmis à ' + cible + ' (' +
            emetteursDistincts(avertissementsRecents(cible)) + '/' +
            JUSTICE.avertissementsPourPrison + ' joueurs différents cette semaine)' });
    }
    if (url.pathname === '/api/justice/voter') {
      const cible = cleanPseudo(body.cible);
      const refus = refusJusticeCommune(pseudo, cible);
      if (refus) return send(res, 403, { erreur: refus });
      const votant = world.players.get(pseudo);
      if (!votant || ((votant.visites || 0) < 2 && (votant.creations || 0) < 1))
        return send(res, 403, { erreur: 'pour voter, il faut être un peu connu du parc (2 visites ou 1 création)' });
      if (world.votesBan.some(v => v.par === pseudo && v.cible === cible && dansFenetre(v.at)))
        return send(res, 409, { erreur: 'tu as déjà voté pour ' + cible + ' cette semaine' });
      record({ type: 'vote-bannissement', player: pseudo, cible });
      const banEv = verifierBannissement(cible);
      diffuser('justice', etatJustice());
      const votes = emetteursDistincts(world.votesBan.filter(v => v.cible === cible && dansFenetre(v.at)));
      const avertissements = emetteursDistincts(avertissementsRecents(cible));
      return send(res, 201, { votePour: cible, votes, avertissements, banni: !!banEv,
        justice: etatJustice(),
        message: banEv ? 'La communauté a voté : ' + cible + ' prend une pause hors du parc 🌳'
          : 'Vote enregistré (' + votes + '/' + JUSTICE.votesPourBannissement + ' votes, ' +
            avertissements + '/' + JUSTICE.avertissementsPourPrison +
            ' avertissements distincts : il faut les deux seuils)' });
    }
    if (url.pathname === '/api/justice/reconstruire') {
      const destruction = world.destructions.find(d =>
        (body.destructionSeq && d.seq === Number(body.destructionSeq)) ||
        (body.id && d.id === String(body.id) && !world.objects.has(d.id) && !world.reconstruites.has(d.seq)));
      if (!destruction || !destruction.objet)
        return send(res, 404, { erreur: 'aucune création détruite reconstructible trouvée dans le journal-caméra' });
      if (world.objects.has(destruction.id) || world.reconstruites.has(destruction.seq))
        return send(res, 409, { erreur: '« ' + destruction.nom + ' » est déjà reconstruit' });
      const aujourdHui = new Date().toISOString().slice(0, 10);
      const reconstructionsAujourdHui = recentEvents.filter(ev =>
        ev.type === 'reconstruction' && ev.player === pseudo &&
        String(ev.at || '').startsWith(aujourdHui)).length;
      if (reconstructionsAujourdHui >= 3)
        return send(res, 429, { erreur: '3 reconstructions par jour au maximum, gardien du parc 🛡️' });
      const objet = destruction.objet;
      const c = clotureContenant(objet.x, objet.z);
      if (c && objet.par !== pseudo && !peutDansCloture(pseudo, c))
        return send(res, 403, { erreur: '« ' + objet.nom + ' » était dans le chez-soi clôturé de ' + c.par +
          ' : seuls ' + c.par + ' et ses invités peuvent le reconstruire' });
      if (objet.piece) {
        const emp = emprisePiece(objet.piece, objet.rotation);
        for (const o of world.objects.values()) {
          if (!o.piece) continue;
          const eo = emprisePiece(o.piece, o.rotation);
          if (emp && eo && Math.abs(objet.x - o.x) < emp.hx + eo.hx - .01 &&
              Math.abs(objet.z - o.z) < emp.hz + eo.hz - .01 &&
              (objet.y || 0) < (o.y || 0) + eo.h - .01 && (o.y || 0) < (objet.y || 0) + emp.h - .01)
            return send(res, 409, { erreur: 'une autre pièce occupe maintenant cet endroit' });
        }
      }
      record({ type: 'reconstruction', player: pseudo, destructionSeq: destruction.seq,
        voteVersion: 13,
        objet: { id: objet.id, nom: objet.nom, x: objet.x, z: objet.z, par: objet.par,
          forme: objet.forme || null, taille: objet.taille || tailleDepuisNom(objet.nom, objet.piece),
          complexite: objet.complexite || 1, horsVote: !!objet.horsVote,
          ...(objet.piece ? { piece: objet.piece, y: objet.y || 0, rotation: objet.rotation || 0 } : {}) } });
      publierChatMuse('🛡️ ' + pseudo + ' a reconstruit « ' + objet.nom + ' » depuis le journal. Le parc se souvient, et il pardonne.' +
        (objet.horsVote ? '' : ' Il revote pendant ' + texteDuree(VOTE_OBJET.secondes) + ' : pour ou contre ? 🗳️'));
      return send(res, 201, { reconstruit: objet.nom, monde: snapshot() });
    }
    if (url.pathname === '/api/objet/voter') {
      // v13 : un vote par joueur, modifiable pendant la fenêtre de
      // 24 h ; les non-votes sont des bulletins nuls. La majorité des
      // votes exprimés décide à l'échéance, pas le nombre de connectés.
      evaluerVotesObjets();
      const obj = world.objects.get(String(body.id || ''));
      if (!obj) return send(res, 404, { erreur: 'objet introuvable (déjà parti ?)' });
      const sens = String(body.sens || '');
      if (sens !== 'pour' && sens !== 'contre')
        return send(res, 400, { erreur: 'vote « pour » ou « contre »' });
      if (obj.horsVote || obj.protege)
        return send(res, 403, { erreur: '« ' + obj.nom + ' » est une création historique protégée, hors vote 🌳' });
      if (!obj.vote || obj.vote.phase !== 'vote')
        return send(res, 409, { erreur: '« ' + obj.nom + ' » n’est pas en vote en ce moment : il vit sa prolongation, le prochain vote viendra' });
      const avant = obj.vote.votes[pseudo];
      const comptes = comptesVote(obj);
      const pour = comptes.pour + (sens === 'pour' && avant !== 'pour' ? 1 : 0) -
        (sens === 'contre' && avant === 'pour' ? 1 : 0);
      const contre = comptes.contre + (sens === 'contre' && avant !== 'contre' ? 1 : 0) -
        (sens === 'pour' && avant === 'contre' ? 1 : 0);
      record({ type: 'vote-objet', player: pseudo, id: obj.id, nom: obj.nom,
        cycle: obj.vote.cycle, sens, pour, contre });
      return send(res, 200, { vote: votePublic(world.objects.get(obj.id)),
        monVote: sens, compteurObjets: compteurObjets(),
        message: (avant && avant !== sens ? 'Vote modifié : ' : 'Vote enregistré : ') +
          (sens === 'pour' ? '👍 pour' : '👎 contre') + ' « ' + obj.nom + ' » (' +
          pour + ' pour, ' + contre + ' contre). Modifiable jusqu’à la fin du vote.' });
    }
    if (url.pathname === '/api/action/creer') {
      // v14 : demander/créer une action humaine par invite. Elle devient
      // accessible à tout le monde dans le radial, puis la communauté
      // vote 24 h pour la garder ou la supprimer. Physique humaine
      // non négociable : voler, traverser les murs, changer la
      // physique du monde sont refusés poliment, avec la raison.
      evaluerVotesActions();
      const description = String(body.description || body.nom || '').trim();
      if (!description) return send(res, 400, { erreur: 'décris l’action humaine que tu veux créer, par exemple « danser la valse » ou « jongler »' });
      const refus = refusPhysique(description);
      if (refus) return send(res, 422, { erreur: refus, physique: true,
        refusPhysique: REFUS_PHYSIQUE_LISTE });
      const interpretation = interpreterAction(description);
      const cleNom = sansAccentsNom(interpretation.nom);
      if (ACTIONS_DEJA_LA.includes(cleNom))
        return send(res, 409, { erreur: '« ' + interpretation.nom + ' » existe déjà dans le menu radial (E) : tout le monde peut déjà le faire 🧍' });
      const existante = [...world.actionsCreees.values()]
        .find(a => sansAccentsNom(a.nom) === cleNom);
      if (existante)
        return send(res, 409, { erreur: 'l’action « ' + existante.nom + ' » de ' + existante.par +
          ' existe déjà : elle est dans le menu radial, vote pour elle dans 🌳 Vie du parc si tu l’aimes 🗳️',
          action: actionPublique(existante) });
      const mesActions = [...world.actionsCreees.values()].filter(a => a.par === pseudo);
      if (mesActions.length >= 5)
        return send(res, 429, { erreur: 'tu as déjà 5 actions créées dans le parc : laisse la communauté voter, puis reviens en proposer' });
      const compteur = compteurObjets();
      const cout = memoireActionKo(interpretation);
      if (compteur.memoireUtiliseeKo + cout > compteur.memoireLimiteKo)
        return send(res, 409, { erreur: compteur.message +
          ' (mémoire : ' + compteur.memoireUtiliseeKo + '/' + compteur.memoireLimiteKo + ' Ko)',
          compteurObjets: compteur });
      const ev = record({ type: 'action-creee', player: pseudo,
        id: crypto.randomUUID(), nom: interpretation.nom,
        description: interpretation.description, icone: interpretation.icone,
        geste: interpretation.geste, dureeMs: interpretation.dureeMs,
        physique: interpretation.physique });
      const action = world.actionsCreees.get(ev.id);
      publierChatMuse('🎭 ' + pseudo + ' a créé une action pour tout le monde : « ' +
        action.nom + ' » ' + action.icone + '. Elle est dans le menu radial (E), et la communauté vote ' +
        texteDuree(VOTE_ACTION.secondes) + ' pour la garder ou la supprimer : pour ou contre, dans 🌳 Vie du parc. 🗳️');
      return send(res, 201, { action: actionPublique(action),
        message: '🎭 Action créée : « ' + action.nom + ' » ' + action.icone +
          ' — accessible à tout le monde dans le menu radial (E). La communauté vote pendant ' +
          texteDuree(VOTE_ACTION.secondes) + ' : majorité des votes exprimés, non-votes nuls. ' +
          'Gardée, elle vivra ' + texteDuree(VOTE_ACTION.vieSecondes) + ' de plus, puis nouveau vote.',
        compteurObjets: compteurObjets(), monde: snapshot() });
    }
    if (url.pathname === '/api/action/voter') {
      evaluerVotesActions();
      const action = world.actionsCreees.get(String(body.id || ''));
      if (!action) return send(res, 404, { erreur: 'action introuvable (déjà supprimée par la communauté ?)' });
      const sens = String(body.sens || '');
      if (sens !== 'pour' && sens !== 'contre')
        return send(res, 400, { erreur: 'vote « pour » ou « contre »' });
      if (!action.vote || action.vote.phase !== 'vote')
        return send(res, 409, { erreur: '« ' + action.nom + ' » n’est pas en vote en ce moment : elle vit sa prolongation, le prochain vote viendra' });
      const avant = action.vote.votes[pseudo];
      const comptes = comptesVote(action);
      const pour = comptes.pour + (sens === 'pour' && avant !== 'pour' ? 1 : 0) -
        (sens === 'contre' && avant === 'pour' ? 1 : 0);
      const contre = comptes.contre + (sens === 'contre' && avant !== 'contre' ? 1 : 0) -
        (sens === 'pour' && avant === 'contre' ? 1 : 0);
      record({ type: 'vote-action', player: pseudo, id: action.id, nom: action.nom,
        cycle: action.vote.cycle, sens, pour, contre });
      return send(res, 200, { action: actionPublique(world.actionsCreees.get(action.id)),
        monVote: sens, compteurObjets: compteurObjets(),
        message: (avant && avant !== sens ? 'Vote modifié : ' : 'Vote enregistré : ') +
          (sens === 'pour' ? '👍 pour' : '👎 contre') + ' l’action « ' + action.nom + ' » (' +
          pour + ' pour, ' + contre + ' contre). Modifiable jusqu’à la fin du vote.' });
    }
    if (url.pathname === '/api/creation') {
      // v12 : invite de commande en langage naturel. Le joueur décrit,
      // le chantier démarre avec échafaudage, et la création apparaît
      // quand le temps selon sa grandeur et sa complexité est écoulé.
      materialiserChantiers();
      const description = String(body.description || body.nom || '').trim();
      if (!description) return send(res, 400, { erreur: 'décris ce que tu veux créer, par exemple « une petite cabane avec une fenêtre »' });
      const borne = v => Number.isFinite(v) ? Math.max(-45, Math.min(45, Math.round(v * 10) / 10)) : null;
      const px = borne(Number(body.x)), pz = borne(Number(body.z));
      const x = px !== null && pz !== null ? px : Math.round((Math.random() * 40 - 20) * 10) / 10;
      const z = px !== null && pz !== null ? pz : Math.round((Math.random() * 40 - 20) * 10) / 10;
      const c = clotureContenant(x, z);
      if (c && !peutDansCloture(pseudo, c))
        return send(res, 403, { erreur: `ici, c'est le chez-soi clôturé de ${c.par} : seuls ${c.par} et ses invités peuvent y créer` });
      if (Math.hypot(x, z) < 2.2 || Math.hypot(x - 2, z - 2) < 2.2)
        return send(res, 403, { erreur: 'on ne crée pas sur l’entrée du parc ni sur Muse : éloigne-toi un peu' });
      const mesChantiers = [...world.chantiers.values()].filter(ch => ch.par === pseudo);
      if (mesChantiers.length >= 5)
        return send(res, 429, { erreur: 'tu as déjà 5 chantiers en cours : laisse-les avancer, puis reviens créer' });
      const refusObjet = refusPhysiqueObjet(description);
      if (refusObjet) return send(res, 422, { erreur: refusObjet, physique: true,
        refusPhysique: REFUS_PHYSIQUE_LISTE });
      const interpretation = interpreterDescription(description);
      // v13 : mémoire d'affichage comptabilisée ; pleine = on invite à
      // voter et à retirer ce qui ne sert à rien avant de créer plus.
      const compteur = compteurObjets();
      const cout = memoireObjetKo(interpretation);
      if (compteur.memoireUtiliseeKo + cout > compteur.memoireLimiteKo)
        return send(res, 409, { erreur: compteur.message +
          ' (mémoire : ' + compteur.memoireUtiliseeKo + '/' + compteur.memoireLimiteKo + ' Ko)',
          compteurObjets: compteur });
      const pretLe = new Date(Date.now() + interpretation.dureeReelleSecondes * 1000).toISOString();
      const ev = record({ type: 'creation-en-cours', player: pseudo,
        id: crypto.randomUUID(), nom: interpretation.nom,
        description: interpretation.description, forme: interpretation.forme,
        taille: interpretation.taille, complexite: interpretation.complexite,
        dureeSecondes: interpretation.dureeSecondes, pretLe, x, z });
      const chantier = world.chantiers.get(ev.id);
      // Petit objet quasi immédiat : si le délai est déjà écoulé à
      // l'échelle de test, il se matérialise tout de suite.
      materialiserChantiers();
      return send(res, 202, { chantier, message: messageChantier(chantier),
        interpretation, monde: snapshot() });
    }
    if (url.pathname === '/api/creation/annuler') {
      const ch = world.chantiers.get(String(body.id || ''));
      if (!ch) return send(res, 404, { erreur: 'chantier introuvable (déjà terminé ?)' });
      if (ch.par !== pseudo)
        return send(res, 403, { erreur: 'seul ' + ch.par + ' peut annuler son chantier' });
      record({ type: 'creation-annulee', player: pseudo, id: ch.id, nom: ch.nom });
      return send(res, 200, { annule: ch.nom, monde: snapshot() });
    }
    if (url.pathname === '/api/construction' || url.pathname === '/api/construction/annuler') {
      // v12 : la construction bloc par bloc a été retirée, à la demande
      // de Micaël. On crée désormais en décrivant, avec un chantier.
      return send(res, 410, { erreur: 'la construction bloc par bloc n’existe plus : décris ce que tu veux créer dans le menu Créer, l’échafaudage se posera et le temps fera le reste' });
    }
    if (url.pathname === '/api/demolition') {
      // Démolition lente et visible : commencer pose l'échafaudage,
      // progresser accumule l'effort tant que l'action est maintenue
      // (battements réguliers), annuler retire l'échafaudage et remet
      // l'effort à zéro. La destruction finale exige l'effort complet.
      const obj = world.objects.get(String(body.id || ''));
      if (!obj) return send(res, 404, { erreur: 'objet introuvable (déjà détruit ?)' });
      const action = String(body.action || '');
      if (action === 'annuler') {
        const d = demolitions.get(obj.id);
        if (d && d.par === pseudo) { demolitions.delete(obj.id); diffuser('demolition', { id: obj.id, annulee: true }); }
        return send(res, 200, { annulee: true, demolitions: demolitionsFraiches() });
      }
      const refus = refusDestruction(pseudo, obj);
      if (refus) return send(res, 403, { erreur: refus });
      const maintenant = Date.now();
      let d = demolitions.get(obj.id);
      if (action === 'commencer') {
        if (d && d.par !== pseudo && maintenant - d.dernierBattement < 2500)
          return send(res, 409, { erreur: `${d.par} est déjà en train de démolir « ${obj.nom} »` });
        d = { id: obj.id, nom: obj.nom, x: obj.x, z: obj.z, y: obj.y || 0, par: pseudo,
          debut: maintenant, dernierBattement: maintenant, effortMs: 0,
          dureeMs: dureeDemolitionMs(obj.nom, obj) };
        demolitions.set(obj.id, d);
        diffuserDemolition(d);
        return send(res, 200, { dureeMs: d.dureeMs, progression: 0, demolitions: demolitionsFraiches() });
      }
      if (action === 'progresser') {
        if (!d || d.par !== pseudo)
          return send(res, 409, { erreur: 'aucune démolition en cours : maintiens l\'action pour commencer' });
        const ecart = maintenant - d.dernierBattement;
        // Effort soutenu : on ne compte que le temps couvert par des
        // battements rapprochés ; un silence relâche l'effort.
        if (ecart <= 1500) d.effortMs += ecart;
        d.dernierBattement = maintenant;
        diffuserDemolition(d);
        return send(res, 200, { dureeMs: d.dureeMs,
          progression: Math.min(1, d.effortMs / d.dureeMs),
          terminee: d.effortMs >= d.dureeMs, demolitions: demolitionsFraiches() });
      }
      return send(res, 400, { erreur: 'action de démolition inconnue' });
    }
    if (url.pathname === '/api/destruction') {
      const obj = world.objects.get(String(body.id || ''));
      if (!obj) return send(res, 404, { erreur: 'objet introuvable (déjà détruit ?)' });
      const refus = refusDestruction(pseudo, obj);
      if (refus) return send(res, 403, { erreur: refus });
      const d = demolitions.get(obj.id);
      if (!d || d.par !== pseudo || d.effortMs < d.dureeMs)
        return send(res, 409, { erreur: 'démolition lente : maintiens l\'action Détruire jusqu\'au bout de l\'effort, l\'échafaudage montre la progression' });
      demolitions.delete(obj.id);
      diffuser('demolition', { id: obj.id, annulee: true });
      // v12 : démolition lente conservée, mais aucun matériau ne reste.
      record({ type: 'destruction', player: pseudo, id: obj.id, nom: obj.nom,
        objet: { id: obj.id, nom: obj.nom, x: obj.x, z: obj.z, par: obj.par,
          forme: obj.forme || null, taille: obj.taille || tailleDepuisNom(obj.nom, obj.piece),
          complexite: obj.complexite || 1, horsVote: !!obj.horsVote,
          ...(obj.piece ? { piece: obj.piece, y: obj.y || 0, rotation: obj.rotation || 0 } : {}) } });
      return send(res, 200, { ...snapshot(), elementsLaisses: [],
        message: '« ' + obj.nom + ' » est démoli. Aucun matériau ne reste au sol : la place est libre pour une nouvelle idée.' });
    }
    if (url.pathname === '/api/cloture') {
      const borne = (v, min, max) => Number.isFinite(v) ? Math.max(min, Math.min(max, Math.round(v * 10) / 10)) : null;
      const x = borne(Number(body.x), -42, 42), z = borne(Number(body.z), -42, 42);
      const hx = borne(Number(body.hx), 3, 10) ?? 6, hz = borne(Number(body.hz), 3, 10) ?? 6;
      if (x === null || z === null) return send(res, 400, { erreur: 'position de clôture requise' });
      // Pas de clôture sur la place centrale, l'entrée, Muse ou l'arrivée.
      const protege = [[0, 0, 'l\'entrée du parc'], [2, 2, 'Muse'], [0, 13, 'l\'arrivée des joueurs']];
      for (const [px, pz, quoi] of protege)
        if (Math.abs(px - x) <= hx && Math.abs(pz - z) <= hz)
          return send(res, 403, { erreur: `ta clôture ne peut pas englober ${quoi}` });
      if (Math.hypot(x, z) < 10)
        return send(res, 403, { erreur: 'la place centrale reste à tout le monde : pose ta clôture un peu plus loin' });
      for (const c of world.clotures.values()) {
        if (c.par === pseudo) continue;
        if (Math.abs(c.x - x) < c.hx + hx && Math.abs(c.z - z) < c.hz + hz)
          return send(res, 409, { erreur: `ce terrain recouvre le chez-soi clôturé de ${c.par}` });
      }
      const ancienne = [...world.clotures.values()].find(c => c.par === pseudo);
      const ev = record({ type: 'cloture', player: pseudo, id: crypto.randomUUID(),
        x, z, hx, hz, invites: ancienne ? ancienne.invites : [] });
      return send(res, 201, { cloture: world.clotures.get(ev.id), monde: snapshot() });
    }
    if (url.pathname === '/api/cloture/invites') {
      const c = [...world.clotures.values()].find(c => c.par === pseudo);
      if (!c) return send(res, 404, { erreur: 'tu n\'as pas encore de clôture : pose d\'abord ton chez-soi' });
      const invites = [...new Set((Array.isArray(body.invites) ? body.invites : [])
        .map(cleanPseudo).filter(i => i && i !== pseudo))].slice(0, 20);
      record({ type: 'cloture-invites', player: pseudo, id: c.id, invites });
      return send(res, 200, { cloture: world.clotures.get(c.id), monde: snapshot() });
    }
    if (url.pathname === '/api/cloture/retirer') {
      const c = [...world.clotures.values()].find(c => c.par === pseudo);
      if (!c) return send(res, 404, { erreur: 'tu n\'as pas de clôture à retirer' });
      record({ type: 'cloture-retrait', player: pseudo, id: c.id });
      return send(res, 200, snapshot());
    }
    if (url.pathname === '/api/presence') {
      const borne = v => Number.isFinite(v) ? Math.max(-48, Math.min(48, Math.round(v * 10) / 10)) : 0;
      const avant = presence.has(pseudo);
      const ACTIONS = ['debout','marche','court','assis','allonge','agenouille','saute','grimpe',
        'mange','boit','se-lave','se-coiffe','change-tenue','prie','caresse','embrasse','calin',
        'dort','se-repose','creuse','porte','pousse','tape','parle','joue','casse','cree','accroupi'];
      // v14 : une action créée par un joueur, si elle existe encore.
      const actionCreeeDemandee = typeof body.action === 'string' &&
        body.action.startsWith('action-creee:')
        ? world.actionsCreees.get(body.action.slice('action-creee:'.length)) : null;
      const entree = {
        pseudo, x: borne(Number(body.x)), z: borne(Number(body.z)),
        y: Number.isFinite(Number(body.y)) ? Math.max(0, Math.min(12, Math.round(Number(body.y) * 10) / 10)) : 0,
        yaw: Number.isFinite(Number(body.yaw)) ? Math.round(Number(body.yaw) * 100) / 100 : 0,
        action: ACTIONS.includes(body.action) ? body.action
          : actionCreeeDemandee ? 'action-creee:' + actionCreeeDemandee.id : 'debout',
        actionCreee: actionCreeeDemandee ? { id: actionCreeeDemandee.id,
          nom: actionCreeeDemandee.nom, icone: actionCreeeDemandee.icone,
          geste: actionCreeeDemandee.geste } : null,
        tenue: Number.isInteger(body.tenue) ? Math.max(0, Math.min(7, body.tenue)) : 0,
        porte: typeof body.porte === 'string' ? body.porte.slice(0, 24) : null,
        couleur: couleurPseudo(pseudo), vu: Date.now(),
      };
      presence.set(pseudo, entree);
      // v12 : dormir / se reposer restaure l'énergie, journalisé au
      // plus toutes les 10 minutes pour rester doux et persistant.
      if (['dort', 'se-repose', 'allonge'].includes(entree.action) &&
          Date.now() - (derniersRepos.get(pseudo) || 0) > 10 * 60 * 1000 &&
          world.players.has(pseudo)) {
        derniersRepos.set(pseudo, Date.now());
        record({ type: 'repos', player: pseudo, action: entree.action });
      }
      // v9 : exploration (16 clairières) et temps de présence, journalisés
      // seulement quand ils changent : les attributs survivent au redémarrage.
      const joueurConnu = world.players.get(pseudo);
      if (joueurConnu && !prisonActive(pseudo)) {
        const zone = Math.max(0, Math.min(3, Math.floor((entree.x + 48) / 24))) + '-' +
          Math.max(0, Math.min(3, Math.floor((entree.z + 48) / 24)));
        if (!(joueurConnu.zones || []).includes(zone))
          record({ type: 'exploration', player: pseudo, zone });
        const maintenantTemps = Date.now();
        const dernierTemps = dernierBattementTemps.get(pseudo);
        dernierBattementTemps.set(pseudo, maintenantTemps);
        if (dernierTemps && maintenantTemps - dernierTemps < 30000) {
          const accumule = (tempsAccumule.get(pseudo) || 0) + (maintenantTemps - dernierTemps) / 1000;
          if (accumule >= 300) {
            tempsAccumule.set(pseudo, 0);
            record({ type: 'presence-temps', player: pseudo, secondes: Math.round(accumule) });
          } else tempsAccumule.set(pseudo, accumule);
        }
      }
      if (!avant) diffuser('arrivee', { pseudo });
      diffuser('presence', presenceFraiche());
      return send(res, 200, etatEphemere());
    }

    if (url.pathname === '/api/interaction') {
      // v7 : ouvrir/fermer une porte ou un portail, pousser un objet,
      // ramasser/déposer/jeter un élément de base. Proximité vérifiée.
      const bornePos = v => Number.isFinite(v) ? Math.max(-48, Math.min(48, Math.round(v * 10) / 10)) : null;
      const px = bornePos(Number(body.x)), pz = bornePos(Number(body.z));
      if (px === null || pz === null) return send(res, 400, { erreur: 'position requise pour interagir' });
      const action = String(body.action || '');
      const presDe = (x, z, max = 4.5) => Math.hypot(px - x, pz - z) <= max;
      if (action === 'ouvrir' || action === 'fermer') {
        const id = String(body.id || '');
        const obj = world.objects.get(id);
        const clot = world.clotures.get(id);
        let cible = null, nomCible = '';
        if (obj && obj.piece === 'porte') { cible = obj; nomCible = 'la porte posée par ' + obj.par; }
        else if (obj && /maison|cabane|chalet|hutte/i.test(obj.nom)) { cible = obj; nomCible = 'la porte de « ' + obj.nom + ' »'; }
        else if (clot) { cible = { x: clot.x, z: clot.z + clot.hz }; nomCible = 'le portail chez ' + clot.par; }
        if (!cible) return send(res, 404, { erreur: 'aucune porte ni portail à ouvrir ici' });
        if (!presDe(cible.x, cible.z)) return send(res, 403, { erreur: 'approche-toi de ' + nomCible + ' pour l\'ouvrir' });
        if (clot && !peutDansCloture(pseudo, clot) && action === 'fermer')
          return send(res, 403, { erreur: 'seuls ' + clot.par + ' et ses invités peuvent fermer ce portail' });
        if (obj) { const refus = refusInteraction(pseudo, obj.x, obj.z); if (refus && obj.par !== pseudo) return send(res, 403, { erreur: refus }); }
        ouvertures.set(id, action === 'ouvrir');
        diffuser('ouverture', { id, ouvert: action === 'ouvrir', par: pseudo });
        return send(res, 200, { id, ouvert: action === 'ouvrir', ouvertures: Object.fromEntries(ouvertures) });
      }
      if (action === 'pousser') {
        const obj = world.objects.get(String(body.id || ''));
        if (!obj) return send(res, 404, { erreur: 'objet introuvable' });
        if (obj.protege) return send(res, 403, { erreur: 'cet objet est protégé, on ne le pousse pas' });
        if (obj.piece) return send(res, 403, { erreur: '« ' + obj.nom + ' » est une ancienne pièce du parc : on la démolit lentement, on ne la pousse pas' });
        if (!presDe(obj.x, obj.z)) return send(res, 403, { erreur: 'approche-toi de « ' + obj.nom + ' » pour le pousser' });
        const refus = refusInteraction(pseudo, obj.x, obj.z);
        if (refus && obj.par !== pseudo) return send(res, 403, { erreur: refus });
        if (obj.par !== pseudo && createurActif(obj.par))
          return send(res, 403, { erreur: `« ${obj.nom} » est protégé : son créateur ${obj.par} est actif, seul lui peut le déplacer` });
        let dx = Number(body.dx) || 0, dz = Number(body.dz) || 0;
        const norme = Math.hypot(dx, dz) || 1;
        dx = dx / norme * .8; dz = dz / norme * .8;
        const nx = Math.max(-47, Math.min(47, Math.round((obj.x + dx) * 10) / 10));
        const nz = Math.max(-47, Math.min(47, Math.round((obj.z + dz) * 10) / 10));
        const refusDest = refusInteraction(pseudo, nx, nz);
        if (refusDest && obj.par !== pseudo) return send(res, 403, { erreur: refusDest });
        record({ type: 'deplacement-objet', player: pseudo, id: obj.id, nom: obj.nom, x: nx, z: nz });
        return send(res, 200, snapshot());
      }
      if (action === 'ramasser' || action === 'deposer' || action === 'jeter') {
        // v12 : plus de matériaux à ramasser, porter ou jeter.
        return send(res, 410, { erreur: 'il n’y a plus de matériaux dans le parc : on crée en décrivant, et la démolition ne laisse rien au sol' });
      }
      if (action === 'taper') {
        // v12 : tout ce qu'un humain peut faire, avec responsabilité.
        // Taper fait perdre de l'énergie à l'autre, sans violence
        // graphique et sans mort ; la communauté réagit, et répéter
        // déclenche un avertissement de Muse dans la justice douce.
        const cible = cleanPseudo(body.cible);
        if (!cible || cible === pseudo)
          return send(res, 400, { erreur: 'choisis un autre joueur à proximité' });
        if (cible === 'Muse')
          return send(res, 403, { erreur: 'Muse est protégée : on ne tape pas l’habitante du parc, un câlin plutôt ? 🤗' });
        const presCible = presence.get(cible);
        if (!presCible || Date.now() - presCible.vu > 12000)
          return send(res, 404, { erreur: cible + ' n’est pas dans le parc en ce moment' });
        if (!presDe(presCible.x, presCible.z, 2.6))
          return send(res, 403, { erreur: 'approche-toi de ' + cible + ' pour interagir avec lui' });
        const cleCoup = pseudo + '>' + cible;
        if (Date.now() - (derniersCoups.get(cleCoup) || 0) < 5000)
          return send(res, 429, { erreur: 'doucement : laisse ' + cible + ' souffler' });
        derniersCoups.set(cleCoup, Date.now());
        record({ type: 'coup', player: pseudo, cible });
        const fatigueCible = etatFatigue(cible);
        publierChatMuse('👋 ' + pseudo + ' a tapé ' + cible + '. Ici, on peut tout faire, mais tout a des conséquences : ' +
          cible + ' perd de l’énergie (plus que ' + fatigueCible.energie + '). Un câlin répare mieux qu’un coup. 🧡');
        // Conséquence communautaire : 3 coups le même jour = avertissement.
        const aujourdHui = new Date().toISOString().slice(0, 10);
        const coupsAujourdHui = recentEvents.filter(ev => ev.type === 'coup' &&
          ev.player === pseudo && String(ev.at || '').startsWith(aujourdHui)).length;
        let avertissement = false;
        if (coupsAujourdHui >= 3 &&
            !world.avertissements.some(a => a.par === 'Muse' && a.cible === pseudo &&
              Date.now() - Date.parse(a.at) < 24 * 3600 * 1000)) {
          record({ type: 'avertissement', player: 'Muse', cible: pseudo,
            motif: 'coups répétés envers les autres joueurs' });
          avertissement = true;
          verifierPrison(pseudo);
          diffuser('justice', etatJustice());
        }
        diffuser('fatigue', { pseudo: cible, fatigue: fatigueCible, par: pseudo });
        return send(res, 200, { tape: cible, fatigueCible, avertissement,
          message: 'Tu tapes ' + cible + ' : il perd de l’énergie. La communauté a vu, et Muse aussi.' });
      }
      return send(res, 400, { erreur: 'interaction inconnue' });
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
      museRepondSiBesoin(message, pseudo);
      return send(res, 201, msg);
    }
    if (url.pathname === '/api/ballon') {
      const borne = (v, m) => Number.isFinite(v) ? Math.max(-m, Math.min(m, Math.round(v * 10) / 10)) : 0;
      if (body.action === 'prendre') { ballon.porteur = pseudo; ballon.vx = ballon.vz = ballon.vy = 0; }
      else if (body.action === 'poser') { if (ballon.porteur === pseudo) ballon.porteur = null; ballon.x = borne(Number(body.x), 47); ballon.z = borne(Number(body.z), 47); ballon.y = .45; ballon.vx = ballon.vz = ballon.vy = 0; }
      else if (body.action === 'lancer') {
        ballon.porteur = null;
        ballon.x = borne(Number(body.x), 47); ballon.z = borne(Number(body.z), 47); ballon.y = 1.4;
        ballon.vx = borne(Number(body.vx), 16); ballon.vz = borne(Number(body.vz), 16);
        const vyDemande = Number(body.vy);
        ballon.vy = Number.isFinite(vyDemande) ? Math.max(-2, Math.min(10, Math.round(vyDemande * 10) / 10)) : 5;
      } else return send(res, 400, { erreur: 'action ballon inconnue' });
      ballon.maj = Date.now();
      diffuser('ballon', ballon);
      return send(res, 200, ballon);
    }
    return send(res, 404, { erreur: 'introuvable' });
  });
});

initialiserVotesObjets();
evaluerVotesObjets();
evaluerVotesActions();
server.listen(PORT, () => console.log(`Parc prototype sur le port ${PORT}, journal seq=${world.seq}`));
