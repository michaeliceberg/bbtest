# Собирает все шапки из docs/avatars/raw/hat/*.jpg|png в public/avatar-parts/hat/*.webp (имя «группа-N»: варианты одной шапки выпадают случайно).
#   python3 docs/avatars/tools/build_hats.py
# Опции у каждой: w — ширина, h — макс. высота, bc/tc — по какому краю ставить, y — уровень, flip — зеркально, epic/rare — редкость.
import subprocess, os, glob
OPT = {
    'ushanka': 'flip w=255',
    'graduate': 'w=300',
    'wizard': 'w=235 h=205 bc y=184',
    'pilot': 'w=262',
    'crown': 'w=275 h=150 bc y=172 epic',
    'halo': 'w=190 h=70 bc y=112 epic',
    'hardhat': 'w=275 h=165 bc y=182',
    'beret': 'w=275 h=120 bc y=180',
    'nightcap': 'w=215 h=168 bc y=184',
    'paper': 'w=245 h=145 bc y=180',
}
# своё на отдельную картинку: срез изнанки (корона и шапки с помпоном видны снизу — надетыми внутренности не видно), сдвиг
OVERRIDE = {
    'crown-1': 'cut=0,646,1024,646,22',
    'crown-2': 'cut=0,683,1024,683,18',
    'crown-3': 'cut=0,692,1024,692,16',
    'nightcap-1': 'cut=200,626,760,742,18',
    'nightcap-2': 'cut=160,706,800,816,18',
    'hardhat-2': 'dx=-16',
    'hardhat-3': 'dx=-16',
}
for f in sorted(glob.glob('docs/avatars/raw/hat/*')):
    group = os.path.basename(f).rsplit('-', 1)[0]
    name = os.path.splitext(os.path.basename(f))[0]
    subprocess.run(['python3', '-W', 'ignore', 'docs/avatars/tools/fit_part.py', 'hat', f, *OPT[group].split(), *OVERRIDE.get(name, '').split()], check=True)
