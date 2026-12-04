# Картинки ступеней роста трофеев: docs/avatars/raw/grown/<имя>-s1|s2.jpg → public/avatar-parts/extra-grown/<имя>-s1|s2.webp.
# Вырезает fit_part.py как обычный трофей (слот extra) и переносит результат. Параметры (w, h, seed, solid…) дописывать в OPT.
import glob, os, shutil, subprocess
OPT = {}
os.makedirs('public/avatar-parts/extra-grown', exist_ok=True)
for f in sorted(glob.glob('docs/avatars/raw/grown/*.jpg')):
    name = os.path.splitext(os.path.basename(f))[0]
    tmp = f'public/avatar-parts/extra/{name}.webp'
    subprocess.run(['python3', '-W', 'ignore', 'docs/avatars/tools/fit_part.py', 'extra', f, *OPT.get(name, 'w=150 h=220').split()], check=True)
    shutil.move(tmp, f'public/avatar-parts/extra-grown/{name}.webp')
