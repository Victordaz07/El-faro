"""Pasa las capturas y videos del juego a la página web (web/public/img).

Capturas: PNG de 1290×2796 (430×932 @3x, tamaño de un teléfono grande) → WebP de 900 px de ancho.
Videos: MP4 H.264 de 720 px + su póster WebP, tal cual.

Uso: python3 tools/web/medios.py [carpeta de capturas]   (por defecto /home/claude/capturas)
Las capturas se hacen con los scripts de tools/web/ (shots.mjs, play.mjs, rec.mjs) contra `npx vite preview`.
"""
import sys, shutil
from pathlib import Path
from PIL import Image

SRC = Path(sys.argv[1] if len(sys.argv) > 1 else '/home/claude/capturas')
WEB = Path(__file__).resolve().parents[2] / 'web' / 'public' / 'img'
(WEB / 'shots').mkdir(parents=True, exist_ok=True)
(WEB / 'v').mkdir(parents=True, exist_ok=True)

n = 0
for png in sorted((SRC / 'png').glob('*.png')):
    im = Image.open(png).convert('RGB')
    w = 900
    im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    im.save(WEB / 'shots' / (png.stem + '.webp'), 'WEBP', quality=84, method=6)
    n += 1
v = 0
for f in sorted((SRC / 'vid').glob('*.mp4')) + sorted((SRC / 'vid').glob('p-*.webp')):
    shutil.copy2(f, WEB / 'v' / f.name)
    v += 1
print(f'{n} capturas y {v} videos/pósters en {WEB}')
