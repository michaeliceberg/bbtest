# Базовая голова гуся для конструктора аватарок: вырезаем из docs/miguel/miguel-base-leonardo.jpg (белый фон → прозрачность),
# белая обводка-стикер, холст 512×512. Якоря для остальных слоёв считает fit_part.py в той же системе координат:
#   canvas(x, y) = (256 + (x - 402) * K, 66 + (y - 60) * K), где x, y — координаты в исходном jpg 1024×1024.
# python3 docs/avatars/tools/make_body.py
from PIL import Image, ImageDraw, ImageFilter
import numpy as np
K = 385 / 375.0
src = Image.open('docs/miguel/miguel-base-leonardo.jpg').convert('RGB')
box = (150, 40, 700, 640)
c = src.crop(box)
m = c.copy()
ImageDraw.floodfill(m, (2, 2), (255, 0, 255), thresh=40)
ImageDraw.floodfill(m, (c.width - 3, 2), (255, 0, 255), thresh=40)
a = np.array(m)
bg = (a[..., 0] == 255) & (a[..., 1] == 0) & (a[..., 2] == 255)
alpha = Image.fromarray(((~bg) * 255).astype('uint8')).filter(ImageFilter.MinFilter(5)).filter(ImageFilter.GaussianBlur(0.8))
head = c.convert('RGBA'); head.putalpha(alpha)
big = head.split()[3].filter(ImageFilter.MaxFilter(11)).filter(ImageFilter.GaussianBlur(1))
out = Image.new('RGBA', head.size, (255, 255, 255, 255)); out.putalpha(big); out.alpha_composite(head)
out = out.resize((int(out.width * K), int(out.height * K)), Image.LANCZOS)
canvas = Image.new('RGBA', (512, 512), (0, 0, 0, 0))
canvas.alpha_composite(out, (int(256 - (402 - 150) * K), int(66 - (60 - 40) * K)))
canvas.save('public/avatar-parts/body/goose.webp', quality=92)
print('ok')
