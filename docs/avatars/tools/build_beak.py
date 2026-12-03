# Собирает предметы в клюве из docs/avatars/raw/beak/* в public/avatar-parts/beak/*.webp (имя «группа-N»).
#   python3 docs/avatars/tools/build_beak.py
# Для каждой картинки: ax,ay — конец, который гусь держит; bx,by — свободный конец (координаты исходника 1024×1024); длина на холсте.
import subprocess, os, glob, shutil
HOLD = {
    'pencil-1': '900,512,100,512,150',
    'wheat-1': '110,590,900,468,165', 'wheat-2': '110,700,890,305,165',
    'twig-1': '850,558,225,540,140', 'twig-2': '765,545,262,570,140',
    'lollipop-1': '215,785,690,440,150', 'lollipop-2': '195,795,690,350,150',
    'feather-1': '200,600,825,420,150', 'feather-2': '145,540,880,522,150',
    'thermometer-1': '860,430,165,605,135',
    'whistle-1': '280,655,600,455,92',
    'pipe-1': '868,428,175,590,130',
}
# лишнее на исходнике, что закрасить фоном (у трубки — нарисованная тень под ней)
ERASE = {'pipe-1': ['erase=170,810;590,810;590,910;170,910']}
shutil.rmtree('public/avatar-parts/beak', ignore_errors=True)
for f in sorted(glob.glob('docs/avatars/raw/beak/*')):
    name = os.path.splitext(os.path.basename(f))[0]
    subprocess.run(['python3', '-W', 'ignore', 'docs/avatars/tools/fit_part.py', 'beak', f, f'hold={HOLD[name]}', *ERASE.get(name, [])], check=True)
