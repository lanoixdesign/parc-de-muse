#!/usr/bin/env python3
"""Superposition réelle personnage existant + vélo étalon SE/SO.

Implémente la recette conduire v139 du jeu (iso.html du dépôt
lanoixdesign/parc-de-muse) : le sprite joueur existant (frame debout
se, canvas 160x272) est découpé en pièces (cuisseLoin, tibiaLoin,
brasLoin, torse, cuisseProche, tibiaProche, brasProche) dont les
articulations sont placées sur les ancrages mesurés du vélo.
Ordre de dessin : ombre, couche arrière, membres éloignés, corps,
couche avant. SO = miroir contrôlé (sens -1 du jeu).
Aucun personnage de remplacement : sans frame réelle, rien n'est produit.
"""
import argparse
import json
import math
import pathlib

from PIL import Image, ImageDraw

# Polygones et articulations source v139 (canvas sprite 160x272, frame se)
PIECES = {
    "torse": [[52, 0], [132, 0], [132, 150], [58, 150], [58, 70], [48, 40]],
    "brasProche": [[34, 68], [62, 72], [60, 140], [52, 168], [36, 166], [30, 105]],
    "brasLoin": [[104, 70], [126, 78], [124, 150], [112, 166], [102, 140]],
    "cuisseProche": [[52, 132], [86, 138], [82, 205], [54, 205]],
    "tibiaProche": [[46, 188], [90, 188], [92, 272], [44, 272]],
    "cuisseLoin": [[84, 132], [116, 136], [112, 205], [86, 205]],
    "tibiaLoin": [[82, 188], [120, 188], [128, 272], [82, 272]],
}
ARTICULATIONS = {
    "torse": ([82, 140], [82, 40]),
    "brasProche": ([52, 76], [50, 158]),
    "brasLoin": ([112, 76], [114, 156]),
    "cuisseProche": ([68, 140], [68, 198]),
    "tibiaProche": ([68, 198], [66, 254]),
    "cuisseLoin": ([98, 140], [98, 198]),
    "tibiaLoin": ([98, 198], [104, 254]),
}

CANVAS = (224, 192)      # canonique vélo
ANCRE = (112, 176)       # ancre sol canonique
ECHELLE = 4              # rendu capture : 4x le canonique


def recette_conduire(ancres, inclinaison=34):
    """Pièces (nom, jointDst, cibleDst, largeur, phase) en unités locales."""
    hanche = ancres["hanches"]
    main = ancres["guidon"]
    pedalier = ancres["pedalier"]
    # Solveur v139, phase 0, pédalage : angle 0.6, rayon 10
    pied_proche = [pedalier[0] + math.cos(0.6) * 10,
                   pedalier[1] + math.sin(0.6) * 10]
    pied_loin = [pedalier[0] + math.cos(0.6 + math.pi) * 10,
                 pedalier[1] + math.sin(0.6 + math.pi) * 10]
    genou_proche = [hanche[0] + 37 + math.cos(0.6) * 3,
                    hanche[1] + 20 + math.sin(0.6) * 3]
    genou_loin = [hanche[0] + 31 + math.cos(0.6 + math.pi) * 3,
                  hanche[1] + 23 + math.sin(0.6 + math.pi) * 3]
    k = 0.43  # 272 px sprite -> ~117 unités locales
    torse_cible = [hanche[0] - math.sin(math.radians(inclinaison)) * 100 * k,
                   hanche[1] + math.cos(math.radians(inclinaison)) * 100 * k]
    return [
        ("cuisseLoin", [hanche[0] + 6, hanche[1] + 2], genou_loin, 0.85, "loin"),
        ("tibiaLoin", genou_loin, pied_loin, 0.85, "loin"),
        ("brasLoin", [hanche[0] + 17, hanche[1] - 24],
         [main[0] - 2, main[1] + 1], 0.7, "loin"),
        ("torse", hanche, torse_cible, 0.88, "corps"),
        ("cuisseProche", [hanche[0] + 2, hanche[1] + 3], genou_proche, 0.85, "corps"),
        ("tibiaProche", genou_proche, pied_proche, 0.85, "corps"),
        ("brasProche", [hanche[0] + 11, hanche[1] - 26], main, 0.78, "corps"),
    ], {"piedProche": pied_proche, "piedLoin": pied_loin,
        "genouProche": genou_proche, "genouLoin": genou_loin}


def dessiner_piece(base, source, nom, joint_dst, cible_dst, largeur):
    """Équivalent PIL de dessinerPieceSprite139 (clip + affine)."""
    js, cs = ARTICULATIONS[nom]
    if nom == "torse":
        cs = [js[0], js[1] + 100]  # pieceFixe v139
    v0 = (cs[0] - js[0], cs[1] - js[1])
    v1 = (cible_dst[0] - joint_dst[0], cible_dst[1] - joint_dst[1])
    l0 = math.hypot(*v0) or 1
    l1 = math.hypot(*v1) or 1
    angle = math.atan2(v1[1], v1[0]) - math.atan2(v0[1], v0[0])
    ech = l1 / l0
    # M = R(angle) * diag(ech*largeur, ech)
    ca, sa = math.cos(angle), math.sin(angle)
    m = ((ca * ech * largeur, -sa * ech), (sa * ech * largeur, ca * ech))
    det = m[0][0] * m[1][1] - m[0][1] * m[1][0]
    inv = ((m[1][1] / det, -m[0][1] / det), (-m[1][0] / det, m[0][0] / det))
    jd = (joint_dst[0] + ANCRE[0], joint_dst[1] + ANCRE[1])
    # p_src = js + inv * (p_out/ECHELLE - jd)
    a, b = inv[0][0] / ECHELLE, inv[0][1] / ECHELLE
    d, e = inv[1][0] / ECHELLE, inv[1][1] / ECHELLE
    c = js[0] - (inv[0][0] * jd[0] + inv[0][1] * jd[1])
    f = js[1] - (inv[1][0] * jd[0] + inv[1][1] * jd[1])
    masque = Image.new("L", source.size, 0)
    ImageDraw.Draw(masque).polygon([tuple(p) for p in PIECES[nom]], fill=255)
    piece = source.copy()
    if nom in ("cuisseLoin", "cuisseProche"):
        # La main pendante de la frame debout tombe dans le polygone de
        # cuisse v139 : sans nettoyage, une main fantôme paraît sous la
        # cuisse sur la selle. On retire les pixels couleur peau de la
        # pièce jambe (le jean et les chaussures ne sont pas concernés).
        px = piece.load()
        for y in range(piece.height):
            for x in range(piece.width):
                rouge, vert, bleu, alpha = px[x, y]
                if alpha and rouge > 110 and rouge > vert > bleu \
                        and rouge > bleu + 25:
                    px[x, y] = (rouge, vert, bleu, 0)
    piece.putalpha(Image.composite(piece.getchannel("A"),
                                   Image.new("L", source.size, 0), masque))
    taille = (CANVAS[0] * ECHELLE, CANVAS[1] * ECHELLE)
    rendue = piece.transform(taille, Image.AFFINE, (a, b, c, d, e, f),
                             resample=Image.BICUBIC)
    base.alpha_composite(rendue)


def composer(frame_path, dossier_velo, fiche):
    source = Image.open(frame_path).convert("RGBA")
    if source.size != (160, 272):
        raise SystemExit(f"frame {source.size}, canvas 160x272 attendu (meta-joueurs)")
    ancres = fiche["rendu"]["ancresParDirection"]["se"]
    pieces, articulations = recette_conduire(
        ancres, fiche["rendu"]["parametres"]["inclinaisonTorse"])
    taille = (CANVAS[0] * ECHELLE, CANVAS[1] * ECHELLE)
    capture = Image.new("RGBA", taille, (0, 0, 0, 0))
    for couche in ("ombre", "arriere"):
        img = Image.open(dossier_velo /
                         f"vehicule-velo-ville__se__{couche}.png").convert("RGBA")
        capture.alpha_composite(img.resize(taille, Image.LANCZOS))
    for phase in ("loin", "corps"):
        for nom, jd, cd, largeur, ph in pieces:
            if ph == phase:
                dessiner_piece(capture, source, nom, jd, cd, largeur)
    avant = Image.open(dossier_velo /
                       "vehicule-velo-ville__se__avant.png").convert("RGBA")
    capture.alpha_composite(avant.resize(taille, Image.LANCZOS))
    return capture, articulations


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--frame", required=True,
                    help="frame debout se du personnage existant (160x272)")
    ap.add_argument("--dossier-velo", required=True)
    args = ap.parse_args()
    dossier = pathlib.Path(args.dossier_velo)
    fiche = json.loads((dossier / "vehicule-velo-ville.json")
                       .read_text(encoding="utf-8"))
    se, articulations = composer(args.frame, dossier, fiche)
    so = se.transpose(Image.FLIP_LEFT_RIGHT)  # sens -1, miroir contrôlé
    se.save(dossier / "vehicule-velo-ville__se__apercu-superpose.png")
    so.save(dossier / "vehicule-velo-ville__so__apercu-superpose.png")
    # Planche de validation SE + SO sur fond clair, tuile iso 128x64 repérée
    planche = Image.new("RGB", (se.width * 2 + 24, se.height + 16),
                        (238, 246, 238))
    for i, img in enumerate((se, so)):
        x = 8 + i * (se.width + 8)
        fond = Image.new("RGBA", se.size, (214, 235, 205, 255))
        d = ImageDraw.Draw(fond)
        cx, cy = ANCRE[0] * ECHELLE, ANCRE[1] * ECHELLE
        d.polygon([(cx, cy - 32 * ECHELLE), (cx + 64 * ECHELLE, cy),
                   (cx, cy + 32 * ECHELLE), (cx - 64 * ECHELLE, cy)],
                  outline=(90, 140, 90, 255), width=3)
        fond.alpha_composite(img)
        planche.paste(fond.convert("RGB"), (x, 8))
    planche.save(dossier / "vehicule-velo-ville__apercu-superpose-planche.png")
    print(json.dumps({"articulations": articulations,
                      "captures": ["se", "so", "planche"]}, indent=1))


if __name__ == "__main__":
    main()
