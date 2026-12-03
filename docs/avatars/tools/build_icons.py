# Картинки вариантов для экрана «Приём на должность дворника» (public/janitor/<имя>.webp) — вырезаются из готовых слоёв.
#   python3 docs/avatars/tools/build_icons.py   (после build_clothes/beak/extra)
import os, subprocess
from PIL import Image
SEED = {'apron-1': '500,215', 'apron-2': '505,235', 'apron-3': '505,225'}
ITEMS = {'clothes': ['apron-1', 'apron-2', 'apron-3'], 'extra': ['broom-3', 'tea-3', 'books-1'], 'beak': ['feather-2', 'twig-1', 'wheat-2']}
os.makedirs('public/janitor', exist_ok=True)
for slot, names in ITEMS.items():
    for n in names:
        im = Image.open(f'public/avatar-parts/{slot}/{n}.webp').convert('RGBA')
        if slot == 'clothes':
            # фартук без халата под ним: вырезаем из исходника обычным режимом во временный файл
            tmp = f'public/avatar-parts/extra/{n}.webp'
            subprocess.run(['python3', '-W', 'ignore', 'docs/avatars/tools/fit_part.py', 'extra', f'docs/avatars/raw/apron/{n}.jpg', 'w=400', 'h=440', 'y=480', f'seed={SEED[n]}'], check=True, capture_output=True)
            im = Image.open(tmp).convert('RGBA')
            os.remove(tmp)
        im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox())
        im.thumbnail((220, 220), Image.LANCZOS)
        im.save(f'public/janitor/{n}.webp', quality=92)
