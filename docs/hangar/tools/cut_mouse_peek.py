# Выглядывающая мышка из Leonardo на малиновом фоне → прозрачная WebP. Отдельно от cut_food.py: тот стирает тонкие усы.
# Фон берётся только связный с краем картинки (нос и уши внутри контура не трогаются). Линия-«подоконник» убирается
# слева и справа от мышки (под телом остаётся как контур).
# Запуск: python3 docs/hangar/tools/cut_mouse_peek.py docs/hangar/leonardo/mouse-peek-v2.jpg public/hangar/life/mouse-peek.webp
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

src = Image.open(sys.argv[1]).convert('RGB')
a = np.asarray(src, dtype=float)
bg = np.median(a[:60, :60].reshape(-1, 3), axis=0)
dist = np.linalg.norm(a - bg, axis=2)
LINE_TOP, LINE_BOTTOM, BODY_LEFT, BODY_RIGHT = 728, 762, 281, 836
WHISKERS = (0, 520, 266, 730)  # левее морды: только тонкие усы на фоне
h, w = dist.shape

# связный с краем фон: заливка по маске «похоже на малиновый»
m = Image.fromarray(np.where(dist < 95, 255, 0).astype('uint8')).convert('L')
for xy in [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1)]:
    if m.getpixel(xy) == 255:
        ImageDraw.floodfill(m, xy, 128)
body = Image.fromarray(np.where(np.asarray(m) == 128, 0, 255).astype('uint8'))
body = body.filter(ImageFilter.MinFilter(5)).filter(ImageFilter.GaussianBlur(0.8))  # срезать малиновую кайму
alpha = np.asarray(body, dtype=float) / 255
rgb = a.copy()
x0, y0, x1, y1 = WHISKERS
alpha[y0:y1, x0:x1] = np.clip((dist[y0:y1, x0:x1] - 30) / 70, 0, 1)
rgb[y0:y1, x0:x1] = (62, 30, 36)
alpha[LINE_TOP:LINE_BOTTOM, :BODY_LEFT] = 0
alpha[LINE_TOP:LINE_BOTTOM, BODY_RIGHT:] = 0
im = Image.fromarray(np.dstack([rgb, alpha * 255]).astype('uint8'), 'RGBA')
im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox())
print('исходный кадр', im.size)
im = im.resize((320, round(im.height * 320 / im.width)), Image.LANCZOS)
im.save(sys.argv[2], 'WEBP', quality=90)
print(sys.argv[2], im.size)
