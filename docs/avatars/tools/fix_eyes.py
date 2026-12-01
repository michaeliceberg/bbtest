# Переставляет блики в зрачках гуся-ученика: из верхне-левого угла в центр зрачка → взгляд «на зрителя».
#   python3 docs/avatars/tools/fix_eyes.py   (читает docs/avatars/raw/body-student-orig.jpg, пишет body-student.jpg)
from PIL import Image, ImageDraw, ImageFilter
import numpy as np
SRC, DST = 'docs/avatars/raw/body-student-orig.jpg', 'docs/avatars/raw/body-student.jpg'
# (центр блика, радиус блика, центр зрачка, полуширина, полувысота) — в пикселях исходника 1024×1024
EYES = [((403, 314), 7, (415, 332), 23, 33), ((565, 308), 9, (580, 327), 30, 43)]
im = Image.open(SRC).convert('RGB')
S = 4
big = im.resize((im.width * S, im.height * S), Image.LANCZOS)
d = ImageDraw.Draw(big)
for (hx, hy), r, (px, py), pw, ph in EYES:
    # 1) закрашиваем старый блик цветом зрачка (берём самый тёмный средний цвет рядом)
    crop = np.array(im.crop((px - 10, py - 10, px + 10, py + 10))).reshape(-1, 3)
    dark = tuple(int(v) for v in crop[np.argsort(crop.sum(axis=1))[:30]].mean(axis=0))
    d.ellipse(((hx - r - 3) * S, (hy - r - 3) * S, (hx + r + 3) * S, (hy + r + 3) * S), fill=dark)
    # 2) новый блик — по центру зрачка, почти по центру (чуть выше середины)
    cx, cy = px, py - int(ph * 0.08)
    d.ellipse(((cx - r) * S, (cy - r) * S, (cx + r) * S, (cy + r) * S), fill=(250, 250, 250))
out = big.resize(im.size, Image.LANCZOS)
out.save(DST, quality=96)
print('ok')
