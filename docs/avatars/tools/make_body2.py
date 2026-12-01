# Базовое тело аватарки из головы гуся-ученика (docs/avatars/raw/body-student-orig.jpg, Leonardo, пурпурный фон).
# Шея у гуся длинная и остаётся целой (2026-12-01: укорачивать нельзя — получается утка; косынка с бантом тоже должна влезать целиком).
# Поэтому голова на холсте мельче: K=0.47.
# Результат: public/avatar-parts/body/student.webp (холст 512×512). Якоря для fit_part.py считает cv() там же — формулы совпадают.
#   python3 docs/avatars/tools/make_body2.py
from PIL import Image, ImageDraw, ImageFilter
import numpy as np
SRC = 'docs/avatars/raw/body-student-orig.jpg'  # исходник как нарисовал Leonardo: взгляд не правим (решение 2026-12-01)
K, OX, OY = 0.47, 96, 98  # масштаб и положение на холсте: canvas(x,y) = ((x-160)*K+OX, (y-55)*K+OY)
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
joined = im
joined = joined.resize((int(joined.width * K), int(joined.height * K)), Image.LANCZOS)
canvas = Image.new('RGBA', (512, 512), (0, 0, 0, 0))
canvas.alpha_composite(joined, (int(OX - 160 * K), int(OY - 55 * K)))
canvas.save('public/avatar-parts/body/student.webp', quality=92)

# Вариант без хохолка: с короной/шапкой хохолок не должен торчать из-под неё (стираем всё выше макушки)
TUFT = (380, 30, 720, 118)
im2 = im.copy(); a2 = np.array(im2.getchannel('A')); a2[TUFT[1]:TUFT[3], TUFT[0]:TUFT[2]] = 0; im2.putalpha(Image.fromarray(a2))
j2 = im2.resize((int(im2.width * K), int(im2.height * K)), Image.LANCZOS)
c2 = Image.new('RGBA', (512, 512), (0, 0, 0, 0)); c2.alpha_composite(j2, (int(OX - 160 * K), int(OY - 55 * K)))
c2.save('public/avatar-parts/body-bald/student.webp', quality=92)
