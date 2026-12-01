# Вписывает деталь аватарки (картинка из Leonardo на ПУРПУРНОМ фоне #FF00FF) в холст 512×512 по якорю слота.
#   python3 docs/avatars/tools/fit_part.py hat docs/avatars/raw/hat/ushanka.png [rare|epic]
# Результат: public/avatar-parts/<слот>/<имя>[.rare].webp. Откройте /test-avatar-parts и проверьте на глаз; якоря — ниже.
import sys, os
from PIL import Image
import numpy as np
K = 385 / 375.0
def cv(x, y): return (256 + (x - 402) * K, 66 + (y - 60) * K)   # координаты исходного jpg 1024 → холст 512
# слот: (режим, x, y, ширина детали на холсте); 'bc' — низ-центр детали в точке, 'c' — центр детали в точке
SLOTS = {
    'hat':     ('bc', *cv(452, 192), 300),   # шапка садится на макушку
    'hair':    ('bc', *cv(470, 150), 215),   # причёска/хохолок: рисуется под шапкой
    'face':    ('c',  *cv(412, 238), 175),   # очки и т.п. на глаза
    'beak':    ('c',  *cv(462, 322), 120),   # предмет в клюве: карандаш, ветка, свисток
    'clothes': ('bc', 256, 530, 420),         # китель, мантия, фартук: низ холста
    'extra':   ('bc', 430, 530, 190),         # то, что рядом: сова, метла, чашка
}
slot, path = sys.argv[1], sys.argv[2]
rarity = sys.argv[3] if len(sys.argv) > 3 else ''
mode, ax, ay, w = SLOTS[slot]
im = Image.open(path).convert('RGBA')
a = np.array(im).astype(int)
r, g, b = a[..., 0], a[..., 1], a[..., 2]
key = (r > 170) & (b > 170) & (g < 110) & (abs(r - b) < 90)       # пурпур и его полутона
alpha = np.where(key, 0, 255).astype('uint8')
im.putalpha(Image.fromarray(alpha))
bbox = im.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox()
im = im.crop(bbox)
k = w / im.width
im = im.resize((max(1, int(im.width * k)), max(1, int(im.height * k))), Image.LANCZOS)
x = int(ax - im.width / 2)
y = int(ay - (im.height if mode == 'bc' else im.height / 2))
canvas = Image.new('RGBA', (512, 512), (0, 0, 0, 0)); canvas.alpha_composite(im, (x, y)) if x >= 0 and y >= 0 else canvas.paste(im, (x, y), im)
name = os.path.splitext(os.path.basename(path))[0] + (f'.{rarity}' if rarity else '')
os.makedirs(f'public/avatar-parts/{slot}', exist_ok=True)
canvas.save(f'public/avatar-parts/{slot}/{name}.webp', quality=92)
print('saved', slot, name)
