# Le parc de Muse — expérience sociale 3D v15 (16 décembre 2026)

> **État : v15 préparée en local, NON poussée sur GitHub, NON déployée.**
> Grande refonte demandée par Micaël le 16 décembre 2026 au soir, avec
> carte blanche : ce n'est pas un jeu, c'est une expérience sociale,
> une simulation de vie simple mais complète. Le push GitHub sera fait
> ensuite par l'agent principal, puis Micaël déploiera par `git pull`.
> La production n'a pas été touchée par cette préparation, ni son journal.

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
journal à chaque démarrage. La v15 est rétrocompatible : même journal
(les attributs, la justice douce et les reconstructions s'y ajoutent
sans changer les anciens événements ; une ancienne destruction se
reconstruit depuis sa création d'origine), mêmes routes d'origine,
créations existantes aux mêmes coordonnées.

## Fichiers à téléverser dans le dossier `parc` de la lune

Exactement deux fichiers, côte à côte :

1. `app.js` — le serveur du monde v15.
2. `parc.html` — le parc 3D première personne, expérience sociale épurée, vote des objets et des actions créées.

Ne pas toucher au dossier `data/` de la lune : il contient le journal du
monde réel. Le remplacer remettrait le monde à zéro.

## Déploiement

Le dépôt GitHub est `lanoixdesign/parc-de-muse`. Après push de cette
v15 sur GitHub, le déploiement sur la lune se fait depuis le Terminal
du cPanel ou en SSH depuis le Windows de Micaël, en une ligne :

```sh
ssh -i $HOME/.ssh/parc_lune sc5rlrp7010@sc5rlrp7010.universe.wf "cd parc && git pull && touch tmp/restart.txt"
```

Ne jamais toucher au dossier `data/` de la lune : il contient le
journal du monde réel, dont la fontaine et la maison déjà créées.
Vérification rapide : `/api/sante` répond
`{"ok":true,"seq":...,"version":15}`. Test à deux : ouvrir le parc dans
deux navigateurs (ou téléphone + ordinateur) avec deux pseudos
différents ; chacun doit voir l'autre bouger, une création doit
apparaître chez l'autre presque aussitôt, et le chat doit passer.

Si `parc.html` est absent, `app.js` sert une page de repli qui
l'indique, et l'API continue de fonctionner.

## Ce qui change en v15 : correctif du gel à l'entrée, manette Xbox complète, tactile

Signalé par Micaël le 16 décembre 2026 au soir : en entrant dans le
parc, tout s'arrêtait, impossible de bouger, seuls les menus
s'ouvraient. **Cause trouvée** : la boucle d'animation appelait
encore `majFantome()`, l'aperçu fantôme de la construction bloc par
bloc, retirée en v12 mais dont l'appel était resté. Dès l'entrée,
chaque image plantait avant le rendu : écran figé, menus DOM encore
vivants. **Correctif** : appel retiré, et **garde-fou anti-gel** —
chaque morceau fragile de la boucle (manette, cible, interaction,
intérieur, trajectoire, étiquettes) est isolé, le rendu a lieu quoi
qu'il arrive : une erreur d'animation ou d'affichage ne fige plus
jamais le déplacement ni l'écran, elle est contournée avec un message
doux, une seule fois.

- **Manette Xbox exploitée entièrement, comme un vrai jeu** :
  stick gauche se déplacer, stick droit regarder (sensibilité et
  inversion des paramètres respectées), **A** sauter / valider,
  **B** retour / annuler (maintenu : casser l'objet visé lentement),
  **X** menu radial des actions, **Y** écrire avec le menu de
  lettres, **LT maintenu** viser la trajectoire du ballon, **RT**
  lancer (sinon poser/prendre), **LB/RB** onglet ou action
  précédente/suivante dans les menus et le radial (RB maintenu dans
  le parc : courir), **appui stick gauche** courir, **appui stick
  droit** s'accroupir / se relever (aussi touche **V** au clavier,
  visible par les autres, regard plus bas, pas plus lent),
  **croix directionnelle** actions rapides (⬆ parler, ⬇ s'asseoir,
  ⬅ prendre le ballon, ➡ créer), **Start** menu du parc (Échap),
  **Select/Affichage** vie du parc. Dans le menu du parc, la manette
  navigue au focus (croix/stick), A valide, et A ou Y sur un champ
  ouvre le menu de lettres pour ce champ (chat, créer, action…).
- **Menu tactile bien exploité** : joystick virtuel à gauche,
  regarder au doigt à droite, ◎ actions, ⚙️ menu, et boutons
  tactiles clairs **⬆️ sauter, 💬 parler, ✨ créer, ⚽ prendre**,
  sans clavier.
- Santé : `version: 15`. Tout le reste est conservé : journal
  rétrocompatible, fontaine et maison hors vote, temps réel,
  présence, chat, ballon, vue souris, météo réelle sans nom de
  ville, interface épurée, radial complet, créer par invite, vote
  communautaire des objets et des actions, destruction lente,
  fatigue, étiquettes discrètes 1 m, clôtures, protections, Muse
  vivante, attributs, justice douce.

## Ce qui changeait en v14 : actions créées par les joueurs, physique humaine

Décision de Micaël, 16 décembre 2026 au soir : il y a peut-être des
**actions humaines auxquelles on n'a pas pensé**. Les joueurs peuvent
les demander/créer, et tout ce qui est créé par les joueurs est gardé
ou supprimé selon la communauté.

- **Créer une action par invite** (menu 🧍 Actions) : le joueur décrit
  le geste (« danser la valse », « jongler », « méditer sous un
  arbre »). L'interprétation locale en français, sans IA externe
  activée, choisit une **famille de geste sobre** (danse, musique,
  calme, sport, social, créatif, nature, cuisine, joie, observation,
  geste doux) et une icône. L'action devient **accessible à tout le
  monde dans le menu radial (E)**, dans la grille Actions et dans
  🌳 Vie du parc, avec bouton « Faire » ; elle est visible par les
  autres joueurs via la présence (`action-creee:<id>`), animée sobrement
  selon son geste, au sol, gravité et collisions respectées.
- **Vote communautaire comme les objets** : **24 heures** pour voter
  **pour ou contre**, un vote par joueur, modifiable, **non-votes
  nuls**, **majorité des votes exprimés** (2 pour, 1 contre : elle
  reste). Gardée, **durée de vie prolongée d'une semaine** (48 heures
  en bénéfice du doute si égalité ou aucun vote), puis **nouveau
  vote** ; perdue, elle est **supprimée du radial**, trace au
  journal-caméra. Tout est journalisé (`action-creee`, `vote-action`,
  `vote-action-debut`, `vote-action-resultat`) : persistant après
  redémarrage, échéances rattrapées au réveil. Doublon refusé avec
  renvoi au vote, action déjà dans le radial refusée, 5 actions
  créées actives maximum par joueur.
- **Physique humaine non négociable** : quand on crée un objet, on crée
  la physique qui va avec ; quand on crée une fonctionnalité, elle
  respecte la physique possible. **Voler, s'élever dans le ciel,
  traverser les murs ou le sol, se téléporter, devenir invisible,
  changer la physique ou la gravité du monde, marcher sur l'eau,
  super-vitesse ou super-force, sauter par-dessus une maison, lire
  les pensées, changer le temps, supprimer les besoins du corps,
  changer de taille, commander la météo, dupliquer** : refus poli et
  clair en français (422), avec la raison et le geste humain le plus
  proche proposé. Même règle pour les objets à physique impossible
  (tapis volant, téléporteur, maison invisible…). Les gestes humains
  proches restent permis : faire voler un **cerf-volant**, sauter à
  la corde, lancer un avion en papier.
- **Compteur mémoire objets + actions** : le compteur du parc compte
  aussi les actions créées (présentes, en vote, en vie prolongée,
  créées depuis le début) et leur **mémoire d'affichage** dans la
  jauge totale ; mémoire pleine, création d'objet ou d'action refusée
  poliment avec le message invitant à voter et à retirer ce qui ne
  sert à rien.
- Attribut **🎭 Créateur d'actions du parc**, Muse explique les
  actions créées et la physique humaine dans le chat. Durées
  réglables pour les tests : `PARC_VOTE_ACTION_SECONDES` (défaut
  24 h), `PARC_VIE_ACTION_SECONDES` (prolongation).

## Ce qui changeait en v13 : vie et vote des objets, compteur du parc

Décision de Micaël, 16 décembre 2026 au soir : **un objet créé a une
durée de vie et doit recevoir le vote de la communauté**, puisque ça
touche tout le monde.

- **24 heures pour voter** après la création : petite **barre de vote
  au-dessus de l'objet** (verte pour, rouge contre, part bien
  démarquée, compteurs visibles), sous la même règle discrète que les
  noms (1 m au plus du bord, dans le regard, 10 étiquettes maximum).
  On vote aussi dans le menu **🌳 Vie du parc** (liste des objets en
  vote, boutons 👍 Pour / 👎 Contre, temps restant) ou avec le menu
  radial **E** près de l'objet visé.
- **Un vote par joueur, modifiable** pendant la fenêtre. **Ne pas
  voter, c'est un bulletin nul** : les non-votes ne comptent pas.
- Au bout de 24 heures, la **majorité des votes exprimés** l'emporte,
  sans tenir compte du nombre de joueurs en ligne : 2 pour et 1
  contre, l'objet reste.
- S'il reste, **durée de vie prolongée selon sa taille** : 48 heures
  pour petit/moyen, **une semaine** pour grand/très grand, puis
  **nouveau vote de 24 heures**, et ainsi de suite. Pendant la
  prolongation, la barre discrète montre le temps restant.
- S'il perd, il **disparaît doucement, sans matériaux**, avec trace au
  journal-caméra et **reconstruction possible** selon les règles
  existantes ; l'objet reconstruit revote pendant 24 heures.
- **Égalité ou aucun vote : choix bienveillant**, bénéfice du doute —
  l'objet reste 48 heures, puis la communauté revote. Il ne part que
  si les contre dépassent les pour.
- Les **créations historiques de Micaël, la fontaine (-12,9 ; 4,5) et
  la maison (0,6 ; -23,2), sont protégées et hors vote**, tout comme
  l'entrée, Muse et les anciennes pièces bâties bloc par bloc (voter
  chaque bloc n'aurait pas de sens ; elles restent démolissables).
  Les autres créations d'avant la v13 ouvrent leur premier vote de
  24 heures au démarrage de la v13, journalisé, pour laisser le temps
  de voter. Tout est journalisé (`vote-objet-debut`, `vote-objet`,
  `vote-objet-resultat`) : persistant après redémarrage, échéances
  rattrapées au réveil du serveur.
- **Compteur d'objets du serveur, visible par tous dans le menu**
  (🌳 Vie du parc en détail, ✨ Créer en résumé) : objets présents,
  objets créés depuis le début, objets encore possibles estimés, et
  surtout **mémoire consacrée à l'affichage des objets**,
  comptabilisée selon les créations (estimation en Ko par
  taille/complexité, chantiers réservés compris), avec **jauge
  claire**. Limite par défaut 16 Mo. À partir de 80 %, message
  bienveillant invitant à voter et à retirer ce qui ne sert à rien ;
  mémoire pleine, la création est refusée poliment avec le même
  message, le temps de faire de la place.
- Durées et limite réglables par l'environnement serveur pour les
  tests : `PARC_VOTE_OBJET_SECONDES` (défaut 24 h),
  `PARC_VIE_OBJET_SECONDES` (prolongation), `PARC_MEMOIRE_OBJETS_KO`
  (défaut 16384).

## Ce qui changeait en v12 : expérience sociale, simulation de vie

Vision de Micaël : on peut tout faire, dans la limite de la physique
humaine et de la protection des individus, avec la responsabilité de
chacun et les conséquences dans la communauté.

- **Créer par invite en langage naturel, plus de bloc par bloc, plus
  de matériaux** : le joueur décrit ce qu'il veut (« une petite cabane
  avec une fenêtre », « une grande maison avec un jardin »).
  L'interprétation locale en français, sans IA externe activée,
  reconnaît une forme connue, une taille et une complexité.
  L'**échafaudage** se pose devant lui avec le message « revenez dans
  une heure, deux heures, un jour » : petit objet quasi immédiat
  (fleurs, ballon, trou), banc quelques minutes, fontaine ou arbre
  moins d'une heure, cabane environ une heure et demie, maison
  environ quatre heures, grande et complexe jusqu'à douze heures,
  très grand (château, tour immense) environ un jour. Plus c'est
  grand et fastidieux, plus ça prend du temps, ce qui invite à
  revenir. Le chantier est journalisé (`creation-en-cours`), visible
  par tous avec sa progression, annulable par son créateur, et il se
  matérialise tout seul à l'échéance, même si le joueur est absent.
  Architecture prête pour une vraie interprétation intelligente plus
  tard, désactivée et sans clé en dur. Les anciennes pièces bâties
  restent dans le monde et démolissables ; les anciens matériaux au
  sol sont ignorés à la relecture du journal.
- **Destruction conservée, sans matériaux** : démolition lente et
  visible comme avant, effort soutenu, échafaudage, protection par
  présence et clôtures ; mais rien ne reste au sol.
- **Interface épurée** : presque rien à l'écran, à part la
  **température et la météo** en haut à droite, le bouton **⚙️ en
  haut à gauche** et le bouton radial discret ◎. Le menu du bas et
  les panneaux permanents ont disparu. **Échap ou ⚙️** ouvre un menu
  simple à onglets adaptés à la plateforme : **Actions, Créer,
  Joueurs, Vie du parc, Paramètres, Aide** (sensibilité du regard,
  regard inversé, étiquettes discrètes, retour à l'entrée).
- **Menu radial complet (E ou ◎)** : d'abord ce qui est proche ou
  visé (porte, banc, ballon, joueur, Muse, création à casser), puis
  **toutes les actions humaines, toujours disponibles** : parler,
  jouer, prendre/porter, casser, taper, créer, manger, boire,
  dormir, se reposer, prier, câlin, caresser, embrasser, se laver,
  se coiffer, changer de tenue, s'allonger, s'agenouiller, s'asseoir,
  creuser, ouvrir/fermer, pousser, jeter le ballon. Grimper reste
  naturel, jamais proposé.
- **Conséquences** : **taper** un joueur proche lui fait perdre de
  l'énergie (−8), sans violence graphique et sans mort. Muse le dit
  dans le chat, le journal-caméra le signe, et trois coups le même
  jour déclenchent un avertissement dans la justice douce existante
  (prison du parc et vote restent aux seuils communautaires). Muse
  est protégée : on ne la tape pas.
- **Fatigue comme dans les Sims** : l'énergie baisse avec le temps de
  présence du jour, **plafond doux de 8 heures par jour**, aucun
  blocage brutal ; fatigué, on avance plus lentement et des messages
  bienveillants invitent au repos. **Dormir, se reposer ou s'allonger
  restaure** l'énergie (journalisé, au plus toutes les 10 minutes).
  Les coups reçus fatiguent aussi. Tout est persistant après
  redémarrage.
- Tout le reste est conservé : journal rétrocompatible, fontaine et
  maison aux coordonnées réelles, temps réel SSE + repli polling,
  présence, chat, ballon et lancer visé, manette Xbox et menu de
  lettres, vue souris naturelle, météo réelle sans nom de ville
  affiché, étiquettes discrètes à 1 m dans le regard (10 maximum),
  clôtures et chez-soi, protections, Muse vivante, attributs,
  justice douce, zéro dépendance npm. Santé : `version: 12`.

## Ce qui changeait en v11 : étiquettes discrètes

Demandé par Micaël après essai des contrôles v10 :

- **Nom des objets à 1 m au plus** : créations, éléments de base,
  porte posée, clôture de chez-soi, échafaudage de démolition, entrée,
  chat du parc et panneaux d'événement ne montrent leur nom que si le
  joueur est à **1 m au plus du bord de l'objet** (pour une fontaine ou
  une maison, on mesure depuis le bord, pas depuis le centre). Le
  bandeau de l'objet visé au centre suit la même règle. Au-delà, rien
  ne s'affiche.
- **Uniquement dans la direction du regard** : l'objet doit être dans
  un **cône de regard de 40°** autour de la direction visée. Derrière,
  sur le côté ou hors du cône, l'étiquette reste cachée.
- **Jamais plus de 10 à la fois** : plafond global de **10 étiquettes
  affichées simultanément**, noms de personnes compris, donc jamais
  plus de 10 objets. Les plus proches et les mieux centrées dans le
  regard passent d'abord.
- **Discrètement** : petites étiquettes sombres semi-transparentes,
  texte clair, **fondu doux** à l'approche de la limite de distance ou
  du bord du cône, et disparition immédiate hors distance ou hors cône.
- **Joueurs et Muse un peu plus visibles, mais sobres** : leurs noms
  peuvent apparaître jusqu'à **8 m**, dans un cône de 55°, avec la même
  petite étiquette sobre et le même plafond global de 10.
- Tout le reste est conservé : journal rétrocompatible, fontaine et
  maison aux coordonnées réelles, temps réel SSE + repli polling,
  présence, chat, ballon, manette Xbox, actions et besoins, grimpe
  naturelle, menu radial E, A pour prendre, lancer visé, vue souris,
  lettres manette, bâtir bloc par bloc, météo réelle sans nom de ville
  affiché, clôtures, protection par présence, démolition lente
  laissant des éléments de base, Muse vivante, attributs, justice
  douce, entrée et Muse protégées, zéro dépendance npm.
  Santé : `version: 11`.

## Ce qui change en v10 : refonte des contrôles

Demandée par Micaël après essai de la v9, point par point :

- **Panneaux qui ne bloquent plus la vue** : Actions et Bâtir sont des
  panneaux **latéraux compacts à gauche**, Vie du parc à droite, tous
  **repliables** en cliquant leur titre. En mode bâtir, choisir une
  pièce replie le panneau : l'aperçu fantôme au centre reste toujours
  entièrement visible. La barre du bas est compacte et défilante.
- **Grimpe naturelle, plus jamais proposée** : aucune invite
  permanente, ni dans le menu d'interactions ni dans les actions de
  vie. Avancer (ou sauter) contre un arbre, un mur bas, un rocher, une
  clôture, un banc ou un bloc accroche tout seul, comme dans les
  jeux ; avancer monte, reculer descend, le côté longe la surface,
  saut lâche en douceur, arrivée sur le dessus quand c'est possible.
- **Menu radial des interactions (touche E)** : E près d'un objet
  ouvre une roue d'actions contextuelles — ouvrir/fermer, s'asseoir,
  s'allonger, ramasser et porter, pousser, câlin à Muse, ballon,
  déposer, lancer. Choix à la souris (geste ou clic), aux chiffres,
  aux flèches + Entrée, au tactile, et à la manette (X ouvre, stick
  désigne, A valide, B ferme). Échap ferme.
- **A pour prendre** : la touche A (lettre, clavier français) prend
  directement l'élément ou le ballon proche, sans ouvrir le menu.
- **Viser et lancer** : **clic droit maintenu** affiche la **courbe
  de trajectoire** et l'anneau d'atterrissage de l'objet porté
  (élément ou ballon, même gravité que le ballon) ; **clic gauche**
  lance le long de cette courbe, relâcher le clic droit annule. Le
  serveur borne l'atterrissage entre 1 et 14 m et refuse toujours le
  chez-soi clôturé d'un autre. La hauteur du regard règle la portée.
- **Vue souris naturelle** : un premier clic dans le parc capture la
  souris (pointer lock, règle du navigateur), ensuite **bouger la
  souris suffit, sans cliquer** ; Échap la libère pour les boutons.
  Les **flèches directionnelles tournent la vue** (elles ne déplacent
  plus). En mode bâtir, souris capturée, le clic gauche pose la pièce.
  Au tactile, glisser à droite regarde toujours.
- **Écrire à la manette** : Y ouvre un **menu de lettres à l'écran**
  (minuscules, majuscules, accents, chiffres, ponctuation), navigable
  au stick et à la croix ; A choisit, X espace, B efface, Y valide et
  envoie, Affichage annule. Le clavier physique peut aussi taper
  dedans.
- Tout le reste est conservé : journal rétrocompatible, fontaine et
  maison aux coordonnées réelles, temps réel SSE + repli polling,
  présence, chat, ballon, manette Xbox, actions et besoins, bâtir
  bloc par bloc, météo réelle sans nom de ville affiché, clôtures,
  protection par présence, démolition lente laissant des éléments de
  base, Muse vivante, attributs, justice douce, entrée et Muse
  protégées, zéro dépendance npm. Santé : `version: 10` (remplacée par la v11).

## Ce qui changeait en v9 : Muse vivante et vie commune (étapes 4 et 5)

- **Muse vivante, pilotée par le serveur** : elle se promène de point
  en point et vient vers les joueurs proches sans les coller, se
  tourne vers eux, imite leurs actions douces (prier, câlin, manger,
  s'asseoir…), vit selon ses besoins doux (faim, soif, énergie,
  hygiène) et accueille les nouveaux comme les habitués. Sa position
  est partagée en temps réel (SSE `muse` + repli polling) : tout le
  monde la voit au même endroit. Le pseudo « Muse » est réservé.
- **Réponses dans le chat** : Muse répond en français, de façon
  variée et contextuelle — salutations, météo réelle et heure (sans
  jamais afficher de nom de ville), idées de construction, besoins,
  saison, événement du jour, attributs du joueur, créations récentes,
  chat du parc, ballon, aide. Garde-fous anti-spam : une réponse par
  joueur toutes les 8 secondes, une parole toutes les 4 secondes,
  probabilité selon qu'on s'adresse à elle ou qu'on est proche.
- **Architecture IA préparée, désactivée** : de vraies réponses
  intelligentes pourront être branchées plus tard via une API, sans
  aucune clé en dur. Elle ne s'active que si l'hébergeur définit
  `PARC_MUSE_IA_ACTIF=1`, `PARC_MUSE_IA_URL` et `PARC_MUSE_IA_CLE`
  (et éventuellement `PARC_MUSE_IA_MODELE`) dans l'environnement du
  serveur. Limites de coût intégrées : `PARC_MUSE_IA_MAX_JOUR`
  (100 par défaut), `PARC_MUSE_IA_MAX_PAR_JOUEUR_HEURE` (10),
  `PARC_MUSE_IA_DELAI_MS` (8000), réponses courtes, et repli
  automatique et propre sur les réponses scriptées en cas d'erreur,
  de dépassement ou de désactivation. La clé n'est jamais journalisée
  ni renvoyée au client ; `/api/muse/etat` ne montre que l'état et
  les plafonds. **Rien n'est activé en v9.**
- **Attributs des joueurs** selon leurs actions, leur temps et leurs
  activités, calculés depuis le journal donc persistants, affichés
  gentiment (panneau Joueurs et panneau Vie du parc) : 🌱/✨/🌟
  créateur, 🧱/🏗️ bâtisseur (pièces posées), 🌻/🌳 jardinier
  (nature, graines, terre), 🧭/🗺️ explorateur (16 clairières du
  parc, journalisées à la première entrée dans chacune), 🧡/💛 ami
  de Muse (discussions, au plus une comptée par heure), 🛡️ gardien
  (reconstructions, avertissements, votes), ♻️ recycleur (éléments
  ramassés), 🏡 habitué et ⏳ pilier (visites et temps de présence).
  Aucun titre négatif : détruire ne rapporte rien.
- **Justice communautaire douce**, panneau **🌳 Vie du parc** :
  **journal-caméra** consultable des événements récents
  (`/api/journal-camera`), **reconstruction** d'une création détruite
  depuis le journal (3 par jour et par joueur, clôtures respectées,
  créateur d'origine conservé), **avertissement** motivé et visible
  (1 par paire et par heure, 3 par jour et par émetteur), **prison du
  parc** automatique et bienveillante — coin réflexion clôturé dans un
  coin du parc, 10 minutes, on peut discuter mais pas créer ni
  démolir — seulement après **3 avertissements de 3 joueurs
  différents en 7 jours**, et **vote de bannissement** : pause de
  24 h seulement après **3 votes différents ET 3 avertissements
  distincts en 7 jours**, votants un peu connus du parc (2 visites ou
  1 création). Muse et l'entrée toujours protégées, jamais de
  sanction contre soi-même. Durées réglables par l'hébergeur
  (`PARC_PRISON_SECONDES`, `PARC_BANNISSEMENT_SECONDES`).
- **Vie du parc** : **animaux doux** — 5 oiseaux qui tournent
  au-dessus de la place, 8 papillons près des fleurs (absents la nuit
  et sous la pluie), et le **chat du parc** étiqueté, qui se promène,
  s'assoit et regarde les joueurs proches ; **saisons selon la date**
  (pétales au printemps, feuilles dorées en automne, flocons légers
  en hiver, ciel et météo toujours réels) ; **petits événements** —
  🧺 marché des éléments le samedi (étals près de la place), 🏆
  concours de construction doux le dimanche (podium et bannière),
  🌻 journée du jardin le mercredi, journée douce les autres jours —
  annoncés par Muse et dans le panneau Vie du parc.
- Tout le reste est conservé : journal rétrocompatible, fontaine et
  maison aux coordonnées réelles, temps réel SSE + repli polling,
  présence, chat, ballon, manette Xbox, actions et besoins, grimper,
  interactions, bâtir bloc par bloc, météo réelle sans nom de ville
  affiché, clôtures, protection par présence, démolition lente
  laissant des éléments de base, entrée et Muse protégées, zéro
  dépendance npm. Santé : `version: 9` (remplacée par la v10).

## Ce qui changeait en v8 : bâtir de ses mains (étape 3)

- **Construction bloc par bloc et pièce par pièce** : panneau **🧱 Bâtir**
  (touche G, bouton tactile, LT de la manette pour poser). Blocs de bois,
  pierre, brique et verre (1 m, empilables), toit en pente, porte,
  fenêtre, et meubles (lit, table, chaise, lampe, tapis, bibliothèque).
  **Aperçu fantôme** translucide devant soi (cadre vert si l'emplacement
  est libre, rouge s'il chevauche une pièce), pose sur une grille de
  0,5 m, viser un bloc empile au-dessus, **rotation** par quarts de tour
  (touche X, croix de la manette en mode bâtir), **annulation de sa
  dernière pièce** (avec remboursement de l'élément consommé ; si une
  pièce est au-dessus, on retire d'abord celle du dessus). Collisions
  réelles et grimpe sur les blocs ; on passe sous un toit assez haut.
- **Consommation des éléments de base** : si le joueur porte un élément
  compatible (planche/bois pour un bloc de bois, pierre, brique, verre,
  tuile pour un toit, métal pour une lampe…), il est consommé à la pose
  et journalisé. Sans élément porté, bâtir reste libre et joyeux. Nouvel
  élément de base : le **verre**, laissé par les blocs de verre et les
  fenêtres démolies, ramassable et réutilisable comme les autres.
- **Portes et fenêtres posables** dans une construction : la porte posée
  s'ouvre et se ferme pour tout le monde (E, état diffusé en temps réel,
  collision réelle : fermée bloque, ouverte laisse passer), la fenêtre
  est transparente mais solide.
- **Intérieurs visitables et meublables** : les maisons créées sont
  maintenant creuses (murs avec vraie ouverture de porte, fenêtres
  vitrées, plancher bois), on entre par la porte ouverte, on pose des
  meubles dedans (ils se posent près de soi pour ne pas traverser les
  murs), la **lumière intérieure** des maisons et des lampes s'allume
  doucement la nuit, et le **toit devient transparent pour celui qui est
  dedans seulement** — localement, sur son écran ; les autres joueurs
  voient toujours la maison entière. Même chose sous un toit ou un bloc
  de plafond bâti de ses mains. S'asseoir sur une chaise posée,
  s'allonger sur un lit posé, avec E.
- **Visite des maisons des autres** selon les règles existantes :
  protection par présence (créateur actif = seul lui détruit), clôtures
  et invités (construire chez autrui seulement si invité), démolition
  lente et visible **pièce par pièce** (bloc 3 s, porte/meuble 4 s)
  laissant l'élément de base de chaque pièce. Une pièce bâtie ne se
  pousse pas : elle se démonte.
- Tout le reste est conservé : journal rétrocompatible, fontaine et
  maison aux coordonnées réelles, temps réel SSE + repli polling,
  présence, chat, ballon, manette Xbox, actions et besoins, grimper,
  interactions, météo réelle sans nom de ville affiché, clôtures,
  entrée et Muse protégées, zéro dépendance npm.

## Ce qui changeait en v7 : corps, physique et interactions (étape 2)

- **Actions humaines** pour le joueur et Muse, animations sobres et
  aucune nudité : marcher, courir, sauter, s'asseoir, s'allonger,
  s'agenouiller, manger, boire, se laver, se coiffer, changer de tenue
  (couleurs), prier, caresser, embrasser, câlin, dormir, se reposer,
  creuser un trou (journalisé comme création « un trou »), prendre,
  porter, déposer, jeter, pousser, ouvrir/fermer, grimper. Panneau
  **🧍 Actions** (touche R, bouton LB de la manette), postures visibles
  par les autres joueurs via la présence, Muse imite ou répond quand
  elle est proche et vit aussi selon ses besoins.
- **Besoins doux** affichés gentiment pour le joueur et Muse : faim,
  soif, énergie, hygiène. Ils baissent lentement et les actions les
  restaurent. Aucun échec ni punition : ce sont des invitations à vivre.
- **Grimper** : invite contextuelle près d'un arbre, d'un rocher, d'une
  clôture, d'un mur bas ou d'une création solide. Avancer monte,
  reculer descend, côté longe la surface, E ou saut lâche en douceur,
  arrivée sur le dessus quand c'est possible (branche, toit, clôture,
  banc). Chute douce sans violence, atterrissage sur les supports.
- **Interactions avec les objets** : invite claire en français selon
  l'objet proche ou visé, touche **E**, bouton tactile ou **X** de la
  manette. Ouvrir/fermer la porte d'une maison de joueur et le portail
  d'un chez-soi (état diffusé à tous en temps réel, collision réelle :
  fermé bloque, ouvert laisse passer), s'asseoir sur un banc du décor
  ou créé, prendre et porter le ballon ou un élément, déposer, jeter,
  pousser un objet (déplacement journalisé, protection par présence et
  clôtures respectées), câlin à Muse.
- **La démolition laisse des éléments de base** : planches, pierres,
  briques, tuiles, bois, feuilles, terre, graines, métal selon ce qui
  était construit, déposés au sol autour de l'emplacement, visibles par
  tous, journalisés dans l'événement de destruction (rétrocompatible).
  Ramassables avec E, portés visiblement, inventaire journalisé par
  joueur, réutilisables pour construire (l'élément porté est consommé
  par la création), déposables et jetables. Protection par présence,
  démolition lente et limite quotidienne inchangées.
- Tout le reste est conservé : journal rétrocompatible, fontaine et
  maison aux coordonnées réelles, temps réel SSE + repli polling,
  présence (avec hauteur, action, tenue, objet porté), chat, ballon,
  manette Xbox, météo réelle sans nom de ville affiché, collisions,
  clôtures et chez-soi, entrée et Muse protégées, zéro dépendance npm.

## Ce qui changeait en v6 : protection du monde (étape 1)

Direction validée par Micaël : bâtir est joyeux et rapide, détruire est
lent, visible et assumé, et personne ne se réveille avec sa création
rasée sans savoir par qui.

- **Protection par présence** : une création ne peut pas être détruite
  par un autre joueur tant que son créateur est actif, présent dans le
  parc ou venu ces **7 derniers jours**. Le créateur peut toujours
  détruire ses propres créations. Refus clair en français, avec le nom
  du créateur, et cadenas 🔒 sur l'objet visé dans l'interface. Après
  7 jours d'absence du créateur, la création redevient démolissable
  par les autres, lentement et visiblement. Vérifié côté serveur,
  aussi bien au début de la démolition qu'à la destruction finale.
- **Démolition lente et visible** : fini le clic qui détruit. Il faut
  **maintenir** l'action Détruire (bouton, touche F, ou bouton B de la
  manette maintenu) pendant un effort soutenu selon la taille : petit
  objet 4 s, objet moyen 6 s, grand objet 15 s, maison ou manège 45 s.
  Un **échafaudage** orange/rouge se pose autour de l'objet, visible
  par tous les joueurs en temps réel (SSE, repli polling), avec une
  barre de progression en 3D et dans l'interface. Relâcher annule et
  remet l'effort à zéro. L'effort est vérifié côté serveur par
  battements réguliers : la destruction finale sans effort complet est
  refusée, même en appelant l'API directement. Limite de 5
  destructions par joueur et par jour conservée.
- **Chez-soi avec clôtures** : bouton 🏡 Clôture pour poser une clôture
  en bois de 12 × 12 m autour de soi, portail entrouvert au sud,
  panneau « 🏡 Chez X ». À l'intérieur, **seuls le propriétaire et ses
  invités peuvent construire et détruire** ; tout le monde peut entrer
  par le portail ou sauter par-dessus (1,1 m), et le ballon rebondit
  sur la clôture. Bouton 👥 Invités pour gérer la liste (20 maximum),
  bouton Retirer ma clôture pour rouvrir le terrain. Une clôture par
  joueur, déplaçable en gardant ses invités ; pas de clôture sur la
  place centrale, l'entrée, Muse ou l'arrivée des joueurs, ni en
  recouvrement du chez-soi d'un autre. Clôtures et invités sont
  journalisés : ils survivent aux redémarrages, comme les créations.
- Tout le reste est conservé : journal persistant rétrocompatible,
  fontaine et maison aux coordonnées réelles, temps réel SSE + repli
  polling, présence, chat, ballon, manette Xbox, météo réelle sans nom
  de ville affiché, collisions avec glissement, portes des maisons
  préparées, entrée et Muse protégées, zéro dépendance npm.

## Ce qui changeait en v5 : retour au bac à sable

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

- **v8** (préparée en local le 16 décembre 2026, non poussée) : bâtir
  de ses mains, blocs empilables, portes/fenêtres posables, intérieurs
  meublés, toit transparent quand on est dedans.
- **v7** (poussée sur GitHub le 16 décembre 2026) : corps, besoins doux,
  actions de vie, grimper, interactions, éléments de base.
- **v6** (déployée le 16 décembre 2026) : protection du monde,
  démolition lente visible, chez-soi avec clôtures.
- **v5** (poussée sur GitHub le 16 décembre 2026, commit `9eb3aba`) :
  retour au parc bac à sable vierge, collisions, météo sans nom de
  ville affiché.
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
reconnaît, un message discret le confirme, une petite vibration aussi, et l'aide des commandes
apparaît quelques secondes. Le bouton **Affichage** la réaffiche ou la
masque.

| Commande | Action |
|---|---|
| Stick gauche | Se déplacer (analogique, zone morte anti-dérive) |
| Stick droit | Regarder ; clic du stick droit : regard recentré |
| Croix directionnelle | Se déplacer |
| **A** | Sauter ; valider dans le menu radial et le menu de lettres ; à l'écran d'entrée, entrer dans le parc |
| **X** | Menu radial de toutes les actions humaines (stick pour désigner, A pour valider, B pour fermer) ; dans le menu de lettres : espace |
| **LT** | Menu Créer : décrire ce qu'on veut créer, l'échafaudage se pose |
| **Y** | Écrire dans le chat : menu de lettres à l'écran (stick/croix naviguer, A choisir, X espace, B effacer, Y valider et envoyer, Affichage annuler) |
| **B maintenu** | Casser lentement l'objet visé (effort soutenu, relâcher annule, aucun matériau ne reste), sinon ballon ; pendant l'écriture, referme le clavier |
| **LB** | Menu Actions |
| **RB**, clic stick gauche ou **RT** | Courir |
| **Menu** | Menu du parc à onglets |
| **Affichage** | Aide des commandes manette |

Clavier/souris et tactile restent utilisables en même temps que la
manette. Avancer contre un arbre ou un mur fait grimper tout seul,
aussi à la manette. Pendant l'écriture au clavier physique (pseudo,
création), les sticks sont ignorés pour ne pas bouger en tapant ; le
chat, lui, s'écrit entièrement à la manette avec le menu de lettres
(Y). La déconnexion est détectée et signalée.

## API

Actions créées v14 : `POST /api/action/creer {pseudo, description}`
(interprétation locale, geste sobre, 201 avec `action`, `message`,
`compteurObjets`, `monde` ; **422** avec `physique: true` et la raison
si la physique humaine est impossible, 409 doublon/déjà là/mémoire
pleine, 429 au-delà de 5 actions actives),
`POST /api/action/voter {pseudo, id, sens: pour|contre}` (un vote par
joueur, modifiable pendant la fenêtre, 409 hors fenêtre).
`GET /api/monde` ajoute `actionsCreees` (id, nom, description, icone,
geste, dureeMs, physique, par, at, `vote {phase, cycle, debut, fin,
pour, contre, dernierResultat?}`) et `physiqueRefus` (liste des refus
en français) ; l'état éphémère et `GET /api/journal-camera` portent
aussi `actionsCreees`. Le `compteurObjets` inclut `actionsCreees`,
`actionsPresentes`, `actionsEnVote`, `actionsEnVieProlongee`,
`memoireActionsKo`, et `memoireUtiliseeKo` = objets + chantiers +
actions. La présence accepte `action: "action-creee:<id>"` si
l'action existe encore, partagée avec `actionCreee {id, nom, icone,
geste}`. `POST /api/creation` répond aussi **422** pour un objet à
physique impossible. `GET /api/sante` répond `version: 14`.
Vote des objets v13 : `POST /api/objet/voter {pseudo, id, sens: pour|contre}`
(un vote par joueur, modifiable pendant la fenêtre de 24 h ; 403 hors
vote/historique, 409 hors fenêtre ; renvoie `vote`, `monVote`,
`compteurObjets`, `message`). `GET /api/monde` ajoute `compteurObjets`
(objets créés/présents/en vote/en vie prolongée/hors vote, chantiers,
mémoire utilisée/limite/restante en Ko, pourcentage, objets restants
estimés, message) et, par objet, `horsVote`, `taille`, `vote {phase:
vote|vie, cycle, debut, fin, pour, contre, dernierResultat?}` ; l'état
éphémère et `GET /api/journal-camera` portent aussi `compteurObjets`.
Création v12 : `POST /api/creation {pseudo, description, x, z}`
(interprétation locale française, chantier journalisé, réponse 202
avec `chantier`, `message` « revenez dans… » et `interpretation` ;
refusée dans le chez-soi clôturé d'un autre sans invitation, et en
409 si la mémoire d'affichage des objets est pleine),
`POST /api/creation/annuler {pseudo, id}` (son propre chantier).
`GET /api/monde` ajoute `chantiers`, `elements: []` (plus de
matériaux) et, par joueur, `fatigue {energie, minutesAujourdhui,
plafondMinutesJour, message}` ; l'état éphémère ajoute `fatigues` et
`chantiers`. `POST /api/construction` et
`POST /api/construction/annuler` répondent **410** : la construction
bloc par bloc a été retirée. `POST /api/destruction` exige toujours
une démolition lente terminée, respecte protection et clôtures, et
renvoie `elementsLaisses: []`.
Protection : `POST /api/demolition {pseudo, id,
action: commencer|progresser|annuler}` (échafaudage diffusé en SSE
`demolition`), `POST /api/cloture {pseudo, x, z, hx, hz}`,
`POST /api/cloture/invites {pseudo, invites}`,
`POST /api/cloture/retirer {pseudo}`.
Interactions : `POST /api/interaction {pseudo, action, x, z, ...}`
avec `ouvrir|fermer` (porte ou portail, SSE `ouverture`),
`pousser {id, dx, dz}`, `taper {cible}` (proximité vérifiée,
cooldown 5 s, −8 énergie pour la cible, journalisé, SSE `fatigue`,
avertissement communautaire après 3 coups le même jour) ;
`ramasser|deposer|jeter` répondent **410** (plus de matériaux).
Fatigue : présence avec action `dort|se-repose|allonge` journalise
un `repos` restaurateur au plus toutes les 10 minutes.
Temps réel et ciel : `GET /api/meteo` (heure Europe/Paris, phase du
jour, temps réel, température, couverture nuageuse, luminosité,
lever/coucher du soleil, source ; aucun nom de lieu),
`GET /api/evenements?depuis=<seq>` (SSE, événement `meteo` à chaque
rafraîchissement Open-Meteo),
`GET /api/changements?depuis=<seq>&chat=<id>`,
`POST /api/presence {pseudo, x, z, y, yaw, action, tenue, porte}`,
`POST /api/chat {pseudo, message}`,
`POST /api/ballon {pseudo, action: prendre|poser|lancer, x?, z?, vx?, vz?, vy?}`
(v10 : `vy` du lancer visé, borné −2 à 10).
Présence, chat et ballon vivent en mémoire : un redémarrage les efface,
le monde journalisé, lui, ne bouge pas.

## Tests effectués en local (copie isolée, journal de test effacé)

V14 actions créées par les joueurs testée le 16 décembre 2026 sur
copie isolée, journal de test effacé après, `data/` local toujours
vide : santé `version: 14`, page avec création d'action et radial,
aucun nom de ville dans le client, fontaine/maison historiques hors
vote, liste des refus de physique exposée, refus 422 avec raison
claire pour voler, s'élever dans le ciel, traverser les murs, se
téléporter, changer la physique du monde, devenir invisible, et
objet « tapis volant » ; permis : faire voler un cerf-volant (défaut
trouvé et corrigé par les tests), action « danser la valse » créée
avec geste danse (préfixes empilés « je veux pouvoir… » corrigés),
doublon et action déjà dans le radial refusés en 409, compteur
mémoire objets + chantiers + actions vérifié, présence avec action
créée partagée et action inconnue retombant en debout, votes 2 pour
1 contre visibles et modifiables, majorité pour = action gardée en
vie prolongée avec résultat conservé, majorité contre = action
supprimée, vote hors fenêtre refusé en 409, aucun vote = bénéfice
du doute, trace au journal-caméra, persistance après redémarrage
(actions, prolongations, compteur historique, fontaine/maison),
attribut créateur d'actions. **42 vérifications vertes** à durées
accélérées (`PARC_VOTE_ACTION_SECONDES=3`,
`PARC_VIE_ACTION_SECONDES=60`). Syntaxe serveur et client vérifiée,
aucun identifiant d'interface en double. Limite honnête : le rendu
3D des gestes d'actions créées et du radial allongé n'a pas été vu
dans un vrai navigateur ici ; premier test visuel par Micaël après
push GitHub et `git pull`.

V13 vie et vote des objets testée le 16 décembre 2026 sur copie
isolée, journal de test effacé après, `data/` local toujours vide :
santé `version: 13`, fontaine (-12,9 ; 4,5) et maison (0,6 ; -23,2)
historiques hors vote, ancienne pièce hors vote, premier vote ouvert
pour un ancien banc, compteur d'objets et mémoire comptabilisée,
page avec vote/compteur/barre de vote et aucun nom de ville, vote
refusé sur la fontaine (403), vote contre puis modifié en pour,
2 pour et 1 contre visibles, fleurs créées par invite matérialisées
en vote, majorité pour = banc en vie prolongée avec dernier résultat
conservé, majorité contre = fleurs disparues sans matériaux,
fontaine/maison intactes, trace au journal-caméra, reconstruction
possible après vote puis nouveau vote de l'objet reconstruit, vote
hors fenêtre refusé (409), aucun vote = bénéfice du doute (reste),
prolongation écoulée = nouveau vote cycle 2, égalité 1-1 = reste.
**28 vérifications vertes** à durées accélérées
(`PARC_VOTE_OBJET_SECONDES=3`, `PARC_VIE_OBJET_SECONDES=4`), plus
persistance après redémarrage (phase, dernier résultat, compteur,
fontaine/maison) et création refusée en 409 mémoire pleine avec
message bienveillant. Syntaxe serveur et client vérifiée. Limite
honnête : le rendu 3D de la barre de vote et de la jauge n'a pas été
vu dans un vrai navigateur ici ; premier test visuel par Micaël
après push GitHub et `git pull`.

V12 expérience sociale testée le 16 décembre 2026 sur copie isolée,
journal de test effacé après, `data/` local toujours vide : santé
`version: 12`, page épurée avec menu à onglets et menu radial, sans
barre du bas ni panneau de construction, aucun nom de ville dans le
client, aucun identifiant d'interface manquant ou en double,
rétrocompatibilité fontaine (-12,9 ; 4,5), maison (0,6 ; -23,2),
ancienne pièce et anciens matériaux ignorés, fatigue depuis le temps
de présence journalisé, création par invite « une grande maison avec
un jardin et une terrasse » en chantier avec message « revenez
dans… » et durée en heures, chantier visible sans objet matérialisé,
petit objet « des fleurs » quasi immédiat puis matérialisé après le
délai à l'échelle de test, très grand plafonné à un jour, annulation
de chantier refusée pour un autre et acceptée pour la créatrice,
construction bloc par bloc et ramassage de matériaux refusés en 410,
taper un joueur proche (−8 énergie, cooldown, Muse protégée),
sommeil qui restaure l'énergie, démolition lente complète puis
destruction sans aucun matériau, persistance après redémarrage du
chantier, des créations, de la destruction, du coup journalisé et du
journal-caméra. **36 vérifications vertes**, syntaxe serveur et
client vérifiée. Limite honnête : le rendu 3D du menu épuré, du
radial complet et des échafaudages de chantier n'a pas été vu dans un
vrai navigateur ici ; premier test visuel par Micaël après push
GitHub et `git pull`.

V11 étiquettes discrètes testée le 16 décembre 2026 sur copie isolée,
journal de test effacé après : santé `version: 11`, page avec logique
d'étiquettes (distance objet 1 m, cône 40°, maximum 10, noms de
personnes sobres) et aucun nom de ville dans le client,
rétrocompatibilité fontaine (-12,9 ; 4,5), maison (0,6 ; -23,2) et
élément d'un ancien journal, création, puis persistance de la fontaine,
de la maison, de la création et de l'élément après redémarrage.
18 vérifications serveur vertes. Logique client extraite et testée :
bord de fontaine et de maison à exactement 1 m, clôture mesurée au
périmètre, objet à 0,99 m accepté et à 1,01 m refusé, cône de 40°
(39° accepté, 41° et derrière refusés), fondus de distance et d'angle,
personne acceptée à 7,5 m et refusée à 8,01 m, 15 objets réduits à 10,
objets + personnes plafonnés à 10 au total ; registre simulé : 10
étiquettes visibles au maximum, Muse visible à 7 m, objet lointain ou
derrière invisible, disparition immédiate hors cône, nettoyage d'une
étiquette retirée. 26 tests de logique pure et 8 tests de registre
verts. Syntaxe serveur et client vérifiée, dossier `data/` local
toujours vide. Limite honnête : le rendu 3D réel des petites
étiquettes n'a pas été vu dans un vrai navigateur ici ; premier test
visuel par Micaël après push GitHub et `git pull`.

V10 refonte des contrôles testée le 16 décembre 2026 sur copie isolée,
journal de test effacé après : santé `version: 10`, page avec menu
radial E, menu de lettres manette, trajectoire de visée, pointer lock,
A pour prendre, panneaux Actions/Bâtir latéraux à gauche, plus aucune
invite « E · Grimper » et aucun nom de ville dans le client,
rétrocompatibilité fontaine (-12,9 ; 4,5) et maison (0,6 ; -23,2) et
élément d'un ancien journal, ramassage, lancer visé atterrissant à la
distance de la courbe (8,4 m), distance bornée à 14 m côté serveur,
lancer sans stock refusé, ballon lancé avec le `vy` de la courbe et
borné à 10, chat envoyé comme après validation du menu de lettres,
persistance de l'élément lancé et des créations après redémarrage.
Logique client extraite et testée : grimpe naturelle tout contre un
arbre, un rocher (seuil corrigé : les rochers de 1,35 m étaient sous
l'ancien seuil de 1,4 m), un banc, une clôture, un bloc bâti et un mur
de maison, lampadaire non grimpable, rien de proposé à distance ;
courbe de lancer : portée à plat ~9,1 m, regarder haut lance plus
loin, bas plus près, atterrissage borné à 14 m et point final au sol.
44 vérifications vertes. Syntaxe serveur et client vérifiée, dossier
`data/` local toujours vide. Limite honnête : le ressenti réel
(pointer lock, roue à la souris capturée, grimpe en avançant, menu de
lettres au stick) n'a pas été vu dans un vrai navigateur ici ; le
premier test sera celui de Micaël après push GitHub et `git pull`.

V8 bâtir de ses mains testée le 16 décembre 2026 sur copie isolée,
journal de test effacé après : santé `version: 8`, page avec panneau
Bâtir/blocs/meubles et aucun nom de ville dans le client,
rétrocompatibilité fontaine/maison aux coordonnées réelles et élément
verre d'un ancien événement, bloc posé puis empilé (y=0 puis y=1),
chevauchement et pose de loin refusés, porte posée ouverte/refermée par
un autre joueur, fenêtre à hauteur, lit tourné, toit sur les blocs,
lampe, pousser un bloc refusé, verre ramassé puis consommé par un bloc
de verre, consommation sans stock refusée, annulation de la dernière
pièce avec remboursement du verre, annulation des pièces des autres
impossible, bloc protégé tant que la créatrice est active, démolition
lente du toit laissant une tuile, destruction sans effort refusée,
construire chez autrui refusé sans invitation et accepté une fois
invitée, persistance des pièces/inventaire/éléments après redémarrage.
42 vérifications serveur vertes. 16 tests de logique client verts : bloc
qui bloque, debout dessus, supports empilés, glissement le long d'un mur
de blocs, grimpe sur bloc, porte posée fermée/ouverte, fenêtre solide,
passage sous un toit haut, tapis traversable, support de lit, maison
porte fermée/ouverte, emprise du lit tourné. Syntaxe serveur et client
vérifiée, dossier `data/` local toujours vide. Limite honnête : le rendu
3D des pièces, de l'aperçu fantôme et des intérieurs n'a pas été vu dans
un vrai navigateur dans cet environnement ; le premier test visuel sera
celui de Micaël après push GitHub et `git pull` sur la lune.

V7 corps/physique/interactions testée le 16 décembre 2026 sur copie
isolée, journal de test effacé après : santé `version: 7`, page avec
actions de vie/grimper/besoins et aucun nom de ville dans le client,
rétrocompatibilité fontaine/maison aux coordonnées réelles, ouvrir et
fermer une porte de maison, pousser refusé pour un autre joueur si le
créateur est actif et accepté pour la créatrice (déplacement
journalisé), protection par présence et démolition lente conservées,
démolition d'une maison laissant 8 éléments (planches, pierres,
tuiles), ramassage dans l'inventaire journalisé, réutilisation d'une
planche pour construire avec consommation du matériau, déposer puis
jeter un élément, clôture et portail (ouverture acceptée, fermeture par
un autre refusée), présence avec action grimpe/hauteur/tenue/objet
porté, ouvertures diffusées, persistance des éléments et de la clôture
après redémarrage. 14 tests de logique client verts : porte fermée qui
bloque et ouverte qui laisse passer, portail fermé/ouvert, cibles de
grimpe arbre/clôture/maison/rocher, supports dessus d'arbre, clôture,
toit, banc, glissement le long d'un mur, trou traversable. Syntaxe
serveur et client vérifiée, dossier `data/` local toujours vide.

V6 protection du monde testée le 16 décembre 2026 sur copie isolée,
journal de test effacé après : santé `version: 6`, rétrocompatibilité
d'un journal d'anciens événements avec fontaine et maison aux
coordonnées réelles, protection par présence refusée pour un autre
joueur et acceptée pour la créatrice, destruction directe sans effort
refusée, annulation qui retire l'échafaudage, effort soutenu complet
puis destruction, créateur inactif depuis 30 jours démolissable, durée
maison beaucoup plus longue que petit objet, clôture posée, création
interdite chez autrui, invité accepté après invitation, recouvrement
et place centrale refusés, persistance clôture/invités/créations après
redémarrage. Logique de collision du client testée séparément,
clôture et portail compris. Limite honnête : le rendu 3D des
échafaudages et clôtures n'a pas été vu dans un vrai navigateur dans
cet environnement ; le premier test visuel sera celui de Micaël après
push GitHub et `git pull` sur la lune.

## Ce qui reste

- **Justice communautaire** : journal-caméra (déjà là, chaque action
  est signée et datée), avertissement, prison du parc, vote de
  bannissement, reconstruction depuis le journal. Étape suivante de la
  protection, après le retour d'usage de la v6.
- **Intérieurs privés** : on entre toujours dans les maisons créées ;
  reste à trancher avec Micaël si une porte doit pouvoir se
  verrouiller pour les autres (pour l'instant tout le monde peut ouvrir,
  la protection passe par la clôture du chez-soi et ses invités).
- **Projet ville de Pessac** : gardé pour plus tard, un autre jour,
  si Micaël le relance.
- **Voix, réponses IA de Muse et interprétation intelligente des
  descriptions** : pas encore dans le parc public, architectures prêtes
  et désactivées.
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
