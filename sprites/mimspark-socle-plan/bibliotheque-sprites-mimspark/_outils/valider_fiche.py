#!/usr/bin/env python3
"""Contrôle automatique d'une fiche sprite MimsPark (dossier technique §10.1).

Usage : python3 valider_fiche.py chemin/vers/fiche.json [--rapport rapport.json]
"""
import argparse, json, pathlib, re, sys
from PIL import Image

REQUIRED = ["id", "nomFr", "nomEn", "categorie", "sousCategorie", "description", "motsCles",
            "statut", "priorite", "empreinte", "hauteurMetres", "solide", "poidsMemoireKo",
            "canvasCanonique", "facteurSource", "ancreCanonique", "directions", "fichiers",
            "rendu", "provenance"]
STATUTS = {"a-rechercher", "a-creer", "candidate", "a-valider", "validee", "integree", "refusee", "usage-interne"}
POSES = {"conduire", "assis", "porter", "tenir", "couche", "debout"}
FORMES = {"deux-roues", "voiture", "bateau", "assise", "portable", "generique"}
SOURCES = {"ia-propre", "licence-libre", "catalogue", "procedural"}
LICENCES_REFUSEES = ("NC", "ND", "personnel", "éditorial", "editorial")
NAME_RE = re.compile(r"^[a-z0-9]+(-[a-z0-9]+)*(__[a-z0-9-]+)*\.(png|json)$")

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("fiche"); ap.add_argument("--rapport")
    args = ap.parse_args()
    path = pathlib.Path(args.fiche); base = path.parent
    fiche = json.loads(path.read_text(encoding="utf-8"))
    erreurs, avertissements, mesures = [], [], {}

    for champ in REQUIRED:
        if champ not in fiche: erreurs.append(f"champ obligatoire manquant : {champ}")
    if fiche.get("statut") not in STATUTS: erreurs.append(f"statut invalide : {fiche.get('statut')}")
    if fiche.get("priorite") not in {"P0", "P1", "P2", "P3"}: erreurs.append("priorité invalide")
    if not re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", fiche.get("id", "")): erreurs.append("id non conforme au nommage")

    rendu = fiche.get("rendu", {})
    if rendu.get("spriteJoueur") != "existant": erreurs.append("rendu.spriteJoueur doit valoir 'existant'")
    if rendu.get("poseJoueur") not in POSES: erreurs.append(f"poseJoueur invalide : {rendu.get('poseJoueur')}")
    if rendu.get("forme") not in FORMES: erreurs.append(f"forme invalide : {rendu.get('forme')}")
    if rendu.get("sourceSprite") not in SOURCES: erreurs.append(f"sourceSprite invalide : {rendu.get('sourceSprite')}")
    if not (0.5 <= float(rendu.get("echelle", 0)) <= 1.8): erreurs.append("rendu.echelle hors bornes 0,5–1,8")
    if "http" in str(rendu.get("licence", "")): erreurs.append("URL interdite dans rendu.licence (la mettre dans provenance)")
    for nom, (x, y) in rendu.get("ancres", {}).items():
        if not (-110 <= x <= 110 and -140 <= y <= 12):
            erreurs.append(f"ancrage {nom} hors bornes v139 : [{x}, {y}]")

    prov = fiche.get("provenance", {})
    for champ in ("type", "auteur", "source", "licence", "dateVerification", "decision"):
        if not prov.get(champ): erreurs.append(f"provenance incomplète : {champ}")
    licence = str(prov.get("licence", ""))
    if any(mot in licence for mot in LICENCES_REFUSEES):
        erreurs.append(f"licence refusée par le contrat : {licence}")
    if "BY-SA" in licence and prov.get("decision") != "accepte":
        avertissements.append("CC BY-SA : validation au cas par cas par Micaël requise")

    canvas = fiche.get("canvasCanonique", [0, 0]); facteur = fiche.get("facteurSource", 1)
    attendu = (int(canvas[0] * facteur), int(canvas[1] * facteur))
    fichiers = {}
    for direction, bloc in fiche.get("fichiersParDirection", {}).items():
        for role, nom in bloc.items():
            if nom: fichiers[f"{direction}/{role}"] = nom
    for role, nom in fiche.get("fichiers", {}).items():
        if nom and not any(nom == v for v in fichiers.values()): fichiers[role] = nom

    for role, nom in sorted(fichiers.items()):
        if not NAME_RE.fullmatch(nom): erreurs.append(f"nom de fichier non conforme : {nom}")
        f = base / nom
        if not f.exists():
            erreurs.append(f"fichier manquant ({role}) : {nom}"); continue
        mesures[nom] = {"octets": f.stat().st_size}
        if nom.endswith(".png") and "apercu" not in nom:
            with Image.open(f) as img:
                mesures[nom]["dimensions"] = list(img.size); mesures[nom]["mode"] = img.mode
                if img.size != attendu:
                    erreurs.append(f"{nom} : dimensions {img.size} ≠ canvas×facteur {attendu}")
                if "A" not in img.getbands():
                    erreurs.append(f"{nom} : pas de canal alpha")
                else:
                    alpha = img.getchannel("A")
                    coins = [alpha.getpixel(p) for p in [(0, 0), (img.width-1, 0), (0, img.height-1), (img.width-1, img.height-1)]]
                    if any(c > 0 for c in coins): erreurs.append(f"{nom} : pixels alpha parasites aux coins {coins}")
                    if alpha.getextrema()[1] == 0: erreurs.append(f"{nom} : image entièrement transparente")

    rapport = {"fiche": str(path), "id": fiche.get("id"), "statut": fiche.get("statut"),
               "erreurs": erreurs, "avertissements": avertissements, "mesures": mesures,
               "valide": not erreurs}
    print(json.dumps(rapport, ensure_ascii=False, indent=2))
    if args.rapport: pathlib.Path(args.rapport).write_text(json.dumps(rapport, ensure_ascii=False, indent=2), encoding="utf-8")
    return 0 if not erreurs else 1

if __name__ == "__main__":
    sys.exit(main())
