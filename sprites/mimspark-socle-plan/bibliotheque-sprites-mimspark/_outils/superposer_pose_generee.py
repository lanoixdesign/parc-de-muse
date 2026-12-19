#!/usr/bin/env python3
"""Superpose une pose générée du personnage existant entre les couches vélo.

Méthode demandée par Micaël le 19 décembre 2026 : générer d'abord l'homme
existant en position vélo (identité et vêtements de la frame de référence),
puis le superposer entier entre couche arrière et couche avant, au lieu de
découper la frame debout en pièces. Fond magenta retiré par chroma key,
alignement sur les ancrages mesurés (hanches/selle, mains/guidon, pieds/pédales).
"""
import argparse
import pathlib

from PIL import Image, ImageDraw

CANVAS = (224, 192)
ANCRE = (112, 176)
ECHELLE = 4


def detourer_magenta(img):
    img = img.convert("RGBA")
    px = img.load()
    for y in range(img.height):
        for x in range(img.width):
            r, g, b, _ = px[x, y]
            # distance au magenta pur, alpha progressif sur les bords
            d = max(abs(r - 255), abs(g), abs(b - 255))
            alpha = 0 if d < 60 else 255 if d > 140 else int((d - 60) * 255 / 80)
            if alpha and r > 180 and b > 180 and g < min(r, b) - 60:
                # despill : rabattre la frange magenta vers le gris du pixel
                m = min(r, b)
                r, b = m, m
            px[x, y] = (r, g, b, alpha)
    return img


# Ligne de coupe longitudinale de l'homme en position vélo (image 1024x1024),
# du sommet de la tête entre les jambes : tranche fond à gauche (dos, fesses,
# pied éloigné), tranche avant à droite (visage, torse, bras, mains, jambe proche).
COUPE_LONGITUDINALE = [(520, 80), (510, 210), (470, 300), (430, 380),
                       (385, 465), (360, 515), (445, 580), (455, 665),
                       (395, 790), (355, 905), (350, 1024)]


# Jambe éloignée visible (cuisse relevée, tibia, chaussure arrière) :
# elle passe de l'autre côté du vélo, donc entièrement dans la tranche fond,
# pendant que la jambe proche reste dans la tranche avant. Les deux jambes
# ne sont jamais du même côté du vélo.
JAMBE_ELOIGNEE = [(420, 480), (545, 505), (600, 545), (595, 590),
                  (520, 625), (480, 690), (490, 770), (455, 780),
                  (405, 705), (435, 640), (455, 590), (400, 540)]


def tranches(pose):
    """Découpe l'homme en deux tranches dans sa longueur."""
    masque_fond = Image.new("L", pose.size, 0)
    polygone = [(0, 0)] + COUPE_LONGITUDINALE + [(0, pose.height)]
    dessin = ImageDraw.Draw(masque_fond)
    dessin.polygon(polygone, fill=255)
    dessin.polygon(JAMBE_ELOIGNEE, fill=255)
    fond = pose.copy()
    fond.putalpha(Image.composite(pose.getchannel("A"),
                                  Image.new("L", pose.size, 0), masque_fond))
    masque_avant = masque_fond.point(lambda v: 255 - v)
    avant = pose.copy()
    avant.putalpha(Image.composite(pose.getchannel("A"),
                                   Image.new("L", pose.size, 0), masque_avant))
    return fond, avant


def composer(pose_path, dossier, hanches_img, echelle_x, echelle_y, cible,
             en_tranches=False):
    pose = detourer_magenta(Image.open(pose_path))
    taille = (CANVAS[0] * ECHELLE, CANVAS[1] * ECHELLE)
    capture = Image.new("RGBA", taille, (0, 0, 0, 0))

    def couche_velo(nom):
        img = Image.open(dossier /
                         f"vehicule-velo-ville__se__{nom}.png").convert("RGBA")
        capture.alpha_composite(img.resize(taille, Image.LANCZOS))

    def poser(img):
        w = int(img.width * echelle_x * ECHELLE)
        h = int(img.height * echelle_y * ECHELLE)
        x = int((ANCRE[0] + cible[0]) * ECHELLE
                - hanches_img[0] * echelle_x * ECHELLE)
        y = int((ANCRE[1] + cible[1]) * ECHELLE
                - hanches_img[1] * echelle_y * ECHELLE)
        capture.alpha_composite(img.resize((w, h), Image.LANCZOS), (x, y))

    couche_velo("ombre")
    if en_tranches:
        # Assis à califourchon : tranche fond de l'homme, vélo au milieu,
        # tranche avant de l'homme — mains devant le guidon, jambe proche
        # devant le cadre, pied éloigné derrière.
        fond, avant_homme = tranches(pose)
        fond.crop(fond.getchannel("A").getbbox()).save(
            dossier / "homme-court-pose-velo-tranche-fond.png")
        avant_homme.crop(avant_homme.getchannel("A").getbbox()).save(
            dossier / "homme-court-pose-velo-tranche-avant.png")
        poser(fond)
        couche_velo("arriere")
        couche_velo("avant")
        poser(avant_homme)
    else:
        couche_velo("arriere")
        poser(pose)
        couche_velo("avant")
    return capture


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--pose", required=True)
    ap.add_argument("--dossier-velo", required=True)
    ap.add_argument("--hanches-img", nargs=2, type=float, default=[335, 508])
    ap.add_argument("--echelle-x", type=float, default=0.128)
    ap.add_argument("--echelle-y", type=float, default=0.118)
    ap.add_argument("--cible", nargs=2, type=float, default=[-18, -69])
    ap.add_argument("--suffixe", default="v2")
    ap.add_argument("--tranches", action="store_true",
                    help="homme découpé en deux tranches, vélo au milieu")
    args = ap.parse_args()
    dossier = pathlib.Path(args.dossier_velo)
    se = composer(args.pose, dossier, args.hanches_img,
                  args.echelle_x, args.echelle_y, args.cible,
                  en_tranches=args.tranches)
    so = se.transpose(Image.FLIP_LEFT_RIGHT)
    se.save(dossier / f"vehicule-velo-ville__se__apercu-superpose-{args.suffixe}.png")
    so.save(dossier / f"vehicule-velo-ville__so__apercu-superpose-{args.suffixe}.png")
    planche = Image.new("RGB", (se.width * 2 + 24, se.height + 16),
                        (238, 246, 238))
    for i, img in enumerate((se, so)):
        fond = Image.new("RGBA", se.size, (214, 235, 205, 255))
        d = ImageDraw.Draw(fond)
        cx, cy = ANCRE[0] * ECHELLE, ANCRE[1] * ECHELLE
        d.polygon([(cx, cy - 32 * ECHELLE), (cx + 64 * ECHELLE, cy),
                   (cx, cy + 32 * ECHELLE), (cx - 64 * ECHELLE, cy)],
                  outline=(90, 140, 90, 255), width=3)
        fond.alpha_composite(img)
        planche.paste(fond.convert("RGB"), (8 + i * (se.width + 8), 8))
    planche.save(dossier /
                 f"vehicule-velo-ville__apercu-superpose-planche-{args.suffixe}.png")
    print("captures", args.suffixe, "produites")


if __name__ == "__main__":
    main()
