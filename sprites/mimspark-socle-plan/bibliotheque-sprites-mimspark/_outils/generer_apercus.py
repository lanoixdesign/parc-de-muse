#!/usr/bin/env python3
"""Aperçus de contrôle MimsPark (dossier technique §10.2).

Usage :
  python3 generer_apercus.py chemin/vers/fiche.json
  python3 generer_apercus.py fiche.json --personnage frame.png \
      --personnage-ancre 80,264 --personnage-echelle 0.39

Sans fichier personnage existant, aucun personnage de remplacement n'est dessiné :
les aperçus échelle/ancrages affichent la jauge de 112 unités et la mention « à vérifier ».
"""
import argparse, json, pathlib
from PIL import Image, ImageDraw, ImageFont

BG = (247, 248, 246, 255); INK = (38, 50, 56, 255); GRID = (180, 195, 200, 255)
ACCENT = (18, 181, 176, 255); WARN = (214, 90, 40, 255)

def font(size, bold=False):
    name = "DejaVuSans-Bold.ttf" if bold else "DejaVuSans.ttf"
    try: return ImageFont.truetype(f"/usr/share/fonts/truetype/dejavu/{name}", size)
    except Exception: return ImageFont.load_default()

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("fiche")
    ap.add_argument("--personnage"); ap.add_argument("--personnage-ancre", default="80,264")
    ap.add_argument("--personnage-echelle", type=float, default=0.39)
    args = ap.parse_args()
    path = pathlib.Path(args.fiche); base = path.parent
    fiche = json.loads(path.read_text(encoding="utf-8"))
    facteur = fiche["facteurSource"]; ancre = fiche["ancreCanonique"]
    bloc = fiche.get("fichiersParDirection", {}).get("se", fiche["fichiers"])

    def load(role):
        nom = bloc.get(role)
        return Image.open(base / nom).convert("RGBA") if nom and (base / nom).exists() else None

    arriere, avant, ombre = load("arriere"), load("avant"), load("ombre")
    taille = arriere.size
    def compose(personnage=None):
        img = Image.new("RGBA", taille, (0, 0, 0, 0))
        if ombre: img.alpha_composite(ombre)
        img.alpha_composite(arriere)
        if personnage is not None: img.alpha_composite(personnage)
        img.alpha_composite(avant)
        return img

    objet = compose()
    # 1. Objet seul sur fond neutre
    fond = Image.new("RGBA", taille, BG); fond.alpha_composite(objet)
    fond.save(base / f"{fiche['id']}__se__apercu.png")

    # 2. Grille isométrique, empreinte 1x1 (128x64 canonique), ancre
    gw, gh = 896, 640
    grille = Image.new("RGBA", (gw, gh), BG); d = ImageDraw.Draw(grille)
    cx, cy = gw // 2, 430  # centre de la tuile d'empreinte, échelle 2x
    for i in range(-3, 4):
        for j in range(-3, 4):
            x, y = cx + (i - j) * 128, cy + (i + j) * 64
            d.polygon([(x, y-64), (x+128, y), (x, y+64), (x-128, y)], outline=GRID, width=2)
    d.polygon([(cx, cy-64), (cx+128, cy), (cx, cy+64), (cx-128, cy)], outline=ACCENT, width=5)
    grille.alpha_composite(objet, (cx - int(ancre[0]*facteur), cy - int(ancre[1]*facteur)))
    ax, ay = cx, cy
    d.line([(ax-18, ay), (ax+18, ay)], fill=WARN, width=4); d.line([(ax, ay-18), (ax, ay+18)], fill=WARN, width=4)
    d.text((24, 20), f"{fiche['nomFr']} — grille iso, empreinte {fiche['empreinte']}, ancre {ancre}", fill=INK, font=font(24, True))
    grille.save(base / f"{fiche['id']}__se__apercu-grille.png")

    # 3. Échelle : jauge 112 unités (personnage réel à vérifier si non fourni)
    ech = Image.new("RGBA", (920, 520), BG); d = ImageDraw.Draw(ech)
    sol = 450; ech.alpha_composite(objet, (180, sol - int(ancre[1]*facteur)))
    gx = 600; haut = sol - 112 * facteur
    d.line([(gx, sol), (gx, haut)], fill=WARN, width=5)
    for unites, label in ((0, "sol"), (52, "hanches debout −52"), (112, "112 unités ≈ 1,75 m")):
        y = sol - unites * facteur
        d.line([(gx-14, y), (gx+14, y)], fill=WARN, width=4)
        d.text((gx+22, y-14), label, fill=INK, font=font(22))
    d.text((24, 20), "Échelle — jauge de référence, pas un personnage", fill=INK, font=font(28, True))
    if not args.personnage:
        d.text((24, 58), "Personnage existant : à vérifier (frame non fournie ici)", fill=WARN, font=font(24, True))
    ech.save(base / f"{fiche['id']}__se__apercu-echelle.png")

    # 4. Ancrages mesurés + superposition réelle si personnage fourni
    anc = Image.new("RGBA", (980, 520), BG); d = ImageDraw.Draw(anc)
    ox, oy = 180, sol - int(ancre[1]*facteur)
    if args.personnage:
        perso = Image.open(args.personnage).convert("RGBA")
        pa = [float(v) for v in args.personnage_ancre.split(",")]
        nw, nh = int(perso.width * args.personnage_echelle * facteur), int(perso.height * args.personnage_echelle * facteur)
        perso = perso.resize((nw, nh), Image.LANCZOS)
        calque = Image.new("RGBA", taille, (0, 0, 0, 0))
        calque.alpha_composite(perso, (int(ancre[0]*facteur - pa[0]*args.personnage_echelle*facteur),
                                       int(ancre[1]*facteur - pa[1]*args.personnage_echelle*facteur)))
        anc.alpha_composite(compose(calque), (ox, oy))
        titre = "Personnage existant superposé entre les couches"
    else:
        anc.alpha_composite(objet, (ox, oy))
        titre = "Ancrages — superposition personnage réel : à vérifier"
    groupes = {}
    for nom, (lx, ly) in fiche["rendu"]["ancres"].items():
        groupes.setdefault((lx, ly), []).append(nom)
    for (lx, ly), noms in groupes.items():
        x = ox + (ancre[0] + lx) * facteur; y = oy + (ancre[1] + ly) * facteur
        d.ellipse([x-8, y-8, x+8, y+8], fill=WARN, outline=(255, 255, 255, 255), width=3)
        offsets = {"hanches": (-150, -42), "selle": (-170, 8), "guidon": (16, -42), "pedalier": (16, 4)}
        dx, dy = offsets.get(noms[0], (14, -13))
        d.text((x+dx, y+dy), f"{'/'.join(noms)} [{lx},{ly}]", fill=INK, font=font(20, True))
    d.text((24, 20), titre, fill=INK, font=font(25, True))
    anc.save(base / f"{fiche['id']}__se__apercu-ancrages.png")
    if args.personnage:
        anc.save(base / f"{fiche['id']}__se__apercu-personnage.png")

    # 5. Petit format catalogue mobile (largeurs canoniques 64 et 96)
    petit = Image.new("RGBA", (520, 300), BG); d = ImageDraw.Draw(petit)
    for i, largeur in enumerate((64, 96)):
        h = int(objet.height * largeur / fiche["canvasCanonique"][0])
        vignette = objet.resize((largeur, h), Image.LANCZOS)
        x = 60 + i * 230; petit.alpha_composite(vignette, (x, 250 - h))
        d.text((x, 262), f"{largeur} px", fill=INK, font=font(22, True))
    d.text((24, 20), "Petit format catalogue mobile", fill=INK, font=font(28, True))
    petit.save(base / f"{fiche['id']}__se__apercu-petit-format.png")
    print("aperçus générés dans", base)

if __name__ == "__main__":
    main()
