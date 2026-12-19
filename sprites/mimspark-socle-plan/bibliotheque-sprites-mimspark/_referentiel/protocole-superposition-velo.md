# Protocole de superposition réelle — vélo étalon SE/SO

**État au 19 décembre 2026 : style du vélo validé par Micaël, phase 0 non franchie.**
Bloquant : les frames du personnage existant ne sont pas dans cet espace de travail.
Aucun personnage de remplacement ne doit être dessiné. Aucun lot en masse avant validation de cette capture par Micaël.

## Fichiers nécessaires pour exécuter la superposition

Idéalement, dans un zip :

1. `assets-joueurs/` complet (frames de marche et de poses propres) ;
2. `iso-meta/meta-joueurs.json` ;
3. le code ou l'extrait qui découpe procéduralement les pièces du sprite joueur
   (`cuisseLoin`, `tibiaLoin`, `brasLoin`, `torse`, `cuisseProche`, `tibiaProche`, `brasProche`)
   et applique la recette `conduire` v139 — par exemple les parties concernées de `iso.html` / `ia-muse.js`.

Minimum pour l'étalon : une frame debout/marche repos **SE** et une **SO** d'une même apparence,
canvas et ancre déclarés (marche connue : canvas 160×272, ancre [80, 264]).
Avec le minimum seul, le découpage des membres devra être mesuré visuellement sur la frame
et restera « à vérifier » tant qu'il n'est pas comparé au rendu actuel du jeu.

## Placement à appliquer

- Canvas vélo canonique 224×192, maître 2×, ancre sol **[112, 176]**, empreinte [1, 1].
- Ordre de dessin : ombre objet, couche arrière, membres éloignés du personnage existant,
  torse/tête et membres proches, couche avant, épingle avatar si applicable.
- Pose `conduire` : inclinaison du torse 34°, animation des pieds `pedaler`,
  mains `guidon`, écart des membres 5, échelle 1, `spriteJoueur: "existant"`.
- Ancrages SE mesurés, unités locales v139 (origine au sol, +x vers l'avant, y négatif vers le haut) :
  hanches **[-20, -70]**, selle/assise **[-20, -64]**, guidon **[23, -71]**,
  pédalier/repose-pieds **[-4, -31]**.
- Ancrages SO : miroir contrôlé, x inversés — hanches [20, -70], selle/assise [20, -64],
  guidon [-23, -71], pédalier/repose-pieds [4, -31].
- Conversion ancre locale → pixel canonique : `[112 + x, 176 + y]`, puis ×2 pour le maître.

## Critères d'acceptation de la capture

- Mains visiblement sur la poignée du guidon, sans flotter ni traverser le panier.
- Hanches sur la selle, assise crédible, torse incliné sans casser la silhouette du personnage existant.
- Pieds sur les pédales, genoux compatibles avec le pédalier, aucun membre traversant cadre, roue ou garde-boue.
- Couche avant devant la jambe proche et le guidon ; couche arrière derrière le conducteur.
- Échelle cohérente : personnage de référence 112 unités, vélo lisible en petit format 64 px.
- Épingle avatar : position au-dessus du conducteur à vérifier ; visible amis/groupe seulement
  quand le joueur est dans un véhicule, inconnus sans identité.
- Captures livrées en SE et SO, plus planche de validation, avant tout lancement du lot 1A en masse.

## Après validation de la capture par Micaël

Gate G0 franchie, vélo au statut `validee`, puis backlog dans l'ordre :
1A mobilité conduire, 1B eau, 1C porter/tenir, 1D assis/debout, 1E nature, ensuite P1, P2, P3.
Chaque famille : aperçus objet seul, grille iso/empreinte/ancre, échelle personnage,
personnage superposé, petit format mobile ; fiche JSON, provenance/licence, ancrages mesurés,
limites honnêtes, prochaine famille proposée.

## Vérification dépôt du 19 décembre 2026

- Accès GitHub vérifié en lecture sur `lanoixdesign/parc-de-muse` : racine, `iso-meta/meta-joueurs.json` (canvas 160×272, ancre [80, 264], 80 frames de marche) et recette `conduire` v139 dans `iso.html` récupérés.
- Les images joueur ne sont **pas** dans le dépôt : `iso-assets/` est gitignoré (packs à redistribution interdite, lune seulement) et le code charge `/iso-assets/joueurs/<nom>.webp` depuis l'hébergement de production.
- Le navigateur de Muse n'a pas pu télécharger `homme-court-se-0.webp` ni `homme-court-so-0.webp` depuis `mimspark.fr` ni depuis l'hébergement `universe.wf` : connexion réinitialisée à chaque tentative, cause exacte à vérifier côté hébergement/pare-feu.
- Outil prêt : `_outils/superposer_velo.py` implémente la recette v139 (pièces, articulations, ordre arrière → loin → corps → avant) et produit captures SE, SO et planche dès qu'une frame debout `se` réelle 160×272 est fournie. Une seule frame suffit, SO étant le miroir contrôlé.
- Déblocage au choix : envoyer `homme-court-se-0.webp` ici, ou un zip de `iso-assets/joueurs/` ; ou ajouter au dépôt uniquement les sprites propres (`joueurs/`, `animaux/`, `betes/`), jamais les packs `assets/` et `assets-interieur/`.

## Capture produite le 19 décembre 2026

Micaël a fourni `sprites-joueurs-mimspark.zip` : 152 frames joueur propres vérifiées
(80 marche 160×272, 72 poses 240×272). Superposition réelle produite avec
`homme-court-se-0.webp`, recette `conduire` v139, ancrages mesurés du vélo,
ordre ombre → arrière → membres éloignés → corps → avant, SO en miroir contrôlé.
Contrôle visuel Muse : mains sur la poignée du guidon, hanches sur la selle,
pieds sur les pédales au pédalier, aucun membre traversant le cadre.
Nettoyage documenté dans l'outil : pixels couleur peau retirés des pièces cuisse,
la main pendante de la frame debout tombant dans le polygone v139.
En attente de validation visuelle de Micaël : gate G0 non franchie, aucun lot lancé.

## Méthode corrigée le 19 décembre 2026

Micaël a rejeté visuellement la capture v1 par découpage du corps en pièces :
torse raide, membres collés, pas beau. Méthode retenue à sa demande :
générer d'abord le personnage existant en position vélo depuis sa frame de
référence (même identité, mêmes vêtements), puis le superposer entier entre
couche arrière et couche avant. Capture v2 SE/SO produite ainsi
(`_outils/superposer_pose_generee.py`, fond magenta détouré, alignement sur
ancrages), en attente de sa validation.

## Tranches longitudinales, 19 décembre 2026

Retouche demandée par Micaël sur la v2 : homme assis à califourchon, avant du
vélo derrière ses mains. L'homme généré en position vélo est découpé en deux
tranches dans toute sa longueur (ligne de coupe de la tête entre les jambes,
dans `_outils/superposer_pose_generee.py`) : tranche fond au calque du fond,
vélo entier au calque du milieu, tranche avant au calque le plus avant.
Résultat : mains devant la poignée du guidon, jambe proche devant le cadre et
le carter, pied éloigné derrière, selle derrière les fesses. Tranches
transparentes livrées dans le dossier du vélo. Capture v3 SE/SO en attente de
validation de Micaël.

Précision de Micaël : les deux jambes ne doivent pas être du même côté du
vélo. La jambe éloignée entière (cuisse relevée, tibia, chaussure) passe donc
dans la tranche fond, de l'autre côté du cadre, pendant que la jambe proche
reste dans la tranche avant. Capture v4 SE/SO produite ainsi.
