# MimsPark — Plan de production de la bibliothèque de sprites

**Version 1.0 — 19 décembre 2026**  
**Sources :** `dossier-technique-sprites-mimspark.md` v1.0, `inventaire-categories-sprites.csv` (56 lignes), `modele-fiche-sprite.json`  
**Backlog associé :** `backlog-production-sprites-mimspark.csv` — les 56 lignes de l'inventaire, séquencées en phases et lots.

> Objectif : constituer une bibliothèque propre, classée et réutilisable, sans redessiner un cas spécial à chaque demande de joueur — et sans jamais redistribuer les packs Metro Blocks, Sunny Rooms ou ThirdAngle.

---

## 1. Lecture de l'inventaire

| Priorité | Lignes | Sens |
|---|---:|---|
| P0 | 13 | Interactions centrales et demandes probables |
| P1 | 30 | Compléter lieux, métiers, intérieur propre, personnages |
| P2 | 12 | Variété, saisons, décoration, événements |
| P3 | 1 | Air et loisirs, seulement après validation des règles de compétence |

Points de départ vérifiés dans le dossier :

- Catalogue référencé : **293 entrées visibles** (87 extérieures + 206 intérieures), mais une entrée de métadonnées ne prouve pas que le fichier de production sur « la lune » est présent ou intact.
- Personnages propres : **152 frames** (80 de marche 160×272, 72 de poses 240×272), 4 apparences, recoloration navigateur.
- Animaux propres : 64 frames compagnons, 96 frames bêtes sauvages.
- Faiblesses connues : 136 entrées intérieures sans `footprint`, 6 sols sans `anchor`, poses joueur absentes de `meta-joueurs.json`, véhicules interactifs seulement procéduraux, génération IA d'objets pas encore active côté serveur.
- 16 lignes de l'inventaire touchent des packs non redistribuables : pour celles-ci, produire une bibliothèque propre ou libre, jamais copier le pack.

**Unité de production.** On ne compte pas des PNG, on compte des **familles validées** : directions requises + états + couches arrière/avant + variantes couleur ou masque + JSON complet + provenance/licence + les aperçus de contrôle. Une famille n'est « faite » qu'au statut `validee`, et « en jeu » seulement au statut `integree`.

---

## 2. Phase 0 — Socle, avant toute production en masse

À faire en premier, parce que tout le reste en dépend. Sans ce socle, chaque lot réinventera ses conventions et la validation de Micael deviendra le goulot.

1. **Arborescence de bibliothèque** selon le §8.4 du dossier, avec dossiers `_provenance/` et `_inventaire/`.
2. **Schéma JSON** dérivé de `modele-fiche-sprite.json` : champs obligatoires, énumérations v139 (`sourceSprite`, `forme`, `poseJoueur`, `orientation`), bornes d'ancrages (x −110…110, y −140…12), échelle 0,5–1,8, `spriteJoueur: "existant"` toujours.
3. **Validateur automatique** : JSON valide, PNG lisible avec alpha, couches même canvas/même ancre, noms de fichiers conformes, provenance présente, poids mesuré, pas de pixels alpha parasites aux coins, pas d'URL dans `rendu.licence`.
4. **Outil d'aperçu** : génère les vues obligatoires — objet seul sur fond neutre, grille isométrique avec empreinte et croix d'ancre, échelle à côté du personnage existant, personnage superposé entre couches, petit format catalogue mobile, jour/nuit si pertinent.
5. **Registre de licences** : `attributions.csv` + copie des textes de licence quand c'est permis ; décision par asset : accepté, accepté avec attribution, usage interne seulement, refusé.
6. **Planche d'échelle de référence** : tuile 128×64, mim de 1,75 m / 112 unités locales, exemples déjà intégrés (banc, lampadaire, arbre, maison) comme étalons de taille — pas la grue 450×635 réduite à 0,34.
7. **Sprite étalon de bout en bout : le vélo de ville SE/SO.** Couches arrière/avant, ancrages selle/guidon/pédalier mesurés sur les pixels, variantes couleur ou masque, JSON, provenance, aperçus, validation visuelle de Micael. C'est lui qui gèle le style, la lumière, le contour et la méthode d'ancrage pour tous les lots suivants.

**Gate G0 :** étalon vélo validé par Micael + validateur et outil d'aperçu fonctionnels. Aucun lot P0 ne démarre en masse avant G0 ; un prototype par pose (`assis`, `porter`, `debout` comptoir) peut avancer en parallèle pour dé-risquer.

---

## 3. Phase 1 — P0, les interactions centrales (13 lignes)

Séquencée par pose joueur, parce que c'est la pose — pas la catégorie — qui détermine les ancrages, les couches et le risque. Quatre pistes peuvent avancer en parallèle une fois leurs prototypes validés : **conduire**, **porter/tenir**, **assis/debout**, **nature**.

### Lot 1A — Mobilité conduire
Conduite et passagers, mobilité douce, deux-roues motorisés, accessibilité et charge.

- D'abord le vélo de ville (étalon, phase 0), puis vélo cargo, trottinette, rollers, skate.
- Ensuite scooter, moto, mobylette : même pose `conduire`, paramètres différents — c'est le test de réutilisation du principe directeur.
- Fauteuil roulant, poussette, brouette, chariot, remorque : inclusion prioritaire, ancrages assise/poignées/repose-pieds.
- Planches de contrôle conducteur et passagers SE/SO pour chaque véhicule ; aperçu superposé obligatoire, mains sur guidon, pieds sur pédales/repose-pieds, hanches sur selle.

### Lot 1B — Eau
Barque, canoë, kayak, voilier, bateau de pêche, puis péniche et ferry si l'échelle le permet.

- Coque arrière et mât derrière, proue et bord avant devant ; états voile montée/baissée.
- Dépend de la tuile eau et de la pose `conduire` validée au lot 1A.

### Lot 1C — Porter / tenir, le quotidien en main
Sacs et transport, outils, livres et courrier, nourriture et boisson.

- Commencer par un objet `porter` type (sac ou panier, poignée mesurée, plein/vide) et un objet `tenir` type (livre ou lampe) : ils gèlent les deux poses.
- Puis décliner : sac à dos, valise, caisse ; pelle, marteau, scie, hache, tournevis, échelle, lampe on/off avec effet séparé ; livre vierge/écrit, cahier, lettre, affiche vierge, carte ; pain, sandwich, soupe, salade, gâteau, café, thé, gourde plein/vide.
- Ces sprites existent souvent déjà en définitions/icônes gameplay : produire les versions **monde + main**, pas seulement icône.

### Lot 1D — Assis / debout dans le monde
Assises et tables, café/restaurant/boulangerie, propreté et eau.

- Banc et chaise de parc d'abord : dossier arrière, accoudoir et bord d'assise avant, ancrages assise/dossier/appui. Le banc du pack sert de référence d'échelle, pas de source.
- Comptoir de café ensuite : c'est le poste de travail type de tous les services entre mims — façade devant les jambes du vendeur, caisse et fond derrière. Machine à café, four, vitrine, tables, menu vierge.
- Poubelle de tri, fontaine à boire, robinet, douche, compost : états plein/vide, propre/sale, on/off ; chaîne détritus → poubelle → incinérateur cohérente.

### Lot 1E — Nature de base
Arbres et plantes : chêne, pin, cerisier, arbre fruitier, buisson, haie, fleurs, avec variantes de saison.

- Lot sans pose joueur : bon candidat en parallèle, il fait avancer le monde visible pendant que les lots interactifs se valident.
- Tronc et feuillage séparés quand le passage derrière l'arbre doit rester lisible.

### Tranche MVP P0 recommandée
Pour une première livraison visible sans attendre les 13 lignes complètes, viser environ **24 familles** :

vélo de ville, trottinette, moto, fauteuil roulant, barque, voilier, banc, chaise de parc, sac, panier, caisse, livre, lampe, pelle, pain, sandwich, café, gourde, comptoir de café, poubelle de tri, fontaine à boire, chêne, cerisier, buisson/haie.

**Gate G1 :** chaque famille P0 livrée passe le contrôle qualité du §10 du dossier et la validation visuelle de Micael sur aperçu superposé. Aucune intégration directe sans cette validation.

---

## 4. Phase 2 — P1, compléter les lieux et les métiers (30 lignes)

### Lot 2A — Personnages et actions
Marche, poses de base, actions sociales, travail et création, sport et eau.

- D'abord documenter l'existant : ajouter les 72 frames de pose à la bibliothèque et à `meta-joueurs.json`, avec points de main/pied.
- Puis vraies directions cardinales E/S/O/N pour marche et poses, au lieu de la diagonale la plus proche resserrée.
- Actions nouvelles par familles d'usage : saluer/applaudir/enseigner ; cuisiner/jardiner/réparer/construire/peindre/écrire ; course, nage complète, yoga, ballon.
- Chaque pose : homme/femme × cheveux courts/longs, SE/SO minimum, outils en couches séparées réutilisables.

### Lot 2B — Intérieur propre
Murs/sols/portes/fenêtres d'abord, puis salon, cuisine, chambre, salle de bain, bureau/atelier/buanderie.

- C'est le plus gros chantier de remplacement : 206 entrées intérieures référencées, largement Sunny Rooms, donc non redistribuables dans la bibliothèque partagée.
- Commencer par les murs et sols X/Y et compléter les empreintes/ancres manquantes : tout le mobilier intérieur dépend de cette grille.
- Variantes couleur/matière cohérentes dès le départ, orientations X et Y complètes, états ouvert/fermé et on/off.

### Lot 2C — Services et métiers
Marché/épicerie, soin, bureau/école/culture, réparation et sécurité, musique et scène.

- Réutiliser le comptoir type du lot 1D ; aucun bot, chaque poste attend un vrai mim.
- Instruments avec poignées/appuis/assise mesurés : guitare, piano, clavier, tambour, violon, trompette, micro, enceinte.

### Lot 2D — Véhicules et bâtiments
Voitures et utilitaires, maisons, commerces, services publics.

- Voitures après validation de la conduite P0 : 4 directions NE/NO/SE/SO, places conducteur/passagers documentées, portes/coffre/phares en états.
- Bâtiments en façade SE, enseignes vierges personnalisables, variantes toit/couleur/jardin, porte ouverte/fermée, fenêtres allumées la nuit.
- Les décorations de chantier restent automatiques pendant un chantier, jamais posables librement.

### Lot 2E — Quotidien, nature et animaux
Vaisselle, jardin et soin, parc et communauté, jeux extérieurs, potager, eau et relief, sols et chemins, compagnons et accessoires, effets lumière.

- Sols et chemins en tuiles 128×64 raccordables avant les éléments qui se posent dessus ; pont en couches arrière/avant si on le traverse.
- Compagnons : variantes couleur/taille/âge et accessoires (panier, gamelle, laisse, niche, aquarium), ancre pattes, aucune ombre sous l'animal.
- Effets en couches séparées à alpha maîtrisé : halo, enseigne, écran, phares, feu, fumée, étincelles.

**Gate G2 :** intérieur propre utilisable sans dépendre des packs dans la bibliothèque, personnages documentés, services P1 incarnables par des mims.

## 5. Phases 3 et 4 — Variété puis exploration

- **Phase 3, P2 (12 lignes) :** apparence et tenues de métier, sous-sol, ateliers et loisirs, chantier, exploration, beauté/sport, jeux, fête, médias, bêtes sauvages en variantes, nouveaux animaux, effets eau/météo/fête. Règle : ajouter de la variété sans casser ancres, style ni échelle gelés aux gates précédents. Valider le gameplay avant tout animal montable type cheval/poney.
- **Phase 4, P3 (1 ligne) :** cerf-volant, montgolfière, planeur, avion. Prototype seulement après validation par Micael des règles de compétence et de physique. Pas de vol corporel.

---

## 6. Méthode de production, par famille

1. Chercher dans la bibliothèque par mots-clés FR/EN, catégorie, pose, empreinte. Si l'objet existe sans couches/ancrages, compléter la fiche plutôt que créer un doublon.
2. Chercher un sprite libre à licence claire : CC0/domaine public vérifié, CC BY avec attribution, ou licence explicite autorisant usage en jeu, modification et distribution du jeu. Refuser NC, ND, usage personnel, éditorial, absence de licence, rips, marques.
3. Si rien de propre n'existe, créer un sprite original — génération IA propre sous contrôle ou illustration — sans imiter marque, artiste vivant ou personnage protégé.
4. Séparer arrière/avant, mesurer les ancrages sur les pixels réels, produire les aperçus de contrôle.
5. Remplir JSON + provenance ; passer le validateur automatique.
6. Validation visuelle de Micael, puis seulement intégration et conversion WebP.

**Definition of Ready :** besoin et catégorie vérifiés dans l'inventaire, pose et empreinte connues, source/licence identifiée ou création propre décidée, canvas et ancre cibles fixés.

**Definition of Done :** checklist de l'annexe B du dossier entièrement cochée — licence, PNG maître 2×, couches ou masque, directions/états, variantes ou masque recolorable, ancrages mesurés, aperçus, JSON compatible v139, poids fichier et poids mémoire déclarés, limites honnêtes écrites, validation visuelle obtenue.

**Statuts :** `a-rechercher` → `a-creer` ou `candidate` → `a-valider` → `validee` → `integree`, avec `refusee` et `usage-interne` en sorties explicites. Le backlog associé démarre toutes les lignes à `a-rechercher`.

---

## 7. Risques et points de vigilance

- **Dérive de style** entre lots et agents : l'étalon vélo et la planche d'échelle font foi ; refuser photoréaliste, pixel art et enfantin incohérent.
- **Ancrages approximatifs** : les masques de repli v139 ne sont pas une excuse pour ne pas mesurer ; mains, pieds et hanches doivent toucher leurs points.
- **Échelle intérieure** différente de l'extérieur (personnage affiché plus grand) : tester chaque famille intérieure en situation, pas seulement sur grille.
- **Périmètre des variantes** : directions × états × couleurs explose vite. Préférer base neutre + masque de zones quand c'est possible, et livrer les états pertinents, pas tous les états imaginables.
- **Licences** : « gratuit » ne veut pas dire libre ; en cas de doute, refus. Les packs actuels restent hors bibliothèque partagée, même modifiés.
- **Fichiers de production non vérifiés** sur « la lune » : ne pas prétendre qu'un asset référencé est intact tant qu'il n'a pas été contrôlé.
- **Validation comme goulot** : livrer par petits lots homogènes avec aperçus prêts, pour que Micael valide une planche, pas des fichiers épars.
- **Poids** : objectifs WebP du dossier (petit objet < 40 Ko, mobilier < 90 Ko, véhicule/bâtiment < 180 Ko) et `poidsMemoireKo` déclaré par fiche.

## 8. Suivi

Indicateurs simples, par priorité : familles `validee` / familles visées, taux de refus au contrôle qualité et motifs, fiches avec licence complète, ancrages vérifiés en aperçu superposé, poids WebP médian par classe de canvas.

Le backlog CSV associé est l'outil de suivi : une ligne par besoin de l'inventaire, avec phase, lot, effort relatif (S/M/L/XL), dépendances, livrable minimal et gate. Chaque ligne terminée doit y être complétée par les identifiants réels des sprites validés et leur statut d'intégration.

---

## 9. Prochaines actions immédiates

1. Valider ce plan et la tranche MVP P0 avec Micael.
2. Créer l'arborescence de bibliothèque et le registre de licences.
3. Écrire le schéma JSON et le validateur automatique.
4. Construire l'outil d'aperçu grille + superposition personnage.
5. Produire le sprite étalon vélo de ville SE/SO, de bout en bout.
6. Prototyper un objet par pose restante : banc (`assis`), sac (`porter`), livre (`tenir`), comptoir de café (`debout`).
7. Gate G0 : validation visuelle des étalons par Micael, gel du style et des ancrages types.
8. Lancer les lots 1A–1E en parallèle, en commençant par la tranche MVP.
9. Documenter les 72 frames de pose joueur existantes dans la bibliothèque.
10. Inventorier, quand l'accès le permettra, l'état réel des fichiers de production sur « la lune » avant de promettre une couverture.
