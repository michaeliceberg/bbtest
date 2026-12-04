# Собирает одежду в public/avatar-parts/clothes/*.webp (имя «группа-N»: варианты одной вещи выпадают случайно).
#   python3 docs/avatars/tools/build_clothes.py
# Исходники: docs/avatars/raw/clothes/*, raw/apron/* (поверх белого халата — под фартуком нужна рубашка) и raw/scarf/* (поверх мантии).
# Для каждой картинки: cx,ny — точка переднего края воротника в исходнике (1024×1024), s — масштаб.
import subprocess, os, glob, shutil
from PIL import Image
FIT = 'docs/avatars/tools/fit_part.py'
OUT = 'public/avatar-parts/clothes'
NECK = {
    'kitchel-1': '512,285,0.74', 'kitchel-2': '520,282,0.70', 'kitchel-3': '512,268,0.72', 'kitchel-4': '515,272,0.74',
    'labcoat-1': '505,262,0.80', 'labcoat-2': '505,235,0.74', 'labcoat-3': '512,270,0.78', 'labcoat-4': '515,262,0.78',
    'robe-1': '512,232,0.72', 'robe-2': '512,244,0.76',
    'vest-1': '512,292,0.80', 'vest-2': '514,296,0.82', 'vest-3': '513,288,0.86',
    'sailor-1': '512,300,0.78', 'sailor-2': '515,268,0.76',
    # профессии (lib/careerGear.ts)
    'pizza': '512,300,0.76', 'windows': '512,178,0.98', 'gardener': '510,180,0.86', 'icecream': '512,322,0.80', 'baker': '510,238,0.70',
    'fisher': '515,262,0.72', 'barber': '512,258,0.90',
    'barista': '515,208,0.82', 'beekeeper': '512,250,0.80', 'taxi': '510,232,0.70',
    'fireman': '515,215,0.68', 'cheese': '512,192,0.70', 'choco': '515,225,0.68',
    'diver': '512,238,0.84', 'football': '512,292,0.76', 'sumo': '508,285,0.72',
    'ballet': '490,350,0.66', 'stunt': '512,300,0.78', 'magician': '512,178,0.82', 'rock': '512,182,0.64',
    'director': '512,222,0.80', 'banker': '512,192,0.70',
    'dj': '515,278,0.72', 'jeweler': '512,282,0.74', 'collider': '512,210,0.86', 'zoo': '512,330,0.76', 'pirate': '512,200,0.68', 'spacesuit': '510,302,0.74', 'dragon': '515,268,0.80',
    'sweater-1': '512,266,0.74', 'sweater-2': '515,336,0.80', 'sweater-3': '512,288,0.78', 'sweater-4': '520,298,0.80',
}
APRON = {'gold-apron': ('512,275,0.80', 'seed=510,180'), 'florist': ('512,248,0.80', 'seed=512,165'), 'apron-1': ('500,282,0.82', 'seed=500,215'), 'apron-2': ('507,318,0.90', 'seed=505,235'), 'apron-3': ('510,320,0.85', 'seed=505,225')}
UNDER = 'labcoat-3'
# шарф — поверх мантии (факультет!), шея проходит в петлю
SCARF = {'scarf-1': ('512,285,0.62', 'robe-1')}
# лишнее на исходнике, что надо закрасить фоном
ERASE = {'collider': ['norim'], 'magician': ['erase=700,862;815,862;815,918;700,918'], 'football': ['norim'], 'beekeeper': ['erase=420,30;605,30;605,206;592,215;513,256;434,215;420,206'], 'baker': ['norim', 'keep=380,520'], 'fisher': ['erase=400,50;640,50;640,226;592,226;515,268;440,226;400,226'], 'robe-1': ['erase=60,360;140,396;176,466;70,500', 'erase=964,360;886,406;851,468;954,500']}
def fit(f, *args):
    extra = ERASE.get(os.path.splitext(os.path.basename(f))[0], [])
    if os.path.basename(f).startswith('kitchel'): extra = [*extra, 'solid']   # красный галстук похож на розовый фон
    subprocess.run(['python3', '-W', 'ignore', FIT, 'clothes', f, *args, *extra], check=True)
shutil.rmtree(OUT, ignore_errors=True)
for f in sorted(glob.glob('docs/avatars/raw/clothes/*')):
    fit(f, f'neck={NECK[os.path.splitext(os.path.basename(f))[0]]}')
def layered(folder, params):
    for f in sorted(glob.glob(f'docs/avatars/raw/{folder}/*')):
        name = os.path.splitext(os.path.basename(f))[0]
        args, under = params(name)
        fit(f, *args)
        top = Image.open(f'{OUT}/{name}.webp').convert('RGBA')
        base = Image.open(f'{OUT}/{under}.webp').convert('RGBA')
        base.alpha_composite(top)
        base.save(f'{OUT}/{name}.webp', quality=92)
layered('apron', lambda n: ([f'neck={APRON[n][0]}', APRON[n][1]], UNDER))
layered('scarf', lambda n: ([f'neck={SCARF[n][0]}'], SCARF[n][1]))
