# Собирает предметы «рядом с гусём» из docs/avatars/raw/extra/* в public/avatar-parts/extra/*.webp (имя «группа-N»).
#   python3 docs/avatars/tools/build_extra.py
# w/h — размер на холсте; erase — закрасить фоном нарисованную тень на полу; seed — точка фона внутри ручки кружки.
import subprocess, glob, os, shutil
OPT = {
    # трофеи профессий (lib/careerGear.ts)
    'pizza-tower': 'w=135 h=235 erase=255,862;332,862;332,930;255,930 erase=603,862;720,862;720,930;603,930',
    'giant-bubble': 'w=135 h=215 solid',
    'pickles': 'w=115 h=170 solid',
    'icecream-tower': 'w=120 h=235 solid',
    'pretzel': 'w=150 h=140 seed=365,430 seed=660,420 seed=515,615',
    'big-fish': 'w=155 h=180 erase=235,745;326,745;348,835;235,835 erase=694,745;790,745;790,835;668,835',
    'cactus': 'w=105 h=205 solid',
    'latte': 'w=150 h=140 seed=830,580',
    'honey': 'w=150 h=180 erase=255,762;322,762;372,840;255,840 erase=705,762;775,762;775,840;655,840',
    'taxi-car': 'w=185 h=140',
    'rescued-kitten': 'w=150 h=185 solid',
    'cheese-wheel': 'w=170 h=130 solid',
    'choco-rabbit': 'w=115 h=210',
    'cannon': 'w=185 h=140',
    'guitar': 'w=120 h=240',
    'sunflower': 'w=135 h=235 solid',
    'golden-boot': 'w=165 h=185 erase=290,712;390,712;390,790;290,790 erase=637,712;750,712;750,790;637,790 erase=736,500;790,500;790,565;736,565',
    'music-box': 'w=145 h=180 solid',
    'ramen': 'w=180 h=140',
    'rabbit-hat': 'w=130 h=205',
    'octopus': 'w=165 h=145 seed=680,522 seed=312,455 seed=668,641',
    'turntable': 'w=195 h=135',
    'film-award': 'w=135 h=215',
    'piggy': 'w=185 h=165',
    'diamond': 'w=180 h=150 solid',
    'jar-blackhole': 'w=125 h=175',
    'baby-giraffe': 'w=130 h=250 seed=540,700 solid',
    'parrot-chest': 'w=180 h=190',
    'space-potato': 'w=150 h=165',
    'baby-dragon': 'w=125 h=210',
    'diamond-broom': 'w=195 h=245 dx=22 erase=338,876;565,872;565,945;285,945',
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
subprocess.run(['python3', '-W', 'ignore', 'docs/avatars/tools/build_item_shadow.py'], check=True)
