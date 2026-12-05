# Котики Leonardo на ярко-розовом фоне → прозрачная WebP (ширина до 480), вместе с розовой тенью под ногами.
# Фоном считается только розовое, связное с краем картинки или с крупным «окном» чистого фона (между лапой и телом),
# чтобы не выесть розовое на самом котике (нос, уши, полоски колпака).
# Запуск: python3 docs/hangar/tools/cut_magenta.py вход.jpg выход.webp
import sys
import numpy as np
from PIL import Image, ImageFilter

a = np.array(Image.open(sys.argv[1]).convert('RGB')).astype(int)
r, g, b = a[..., 0], a[..., 1], a[..., 2]
pink = (g < 0.45 * np.minimum(r, b)) & (b > 70) & (r > 90)
pure = pink & (r > 200) & (b > 170) & (g < 60)


def img(m):
    return Image.fromarray(m.astype('uint8') * 255)


bg = np.array(img(pure).filter(ImageFilter.MinFilter(3))) > 0  # затравки: чистый фон шире 3 пикселей (мелкие окошки между лапой и телом)
bg[0], bg[-1], bg[:, 0], bg[:, -1] = pink[0], pink[-1], pink[:, 0], pink[:, -1]
while True:  # разрастаемся по розовому, пока есть куда
    grown = bg.copy()
    grown[1:] |= bg[:-1]
    grown[:-1] |= bg[1:]
    grown[:, 1:] |= bg[:, :-1]
    grown[:, :-1] |= bg[:, 1:]
    grown &= pink
    grown |= bg
    if grown.sum() == bg.sum():
        break
    bg = grown

mask = img(~bg).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
# розовый отсвет на кромке: у соседних с фоном пикселей поджимаем красный и синий к зелёному
rim = (np.array(img(bg).filter(ImageFilter.MaxFilter(9))) > 0) & ~bg & (b > g + 25) & (r > g + 25)
a[..., 2][rim] = g[rim] + 10
a[..., 0][rim] = np.minimum(r[rim], g[rim] + 70)
out = Image.fromarray(np.dstack([a, np.array(mask)]).astype('uint8'), 'RGBA')
out = out.crop(out.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox())
w = min(480, out.width)
out = out.resize((w, round(out.height * w / out.width)), Image.LANCZOS)
out.save(sys.argv[2], 'WEBP', quality=90)
print(sys.argv[2], out.size)
