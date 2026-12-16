# Le parc de Muse — monde public 3D v2 temps réel + manette Xbox (15 décembre 2026)

Serveur zéro dépendance (Node ≥ 18) pour la lune o2switch dédiée, via
« Setup Node.js App » (Passenger, fichier de démarrage `app.js`, port lu
dans `process.env.PORT`). Le monde ne se remet jamais à zéro : chaque
visite, création et destruction est ajoutée au journal append-only
`data/journal.jsonl` sur la lune, et l'état est reconstruit depuis ce
journal à chaque démarrage. La v2 est rétrocompatible : même journal,
mêmes routes d'origine, aucun format modifié.

## Fichiers à téléverser dans le dossier `parc` de la lune

Exactement deux fichiers, côte à côte, qui remplacent ceux de la v1 :

1. `app.js` — le serveur du monde v2.
2. `parc.html` — le parc 3D première personne v2.

Ne pas toucher au dossier `data/` de la lune : il contient le journal du
monde réel. Le remplacer remettrait le monde à zéro.

## Déploiement (Gestionnaire de fichiers cPanel)

1. cPanel de la lune → **Gestionnaire de fichiers** → dossier `parc`.
2. Téléverser `app.js` et `parc.html` en remplaçant les existants.
   Vérifier les noms exacts, sans espace à la fin.
3. cPanel → **Setup Node.js App** → application `parc` → **Restart**.
4. Ouvrir l'adresse du parc, entrer un pseudo, se promener.
   Vérification rapide : `/api/sante` répond `{"ok":true,"seq":...,"version":2}`.
5. Test à deux : ouvrir le parc dans deux navigateurs (ou téléphone +
   ordinateur) avec deux pseudos différents. Chacun doit voir l'autre
   bouger, créer un objet doit le faire apparaître chez l'autre presque
   aussitôt avec un message, et le chat doit passer dans les deux sens.

Si `parc.html` est absent, `app.js` sert une page de repli qui l'indique,
et l'API continue de fonctionner.

## Ce qui est nouveau en v2

- **Temps réel des créations/destructions** : flux Server-Sent Events
  (`GET /api/evenements`), les objets apparaissent avec une petite
  animation d'éclosion et disparaissent en tourbillonnant, avec un
  message « ✨ X a créé une fontaine ». Si l'hébergeur bloque le flux,
  le navigateur bascule tout seul sur une interrogation courte toutes
  les 1,5 s (`GET /api/changements?depuis=<seq>`) qui ne transfère que
  les nouveautés. Resynchronisation complète de sécurité toutes les 30 s.
- **Présence des joueurs** : chaque joueur envoie sa position et son
  orientation toutes les 1,8 s (`POST /api/presence`, mémoire seulement,
  jamais journalisé, expiré après 12 s d'inactivité). Les autres voient
  un personnage coloré avec le pseudo au-dessus de la tête, qui bouge en
  douceur, s'assoit et saute avec son joueur. Message quand quelqu'un entre.
- **Discussion entre joueurs** : bouton 💬 Chat (ou touche Entrée),
  messages de 180 caractères maximum, anti-spam (1 message / 1,2 s),
  filtre de mots grossiers côté serveur, historique éphémère des
  30 derniers messages (rien n'est journalisé).
- **Muse vivante** : elle se promène doucement autour de la place,
  s'arrête et se tourne vers le joueur proche, fait coucou, accueille
  les arrivants et réagit aux créations/destructions par des bulles de
  texte scriptées au-dessus de sa tête. Aucune IA externe, aucun coût.
- **Actions du quotidien** : s'asseoir/se lever (bouton ou touche C,
  visible par les autres, bouger relève), sauter (Espace, déjà là),
  et un **ballon partagé** (bouton ⚽ ou touche B) : s'approcher pour le
  prendre, recliquer pour le lancer devant soi, rebonds simples,
  état partagé entre tous les joueurs, éphémère.
- **Ciel de Pessac, météo réelle et jour/nuit réels** (décision de
  Micaël, 16 décembre 2026, remplace l'ancien cycle de 12 minutes) :
  point fixe Pessac, près de Bordeaux (44.806, -0.632). Le joueur ne
  règle plus rien. Jour et nuit suivent le fuseau Europe/Paris et les
  lever/coucher du soleil à Pessac, avec les phases aurore, matin, midi,
  après-midi, crépuscule et nuit. La météo réelle de Pessac pilote le
  jeu : nuageux réel = nuages dans le ciel, pluie = pluie, neige,
  brouillard, orage, soleil, et la couverture nuageuse assombrit
  réellement la luminosité du parc. Source gratuite sans clé côté
  serveur : Open-Meteo, réponse mise en cache 15 minutes (réessai au
  plus toutes les 5 minutes en cas d'échec). Si Open-Meteo est
  injoignable, repli propre : dernière météo connue si elle existe,
  sinon heure locale de Paris avec lever/coucher approximatifs selon le
  mois et ciel neutre, le parc ne casse jamais. Tout est calculé côté
  serveur, donc tous les joueurs voient le même ciel. Bandeau discret en
  haut à droite : « ☀️ Pessac · 14:28 · Après-midi · Soleil · 14°C ».
- **Modération minimale** : filtre de mots grossiers basique appliqué
  côté serveur aux pseudos, noms d'objets et messages de chat.
- Inchangé : entrée et Muse protégées, limite de 5 destructions par
  joueur et par jour, attributs, formes d'objets selon le nom,
  déplacement ZQSD/joystick, panneau Joueurs.

## Manette Xbox (Gamepad API, ajout du 15 décembre 2026)

Aucun changement côté serveur : tout est dans `parc.html`, le déploiement
reste les deux mêmes fichiers. Branche la manette (USB ou Bluetooth) et
appuie sur un bouton : le navigateur la reconnaît, un badge
« 🎮 Manette connectée » s'affiche en bas à gauche avec son nom, une
petite vibration confirme, et l'aide des commandes apparaît quelques
secondes. Le bouton **Affichage** la réaffiche ou la masque.

| Commande | Action |
|---|---|
| Stick gauche | Se déplacer (analogique, zone morte anti-dérive) |
| Stick droit | Regarder ; clic du stick droit : regard recentré |
| Croix directionnelle | Se déplacer |
| **A** | Sauter (maintenir pour enchaîner) ; à l'écran d'entrée, entrer dans le parc |
| **X** | Interagir / créer : crée l'objet si un nom est écrit, prend ou lance le ballon s'il est à portée, sinon ouvre le champ « Ce serait bien d'avoir… » |
| **Y** | Ouvrir / fermer le chat |
| **B** | Détruire l'objet visé (avec confirmation), sinon ballon ; pendant l'écriture, referme le clavier |
| **LB** | S'asseoir / se lever |
| **RB**, clic stick gauche ou **RT** | Courir |
| **Menu** | Panneau Joueurs |
| **Affichage** | Aide des commandes manette |

Clavier/souris et tactile restent inchangés et utilisables en même
temps que la manette. Pendant l'écriture (pseudo, création, chat), les
sticks sont ignorés pour ne pas bouger en tapant. La déconnexion est
détectée et signalée. Écrire un nom d'objet ou un message demande
toujours un clavier (physique ou virtuel du téléphone) : la manette
déclenche ensuite la création avec X ou l'envoi du chat avec Y.

## API

D'origine, inchangées : `GET /api/monde`, `POST /api/visite`,
`POST /api/creation {pseudo, nom, x, z}`, `POST /api/destruction`,
`GET /api/sante` (ajoute `version: 2`).
Nouvelles : `GET /api/meteo` (ciel de Pessac : heure Europe/Paris,
phase du jour, temps réel, température, couverture nuageuse,
luminosité, lever/coucher du soleil, source),
`GET /api/evenements?depuis=<seq>` (SSE, événement `meteo` à chaque
rafraîchissement Open-Meteo),
`GET /api/changements?depuis=<seq>&chat=<id>`,
`POST /api/presence {pseudo, x, z, yaw, action}`,
`POST /api/chat {pseudo, message}`,
`POST /api/ballon {pseudo, action: prendre|poser|lancer, ...}`.
Présence, chat et ballon vivent en mémoire : un redémarrage les efface,
le monde journalisé, lui, ne bouge pas.

## Tests effectués en local (copie isolée, journal de test effacé)

Serveur lancé sur port libre : santé v2, page 3D servie, visite,
création, flux SSE recevant en direct création/arrivée/présence/chat/
ballon, présence avec action « assis », chat filtré (« merde » → `***`),
anti-spam refusé, nom d'objet filtré, ballon pris puis lancé,
changements depuis un seq, destruction de Muse refusée (403),
destruction normale, et après redémarrage le monde journalisé intact
(seq, joueurs, attributs) pendant que présence et chat repartent vides.
Syntaxe du client 3D vérifiée. Manette testée en simulation (fausse
manette Xbox injectée dans le code client) : zone morte des sticks,
stick droit qui tourne le regard, badge de connexion, A saute, X crée
ou ouvre le champ, Y ouvre le chat, B détruit la cible ou prend le
ballon, LB s'assoit, RB court, Menu ouvre les joueurs, déconnexion
détectée. Ciel de Pessac testé le 16 décembre 2026 sur copie isolée :
`/api/meteo` a servi la météo réelle d'Open-Meteo (Pessac 14:28,
après-midi, soleil, 14 °C, couverture 0 %, lever 08:33, coucher 17:22,
luminosité 0,94), page 3D servie, visite + création, puis après
redémarrage monde journalisé intact et météo toujours servie ; repli
testé avec une adresse Open-Meteo volontairement invalide : heure de
Paris, phase après-midi, lever/coucher approximatifs du mois, source
`repli-heure-locale`, santé OK. Journal de test effacé après.
Limite honnête : le rendu 3D et le flux
SSE à travers Passenger/o2switch, et une vraie manette Xbox branchée,
n'ont pas pu être vus en vrai ici ;
si SSE est bloqué sur le mutualisé, le repli polling prend le relais
automatiquement, premier test à deux à faire par Micaël après
téléversement.

## Ce qui reste

- **Voix et réponses IA de Muse** : pas encore dans le parc public.
  Il faudra un service IA côté serveur (clé à protéger, coût par
  visite, limites par joueur) et la voix du navigateur comme dans le
  parc privé. Muse parle pour l'instant en bulles scriptées.
- **Vrai temps réel WebSocket** : SSE + repli polling suffisent pour
  les objets, le chat et la présence douce ; des mouvements au
  centième de seconde ou un football précis demanderaient WebSocket,
  à vérifier sur le mutualisé.
- **Nom et adresse du monde**, pseudo libre ou compte léger, zones
  protégées supplémentaires, modération plus poussée : à trancher
  avec Micaël.
- Rien n'est mis en public sans l'accord de Micaël.
