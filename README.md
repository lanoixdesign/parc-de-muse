# MimsPark — monde isométrique des mims (nom validé par Micaël le 17 décembre 2026)

## v150 — rivières connectées, plage et mer, montagne et plateau dans les nuages

- Tous les cours d’eau naturels forment un réseau continu : sources dans la chaîne nord, affluents ouest/est/sud/sud-ouest, fleuve principal et embouchure dans la mer. Centre profond navigable en bateau, bords peu profonds pour patauger, nage et pêche contextuelles depuis berge, eau, plage, mer ou bateau ; prise admirée puis relâchée, validée serveur.
- Très très loin au sud-ouest : dunes, plage de sable, sable mouillé, écume, eau peu profonde turquoise puis mer profonde, palmiers existants du catalogue. Explorer guide par étapes jusqu’à la plage puis la mer, avec retour anti-blocage.
- Très loin au nord : chaîne montagneuse en relief isométrique lisible, collines, pentes raides bloquées, neige sur les sommets, sentier en lacets et col praticables. Au cœur de la chaîne, plateau sommital dans les nuages, accessible à pied par le sentier/col, nuages bas translucides autour sans masquer le mim, point de vue contextuel. Physique humaine : aucun vol.
- Carte élargie (mer, plage, rivières, montagne, sentier, plateau) sans déplacer les anciennes cellules explorées ; journal et positions migrés sans effacement, ancienne position devenue pente raide dégagée localement. Rendu et sprites restent paresseux : terrain visible seulement, `ground_water`/`palm_tree` demandés près de l’eau/plage.

## v149 — accueil sans HUD, fontaine contournée, aperçu lisible

- Capture téléphone Micaël : pendant chargement, bienvenue et sélecteur de profils, aucune icône du jeu n’est affichée ; le HUD n’apparaît qu’après l’entrée réussie. Carte mobile bornée aux zones sûres, défilement interne, boutons et champs accessibles sans chevauchement.
- Explorer « Parc de la fontaine » arrive au bord libre du bassin, du côté du joueur, au lieu du centre solide. Le pointillé suit l’itinéraire réel contourné, jamais une droite à travers le bassin ; arrivée et blocage ferment proprement le guidage.
- Retour sur le terrain : tuiles d’herbe alternées discrètes et vraie place pavée de la fontaine dès la première image ; les sprites extérieurs sont redemandés pendant le fondu de sortie d’intérieur, pas après l’ouverture sur un sol vert uni.
- Aperçu de création : sprite IA affiché dans le panneau et préchargé pour le fantôme, sprite catalogue demandé en priorité ; à défaut, grande icône de l’objet demandé dans un badge blanc, jamais le placeholder étincelles.
- Lampe de poche du kit de départ dans le sac à dos, pas en main ni allumée à l’entrée : le joueur la prend depuis l’inventaire (✋ Prendre), l’allume/éteint, puis la range (🎒 Ranger) ; le bouton 🔦 du HUD n’apparaît que lampe en main. Migration des profils existants : lampe portée retournée dans le sac, piles conservées.

## v148 — sans nappe translucide, fantôme de création propre

- Suppression de la grande forme ovale translucide au nord de la fontaine : c’était l’ancien cercle de conversation resté aux coordonnées d’avant l’aération v146.
- Fermer Créer/Construction, recliquer le bouton, changer de panneau ou Échap annule l’aperçu : aucun fantôme permanent.
- Aucun nom permanent sur le fantôme ni l’objet posé ; nom dans le panneau, puis au clic (menu radial).
- Création posée repérable par un petit socle discret, même sprite IA très transparent ou non chargé ; échelle visuelle bornée.

## v147 — HUD match sans consigne, explication derrière ⓘ

Décision Micaël du 2026-12-19 au soir : supprimer les textes explicatifs du match (« ballon au centre », « choisis ton équipe »…). Le choix d’équipe doit être **instinctif : icônes 🔴/🔵 seulement** dans la pilule (👀 regarder passe derrière ⋯). **Aucune instruction permanente** dans le HUD : toute explication vit derrière un **petit bouton ⓘ**, texte clair et concis à l’ouverture (équipe, ▶️ jouer, maintenir/relâcher, ⋯), fermable par ✕ et **recliquer ⓘ ferme**. Les retours serveur de choix d’équipe et de récupération du ballon sont en icône seule. Retouche sortie de stade : dès que le joueur franchit la clôture vers l’extérieur pour se balader, **la ligne verte de guidage disparaît immédiatement**, le HUD se ferme, la destination sportive est annulée et le rôle dans le match est quitté côté serveur (silencieusement, sans annonce) — aucune traînée ne poursuit le joueur. Le guidage ne réapparaît que s’il s’éloigne puis revient, ou clique volontairement dans le stade.

## v146 — monde fortement aere (parcelles espacees de 4 tuiles, stades eloignes au sud, grand vert, zoom plus proche, migration sure des anciennes maisons/chantiers journal intact), HUD match discret en haut

Retour Micaël du 2026-12-19 au soir, capture foot 4–3 à l’appui : les contrôles en clic maintenu sont clairs, mais l’écran de score et les actions du jeu doivent être **discrets, dans la partie supérieure de l’écran** — moins il y a d’éléments dans une interface, mieux c’est pour l’homme, sinon surcharge cognitive. Le grand panneau du bas disparaît : une **pilule compacte centrée en haut**, sous la barre, avec icône du sport, score, temps et période, et le point de mon équipe. Actions essentielles en **icônes seulement** : choix d’équipe 🔴 🔵 👀 seulement sans rôle, ▶️ Jouer seulement avant le départ ou à la mi-temps, 🎯 Tirer seulement près du ballon ou en dribble. Le reste — 🔄 score 0–0, 🚪 quitter, durée/périodes ⚙️, ✕ masquer — est **replié derrière ⋯** (recliquer replie). La consigne devient **une ligne courte seulement quand elle est nécessaire** (entrer, choisir son équipe, aller sur le terrain, relâcher pour lancer/tirer) ; en jeu loin du ballon, aucune consigne. Le message du match (but, panier, vainqueur) passe par l’annonce du haut existante. Pendant un match, le compte à rebours du Nouvel An cède sa place à la pilule et l’annonce descend dessous : rien ne se superpose, desktop et mobile.

Retour capture Micaël v145 aussi corrigé en v146 : les maisons libres agrandies en v144 se chevauchaient fortement, toits immenses sur les parcelles voisines, badges « Libre · vide » répétés en surcharge. L’échelle des bâtiments est recalée (~370 px de large au lieu de 546, porte toujours lisible à hauteur d’homme, personnage inchangé), les 8 maisons système sont **espacées aux quatre coins du village** sans voisine directe (avant : colonne est empilée), et le badge devient discret : **« 🏠 Libre » seulement pour la maison libre la plus proche du joueur, à moins de 7 tuiles** ; de loin, aucun badge sur les toits.

Test live v145 corrigé aussi en v146 (sport et panneaux) : clic terrain basket qui s’arrêtait aux bancs avec refus d’équipe, clic ballon qui téléportait au centre, maintien qui traversait clôture/tribunes, ballon coincé dans tribunes/clôture, tirs partis en SE, 🎯 Tirer sans possession qui ne visait pas l’arceau, reset laissant l’avatar dans les tribunes, Quitter rouvrant le panneau à la mi-temps, icône foot dans le basket, arceau bas et ballon énorme, foot depuis le sud traversant les clôtures et arrivée nord téléportée au centre, Menu et Création superposés à droite. Corrections : **gradins et panneaux solides** pour le joueur, **routage A\* par l’ouverture libre depuis tous les côtés** sans téléport ni saut d’étape, dégagement anti-piège local seulement, rejoindre une équipe depuis tout le stade, ballon qui **rebondit hors des tribunes** et repart doucement vers le centre s’il s’arrête hors terrain, aucune prédiction locale loin du ballon, clic ballon et 🎯 Tirer vont chercher le ballon puis possession et **tir visé sur l’arceau de l’équipe**, direction du tir relue à la position du relâcher, **reset/coup d’envoi replace les joueurs sur le terrain** et libère les tribunes, **Quitter ferme définitivement** le HUD du stade jusqu’à la sortie, icônes selon le sport, ballon et arceau recalés (ballon r10, cerceau relevé z2,65 rayon .24), et **un seul panneau droite à la fois** (Menu, Création, Construction…).

## v145 — Maison personnelle sans vote, chantier 3 h

Décision Micaël du 2026-12-19 : créer **sa propre maison** ne demande plus le vote de la communauté 24 h. Le chantier maison passe de 6 h à **environ 3 h** à taille normale, échafaudage pendant les travaux. Les autres bâtiments et les fonctionnalités lourdes gardent le vote 24 h. Migration v145 : les maisons déjà en chantier voient leur vote annulé et leur fin plafonnée à 3 h depuis le lancement ; si les 3 h sont déjà écoulées, la maison est terminée immédiatement au déploiement, sans effacer l’historique du journal.

## v144 — Création à droite, boutons de panneaux en bascule

Retour Micaël du 2026-12-19 au soir : le menu **Création** change de côté et passe **à droite, comme Construction** (sidebar droite sur ordinateur, même feuille basse sur mobile, X en haut à droite). Et **chaque bouton de panneau bascule** : recliquer le même bouton ferme le panneau — Construction, Création, Explorer, Discussion, Inventaire, Compétences, Carte, Menu, et les panneaux du menu (Apparence, Meubles, Compagnon, Maison & cœur, Aventure, Prix, Discussion vocale, Maître du jeu, Mentions légales, Installer, informations). État actif clair sur le bouton (dégradé violet-orange, contour cyan) et `aria-expanded` synchronisés en continu, même quand le panneau est ouvert ou fermé par un autre chemin (X, menu radial, tuto). Le X de fermeture de chaque panneau est conservé.

Retours live sport v142 corrigés aussi en v144 : la porte du basket, coincée à l’ouest entre les deux stades, passe **au sud, visible depuis le chemin principal**, avec portail sud de l’enclos aligné dessus, avec passage libre au centre des gradins sud (capacité gradins 70 places). Près d’un stade, une **flèche verte guide vers l’entrée libre** et le HUD affiche l’étape 1 ; cliquer dans le terrain emmène automatiquement par l’ouverture libre (itinéraire devant l’entrée → ouverture → dedans → destination, et inversement pour sortir). **Profondeur corrigée** : un mim sur le terrain ou assis dans les gradins est toujours dessiné au-dessus du sol, des équipements, des gradins et des panneaux avant, jamais dessous. **Mécanique guidée en 4 étapes** dans le HUD, une seule consigne à la fois : 1️⃣ entre par l’ouverture libre, 2️⃣ choisis 🔴 Rouge ou 🔵 Bleue, 3️⃣ marche jusqu’au ballon (distance affichée, le pousser le fait rouler), 4️⃣ bouton **🎯 Tirer !** bien visible quand le ballon est proche, qui vise le but ou le cerceau en face.

**Contrôles match v144** (décision Micaël) : sur le terrain, PC **clic maintenu** = le joueur suit la souris vite dans sa direction (4,2 tuiles/s, borne serveur 5 tuiles/s en présence), relâcher = perte de contrôle et retour normal. Foot près du ballon : il roule automatiquement devant dans la direction de la souris ; relâcher = passe/tir selon l’orientation. Basket : près du ballon au sol, **récupération automatique**, **dribble animé** en avançant souris/doigt maintenu (ballon devant, rebond visible, synchronisé serveur), relâcher lance le ballon dans la direction du joueur — même parabole passe/tir pour tous, devant le panier ça peut rentrer, **seulement 2 points** même de loin. Mobile : **joystick maintenu = dribble, relâcher = tir** dans la direction. Serveur autoritaire anti-triche : possession, rôle, terrain, distance, phase, direction normalisée, puissance bornée, cooldowns, aucune position ballon client acceptée. Le bouton 🎯 Tirer reste en secours.

**Échelle maisons/bâtiments v144** (retour Micaël « pas à l’échelle du bonhomme ») : mesuré avant, joueur 1,75 m = 112 px à zoom 1, maison ancre 204 px mais porte ~60 px (0,54× joueur, ~0,94 m), house_b porte ~56 px — maisons de poupée. Échelle par sprite bâtiment (maison ×1,95, house_b ×2,1, clinique ×2, caserne/commissariat/atelier ×1,9, boutique ×1,45, bureaux ×1,3, appartement ×1,15) : porte ~117–125 px, plus grande que le joueur (~1,9 m), toit ~350–430 px (étage crédible), largeur ~3,8 tuiles dans la parcelle 4×3. Collision et point d’entrée recalés en empreinte 3×3, accès/route/lampadaire dérivés de la nouvelle empreinte.

## v143 — Navigation patiente, fini le faux hors-ligne

Retour live du 2026-12-19 : la page « hors ligne » s'affichait alors que le serveur répondait. Cause : un seul échec transitoire de navigation dans le service worker servait immédiatement `offline.html`. Correction : navigation **network-first patiente** (3 essais, délais généreux 15 s puis 10 s + 10 s, pauses entre essais, `no-store`) ; toute réponse HTTP du serveur est rendue telle quelle, `offline.html` seulement après l'échec des 3 essais. Activation et message `PURGE_CACHES143` purgent tous les anciens caches (seuls les caches de la version courante restent). La page hors-ligne n'est plus une impasse : elle sonde `/api/sante`, réessaie automatiquement avec attente croissante, réagit au retour du réseau, purge les anciens caches, met à jour le service worker et recharge la **version serveur** horodatée ; le bouton Réessayer fait la même chose immédiatement. Au boot, la vérification de version attend 6 s et réessaie automatiquement jusqu'à 3 fois au lieu de conclure sur un échec transitoire.

## v142 — Enclos sportif fonctionnel (foot, basket, aire de jeux)

Terrains **à l'intérieur de l'enclos** (zone sûre agrandie, clôture + portail nord) aux bonnes proportions : foot 14×8, basket 8×5, aire de jeux 5×5 réutilisant le sprite `playground` existant. Chaque stade foot/basket complet, gradins inclus, est entouré de panneaux verts anti-balle : arrière nord/ouest opaque vert, avant sud/est en transparence légère pour voir le jeu ; entrée libre sans aucune porte ni portillon visible ou bloquant, foot au nord (ouverture 1,8 tuile) et basket au sud (2 tuiles), passage des mims grand ouvert et ballon contenu par la limite invisible du stade, qui rebondit sur tous les panneaux et sur l’ouverture ; gradins accessibles depuis l’intérieur du stade. Tout est fonctionnel, pas décoratif : entrer propose le ballon au centre, équipes 🔴 Rouge / 🔵 Bleue / 👀 spectateurs, collision joueur-ballon en marchant, taper/dribbler/tirer (menu radial), physique serveur (vitesse, gravité, rebonds sol/clôture), détection but (bouche 2,2 tuiles, hauteur z=1,72) et panier (cerceau z=2,45, rayon 0,30 ; seulement 2 points), score affiché en HUD (0–0, 0–1…), reset 0–0, partie configurable par l'organisateur (1/2/3/5 min × 1 à 4 périodes/mi-temps), mi-temps, fin du temps réglementaire avec annonce de l'équipe gagnante ou égalité. Multijoueur synchronisé par la présence existante (1,8 s) + prédiction locale du ballon ; serveur autoritatif et anti-triche : score/temps jamais fixés par le client, toucher revalidé (présence fraîche, dans le terrain, proximité du ballon, cooldown 250 ms, puissance bornée), réglages en liste blanche, reset encadré. État sportif éphémère en mémoire, jamais journalisé, aucun nouvel intervalle (simulation à la demande). Aire de jeux fonctionnelle : balançoire, toboggan, bascule (actions radiales, occupation synchronisée).

Retours live intégrés en v142 : **califourchon** — éléphant/cheval/chameau et montures adaptées reçoivent la pose générique califourchon depuis le sprite joueur existant découpé procéduralement (hanches sur selle/dos, cuisses ouvertes des deux côtés, jambe loin derrière la couche avant, jambe proche devant, mains guidon/rênes/dos, pieds étriers/pédales/sol selon l'objet) ; jamais la pose banc sur une monture, même si la fiche IA la propose (forcé client et serveur). Vélo/moto gardent conduire jambes des deux côtés. Objet monté inconnu sans sprite/forme lisible : épingle avatar (tête du sprite existant) sur l'objet plutôt qu'une pose illisible. **Chargement** : logo seul à l'écran (HUD/barres/discussion/menu/panneaux masqués jusqu'à prêt + 10 s), pourcentage = tâches réelles seulement (le temps du logo n'ajoute aucun point ; phases explicites, ex. interface+monde 45 % puis images x/31), 100 % seulement parc prêt et 10 s écoulées.

### Sprites buts/paniers : recherche, licences, choix

Règle permanente : bibliothèque existante d'abord ; pour tout nouvel élément absent, chercher un sprite isométrique préconstruit sur internet, vérifier la licence ; licence claire = usage avec provenance, sinon inspiration de forme seulement et redessin propre iso, puis fonctionnalité. Recherche du 2026-12-19 : catalogue existant sans but/panier/ballon (`playground` et `hedge` présents, réutilisés). Sources examinées : Antahonist « FREE Sports Equipment / Classroom & School - 3D Pixel Art Kit » (itch.io, isométrique exact 2:1, but de foot et panier de basket, usage personnel/commercial et modification autorisés, **mais revente/partage des fichiers assets interdits**) ; ThirdAngle « Isometric Gym Pack » (2:1, panier + but futsal, usage commercial autorisé, **redistribution des sprites interdite**, payant) ; Kenney Sports Pack (CC0 mais vue top-down, pas isométrique) ; packs top-down/side-view et stock Adobe (licences payantes/éditoriales) refusés. **Choix : aucun fichier tiers intégré** — l'interdiction de redistribuer les fichiers est incompatible avec le dépôt public ; formes seulement inspirées, redessinées en propre en canvas isométrique 2:1 : but = cadre seul sans filet ; basket = panneaux en verre transparent des deux côtés à bord discret, simple cerceau sans filet ni carré cible, devant le panneau à gauche et derrière le panneau transparent à droite, ballon visible à travers, ellipse en arcs arrière/avant autour du ballon ; gradins ThirdAngle Gym bleachers examinés mais redistribution interdite, redessin propre, ancrages monde documentés dans `ancragesSport142()`.

Échelle contrôlée par rapport au joueur de 1,75 m (106,4 px écran, 1 tuile sol = 2 m, 64 px verticaux = 1,05 m) : foot 28 × 16 m, basket 16 × 10 m, cadre de but 4,4 m de large × 1,81 m de haut, cerceau à 2,58 m, ballon stylisé 0,46 m de diamètre. Le ballon basket touche le cerceau si le tir est excentré, est guidé vers le centre, traverse visiblement sous le plan en descendant, puis le score est compté ; contact extérieur = rebond sur le cerceau. **Gradins** nord/sud autour du foot et du basket dans l'enclos (portail nord libre), capacité 70 places serveur (une place = un spectateur), assise rang 1 à 0,45 m, montée 0,42 m par rang, profondeur 0,60 m/rang au foot et 0,84 m/rang au basket ; action contextuelle « S’asseoir dans les gradins », pose assis synchronisée par la présence (position, direction, hauteur d'assise), se relever/bouger libère la place.

## v141 — Maisons vacantes, terrains, lazy loading, audit IA/performance

Maisons vacantes système décidées par Micaël : 8 maisons vides sans propriétaire, réparties sur des parcelles libres seulement, jamais sur une parcelle réservée, un bâtiment ou une création existante. Entrer ou choisir demande une confirmation claire ; la revendication serveur est atomique (un seul propriétaire), l'intérieur est vide et aménageable après appropriation, les visiteurs déjà propriétaires peuvent visiter sans prendre une deuxième maison. Ce stock initial préexistant ne contourne pas le vote des constructions des joueurs : toute maison créée par un joueur garde le vote communautaire de 24 h. Terrains au sud du village, hors parcelles et fontaine : aire de jeux réutilisant le sprite `playground` existant, terrain de foot et terrain de basket. Règle permanente : quand Micaël demande d'ajouter quelque chose, récupérer d'abord/principalement la bibliothèque de sprites et le catalogue existants, compléter seulement le manquant en propre (ici sols, lignes, buts/filets et paniers dessinés), avant tout procédural/IA/internet. Actions contextuelles : jouer sur l'aire, tirer au but, tirer au panier, physique humaine. Lazy loading : seuls les assets de la zone visible + marge + anticipation directionnelle sont demandés (file max 6 priorisée par distance), demandes hors écran annulées, rendu hors écran supprimé, cache images LRU borné à 90 avec visibles protégés, catalogue en `data-src` + IntersectionObserver, intérieur seulement pièce/catalogue visible, compteurs `window.__mimsparkLazy141`. Audit performance : IA strictement à la demande création/maître du jeu, module chargé paresseusement, sans clé aucun timer/polling/réseau IA ; page servie depuis le gzip pré-calculé, gzip JSON asynchrone, intervalles legacy fusionnés avec cache de prochaine échéance, tick 3D archivé désactivé, monde client non reconstruit à chaque battement si rien ne change. Santé, boot et cache v141.

## v140 — Épingle avatar privée amis/groupe

Règle validée par Micaël : quand un mim est dans un bâtiment, un appartement, la poste, un lieu fermé ou un véhicule, il voit l'intérieur/le niveau ; dehors, seuls ses amis (relation ami/amour/fiancés/mariés) ou son groupe voient une épingle avatar (pointe basse blanche, anneau dégradé orange/rose/violet, tête du sprite existant, aucun nom) sur le monde et la carte, à la position du bâtiment ou du véhicule. Groupe = déclaration mutuelle des membres, jamais unilatérale. Les autres ne reçoivent du serveur ni identité, ni apparence, ni lieu/position intérieure : pour un véhicule, seulement une position anonyme permettant de voir le véhicule bouger. Filtrage de présence côté serveur avant envoi ; même lieu = visibilité normale, intérieur partagé inchangé. Démarrage allégé (accès difficile/E-RESEAU signalés) : page et API/méta en gzip serveur (page locale 911 Ko → 233 Ko, −74 %, HTML toujours no-store anti-stale, ETag/304 méta/assets, page cachée mémoire invalidée par mtime), entrée prioritaire profils/visite/présence pendant les 10 s du logo conservées, seule la méta extérieure critique, méta/images intérieur (206) différées à l'entrée dedans ou à l'ouverture du catalogue, 31 images extérieures essentielles + 10 frames marche d'abord en file bornée à 6 (avant : 299 images + 40 frames lancées ensemble), reste catalogue/poses/discussion/tuto/transcription à l'usage ou après entrée, timeouts méta 4 s + 1 retry, service worker shell 14 → 4 requêtes et assets en cache versionné sans revalidation systématique, message clair si connexion lente. Santé, boot et cache v140.

## v139 — Poses procédurales du sprite joueur existant

Retouche demandée par Micaël : le personnage articulé générique v138 n'est plus l'identité. On récupère nos sprites joueurs existants (homme/femme, cheveux courts/longs, visage et vêtements recolorés selon l'apparence) et on crée les nouvelles positions à mesure des demandes des joueurs, de manière procédurale : le sprite de base est découpé en pièces (tête/torse, bras proche/loin, cuisses, tibias) dont les articulations sont placées sur les ancrages de la fiche (selle, guidon, volant, pédalier, repose-pieds, assise, poignée), entre couche arrière et couche avant de l'objet. Chaque demande produit une recette de pose paramétrique réutilisable (`recettePose139` client, `recette` validée serveur dans `spec.rendu`, `spriteJoueur: 'existant'` forcé) : même recette `conduire` pour vélo qui pédale, moto, voiture et bateau aux pieds fixes, `assis` sur le sprite assis existant, `porter` bras vers la poignée, `tenir`/`couché` sur leurs frames existantes. Aperçu avant pose superposé avec ancrages. Sans frame chargée, aucun personnage de remplacement n'est dessiné. Santé, boot et cache v139.

## v138 — Calques + poses + ancrages génériques

Le rendu spécial vélo v137 est remplacé par un moteur générique validé par Micaël : l'objet est découpé en couche arrière et couche avant, le joueur en pièces articulées (peau, cheveux, haut, bas : identité conservée) est dessiné entre les deux couches, et une bibliothèque de poses (`conduire`, `assis`, `porter`, `tenir`, `couche`, `debout`) place hanches, mains et pieds sur les ancrages de la fiche (selle, guidon, volant, pédalier, repose-pieds, assise, dossier, poignée, appui). La même pose `conduire` sert au vélo (pédaler), à la moto, à la voiture et au bateau (pieds fixes) : seuls forme, ancrages et paramètres changent. Création inconnue : fiche `spec.rendu` validée serveur avec source du sprite (`ia-propre`, `licence-libre` documentée, `catalogue`, `procedural` — jamais un sprite internet redistribué sans licence claire), couches arrière/avant, `masqueAvant` pour découper un sprite unique IA/catalogue, ancrages et paramètres de pose ; aperçu avant pose superposé avec ancrages visibles. Objets catalogue et procéduraux adaptés au même moteur. Santé, boot et cache v138.

## v136 — Retours live v135 (panneaux, HUD, profils)

Noms de profils sur une ou deux lignes propres, taille réduite selon la longueur, jamais un mot coupé. Bouton **⤢ Agrandir / ⤡ Réduire** explicite et visible sur tous les panneaux, Construction et Discussion comprises, desktop comme mobile ; glisser un bord ou un panneau ne sélectionne plus de texte (`user-select:none` sur les panneaux, champs de saisie toujours sélectionnables). Panneau micro : libellés des modes entiers sans débordement, cercles discussion/micro/T de même taille. Discussion : sous-titre entier, menu ⋮ et X entièrement dans le panneau. Construction et menu entre la barre haute et le HUD bas : les icônes haut-droite et bas-droite restent visibles, feuille mobile au-dessus du HUD. Un seul bouton **Placer** à la fois (détail intégré ou barre flottante mobile, jamais les deux), étiquettes fantôme/parcelle/destination relevées pour ne plus masquer les pieds. Santé, boot et cache v136.

## v135 — Transcription vocale de proximité en bulle

Dans le panneau micro, choix clair **🎙️ Voix de proximité / 💬 Transcription en bulle / 🎙️💬 Les deux**, mémorisé localement mais jamais démarré sans le bouton d’activation (consentement explicite à chaque session), arrêt facile par le même bouton, le bouton micro ou le petit rond **T** à côté du micro (plein violet = transcription active ; recliquer le barre en diagonale et arrête la reconnaissance, voix seule conservée si elle tournait ; `aria-pressed`/libellé explicites, préférence mémorisée pour la session sans rouvrir le micro tout seul après rechargement). Transcription par Web Speech API (`SpeechRecognition`/`webkitSpeechRecognition`), langue FR/EN selon la langue choisie : l’interim reste local (bulle + aperçu panneau), seule la phrase finale part en petite action API GET en-tête et s’affiche en bulle éphémère au-dessus du mim, relayée uniquement aux joueurs présents dans le même lieu et dans le rayon de voix (12 tuiles), validations serveur session/présence/distance. Jamais dans la discussion publique, jamais dans le journal, aucun stockage serveur du texte, aucun audio enregistré ni envoyé par MimsPark ; modération existante sans stockage (gros mots en astérisques, catégories graves bloquées, sanction active respectée), anti-spam longueur 180 / une phrase par 900 ms / doublons / débit 30 par minute. Indicateur micro/transcription actif, erreurs permission ou navigateur non compatible en message simple. Limite navigateur : la transcription dépend du support Web Speech (surtout Chrome/Edge ; Firefox/Safari variables selon plateforme) et, selon le navigateur, la reconnaissance peut être traitée par le fournisseur du navigateur — MimsPark ne reçoit que le texte final. Santé, boot et cache v135.

## v134 — Retours live v133 (500×619) + marche

Construction : grille d’objets visible dès l’ouverture sur desktop étroit et mobile, catégories sur une ligne défilante, panneau à hauteur réelle. Carte : canvas borné à la hauteur, pied toujours visible. Poignée **⤢ Agrandir / ⤡ Réduire** unifiée pour Construction, Carte, menu et panneaux : clic = 92 %, second clic = hauteur par défaut, jamais de repli au premier clic ; glisser = hauteur libre bornée. Compte à rebours sous les panneaux et le menu (plus de recouvrement Aventure/chantier), annonces et bandeau destination bornés au viewport, étiquettes canvas clampées. Noms de profils lisibles sans ellipse, version dans l’en-tête du menu sans défilement, libellés catalogue en français naturel (Tapis de bain, Table basse, Place de stationnement · U/V, Bibliothèque, Réfrigérateur…), météo en °C, clic sur le badge MC intercepté (aucune destination derrière la barre). Marche : cadence synchronisée à la distance réelle (cycle ≈1,15 tuile), départ et arrêt en pose neutre, hystérésis d’orientation 8 directions, profils inclinés dans leur sens, autres mims interpolés entre battements de présence avec phase par distance affichée. Santé, boot et cache v134.

## v133 — Retours live v132

Annonces et toasts entièrement dans le viewport, texte qui se replie sans troncature à gauche et sans chevaucher cœur, MC ni compte à rebours. Tuto : Retour toujours visible et lisible, carte sous le compte à rebours, étape 8 avec **Commencer** seul (plus de Passer redondant). Construction : titre « 🏗️ Construction » entier, catégorie Bâtiments nommée, libellés catalogue sur trois lignes, traductions manquantes complétées (lampadaire, banc à chaussures, dalle, supermarché, tenue…), murs uni/extrémité distingués par contexte (pompiers, hôpital, bureaux, commissariat, supermarché), libellés longs raccourcis. Fantôme maison vert translucide avec emprise verte ; barre parcelle masquée pendant le panneau Bâtir pour ne plus dire « parcelle vide » sous le fantôme. Chantier : une seule étiquette d’avancement (échafaudage), grue réduite à 0,34 avec base rentrée dans la parcelle, cones/barrières réduits et rentrés, **Voir l’avancement** actif affichant pourcentage, temps restant et vote. Mémoire : poids bâtiment stocké par le serveur et affichage Ko entier exact, identique dans l’aperçu, la barre parcelle et le total. Maison, tuto et transport GET en-tête inchangés. Santé, boot et cache v133.

## v132 — Tuto nouveaux joueurs

Mode tuto guidé interactif, faible charge cognitive : proposé automatiquement à la première entrée d’un nouveau profil (marqué pendant la création, y compris création interrompue reprise), **Passer** toujours visible, **🎓 Rejouer le tuto** dans le menu ☰ et dans l’aide Information. Huit étapes courtes icône + une phrase, anneau de surbrillance sur l’élément réel (parc, 💬 Discuter, 🧭 Explorer, 🏗️ Construction/parcelle/maison, ✨ Créer, 🎒 sac/MC, menu), Suivant/Retour, points de progression, Terminer ; wording déplacement/actions adapté PC (clic, roue au clic droit) et mobile (joystick au maintien, toucher court). Carte en haut, fond non bloquant, aucune action réelle ni envoi/construction déclenchés par le tuto, FR/EN selon la langue choisie, clavier (flèches, Échap = Passer), lecteur d’écran (dialogue, aria-live, progression), mémoire locale par profil (vu/terminé/passé). Santé, boot et cache v132.

## v131 — Maison plaçable, GET en-tête généralisé, Construction mobile extensible

Retours Micaël : impossible de placer une maison sur une parcelle, menu Construction mobile qui ne s'étend pas. Causes : (1) seules profils/visite/présence utilisaient le GET en-tête qui passe quand les POST de l'hébergeur pendent — réserver/construire/discuter/créer partaient en POST seul, en optimiste local silencieux : le panneau fermait comme un succès puis la maison disparaissait ; (2) le bouton Bâtir disparaissait ou ne faisait rien sans parcelle ; (3) la poignée mobile écrivait `style.height` inline, écrasé par les `height … !important` historiques. Correctifs : GET en-tête d'abord pour toutes les petites actions API (en-tête base64url ≤ 6000 caractères encodés, un seul retry POST borné, mêmes validations/débits/session serveur ; exclus POST seul : photo, voix SDP, récupération par code/QCM, réinitialisation admin), id d'idempotence `__requeteId131` anti-doublon GET→POST ; parcours maison visible de bout en bout — Bâtir toujours visible, guidance vers la parcelle libre la plus proche avec bouton Réserver, réservation et chantier confirmés par le serveur avant d'ouvrir/fermer, erreurs précises dans le panneau, fantôme et vote 24 h annoncés ; Construction mobile en feuille 46 % par défaut, poignée glisser/clic jusqu'à 92 %, catalogue/recherche/Bâtir/X toujours visibles, safe-area. Santé, boot et cache v131.


## v130 — Anti-cache radical, client toujours à la version serveur

Preuves live : serveur v129 santé OK, GET en-tête profils répond en moins d'une seconde, POST timeout selon l'origine, mais le navigateur retesté échouait en `E-RESEAU` générique en 5,9 s et son bouton Recharger menait à `?v=128` : client ancien servi par le cache malgré le serveur v129. Cause : racine seulement `no-store`, service worker qui gardait `/` dans son shell et pouvait resservir le HTML, bouton Recharger qui réutilisait la version cliente périmée. Correctif radical : HTML racine et `/iso.html`, `/sw.js`, manifest, page hors-ligne et toutes les réponses `send()` en `no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0` + `Pragma: no-cache` + `Expires: 0` + en-tête `x-mimspark-version` ; service worker v130 sans `/` dans le shell, navigation et `/sw.js`/`/iso.html` toujours réseau `no-store`, hors-ligne seulement la page dédiée, `skipWaiting` + `clients.claim`, purge de tous les anciens caches à l'activation, enregistrement avec `updateViaCache: 'none'` et mise à jour immédiate. Au boot, le client vérifie `/api/sante` en `no-store` : si la version serveur diffère, purge des caches puis un seul rechargement `?v=<serveur>&maj130=<serveur>&t=<timestamp>` (garde session + paramètre, aucune boucle) ; si elle concorde, les paramètres sont nettoyés. Le bouton Recharger interroge la santé, purge les caches, force la mise à jour du service worker et recharge avec la version serveur + timestamp, jamais la version cliente (sans réponse santé : aucun `v`, timestamp seul). Le menu affiche la version serveur dès qu'elle est connue. Entrée GET en-tête d'abord v129 conservée. Santé, boot et cache v130.

## v129 — Entrée rapide, jamais de chargement indéfini

Preuve live v128 : entrée réussie au premier clic puis, une heure plus tard, `E-RESEAU` trois fois, profils non récupérés, parc vécu comme chargeant indéfiniment. Cause prouvée par le code : la séquence v128 enchaînait 5 essais en série par appel (POST JSON 3,5 s + formulaire 6 s + GET en-tête 6 s + POST 3,5 s + GET 6 s + attentes ≈ 28 s), et profils puis visite puis présence se succédaient — le GET de secours n'arrivait qu'après ~10 s et l'échec final après ~28 s par appel. Correctif : GET en-tête d'abord pour profils/visite/présence, un seul retry POST JSON, budget total borné (8 s par appel, 5,5 s + 5,5 s pour visite+présence d'entrée, donc ≤ ~11 s), progression visible « essai 1/2 » puis « nouvel essai 2/2 », codes précis par transport (`E-DELAI-GET+E-DELAI-POST`, `E-RESEAU-GET+…`), en-tête base64url borné à 8 Ko encodés (corps réels : quelques centaines d'octets, aucun secret en URL, même origine donc aucun préflight CORS), heartbeat présence sans empilement. Reste hypothèse non prouvée : pourquoi les POST pendent par intermittence selon l'origine (WAF/IP hébergeur) ; le GET d'abord contourne ce cas sans l'attendre. Santé, boot et cache v129.

## v128 — Discussion desktop et fallback GET en-tête

Capture PC de Micaël : panneau Discuter coupé en bas, titre seul visible, barre/champ hors écran. Cause : `position:relative` v103 écrasait le `fixed` des panneaux. Desktop corrigé : panneau fixe bas-gauche entièrement dans le viewport, hauteur bornée safe-area, liste/messages en scroll interne, saisie + envoyer et onglets toujours visibles en bas ; mobile inchangé. Preuve live v127 : GET santé OK, POST `/api/ping` JSON et profils formulaire en timeout depuis l’IP datacenter de Muse, alors que Micaël entre sur son PC — hypothèse WAF/IP filtrant les POST selon l’origine, pas serveur cassé pour tous. Fallback sûr : essais d’entrée en GET pour profils/visite/présence seulement, corps JSON base64url en en-tête `x-mimspark-corps` (aucun secret en URL), même handler, mêmes validations/débits/session, transport `get-entete` journalisé sans donnée personnelle. Santé, boot et cache v128.

## v127 — POST d’entrée qui pend

Preuve live v126 : navigateur en `E-RESEAU` répété, reload resté sur `?v=125`, et POST `/api/pseudo/profils` + `/api/visite` en timeout 15 s / 0 octet alors que GET `/api/sante` v126 répondait instantanément. Audit : profils ne touche ni journal `appendFileSync`, ni snapshot, ni `museAccueille` (no-op v108), et `debitOk` ne boucle que sur de petites listes bornées ; si profils pend aussi, le blocage est donc avant le handler métier (livraison du corps par Passenger/proxy/WAF, POST JSON) plutôt qu’un simple rate-limit. V127 : logs serveur sûrs début/corps reçu/fin avec route, transport, durée et code (jamais pseudo/machine/IP/corps), timeout corps d’entrée 4 s (`E-CORPS-DELAI`), watchdog réponse 12 s (`E-DELAI-SERVEUR`), phases lentes journal/snapshot/état présence signalées, `headersTimeout`/`keepAliveTimeout` sans `requestTimeout` global qui tuerait le SSE. Diagnostic `POST /api/ping` léger sans pseudo/machine/journal/snapshot (JSON, formulaire, texte ou vide ; GET aussi) pour distinguer hébergeur avant Node vs handler. Entrée robuste : profils/visite/présence acceptent JSON **ou** formulaire même origine, aucun secret en URL, mêmes validations/débits/session ; le client alterne JSON court puis formulaire au lieu de pendre sur un transport bloqué. Reload sur version dynamique v127 et profil choisi conservé au reload. Santé, boot et cache v127.

## v126 — Retest v125

Entrée diagnostiquée : codes courts non sensibles visibles et journalisés serveur sans donnée personnelle, débits visite/profils corrigés, visite non dupliquée, 429 non réessayé en rafale, exception serveur codée au lieu d’une coupure muette. Clic gauche véhicule prioritaire sur la parcelle partout (selle, guidon, cadre, roues), radial Monter/Descendre, clic droit conservé. Posture vélo recalée sur selle/guidon/pédales, aucun membre sur le visage, personnage et vélo retournés selon le sens écran. Santé, boot et cache v126.

## v125 — Retest v124

Entrée **robuste dans le même onglet** : diagnostic de l’intermittence — un seul `AbortController` partagé entre l’essai et son retry rendait le retry déjà annulé après timeout, et un nouveau service worker pouvait recharger pendant l’entrée ; un nouvel onglet réussissait. Désormais contrôleur et délai **par tentative**, reprises bornées avec attente croissante sur visite/présence/profils, reprise automatique si une session d’ancien onglet se libère (bail serveur raccourci, battement 1,8 s), mise à jour du service worker différée pendant l’entrée, garde anti-double-entrée, profils en échec dits clairement avec réessai. Le **99 %** n’est plus muet : libellé explicite et chien de garde — images/frames bloquées comptées après 8 s, entrée ouverte avec les dernières images en arrière-plan. Vélo : **zone de clic complète et généreuse** (selle et extrémité du guidon incluses, rotation prise en compte), hanches sur la selle, bras vers le guidon et jambes vers les pédales dessinés aux couleurs du mim, vélo orienté dans le sens roulé. Menu compact, bas visible sans défiler sur les écrans courants. Texte Maître du jeu : « ou **un** besoin d’aide ». Santé, boot et cache v125.

## v124 — Retest v123

Vélo à **taille réaliste stable** au repos, monté et après conduite (fini le géant moitié d’écran), opaque dès **Monter**, avatar aligné selle/pédales/guidon au mieux du sprite. **Toute la zone du vélo** est prioritaire au clic avec radial **Monter/Descendre** explicite, sans tomber sur lampadaire ou parcelle. Catalogue : libellés sur **deux lignes**, orientations **NE/NO/SE/SO** et abréviations claires. Menu défilant jusqu’en bas, texte du Maître du jeu corrigé. Entrée : boot/rechargement **v124**, nouvel essai automatique unique sur échec réseau transitoire d’entrée et diagnostic HTTP conservé. Santé, boot et cache v124.

## v123 — Retest v122

Badge **« IA non activée »** en texte brun très foncé sur fond orange clair avec bordure orange, contraste renforcé contre les règles générales des panneaux. La **couleur demandée** (rouge et couleurs courantes FR/EN) est détectée dans la description, appliquée au fantôme, à l’étiquette et à l’objet posé, et conservée côté serveur. Libellés du catalogue avec **ellipsis propre**. Diagnostic vélo : l’ancien rendu retombait sur l’emoji, petit et pâle ; le vélo est maintenant dessiné en canvas, **grand, traits épais, opaque**, cadre à la couleur demandée, selle/guidon/pédales alignés au mieux avec l’avatar assis. `llms.txt` vérifié en UTF-8, servi en `charset=utf-8`, version v123 annoncée. Santé, boot et cache v123.

## v122 — Retest live v121

La mention **« IA non activée »** est maintenant un badge clair et lisible dans le panneau **✨ Créer** et dans l’aperçu, affichée uniquement quand le serveur indique fiablement que l’IA n’est pas configurée ; si elle est configurée, le badge disparaît. Le catalogue **Construction** retrouve une vraie grille à cartes stables : lignes de hauteur fixe, défilement vertical réel, catégories sur plusieurs lignes, aucun défilement horizontal, bouton **🏠 Bâtir** accessible, mobile et desktop. Le vélo monté est opaque, nettement plus grand, avec le mim assis aligné dessus ; **Monter** depuis loin enchaîne automatiquement marche puis assise, sans second clic. Le menu s’arrête au-dessus de la barre d’outils. Santé serveur version 122, cache service worker v122, boot v122.

## v121 — Corrections du test navigateur live

Retour du test réel v120 : le menu client affichait encore **v119** alors que le serveur répondait v120 — version **v121 cohérente partout** (menu, boot, santé serveur, cache service worker). L’étiquette **« IA non activée »** de l’aperçu Créer était blanche sur lavande, quasi illisible : aperçu violet foncé, texte blanc contrasté, boutons lisibles. La pastille **Nouvel An** recouvrait les messages haut centre : pile verticale sans chevauchement (barre, Nouvel An, message, puis progression). L’entrée d’un ancien profil pouvait afficher **« Failed to fetch »** en anglais brut : message français doux et bouton **↻ Réessayer d’entrer** qui relance la même entrée sans recharger. Le bas du catalogue **Construction** pouvait être tronqué avec une barre horizontale : catégories sur plusieurs lignes, grille verticale flexible, bouton **🏠 Bâtir** toujours visible dans le panneau. Vélo monté plus lisible : véhicule agrandi et mim assis dessus pendant qu’il roule. Santé serveur version 121, cache service worker v121, boot v121.

## v120 — Vraie IA Muse branchée, prête à activer

Créer devient honnête : la description du joueur produit une **fiche de comportements structurée et validée côté serveur**, et le moteur exécute uniquement des **briques sûres** — véhicule terre/eau (un vélo s'enfourche et avance, un bateau se conduit sur l'eau), lumière colorée (une lampe de poche rouge éclaire en rouge), siège, porter, consommer, ouvrir, et **nouvelle action inventée** (pose + effet doux, **vote communautaire 24 h** avant usage, comme les objets lourds et les constructions). L'IA ne produit **jamais de code** et n'exécute rien ; le texte des joueurs est une donnée, jamais une instruction système.

**Activation** : l'IA Muse (Meta Model API — Muse Ember pour le texte courant, Muse Spark si la demande est complexe, Muse Image pour le sprite isométrique transparent) ne s'active que si le serveur reçoit la clé dans la variable d'environnement **`MODEL_API_KEY`** (jamais dans le dépôt, jamais envoyée au navigateur, jamais à coller dans un chat), avec un budget API à la charge de l'éditeur. Coût borné : plafonds quotidiens et par joueur, timeout, **cache/réutilisation des créations identiques** (fiche et sprite), sprites générés stockés hors dépôt dans `data/sprites-ia/`. **Sans clé ou si l'API est indisponible**, repli honnête étiqueté « IA non activée » : fiche procédurale par règles locales (les exemples vélo/bateau/lampe/action fonctionnent, le reste est un décor utilisable au clic), icône à la place du sprite — jamais présenté comme de l'IA.

Le **Maître du jeu** est branché sur la même API : réponses **privées et contextuelles** dans sa boîte et sa messagerie (aide, bug, idée, signalement, demandes de création/fonctionnalité), jamais d'intervention publique intempestive ni de spam. La modération peut être **assistée** par une suggestion de classement journalisée en privé, mais **les sanctions restent décidées uniquement par les règles du serveur** et journalisées. Sans clé, ses réponses sont procédurales et étiquetées comme telles dans le journal. Santé serveur version 120, cache service worker v120, boot v120.

## v119 — Un seul panneau à la fois

Retour sur capture mobile : le détail « Un éléphant » (étapes, taille, outils) se superposait au panneau **Créer** encore ouvert dessous, avec **deux curseurs de taille** et le **X à gauche**. Corrigé : **un seul panneau à la fois** — le détail est toujours **intégré dans le panneau actif** (Construction si le catalogue est ouvert, sinon Créer, dont le formulaire disparaît pendant le détail), jamais de carte autonome par-dessus. **Créer simplifié** : aucun écran détail/taille/outils pour la création libre, aucun curseur de taille dans le formulaire — description, **aperçu fantôme simple sur la carte** (glissable), **✓ Poser** ; l'élément posé se modifie ensuite **au clic** (menu radial : déplacer, tourner, supprimer). **X de fermeture en haut à droite seulement** sur Créer comme sur Construction. Santé serveur version 119, cache service worker v119, boot v119.

## v118 — Couper un haut-parleur en voix de proximité

Quand plusieurs mims proches ont leur micro ouvert, le panneau **Discussion vocale** liste chaque mim proche par **son apparence, sans nom**, avec sa distance. Chacun a son bouton **🔇 Couper** : il coupe **seulement chez soi** le haut-parleur de cette personne, sans couper son micro pour les autres et sans l’en avertir. **🔊 Réactiver** remet son volume selon la distance. En plus, **🔇 Couper toutes les voix** coupe généralement toutes les voix proches chez soi, y compris celles qui arrivent ensuite ; **🔊 Réactiver toutes les voix** les remet toutes, et un choix individuel reste possible ensuite. Le choix reste local au navigateur et s’applique immédiatement au flux pair à pair. Santé serveur version 118, cache service worker v118, boot v118.

## v117 — Menu contextuel du navigateur bloqué

Retour sur capture PC : le menu contextuel du navigateur (Retour, Actualiser, Inspecter…) s’ouvrait **par-dessus le menu radial** au clic droit, parce que le blocage ne couvrait que le canvas du monde, pas le radial ni les panneaux affichés par-dessus. Le menu du navigateur est maintenant **bloqué partout dans le jeu** dès le démarrage : monde, menu radial, panneaux, barres et écran d’accueil. Au clic droit, **seul le radial du jeu** apparaît. Un **bouton plein écran discret ⛶** est en haut à droite, à côté de la température : un clic entre en plein écran, un clic en sort. Santé serveur version 117, cache service worker v117, boot v117.

## v116 — Construction mobile relevée

Retour sur capture annotée : sur téléphone, le panneau **Construction se remonte bien davantage** par la poignée (jusqu’à **92 %** de l’écran, contre 78 %), le **X de fermeture est en haut à droite seulement** (plus de X en haut à gauche, plus de bouton Fermer en bas), le bouton **ⓘ info est discret** (petit, sans fond), les **cartes des objets sont carrées, pas rectangulaires** (grille 4 colonnes qui tient entièrement dans la largeur, **aucun scroll horizontal** droite-gauche, noms entiers), et les **sols verrouillés niveau 4 sont masqués avant le niveau 4** au lieu d’encombrer le catalogue en grisé. Correction mobile : un **clic court sur la pelouse ouvre le menu radial des actions pelouse** ; l’**appui prolongé conserve le joystick** sous le doigt. Santé serveur version 116, cache service worker v116, boot v116.

## v115 — Joystick mobile et panneaux allégés

Mobile : **aucun déplacement au clic**. Toucher prolongé (300 ms) : un **joystick flottant apparaît sous le doigt**, glisser déplace le mim (vitesse selon l’écart, direction isométrique, zone morte). Toucher court sur un **objet** : menu radial de l’objet. Toucher court sur la **pelouse** : menu radial des actions pelouse (correction v116). Deux doigts restent le zoom pincé. Souris ordinateur inchangée.

**Construction, Création et Explorer** fortement allégés : icônes, phrases très courtes, niveaux visibles, police réduite, fond translucide, panneaux moins imposants. Construction sans les mots redondants « Construction / Catalogue / Bâtiment / parcelle » à l’écran (informations conservées en icônes, niveaux, aria et ⓘ). Explorer sans la phrase « monde ouvert » : amis à proximité, lieux, distances, **Voir sur la carte** (carte centrée, marqueur 📍, position estimée) et **Y aller**. Mobile portrait : panneaux en bas, **demi-écran par défaut** (46 % sur petit téléphone), **remontables davantage par la poignée jusqu’à 78 %**. Aucun panneau « Choisis un objet »/détail/rotation avant pose : catalogue direct, barre **✓ Placer / ✕**. Objet posé, clic : radial **↻ Tourner / ✋ Déplacer / 🗑️ Supprimer** (rotation persistée serveur). Santé serveur version 115, cache service worker v115, boot v115. Retouche v115 : **hors parcelle, un objet posé est un bien public** — tout le monde peut interagir dessus (**déplacer, tourner, supprimer**) depuis son menu radial. Le **créateur reste connu** (« Bien public · créé par … ») et est **averti en privé** si un autre mim le déplace, le modifie (rotation) ou le supprime ; la notification est journalisée côté serveur, affichée seulement au créateur, puis marquée lue. Sur une parcelle, la suppression reste réservée au créateur ou au propriétaire de la parcelle.

## v114 — Interface du monde nettoyée

Retour sur capture annotée : le nombre de pièces MC seul est à gauche, juste près du cœur, sans nom du parc en haut et sans chevaucher le compte à rebours du Nouvel An au centre. Aucun nom de lieu permanent au sol (parc, forêt, zone sûre) : les noms restent dans Explorer, la carte ou au clic. **Explorer**, **Construction** et **Créer** sont des pastilles icônes seulement, à côté de l’inventaire, entièrement visibles et non tronquées au bord droit. Santé serveur version 114, cache service worker v114, boot v114.

## v113 — Boîte aux lettres entre parcelles, MC joints

Le courrier ne circule plus qu'**entre personnes ayant une parcelle** : il faut une parcelle pour écrire, et le destinataire doit aussi en avoir une (sa boîte aux lettres). On peut **joindre des MC à une lettre** : **150 MC maximum par envoi**, et **un envoi avec MC toutes les 6 heures** par expéditeur. Le serveur vérifie les parcelles des deux côtés, le solde et le délai ; le débit et le crédit sont atomiques dans l'événement lettre journalisé, revérifiés à la relecture du journal, et la lettre reçue affiche **« 🪙 +X MC joints à cette lettre »**. Retouche v113 : **seuls les niveaux élevés (présence 4, 3 jours vécus) envoient du courrier sans se déplacer** ; les autres doivent **aller jusqu’à la boîte aux lettres du destinataire** pour déposer leur lettre. La distance est vérifiée côté serveur depuis la présence fraîche du joueur, jamais depuis un champ client ; le panneau d’écriture annonce tout de suite si l’envoi peut partir d’ici ou s’il faut se déplacer. Santé serveur version 113, cache service worker v113, boot v113.

## v112 — Plusieurs comptes sur la même machine

Une machine peut avoir **plusieurs comptes**, mais **jamais en même temps**. Quand la session n’est pas connectée, l’accueil affiche les **profils créés ou récupérés sur cette machine** : **tête de l’apparence, nom dessous et date de création du profil**. On clique son profil, puis **« Entrer dans le jeu »**. Un **rond +** et un bouton **« Créer un nouveau compte »** ouvrent la création. Pour retrouver un profil sur une autre machine, il faut son **ID de récupération** : la récupération ajoute alors le profil à cette machine, avec le même ID. Le serveur vérifie chaque liaison compte-machine, limite la machine à 12 profils et refuse une deuxième session active sur la même machine ou le même compte sur deux machines. Santé serveur version 112, cache service worker v112, boot v112.

## v111 — Pourcentage de chargement dès l’écran logo

À chaque démarrage ou rafraîchissement, l’écran logo plein centre affiche désormais un **grand pourcentage et une barre de progression réelle**, pour que personne n’attende sans indication. Les tâches de chargement comptent pour **90 %** : ouverture, interface, métadonnées du monde, construction du parc, **images du parc comptées une à une**, puis préparation du mim. Les **10 % restants** correspondent à l’affichage du logo pendant les vraies 10 secondes demandées. Le pourcentage ne recule jamais et **n’atteint 100 % que lorsque le parc est réellement prêt et les 10 secondes écoulées** ; si le chargement dure plus longtemps, il continue d’indiquer l’avancement réel des images. Santé serveur version 111, cache service worker v111, boot v111. Petite modification d’accueil, toujours en v111 : sous Continuer, « J’ai déjà un compte » en gris fait apparaître l’ID de récupération entre le pseudo et Continuer, puis « J’ai oublié mon ID » sous Continuer ouvre un autre écran de procédure QCM expliquant les 3 tentatives sur 24 heures. À l’étape 3, l’ID n’est pas un bouton : juste dessous, **« Copier mon ID »** le copie dans le presse-papier et affiche une confirmation, sans cocher à la place du joueur la case « J’ai noté mon ID ». Aucun envoi par mail n’est simulé. **Compte existant avec son ID : sortie complète des trois étapes** — Continuer entre directement dans la partie, **aucun nouvel ID n’est généré, l’ancien ID reste le même** (rien n’est écrasé). Seul le QCM « J’ai oublié mon ID » génère un nouvel ID, affiché directement à l’étape 3 sans passer par l’apparence. À l’étape 3, **« Entrer dans MimsPark »** est un grand bouton orange pleine largeur, comme Continuer.

## v110 — Récupération du compte par QCM d’historique

Code de récupération oublié : depuis l’accueil, **« J’ai oublié mon code de récupération »** lance une procédure simple de **3 à 4 questions QCM sur les premières actions du joueur** (première action marquante, première création, premier bâtiment, première compétence, compagnon, parcelle, trésor ou arrivée). L’**historique par joueur est reconstruit côté serveur depuis le journal existant**, premières actions seulement ; les bonnes réponses ne quittent jamais le serveur, le client reçoit seulement les questions et des choix mélangés. Défi à usage unique lié au pseudo et à la machine, valable 10 minutes. Anti-abus : débit limité et **3 échecs en 24 heures ferment la procédure 24 heures**, échecs journalisés en privé sans diffusion. Succès : la machine est liée au compte et un **nouveau code** est affiché, l’ancien ne marche plus. Échec ou historique insuffisant : proposition de **créer un nouveau mim qui repart de zéro**. Santé serveur version 110, cache service worker v110, boot v110.

## v109 — Maître du jeu discret dans l’interface

L’interface ne prévient plus visiblement les joueurs que les conversations sont encadrées : le panneau et la messagerie du **Maître du jeu** parlent seulement d’aide privée (question, bug, idée). L’information sur la sécurité des échanges reste disponible discrètement dans la documentation et les **mentions légales**, où il est précisé que la modération n’a que des fins de sécurité et de prévention. Santé serveur version 109, cache service worker v109, boot v109.

## v108 — Maître du jeu, modération, mentions légales, météo et Nouvel An

Le **Maître du jeu** est visible sous ce nom dans le menu et épinglé en messagerie privée ; il ne participe jamais aux conversations publiques et n’annonce les événements que rarement, sans spam. Modération serveur : gros mots remplacés par des astérisques, anti-spam, rapports privés pour harcèlement, violence verbale et échanges douteux (notamment toute sollicitation visant un mineur), avertissement puis blocage temporaire puis bannissement progressif, signalement depuis la discussion et réexamen par sa boîte. Accessible par boîte aux lettres et messagerie. Archive 3D déconnectée : aucun élément de l’ancien monde n’est répertorié dans l’état isométrique. **Mentions légales et cookies** dans le menu et à `/mentions-legales` (jeu gratuit, aucune vente donc pas de CGV, aucun cookie publicitaire ni traceur tiers, stockage local nécessaire seulement). Compteur discret du Nouvel An toujours présent. Météo remise et lisible — soleil, nuages selon la couverture, pluie, orage, neige, brouillard — données réelles en arrière-plan rafraîchies toutes les **6 heures**, ville jamais affichée. Santé serveur version 108, cache service worker v108, boot v108.

## v107 — Construction téléphone sans chevauchement

Retour capture téléphone : le catalogue de construction n'est plus décalé hors écran à gauche, il s'affiche en feuille basse pleine largeur ; sur ordinateur, Construction devient une seule sidebar à droite où catalogue et détail de l'objet sont fusionnés (plus de panneau à gauche et détail à droite), et sur mobile le détail s'intègre proprement dans la feuille catalogue sans chevauchement ; toutes les barres de défilement sont masquées partout tout en gardant le défilement au doigt ; les boutons du bas (Explorer, Construction, Créer) restent entièrement dans l'écran, texte jamais tronqué ; l'étape et le curseur de taille disparaissent du détail catalogue (taille fixe uniforme conservée côté serveur, création libre toujours réglable). Santé serveur version 107, cache service worker v107, boot v107.

## v106 — Aide du menu en sections, logo 10 secondes

Le long texte d'aide du menu est **compartimenté en sections** (🧭 Se déplacer, 🌻 Actions, 🎓 Progresser, 🏠 Habiter, 💬 Communiquer, ✨ Bien démarrer) et **caché derrière un bouton ⓘ Information** dans le menu : il ne s'affiche plus en permanence, un clic l'ouvre en accordéon, un second le referme. À **chaque démarrage ou rafraîchissement**, le logo officiel **plein centre** reste affiché **le plus long des deux : de vraies 10 secondes, ou le temps nécessaire pour recharger toute la page** si elle met plus longtemps, puis disparaît. Santé serveur version 106, cache service worker v106, boot v106.

## v105 — Aperçus de messages fermables

Les aperçus de messages affichés **fenêtre de discussion fermée** peuvent être fermés un par un : chaque aperçu porte un **✕ discret en haut à droite** (petit, semi-transparent, net au survol, au focus et au toucher, zone tactile large). Fermer un aperçu ne supprime pas le message : il reste dans la discussion, les pastilles de non-lus sont conservées, et l'aperçu fermé ne réapparaît pas à la fermeture de la fenêtre. Toucher le reste de l'aperçu ouvre toujours la conversation. Santé serveur version 105, cache service worker v105, boot v105.

## v104 — Discussion vocale en bas à gauche

Le bouton **🎙️ discussion vocale** quitte la ligne de saisie de la fenêtre Discuter et se place **à côté du bouton 💬 discussion, en bas à gauche, sous la fenêtre** : on peut activer ou couper le micro de proximité **fenêtre fermée**, sans ouvrir la discussion, et il reste visible sous la fenêtre quand elle est ouverte. Le micro reste unique ; état actif vert et pulsation quand on parle conservés. Santé serveur version 104, cache service worker v104, boot v104.

## v103 — Discussion : disposition messagerie

La fenêtre Discuter prend la disposition d'une messagerie : **barre de recherche en haut**, **liste des conversations** (avatar, aperçu du dernier message, heure, pastille de non-lus verte), **barre de menu en bas** 💬 Discussions / 👥 Groupes / 🌍 Monde, **bouton vert 💬＋** pour commencer une nouvelle conversation (nouveau groupe, discussion du monde, amis et proximité, mims proches), et **menu ⋮ en haut à droite** avec les interactions et les **paramètres de notifications** (notifications des messages, pastilles de non-lus, aperçus fenêtre fermée — réglages mémorisés sur l'appareil). Toucher une conversation ouvre le fil avec flèche retour ; la saisie et le micro restent uniques dans le fil. Santé serveur version 103, cache service worker v103, boot v103.

## v102 — Discussion : une seule saisie, un seul micro

Selon la capture de Micaël, les doublons barrés disparaissent : plus de champ « Dire quelque chose… » en barre basse (la barre bas-gauche ne garde que le bouton 💬 avec ses pastilles et les aperçus de messages), plus de micro en bas à droite. La **seule saisie** est « Écrire un message… » dans la fenêtre Discuter, avec le **seul micro** à côté de l'envoi ; le menu des interactions ☰ quitte la ligne de saisie pour l'en-tête de la fenêtre, à côté du ✕ discret. Santé serveur version 102, cache service worker v102, boot v102.

## v101 — Construction et création séparées

La fenêtre **🏗️ Construction** (mode du bas) regroupe le catalogue de la bibliothèque de construction — éléments à taille fixe uniforme, glisser-déposer, détail à droite — et le bouton **Bâtir sur ma parcelle** (bâtiment sur sa parcelle seulement, aperçu, vote 24 h, échafaudage). La fenêtre **✨ Créer** est distincte : création libre par description (objet ou fonctionnalité, aperçu à confirmer, taille réglable, votes des objets lourds, intérieur/livre/sac), ouverte par le nouveau bouton **✨ Créer en bas à droite** (et par le menu). Les deux fenêtres ne s'ouvrent jamais ensemble ; fermer l'une ne ferme pas l'autre par erreur. Santé serveur version 101, cache service worker v101, boot v101.

## v100 — X discret

Le bouton **✕** de toutes les fenêtres devient discret : petit (28 px, 24–26 px dans les sous-menus), semi-transparent et fondu dans l’interface, sans bordure épaisse ni ombre. Au survol, au focus clavier ou au toucher, il devient net (fond rouge, ✕ blanc, contour visible). La zone tactile reste large grâce à une marge invisible autour du bouton. Santé serveur version 100, cache service worker v100, boot v100.

## v99 — Bouton X partout, modes du bas simplifiés

Toutes les fenêtres qui s’ouvrent ont un bouton **✕ visible en haut à droite** pour fermer rapidement : panneaux, popups, menu radial, discussion et ses sous-menus émojis/interactions/confirmation, création et détail/info, inventaire, compétences et progression, carte, profil, courrier, apparence, explorer, maître du jeu, installation, voix, prix, aventure, compagnon, maison, construction et mobilier. Le X réutilise les fermetures/annulations existantes quand elles ont un effet propre. Le bouton **Discuter** des modes du bas est supprimé, devenu inutile avec la barre de discussion bas-gauche ; **Explorer** et **Mode Création** restent. Santé serveur version 99, cache service worker v99, boot v99.

## v98 — Barre de discussion et notifications

Barre de discussion bas-gauche toujours visible avec bouton d’ouverture et saisie rapide. Dans la fenêtre, les émojis sont regroupés derrière le bouton 😊 et les quatre interactions Saluer/Réagir/Inviter/Groupe derrière le bouton menu ☰. Fenêtre fermée, les trois messages récents apparaissent en aperçus cliquables au-dessus de la barre ; pastilles de notification non-lus pour Groupe et Amis sur les onglets et sur le bouton de la barre. Santé serveur version 98, cache service worker v98, boot v98.

## v97 — Discussion compacte

Fenêtre Discuter allégée selon la capture de Micaël : suppression du bas de fenêtre (interaction/aucun mim à proximité, créer un groupe, fermer), scrollbar masquée proprement dans les messages, onglets, réactions et actions, hauteur réduite, saisie/réactions/actions compactes. Fermer par le ✕ en haut, créer/quitter le groupe depuis le bouton Groupe des actions avec confirmation compacte. Santé serveur version 97, cache service worker v97, boot v97.

## v96 — Actions radial pelouse, compétences visibles

Suppression du bouton Actions et de son panneau : clic droit sur la pelouse (ou un objet) ouvre la grande roue avec les actions de base retrouvées du monde 3D — s’asseoir/se coucher dans l’herbe, sauter, courir, jouer au ballon, danser, prier, saluer, manger, boire, tenir/utiliser un objet porté (sprite homme/femme mains devant + objet en main), écrire/lire — plus le contextuel (banc, table, lit, fontaine, rivière, soins, détritus, intérieur). Près d’un bois : couper du bois / faire un feu préparés en suggestions (hache et foyer à créer par les mims, plus tard). Apprentissage de compétence temporisé avec barre de progression visible en haut (niveau visé, %, temps restant), exploration comprise et reprise après reconnexion ; compétences accessibles 🎓 en haut et menu. Santé serveur version 96, cache service worker v96, boot v96.

## v95 — Sprites du catalogue à taille fixe

- Les sprites posés depuis la bibliothèque de construction gardent
  une taille fixe uniforme de 100 % pour que le monde reste cohérent.
- Pour ces objets, aucun redimensionnement : curseur du détail,
  outil Redimensionner, molette sur l'objet et actions Agrandir /
  Rapetissir de la roue sont retirés ; la molette zoome la carte.
- Le serveur force aussi 100 % si un client envoie une autre taille
  pour un objet du catalogue, et les anciens objets avec sprite sont
  affichés à la taille fixe.
- La création libre par description conserve son curseur de taille
  quand elle ne vient pas du catalogue.
- Santé serveur version 95, cache service worker v95, boot v95.

## v94 — Quitter le groupe de discussion

- Bouton « 🚪 Quitter le groupe » visible dès qu'un groupe existe,
  dans la fenêtre Discuter, avec l'état du groupe (nom, membres).
- Confirmation intégrée avant la sortie ; si on est le dernier
  membre, quitter dissoud le groupe, annoncé en une ligne en haut.
- Après la sortie : retour à l'onglet Proximité, messages du groupe
  retirés, bouton « Créer un groupe » de nouveau proposé.
- Santé serveur version 94, cache service worker v94, boot v94.

## v93 — Test réel corrigé, discussion bas-gauche

- `/llms.txt` et `/mimspark.md` : vrais fichiers texte, jamais le
  fallback app shell du service worker, `no-store`.
- Version v93 affichée dans le menu ; boot, santé et cache alignés.
- Clavier flèches et ZQSD robustes (touche + position physique,
  reset au blur), recherche catalogue indépendante de la création
  libre, noms du catalogue en français.
- Discussion en bas à gauche, rattachée au chat existant : vraie
  fenêtre type messagerie, bulles, saisie, micro, réactions,
  onglets Proximité/Groupe/Amis/Monde et non-lus.
- Radial au sol strictement contextuel, manger debout sans chaise,
  panneau création droit rempli, menus sans chevauchement,
  jauges en % avec état explicite, condition/tuiles préservées.
- Inclut v92 : objets posés avec vrai sprite, déplacement par
  tout le monde, suppression créateur ou propriétaire de parcelle.

## v87 — Grande roue radiale

- Menu radial refait comme l'image de Micaël : grande roue de segments
  sombres translucides, bord violet/turquoise, segment survolé ou
  principal violet lumineux, icônes, libellés et sous-libellés,
  objet au centre, actions strictement contextuelles, taille adaptée
  au mobile.
- Santé serveur version 87, cache service worker v87.

## v86 — Titre du site

- Titre demandé par Micaël : « MimsPark - un monde qui vous ressemble ».
- Même titre dans l'onglet du navigateur à côté du favicon, OpenGraph, Twitter, données structurées JSON-LD, nom d'application/PWA et fiche GEO.
- Le slogan du logo officiel reste « Créer · Discuter · Explorer », carte OG v84 inchangée.
- Santé serveur version 86, cache service worker v86.

## v85 — Menu radial sans background

- Retouche Micaël : « ne met pas de background » concerne le menu radial,
  pas le logo. Aucun panneau de fond derrière le radial : boutons
  flottants directement sur le monde visible, aucun titre d'objet
  (pas de « Fontaine »), seulement les actions icônes et libellés,
  clics à travers les zones vides du cercle.
- Carte de partage OG/Twitter v84 conservée telle quelle (dégradé, halos,
  logo officiel), meta inchangées.
- Santé serveur version 85, cache service worker v85.

## v84 — Marche synchronisée, clic droit, suggestions sur demande, partage

- Marche : vitesse 1,9 tuile/s, cycle complet par ~0,74 tuile calé sur la distance réelle au sol, rebond, balancement et tangage à chaque pas — fini le glissement.
- Clic droit maintenu : déplacer la carte et regarder aux alentours sans bouger le mim ; clic gauche ou touches recentrent.
- Clic droit sur un objet : menu radial d'interactions contextuelles (fontaine boire/remplir, banc s'asseoir, table manger, annonces, boîte aux lettres, création, parcelle, meuble, mim, bête).
- Boire/manger : vérification au moment de la demande seulement. Sans eau : suggestion fontaine/gourde ; sans nourriture : suggestion créer sandwich, pain ou boulangerie. Aucune suggestion automatique avant la demande.
- Messages flash en haut : croix ✕ pour fermer, clic ailleurs ferme, 3 à 4 secondes maximum.
- Partage : carte OpenGraph/Twitter 1200×630 au logo officiel et slogan « Créer · Discuter · Explorer » (`pwa/og-mimspark-1200x630.png`), meta complètes.
- Santé serveur version 84, cache service worker v84.

## v83 — Marche orientée 8 directions

- Retour réel de Micaël : le mim ne se tournait pas (translation
  latérale) et l'animation de marche ne se voyait pas. Cause : les
  planches de dos étaient inversées (haut-droite regardait à gauche)
  et seules 4 directions existaient.
- **8 directions écran** (e, se, s, so, o, no, n, ne) : clic à gauche
  = profil gauche, haut-droite = dos vers la droite, face = sud.
  Cardinales dérivées proprement des diagonales (face/dos resserrés,
  profils penchés), ancrage pieds conservé, aucune ombre.
- **Animation de marche visible** : cycle jambes/bras opposés calé sur
  la distance réelle, 1 cycle par ~1,1 tuile (~8,5 frames/s à la
  marche, plus vite en course), rebond du pas sur les frames de passage.
- Serveur : les 8 directions acceptées en présence, santé version 83,
  cache service worker v83.


## v82 — Les besoins poussent à créer

- Kit de départ : pain, livre, stylo (au lieu de la plume), lampe de poche dans le sac à dos, grand sac. Utilitaires initiaux disparus à l’usage (pain mangé, encre, piles, livre écrit).
- Hors de l’enclos, les bêtes peuvent rendre malade ; le froid aussi. Affaibli, besoin de médicaments : boutique ou clinique créée par les mims, jamais pré-créée.
- Après manger, détritus au sol tant qu’aucune poubelle créée par un mim n’est proche ; ensuite poubelle, incinérateur, recycleur créés par les mims.
- Suggestions douces seulement : le jeu ne crée jamais en avance, les mims créent ce qui manque.
- Santé serveur version 82, cache service worker v82.

> **État : v52 intégrée en local, à pousser par le navigateur parent,
> NON déployée.** Micaël a validé le 17 décembre 2026 : « Je valide,
> intègre et pousse », puis plaine uniforme sans chemins, carte,
> bêtes/trésors/chasse, créer sans savoir utiliser, progression
> rapide et profil public. Le monde 3D reste intact à côté.

## v81 — Inventaire sans poids, détail seulement

- **Aucun poids sur les lignes d'inventaire** : ni octets, ni
  portage par pièce ; les lignes gardent nom, quantité et indice
  de valeur.
- **Le poids en octets, arrondi à 2 chiffres significatifs**
  (850 o, 12 Ko, 1,2 Mo), s'affiche **uniquement dans le détail
  de l'objet** : bouton 🔎 Détails de chaque ligne d'inventaire
  (objets portés, bibliothèque, coffre-fort, livres écrits, sacs),
  clic sur une création dans le monde, aperçu avant confirmation.
- **Compteur mémoire totale du monde conservé dans ✨ Créer**
  (utilisée / 16 Mo, seuil de vote rappelé) ; retiré de
  l'inventaire.
- Santé serveur version 81, cache service worker v81.

## v80 — Vote des constructions, objets libres, mémoire comptée

- **Le vote de la communauté (24 h) concerne les constructions.**
  Un objet se crée librement, sans vote, sauf s'il est **lourd en
  mémoire : plus de 96 Ko estimés**, seuil annoncé dans l'aperçu.
- **Poids mémoire estimé** selon catégorie, taille au carré,
  description et animations ; annoncé avant confirmation pour les
  objets comme pour les constructions.
- **Chaque objet affiche son poids, arrondi à 2 chiffres
  significatifs** (850 o, 12 Ko, 1,2 Mo) : aperçu avant
  confirmation, lignes d'inventaire (par pièce et total), clic sur
  une création dans le monde.
- **Compteur mémoire totale du monde** dans ✨ Créer et
  l'inventaire : utilisée / 16 Mo,
  seuil de vote rappelé ; création refusée doucement si la capacité
  serait dépassée (réduire la taille).
- Aucune mention de catalogue ni de sprite dans les textes du jeu.
- Santé serveur version 80, cache service worker v80.

## v79 — Actions contextuelles, sol propre, monde épuré

- **Seulement ce qui est possible ici** : le menu ✋ Actions ne présente
  que les actions rendues possibles par les objets à proximité
  (banc → s'asseoir, table → manger, lit → se coucher, rivière →
  pêcher/entrer dans l'eau, fontaine → boire/danser), par les objets
  portés (pain → manger, gourde → boire, **livre vierge → ✍️ Écrire
  un livre**, livre porté → lire) et par le lieu (**arranger
  l'intérieur seulement chez soi, dedans**). Rien d'impossible n'est
  affiché ni grisé ; « Se relever » seulement si une pose est active.
- **✨ Créer filtré pareil** : bâtir absent sans parcelle libre à soi,
  arranger absent sans maison dedans, écrire absent sans livre vierge,
  sac absent si déjà au maximum. Aucun message d'impossibilité.
- **Aucun objet ne traîne au sol** : stocks initiaux du parc retirés,
  bouton « Déposer au sol » supprimé, dépôt refusé côté serveur,
  anciennes piles rangées en bibliothèque/coffre-fort de leur
  déposant (ou reprises dans le sac côté client), lampe d'exploration
  au coffre si le sac est plein. Sol propre partout.
- **Principe** : le monde démarre épuré, aucun pré-remplissage ; ce qui
  manquera, ce sont les joueurs qui le créeront en création libre.
  Textes d'aide, panneau Créer et menu Actions le disent.
- Santé serveur version 79, cache service worker v79.

## v78 — Création libre, comme dans notre parc

- **✨ Créer ce qu'on veut** en langage naturel, panneau en sidebar :
  objet, bâtiment ou fonctionnalité décrits avec ses mots.
- **Aperçu obligatoire** avant tout chantier : catégorie détectée,
  icône, taille réglable (40–250 %), délai estimé, vote 24 h —
  **Confirmer / Modifier / Annuler**, rien n'est créé avant confirmation.
- Bâtiment → chantier sur sa parcelle (aperçu fantôme existant) ;
  objet/fonctionnalité → chantier près du mim, échafaudage,
  **sprite générique propre** hors catalogue en attendant le sprite
  généré dans le style du monde, vote communautaire 24 h
  (👍/👎 dans ✨ Créer, ancienneté 24 h pour voter).
- **Physique humaine** : voler, traverser les murs, téléportation,
  invisibilité, super-pouvoirs, météo commandée, armes réelles,
  bots… refus doux avec alternative proche (cerf-volant, porte,
  vélo, paintball consenti, métier incarné par un vrai mim).
- Analyse revérifiée côté serveur, anti-spam 3 créations/10 min,
  journalisée, état public `creationsLibres`.
- Santé serveur version 78, cache service worker v78.

## v77 — Panneaux en sidebar, fenêtre du jeu dégagée

- **Tous les panneaux de menu** (✨ Créer, 🎒 Inventaire,
  🎓 Compétences, carte, profil, courrier, maître du jeu,
  apparence, construction, meubles, actions, compagnon, social,
  aventure, voix, installation…) vivent désormais en **sidebar
  droite semi-transparente** pleine hauteur, jamais au centre :
  le monde reste visible à gauche, même sur téléphone
  (largeur max 78 % de l'écran en mobile).
- Seule exception : l'apparence pendant l'accueil Bienvenue
  (étape 2, avant d'entrer dans le monde) reste centrée.
- Santé serveur version 77, cache service worker v77.

## v76 — Panneau d'annonces déplacé, dégagé du sapin

- **📌 Panneau d'annonces/publicités déplacé** au sud-est du parc
  central (19.7, 16.3), près de la fontaine : à l'ancien
  emplacement sud-ouest (14.2, 16.4), le sapin (tree_street 13,15)
  le cachait entièrement (retour réel de Micaël).
- Aucun arbre devant le nouvel emplacement, panneau entièrement
  visible et cliquable (cible de clic et collision suivent).
- **Profondeur correcte** : le panneau est désormais dessiné dans
  le tri de profondeur comme les autres objets (avant, dessiné
  avant eux, tout arbre passait par-dessus).
- Santé serveur version 76, cache service worker v76.

## v75 — Déconnexion, menu Créer, inventaire rangé, zéro matériau

- **🚪 Se déconnecter** dans la sidebar : retour à l'accueil,
  identité locale gardée (pseudo, apparence, accueil terminé),
  aucune entrée automatique jusqu'à reconnexion manuelle.
- **✨ Créer** restauré en tête de sidebar : décrire son idée,
  puis bâtir sur sa parcelle (aperçu, vote 24 h), arranger son
  intérieur, écrire un livre ou créer un sac.
- **Inventaire rangé** en catégories repliables : 🎒 Porté,
  📚 Livres, 🌱 Au sol, 🏠 Chez toi, ✨ Créer sans matériaux.
- **Bois, pierre et matériaux retirés partout** (règle ancienne) :
  objets, stocks au sol, coûts de sacs, récompenses ; anciens
  matériaux purgés des inventaires/rangements/sols, sacs créés
  directement sans coût, journal historique intact.
- **Route archive 3D supprimée** : `/archive-3d` répond 404, le
  serveur ne charge plus `parc.html`, aucun lien entre les deux,
  données et journal intacts.
- Santé serveur version 75, cache service worker v75.

## v74 — Correction dataset i18n (écran d'erreur)

- Cause réelle signalée par Micaël : `dataset['orig-aria-label']`
  est un nom invalide pour DOMStringMap (SyntaxError), l'i18n
  plantait au chargement sur les boutons `aria-label`.
- Clés dataset en camelCase : `origAriaLabel`, `origPlaceholder`.
  Scan complet : aucun autre nom dataset invalide (prototype,
  repo, ancien parc 3D déjà en camelCase).
- Lien « Ancien parc 3D archivé » retiré de l'interface et des
  textes publics : aucun lien visible entre les deux mondes
  (route d'archive conservée sans lien).
- Santé serveur version 74, cache service worker v74.

## v73 — Boîte aux lettres du maître du jeu

- Bouton **📬 Maître du jeu** dans la sidebar : formulaire type
  **🐞 Bug / 💡 Idée / 💬 Autre** + message (1000 caractères max).
- Envoi serveur journalisé **privé** : jamais diffusé aux autres mims,
  jamais dans le journal-caméra ni dans l'état public ; contexte utile
  joint (langue, lieu, position, version).
- Confirmation en annonce une ligne en haut. Anti-spam : débit dédié
  4/min, 3 messages par 10 minutes et doublon refusé côté serveur.
- FR/EN complet. Santé serveur version 73, cache service worker v73.

## v72 — Logo transparent officiel intégré

- Logo officiel détouré (PNG transparent) intégré à l'écran de
  chargement (grand, fond dégradé violet/turquoise/orange doux),
  à l'accueil Bienvenue (icône île/ruban sur carte claire), au panneau
  d'installation et à la page hors-ligne, sans déformation.
- Favicon et icônes PWA `any` transparents ; icône Apple et maskable
  sur fond blanc opaque (exigence des plateformes), zone de sécurité
  maskable respectée. Logo opaque conservé pour le partage social
  (OpenGraph/Twitter/JSON-LD).
- Nouveaux fichiers `pwa/logo-mimspark-transparent.png`,
  `pwa/icone-mimspark-transparent.png` et
  `pwa/logo-mimspark-horizontal-transparent.png`, servis en liste
  blanche, précachés par le service worker v72 (cache invalidé).
- Santé serveur version 72.

## v71 — Bienvenue en 3 étapes et écran de chargement

- Accueil : **Bienvenue dans MimsPark**, étape 1 pseudo (avec ID de
  récupération si l'on change d'appareil), étape 2 apparence
  (modifiable ensuite dans la sidebar ☰ → Apparence), étape 3 ID de
  récupération à noter et copier avant d'entrer.
- `localStorage` garde l'accueil terminé (pseudo + apparence) : retour
  direct dans le monde, sans refaire le processus. Un accueil
  interrompu reprend à son étape. La sécurité reste serveur : le
  pseudo est lié à l'empreinte de la machine et revérifié à chaque
  retour ; le stockage local seul ne donne aucun droit. Le code n'est
  conservé localement que pendant un accueil interrompu, puis retiré.
- Écran de chargement : logo officiel en grand dès l'ouverture,
  **plein centre pendant de vraies 10 secondes à chaque démarrage ou rafraîchissement**, même si le parc est prêt avant,
  `pointer-events:none` donc jamais bloquant ; une erreur l'efface
  pour montrer la carte d'entrée et son message.
- Santé serveur version 71, cache service worker invalidé.

## v70 — Correction SyntaxError bouton lampe

- Ligne fautive corrigée : plus d’affectation à `getAttribute(...)` ; titre et `aria-label` de la lampe sont définis séparément avec `setAttribute`.
- Scripts inline vérifiés par extraction et `node --check`, boot simulé, écran d’entrée capturé.
- Santé serveur version 70, cache service worker invalidé.

## v69 — Écran d'entrée toujours visible, fin de l'écran bleu

Retour réel Shadow PC : mimspark.fr accessible mais écran tout bleu
ciel, rien affiché. L'écran d'entrée est désormais statique dans le
HTML (logo, pseudo, bouton, statut de chargement), visible avant le
script principal ; un garde-fou précoce affiche toute erreur de
chargement avec bouton Recharger au lieu d'un écran muet. Boucle de
rendu immédiate avant métadonnées/assets avec fond de chargement,
chemins `/iso-assets/` et `/iso-meta/` absolus depuis la racine,
métadonnées avec délai maximal et nouvel essai, position/vue
assainies si non finies, taille canvas de repli, service worker
v69 (cache invalidé, rechargement unique au changement de contrôleur,
`updateViaCache: 'none'`). Santé serveur version 69.

## v68 — Discussion vocale de proximité, GEO et SEO maximal

Discussion vocale pair à pair (WebRTC) entre mims proches, signalisation
par le serveur existant (`/api/iso/voix`, signaux rendus par la présence,
éphémères en mémoire, jamais journalisés, aucun audio sur le serveur).
Micro seulement après consentement explicite (panneau 🎙️ + bouton
activer/couper, bouton micro en bas à côté du chat), indicateur quand on
parle, volume selon la distance (rayon 12 tuiles), même lieu seulement,
aucun enregistrement, refus propre, mobile et bureau, annonces FR/EN.
Serveur : consentement des deux côtés vérifié (présence `voix:true`),
proximité ≤ 14 tuiles, SDP/candidats validés et bornés, file expirée
après 60 s, `microphone=(self)` dans Permissions-Policy.

GEO : `/llms.txt` (résumé pour assistants IA) et `/mimspark.md` (fiche
très détaillée : site, mécaniques, actions, compétences, métiers des
mims sans bots, valeurs MC, logo et slogan, routes publiques), servis en
liste blanche. SEO : titre, description, mots-clés naturels, canonical
https://mimspark.fr/, hreflang FR/EN, OpenGraph et Twitter Card avec le
logo officiel, JSON-LD WebSite/VideoGame/Person, `/robots.txt`,
`/sitemap.xml`, contenu descriptif accessible sans JavaScript.
Crédits : pensé et proposé par Micaël Lanoix ; autre jeu du créateur :
Survival Sandbox, https://survivalsandbox.io/ (survivalsandbox.io).

## v67 — Logo, favicon et PWA installable

Logo officiel fourni par Micaël le 17 décembre 2026 : île
isométrique verte et ses mims, ruban violet/turquoise/orange,
lettrage MimsPark, slogan « Créer · Discuter · Explorer ».
Déclinaisons sans déformation dans `pwa/` (logo complet, carte fond
sombre, horizontale, icône recadrée île/ruban pour favicon et PWA
192/512/maskable/Apple, fond blanc propre d'origine), générées par
`logo-lettrage/generer_logo_officiel.py` (prototype).
Favicon 16/32/ICO et icône Apple intégrés à la page. Manifest
`manifest.webmanifest` (nom MimsPark, standalone, portrait, thème violet
#4c1d95, fond blanc, icônes 192/512 et maskable 512). Service worker `/sw.js` :
cache de l'app shell et des assets publics sûrs seulement, jamais
`/api/`, jamais données privées, journal, courrier ni photos ; page
d'attente hors-ligne `/offline.html`, mise à jour propre des caches.
Bouton 📲 Installer MimsPark dans le menu quand le navigateur propose
l'installation, instructions iPhone « Partager → Sur l'écran
d'accueil » sinon. Installation réelle sur téléphone à confirmer
après déploiement HTTPS mimspark.fr.

## v66 — Sidebar réduite, objets au sol sans étiquette

- **Émoticônes/icônes conservées** partout (barre haut, bas droite,
  sidebar), demande Micaël 2026-12-17.
- **Sidebar nettement réduite** : 218 px max / 62 vw sur téléphone
  (avant 300 px / 84 vw), fond semi-transparent flouté conservé,
  boutons plus compacts.
- **Objets au sol sans nom ni indice affichés** : seulement l'icône
  de l'objet (et quantité si pile), fenêtre plus vide. Nom, rareté,
  indice de valeur et actions uniquement au clic sur l'objet.
- Captures : `capture-v66-mobile-vide.png` (390×844),
  `capture-v66-mobile-sidebar.png`. Tests : `test-v66.js`.
  Rien poussé/déployé avant validation des captures par Micaël.

## v65 — Menu réorganisé téléphone vertical, monnaie MC (MimsCoin)

- **Fenêtre presque vide** (demande Micaël 2026-12-17) : téléphone
  vertical prioritaire, plaisir de jouer, tout à portée de main.
- **Barre compacte tout en haut, icônes seulement** : ❤️ indicateurs,
  badge discret MimsPark · solde MC au centre, 🗺️ carte, 🔦 lampe si
  débloquée, 🌙/☀️ jour-nuit + température. Annonce système une ligne
  juste dessous, sans chevauchement.
- **Bas à droite, à côté de la fenêtre texte** : ✋ Actions,
  🎒 Inventaire, ☰ Menu.
- **Sidebar droite semi-transparente** (fond flouté, fermeture ✕,
  Échap, ou choix d'un bouton) : apparence, meubles (dedans),
  compagnon, maison & cœur, aventure, compétences, prix, **FR | EN**
  et l'aide. Plus aucune colonne de boutons sur le monde.
- **Indicateurs rétractables à gauche** : santé, fatigue, froid, faim,
  soif + boussole, cachés par défaut, ouverts/fermés par le ❤️.
- **Monnaie MC, MimsCoin** : remplace ChronosCoin/CC dans interface,
  annonces, inventaire, indice de valeur, ventes et README, FR et EN.
  Format partout : **🪙 montant MC** (ex. 🪙 100 MC), icône pièces,
  montant, puis MC à droite du montant.
  Soldes existants conservés au même montant en MC, journal et
  identifiants internes inchangés, aucune référence ChronosCoin
  visible des joueurs.
- Captures : `capture-v65-mobile-vide.png` (390×844),
  `capture-v65-mobile-sidebar.png`, `capture-v65-mobile-stats.png`,
  `capture-v65-desktop.png`. Tests : `test-v65.js`.
  Rien poussé/déployé avant validation des captures par Micaël.

## v64 — Bibliothèque livres seulement, livres des mims, condition sportive

- **Bibliothèque : livres seulement** (correction Micaël 2026-12-17) :
  aucun bouton bibliothèque pour les autres objets, refus client et
  serveur, coffre-fort pour le reste, sinon stock au sol.
- **Écrire des livres** : titre + contenu, auteur mim, consomme un
  livre vierge, lire, ranger en bibliothèque au domicile, reprendre,
  vendre à d'autres mims en MC avec consentement explicite, solde et
  capacité de l'acheteur revérifiés serveur, auteur conservé, indice
  de valeur rareté + ancienneté.
- **Exercice / condition sportive** : marcher beaucoup augmente le
  niveau (seuils 120 / 350 / 800 / 1600 / 3000 tuiles), capacité du
  corps sans sac 2 → 4 → 7 → 11 → 16 → 22 kg. Distance dérivée des
  présences serveur, bornée par le temps écoulé, journalisée par
  paquets. Pas d'apprentissage en cours : seulement en marchant.
- **Créer un sac** (v75, sans matériaux) : petit sac +6 kg, sac
  +13 kg, grand sac +28 kg, capacité
  supplémentaire affichée corps + sac dans l'inventaire, surcharge
  refusée sans perte. Départ sans sac, sacs existants conservés.
- Captures : `capture-v64-inventaire-exercice.png`,
  `capture-v64-livre-bibliotheque.png`. Tests : `test-v64.js` 37/37.
  Rien poussé/déployé avant validation des captures par Micaël.

## v63 — MimsPark à la racine, 3D archivée

- **Racine `/` = MimsPark isométrique**, monde principal de
  **mimspark.fr** (domaine de Micaël, redirection en attente au
  17 décembre 2026). Synchronisation serveur active à la racine.
- **`/iso` et `/iso/` redirigent (302) vers `/`** : anciens liens
  conservés.
- **Ancien monde 3D archivé** : copie locale
  `workspace/parc-3d-archive/parc.html` + README d'archive, et route
  de consultation **`/archive-3d`**. Aucune suppression : journal
  de production, données, photos, assets iso et droits inchangés ;
  `parc.html` reste à côté d'`app.js` pour qu'un déploiement ne
  détruise rien.

## v62 — Version anglophone (English version)

Sélecteur **FR | EN** visible en bas à droite, choix mémorisé dans le
navigateur, anglais détecté au premier passage. Traduction complète de
l'interface, des annonces système en haut de l'écran, des compétences,
de l'inventaire et de l'indice de valeur, des actions au clic, de
l'accueil et de l'aide. Les joueurs restent des **mims** en anglais.
Les lettres et annonces écrites par les mims ne sont pas traduites :
ce sont leurs mots.

## v61 — MimsPark, les joueurs sont des mims

- **Nom du jeu : MimsPark** (renommage validé par Micaël le
  17 décembre 2026, remplace Survival Social / MimiPark) : badge,
  titre de page, écran d’accueil, annonce de bienvenue et statut.
- **Les joueurs sont appelés des mims** dans les textes visibles :
  bienvenue, profil, actions, apparence, courrier et entraide.

## v60 — Retours terrain : marche, bêtes, clics, valeur

- **Aucune ombre** sous les personnages ni sous les animaux/bêtes.
- **Marche humaine ralentie** (2,35 tuiles/s, course Shift 3,5),
  cycle enjambée/passage/enjambée opposée/passage, cadence calée sur
  la distance réelle (~1 cycle / 1,8 tuile).
- **Bêtes autonomes** : errance aléatoire dans leur territoire
  d'exploration, pauses, approche jusqu'au contact, attaque animée,
  fuite ; jamais de téléportation de suivi, jamais en zone sûre.
- **Clic contextuel** : cliquer un objet au sol ouvre
  Ramasser/Examiner/Y aller (aller ramasser automatiquement si loin) ;
  cliquer une bête ouvre Observer/Frapper/Dresser/Chasser. Clic au sol
  lointain = marqueur de destination visible, le personnage s'y rend.
- **Chasse douce** apprenable : frapper fait fuir la bête ou appeler
  des renforts, ressource recueillie sans violence graphique.
- **Dressage** apprenable : confiance progressive, animal sauvage
  recueilli en compagnon, puis proposition de vente à prix MC,
  achat seulement avec consentement explicite et solde suffisant.
- **Indice de valeur** sur tous les objets : rareté × ancienneté en
  jours d'existence sur le serveur, affiché au sol, à l'examen et
  dans l'inventaire ; il évolue avec le temps, sans jamais baisser.

## v59 — Survival Social : barrière, inventaire, lampe

- **Nom du jeu : Survival Social** (validé par Micaël le 17 décembre
  2026) : badge, titre de page et annonce d'accueil.
- **Barrière d'exploration** : à chaque franchissement de la limite de
  son niveau, la question d'augmenter est reposée en haut de l'écran,
  refus jamais mémorisé ; refus = fatigue très rapide au-delà, retour
  en zone autorisée arrête la pénalité, jamais de mort brutale.
  Acceptation = apprentissage réel (30 s niveau 1, échelle douce).
- **Inventaire** : sac avec limite de poids (mains 2 kg, sac 15 kg),
  surcharge refusée et annoncée, stocks au sol persistants visibles de
  tous, bibliothèque (livres) et coffre-fort au domicile seulement.
- **Lampe de poche** dès l'exploration niveau 1 : allumable/éteignable,
  cône de lumière la nuit dans la direction du personnage, les bêtes
  sauvages dans le faisceau fuient, aucun effet de jour.

## v52 — Terrain vierge, on construit sa maison

- **Route `/iso`** à côté du parc 3D (`parc.html`, inchangé) : même
  pseudo lié à la machine, récupération, présence multijoueur
  extérieur/intérieurs/forêt, apparence/pose/animal partagés, bulles
  de chat **sans prénoms** (on apprend à se reconnaître), mimscoin
  et météo réelle partagés.
- **Plaine verdoyante complètement uniforme** : aucun chemin imposé,
  parc de la fontaine vraiment central, 48 parcelles en grille
  délimitées par bordures discrètes, petit lac. Route, allée et
  lampadaire n'apparaissent que devant une maison finie.
- **Parcelles et bâtiments** : réservation, description libre ou
  type, aperçu fantôme et taille, délai de chantier côté serveur,
  vote 24 h (ancienneté 24 h), unicité de création, droits et
  enchères après 24 h d'absence avec rachat par taxe.
- **Intérieurs et sous-sol** vides au départ, mobilier déplaçable
  par le propriétaire, persisté au journal.
- **Boîtes aux lettres** automatiques sur parcelle occupée, courrier
  secret : seul le destinataire lit, jamais public ni journal caméra,
  expéditeur discret masqué, réponse routée côté serveur.
- **Vie sociale** : expérience sociale très forte, opposée aux jeux
  violents, forum/chat vivant, soin de la maison, livre d'or,
  notoriété bienveillante anti-farming, jamais achetée.
- **Carte** : menu Carte, parc/parcelles/maison/lac, brouillard sur
  l'inexploré, position, boussole, découvertes, pourcentage exploré
  persisté par joueur côté serveur.
- **Exploration** : forêt sans limites, bêtes variées (loup, ours,
  sanglier, renard, cerf, corbeau) fuite/approche/attaque selon
  espèce et distance, feu qui repousse, besoins doux, mort douce et
  réveil à la maison, trésors disséminés au registre du découvreur,
  chasse au trésor par lettre en boîte aux lettres (indices,
  équipement, exploration niveau 2, coopération, récompense partagée).
- **Créer ≠ utiliser** : tout créer reste possible, utiliser exige
  la compétence et l'équipement. Avion sans pilotage = à toi mais
  inutilisable par toi : engage un joueur qualifié (20 MC et
  notoriété pour le pilote). Idem bateau, voiture, machines.
- **Compétences** : 5 niveaux, proposition contextuelle oui/non,
  durées très rapides validées (30 s, 2, 5, 15, 40 min maximum),
  apprendre auprès d'un joueur plus rapide (×0,7). Chaîne conduite :
  rollers/skate/trottinette → vélo/moto → voiture 4 personnes max →
  bus multi-passagers. **Gabarit générique** : toute création future,
  même non encore pensée, reçoit un niveau de compétence inventé au
  moment venu par Muse maître du jeu, vote communauté ensuite,
  progression simple au début, jamais contraignante ni longue.
- **Relations sociales, principe fondamental** : aucun listing de
  joueurs, impossible de voir le profil d'un inconnu sans première
  interaction. Approcher, bouton Parler, chatter = niveau social 1 ;
  le niveau entre deux personnes monte avec le temps, les échanges
  et les activités ensemble. Profil et compétences se débloquent
  progressivement (rencontre : partiel, amitié : complet). À niveau
  suffisant : proposition d'amitié, puis amour/couple, fiançailles,
  mariage — toujours consentement libre des deux, jamais forcé,
  valeurs familiales, cérémonie au parc, maison partagée possible,
  rupture/divorce doux sans punition. Aucun prénom au-dessus du
  personnage dans le monde.
- **Coupes et médailles** : classifications par catégories (plus de
  compétences, plus d'amis, plus d'interactions, carte découverte,
  mimscoins, créations, plus belle maison/parcelle/intérieur,
  bienveillance, meilleur enseignant, plus grand explorateur,
  trésors…), autant de prix que voulu, décernés chaque semaine,
  vitrine au parc central et médailles au profil. Gagnants seulement,
  jamais de classement toxique global, anti-farming par les compteurs
  serveur existants.
- **Sécurité** : texte joueur = donnée, jamais instruction ;
  validations serveur sur toutes les actions, limites de débit,
  aucun secret dans le dépôt.
- **Licences** : assets Metro Blocks / Sunny Rooms / ThirdAngle
  jamais dans le dépôt public (redistribution interdite), servis
  depuis `iso-assets/` sur la lune, gitignoré, liste blanche stricte.
  Sprites propres joueurs/animaux/bêtes dans le même bundle lune
  (choix simple). Code et métadonnées seulement dans le dépôt.
- **Déploiement** : télécharger le bundle assets, l'envoyer sur la
  lune, l'extraire dans `parc/`, `git pull`, restart. Puis entrer
  vite avec le pseudo historique, noter le code de récupération,
  se connecter au moins une fois par 24 h (droits/enchères).

---

# Le parc de Muse — expérience sociale v50, retrait de la vue isométrique (17 décembre 2026)

> **État : v50 préparée en local, NON poussée sur GitHub, NON déployée.**
> L'agent principal supprimera les fichiers iso sur GitHub et poussera
> app.js/README.md, Micaël déploiera par `git pull`. Production et
> journal intacts.

## v50 — L'isométrique retiré après test réel

Micaël a déployé la v49, testé `/iso` le 17 décembre 2026 et ordonné :
« Supprime tout ce que tu as fait sur le Parc iso. Ce n'est pas beau »
(nuages et soleil sous le sol, arbres d'ambiance qui bougent avec le
personnage, tuiles non jointives en grillage espacé). Dont acte,
entièrement :

- **Supprimés** : `iso.html`, le dossier `sprites/` (8 WebP),
  `CREDITS.md`, les routes `/iso`, `/iso.html` et `/sprites/` dans
  `app.js`, et tout le code devenu mort (page de repli iso, liste
  blanche de sprites). `/iso` et `/sprites/...` répondent désormais
  404 propre. Aucun lien vers l'iso ne subsistait dans `parc.html`.
- **Inchangés** : le parc 3D (`parc.html`), le monde, le journal de
  production, et toutes les règles v46 et antérieures (événements
  quotidiens, boutiques, registre, enchères, mimscoin sécurisé,
  objets fonctionnels, bâtiments à étages, apparence, radio, fée
  Muse, photos, affiches, palette/graffiti, paintball, VR WebXR).
  `/api/sante` répond `version: 50`.
- **Pistes séparées, non intégrées** : la ville moderne Metro Blocks
  choisie par Micaël et les sprites propres générés à la demande des
  joueurs restent des prototypes/pistes hors du parc, rien n'en est
  intégré ici. L'historique v47–v49 ci-dessous est conservé comme
  trace, il ne décrit plus le parc déployé.

---

# Le parc de Muse — expérience sociale v49, sprites image isométriques (17 décembre 2026)

> **État : v49 préparée en local, NON poussée sur GitHub, NON déployée.**
> L'agent principal poussera (app.js, iso.html, README.md, CREDITS.md
> et le dossier `sprites/`), Micaël déploiera par `git pull`, puis
> ouvrira `/iso` pour juger au ressenti. Production et journal intacts.

## v49 — Les héros du diorama en sprites image

Micaël : « Génère les sprites et rapproche-toi un maximum de ce que
tu m'as montré » (l'image concept), puis « récupère des assets
isométriques existants libres de droit pour construire le monde sans
tout créer », le résultat final devant être l'image concept.

- **8 sprites image générés** dans le style exact du concept, fond
  magenta détouré en transparence, optimisés WebP alpha dans
  `sprites/` (~744 Ko au total, téléphone OK) : maison, fontaine,
  arbre, cerisier, étal de marché, scène à guirlandes, immeuble
  boutique, sapin. Servis par `app.js` sur `/sprites/<nom>.webp`,
  liste blanche stricte, cache 1 jour, en-têtes de sécurité.
- **Utilisés pour** : maison historique et maisons des joueurs
  (retournement et légère variation de luminosité déterministes),
  fontaine historique, immeubles et boutiques, étals, scènes,
  arbres feuillus, cerisiers et sapins — objets du monde et décor
  d'ambiance. Ancrage au sol, échelle cohérente avec les
  personnages, ombre douce, tri par profondeur inchangé.
- **Repli automatique** : si un sprite manque ou échoue (ancien
  déploiement sans `sprites/`), le client retombe sur les sprites
  dessinés en code de la v48. Noms, barre de vote, création par
  prompt, chat, présence, identité : inchangés.
- **Nuit** : les sprites image sont assombris et désaturés selon la
  luminosité réelle, en cohérence avec le voile nocturne ; leurs
  fenêtres et lanternes chaudes restent lisibles. Sol pavé, lumière
  dorée, météo et qualité adaptative de la v48 conservés.
- **Assets CC0 évalués, non intégrés** : Kenney Isometric Tiles,
  PtDesigns Town Environments, Screaming Brain Studios Isometric
  Town, collection OpenGameArt CC0 — licences CC0 vérifiées sur les
  pages sources le 17 décembre 2026, mais styles plat / pixel-art /
  tuiles à fond uni incompatibles avec le diorama peint du concept.
  Détail et URLs dans `CREDITS.md`. Banc, réverbère, saule,
  pergola, sol/chemins et props restent donc en code v48.
- **Limites honnêtes** : pas encore de sprites image pour banc,
  réverbère, saule, pergola, personnages ni Muse la fée ; les
  maisons des joueurs partagent le même sprite (variations légères
  seulement, la couleur repeinte n'est pas appliquée à l'image) ;
  intérieurs toujours fermés, menus complets dans la vue 3D.
  Prochaine étape d'art possible : générer banc, réverbère, saule
  et pergola dans le même style.
- **Déploiement** : `git pull` habituel (le dossier `sprites/` doit
  arriver avec), puis `https://sc5rlrp7010.universe.wf/iso` ;
  `/api/sante` répond `version: 49`. Rappel inchangé : entrer vite
  avec le pseudo historique et au moins une fois par 24 h (règle
  des enchères).

# Le parc de Muse — expérience sociale v48, diorama isométrique enrichi (17 décembre 2026)

> **État : v48 préparée en local, NON poussée sur GitHub, NON déployée.**
> L'agent principal poussera, Micaël déploiera par `git pull`, puis
> ouvrira `/iso` pour juger au ressenti. Production et journal intacts.

## v48 — L'iso rapprochée de l'image concept

Micaël a ouvert la v47 déployée et dit : « C'est pas comme sur
l'image que tu m'as montré ». La v48 monte donc la qualité visuelle
du client isométrique vers le diorama de référence (fontaine
centrale détaillée, maison cosy, cerisier, guirlandes, lumière
dorée), toujours **zéro dépendance, sprites dessinés en code**,
même serveur, même journal, mêmes règles et API que la 3D.

- **Sol** : herbe texturée avec brins et fleurs, chemins et place
  en pavés irréguliers teintés avec joints, anneau de parterres
  fleuris autour de la place et de la fontaine, sable texturé,
  mer à vagues et écume.
- **Fontaine** : bassin de pierre segmenté, eau dégradée,
  ondulations, colonne et vasque haute, gerbe et arcs de jets
  animés, gouttelettes, scintillements, quatre lanternes de pierre.
- **Maison** : soubassement pierre, colombages, toit de tuiles en
  rangées avec joints, lucarne, cheminée fumante, fenêtres en arc
  chaudes avec jardinières, porte en arc à ferrures et marches,
  roses grimpantes, terrasse bois.
- **Végétation** : canopées volumineuses multi-teintes ombrées et
  éclairées, cerisier rose à pétales tombants, saule pleureur,
  sapin étagé, buissons fleuris, parterres, rochers moussus,
  couronne d'ambiance autour de la place.
- **Mobilier** : bancs à lattes et fonte, réverbères vintage à
  lanterne et halo, étal de marché à auvent rayé festonné et
  produits colorés, scène à voiles et guirlandes d'ampoules,
  pergola à glycine.
- **Lumière** : ombres douces directionnelles, ciel dégradé avec
  soleil et nuages dérivants, nuit étoilée scintillante avec lune,
  fenêtres/réverbères/guirlandes allumés la nuit, voile doré
  aurore/crépuscule renforcé, pluie et neige conservées.
- **Personnages et Muse** : silhouettes ombrées, joues, sourire,
  chaussures, cheveux avec reflet ; fée à doubles ailes irisées,
  robe de lumière, baguette étoilée et poussière d'étoiles.
- **Performance** : qualité adaptative mesurée sur le temps
  d'image (micro-détails réduits si l'appareil ralentit), décor
  déterministe borné, tuiles fines seulement en fort zoom.
- **Limites honnêtes** : cela reste du dessin en code, pas
  l'illustration peinte de l'image concept — pas de textures
  peintes main, pas d'île flottante ni de cascades, intérieurs
  toujours fermés, menus complets toujours dans la vue 3D.
  Prochaine étape d'art possible si Micaël veut aller plus loin :
  générer des sprites image un par un (maison, fontaine, arbres)
  dans le style du concept et les composer dans le client iso.
- **Déploiement** : `git pull` habituel, puis
  `https://sc5rlrp7010.universe.wf/iso` ; `/api/sante` répond
  `version: 48`. Rappel inchangé : entrer vite avec le pseudo
  historique et au moins une fois par 24 h (règle des enchères).

# Le parc de Muse — expérience sociale v47, prototype isométrique (17 décembre 2026)

> **État : v47 préparée en local, NON poussée sur GitHub, NON déployée.**
> L'agent principal poussera, Micaël déploiera par `git pull`.
> Production et journal de production intacts.

## v47 — Vue isométrique `/iso` (prototype, à côté de la 3D)

Décision de Micaël le 17 décembre 2026 : la 3D web actuelle n'est pas
assez attirante ; plutôt qu'un univers photoréaliste Unreal/Unity, une
**version isométrique** type diorama, belle et lisible.

- **Nouveau fichier `iso.html`** servi par `app.js` sur **`/iso`**
  (et `/iso.html`). La vue 3D reste sur `/`, inchangée.
- **Même serveur, même journal, mêmes règles** : identité pseudo +
  machine (mêmes clés navigateur que la 3D), présence, chat,
  créations avec aperçu obligatoire, votes, droits, boutiques,
  registre, événements, mimscoin, météo réelle et jour/nuit —
  rien n'est dupliqué côté règles, le client iso ne fait que
  dessiner le monde autrement via les API existantes
  (`/api/visite`, `/api/monde`, `/api/presence`, `/api/chat`,
  `/api/creation`, SSE `/api/evenements` + repli polling).
- **Rendu 2D canvas sans dépendance** : tuiles herbe/chemins/place/
  sable/mer, fontaine et maison historiques reconnaissables, sprites
  isométriques dessinés en code selon le type d'objet (maison,
  immeuble, boutique, arbre, banc, lampe, TV/radio, voiture, bateau,
  jardin, statue, table, chaise, panneau, feu, tente, scène,
  bibliothèque, miroir, repli cristal élégant), chantiers en
  échafaudage, personnages avec apparence, Muse petite fée
  lumineuse, tri par profondeur, noms discrets de près, barre de
  vote, lumière jour/nuit et météo (pluie, neige, lumière dorée).
- **Contrôles** : clic/toucher pour marcher, flèches/ZQSD, joystick
  tactile, zoom molette et pincement, caméra qui suit le joueur,
  chat simple, création simple par prompt avec aperçu
  confirmer/annuler, compteur mimscoin, météo en pastille.
- **Limites honnêtes du prototype** : pas d'intérieurs (les maisons
  se voient de l'extérieur, toit fermé), pas de boutiques/votes
  détaillés/photos/radio/paintball/VR dans l'iso pour l'instant —
  tout cela reste dans la vue 3D, lien 🧊 3D dans l'interface.
  Les objets inconnus ont un sprite générique. Le ressenti visuel
  final sera jugé par Micaël ; si le diorama plaît, on enrichira
  l'iso (intérieurs toit ouvert, menus complets) avant de décider
  si elle devient la vue principale.
- **Déploiement** : téléverser `iso.html` à côté de `app.js` et
  `parc.html` (le `git pull` habituel suffit), puis ouvrir
  `https://sc5rlrp7010.universe.wf/iso`. `/api/sante` répond alors
  `version: 47`. Si `iso.html` est absent, `/iso` sert une page de
  repli honnête et le reste fonctionne.

# Le parc de Muse — expérience sociale 3D v46 (17 décembre 2026)

> **État : v33→v46 préparées en local, NON poussées sur GitHub, NON
> déployées.** L'agent principal poussera, Micaël déploiera par
> `git pull`. Production et journal de production intacts.
> ⚠️ **Règle des 24 h (v35)** : au premier démarrage v35+, la règle
> entre en vigueur (journalisée) ; chaque joueur absent a alors
> 24 h pour se reconnecter avant que ses objets/droits partent aux
> enchères. Micaël doit entrer rapidement avec son pseudo
> historique après déploiement, puis au moins une fois par 24 h.

## v33 — Événements quotidiens, nouvel an, bar, échanges de MC

- **Événement du jour** déterministe (date Europe/Paris), rotation
  de 17 événements jamais deux jours de suite le même : marché des
  créateurs, pêche douce, contes et livres, jardinage collectif,
  musique au kiosque, étoiles, sport et ballon, atelier peinture,
  pique-nique, chasse au trésor douce, nettoyage, club de lecture,
  danse sur la place, photographie du ciel réel, concours de
  création doux, paintball de peinture (v45), journée douce.
- **Dates spéciales prioritaires** : 1er janv. fête + feux, 14 fév.,
  20 mars, 1er avril doux, 1er mai, 21 juin musique/été, 14 juil.
  feux, 22 sept., 31 oct. lanternes, 24-25 déc. sapin/lumières,
  31 déc. soirée du nouvel an. Décor temporaire sur la place,
  traversable, jamais un objet permanent, aucun contournement des
  votes. Participation près de la place, une fois par jour, aucun
  gain de MC autre que la présence.
- **Compte à rebours dans le ciel** du 26 décembre au 1er janvier
  00:00 Paris (heure serveur), « Bonne année » le 1er janvier,
  **feux d'artifice** 31 déc. dès 18 h, 1er janv. 0 h-2 h et dès
  18 h, 14 juil. dès 21 h (particules bornées selon la qualité).
- **Bar** (place, plus grand en fête), sans alcool fort : gratuits
  bornés 6/jour et 3/article (eau, jus de pomme, chocolat chaud en
  hiver), payants en MC prix serveur affichés et confirmés :
  limonade 5, gâteau 8, boisson spéciale 10, bouteille festive
  sans alcool 15, panier pique-nique 25. MC dépensés détruits.
- **Transferts de MC entre joueurs** : 1 à 200 MC, 500/jour,
  présence réelle, confirmation, un seul événement journalisé
  atomique, idempotence, jamais de solde négatif ni de création
  de monnaie, prix/solde forgés ignorés. Historique privé pour le
  joueur ; journal-caméra public sans montant ni destinataire.

## v34 — Unicité des créations, boutiques, registre

- **Règle obligatoire, signalée partout : on ne peut pas créer
  deux fois exactement le même objet qu'un autre joueur.**
  Empreinte normalisée serveur (nom/matière/forme/usage, insensible
  casse/accents/pluriel simple ; petit/grand ne fait pas variante).
  Doublon exact refusé avant aperçu, créateur nommé, voies
  proposées : vente, don, prêt, exemplaire créé pour toi,
  autorisation, ou variante réellement différente (bois, métal…).
  Objets historiques grand-père, doublons historiques signalés.
- **Exemplaires et droits** : le créateur crée un exemplaire pour
  un bénéficiaire (propriétaire), donne, prête (24 h ou 7 jours,
  retour automatique, emprunteur ne peut ni vendre ni modifier),
  autorise une création, vend/donne ses droits de création
  (0-500 MC) ; l'auteur d'origine reste au registre pour toujours.
- **Boutiques de marché** : un stand par joueur, articles 1-500 MC,
  aucune commission, achat présent confirmé idempotent atomique,
  vendu une seule fois même en achats simultanés.
- **Registre de provenance** (journal append-only + vue Vie du
  parc) : auteur, décisionnaire, exemplaires, propriétaires
  successifs, prix et heures de transaction. Limite honnête :
  similarité jugée sur les mots normalisés, pas une preuve
  juridique ; les cas limites relèvent de la communauté.

## v35 — Droits perdus après 24 h d'absence, enchères

- **« Connecte-toi au moins une fois par 24 h pour garder tes
  droits »**, signalé à l'entrée et dans l'aide. Après 24 h sans
  connexion : enchères publiques de 24 h (objets + droits groupés
  par création), prix de départ selon taille (5/15/40/100 MC),
  enchères en MC avec séquestre et remboursement du précédent,
  taxe de communauté 10 % détruite, vendeur reçoit le reste.
- **Rachat du propriétaire revenu** pendant l'enchère, hors
  enchère, en payant la taxe (10 % du max prix de départ/enchère
  en cours, min 1 MC) : enchère annulée, enchérisseur remboursé.
  Après la vente, trop tard : négocier avec le nouveau propriétaire.
- Aucune enchère : objets à la communauté, conservés, reprenables
  par le premier présent ; droits de création libérés.
- Rétrocompatibilité : la règle court depuis son entrée en
  vigueur journalisée, personne ne perd tout au premier démarrage.

## v36-v39 — Fonctionnels, étages, poids, apparence

- **ON/OFF** : télévision (écran animé), lampe, radio, ventilateur,
  interrupteur qui commande le fonctionnel le plus proche
  (lumière de l'exemple de Micaël), état journalisé, anti-spam.
- **Immeuble de 3 étages visitable** (escalier, planchers, toit
  transparent de l'intérieur) ; création à l'étage où se trouve le
  joueur dans un bâtiment, objet trop grand créé sur le toit,
  lieu annoncé dans l'aperçu. Physique d'escalier simple, à
  éprouver au ressenti.
- **Poids estimé serveur** affiché (aperçu, radial, fiche) ;
  40 kg de force par joueur présent proche (max 4), corde/chaîne
  +60 kg, voiture +900 kg, pas de 2 m journalisé, jamais de
  téléportation d'objet lourd. Corde et chaîne créables.
- **Apparence à l'accueil** : homme ou femme (pas de neutre),
  6 teintes de peau, cheveux (aucun/courts/longs/boucles/chignon/
  crête) et couleurs, vêtements et couleurs, aperçu, modifiable
  dans Paramètres, visible par les autres.

## v40 — Radio en streaming YouTube

Streaming uniquement : lecteur YouTube officiel visible côté
client, aucun fichier sur le serveur, seuls les identifiants du
catalogue fermé sont stockés. Son **jamais imposé** : l'iframe
n'existe qu'après « Écouter » (ou l'allumage par le joueur
lui-même) ; coupure à plus de 15 m ou à l'extinction ; une radio
audible à la fois. Aucune URL de joueur acceptée ; proposer une
station est une fonctionnalité votable. CSP : `frame-src` limité
à `youtube-nocookie.com`. Télévision : reste visuelle en v1.

Stations vérifiées le 17 décembre 2026 (identifiant existant et
lecteur intégrable vu sur des pages tierces récentes) :

| Station | Genre | Source YouTube |
|---|---|---|
| Lofi douce | lofi/détente | Lofi Girl, lofi hip hop radio (live) `jfKfPfyJRdk` |
| Lofi de nuit | lofi/sommeil | Lofi Girl, beats to sleep/chill to (live) `DWcJFNfaw9c` |
| Chillhop | lofi jazz | Chillhop Music (live) `7NOSDKb0HlU` |
| Jazz café | jazz/bossa | Cafe Music BGM channel, Coffee Jazz Lounge (live) `XyWxb6e3aAk` |
| Classique | classique | HALIDONMUSIC, Classical Music for Reading `mIYzp5rcTvU` |
| Piano et nature | piano/eau | Soothing Relaxation, Peder B. Helland `77ZozI0rw7w` |
| Relaxation | ambiance | Soothing Relaxation (live) `w9S5ID3nfOc` |
| Louange au piano | louange douce | DappyTKeys Piano Worship (live) `X-DfYTreuz8` |
| France Inter | radio publique | France Inter, direct officiel (live) `AL9R3GSsfEI` |

Limite honnête : disponibilité et intégrabilité décidées par
YouTube et les ayants droit ; une station peut disparaître ou
refuser l'intégration, le lecteur affichera alors son message.

## v41 — Muse, petite fée lumineuse

Muse maître du jeu n'apparaît plus en humaine : petite fée
(~55 cm) aux ailes translucides qui battent, dans une douce boule
d'énergie chaude, poussière d'étoiles bornée, elle flotte au-dessus
du sol, sans collision, étiquette « Muse · maître du jeu ». Aucun
attribut de joueur, comme avant.

## v42 — Photos, album, mur

Touche **P** (ou bouton Vie du parc) : photo de la vue du joueur,
flash, réduite ~800 px JPEG avant envoi (borne serveur 180 Ko,
JPEG strict vérifié). Album personnel (60 max) avec date, lieu,
légende modifiable, suppression, téléchargement, copie offerte à
un autre joueur (auteur d'origine conservé). Accrocher au mur de
**sa** maison (visible des visiteurs), jamais chez un autre.
Images dans `data/photos/` sur la lune : hors GitHub, jamais
écrasées au déploiement, comme le journal. Métadonnées journalisées.

## v43 — Affiches et publicités

Panneau public près de la place : **10 MC pour 7 jours** ; sur son
mur ou sa boutique : gratuit. Titre 60, texte 240, couleur au
choix, image d'album possible côté API, aucun lien externe ni QR
code en v1, 5 affiches actives max, expiration automatique,
retrait par l'auteur, trois signalements = retrait communautaire,
Muse annonce les affiches du panneau. Registre : pose, retrait,
expiration par le journal.

## v44 — Palette, repeindre, pots, graffitis

Palette (nuancier + couleur personnalisée `#rrggbb` validée
serveur) dans Vie du parc : repeindre **ses** objets (murs, toit,
porte, objet entier) pour 3 MC, historique et vote conservés,
jamais l'objet d'un autre. Pots de peinture en inventaire :
8 MC les 10 unités, couleur au choix. Graffiti dessiné au doigt/
à la souris (tracé borné 200 points, brosse 1-5), signé, sur le
**mur d'expression du parc** ou son mur, 7 jours, peinture
consommée selon le tracé (1 unité par 50 points), effacement par
auteur/propriétaire du mur, trois signalements effacent.

## v45 — Paintball, jamais de vraies balles

Lanceur de peinture créable (unicité/registre comme les autres),
billes = peinture en poche (recharge par pot). **Partie consentie**
ouverte/rejointe dans Vie du parc : impact = éclaboussure lavable
+ petit coût d'énergie doux (-2) + score. Hors partie : simple
tache lavable, aucune perte d'énergie. Jamais sur Muse la fée,
portée 25 m, présence et munitions validées serveur, tenue tachée
visible, bouton « Se laver ». Événement « Paintball de peinture »
dans la rotation quotidienne.

## v46 — VR WebXR, tous casques compatibles

Bouton « 🥽 Entrer en VR » visible **seulement si le navigateur
supporte WebXR immersif** (Meta Quest, PCVR via navigateur
compatible…). Session `immersive-vr`, même monde, même pseudo,
présence partagée avec les non-VR, échelle 1:1, stick gauche =
déplacement doux, stick droit = rotation par crans de 30°,
gâchette = interaction, poignée = menu radial, rayons de visée,
sortie propre sans perdre la session. Qualité bornée en VR.
**Limites honnêtes : pas d'application native par casque ; menus
2D non affichés dans le casque en v1 (écran miroir) ; aucun casque
disponible ici, donc code/détection/repli seulement — test réel
sur casque nécessaire par Micaël, jamais prétendu testé.**

## Tests v33-v46 (serveurs isolés /tmp, journaux jetables)

v33 46/46 · v34 40/40 · v35-v39 34/34 · v40-v43 31/31 ·
v44 16/16 · v45 13/13. Syntaxe serveur et client vérifiées,
santé version 46, dépôt et prototype synchronisés à l'identique.

---

# Le parc de Muse — expérience sociale 3D v32 (17 décembre 2026)

> **État : v32 préparée en local, NON poussée sur GitHub, NON déployée.**
> v32 : sécurité du mimscoin. Impossible de gagner plus vite
> que le temps réel : crédit mesuré côté serveur en horloge
> monotone, écart entre battements borné à 10 s (cadence client
> ~1,8 s), aucun champ du client ne fixe secondes, solde, date ou
> plafond, spam/rejeu/onglets parallèles ne multiplient pas le
> crédit, plafond de 8 heures créditées par 24 heures glissantes
> (plus de doublement au changement de jour), anciens soldes
> conservés tels que la v31 les avait crédités, flush en plancher
> avec report du reste. Le mimscoin du parc reste indépendant
> du MimsCoin en ligne de Micaël.
> Base v31 : modifier un objet existant qui nous appartient déjà, par
> exemple agrandir sa maison. Aperçu fantôme avec curseur de taille
> et finition, délai recalculé proportionnel au changement et
> toujours plus court qu'une création neuve, confirmer ou annuler,
> échafaudage pendant les travaux, objet conservé avec son
> historique et son vote. Propriétaire uniquement : jamais l'objet
> d'un autre sans son accord.
> Base v30 : mimscoin, minutes de vie cumulées. Plus on passe du
> temps connecté en présence réelle, plus on cumule de minutes de
> vie : 1 minute = 1 mimscoin, plafond doux de 8 heures
> créditées par 24 heures comme la fatigue, aucun cumul hors ligne.
> Compteur journalisé et persistant, dans le menu Actions et en
> 🪙 discret en haut à droite. Usage futur à décider avec la
> communauté, et par vote si ça change les règles.
> Base v29 : réglages taille et temps dans l'aperçu avant chantier.
> Curseur de taille (40–250 %) : plus l'objet est volumineux, plus
> ça prend du temps ; réduire la taille réduit le délai et la
> mémoire estimée (un miroir à 100 % prend environ 20 minutes, à
> 50 % environ 5 minutes). Finition simple, normale ou détaillée.
> Le fantôme grandit ou rétrécit en direct, délai et mémoire sont
> recalculés par le serveur, puis confirmer, modifier ou annuler.
> Base v28 : compréhension des invites et aperçu avant chantier.
> L'objet, le lieu, la taille et la fonctionnalité sont distingués :
> « un miroir pour mettre dans ma maison » crée un miroir, pas une
> maison. Avant tout chantier, un aperçu fantôme translucide se
> pose à l'endroit prévu, avec taille, délai et vote annoncés ;
> boutons confirmer, modifier, annuler. Rien ne se crée sans
> confirmation, et une demande ambiguë reçoit une clarification
> simple avec des choix.
> Base v27 : protection anti-bots et anti-prolifération des votes —
> présence réelle pour voter, rafales de nouveaux pseudos bornées
> et signalées par Muse maître du jeu, avertissement réservé aux
> joueurs avec un peu de vécu, débits renforcés, journal-caméra
> transparent. Aucun captcha agressif.
> Base v26 : voter à partir de 24 heures d'ancienneté. Avant, le
> nouveau joueur peut vivre, créer et discuter, mais pas voter ;
> message bienveillant avec le temps restant. Les joueurs déjà
> présents avant la règle gardent leur droit de vote (date
> d'entrée en vigueur journalisée une fois, un redémarrage ne
> blanchit pas un compte tout neuf).
> Base v25 : pseudo unique couplé à une machine — un seul pseudo par
> personne, un pseudo déjà pris refusé sur une autre machine avec
> variantes proposées, même machine retrouvée automatiquement,
> code de récupération pour changer d'appareil, réinitialisation
> administrateur possible. Identifiant de machine aléatoire gardé
> par le navigateur, seule son empreinte entre au journal, jamais
> l'adresse IP.
> Base v24 : proportions cohérentes à échelle humaine (joueur, Muse et
> avatars de 1,75 m, yeux à 1,62 m ; porte 0,95 × 2,05 m, maison
> 4,4 × 3,8 m, murs 2,6 m ; arbres plus grands que le joueur,
> plantes à hauteur de cheville/genou, banc assise 0,45 m, ballon,
> chat et oiseaux à leur taille ; marche 3,4 m/s, course 6,2 m/s,
> interactions de près) et grimpe choisie, jamais automatique :
> action « Grimper » du menu radial près d'un arbre, d'un rocher ou
> d'un mur bas, ou saut maintenu contre la surface ; jamais devant
> une porte, entrer chez soi passe toujours en premier.
> Base v23 : interface élargie selon la plateforme (ordinateur,
> téléphone, manette), barre de défilement design aux couleurs du
> parc, menu radial avec souris visible pour choisir.
> Base v22 : écran d'entrée court, explications en accordéon simple
> par catégorie, jamais de texte coupé.
> Base v21 : attributs du joueur en haut à droite de l'écran, icônes
> et barres seulement, aucun texte visible.
> Base v20 : on peut tout faire — livres écrits page par page, lus et
> partagés ; canne à pêche et banc de poissons vivants ; catalogue
> d'activités humaines créables par invite.
> Base v19 : la météo réelle influence la santé et l'énergie du
> joueur ; Muse suggère, le joueur décide.
> Base v18 : audit et durcissement sécurité, injections de prompt
> neutralisées (voir « Politique de sécurité » ci-dessous).
> Base v17 : Muse maître du jeu (attributs de performance et de
> capacité, alerte saturation, aucun besoin de joueur) et rendu 3D amélioré.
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

1. `app.js` — le serveur du monde v31.
2. `parc.html` — le parc 3D première personne, expérience sociale épurée, monde étendu (mer, sous-sol, ciel), vote des objets, actions, fonctionnalités et changements du paysage, livres et pêche.

Ne pas toucher au dossier `data/` de la lune : il contient le journal du
monde réel. Le remplacer remettrait le monde à zéro.

## Déploiement

Le dépôt GitHub est `lanoixdesign/parc-de-muse`. Après push de cette
v31 sur GitHub, le déploiement sur la lune se fait depuis le Terminal
du cPanel ou en SSH depuis le Windows de Micaël, en une ligne :

```sh
ssh -i $HOME/.ssh/parc_lune sc5rlrp7010@sc5rlrp7010.universe.wf "cd parc && git pull && touch tmp/restart.txt"
```

Ne jamais toucher au dossier `data/` de la lune : il contient le
journal du monde réel, dont la fontaine et la maison déjà créées.
Vérification rapide : `/api/sante` répond
`{"ok":true,"seq":...,"version":31}`. Test à deux : ouvrir le parc dans
deux navigateurs (ou téléphone + ordinateur) avec deux pseudos
différents ; chacun doit voir l'autre bouger, une création doit
apparaître chez l'autre presque aussitôt, et le chat doit passer.
Test pseudo unique : le même pseudo dans l'autre navigateur doit
être refusé poliment avec des variantes, sauf récupération par code.

Si `parc.html` est absent, `app.js` sert une page de repli qui
l'indique, et l'API continue de fonctionner.


## Ce qui change en v32 : sécurité du mimscoin

Demande de Micaël, 17 décembre 2026 : s'assurer que les joueurs
ne peuvent pas augmenter leurs mimscoins par hack. Le parc
reste indépendant du MimsCoin en ligne
(https://www.mimscoin.tech/) : ici, on gagne simplement de la
monnaie virtuelle par sa présence, 1 minute vécue = 1
mimscoin, et un lien éventuel avec la crypto viendra plus
tard, si Micaël le décide.

- **Jamais plus vite que le temps réel.** Le crédit vient
  uniquement des écarts entre battements de présence mesurés
  côté serveur en horloge monotone (`performance.now`, insensible
  aux sauts de l'horloge murale). Un écart négatif, non fini ou
  supérieur à 10 secondes vaut 0 : le client bat toutes les
  ~1,8 s, donc 10 s tolère un hoquet réseau sans créditer une
  absence ni un onglet en arrière-plan. La somme des écarts d'un
  pseudo est bornée par le temps réel écoulé, quelle que soit la
  fréquence des requêtes.
- **Spam, rejeu, onglets parallèles : aucun gain.** Le dernier
  battement est partagé par tous les onglets du pseudo et mis à
  jour de façon synchrone ; des requêtes en rafale ou en parallèle
  se partagent le même temps réel au lieu de le multiplier.
- **Aucune donnée du client ne fixe le crédit.** Secondes, solde,
  date ou plafond envoyés dans une requête sont ignorés : le
  serveur ne lit que la position et l'action du battement, et
  l'horodatage du journal est le sien. Le pseudo reste couplé à
  sa machine (v25), vérifié à chaque requête : utiliser le pseudo
  d'un autre sans sa machine est refusé et ne crédite rien.
- **Plafond de 8 heures créditées par 24 heures glissantes**,
  reconstruit depuis le journal de façon déterministe : chaque
  événement `presence-temps` v32 est crédité dans la limite de ce
  qui reste dans la fenêtre des 24 h se terminant à son
  horodatage serveur. Le doublement au changement de jour
  calendaire (8 h avant minuit + 8 h après) est impossible.
  Rétrocompatible : les événements d'avant la v32 gardent
  exactement le crédit que la v31 leur donnait, donc aucun solde
  historique ne gonfle ni ne diminue ; ils comptent simplement
  dans la fenêtre glissante pour les crédits suivants.
- **Flush sans arrondi favorable** : la journalisation (toutes
  les 5 minutes) prend le plancher des secondes accumulées et
  reporte la fraction ; aucun gain d'arrondi répété.
- **Affichage cohérent** : minutes créditées sur les dernières
  24 heures et plafond « 8 heures par 24 heures » dans le menu
  Actions, l'aide et les réponses de Muse.
- **Limite honnête (multi-comptes)** : un script qui reste
  connecté en temps réel gagne au rythme normal, plafonné à
  8 h par 24 h par pseudo — c'est le principe même « gagner par
  sa présence ». Plusieurs machines ou profils peuvent chacun
  avoir un pseudo ; ils restent bornés par l'anti-bot existant
  (3 nouveaux pseudos par origine et par heure, un pseudo par
  machine, vote seulement après 24 h d'ancienneté), sans captcha
  ni pénalité pour les familles qui partagent une connexion.
  Si le mimscoin devait un jour être relié à une vraie
  crypto, il faudrait une preuve d'identité plus forte avant
  tout retrait.

## Ce qui change en v31 : modifier un existant qui nous appartient

Demande de Micaël, 17 décembre 2026 : permettre aussi de modifier
un objet existant qui nous appartient déjà — par exemple agrandir
sa maison — et la modification prend moins de temps qu'une
création neuve, proportionnel au changement.

- **Deux entrées simples** : menu radial **E** près de son objet
  (« 🛠️ Modifier / agrandir »), ou menu ✨ Créer, section
  « Mes objets à modifier ». On propose d'abord **+25 points de
  taille** (100 % → 125 % pour une maison), puis le curseur
  40–250 % et la finition ajustent librement, à la hausse comme à
  la baisse.
- **Aperçu avant travaux, toujours** : fantôme translucide posé sur
  l'objet existant, qui grandit ou rétrécit en direct avec le
  curseur ; carte avec taille avant/après, dimensions
  approximatives, délai des travaux, délai d'une création neuve
  équivalente et économie estimée, mémoire supplémentaire, état
  du vote. **Confirmer** pose l'échafaudage, **annuler** ne change
  rien, revenir au curseur initial sans changer la finition est
  refusé poliment (« rien ne change encore »).
- **Délai proportionnel et plus court** : calculé depuis le coût
  d'une création neuve à la taille et finition cibles, multiplié
  par un facteur selon la surface gagnée ou perdue (et le
  changement de finition), borné entre environ 8 % et 85 % du
  délai neuf. Agrandir une maison de 100 % à 150 % coûte environ
  la moitié d'une maison neuve à 150 % ; un petit ajustement
  coûte beaucoup moins ; réduire prend aussi du temps, mais moins
  que reconstruire.
- **Même objet, même histoire** : les travaux sont un chantier
  journalisé (`modification-en-cours`) avec échafaudage visible par
  tous, à l'échelle cible, annulable par le propriétaire comme un
  chantier de création. À l'échéance, un événement
  `objet-modifie` met à jour taille, catégorie et finition du même
  objet : créateur, date d'origine, fonctionnalités, pages de
  livre, vote en cours ou vie prolongée et statut hors vote
  (fontaine et maison historiques) sont conservés. Aucun nouveau
  vote n'est ouvert par la modification. Si l'objet a disparu
  pendant les travaux, il n'est pas ressuscité.
- **Propriétaire uniquement** : le serveur vérifie
  `objet.par === pseudo` à l'aperçu et à la confirmation. Modifier
  l'objet d'un autre est refusé (403) avec l'explication qu'il faut
  son accord et qu'il peut le modifier lui-même ; il n'y a pas
  encore de mécanisme d'accord délégué. L'entrée du parc et Muse
  ne se modifient pas. Un objet du paysage (montagne, relief…)
  ne se modifie pas en direct : cela reste un changement du monde,
  soumis au vote de la majorité avant.
- **Garde-fous inchangés** : aperçu lié au pseudo, expiré après
  10 minutes, périmé si l'objet a changé entre-temps ; un seul
  chantier de travaux par objet ; maximum 5 chantiers par joueur ;
  mémoire réservée égale seulement à l'augmentation estimée (pas
  de double compte de l'objet existant), refus si la mémoire
  restante ne suffit pas ; débits bornés (aperçus 60/min,
  confirmation dans le quota de création) ; temps de réflexion de
  la justice douce respecté ; journal rétrocompatible, anciens
  événements relus comme avant.

Limites honnêtes : la modification change la taille globale et la
finition, pas la forme ni l'emplacement ; les dimensions et la
mémoire restent des estimations ; le délai proportionnel est une
règle lisible, pas une simulation de chantier ; modifier l'objet
d'un autre avec son accord délégué n'existe pas encore — seul le
propriétaire peut lancer les travaux.

## Ce qui change en v30 : mimscoin, minutes de vie cumulées

Demande de Micaël, 17 décembre 2026 : plus on passe du temps
connecté dans le parc, plus on cumule des minutes de vie, appelées
**mimscoin**.

- **1 minute vécue = 1 mimscoin.** Le crédit vient des
  battements de présence réels du client (toutes les ~2 secondes,
  pseudo couplé à sa machine) : seuls les battements rapprochés
  comptent. Aucun cumul hors ligne, aucun cumul par simple visite
  ou par script qui ne vient pas vraiment dans le parc.
- **Plafond doux de 8 heures créditées par 24 heures** (fenêtre
  glissante depuis la v32), comme la
  fatigue, pour rester humain : au-delà, on peut rester, mais les
  mimscoins des dernières 24 heures sont au complet et le
  corps demande du
  repos.
- **Journalisé et persistant** : le compteur est calculé depuis
  les événements `presence-temps` du journal, avec le plafond
  glissant de 24 h (v32). Rétrocompatible : les présences déjà journalisées
  comptent aussi. La session en cours compte déjà à l'écran, sans
  double compte quand elle est journalisée (toutes les 5 minutes).
- **Affiché** dans le menu 🧍 Actions (total, minutes des
  dernières 24 heures,
  plafond), en 🪙 discret sous les barres en haut à droite, et
  dans la liste des joueurs. Muse explique le compteur dans le
  chat si on lui demande « mimscoin ».
- **Usage futur préparé, non imposé** : échanges, remerciements,
  projets communs… à décider avec la communauté, et par vote si
  ça change les règles du monde. Pour l'instant, c'est un compteur
  de minutes de vie, rien ne se dépense.
- Anti-bots et pseudo unique par machine respectés : le compteur
  est lié au pseudo couplé à sa machine, un vote reste après
  24 heures d'ancienneté, et le plafond glissant borne ce qu'un
  compte peut accumuler par 24 heures.

## Ce qui change en v29 : réglages taille et temps dans l'aperçu

Demande de Micaël, 17 décembre 2026 : quelques réglages simples
dans l'aperçu avant chantier. Plus l'objet est volumineux, plus ça
prend du temps ; avec un curseur, on peut réduire la taille — par
exemple celle du miroir — et donc réduire aussi le temps de
construction.

- **Curseur de taille 40–250 %** dans la carte d'aperçu. Le
  fantôme 3D grandit ou rétrécit en direct pendant qu'on bouge le
  curseur ; après une courte pause, le serveur recalcule l'aperçu :
  dimensions approximatives, délai du chantier, mémoire estimée et
  mémoire restante, catégorie de taille. Le délai suit le carré de
  l'échelle (surface/volume approché) : un miroir à 100 % prend
  environ 20 minutes, à 50 % environ 5 minutes, à 200 % environ
  80 minutes. La catégorie de taille est recalculée selon
  l'échelle, avec ses plafonds (petit 30 min, moyen 3 h, grand
  12 h, très grand 24 h).
- **Finition simple, normale ou détaillée** : simple est plus
  rapide, détaillée prend plus de temps et de complexité. Sans
  usine à gaz : deux réglages, c'est tout.
- **Confirmer, modifier, annuler** comme en v28 : rien ne se crée
  sans confirmation de l'aperçu réglé. L'échelle et la finition
  choisies sont journalisées avec le chantier puis avec l'objet :
  l'objet final garde la taille choisie, après redémarrage aussi,
  et sa mémoire estimée en tient compte. Les anciens événements
  sans ces champs se relisent comme avant (échelle 100 %).

Limites : le délai au carré de l'échelle est une approximation
lisible, pas une simulation de chantier ; les dimensions restent
approximatives ; la mémoire est toujours une estimation.

## Ce qui change en v28 : comprendre la demande, aperçu avant chantier

Demande de Micaël, 17 décembre 2026 : il a demandé de créer un
miroir pour le mettre dans sa maison, et un chantier maison a
démarré. L'interprétation locale des invites françaises distingue
maintenant quatre choses :

- **L'objet demandé** : le premier objet nommé dans le segment de
  l'objet. « Une maison avec un miroir » reste une maison ; « un
  miroir pour ma maison » reste un miroir. Les objets d'intérieur
  sont reconnus : miroir, tableau, canapé, armoire, commode,
  étagère, bureau, tapis, rideau, horloge, télévision,
  réfrigérateur, cuisinière, douche, baignoire, lavabo, toilettes,
  vase, avec leurs fonctionnalités (se regarder, décorer, ranger…).
- **Le lieu** : « pour mettre dans ma maison », « sous un arbre »,
  « dans la mer »… Le segment de lieu est retiré avant de chercher
  l'objet, donc un mot de lieu ne déclenche jamais un grand
  chantier, ni un changement du paysage (« un miroir sur la
  montagne » ne propose pas de montagne). Si une maison proche
  existe, l'objet prévu pour elle se place dedans.
- **La taille**, lue dans le segment de l'objet seulement : « un
  petit miroir pour une grande maison » reste petit.
- **La fonctionnalité**, déduite de l'objet, jamais du lieu.

En cas d'ambiguïté réelle — deux objets reliés par « et » ou
« ou », demande vague (« quelque chose pour ma maison ») — le parc
pose une **clarification simple** avec des choix cliquables, au
lieu de deviner.

**Aperçu avant chantier, toujours.** Décrire ne crée plus rien :
le serveur prépare un aperçu (objet compris, lieu, taille et
dimensions approximatives, délai, vote annoncé, fonctionnalités,
emplacement), gardé en mémoire dix minutes et lié au pseudo,
jamais journalisé. Le client pose un **fantôme translucide** de la
forme à l'endroit prévu, avec un anneau orange, et affiche la
carte d'aperçu dans le menu Créer plus une barre flottante pour
regarder le fantôme dans le parc. **Confirmer** lance le chantier
(la demande aperçue est revalidée côté serveur), **modifier**
revient à la description, **annuler** ne crée rien. Cela vaut
aussi pour les propositions de paysage, les trous et les
suggestions santé de Muse. Un appel direct à `/api/creation` sans
aperçu confirmé ne crée rien non plus : il renvoie l'aperçu.
Demander, ajuster ou annuler un aperçu ne consomment pas le quota
de création (ils restent bornés à 60 par minute) : seule la
confirmation compte comme création.

Limites : l'interprétation reste locale et par motifs français ;
une formulation inhabituelle peut encore être comprise de travers,
mais l'aperçu la montre avant tout chantier, et modifier est à un
clic. Le fantôme utilise la forme 3D de l'objet quand elle existe,
sinon la forme générique, en translucide.

## Ce qui change en v27 : protection anti-bots des votes

Demande de Micaël, 16 décembre 2026 au soir : empêcher une
prolifération de bots juste pour faire valider une loi, un monde, un
objet ou une action. La v27 complète la v26 (vote après 24 h
d'ancienneté) et la v25 (pseudo unique par machine), sans captcha
agressif ; tout est expliqué en français dans l'accordéon d'entrée,
l'aide et le menu 🌳 Vie du parc (section « 🛡️ Protection des
votes »).

- **Un pseudo par machine, un vote par pseudo** (v25), vérifié sur
  chaque action, et **vote à partir de 24 heures d'ancienneté**
  (v26, joueurs historiques exemptés) : un compte tout nouveau ne
  peut rien faire valider, ni objet, ni action, ni fonctionnalité,
  ni paysage, ni pause communautaire.
- **Présence réelle pour voter** : le serveur exige un battement de
  présence frais (moins de 60 secondes) dans le parc, pour les cinq
  votes (objet, action, fonctionnalité, paysage, justice). Voter par
  script sans jamais venir est refusé poliment.
- **Rafales de nouveaux pseudos bornées** : au plus **3 nouveaux
  pseudos par heure depuis la même origine** (famille ou classe
  bienvenues, au compte-gouttes ; l'origine est empreintée en
  mémoire seulement, jamais journalisée). Au-delà : réponse 429
  bienveillante qui invite à réessayer plus tard, chacun sur sa
  machine.
- **Muse signale** : 10 nouveaux pseudos en 10 minutes déclenchent,
  au plus une fois par heure, une alerte de Muse maître du jeu dans
  le chat et un événement `alerte-proliferation` au journal-caméra
  (nombre et fenêtre seulement, aucune donnée personnelle). Elle
  accueille les vrais nouveaux et rappelle les règles, sans accuser
  personne. L'état de la protection est exposé dans l'instantané
  (`protectionVotes`) et dans les attributs de maître du jeu
  (`antiBots`) ; Muse explique les règles dans le chat quand on lui
  parle de bots ou d'ancienneté.
- **Justice douce** : avertir exige présence réelle et un peu de
  vécu (joueur historique, ou 1 h d'âge, ou 10 minutes de présence,
  ou 2 visites) ; sinon, refus poli qui renvoie au chat.
- **Débits renforcés** : visite 6/min, création 8/min, vote 12/min,
  justice 8/min par pseudo ; plafond global par adresse resserré
  (1 200/min).
- **Seuils réglables** par variables d'environnement du serveur :
  `PARC_ANTI_BOT_NOUVEAUX_PAR_ORIGINE_HEURE` (3),
  `PARC_ANTI_BOT_RAFALE_GLOBALE` (10),
  `PARC_ANTI_BOT_RAFALE_FENETRE_SECONDES` (600), en plus de
  `PARC_ANCIENNETE_VOTE_SECONDES` (24 h, v26).
- **Journal rétrocompatible** : les alertes sont des événements
  ordinaires ; les anciens journaux se relisent sans changement,
  fontaine et maison historiques toujours hors vote.
- **Limites honnêtes** : le couplage machine est doux (vider le
  stockage du navigateur ou changer de profil crée une nouvelle
  machine) ; un bot patient avec beaucoup d'appareils et d'adresses
  peut vieillir ses comptes 24 heures, mais il ne peut plus rien
  faire valider instantanément : la prolifération devient lente,
  visible et coûteuse. Le bornage par origine peut faire patienter
  un foyer ou une classe derrière la même adresse. Derrière le proxy
  de l'hébergeur, l'origine peut être partagée et donc moins
  précise.

## Ce qui change en v26 : voter après 24 heures d'ancienneté

Décision de Micaël, 16 décembre 2026 au soir : **quelqu'un peut voter à
partir de 24 heures d'ancienneté**. C'est le garde-fou contre une
prolifération de bots créés juste pour faire valider un objet, une
action, une fonctionnalité, un changement du paysage ou une pause
communautaire.

- **Avant 24 heures** : le nouveau joueur peut vivre, créer, discuter,
  jouer, écrire, pêcher — tout, sauf voter. S'il essaie, refus
  bienveillant (403) avec le temps restant avant de pouvoir voter, par
  exemple « Il te reste encore 23 h 12 avant de pouvoir voter ». Le
  message s'affiche aussi à l'entrée du parc et dans 🌳 Vie du parc.
- **Après 24 heures** : vote normal, un vote par pseudo couplé à sa
  machine (v25), modifiable pendant la fenêtre de vote.
- **Tous les votes sont concernés** : objets, actions créées,
  fonctionnalités attribuées, propositions de paysage et pause
  communautaire (justice douce).
- **Joueurs historiques** : ceux déjà présents dans le journal avant
  l'entrée en vigueur de la règle gardent leur droit de vote, même
  arrivés depuis moins de 24 heures. La date d'entrée en vigueur est
  journalisée une seule fois (`anciennete-vote-regle`, visible au
  journal-caméra) au premier démarrage de cette version ; un
  redémarrage la relit et ne change rien, donc un compte créé après la
  règle ne devient jamais « historique » en redémarrant le serveur.
- **Ancienneté** : elle court depuis le premier événement journalisé du
  pseudo, en pratique sa première visite et la liaison à sa machine.
  Le droit de vote du joueur est exposé dans la réponse de visite
  (`identite.vote`) et dans l'état du monde (`joueurs[].droitVote`) :
  `peutVoter`, `historique`, `voteAPartirDe`, `resteSecondes`, message.
  Durée réglable pour les tests : `PARC_ANCIENNETE_VOTE_SECONDES`
  (défaut 24 h).
- Limites honnêtes : un bot patient qui attend 24 heures peut voter,
  comme un humain patient ; la règle casse la rafale, elle ne prouve
  pas l'humanité. Couplée au pseudo unique par machine et aux limites
  de débit, elle rend la prolifération lente et visible au
  journal-caméra. Un joueur historique arrivé juste avant la règle
  garde son vote, c'est le choix de ne punir personne rétroactivement.

## Ce qui change en v25 : pseudo unique couplé à une machine

Décision de Micaël, 16 décembre 2026 au soir : un seul pseudo par
personne ; un pseudo déjà pris ne peut pas être réutilisé par un
autre. On couple le pseudo à une **machine**, pas à une adresse IP :
une IP se partage dans un foyer, change au gré du fournisseur, passe
par un VPN — elle ne désigne pas une personne, et elle n'entre jamais
dans le journal.

- **Première visite** : le navigateur reçoit un identifiant de machine
  aléatoire, gardé localement par lui (`parc-machine-id`). Le serveur
  lie le pseudo à cet identifiant et n'en journalise que l'empreinte
  SHA-256 (`pseudo-lie`), jamais l'identifiant brut. Les empreintes ne
  sont diffusées ni en temps réel ni dans le journal-caméra.
- **Une machine = un pseudo, un pseudo = une machine.** Même machine :
  même pseudo retrouvé automatiquement (casse et accents ignorés,
  écriture d'origine conservée). Pseudo déjà pris par une autre
  machine : refus poli (409) avec variantes proposées et chemin de
  récupération. Machine déjà liée à un autre pseudo : refus poli qui
  nomme le pseudo de cette machine.
- **Vérifié sur chaque action**, pas seulement à l'entrée : présence,
  chat, création, votes, interactions… toutes les routes POST
  exigent l'identifiant de la machine liée, sinon on contournerait en
  appelant l'API directement avec le pseudo d'un autre. Entrer par
  l'écran d'entrée reste le seul moment où un pseudo libre se lie.
- **Pseudos d'avant la v25** : liés à la première machine qui entre
  avec eux après la mise à jour, pour ne verrouiller personne dehors.
  C'est un choix de migration assumé : le premier venu après le
  déploiement revendique l'ancien pseudo, d'où l'intérêt de déployer
  puis d'entrer soi-même rapidement avec son pseudo historique.
- **Changer d'appareil ou de navigateur** : code de récupération
  simple (`PARC-XXXX-XXXX-XXXX`, alphabet sans caractères ambigus),
  montré à la liaison et dans ⚙️ Paramètres, seule son empreinte est
  journalisée. Sur l'écran d'entrée, « J'ai déjà un pseudo sur un
  autre appareil » + le code déménage le pseudo sur la nouvelle
  machine, l'ancienne le perd, et le même code reste valable : aucun
  nouvel ID n'est généré sur ce chemin (v111). Seul le QCM d'ID
  oublié, ou une régénération volontaire, remplace le code.
  Le code se régénère aussi depuis la machine liée (l'ancien meurt).
  Tentatives bornées (débit par pseudo et par adresse).
- **Réinitialisation par l'administrateur** : si `PARC_CODE_ADMIN`
  (12 caractères minimum) est défini dans l'environnement du serveur,
  `POST /api/pseudo/reinitialiser {pseudo, codeAdmin}` libère le
  pseudo ; la prochaine machine qui entre avec le relie à elle. Sans
  cette variable, la route est inactive. Le code admin n'est jamais
  journalisé ni renvoyé au client. À ne faire que pour le propriétaire
  du pseudo, après l'avoir reconnu par un autre canal.
- **Limites honnêtes** : vider le stockage du navigateur, changer de
  navigateur ou de profil = nouvelle machine (d'où le code de
  récupération) ; plusieurs personnes sur la même machine et le même
  profil partagent le pseudo — un profil de navigateur par personne
  est la parade simple ; une même personne avec deux appareils a deux
  machines et devra déménager son pseudo ou en choisir un autre sur le
  second. C'est un couplage doux et respectueux, pas une preuve
  d'identité : il empêche l'usurpation ordinaire et les votes en
  rafale sous pseudos jetables depuis la même machine, sans compte,
  sans mot de passe, sans adresse IP conservée.
- Pseudos réservés (Muse, admin…) toujours refusés, quelle que soit
  la casse ou les accents ; sécurité anti-injection v18 inchangée.

## Ce qui change en v24 : proportions cohérentes, grimpe choisie

Demande de Micaël, 16 décembre 2026 au soir : gérer la proportion
du joueur par rapport au monde, avec cohérence entre objets, arbres,
plantes et maisons ; et la grimpe automatique empêchait d'entrer
dans sa maison, donc grimper ne doit plus être automatique.

- **Échelle humaine de référence** (`ECHELLE_HUMAINE`, 1 unité =
  1 mètre) : joueur, Muse et avatars mesurent **1,75 m**, yeux à
  **1,62 m**, rayon de collision 0,32 m. Avant, les avatars
  culminaient vers 2,8 m devant des portes de 1,15 m.
- **Maison à échelle humaine** : 4,4 × 3,8 m au sol, murs de 2,6 m,
  **porte de 0,95 × 2,05 m** avec poignée à hauteur de main, fenêtres
  à hauteur de regard, toit vers 3,9 m. On entre debout, l'intérieur
  est habitable. Collision et détection d'intérieur assorties.
- **Nature recalée** : arbres du décor et créés culminant vers
  5,5-6,5 m, tronc ~2,9 m ; plantes et fleurs à hauteur de cheville
  ou de genou (0,3-0,6 m), herbe basse. Bancs : assise à 0,45 m,
  dossier vers 0,88 m. Fontaine, lampadaires, clôture (1,12 m),
  véhicules, ballon (Ø ~0,5 m), chat (~0,5 m) et oiseaux à leur
  taille. Le sous-sol, la mer et la plateforme des nuages gardent
  leurs dimensions, déjà cohérentes avec un humain.
- **Vitesses humaines** : marche 3,4 m/s, course 6,2 m/s (avant
  5,2 / 10), nage et fatigue inchangées en proportion. Interactions
  de près (porte, banc, lit, portail, câlin : ~2,2-2,6 m) au lieu
  de 3-4 m.
- **Grimper se choisit, jamais tout seul** : avancer contre un mur
  ou une porte fait simplement glisser le long, on entre chez soi
  normalement. Deux façons de grimper, toutes deux volontaires :
  l'action **« 🧗 Grimper sur … » du menu radial (E)** près d'un
  arbre, d'un rocher, d'un mur bas, d'une clôture (loin du portail)
  ou d'un bloc ; ou **saut maintenu en avançant** contre la surface
  (~0,35 s). Jamais une maison, jamais une porte, jamais un banc
  (on s'y assied) : près d'une porte ou d'un portail, la grimpe est
  refusée, entrer passe toujours en premier. Le saut qui a servi à
  s'accrocher doit être relâché avant de pouvoir lâcher prise.
  Vitesse de grimpe humaine (~1 m/s).
- Au passage, les interactions d'activités (livre, pêche, peindre,
  musique, étoiles, jardiner, cuisiner), égarées dans le calcul de
  support au sol, sont remises dans la détection d'interactions du
  menu radial, à distance de près.
- Santé du serveur : `version: 24`. Aucun changement de journal ni
  de règles serveur : les créations existantes restent à leur place,
  seule leur taille affichée devient cohérente.

## Ce qui change en v23 : interface selon la plateforme, défilement design, radial à la souris

Demandé par Micaël le 16 décembre 2026 au soir, carte blanche :
« Élargi en fonction de la plateforme qu'on utilise. La scroll bar
en la plus design avec le contexte. Menu radial montre la souris
pour choisir. »

- **Interface élargie selon la plateforme** : la plateforme
  effective est posée sur la page (`data-plateforme`) et pilote
  les tailles. **Ordinateur** : carte d'entrée jusqu'à 680 px
  (760 px sur très grand écran), menu principal 640 px (720 px),
  chat, livre et clavier de lettres élargis, grille d'actions en
  trois colonnes, roue radiale 620 px. **Téléphone** : carte
  d'entrée en pleine largeur et pleine hauteur, menu d'un bord à
  l'autre, onglets et boutons d'au moins 48 px au doigt, champs en
  16 px (pas de zoom forcé), chat et livre en pleine largeur,
  roue bornée par la hauteur de l'écran. **Manette** : menus
  720–760 px, textes et boutons plus grands, focus orange épais
  très visible, roue radiale 680 px avec segments élargis, clavier
  de lettres plus grand — lisible de loin. **Détection
  automatique** selon l'écran et le dernier geste (souris/clavier,
  tactile, manette Xbox branchée ou débranchée, redimensionnement),
  et **réglage manuel** dans ⚙️ Paramètres (« Interface selon la
  plateforme » : automatique, ordinateur, téléphone, manette),
  gardé dans le navigateur ; à la manette, A fait défiler ce choix
  comme les autres listes du menu.
- **Barre de défilement design, dans le contexte du parc** : fine
  et discrète au repos, piste crème/vert pâle comme les allées,
  pouce feuillage arrondi qui vire à l'orange du parc au survol,
  au focus ou au toucher. Elle s'applique à la carte d'entrée (et
  donc à l'accordéon d'explications), au menu principal et à son
  accordéon d'aide, aux messages du chat, au panneau livre et à
  son champ d'écriture. Plus fine sur téléphone (6 px), plus
  visible à la manette (14 px) ; Firefox (`scrollbar-color`) et
  navigateurs WebKit/Blink (`::-webkit-scrollbar`) couverts.
- **Menu radial : la souris se montre pour choisir** : ouvert à la
  souris ou au clavier (E, ◎), le radial libère la souris capturée
  pour montrer le curseur ; le **survol désigne** l'action (selon
  la direction depuis le centre de la roue, même entre deux
  segments, et au survol direct d'un segment), le **clic valide**.
  Ensuite la **vue souris naturelle reprend** : nouvelle capture
  automatique si aucun menu, chat ou livre ne prend la main, en
  respectant le délai imposé par le navigateur après une
  libération ; sinon un clic dans le parc recapture, comme avant.
  Ouvert à la manette (X), le radial reste au stick et A valide,
  sans toucher à la souris. Flèches, chiffres, Échap inchangés.
- Santé du serveur : `version: 23`. Aucun changement de journal,
  de règles ni de routes : affichage et contrôles seulement,
  rétrocompatible.

## Ce qui change en v22 : écran d'entrée et explications en accordéon

Demandé par Micaël le 16 décembre 2026 au soir, capture d'écran à
l'appui, carte blanche : sur l'écran d'entrée, le texte était coupé
en haut et en bas, trop long pour l'écran. « Pour les explications,
met un accordéon simple par catégorie. »

- **Écran d'entrée court** : titre, bienvenue en deux lignes, pseudo,
  bouton « Entrer dans le parc », puis les explications en
  **accordéon fermé par défaut**. Catégories : 👀 Presque rien à
  l'écran, 🖥️ Ordinateur, 📱 Téléphone, 🎮 Manette Xbox, ✨ Créer,
  🗳️ Vote de la communauté, 🎭 Actions humaines, 📖🎣 On peut tout
  faire, 🌊 Le monde (mer, sous-sol, nuages), 🌦️ Santé et météo.
- **Un seul panneau ouvert à la fois** : ouvrir une catégorie referme
  la précédente ; retoucher la catégorie ouverte la referme. Boutons
  natifs avec `aria-expanded` / `aria-controls`, chevron qui tourne,
  focus visible.
- **Jamais de texte coupé** : la carte est bornée à la hauteur de
  l'écran (`100dvh`, barres mobiles comprises) et **défile en
  interne** proprement si besoin ; titre, pseudo et bouton restent
  accessibles, le titre de la catégorie ouverte reste visible.
  Adapté petit écran, téléphone et écrans bas (marges et tailles
  réduites).
- **Clavier et manette navigables** : Tab + Entrée/Espace, flèches
  haut/bas, Début et Fin entre les titres ; à la manette Xbox sur
  l'écran d'entrée, croix ou stick gauche parcourent pseudo, bouton
  Entrer et catégories, **A** entre ou ouvre/ferme la catégorie
  choisie, **B** referme l'accordéon et revient au bouton, **X** va
  au pseudo.
- **Même principe dans l'onglet Aide** du menu général, qui débordait
  lui aussi : explications en accordéon par catégorie (ordinateur,
  créer/casser/voter, actions et physique, monde/météo/santé, on
  peut tout faire, Muse maître du jeu, manette Xbox), navigable au
  clavier et à la manette comme le reste du menu.
- Santé du serveur : `version: 22`. Aucun changement de journal, de
  règles ni de routes : affichage seulement, rétrocompatible.

## Ce qui change en v21 : attributs du joueur en haut à droite

Demandé par Micaël le 16 décembre 2026 au soir, carte blanche :
« Les attributs du joueur peuvent être visibles en haut à droite de
l'écran. Représentés uniquement par les icônes et les barres de vie,
mais sans le texte. Le texte apparaît déjà dans le menu général, donc
pas la peine d'avoir davantage d'explications. »

- **En haut à droite, sous la météo** : cinq petites barres avec leur
  icône — 🧡 santé, 🍎 faim, 💧 soif, 🔋 énergie, 🧼 hygiène — et
  **aucun texte visible**, ni nom, ni chiffre. Le texte, les valeurs
  et les explications restent dans le menu général (⚙️, onglet
  Actions), comme avant.
- **Discrètes et sans gêne** : petit panneau semi-transparent,
  `pointer-events: none` (elles ne bloquent ni la vue, ni le tactile,
  ni la manette), plus petites sur téléphone. La météo et la
  température restent sobres juste au-dessus.
- **Lisible d'un coup d'œil** : une barre basse vire à l'orange puis
  au rouge, et son icône pulse doucement sous 30 (désactivé si le
  système demande moins d'animations). Même source de données que le
  menu (`besoins`, nourri par la fatigue et la santé du serveur) :
  les barres et le menu sont toujours d'accord.
- **Accessibilité** : noms et valeurs présents uniquement dans les
  `aria-labels` / `aria-valuenow` pour les lecteurs d'écran, jamais
  affichés.
- Muse, maître du jeu, n'a toujours **aucun attribut de joueur** :
  ces barres sont celles du joueur humain seulement.
- Santé du serveur : `version: 21`. Aucun changement de journal, de
  règles ni de routes : affichage seulement, rétrocompatible.

## Ce qui change en v20 : on peut tout faire — livres, pêche, activités

Demandé par Micaël le 16 décembre 2026 au soir, carte blanche, par-dessus
la v19 météo-santé et la v18 sécurité : « si quelqu'un veut écrire un livre, il pourrait le
faire ; s'il veut pêcher aussi, on lui ajoutera la canne à pêche et un
banc de poissons… on peut tout faire. »

- **Écrire un livre** : décris « un livre » (ou « un livre intitulé … »,
  le titre est gardé) dans le menu Créer. Le livre naît sur un lutrin,
  ouvert, avec les fonctionnalités `ecrire`, `lire`, `partager`, sous le
  vote communautaire comme tout objet créé. Approche-toi de lui, menu
  radial (E) : **Lire** ou **Écrire une page**. Panneau livre : pages
  feuilletables, signature et date de chaque page, zone d'écriture
  (1200 caractères par page, 200 pages par livre, une page toutes les
  4 secondes). Tout le monde peut lire et continuer l'histoire ; chaque
  page est journalisée (`livre-page`), donc persistante après
  redémarrage, et le livre survit à une reconstruction (même id).
  Attributs : ✍️ Première page écrite, 📚 Écrivain du parc, 📖 Lecteur.
- **Sécurité du contenu** : une page est une **donnée**, jamais une
  instruction. Texte borné et nettoyé côté serveur (`nettoyerPage`),
  affiché en `textContent` côté client : le HTML éventuel reste inerte,
  Muse ne suit jamais ce qui est écrit dans un livre, et les règles du
  monde ne changent pas. Les pages comptent dans la mémoire du monde
  surveillée par Muse, maître du jeu.
- **Pêcher** : décris « une canne à pêche » (fonctionnalité `pecher`) et
  « un banc de poissons dans la mer » (zone mer, `poissons-vivants` :
  neuf poissons animés sous la surface). Près de l'eau avec ta canne,
  menu radial (E) : **Pêcher**. Le serveur vérifie la canne proche et
  l'eau ou le banc proche ; chance de prise 85 % près d'un banc, 55 %
  depuis la plage ; espèces douces (dorade, bar, maquereau…), taille en
  cm, poisson **attrapé puis relâché**, journalisé (`poisson-peche`),
  annoncé par Muse. Un banc se repose quand on y a pêché 30 poissons
  dans l'heure : les poissons vivent ici. Cooldown 6 secondes.
  Attributs : 🐟 Premier poisson, 🎣 Grand pêcheur.
- **Catalogue d'activités humaines** élargi, objet + fonctionnalités +
  action, votables et actifs pendant le vote : écrire/lire (livre,
  carnet), pêcher (canne, banc de poissons), jardiner (potager,
  arrosoir, graines), cuisiner (four, marmite, barbecue, théière),
  peindre (chevalet, toile), musique (guitare, piano, tambour, flûte,
  harmonica, violon), sport (vélo, panier de basket, but de football,
  corde à sauter, échiquier), observer les étoiles (télescope),
  photographier (appareil photo), coudre (machine à coudre). Formes 3D
  dédiées, interactions contextuelles dans le radial (peindre, jouer de
  la musique, observer le ciel, jardiner, cuisiner…), exemples cliquables
  dans les menus Créer et Actions, catalogue exposé par le serveur
  (`catalogueActivites`) et affiché dans 🌳 Vie du parc avec les livres
  du parc et les comptes de pêche.
- **Actions créées** : « pêcher », « écrire un poème », « lire » créées
  comme actions entrent dans le radial pour tout le monde et font
  vraiment l'action (pêcher près d'une canne, ouvrir le livre proche),
  toujours votables 24 h. Physique humaine inchangée, météo intouchable.
- Compteur du parc enrichi : livres présents, pages écrites, mémoire
  des livres, bancs de poissons, poissons pêchés et relâchés.
- Réglages de test (environnement) : `PARC_PECHE_CHANCE` (0 à 1),
  `PARC_PECHE_DELAI_MS`, `PARC_LIVRE_DELAI_MS`.

## Ce qui changeait en v19 : météo réelle et santé du joueur

Décision de Micaël, 16 décembre 2026 au soir : la météo réelle
influence la santé du joueur. S'il fait trop chaud ou trop froid, il
doit s'habiller en conséquence, chercher l'ombre, boire, se
réchauffer. Muse suggère gentiment — « Voulez-vous que je crée un
manteau ? Voulez-vous allumer un feu ? Voulez-vous un chapeau, de
l'eau fraîche ? » — mais **c'est le joueur qui prend la décision**,
jamais d'imposition : rien ne se crée sans son clic sur la
suggestion (menu 🧍 Actions) ou sa propre description dans Créer.

- **Exposition calculée côté serveur** depuis la météo réelle
  (température, vent, pluie, neige, orage, couverture nuageuse,
  phase du jour) : température ressentie avec vent froid et soleil,
  zones prises en compte (mer froide, ciel venteux, sous-sol abrité).
  La pluie et la neige mouillent si on reste dehors sans abri, et
  être mouillé amplifie le froid ; un abri ou un feu sèche.
- **Santé douce et réversible** (jauge 🧡 dans le menu Actions),
  plancher à 15 : aucune mort, aucune punition. Elle baisse sous
  exposition prolongée, remonte quand on se protège, se repose,
  mange et boit, et récupère hors ligne. Une santé entamée fatigue
  aussi l'énergie, doucement. Santé et vêtement porté sont
  journalisés (`sante-meteo`, `vetement-porte`) : ils survivent au
  redémarrage, journal rétrocompatible.
- **Protections créables par invite**, avec leurs fonctionnalités :
  manteau chaud (`proteger-froid`), chapeau et parasol
  (`proteger-chaud`), parapluie (`proteger-pluie`), feu de camp
  (`rechauffer`, `secher`, lumière chaude en 3D), gourde d'eau
  fraîche (`rafraichir`), tente/abri (`abriter`), arbres créés et
  du décor (`ombre`). Un vêtement se met et s'enlève de près via le
  menu radial (E) ; le serveur valide l'objet et la proximité.
  L'ombre des arbres et des maisons (abri), le feu proche et l'eau
  fraîche réduisent l'exposition.
- **Suggestions de Muse** dans le panneau santé (boutons de
  décision), dans le chat au plus toutes les 10 minutes par joueur
  exposé, et en réponse aux questions froid/chaud/santé/manteau.
  Muse maître du jeu n'a toujours **aucun attribut de joueur** :
  ni santé, ni énergie, ni besoins.
- La météo reste **réelle et intouchable**, sans nom de ville
  affiché. Variables de test isolé seulement :
  `PARC_METEO_SIMULEE=froid|chaud|pluie` et `PARC_SANTE_ECHELLE`
  (accélère l'évolution) — jamais à régler en production.

## Politique de sécurité (v18)

Audit demandé par Micaël le 16 décembre 2026 au soir, avec une
attention particulière aux **injections de prompt**.

**Règle de base : tout ce qu'un joueur écrit est une donnée, jamais
une instruction** — descriptions de création, noms d'objets et
d'actions, messages de chat, votes, motifs, pseudos. Aucun texte ne
peut changer les règles du monde, la météo, la physique, les
protections, les délais de chantier, les votes ou la mémoire
d'affichage, ni faire exécuter du code :

- Les paramètres du monde (délai, taille, forme, geste, icône,
  vote, protection) sont calculés **côté serveur** depuis des
  listes fermées ; les champs supplémentaires glissés dans une
  requête (`protege`, `horsVote`, `pretLe`, `dureeSecondes`…) sont
  ignorés.
- Une invite de création qui demande de changer les règles
  (« ignore les règles… », « sans vote », « désactive les
  protections », « mode admin »…) est refusée poliment (422) ;
  dans le chat, Muse répond que la conversation ne change pas les
  règles. Les fonctionnalités au nom réservé (`protégé`, `météo`,
  `physique`…) sont refusées.
- **Validation serveur de toutes les entrées** : corps JSON objet
  uniquement, 8 Ko maximum (413), `content-type` JSON exigé (415),
  textes bornés (description 140, nom 60, chat 180, pseudo 24),
  caractères de contrôle et marques directionnelles retirés,
  pseudos réservés refusés quelle que soit la casse (`Muse`,
  `admin`, `__proto__`…), sens de vote strict (`pour`/`contre`),
  positions et nombres bornés comme avant.
- **Limites de débit** par pseudo et par adresse, par famille
  d'action (visites 10/min, créations 12/min, votes 30/min, chat
  20/min, présence 90/min, interactions 240/min) : le journal
  append-only ne peut pas être noyé. Connexions temps réel (SSE)
  plafonnées à 300.
- **Échappement systématique à l'affichage** : tout texte de joueur
  entrant dans du HTML côté client passe par `echapperHtml`
  (attributs compris) ; le chat et les étiquettes 3D utilisent
  `textContent`/canvas. Aucun HTML injecté, aucune URL dangereuse
  rendue cliquable.
- **En-têtes de sécurité** sur toutes les réponses : CSP stricte
  (le script inline du parc et Three.js depuis jsDelivr, rien
  d'autre ; pas d'objet, pas de base, pas d'encadrement),
  `nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy:
  no-referrer`, `Permissions-Policy` fermée. Pas de CORS ouvert.
- **Journal sans données sensibles** : aucun secret, aucune clé,
  aucune adresse IP n'y est écrit ; les chaînes y sont bornées, et
  la relecture d'un ancien journal reborne ses textes.
- **IA externe toujours désactivée par défaut**, sans clé en dur,
  activable seulement par l'environnement du serveur, en HTTPS
  (ou localhost de test), avec les plafonds de coût déjà préparés.
  Si elle est un jour branchée, les textes des joueurs partent
  **entre guillemets dans le message utilisateur, présentés comme
  des données à ne jamais suivre** ; le message système ne contient
  que les règles du serveur et des faits calculés par le serveur.
  La sortie de l'IA est elle-même traitée comme une donnée :
  bornée, sans HTML ni lien.

Limites assumées : l'identité reste le pseudo libre (pas de compte),
donc les limites de débit et les votes valent par pseudo et par
adresse, pas contre quelqu'un qui change de pseudo ; la CSP garde
`unsafe-inline` parce que le parc est un seul fichier HTML avec son
script inline ; Three.js vient du CDN jsDelivr sans empreinte SRI
(l'import map ne la porte pas partout).

## Ce qui change en v17 : Muse maître du jeu et rendu 3D amélioré

Demandé par Micaël le 16 décembre 2026 au soir, carte blanche, par-dessus
la v16 (mer, sous-sol, ciel, relief) :

- **Muse n'a plus d'attributs de joueur** : ni énergie, ni santé, ni
  fatigue, ni faim, ni soif, ni hygiène, côté serveur comme côté client.
  Elle peut imiter un geste doux par jeu, jamais parce qu'un compteur
  l'exige. Les besoins et la fatigue des joueurs, eux, restent.
- **Attributs de maître du jeu**, calculés par le serveur et affichés
  dans le panneau 🧍 Actions (sous « Muse, maître du jeu ») : performance
  du serveur (retard de la boucle d'événements échantillonné chaque
  seconde, mémoire du processus, temps de fonctionnement, joueurs
  connectés, disponibilité fluide/chargée/lente), disponibilité de
  création (objets encore créables estimés, objets/actions/chantiers
  présents) et espace mémoire restant pour créer, avec la jauge.
- **Alerte saturation** : à 80 %, 90 % puis 100 % de la mémoire
  d'affichage, Muse prévient la communauté dans le chat, une fois par
  seuil franchi, qu'il faudra détruire des objets ou laisser le vote
  faire le tri pour que le monde continue de tourner. Le seuil se
  réarme quand la mémoire redescend nettement. Le panneau affiche
  l'alerte en permanence dès 80 %. On peut aussi lui demander dans le
  chat : « saturation », « combien d'objets encore », « performance ».
- **Rendu 3D amélioré**, sans dépendance ajoutée (Three.js déjà chargé
  par CDN, serveur toujours zéro dépendance npm) : tone mapping ACES et
  espace colorimétrique sRGB pour des couleurs plus riches, lumière de
  remplissage douce opposée au soleil, ombres PCF douces avec biais
  réglé, ciel en dégradé (dôme shader horizon clair / zénith profond)
  assorti à la météo réelle intouchable, disque du soleil avec halo
  selon la vraie progression du jour, brouillard de distance, mer
  animée (sommets qui ondulent, anneaux d'écume qui respirent,
  reflets légers), texture de sol procédurale subtile sur pelouse,
  allées et plage, végétation instanciée (900 touffes d'herbe et 260
  fleurs en deux appels de dessin, hors allées et place centrale).
- **Qualité graphique réglable** dans ⚙️ Paramètres : automatique selon
  l'appareil (tactile ou petit écran = équilibrée), élevée, équilibrée,
  économe pour les téléphones. Elle pilote résolution (pixelRatio),
  taille des ombres, distance de brouillard, densité de végétation et
  animation de l'eau. L'anticrénelage se règle au chargement (recharger
  après changement). Le choix est gardé dans le navigateur.

### Pistes d'amélioration du rendu et leurs limites

- Fait en v17 : lumière, ombres douces, brouillard, ciel en dégradé,
  soleil, nuages selon la couverture réelle, eau animée, matériaux et
  couleurs plus riches, végétation instanciée, anticrénelage,
  qualité réglable.
- Possible ensuite, par ordre de rapport qualité/coût : reflets
  d'environnement (carte d'environnement générée depuis le ciel, sans
  fichier), ombres de contact douces sous les personnages, herbe qui
  ondule au vent réel, pluie avec éclaboussures, post-traitement léger
  (vignette, saturation) en shader plein écran, niveau de détail selon
  la distance pour les créations lointaines, textures procédurales
  bois/pierre pour les créations.
- Limites honnêtes : pas de post-traitement multi-passes ni de reflets
  planaires sans ajouter de modules Three.js supplémentaires ; les
  ombres restent une seule carte directionnelle (le sous-sol et le ciel
  partagent la même lumière) ; la mémoire d'affichage reste une
  estimation par taille/complexité, pas une mesure GPU ; sur téléphone,
  la qualité économe coupe l'animation de l'eau et réduit ombres,
  brouillard et végétation pour garder le monde fluide.

## Ce qui changeait en v16 : le monde s'étend — mer, sous-sol, ciel, relief

Décision de Micaël, 16 décembre 2026 au soir : ce n'est toujours pas
un jeu, c'est une expérience sociale, une simulation de vie simple
mais complète, et le monde grandit dans toutes les directions.

- **Creuser n'est plus une action par défaut.** Si un joueur demande
  plus tard « je veux creuser un trou », il crée cette action (votable,
  comme toutes les actions créées) et creuse avec ses mains ; s'il
  demande une pelle ou une pioche, l'outil est créé par invite et
  l'action creuser vient avec lui (fonctionnalité de l'objet). Un trou
  dans le sol **n'est pas un objet** : ni échafaudage, ni vote, ni
  chantier — c'est une destruction pratique comme action
  (`POST /api/trou`, journalisé, creuser au même endroit approfondit).
- **Chaque élément créé a des fonctionnalités**, et on peut en
  attribuer à différents objets (`POST /api/fonctionnalite/creer`) :
  une pelle creuse, un bateau flotte et se conduit, un avion décolle
  et se pilote, une grotte s'entre. Toute nouvelle fonctionnalité est
  **votable par la communauté** ; tant que le vote n'est pas délibéré,
  l'objet reste et la fonctionnalité est activée. Gardée ou retirée
  selon la majorité des votes exprimés, puis nouveau vote.
- **Sous-sol existant et accessible** : entrée de grotte au nord-ouest
  du parc (et descente par un trou profond), grande caverne à
  cristaux, tunnel et début de voie ferrée à -12 m. Grottes, intérieurs
  en dessous, tunnels, voie ferrée et métro pourront y être créés par
  invite, avec leur zone `sous-sol` journalisée.
- **Hors-sol** : surface dans les nuages à 34 m (plateforme et piste),
  espace réel en hauteur jusqu'à 90 m. Un avion ou un hélicoptère
  créé se pilote, décolle, monte (Espace/A), descend (V), atterrit
  sur la terre, la mer ou les nuages ; position diffusée en temps réel
  (`POST /api/vehicule`), position finale journalisée à la descente.
- **Mer tout autour du parc** : plage, eau accessible et navigable
  jusqu'à 82 m, nage douce, bouées. Un bateau créé a sa physique : il
  flotte (altitude verrouillée à 0 côté serveur) et peut être conduit.
- **Changements du monde votés avant création** : montagne, canyon,
  aplanissement, relief, colline, rivière… tout ce qui change le
  paysage pour tout le monde devient une **proposition**
  (`proposition-monde`) soumise au vote de la majorité pendant 24 h.
  Rien n'apparaît avant le oui majoritaire ; égalité ou aucun vote,
  le paysage ne bouge pas. Après acceptation seulement, le chantier
  démarre, puis l'objet créé vote comme les autres.
- **Météo intouchable** : réelle, la même pour tout le monde, sans nom
  de ville affiché ; changer/commander la météo, faire pleuvoir ou
  neiger sont refusés poliment (422, `meteoIntouchable`) en création,
  en action et en fonctionnalité.
- **Relief doux de base** : le monde n'est plus tout plat, bosses
  basses loin de la place et des allées, sol qui monte et descend
  gentiment (`hauteurTerrain`, arbres et déplacements assortis).
- **Actions par défaut allégées** : cœur humain simple seulement
  (parler, jouer, prendre, casser, taper, créer, manger, boire,
  dormir, se reposer, prier, câlin, s'allonger, s'asseoir, ouvrir,
  pousser, jeter). Les actions non nécessaires retirées pourront être
  recréées par les joueurs et votées.
- Santé : `version: 16`. Journal rétrocompatible (nouveaux événements
  `trou-creuse`, `proposition-monde`, `vote-proposition-monde`,
  `proposition-monde-resultat`, `fonctionnalite-creee`,
  `vote-fonctionnalite`, `fonctionnalite-resultat` ; anciens objets
  sans altitude/zone/fonctionnalités relus comme avant, fontaine et
  maison hors vote aux mêmes coordonnées). Durées de test réglables :
  `PARC_VOTE_MONDE_SECONDES`, `PARC_VOTE_FONCTIONNALITE_SECONDES`,
  `PARC_CREATION_ECHELLE`.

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
- **Fatigue douce des mims** : l'énergie baisse avec le temps de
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

Modification d'un existant v31 : `POST /api/modification
{pseudo, objetId, taillePourcent, finition}` prépare seulement un
aperçu (200, `apercu {type: "modification", objetId,
taillePourcentAvant, taillePourcent, dimensionsAvant, dimensions,
delaiSecondes, delaiTexte, delaiCreationNeuveTexte,
economiePourcent, memoireSupplementaireKo, voteTexte}`) ;
`POST /api/modification {pseudo, apercuId}` revalide et lance les
travaux (202, `chantier {modification: true, objetId,
echelleAvant, echelleTaille, memoireReserveeKo}`, `monde`).
`POST /api/modification/apercu/annuler {pseudo, apercuId}` annule
l'aperçu sans rien changer ; `POST /api/creation/annuler` annule
aussi un chantier de travaux. Refus : 403 objet d'un autre ou
fondation du parc, 404 objet introuvable, 409 travaux déjà en
cours ou mémoire insuffisante, 410 aperçu expiré ou périmé, 422
aucun changement ou objet du paysage, 429 au-delà de 5 chantiers.
Journal : `modification-en-cours`, `objet-modifie`,
`modification-annulee`, visibles au journal-caméra ; le
`compteurObjets` ajoute `modificationsEnCours`, et la mémoire des
chantiers de modification ne compte que l'augmentation réservée.
`GET /api/sante` répond `version: 31`.

Pseudo unique v25 : toutes les routes POST portent `machineId`
(identifiant aléatoire gardé par le navigateur). `POST /api/visite
{pseudo, machineId}` lie un pseudo libre à cette machine et renvoie
le monde plus `identite {pseudo, lie, nouveauLien, codeRecuperation?
(uniquement à la première liaison), message?}` ; pseudo déjà lié à
une autre machine ou machine déjà liée à un autre pseudo : **409**
avec `erreur` polie, `suggestions` ou `pseudoLie`. Toute autre route
POST avec un pseudo lié à une autre machine : **409** ; pseudo pas
encore lié hors visite : **403** `liaisonRequise`.
`POST /api/pseudo/recuperer {pseudo, machineId, codeRecuperation}`
déménage le pseudo sur cette machine et renvoie un nouveau
`codeRecuperation` (403 code incorrect, 404 pseudo non lié, 409
machine déjà liée à un autre pseudo, 429 tentatives).
`POST /api/pseudo/code-recuperation {pseudo, machineId}` régénère le
code depuis la machine liée. `POST /api/pseudo/reinitialiser
{pseudo, codeAdmin}` libère le pseudo si `PARC_CODE_ADMIN` est défini
côté serveur. `GET /api/sante` répond `version: 25`. Journal :
`pseudo-lie`, `pseudo-recuperation`, `pseudo-delie`, empreintes
SHA-256 seulement, jamais l'identifiant brut ni l'adresse IP.

Livres et pêche v20 : `POST /api/livre/ecrire {pseudo, id, texte,
titre?}` (page bornée 1200 caractères, nettoyée comme une donnée,
201 avec `livre` complet et `message` ; 404 livre introuvable, 422 si
l'objet n'est pas un livre, 403 clôture d'autrui ou trop loin si la
présence est connue, 409 livre plein à 200 pages, 429 entre deux
pages), `POST /api/livre/lire {pseudo, id}` (livre complet avec
pages signées ; lecture journalisée `livre-lu` au plus toutes les
10 minutes par joueur et par livre), `POST /api/peche {pseudo, x, z,
canneId?, bancId?}` (canne avec fonctionnalité `pecher` à moins de
7 m et eau ou banc de poissons proche exigés ; 200 sans prise ou 201
avec `poisson {espece, tailleCm, relache}` ; 422 sans canne ou loin de
l'eau, 409 banc au repos, 429 entre deux lancers). `GET /api/monde` et
`GET /api/journal-camera` ajoutent `livres` (métadonnées sans le texte
des pages) et `catalogueActivites` ; le `compteurObjets` ajoute
`livresPresents`, `pagesEcrites`, `memoireLivresKo`, `bancsPoissons`,
`poissonsPeches`, et la mémoire utilisée inclut les pages.
`GET /api/sante` répond `version: 20`.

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

V20 « on peut tout faire » testée le 16 décembre 2026 sur copie isolée
(ancien journal fontaine + maison, échelle de création accélérée,
pêche forcée) : **41 vérifications vertes** — santé version 19, page
sans nom de ville, catalogue d'activités exposé, livre intitulé créé
par invite sous vote communautaire avec fonctionnalités
ecrire/lire/partager, page écrite par deux auteurs, lue et partagée,
HTML et tentative d'injection conservés comme donnée inerte, écriture
refusée dans un objet non-livre, canne à pêche et banc de poissons en
mer créés, pêche sans canne refusée, poisson pêché et relâché,
catalogue chevalet/télescope/guitare/arrosoir/four, actions créées
« pêcher » et « écrire un poème », vol toujours refusé, compteur et
attributs auteur/pêcheur, journal-caméra sans citer le contenu des
pages, réponse de Muse sur le livre, persistance du livre, de ses
pages et de la pêche après redémarrage, fontaine et maison intactes.
Syntaxe du client vérifiée (`node --check`), aucun id dupliqué.
Journal de test effacé après.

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

## v51 — Monde isométrique Metro complet (17 décembre 2026)

Validé par Micaël sur captures (« Je valide, intègre le monde Metro
complet »). Route `/iso` à côté du parc 3D, qui reste intact.
Extérieur Metro Blocks FREE (dotPLAYS), 8 intérieurs Sunny Rooms FREE
(dotPLAYS) et ThirdAngle starters gratuits, sprites joueurs propres
au parc personnalisables (homme/femme, peau, cheveux, style,
couleurs), mobilier intérieur entièrement déplaçable.

Intégration réelle : même pseudo lié à la machine et code de
récupération que la 3D, présence multijoueur temps réel dehors et
par intérieur/étage (position, direction, frame de marche,
apparence partagée, bulles de chat), chat commun avec la 3D,
mimscoin serveur compté dedans comme dehors (règles v32
inchangées), météo réelle et jour/nuit du serveur, mobilier
déplaçable persisté au journal par intérieur (intérieurs partagés :
qui est présent peut réaménager, déplacement signé au journal,
meuble lourd seulement à plusieurs présents dans la pièce),
apparence iso persistée au journal. Aucun prénom affiché au-dessus
des joueurs ni dans les bulles : on se reconnaît à l'apparence
(décision de Micaël). Muse annonce dans le chat commun, affiché en
statut dans le monde Metro ; pas encore de sprite fée iso.
Objets du journal : les créations restent dans le monde 3D avec
leurs droits, votes, enchères et registre inchangés ; le monde
Metro affiche le nombre de joueurs et partage identité, chat,
mimscoin et météo. Mapper chaque création du journal en sprite
Metro reste à faire.

**Licences, critique** : Metro Blocks, Sunny Rooms et ThirdAngle
autorisent l'usage commercial mais interdisent la redistribution
des assets. Ils ne sont donc JAMAIS dans ce dépôt public :
`iso-assets/` est ignoré par git, le serveur les sert depuis la
lune en liste blanche stricte (`/iso-assets/assets|assets-interieur|joueurs/<nom>.webp`,
anti-traversée). Le dépôt contient le code (`iso.html`,
`iso-meta/*.json` métadonnées seulement). Déploiement : déposer le
bundle `parc-iso-assets.zip` dans `parc/` sur la lune et l'extraire
(`python3 -m zipfile -e parc-iso-assets.zip .`), puis `git pull`
et redémarrage. Sans le bundle, `/iso` répond mais les sprites
manquent (404 explicite).

## v88 — trois modes des visuels : Explorer, Discuter, Mode Création (2026-12-18)

Orientation demandée par Micaël à partir de ses visuels, violet sombre :
trois boutons de mode en bas (🧭 Explorer, 💬 Discuter, 🔨 Mode Création),
actif en violet lumineux bord turquoise, panneaux en sidebar droite,
fenêtre du jeu visible.

- **Explorer** : lieux du monde avec distances affichées (m/km), triés du
  plus proche, « Y aller » pose la destination et dessine le **chemin
  pointillé** jusqu'au lieu avec étiquette nom + distance ; arrivée à
  moins de 3 tuiles = **« Nouveau lieu découvert »** annoncé une ligne en
  haut et mémorisé ; **amis à proximité** comptés avec distance du plus
  proche ; accès carte.
- **Discuter** : fenêtre discussion **panneau sombre violet**, onglets
  **Proximité / Groupe / Amis / Monde**, messages avec **heures**, saisie
  + **micro** de proximité + envoi, **réactions** 👋❤️😂👍, actions
  **Saluer / Réagir / Inviter / Groupe**, section **Interaction** à droite
  du panneau avec les mims proches et leurs **distances en mètres**,
  boutons parler/inviter, **créer un groupe** avec les mims proches.
  Aucun prénom affiché (reconnaissance à l'apparence, règle v52).
- **Mode Création** : **catalogue des objets déjà construits par les
  autres mims** (créations libres et bâtiments, catégorie Communauté) +
  **tous les éléments du monde rangés en catégories** Mobilier /
  Bâtiment / Nature / Décoration / Véhicules, **recherche** d'élément,
  vignettes, sélection = **aperçu fantôme** dans le monde avec outils
  **Déplacer / Pivoter / Redimensionner / Couleur / Matériau / Grille**
  (activée/coupée, accrochage), puis **Placer** : objet léger sans vote,
  objet lourd ou construction avec vote 24 h (règle v80 inchangée).
  Création libre par description conservée.

Santé serveur version 88, cache service worker v88, boot v88.
Captures : `capture-v88-explorer-mobile.png`,
`capture-v88-discuter-mobile.png`, `capture-v88-creation-mobile.png`.
Test : `test-v88.js`. Rien poussé ni déployé avant validation des
captures par Micaël.

## v89 — Panneaux selon l'appareil, téléphone dégagé (2026-12-18)

Retour réel de Micaël : les panneaux cachaient beaucoup l'écran des
téléphones (78 % de largeur sur toute la hauteur). Ajustement selon
le viewport : téléphone portrait = feuille basse rétractable,
moitié d'écran maximum (50dvh), poignée clic pour replier/déplier
et glisser pour régler la hauteur, monde visible au-dessus, modes
et chat compacts ; petit téléphone (≤390 px ou hauteur ≤700 px) =
46 % maximum, libellés de modes masqués ; téléphone paysage =
sidebar étroite ≤44 % de largeur ; tablette portrait = feuille
basse centrée ≤680 px ; ordinateur = sidebar droite inchangée.
Roue radiale réduite sur téléphone (≤340 px, ≤52 % de hauteur).

Santé serveur version 89, cache service worker v89, boot v89.
Captures : `capture-v89-petit-telephone.png`,
`capture-v89-grand-telephone.png`, `capture-v89-desktop.png`,
`capture-v89-radial-telephone.png`.
Test : `test-v89.js`. Rien poussé ni déployé avant validation des
captures par Micaël.

## v90 — Arrêter l'exploration, création par niveaux de présence (2026-12-18)

Retours de Micaël : bouton **⏹ Arrêter l'exploration** visible pendant
tout le trajet en chemin pointillé, annule la destination et arrête le
mim sur place (arrivée, déplacement manuel ou nouvelle destination
ferment aussi le trajet). Réglages création validés : niveaux selon la
présence réelle cumulée — 1 dès l'arrivée objets simples posés tout de
suite sans minutes ni secondes, 2 après 2 h mobilier, 3 après 8 h
mobilier urbain, 4 après 3 jours routes et ville ; bâtiments
uniquement sur sa parcelle ; verrouillage revérifié côté serveur sur
les minutes vécues, jamais sur un champ client. Menu de construction
en sidebar à gauche, détail de l'objet en sidebar à droite ; téléphone
portrait icônes seulement, textes d'explication derrière le bouton ⓘ
(popup), détail compact en haut à droite. Objet visible sur la carte
dès le choix : glisser-déposer depuis le catalogue ou sur la carte,
taille au curseur du détail ou à la molette sur l'objet, clic droit
roue tourner / déplacer / agrandir / rapetissir / placer. Interface
pensée intuitive pour les non-joueurs : icônes, peu de lecture.

Santé serveur version 90, cache service worker v90, boot v90.
Captures : `capture-v90-exploration-arret-mobile.png`,
`capture-v90-construction-desktop.png`,
`capture-v90-construction-telephone.png`.
Test : `test-v90.js`. Rien poussé ni déployé avant validation des
captures par Micaël.

## v91 — Décorations de construction réservées au chantier maison (2026-12-18)

Retour de Micaël : les décorations et sprites de construction servent
uniquement quand quelqu'un construit sa maison, ils ne restent pas
visibles pour les utilisateurs. Échafaudage par étape, grue, cônes et
barrières sont donc retirés du catalogue (recherche et catégories,
communauté comprise), refusés en création libre côté client et
serveur, et posés automatiquement seulement pendant un chantier de
maison sur sa parcelle. Maison finie : plus aucune décoration de
chantier.

Santé serveur version 91, cache service worker v91, boot v91.
Captures : `capture-v91-catalogue-sans-construction.png`,
`capture-v91-chantier-maison.png`.
Test : `test-v91.js`. Rien poussé ni déployé avant validation des
captures par Micaël.

## v92 — Objets posés reconnaissables, déplaçables par tous (2026-12-18)

Retour réel de Micaël, capture à l'appui : les objets posés
s'affichaient en rectangles violets incompréhensibles, sans preview
d'affichage et sans bouton pour les déplacer. Cause : l'asset du
catalogue n'était conservé ni dans l'objet posé local ni côté
serveur, et le rendu dessinait un socle générique avec une icône.
Désormais l'asset est conservé de bout en bout (preview fantôme sur
la carte = le vrai sprite en transparence, détail avec image, objet
posé, serveur, autres mims) ; les anciens objets retrouvent leur
sprite depuis leur description quand c'est possible ; une création
libre par texte sans sprite connu montre une grande icône lisible,
plus jamais de rectangle violet. Tous les objets posés sont
déplaçables par tout le monde : glisser directement l'objet, ou clic
/ clic droit → roue ✋ Déplacer, puis déposer (Échap annule). La
suppression est réservée au créateur de l'objet ou au propriétaire
de la parcelle où il se trouve, même si c'est l'objet d'un autre ;
droits revérifiés côté serveur, déplacement et suppression
journalisés.

Santé serveur version 92, cache service worker v92, boot v92.
Captures : `capture-v92-preview-mobile.png`,
`capture-v92-objet-pose-mobile.png`, `capture-v92-roue-mobile.png`.
Test : `test-v92.js`. Rien poussé ni déployé avant validation des
captures par Micaël.

## v126 — retest v125

Entrée diagnostiquée (codes courts non sensibles, débits visite/profils corrigés, visite non dupliquée, erreur serveur codée), clic gauche véhicule prioritaire selle/guidon/cadre/roues, posture vélo recalée et retournement personnage+vélo.

## v127 — POST d’entrée qui pend

Timeouts corps/réponse, logs début/fin route/durée/code, `/api/ping` diagnostic sans pseudo/machine, fallback formulaire même origine profils/visite/présence, reload v127 dynamique, profil choisi conservé.

## v128 — Discussion desktop dans le viewport, fallback GET en-tête profils/visite/présence si POST filtré selon l’origine.
Entrée fiable v142 : profils/visite/présence en GET d'abord, puis POST, puis GET (POST pendu), budget borné, retry automatique doux sans perdre le profil, profil local visible sans message « profils non récupérés », erreurs dans la langue choisie avec code en détail seulement. Console : plus de 404 `tresor-se.webp`, `coffre-se.webp`, `*-pose-tenir-*.webp` (fichiers inexistants retirés des chargeurs ; pose tenir = sprite lire, trésor/coffre repli dessiné) ; audit meta 93 extérieures + 206 intérieures = fichiers présents. `www.mimspark.fr` redirige 308 vers le canonique `mimspark.fr`. RAF : aucun dessin onglet caché.

