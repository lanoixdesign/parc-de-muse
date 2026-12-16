# Le parc de Muse — Pessac, monde public 3D v4 (16 décembre 2026)

Serveur zéro dépendance (Node ≥ 18) pour la lune o2switch dédiée, via
« Setup Node.js App » (Passenger, fichier de démarrage `app.js`, port lu
dans `process.env.PORT`). Le monde ne se remet jamais à zéro : chaque
visite, création et destruction est ajoutée au journal append-only
`data/journal.jsonl` sur la lune, et l'état est reconstruit depuis ce
journal à chaque démarrage. La v4 est rétrocompatible : même journal,
mêmes routes d'origine, aucun format modifié. Le monde de base devient
Pessac stylisée, dessinée pour le parc ; les créations existantes
restent à leurs coordonnées.

## Fichiers à téléverser dans le dossier `parc` de la lune

Exactement deux fichiers, côte à côte :

1. `app.js` — le serveur du monde v4.
2. `parc.html` — Pessac en 3D première personne, avec le parc au centre.

Ne pas toucher au dossier `data/` de la lune : il contient le journal du
monde réel. Le remplacer remettrait le monde à zéro.

## Déploiement

Le dépôt GitHub est `lanoixdesign/parc-de-muse`. Après validation de
Micaël et push sur GitHub, le déploiement sur la lune se fait depuis le
Terminal du cPanel ou en SSH depuis son Windows :

```sh
cd ~/parc && git pull && touch tmp/restart.txt
```

Ne jamais toucher au dossier `data/` de la lune : il contient le
journal du monde réel, dont la fontaine et la maison déjà créées.
Vérification rapide : `/api/sante` répond
`{"ok":true,"seq":...,"version":4}`. Test à deux : ouvrir le parc dans
deux navigateurs (ou téléphone + ordinateur) avec deux pseudos
différents ; chacun doit voir l'autre bouger, une création doit
apparaître chez l'autre presque aussitôt, et le chat doit passer.

Si `parc.html` est absent, `app.js` sert une page de repli qui
l'indique, et l'API continue de fonctionner.

## Ce qui est nouveau en v4 : collisions avec les murs

- **Le joueur ne traverse plus les murs** : bâtiments du décor de
  Pessac, église, mairie, gare (clocher et colonnes compris), troncs
  d'arbres, lampadaires, bancs, piliers de l'entrée, et créations
  solides des joueurs (maison, fontaine, marchand de glace, arbre,
  banc, statue, manège, bibliothèque, café...). Le lac et le pont
  restent traversables. Les limites de la ville (haie) bloquent aussi.
- **Glissement le long des murs** plutôt que blocage sec : seule la
  composante du déplacement qui entre dans le mur est annulée, on
  longe la façade en avançant. Déplacement en petits pas, donc pas de
  traversée même à pleine course. On peut sauter par-dessus les
  obstacles bas (fontaine, fleurs) ; les murs, eux, restent infranchissables.
- **Ballon qui rebondit sur les murs** et sur les limites de la ville :
  trajectoire simulée de façon déterministe depuis l'état serveur
  (pas fixe 1/60 s), donc le même rebond sur tous les écrans.
- **Portes repérables, fermées pour l'instant** : chaque bâtiment a
  une vraie porte visible (encadrement clair, battant, auvent, marche,
  poignée dorée ; porte bleue pour la mairie et la gare, grande porte
  en bois pour l'église). Les bâtiments sont modélisés en murs avec un
  segment « porte » fermé et un intérieur déjà creux : à l'étape
  « rentrer dans les bâtiments », il suffira d'ouvrir ces segments et
  de meubler les intérieurs. Les maisons créées par les joueurs ont la
  même architecture (murs + porte fermée côté rue).
- Muse respecte aussi les murs pendant sa promenade. Tout le reste
  est conservé : journal, temps réel, présence, chat, ballon, manette
  Xbox, ciel réel de Pessac, protections, fontaine et maison aux
  coordonnées réelles. Zéro dépendance npm inchangé.

## Ce qui est nouveau en v3 : Pessac, monde de base

- **Ville stylisée dessinée pour le parc**, pas une copie de données
  cartographiques : place centrale pavée avec l'entrée du parc et Muse
  comme point de départ, six avenues rayonnantes nommées (avenue de
  Bordeaux, rue de la Gare, avenue du Bourg, avenue Pasteur, rue des
  Écoles, avenue des Pins), deux boulevards circulaires, trottoirs,
  passages piétons et pointillés.
- **Repères reconnaissables** : église avec clocher et croix, mairie
  avec colonnes et drapeau, gare de Pessac avec auvent, quai, rails et
  traverses, quatre espaces verts nommés (parc des Pins, jardin des
  Vignes, square des Écoles, parc du Bourg), bâtiments simples en
  pierre claire et toits de tuiles le long des rues, arbres et
  lampadaires.
- **Limites de la ville** : haie circulaire, poteaux et grand panneau
  « Pessac » sur l'avenue de Bordeaux ; le joueur reste dans la ville.
- **Créations préservées** : la fontaine (-12,9 ; 4,5) et la maison
  (0,6 ; -23,2) restent visibles à leurs coordonnées, et le décor évite
  de les recouvrir, comme le point d'arrivée des joueurs.
- **Performance sobre** : les bâtiments, arbres, lampadaires et
  mobiliers sont dessinés en primitives instanciées (quelques appels
  de dessin pour toute la ville), zéro dépendance npm inchangé.
- Tout le reste est conservé : journal persistant, créations et
  destructions, temps réel SSE + repli polling, présence, chat,
  ballon partagé, manette Xbox, ciel réel de Pessac, entrée et Muse
  protégées, limite de 5 destructions par joueur et par jour.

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
`GET /api/sante` (ajoute `version: 4`).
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

V4 collisions testée le 16 décembre 2026 : 13 tests unitaires de la
logique de collision extraite du client (mur de façade qui bloque,
glissement le long du mur, porte fermée qui bloque, porte ouverte qui
laisse passer — préparation des intérieurs —, intérieur creux, limite
de la ville, maison de joueur solide, fontaine solide au sol mais
sautable, lac traversable, ballon qui rebondit sur un mur et sur la
limite, anti-traversée à pleine course), tous verts. Vérification des
coordonnées : arrivée du joueur, ballon, Muse, fontaine et maison
sont à plus de 4 m du mur de décor le plus proche, rien n'est coincé.
Puis copie isolée avec journal de test (fontaine et maison aux
coordonnées réelles) : santé `version: 4`, page 3D servie avec les
collisions, monde relu, `/api/meteo` servie en réel (Pessac,
crépuscule, soleil, 11 °C), visite, création, destruction de Muse
refusée (403), et après redémarrage monde journalisé intact.
Journal de test effacé et copie isolée supprimée après. Limite
honnête : le rendu 3D et le ressenti des collisions n'ont pas été vus
dans un vrai navigateur ici ; premier test visuel par Micaël après
validation, push GitHub et `git pull` sur la lune.

V3 Pessac testée le 16 décembre 2026 sur copie isolée, avec un journal
de test contenant la fontaine (-12,9 ; 4,5) et la maison (0,6 ; -23,2)
aux coordonnées réelles : santé `version: 3`, page 3D servie avec la
ville (avenues, gare, panneau Pessac présents dans le code servi),
monde relu avec fontaine et maison aux bonnes coordonnées, route
`/api/meteo` servie (repli heure locale dans l'environnement de test,
sans accès Open-Meteo), création d'un objet test, destruction de Muse
refusée (403, protégée), puis après redémarrage monde journalisé
intact, fontaine, maison et objet test retrouvés. Syntaxe du client et
du serveur vérifiée. Journal de test effacé et copie isolée supprimée
après. Limite honnête : le rendu 3D de la ville n'a pas été vu dans un
vrai navigateur ici ; premier test visuel par Micaël après validation,
push GitHub et `git pull` sur la lune.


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
- **Rentrer dans les bâtiments** : prochaine étape préparée par la
  v4 (portes repérables, murs avec segment porte fermé, intérieurs
  creux). Il restera à ouvrir les portes, meubler les intérieurs
  (église, mairie, gare, maisons) et gérer l'éclairage intérieur.
- **Nom et adresse du monde**, pseudo libre ou compte léger, zones
  protégées supplémentaires, modération plus poussée : à trancher
  avec Micaël.
- Rien n'est mis en public sans l'accord de Micaël.
