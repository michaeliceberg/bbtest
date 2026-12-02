# Рисует очки сами (Leonardo упорно рисует гуся с очками): холст 512, глаза тела student: левый ~(207,226), правый ~(293,222).
#   python3 docs/avatars/tools/draw_glasses.py   -> public/avatar-parts/face/*.webp
import math, os
from PIL import Image, ImageDraw
S = 4
N = 512 * S
OUT = os.path.join(os.path.dirname(__file__), '../../../public/avatar-parts/face')
EL, ER = (207, 227), (293, 222)   # центры глаз
INK = (20, 20, 24, 255)

def canvas(): return Image.new('RGBA', (N, N), (0, 0, 0, 0))
def P(v): return int(v * S)
def ell(d, c, rx, ry, fill=None, outline=None, w=0):
    d.ellipse([P(c[0]-rx), P(c[1]-ry), P(c[0]+rx), P(c[1]+ry)], fill=fill, outline=outline, width=P(w))
def ring(im, c, rx, ry, frame, th, lens=None, glint=True):
    d = ImageDraw.Draw(im)
    ell(d, c, rx+th+2, ry+th+2, fill=INK)
    ell(d, c, rx+th, ry+th, fill=frame)
    ell(d, c, rx, ry, fill=INK)
    ell(d, c, rx-2.2, ry-2.2, fill=lens or (255, 255, 255, 38))
    if glint:
        ell(d, (c[0]-rx*0.38, c[1]-ry*0.4), rx*0.16, ry*0.26, fill=(255, 255, 255, 190))
def line(im, pts, col, w):
    d = ImageDraw.Draw(im)
    d.line([(P(x), P(y)) for x, y in pts], fill=INK, width=P(w+4), joint='curve')
    d.line([(P(x), P(y)) for x, y in pts], fill=col, width=P(w), joint='curve')
def save(im, name):
    im.resize((512, 512), Image.LANCZOS).save(os.path.join(OUT, name + '.webp'), quality=92)

def round_(): 
    im = canvas(); b = (22, 22, 26, 255)
    line(im, [(ER[0]+34, ER[1]-6), (352, 214)], b, 5); line(im, [(EL[0]-30, EL[1]-4), (172, 222)], b, 5)
    line(im, [(EL[0]+28, 216), (240, 211), (ER[0]-37, 215)], b, 6)
    ring(im, EL, 29, 35, b, 5); ring(im, ER, 38, 38, b, 5.5); return im
def aviators():
    im = canvas(); g = (232, 186, 52, 255); tint = (95, 70, 20, 150)
    line(im, [(ER[0]+36, ER[1]-8), (352, 212)], g, 4); line(im, [(EL[0]-28, EL[1]-6), (172, 220)], g, 4)
    line(im, [(EL[0]+26, 214), (242, 206), (ER[0]-36, 212)], g, 4)
    ring(im, (EL[0], EL[1]+3), 29, 36, g, 3.5, lens=tint); ring(im, (ER[0], ER[1]+3), 38, 42, g, 3.5, lens=tint); return im
def monocle():
    im = canvas(); g = (232, 186, 52, 255)
    ring(im, ER, 40, 40, g, 4.5)
    d = ImageDraw.Draw(im); pts = [(ER[0]+34, ER[1]+26), (ER[0]+48, ER[1]+80), (ER[0]+30, ER[1]+140), (ER[0]+44, ER[1]+190)]
    for i, (x, y) in enumerate(pts): ell(d, (x, y), 5, 7, fill=g, outline=INK, w=1.6)
    for t in [i/40 for i in range(41)]:
        pass
    line(im, [(ER[0]+34, ER[1]+26)] + [(ER[0]+44, ER[1]+60), (ER[0]+38, ER[1]+100), (ER[0]+42, ER[1]+150)], (200, 160, 40, 255), 2.2)
    return im
def glasses3d():
    im = canvas(); b = (24, 24, 28, 255)
    def box(c, rx, ry, col):
        d = ImageDraw.Draw(im)
        d.rounded_rectangle([P(c[0]-rx-7), P(c[1]-ry-7), P(c[0]+rx+7), P(c[1]+ry+7)], radius=P(13), fill=INK)
        d.rounded_rectangle([P(c[0]-rx-4), P(c[1]-ry-4), P(c[0]+rx+4), P(c[1]+ry+4)], radius=P(11), fill=b)
        d.rounded_rectangle([P(c[0]-rx), P(c[1]-ry), P(c[0]+rx), P(c[1]+ry)], radius=P(8), fill=col)
        ell(d, (c[0]-rx*0.4, c[1]-ry*0.45), rx*0.15, ry*0.25, fill=(255, 255, 255, 130))
    line(im, [(ER[0]+40, ER[1]-4), (352, 214)], b, 5); line(im, [(EL[0]-32, EL[1]-2), (172, 222)], b, 5)
    line(im, [(EL[0]+27, 215), (ER[0]-40, 213)], b, 7)
    box(EL, 26, 31, (210, 50, 50, 215)); box(ER, 34, 34, (60, 200, 225, 215)); return im
def welder():
    im = canvas(); m = (96, 100, 108, 255); o = (255, 150, 40, 235)
    line(im, [(ER[0]+36, ER[1]-4), (362, 212)], (70, 50, 40, 255), 8); line(im, [(EL[0]-30, EL[1]-2), (170, 222)], (70, 50, 40, 255), 8)
    line(im, [(EL[0]+27, 216), (ER[0]-38, 214)], m, 8)
    ring(im, EL, 28, 33, m, 8, lens=o); ring(im, ER, 36, 36, m, 8, lens=o); return im
def sunglasses():
    im = canvas(); b = (20, 20, 24, 255)
    line(im, [(ER[0]+36, ER[1]-6), (352, 213)], b, 5); line(im, [(EL[0]-30, EL[1]-4), (172, 221)], b, 5)
    line(im, [(EL[0]+28, 214), (ER[0]-38, 212)], b, 7)
    for c, rx, ry in [(EL, 30, 33), (ER, 39, 38)]:
        d = ImageDraw.Draw(im)
        d.rounded_rectangle([P(c[0]-rx-3), P(c[1]-ry-3), P(c[0]+rx+3), P(c[1]+ry+8)], radius=P(16), fill=INK)
        d.rounded_rectangle([P(c[0]-rx), P(c[1]-ry), P(c[0]+rx), P(c[1]+ry+5)], radius=P(14), fill=(28, 30, 38, 255))
        d.polygon([(P(c[0]-rx*0.6), P(c[1]-ry*0.2)), (P(c[0]-rx*0.15), P(c[1]-ry*0.7)), (P(c[0]+rx*0.05), P(c[1]-ry*0.7)), (P(c[0]-rx*0.45), P(c[1]+ry*0.1))], fill=(255, 255, 255, 70))
    return im
for n, f in [('round', round_), ('aviators', aviators), ('monocle', monocle), ('glasses-3d', glasses3d), ('welder', welder), ('sunglasses', sunglasses)]:
    save(f(), n)
