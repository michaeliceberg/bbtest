# Вписывает деталь аватарки (картинка из Leonardo на пурпурном/розовом фоне: цвет берётся из углов, белая обводка и тень срезаются) в холст 512×512 по якорю слота.
#   python3 docs/avatars/tools/fit_part.py hat docs/avatars/raw/hat/ushanka.png [rare|epic] [flip] [w=ширина] [h=макс.высота] [bc] [y=уровень] [dx=сдвиг] [cut=x1,y1,x2,y2,провис]
# Результат: public/avatar-parts/<слот>/<имя>[.rare].webp. Откройте /test-avatar-parts и проверьте на глаз; якоря — ниже.
import sys, os
from PIL import Image, ImageDraw, ImageFilter
import numpy as np
# Координаты — под тело гуся-ученика (docs/avatars/tools/make_body2.py): холст 512, K=0.47, начало (96, 98) для точки (160, 55) исходника
# (картинка 1024×1024, шея целая). Командира (старое тело с фуражкой) убрали из выдачи.
K, OX, OY = 0.47, 96, 98
def cv(x, y): return ((x - 160) * K + OX, (y - 55) * K + OY)
# слот: (режим, x, y, ширина детали на холсте); 'bc' — низ-центр детали в точке, 'tc' — верх-центр, 'c' — центр
SLOTS = {
    'hat':     ('tc', cv(560, 0)[0], 58, 232),   # шапка: верх детали чуть выше макушки, остальное свисает по голове   # шапка садится на макушку (высота не больше MAXH, иначе острый колпак вылезет за холст)
    'hair':    ('bc', *cv(560, 150), 100),   # причёска/хохолок: рисуется под шапкой
    'face':    ('c',  *cv(495, 320), 155),   # очки и т.п. на глаза
    'beak':    ('c',  *cv(640, 432), 92),   # предмет в клюве: карандаш, ветка, свисток
    'clothes': ('bc', 290, 530, 330),         # китель, мантия, фартук: низ холста
    'extra':   ('bc', 408, 470, 130),         # аватарка показывается в круге: низ-право ближе к центру         # то, что рядом: сова, метла, чашка
}
slot, path = sys.argv[1], sys.argv[2]
rarity = sys.argv[3] if len(sys.argv) > 3 and sys.argv[3] not in ('flip',) and '=' not in sys.argv[3] else ''
flip = 'flip' in sys.argv[3:]
mode, ax, ay, w = SLOTS[slot]
for a_ in sys.argv[3:]:
    if a_.startswith('w='): w = int(a_[2:])
    if a_.startswith('neck='): NECK = [float(v) for v in a_[5:].split(',')]   # одежда: cx,ny (точка переднего края ворота в исходнике),масштаб
    if a_.startswith('h='): MAXH_OVERRIDE = int(a_[2:])
    if a_.startswith('dx='): DX = int(a_[3:])   # сдвиг детали по горизонтали на холсте (минус — влево)
    if a_.startswith('cut='): CUT = [float(v) for v in a_[4:].split(',')]   # срез: x1,y1,x2,y2,провис — убрать всё ниже кривой (изнанка короны, шапки)
    if a_.startswith('y='): ay = int(a_[2:])   # свой уровень (низ детали для bc, верх для tc)
    if a_ == 'bc': mode, ay = 'bc', 172   # высокая шапка (колпак): низ (поля) на макушке, а не верх у макушки   # своя ширина детали на холсте, например w=270 для академической шапочки
src = Image.open(path).convert('RGB')
W, H = src.size
# erase=x,y;x,y;… — закрасить цветом фона лишнее на картинке (например, кисти рук на рукавах мантии)
for a_ in sys.argv[3:]:
    if a_.startswith('erase='):
        ImageDraw.Draw(src).polygon([tuple(float(v) for v in p_.split(',')) for p_ in a_[6:].split(';')], fill=src.getpixel((2, 2)))
# 1) фон: заливка от углов с допуском от цвета угла (Leonardo часто рисует не чисто #FF00FF, а розовый, и тёмную тень от детали)
work = src.copy()
MARK = (1, 254, 1)
# seed=x,y — ещё точка фона внутри детали (дырка в петле фартука), оттуда тоже срезаем фон и белую обводку
SEEDS = [tuple(int(v) for v in a_[5:].split(',')) for a_ in sys.argv[3:] if a_.startswith('seed=')]
for pt in [(2, 2), (W - 3, 2), (2, H - 3), (W - 3, H - 3), *SEEDS]:
    if work.getpixel(pt) != MARK:
        ImageDraw.floodfill(work, pt, MARK, thresh=110)
bg = np.all(np.array(work) == MARK, axis=-1)
# 2) белая обводка-«наклейка» вокруг детали: от фона заливаем почти белое, пока не упрёмся в чёрный контур детали
w2 = src.copy()
# чуть расширяем фон, чтобы переходные «грязные» пиксели между фоном и белой обводкой не мешали заливке дойти до обводки
bg_wide = np.array(Image.fromarray((bg * 255).astype('uint8')).filter(ImageFilter.MaxFilter(5))) > 0
arr = np.array(w2); arr[bg_wide] = (255, 255, 255); w2 = Image.fromarray(arr)
MARK2 = (254, 1, 254)
for pt in [(2, 2), (W - 3, 2), (2, H - 3), (W - 3, H - 3), *SEEDS]:
    if w2.getpixel(pt) != MARK2:
        ImageDraw.floodfill(w2, pt, MARK2, thresh=45)
rim = np.all(np.array(w2) == MARK2, axis=-1) | (bg_wide & ~bg & (np.array(src).sum(axis=-1) > 250))
if 'norim' in sys.argv[3:]: rim &= False   # белая вещь без белой обводки-наклейки (пекарский китель): белое не срезаем
corner = np.median(np.array([src.getpixel(p) for p in [(2, 2), (W - 3, 2), (2, H - 3), (W - 3, H - 3)]]), axis=0)
near_bg = np.abs(np.array(src).astype(int) - corner).sum(axis=-1) < 70      # островки фона внутри детали (между кисточкой и шапкой)
if 'solid' in sys.argv[3:]: near_bg &= False   # вещь похожего на фон цвета (красный галстук на розовом) — островки не ищем
alpha = np.where(rim | bg | near_bg, 0, 255).astype('uint8')
# остатки тени фона (тёмный зелёный ободок у края): пиксели того же оттенка, что фон, связные с уже прозрачной областью
import colorsys
hsv = np.array([colorsys.rgb_to_hsv(*(c / 255.0)) for c in corner.reshape(1, 3)])[0]
rgbn = np.array(src).astype(float) / 255.0
mx, mn = rgbn.max(axis=-1), rgbn.min(axis=-1)
sat = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0)
hue = np.zeros_like(mx)
rr, gg, bb = rgbn[..., 0], rgbn[..., 1], rgbn[..., 2]
d_ = np.maximum(mx - mn, 1e-6)
hue = np.where(mx == rr, ((gg - bb) / d_) % 6, np.where(mx == gg, (bb - rr) / d_ + 2, (rr - gg) / d_ + 4)) / 6.0
dh = np.minimum(abs(hue - hsv[0]), 1 - abs(hue - hsv[0]))
M = (dh < 0.07) & (sat > 0.35)
trans = Image.fromarray(np.where(alpha == 0, 255, 0).astype('uint8'))
Mi = Image.fromarray((M * 255).astype('uint8'))
for _ in range(25):
    grown = trans.filter(ImageFilter.MaxFilter(3))
    new = Image.fromarray(np.maximum(np.array(trans), np.minimum(np.array(grown), np.array(Mi))))
    if (np.array(new) == np.array(trans)).all(): break
    trans = new
alpha = np.where(np.array(trans) > 0, 0, 255).astype('uint8')
# keep=x,y — оставить только связный кусок вокруг этой точки (убрать брызги муки и прочий мусор на фоне)
for a_ in sys.argv[3:]:
    if a_.startswith('keep='):
        one = Image.fromarray(alpha).copy()
        ImageDraw.floodfill(one, tuple(int(v) for v in a_[5:].split(',')), 128)
        alpha = np.where(np.array(one) == 128, 255, 0).astype('uint8')
alpha_img = Image.fromarray(alpha).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.7))
im = src.convert('RGBA'); im.putalpha(alpha_img)
if 'CUT' in globals():
    # убираем «изнанку»: всё ниже линии (x1,y1)-(x2,y2) с провисом посередине, как нижний край надетой вещи
    x1_, y1_, x2_, y2_, sag_ = CUT
    al = np.array(im.getchannel('A'))
    xs = np.arange(al.shape[1]); t = np.clip((xs - x1_) / (x2_ - x1_), 0, 1)
    ycut = y1_ + (y2_ - y1_) * t + sag_ * 4 * t * (1 - t)
    yy = np.arange(al.shape[0])[:, None]
    al[yy > ycut[None, :]] = 0
    im.putalpha(Image.fromarray(al))
if 'NECK' in globals():
    # одежда: ставим ворот под шею и вырезаем из вещи силуэт шеи, чтобы она «входила» в воротник; низ и рукава уходят за холст
    cx_, ny_, s_ = NECK
    im = im.resize((int(im.width * s_), int(im.height * s_)), Image.LANCZOS)
    # холст одежды 768×768 (по 128 px шире аватарки с боков и на 256 px ниже): в lib/avatar-parts.ts гусь в одежде отъезжает назад,
    # и рисунок на груди (олень на свитере) должен помещаться целиком
    canvas = Image.new('RGBA', (768, 768), (0, 0, 0, 0))
    canvas.paste(im, (int(128 + 280 - cx_ * s_), int(478 - ny_ * s_)), im)
    NECK_POLY = [(263, 300), (263, 380), (255, 400), (243, 425), (232, 448), (230, 462), (243, 476), (262, 482), (285, 480), (307, 471), (325, 456), (331, 425), (335, 400), (340, 380), (340, 300)]
    hole = Image.new('L', (3072, 3072), 0)
    ImageDraw.Draw(hole).polygon([((x + 128) * 4, y * 4) for x, y in NECK_POLY], fill=255)
    hole = np.array(hole.resize((768, 768), Image.LANCZOS)).astype(float) / 255.0
    al = np.array(canvas.getchannel('A')).astype(float) * (1 - hole)
    canvas.putalpha(Image.fromarray(al.astype('uint8')))
    name = os.path.splitext(os.path.basename(path))[0] + (f'.{rarity}' if rarity else '')
    os.makedirs(f'public/avatar-parts/{slot}', exist_ok=True)
    canvas.save(f'public/avatar-parts/{slot}/{name}.webp', quality=92)
    print('saved', slot, name)
    sys.exit(0)
for a_ in sys.argv[3:]:
    if a_.startswith('put='):
        # причёска: точка исходника sx,sy → точка холста tx,ty, масштаб s; с флагом face из парика вырезаются глаза и клюв
        sx_, sy_, tx_, ty_, s_ = [float(v) for v in a_[4:].split(',')]
        im = im.resize((int(im.width * s_), int(im.height * s_)), Image.LANCZOS)
        canvas = Image.new('RGBA', (512, 512), (0, 0, 0, 0))
        canvas.paste(im, (int(tx_ - sx_ * s_), int(ty_ - sy_ * s_)), im)
        if 'face' in sys.argv[3:]:
            FACE = [(90, 222), (150, 238), (180, 240), (188, 182), (206, 164), (318, 164), (336, 200), (338, 262), (330, 300), (300, 336), (90, 336)]
            hole = Image.new('L', (2048, 2048), 0)
            ImageDraw.Draw(hole).polygon([(x * 4, y * 4) for x, y in FACE], fill=255)
            al = np.array(canvas.getchannel('A')).astype(float) * (1 - np.array(hole.resize((512, 512), Image.LANCZOS)) / 255.0)
            canvas.putalpha(Image.fromarray(al.astype('uint8')))
        name = os.path.splitext(os.path.basename(path))[0]
        os.makedirs(f'public/avatar-parts/{slot}', exist_ok=True)
        canvas.save(f'public/avatar-parts/{slot}/{name}.webp', quality=92)
        print('saved', slot, name)
        sys.exit(0)
    if a_.startswith('hold='):
        # предмет в клюве: точка A (этот конец берём в рот) и точка B (свободный конец) на исходнике, длина на холсте
        import math
        ax_, ay_, bx_, by_, L_ = [float(v) for v in a_[5:].split(',')]
        TX, TY, ANG = 234, 294, math.radians(157)   # линия рта; свободный конец — вперёд и вниз
        k_ = L_ / math.hypot(bx_ - ax_, by_ - ay_)
        th = ANG - math.atan2(by_ - ay_, bx_ - ax_)
        SS = 3
        c_, s_ = math.cos(th) / (k_ * SS), math.sin(th) / (k_ * SS)
        # обратное преобразование: точка холста (×SS) → точка исходника
        data = (c_, s_, ax_ - c_ * TX * SS - s_ * TY * SS, -s_, c_, ay_ + s_ * TX * SS - c_ * TY * SS)
        canvas = im.transform((512 * SS, 512 * SS), Image.AFFINE, data, resample=Image.BICUBIC).resize((512, 512), Image.LANCZOS)
        name = os.path.splitext(os.path.basename(path))[0]
        os.makedirs(f'public/avatar-parts/{slot}', exist_ok=True)
        canvas.save(f'public/avatar-parts/{slot}/{name}.webp', quality=92)
        print('saved', slot, name)
        sys.exit(0)
bbox = im.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox()
im = im.crop(bbox)
if flip: im = im.transpose(Image.FLIP_LEFT_RIGHT)  # деталь нарисована лицом вправо, а гусь смотрит влево
MAXH = {'hat': 300, 'hair': 110, 'face': 85, 'beak': 70, 'clothes': 170, 'extra': 200}
MAXH[slot] = globals().get('MAXH_OVERRIDE', MAXH[slot])
k = min(w / im.width, MAXH[slot] / im.height)
im = im.resize((max(1, int(im.width * k)), max(1, int(im.height * k))), Image.LANCZOS)
x = int(ax - im.width / 2) + globals().get('DX', 0)
y = int(ay - (im.height if mode == 'bc' else 0 if mode == 'tc' else im.height / 2))
canvas = Image.new('RGBA', (512, 512), (0, 0, 0, 0)); canvas.alpha_composite(im, (x, y)) if x >= 0 and y >= 0 else canvas.paste(im, (x, y), im)
name = os.path.splitext(os.path.basename(path))[0] + (f'.{rarity}' if rarity else '')
os.makedirs(f'public/avatar-parts/{slot}', exist_ok=True)
canvas.save(f'public/avatar-parts/{slot}/{name}.webp', quality=92)
print('saved', slot, name)
