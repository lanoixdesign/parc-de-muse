# Bibliothèque de sprites MimsPark

Bibliothèque propre, classée et réutilisable pour le monde isométrique social MimsPark.
Contrat complet : dossier technique des sprites v1.0 du 19 décembre 2026.
Séquencement : plan de production et backlog dans `_inventaire/`.

## Règles non négociables

1. Tuile isométrique **128 × 64 px**, projection 2:1, verticales verticales.
2. Maître **PNG transparent sRGB**, recommandé en **2×** la taille canonique ; le JSON déclare canvas, facteur source et ancre canoniques.
3. Objet interactif en **couches arrière et avant**, même canvas, même ancre au sol ; le **personnage existant** est dessiné entre les couches. Jamais de nouveau personnage inventé.
4. Poses génériques `conduire`, `assis`, `porter`, `tenir`, `couche`, `debout`, créées procéduralement à partir des sprites existants selon les ancrages de l'objet. Même pose `conduire` pour vélo, moto, voiture et bateau.
5. Fiche JSON complète obligatoire : catégorie, directions, états, variantes, empreinte, ancre, collision, couches, ancrages, pose joueur, poids, provenance et licence. Schéma : `_referentiel/fiche-sprite.schema.json`.
6. Licences acceptées : création propre, génération IA propre contrôlée, CC0/domaine public vérifié, CC BY avec attribution. CC BY-SA seulement après validation au cas par cas.
7. Licences refusées : NC, ND, usage personnel/éditorial, absence de licence, rips, marques ou personnages protégés.
8. **Jamais** redistribuer, copier ni inclure Metro Blocks, Sunny Rooms ou ThirdAngle dans cette bibliothèque. Référence d'échelle seulement, jamais source.
9. Ordre du backlog : phase 0 socle, vélo étalon, P0 par poses, puis P1, P2, P3. Aucun lot en masse avant validation du vélo étalon par Micaël.
10. Une famille n'est terminée qu'après contrôle qualité et validation visuelle de Micaël sur capture réelle superposée personnage + objet. Information manquante = « à vérifier », jamais inventée.

## Outils

- `_outils/valider_fiche.py` : contrôle automatique d'une fiche JSON et de ses fichiers.
- `_outils/generer_apercus.py` : aperçus objet seul, grille iso, échelle, ancrages, petit format ; superposition réelle si un fichier personnage existant est fourni.
- `_outils/generer_velo_etalon.py` : source reproductible du vélo de ville étalon phase 0.

## État au 19 décembre 2026

Phase 0 en cours de validation : socle créé, vélo de ville étalon SE/SO livré au statut `a-valider`.
Superposition avec le personnage existant : **à vérifier** — les frames joueur n'ont pas été fournies dans cet espace de travail, donc aucun personnage de remplacement n'a été dessiné.

## Contexte jeu ajouté le 19 décembre 2026

- **Épingle avatar** : visible seulement par les amis/groupe quand le joueur est dans un bâtiment, un appartement ou un véhicule. Les inconnus voient seulement le bâtiment ou le véhicule, sans identité. Les fiches bâtiment/véhicule doivent prévoir l'ancre d'épingle, à vérifier sur capture superposée réelle.
- **Chargement** : uniquement ce qui est visible à l'écran, avec marge d'anticipation, et déchargement hors écran. La bibliothèque doit donc garder des fichiers légers et séparables par direction, état et variante, pour ne charger que ce qui est affiché.
- **Vélo étalon** : style validé par Micaël le 19 décembre 2026, mais phase 0 non franchie tant que la superposition réelle avec le personnage existant n'est pas produite et validée.
