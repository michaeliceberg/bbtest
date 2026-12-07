# Колпак-кусочек пиццы (награда легенды пиццы): слой гуся и картинка витрины. Запуск из корня проекта.
from PIL import Image, ImageDraw

S = 4  # рисуем крупно и уменьшаем — сглаживание
INK = (28, 18, 12, 255)
im = Image.new('RGBA', (512 * S, 512 * S), (0, 0, 0, 0))
d = ImageDraw.Draw(im)
P = lambda pts: [(x * S, y * S) for x, y in pts]

def bezier(a, b, c, n=60):
    return [tuple((1 - t) ** 2 * a[i] + 2 * (1 - t) * t * b[i] + t * t * c[i] for i in (0, 1)) for t in (k / n for k in range(n + 1))]

def circle(x, y, r, fill, w=4):
    d.ellipse([(x - r) * S, (y - r) * S, (x + r) * S, (y + r) * S], fill=fill, outline=INK, width=w * S)

tip, left, right = (310, 8), (186, 152), (392, 146)
cheese = [tip] + bezier(right, (292, 190), left)
d.polygon(P(cheese), fill=(255, 205, 62, 255))
d.polygon(P([tip, (392, 146), (352, 160), (318, 24)]), fill=(240, 175, 38, 255))  # тень по правому боку
d.line(P(cheese + [tip]), fill=INK, width=6 * S, joint='curve')
for x, y, r in [(299, 62, 15), (264, 118, 20), (338, 112, 18), (306, 152, 13)]:
    circle(x, y, r, (205, 55, 38, 255))
    d.ellipse([(x - r * .45) * S, (y - r * .55) * S, (x - r * .05) * S, (y - r * .15) * S], fill=(240, 112, 90, 255))
# бортик — поля колпака
def stroke(pts, width, color):  # кружками по кривой: у d.line на изгибах остаются насечки
    for x, y in pts:
        d.ellipse([(x - width / 2) * S, (y - width / 2) * S, (x + width / 2) * S, (y + width / 2) * S], fill=color)

crust = bezier((180, 150), (290, 196), (398, 142), 400)
stroke(crust, 40, INK)
stroke(crust, 29, (217, 140, 58, 255))
stroke(bezier((190, 143), (290, 183), (388, 136), 400), 7, (244, 185, 98, 255))
circle(*tip, 11, (255, 214, 107, 255))  # помпон

layer = im.resize((512, 512), Image.Resampling.LANCZOS)
layer.save('public/avatar-parts/hat/pizzalegend.webp', quality=92)
icon = layer.crop(layer.getbbox())
icon.save('public/avatar-icons/pizzalegend.webp', quality=92)

# предпросмотр на гусе
back = Image.new('RGBA', (512, 512), (60, 80, 100, 255))
back.alpha_composite(Image.open('public/avatar-parts/body-bald/student.webp').convert('RGBA'))
back.alpha_composite(layer)
import sys
if len(sys.argv) > 1:
    back.save(sys.argv[1])
