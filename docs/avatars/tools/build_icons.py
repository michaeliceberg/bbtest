# Картинки вещей: public/avatar-icons/<имя>.webp для витрины гардероба и public/janitor/<имя>.webp для экрана приёма в дворники.
#   python3 docs/avatars/tools/build_icons.py   (после build_hats/clothes/beak/extra/hair и draw_glasses)
import os, glob, shutil, subprocess
from PIL import Image
APRON_SEED = {'gold-apron': '510,180', 'florist': '512,165', 'apron-1': '500,215', 'apron-2': '505,235', 'apron-3': '505,225'}
JANITOR = ['apron-1', 'apron-2', 'apron-3', 'books-1', 'broom-3', 'feather-2', 'tea-3', 'twig-1', 'wheat-2']
os.makedirs('public/avatar-icons', exist_ok=True)
os.makedirs('public/janitor', exist_ok=True)
for slot in ['clothes', 'hat', 'face', 'hair', 'beak', 'extra']:
    for f in sorted(glob.glob(f'public/avatar-parts/{slot}/*.webp')):
        n = os.path.basename(f).split('.')[0]
        if n in APRON_SEED:
            # фартук без халата под ним: вырезаем из исходника обычным режимом во временный файл
            tmp = f'public/avatar-parts/extra/{n}.webp'
            subprocess.run(['python3', '-W', 'ignore', 'docs/avatars/tools/fit_part.py', 'extra', f'docs/avatars/raw/apron/{n}.jpg', 'w=400', 'h=440', 'y=480', f'seed={APRON_SEED[n]}'], check=True, capture_output=True)
            im = Image.open(tmp).convert('RGBA'); os.remove(tmp)
        else:
            im = Image.open(f).convert('RGBA')
            if slot == 'clothes':
                im = im.crop((120, 380, 648, 730))   # вся вещь до низа аватарки, без самых краёв рукавов
        im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox())
        im.thumbnail((260, 260), Image.LANCZOS)
        im.save(f'public/avatar-icons/{n}.webp', quality=88)
        if n in JANITOR:
            shutil.copy(f'public/avatar-icons/{n}.webp', f'public/janitor/{n}.webp')
