# Картинки ступеней роста трофеев: docs/avatars/raw/grown/<имя>-s1|s2.jpg → public/avatar-parts/extra-grown/<имя>-s1|s2.webp.
# Вырезает fit_part.py как обычный трофей (слот extra) и переносит результат. Параметры (w, h, seed, solid…) дописывать в OPT.
import glob, os, shutil, subprocess
OPT = {
    'pizza-tower-s2': 'w=155 h=240',
    'pizza-tower-s1': 'w=140 h=245 erase=290,855;424,855;431,918;578,953;578,978;290,978',
}
os.makedirs('public/avatar-parts/extra-grown', exist_ok=True)
for f in sorted(glob.glob('docs/avatars/raw/grown/*.jpg')):
    name = os.path.splitext(os.path.basename(f))[0]
    tmp = f'public/avatar-parts/extra/{name}.webp'
    subprocess.run(['python3', '-W', 'ignore', 'docs/avatars/tools/fit_part.py', 'extra', f, *OPT.get(name, 'w=150 h=220').split()], check=True)
    shutil.move(tmp, f'public/avatar-parts/extra-grown/{name}.webp')
