# Собирает предметы «рядом с гусём» из docs/avatars/raw/extra/* в public/avatar-parts/extra/*.webp (имя «группа-N»).
#   python3 docs/avatars/tools/build_extra.py
# w/h — размер на холсте; erase — закрасить фоном нарисованную тень на полу; seed — точка фона внутри ручки кружки.
import subprocess, glob, os, shutil
OPT = {
    'tea-1': 'w=125 h=140 seed=715,580 erase=250,730;327,730;336,800;420,862;250,875',
    'tea-2': 'w=120 h=140 seed=690,560 erase=668,712;875,712;875,840;560,840;600,815;655,782',
    'tea-3': 'w=125 h=140 seed=690,560',
    'broom-1': 'w=130 h=235 erase=440,878;780,872;780,935;420,935',
    'broom-2': 'w=140 h=235 erase=440,902;640,884;850,872;850,962;432,962',
    'broom-3': 'w=140 h=235 erase=446,884;560,850;810,808;810,942;430,946',
    'potion-1': 'w=115 h=145 erase=232,824;332,824;385,872;640,872;692,824;788,824;788,902;232,902',
    'potion-2': 'w=115 h=145',
    'books-1': 'w=135 h=140',
    'wand-1': 'w=120 h=205',
    'wand-2': 'w=130 h=205 erase=140,896;300,896;420,862;720,778;985,778;985,990;140,990',
    'wand-3': 'w=100 h=215',
    'owl-1.rare': 'w=140 h=165',
    'owl-2.rare': 'w=140 h=165 erase=265,718;397,718;397,775;265,775 erase=482,742;548,742;548,775;482,775 erase=634,718;750,718;750,775;634,775 erase=265,757;750,757;750,780;265,780',
    'owl-3.rare': 'w=120 h=170',
}
shutil.rmtree('public/avatar-parts/extra', ignore_errors=True)
for f in sorted(glob.glob('docs/avatars/raw/extra/*')):
    name = os.path.splitext(os.path.basename(f))[0]  # метка редкости (.rare) — часть имени
    subprocess.run(['python3', '-W', 'ignore', 'docs/avatars/tools/fit_part.py', 'extra', f, *OPT[name].split()], check=True)
