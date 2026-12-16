# Le parc de Muse — bac à sable public 3D v5 (16 décembre 2026)

> **État : v5 préparée en local, NON poussée sur GitHub, NON déployée.**
> Carte blanche de Micaël pour préparer et tester ; le push GitHub et
> le déploiement restent à faire ensuite. La production n'a pas été
> touchée par cette préparation.

Décision de Micaël, 16 décembre 2026 au soir : retour à l'idée de
départ, le **bac à sable vierge et magique** où tout le monde vient
discuter, jouer et construire ce qu'il veut. Le projet de ville de
Pessac (v3/v4, et une v5 intérieurs préparée en local mais jamais
poussée ni déployée) est **gardé pour plus tard, un autre jour** ; il
n'est pas abandonné, mais ce n'est plus le monde de base.

Serveur zéro dépendance (Node ≥ 18) pour la lune o2switch dédiée, via
« Setup Node.js App » (Passenger, fichier de démarrage `app.js`, port lu
dans `process.env.PORT`). Le monde ne se remet jamais à zéro : chaque
visite, création et destruction est ajoutée au journal append-only
`data/journal.jsonl` sur la lune, et l'état est reconstruit depuis ce
journal à chaque démarrage. La v5 est rétrocompatible : même journal,
mêmes routes d'origine, aucun format modifié, créations existantes
aux mêmes coordonnées.

## Fichiers à téléverser dans le dossier `parc` de la lune

Exactement deux fichiers, côte à côte :

1. `app.js` — le serveur du monde v5.
2. `parc.html` — le parc 3D première personne, bac à sable vierge.

Ne pas toucher au dossier `data/` de la lune : il contient le journal du
monde réel. Le remplacer remettrait le monde à zéro.

## Déploiement

Le dépôt GitHub est `lanoixdesign/parc-de-muse`. Après push de cette
v5 sur GitHub, le déploiement sur la lune se fait depuis le Terminal
du cPanel ou en SSH depuis le Windows de Micaël, en une ligne :

```sh
ssh -i $HOME/.ssh/parc_lune sc5rlrp7010@sc5rlrp7010.universe.wf "cd parc && git pull && touch tmp/restart.txt"
```

Ne jamais toucher au dossier `data/` de la lune : il contient le
journal du monde réel, dont la fontaine et la maison déjà créées.
Vérification rapide : `/api/sante` répond
`{"ok":true,"seq":...,"version":5}`. Test à deux : ouvrir le parc dans
deux navigateurs (ou téléphone + ordinateur) avec deux pseudos
différents ; chacun doit voir l'autre bouger, une création doit
apparaître chez l'autre presque aussitôt, et le chat doit passer.

Si `parc.html` est absent, `app.js` sert une page de repli qui
l'indique, et l'API continue de fonctionner.

## Ce qui change en v5 : retour au bac à sable

- **Décor ville retiré** : plus d'avenues, de bâtiments du décor,
  d'église/mairie/gare, de limites de ville ni de panneau de ville.
- **Parc de base enrichi** : grande pelouse aux variations douces,
  allées de sable en croix et en diagonales, deux allées circulaires,
  place centrale pavée avec l'entrée du parc et Muse protégées comme
  point de départ, bosquets d'arbres, bancs, lampadaires, massifs de
  fleurs, haie circulaire comme limite du parc, et de grandes
  clairières libres à créer.
- **Collisions conservées** : le joueur ne traverse pas les créations
  solides des joueurs (maison, fontaine, marchand de glace, arbre,
  banc, statue, manège, bibliothèque, café...), les arbres, bancs et
  lampadaires du parc, ni la haie des limites. Glissement le long des
  murs plutôt que blocage sec, déplacement en petits pas anti-traversée
  même à pleine course, saut possible par-dessus les obstacles bas
  (fontaine, fleurs). Le lac et le pont restent traversables. Muse
  respecte aussi les obstacles pendant sa promenade.
- **Ballon qui rebondit** sur les murs et sur les limites du parc :
  trajectoire simulée de façon déterministe depuis l'état serveur
  (pas fixe 1/60 s), donc le même rebond sur tous les écrans.
- **Portes des maisons de joueurs préparées** : chaque maison créée
  est modélisée en murs avec un segment « porte » fermé, porte visible
  avec encadrement clair, poignée dorée et marche. C'est l'architecture
  qui permettra, à une étape suivante, de rentrer dans les bâtiments ;
  pour l'instant les portes restent fermées et protègent les intérieurs.
- **Météo réelle, sans nom de ville affiché** : le ciel reste celui du
  point fixe décidé par Micaël (météo réelle de Pessac via Open-Meteo,
  jour/nuit Europe/Paris, phases aurore/matin/midi/après-midi/
  crépuscule/nuit, luminosité impactée par la couverture nuageuse),
  mais le bandeau n'affiche plus le nom de la ville : seulement
  l'heure, la phase, le temps et la température, par exemple
  « ☀️ 14:28 · Après-midi · Soleil · 14°C ». Le champ `lieu` a aussi
  été retiré de la réponse `/api/meteo`.
- **Créations préservées** : la fontaine (-12,9 ; 4,5) et la maison
  (0,6 ; -23,2) restent à leurs coordonnées, le décor évite de les
  recouvrir, comme le point d'arrivée des joueurs (0, 13).
- Tout le reste est conservé : journal persistant, temps réel SSE +
  repli polling, présence, chat, ballon partagé, manette Xbox,
  entrée et Muse protégées, limite de 5 destructions par joueur et
  par jour, attributs, modération minimale, zéro dépendance npm,
  primitives instanciées pour rester sobre sur téléphone.

## Historique court

- **v4** (poussée sur GitHub le 16 décembre 2026, commit `a87e907`) :
  Pessac stylisée comme monde de base et collisions avec les murs.
  Remplacée par cette v5 bac à sable ; le projet ville est gardé
  pour plus tard.
- **v3** : Pessac monde de base (place, avenues nommées, église,
  mairie, gare, espaces verts, limites de ville).
- **v2** : temps réel SSE + polling, présence des joueurs, chat,
  Muse vivante en bulles scriptées, s'asseoir, ballon partagé,
  ciel réel du point fixe, manette Xbox.

## Manette Xbox (Gamepad API)

Aucun changement côté serveur : tout est dans `parc.html`. Branche la
manette (USB ou Bluetooth) et appuie sur un bouton : le navigateur la
reconnaît, un badge « 🎮 Manette connectée » s'affiche en bas à gauche
avec son nom, une petite vibration confirme, et l'aide des commandes
apparaît quelques secondes. Le bouton **Affichage** la réaffiche ou la
masque.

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
`GET /api/sante` (ajoute `version: 5`).
Temps réel et ciel : `GET /api/meteo` (heure Europe/Paris, phase du
jour, temps réel, température, couverture nuageuse, luminosité,
lever/coucher du soleil, source ; aucun nom de lieu),
`GET /api/evenements?depuis=<seq>` (SSE, événement `meteo` à chaque
rafraîchissement Open-Meteo),
`GET /api/changements?depuis=<seq>&chat=<id>`,
`POST /api/presence {pseudo, x, z, yaw, action}`,
`POST /api/chat {pseudo, message}`,
`POST /api/ballon {pseudo, action: prendre|poser|lancer, ...}`.
Présence, chat et ballon vivent en mémoire : un redémarrage les efface,
le monde journalisé, lui, ne bouge pas.

## Tests effectués en local (copie isolée, journal de test effacé)

V5 bac à sable testée le 16 décembre 2026 : santé `version: 5`, page
servie sans nom de ville dans l'interface, monde avec fontaine et
maison aux coordonnées réelles, météo sans champ `lieu`, création,
logique de collision extraite du client, persistance après
redémarrage. Détail dans le rapport de préparation. Limite honnête :
le rendu 3D n'a pas été vu dans un vrai navigateur dans cet
environnement ; le premier test visuel sera celui de Micaël après
push GitHub et `git pull` sur la lune.

## Ce qui reste

- **Protection du monde ouvert** (direction validée par Micaël) :
  créations protégées tant que leur créateur est actif, démolition
  lente et visible, chez-soi avec clôtures, journal-caméra et justice
  communautaire, par étapes.
- **Rentrer dans les bâtiments** : les portes des maisons de joueurs
  sont préparées ; ouvrir les intérieurs demandera de trancher la
  protection des intérieurs privés avec Micaël avant tout code.
- **Projet ville de Pessac** : gardé pour plus tard, un autre jour,
  si Micaël le relance.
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
