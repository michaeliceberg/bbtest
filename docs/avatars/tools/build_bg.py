# Фоны профессий: docs/avatars/raw/bg/<имя>.jpg → public/avatar-bg/<имя>.webp (512×512).
# CROP срезает нарисованную рамку, SIGNS закрашивает кривые надписи Leonardo. Запуск: python3 docs/avatars/tools/build_bg.py
import glob, os
from PIL import Image, ImageDraw

CROP = {'barber': (6, 6, 1018, 1018), 'spacesuit': (38, 30, 986, 978), 'jeweler': (10, 10, 1014, 1014), 'zoo': (0, 0, 985, 985), 'ballet': (10, 10, 1014, 1014), 'sumo': (90, 45, 934, 889), 'rock': (8, 8, 1016, 1016), 'director': (0, 0, 975, 975), 'taxi': (0, 0, 1024, 1024), 'florist': (8, 8, 1016, 1016), 'pizza': (46, 46, 979, 979), 'windows': (36, 30, 989, 983), 'gardener': (42, 42, 986, 986)}

def pizza_signs(im):
    d = ImageDraw.Draw(im)
    for box, probe in [((314, 316, 712, 388), (322, 372)), ((46, 313, 173, 354), (50, 316))]:   # главная вывеска и обрезок соседней
        d.rectangle(box, fill=im.getpixel(probe))
    # вместо букв на вывеске три куска пиццы
    for x in (436, 513, 590):
        d.polygon([(x - 28, 326), (x + 28, 326), (x, 382)], fill=(240, 190, 90), outline=(20, 25, 30), width=3)
        d.rounded_rectangle((x - 31, 319, x + 31, 331), 6, fill=(205, 130, 60), outline=(20, 25, 30), width=3)
        for cx, cy in ((x - 10, 342), (x + 11, 346), (x - 1, 362)):
            d.ellipse((cx - 6, cy - 6, cx + 6, cy + 6), fill=(175, 60, 55))

def rock_signs(im):
    ImageDraw.Draw(im).rectangle((232, 586, 366, 620), fill=im.getpixel((226, 600)))

SIGNS = {'pizza': pizza_signs, 'rock': rock_signs}
os.makedirs('public/avatar-bg', exist_ok=True)
for f in sorted(glob.glob('docs/avatars/raw/bg/*.jpg')):
    name = os.path.splitext(os.path.basename(f))[0]
    im = Image.open(f).convert('RGB')
    if name in SIGNS:
        SIGNS[name](im)
    if name in CROP:
        im = im.crop(CROP[name])
    im.resize((512, 512), Image.LANCZOS).save(f'public/avatar-bg/{name}.webp', quality=82)
    print('saved', name)
