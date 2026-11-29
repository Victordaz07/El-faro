# Hornea el Mega Kraken de la Costa (cuerpo + tentáculo) en hojas de una fila, cada cuadro una pose (necesita Chrome y Playwright).
# Uso (desde la raíz del repo):
#   npx esbuild tools/glb-sprite/sheet.js --bundle --format=iife --outfile=tools/glb-sprite/sheet.bundle.js
#   python3 tools/glb-sprite/bake-kraken.py
# Escribe assets/art/kraken/kraken-mega.webp, kraken-tentaculo.webp + meta.json
# Cuerpo: cuadros 0-7 reposo (brazos, mandíbula, ojos), 8-13 rugido/embestida (roar 0→1→0.6), 14-15 muere (cierra los ojos).
# Tentáculo: cuadros 0-5 vaivén, 6-11 golpe (se echa atrás, se curva sobre la muralla y rebota).
import asyncio, base64, io, json, os, shutil
from PIL import Image
from playwright.async_api import async_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
TOOL = os.path.join(ROOT, 'tools', 'glb-sprite')
OUT = os.path.join(ROOT, 'assets', 'art', 'kraken')
BODY = [{'t': i / 8, 'roar': 0} for i in range(8)] + [{'t': 0, 'roar': r} for r in (0.2, 0.45, 0.7, 0.9, 1.0, 0.75)] + \
       [{'t': 0, 'roar': 0, 'dead': d} for d in (0.5, 1.0)]
TENT = [{'t': i / 6, 'curl': -0.02, 'sway': 0.07} for i in range(6)] + \
       [{'t': 0, 'base': b, 'curl': c, 'sway': 0.02} for b, c in ((-0.1, -0.03), (-0.16, -0.05), (0.15, 0.02), (0.38, 0.05), (0.6, 0.08), (0.08, 0.02))]
# nombre: (px por cuadro, poses, semilado de la cámara, altura a la que mira, elevación de la cámara)
# El golpe del tentáculo se dobla desde la base (q.base): cae hacia +Z (la muralla) y la punta queda abajo, delante.
KINDS = {'kraken-mega': (384, BODY, 0.56, 0.12, 32), 'kraken-tentaculo': (256, TENT, 0.95, 0.08, 32)}
async def main():
    os.makedirs(os.path.join(TOOL, 'tmp'), exist_ok=True); os.makedirs(OUT, exist_ok=True)
    for k in KINDS: shutil.copy(os.path.join(ROOT, 'assets', 'models', f'{k}.glb'), os.path.join(TOOL, 'tmp', f'{k}.glb'))
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'),
            args=['--allow-file-access-from-files', '--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page()
        await pg.goto('file://' + os.path.join(TOOL, 'sheet.html'))
        meta = {}
        for k, (px, poses, half, look, elev) in KINDS.items():
            res = await pg.evaluate('([k,px,q,h,l,e])=>window.makePoses(`tmp/${k}.glb`,k,px,q,e,h,l)', [k, px, poses, half, look, elev])
            im = Image.open(io.BytesIO(base64.b64decode(res['png'].split(',')[1]))).convert('RGBA')
            im.save(os.path.join(OUT, f'{k}.webp'), 'WEBP', quality=88, method=6)
            meta[k] = res['meta']; print(k, im.size, os.path.getsize(os.path.join(OUT, f'{k}.webp')) // 1024, 'KB')
        json.dump(meta, open(os.path.join(OUT, 'meta.json'), 'w'), indent=1)
        await b.close()
asyncio.run(main())
