# Собирает причёски из docs/avatars/raw/hair/* в public/avatar-parts/hair/*.webp (имя «группа-N»).
#   python3 docs/avatars/tools/build_hair.py
# put=sx,sy,tx,ty,s — точка исходника → точка холста и масштаб; face — вырезать из парика глаза и клюв; erase — нарисованная тень.
import subprocess, glob, os, shutil
OPT = {
    'bun-1': 'put=520,660,292,166,0.38 erase=230,660;340,660;380,692;660,692;660,778;230,778',
    'curls-1': 'put=512,525,282,160,0.46 face erase=130,755;800,755;800,900;130,900',
    'curls-2': 'put=512,425,282,152,0.50 face erase=230,795;905,795;905,885;230,885',
    'ginger-1': 'put=560,500,292,150,0.40 erase=355,835;685,835;685,915;355,915',
    'ginger-2': 'put=545,672,288,152,0.34',
    'slick-1': 'put=515,392,280,164,0.55 face seed=515,650 erase=320,846;860,846;860,935;320,935',
}
shutil.rmtree('public/avatar-parts/hair', ignore_errors=True)
for f in sorted(glob.glob('docs/avatars/raw/hair/*')):
    name = os.path.splitext(os.path.basename(f))[0]
    subprocess.run(['python3', '-W', 'ignore', 'docs/avatars/tools/fit_part.py', 'hair', f, *OPT[name].split()], check=True)
