# Собирает все шапки из docs/avatars/raw/hat/*.jpg|png в public/avatar-parts/hat/*.webp (имя «группа-N»: варианты одной шапки выпадают случайно).
#   python3 docs/avatars/tools/build_hats.py
# Опции у каждой: w — ширина, h — макс. высота, bc/tc — по какому краю ставить, y — уровень, flip — зеркально, epic/rare — редкость.
import subprocess, os, glob
OPT = {
    'ushanka': 'flip',
    'graduate': 'w=275',
    'wizard': 'w=190 h=185 bc',
    'pilot': 'w=240',
    'crown': 'w=200 h=120 bc y=172 epic',
    'halo': 'w=190 h=70 bc y=112 epic',
    'hardhat': 'w=250 h=150 bc y=178',
    'beret': 'w=235 h=95 bc y=176',
    'nightcap': 'w=200 h=165 bc y=176',
    'paper': 'w=225 h=130 bc y=176',
}
for f in sorted(glob.glob('docs/avatars/raw/hat/*')):
    group = os.path.basename(f).rsplit('-', 1)[0]
    subprocess.run(['python3', '-W', 'ignore', 'docs/avatars/tools/fit_part.py', 'hat', f, *OPT[group].split()], check=True)
