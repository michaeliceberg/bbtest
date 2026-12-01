# Базовое тело аватарки из головы гуся-ученика (docs/avatars/raw/body-student.jpg, Leonardo, пурпурный фон).
# Шея у картинки длинная, поэтому вырезаем из неё полоску CUT (шея почти прямая — шов незаметен) и сдвигаем низ по горизонтали, чтобы края сошлись.
# Результат: public/avatar-parts/body/student.webp (холст 512×512). Якоря для fit_part.py считает cv() там же — формулы совпадают.
#   python3 docs/avatars/tools/make_body2.py
from PIL import Image, ImageDraw, ImageFilter
import numpy as np
SRC = 'docs/avatars/raw/body-student.jpg'
CUT = (540, 760)          # вырезаемая полоска шеи (по y исходника)
K, OX, OY = 0.62, 56, 100 # масштаб и положение на холсте: canvas(x,y) = ((x-160)*K+OX, (y-55)*K+OY) после склейки
src = Image.open(SRC).convert('RGB')
W, H = src.size
work = src.copy()
for pt in [(2, 2), (W - 3, 2), (2, H - 3), (W - 3, H - 3)]:
    if work.getpixel(pt) != (1, 254, 1): ImageDraw.floodfill(work, pt, (1, 254, 1), thresh=110)
bg = np.all(np.array(work) == (1, 254, 1), axis=-1)
corner = np.median(np.array([src.getpixel(p) for p in [(2, 2), (W - 3, 2), (2, H - 3), (W - 3, H - 3)]]), axis=0)
bg |= np.abs(np.array(src).astype(int) - corner).sum(axis=-1) < 60
alpha = Image.fromarray(np.where(bg, 0, 255).astype('uint8')).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.7))
im = src.convert('RGBA'); im.putalpha(alpha)
a = np.array(alpha)
def span(y, c=560):
    # непрерывная полоса непрозрачных пикселей вокруг центра шеи (бант косынки справа в неё не попадает, если между ним и шеей есть разрыв)
    row = a[y] > 128
    x0 = c if row[c] else int(np.where(row[380:900])[0][0]) + 380
    l = x0
    while l > 0 and row[l - 1]: l -= 1
    r = x0
    while r < W - 1 and row[r + 1]: r += 1
    return l, r
l1, r1 = span(CUT[0] - 1); l2, r2 = span(CUT[1])
dx = round(((l1 + r1) - (l2 + r2)) / 2)       # совмещаем середины шеи
top = im.crop((0, 0, W, CUT[0]))
bot = im.crop((0, CUT[1], W, H))
joined = Image.new('RGBA', (W + abs(dx), CUT[0] + (H - CUT[1])), (0, 0, 0, 0))
joined.alpha_composite(top, (max(0, -dx) if dx < 0 else 0, 0))
joined.alpha_composite(bot, (dx if dx > 0 else 0, CUT[0]))
print('neck dx', dx, 'widths', r1 - l1, r2 - l2)
joined = joined.resize((int(joined.width * K), int(joined.height * K)), Image.LANCZOS)
canvas = Image.new('RGBA', (512, 512), (0, 0, 0, 0))
canvas.alpha_composite(joined, (int(OX - 160 * K), int(OY - 55 * K)))
canvas.save('public/avatar-parts/body/student.webp', quality=92)
