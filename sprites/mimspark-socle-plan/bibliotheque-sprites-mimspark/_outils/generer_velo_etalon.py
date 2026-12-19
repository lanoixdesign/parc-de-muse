#!/usr/bin/env python3
"""Vélo de ville étalon MimsPark — création procédurale propre, reproductible.

Canvas canonique 224x192, maître PNG transparent 2x (448x384), ancre [112,176].
Couches arrière/avant même canvas/même ancre, SE (avant vers la droite) et SO (miroir contrôlé).
Aucun personnage n'est dessiné : le sprite joueur existant se place entre les couches.
"""
import json, math, pathlib
from PIL import Image, ImageDraw, ImageFilter, ImageFont

SS = 8                      # supersampling par rapport aux coordonnées canoniques
W, H = 224, 192             # canvas canonique
MASTER = 2                  # facteur source livré
OUT = pathlib.Path(__file__).resolve().parent.parent / "04-vehicules/deux-roues/vehicule-velo-ville"
OUT.mkdir(parents=True, exist_ok=True)

OUTLINE = (38, 50, 56, 255)
TIRE = (43, 47, 54, 255)
RIM = (217, 226, 232, 255)
SPOKE = (174, 187, 196, 220)
METAL = (120, 135, 145, 255)
BROWN = (138, 90, 51, 255)
BROWN_D = (105, 66, 36, 255)
CREAM = (250, 243, 224, 255)
WICKER = (196, 141, 82, 255)
WICKER_D = (155, 104, 55, 255)

# Géométrie canonique mesurée (origine coin haut-gauche, ancre sol [112,176])
REAR = (76, 153); FRONT = (148, 153); R = 23
BB = (108, 145); SEAT_TOP = (94, 116); HEAD_TOP = (140, 112); HEAD_BOT = (143, 121)
SADDLE = (92, 112); GRIP = (142, 107)

def canvas():
    return Image.new("RGBA", (W * SS, H * SS), (0, 0, 0, 0))

def P(p): return (p[0] * SS, p[1] * SS)

def line(d, pts, width, color, outline=True):
    pts = [P(p) for p in pts]
    if outline:
        d.line(pts, fill=OUTLINE, width=int((width + 2.4) * SS), joint="curve")
        for p in pts:
            r = (width + 2.4) * SS / 2
            d.ellipse([p[0]-r, p[1]-r, p[0]+r, p[1]+r], fill=OUTLINE)
    d.line(pts, fill=color, width=int(width * SS), joint="curve")
    for p in pts:
        r = width * SS / 2
        d.ellipse([p[0]-r, p[1]-r, p[0]+r, p[1]+r], fill=color)

def curve(p0, p1, p2, n=24):
    return [((1-t)**2*p0[0] + 2*(1-t)*t*p1[0] + t*t*p2[0],
             (1-t)**2*p0[1] + 2*(1-t)*t*p1[1] + t*t*p2[1]) for t in [i/n for i in range(n+1)]]

def ellipse(d, center, rx, ry, fill=None, outline=None, width=1):
    box = [(center[0]-rx)*SS, (center[1]-ry)*SS, (center[0]+rx)*SS, (center[1]+ry)*SS]
    d.ellipse(box, fill=fill, outline=outline, width=int(width*SS) if outline else 1)

def polygon(d, pts, fill, outline=OUTLINE, width=1.6):
    d.polygon([P(p) for p in pts], fill=fill)
    d.line([P(p) for p in pts] + [P(pts[0])], fill=outline, width=int(width*SS), joint="curve")

def arc(d, center, r, start, end, width, color):
    box = [(center[0]-r)*SS, (center[1]-r)*SS, (center[0]+r)*SS, (center[1]+r)*SS]
    d.arc(box, start, end, fill=OUTLINE, width=int((width+2.2)*SS))
    d.arc(box, start, end, fill=color, width=int(width*SS))

def wheel(d, c):
    ellipse(d, c, R, R, outline=TIRE, width=5.2)
    ellipse(d, c, R-3.4, R-3.4, outline=RIM, width=1.7)
    for a in range(0, 360, 30):
        x = c[0] + (R-4.2) * math.cos(math.radians(a)); y = c[1] + (R-4.2) * math.sin(math.radians(a))
        d.line([P(c), P((x, y))], fill=SPOKE, width=max(1, int(0.65*SS)))
    ellipse(d, c, 3.2, 3.2, fill=METAL, outline=OUTLINE, width=1.2)

def shade(hexcolor, f):
    h = hexcolor.lstrip('#'); rgb = tuple(int(h[i:i+2], 16) for i in (0, 2, 4))
    return tuple(max(0, min(255, int(v*f))) for v in rgb) + (255,)

def render(frame_hex="#12b5b0"):
    frame = shade(frame_hex, 1.0); frame_d = shade(frame_hex, 0.72); frame_l = shade(frame_hex, 1.18)
    rear, front, mask = canvas(), canvas(), canvas()
    dr, df, dm = ImageDraw.Draw(rear), ImageDraw.Draw(front), ImageDraw.Draw(mask)

    # --- Couche arrière : roue arrière, cadre, selle, porte-bagages, transmission
    line(dr, [(90, 147), (72, 174)], 1.8, METAL)                     # béquille, derrière la roue
    wheel(dr, REAR)
    arc(dr, REAR, R+3.2, 168, 372, 3.6, frame)                       # garde-boue arrière
    line(dr, [BB, REAR], 2.6, frame_d)                               # base
    line(dr, [SEAT_TOP, REAR], 2.6, frame_d)                         # hauban
    line(dr, [BB, SEAT_TOP], 4.4, frame)                             # tube de selle
    line(dr, curve(HEAD_BOT, (124, 142), BB), 5.0, frame)            # tube diagonal bas (step-through)
    line(dr, curve(HEAD_TOP, (120, 122), (100, 130)), 3.4, frame_l) # renfort
    line(dr, [(58, 125), (94, 123)], 2.4, METAL)                     # porte-bagages
    line(dr, [(62, 125), REAR], 1.7, METAL, outline=False)
    line(dr, [(90, 124), (88, 140)], 1.7, METAL, outline=False)
    line(dr, [SEAT_TOP, (92, 111)], 2.6, METAL)                      # tige de selle
    polygon(dr, [(81, 111), (92, 108), (104, 110.5), (98, 114.5), (84, 114.5)], BROWN)  # selle
    polygon(dr, [(76, 149), (104, 139), (114, 143), (110, 152), (82, 156)], CREAM)      # pare-chaîne
    ellipse(dr, BB, 7, 7, fill=METAL, outline=OUTLINE, width=1.4)    # plateau
    line(dr, [(100, 137), BB, (116, 153)], 2.6, OUTLINE, outline=False)                 # manivelles
    line(dr, [(94, 136), (105, 136)], 3.0, OUTLINE, outline=False)                      # pédale loin
    line(dr, [(111, 154), (122, 154)], 3.0, OUTLINE, outline=False)                     # pédale proche

    # --- Couche avant : roue avant, fourche, guidon, panier, phare
    wheel(df, FRONT)
    arc(df, FRONT, R+3.2, 180, 378, 3.6, frame)                      # garde-boue avant
    line(df, [HEAD_BOT, FRONT], 4.2, frame)                          # fourche
    line(df, [HEAD_TOP, HEAD_BOT], 5.2, frame_d)                     # tube de direction
    line(df, [HEAD_TOP, (140, 106)], 3.0, METAL)                     # potence
    line(df, curve((150, 111), (142, 104), (131, 104.5)), 2.8, METAL)  # guidon cintré
    line(df, [(131, 104.5), (138, 105.5)], 4.2, BROWN)               # poignée
    ellipse(df, (143, 103), 2.6, 2.2, fill=(255, 196, 64, 255), outline=OUTLINE, width=1.0)  # sonnette
    line(df, curve((139, 106), (146, 118), (145, 132)), 0.9, OUTLINE, outline=False)        # câble
    polygon(df, [(150, 115), (177, 119), (172, 141), (153, 139)], WICKER)                    # panier
    for i in range(4):
        y = 121 + i * 5
        line(df, [(151 + i*0.6, y), (175 - i*1.1, y + 3.4)], 1.1, WICKER_D, outline=False)
    for i in range(4):
        x = 156 + i * 5.4
        line(df, [(x, 117 + i*0.8), (x - 1.6, 140)], 1.1, WICKER_D, outline=False)
    line(df, [(149, 114), (178, 118)], 3.2, BROWN_D)                 # bord du panier
    ellipse(df, (147, 117), 3.6, 4.2, fill=(255, 224, 130, 255), outline=OUTLINE, width=1.2)  # phare

    # --- Masque couleur : zones primaires recolorables (cadre + garde-boue)
    white = (255, 255, 255, 255)
    line(dm, [BB, SEAT_TOP], 4.4, white, outline=False)
    line(dm, curve(HEAD_BOT, (124, 142), BB), 5.0, white, outline=False)
    line(dm, curve(HEAD_TOP, (120, 122), (100, 130)), 3.4, white, outline=False)
    line(dm, [BB, REAR], 2.6, white, outline=False)
    line(dm, [SEAT_TOP, REAR], 2.6, white, outline=False)
    line(dm, [HEAD_BOT, FRONT], 4.2, white, outline=False)
    for c in (REAR, FRONT):
        box = [(c[0]-R-3.2)*SS, (c[1]-R-3.2)*SS, (c[0]+R+3.2)*SS, (c[1]+R+3.2)*SS]
        dm.arc(box, 168, 378, fill=white, width=int(3.6*SS))

    def finish(img):
        return img.resize((W*MASTER, H*MASTER), Image.LANCZOS)
    return finish(rear), finish(front), finish(mask)

def shadow():
    img = Image.new("RGBA", (W*SS, H*SS), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    d.ellipse([46*SS, 164*SS, 180*SS, 182*SS], fill=(30, 40, 45, 78))
    img = img.filter(ImageFilter.GaussianBlur(3*SS))
    return img.resize((W*MASTER, H*MASTER), Image.LANCZOS)

def composed(frame_hex="#12b5b0", with_shadow=True):
    rear, front, _ = render(frame_hex)
    img = Image.new("RGBA", rear.size, (0, 0, 0, 0))
    if with_shadow: img.alpha_composite(shadow())
    img.alpha_composite(rear); img.alpha_composite(front)
    return img

if __name__ == "__main__":
    rear, front, mask = render()
    ombre = shadow()
    for direction, flip in (("se", False), ("so", True)):
        for name, img in (("arriere", rear), ("avant", front), ("ombre", ombre), ("masque-couleur", mask)):
            out = img.transpose(Image.FLIP_LEFT_RIGHT) if flip else img
            out.save(OUT / f"vehicule-velo-ville__{direction}__{name}.png")
    # Planche variantes couleur (aperçu ; livraison = base + masque)
    colors = [("#ff8a1e", "orange"), ("#7c4dff", "violet"), ("#12b5b0", "turquoise"),
              ("#43c94c", "vert"), ("#e63b3b", "rouge"), ("#2f7fe0", "bleu")]
    sheet = Image.new("RGBA", (448*3, 384*2), (247, 248, 246, 255))
    try: font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 26)
    except Exception: font = ImageFont.load_default()
    d = ImageDraw.Draw(sheet)
    for i, (hexcol, label) in enumerate(colors):
        x, y = (i % 3) * 448, (i // 3) * 384
        sheet.alpha_composite(composed(hexcol), (x, y))
        d.text((x + 18, y + 14), label, fill=(38, 50, 56, 255), font=font)
    sheet.save(OUT / "vehicule-velo-ville__se__apercu-variantes.png")
    print("couches et variantes écrites dans", OUT)
