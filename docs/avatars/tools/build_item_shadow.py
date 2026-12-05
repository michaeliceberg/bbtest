# Предмет рядом с гусём должен читаться на любом фоне: как у стикеров Мигеля — тень по силуэту и тёмное пятно под предметом,
# плюс тень по внутреннему краю и мягкий светлый ореол (на тёмных фонах одна тень не видна).
# public/avatar-parts/extra/<имя>.webp → public/avatar-parts/extra-shadow/<имя>.webp (тот же холст 512 и то же место).
# Запускается сам из build_extra.py; отдельно: python3 docs/avatars/tools/build_item_shadow.py
import glob, os
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter

SRC, DST = 'public/avatar-parts/extra', 'public/avatar-parts/extra-shadow'
AURA_GROW, AURA_BLUR, AURA_A = 21, 15, 0.55     # широкое затемнение фона вокруг (гасит пёстрый рисунок за предметом)
HALO_GROW, HALO_BLUR, HALO_A = 9, 6, 0.85       # светлый ореол у самого края
DROP_X, DROP_Y, DROP_BLUR, DROP_A = 4, 9, 7, 0.65   # тень по силуэту
NEAR_Y, NEAR_BLUR, NEAR_A = 3, 2, 0.6           # плотная у края
FEET_H, FEET_BLUR, FEET_A = 24, 6, 0.75         # пятно под предметом
INNER, INNER_BLUR, INNER_A = 9, 5, 0.45         # тень по внутреннему краю (снизу и справа)

def layer(mask, color, k):
    out = Image.new('RGBA', mask.size, color + (0,))
    out.putalpha(mask.point(lambda v: int(v * k)))
    return out

def moved(mask, dx, dy):
    out = Image.new('L', mask.size, 0); out.paste(mask, (dx, dy)); return out

def build(src, dst):
    im = Image.open(src).convert('RGBA')
    al = im.getchannel('A')
    x0, y0, x1, y1 = al.point(lambda v: 255 if v > 128 else 0).getbbox()
    # ширина пятна — по нижней части силуэта (на чём стоит)
    cols = np.where(np.array(al)[int(y1 - (y1 - y0) * 0.14):y1].max(0) > 128)[0]
    cx, rx = (cols.min() + cols.max()) / 2, max((cols.max() - cols.min()) / 2 + 16, 34)
    feet = Image.new('L', im.size, 0)
    ImageDraw.Draw(feet).ellipse([cx - rx, y1 - FEET_H * 0.6, cx + rx, y1 + FEET_H * 0.4], fill=255)
    canvas = Image.new('RGBA', im.size, (0, 0, 0, 0))
    aura = al.filter(ImageFilter.MaxFilter(AURA_GROW)).filter(ImageFilter.GaussianBlur(AURA_BLUR))
    canvas.alpha_composite(layer(aura, (10, 14, 18), AURA_A))
    halo = al.filter(ImageFilter.MaxFilter(HALO_GROW)).filter(ImageFilter.GaussianBlur(HALO_BLUR))
    canvas.alpha_composite(layer(halo, (255, 244, 214), HALO_A))
    canvas.alpha_composite(layer(feet.filter(ImageFilter.GaussianBlur(FEET_BLUR)), (0, 0, 0), FEET_A))
    canvas.alpha_composite(layer(moved(al, DROP_X, DROP_Y).filter(ImageFilter.GaussianBlur(DROP_BLUR)), (0, 0, 0), DROP_A))
    canvas.alpha_composite(layer(moved(al, 1, NEAR_Y).filter(ImageFilter.GaussianBlur(NEAR_BLUR)), (0, 0, 0), NEAR_A))
    # внутренняя тень: силуэт минус он же, сдвинутый вверх-влево и размытый
    inner = ImageChops.multiply(al, ImageChops.invert(moved(al, -INNER, -INNER).filter(ImageFilter.GaussianBlur(INNER_BLUR))))
    body = im.copy()
    body.alpha_composite(layer(inner, (40, 16, 0), INNER_A))
    body.putalpha(al)
    canvas.alpha_composite(body)
    canvas.save(dst, quality=90)

if __name__ == '__main__':
    os.makedirs(DST, exist_ok=True)
    files = sorted(glob.glob(f'{SRC}/*.webp'))
    for f in files:
        build(f, os.path.join(DST, os.path.basename(f)))
    print('предметы с тенью:', len(files))
