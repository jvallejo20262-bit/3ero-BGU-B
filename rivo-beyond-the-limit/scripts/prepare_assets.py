"""Prepara recursos a partir de las fotos ORIGINALES de RIVO (sin alterar los envases).
- Recorta cada envase con GrabCut (solo se quita el fondo, el envase queda intacto).
- Extrae el logotipo RIVO NUTRITION como PNG transparente (blanco y original).
- Recorta la silueta del atleta del póster oficial de Ecuador.
"""
import cv2, numpy as np
from PIL import Image

SRC = "assets/source/"
OUT = "public/img/"

def cutout(name, rect, out):
    img = cv2.imread(SRC + name)
    mask = np.zeros(img.shape[:2], np.uint8)
    bgd, fgd = np.zeros((1, 65), np.float64), np.zeros((1, 65), np.float64)
    cv2.grabCut(img, mask, rect, bgd, fgd, 8, cv2.GC_INIT_WITH_RECT)
    m = np.where((mask == 1) | (mask == 3), 255, 0).astype(np.uint8)
    # quedarnos con el componente principal y rellenar huecos internos
    n, lab, stats, _ = cv2.connectedComponentsWithStats(m)
    big = 1 + np.argmax(stats[1:, cv2.CC_STAT_AREA])
    m = np.where(lab == big, 255, 0).astype(np.uint8)
    cnts, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    m = np.zeros_like(m); cv2.drawContours(m, cnts, -1, 255, -1)
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
    m = cv2.erode(m, np.ones((3, 3), np.uint8))
    m = cv2.GaussianBlur(m, (5, 5), 0)  # borde suave anti-alias
    rgba = cv2.cvtColor(img, cv2.COLOR_BGR2BGRA); rgba[:, :, 3] = m
    x, y, w, h = cv2.boundingRect((m > 10).astype(np.uint8))
    cv2.imwrite(OUT + out, rgba[y:y + h, x:x + w])
    print(out, w, h)

cutout("kallpa-front.jpg", (296, 205, 474, 800), "kallpa.png")
cutout("pacha-front.jpg", (176, 192, 832, 818), "pacha.png")

# Logo: texto gris oscuro sobre gris claro -> alpha por luminancia
im = Image.open(SRC + "kallpa-front.jpg").convert("L")
crop_im = im.crop((400, 1150, 680, 1265))
crop_im = crop_im.resize((crop_im.width * 4, crop_im.height * 4), Image.LANCZOS)  # alta calidad
crop = np.array(crop_im).astype(np.float32)
bg, ink = 230.0, 60.0
a = np.clip((bg - crop) / (bg - ink), 0, 1)
a = a * a * (3 - 2 * a)  # bordes más definidos (smoothstep)
ys, xs = np.where(a > 0.15)
a = a[ys.min() - 12: ys.max() + 13, xs.min() - 12: xs.max() + 13]
for col, fn in [((255, 255, 255), "logo-white.png"), ((58, 58, 60), "logo-dark.png")]:
    out = np.zeros(a.shape + (4,), np.uint8); out[..., :3] = col; out[..., 3] = (a * 255).astype(np.uint8)
    big = Image.fromarray(out, "RGBA")
    big.save(OUT + fn); print(fn, big.size)

# Atleta del póster oficial (sin textos)
p = Image.open(SRC + "ecuador-poster.png").convert("RGB")
p.crop((0, 690, 1086, 1200)).save(OUT + "athlete-wide.jpg", quality=95)
p.crop((170, 700, 640, 1200)).save(OUT + "athlete-close.jpg", quality=95)
# Grano de película (textura de ruido)
rng = np.random.default_rng(3)
n = (rng.standard_normal((512, 512)) * 40 + 128).clip(0, 255).astype(np.uint8)
Image.fromarray(n, "L").save(OUT + "grain.png")
print("ok")
