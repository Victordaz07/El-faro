# Hornea los 4 jefes épicos (necesita Chrome y Playwright). Cada hoja tiene FILAS (capas) con el mismo encuadre:
# el cuerpo sin sus piezas y cada pieza sola, así el juego dibuja solo las piezas que siguen vivas.
# Uso (desde la raíz del repo):
#   npx esbuild tools/glb-sprite/sheet.js --bundle --format=iife --outfile=tools/glb-sprite/sheet.bundle.js
#   python3 tools/glb-sprite/bake-jefes.py            (ONLY=cangrejo,titan para hornear solo algunos)
# Escribe assets/art/jefes/<jefe>.webp + meta.json  ({ px, ox, oy, ppu, rows: { capa: [fila, cuadros] } })
import asyncio, base64, io, json, os, shutil
from PIL import Image
from playwright.async_api import async_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
TOOL = os.path.join(ROOT, 'tools', 'glb-sprite')
OUT = os.path.join(ROOT, 'assets', 'art', 'jefes')
idle = lambda n, **k: [dict(t=i / n, **k) for i in range(n)]
CLAWS = ['Claw_L', 'Claw_R']
PLATES = [f'Plate_{i}' for i in range(1, 7)]
# jefe: (modelo, px, semilado, mira a la altura, { capa: poses })
JEFES = {
 'cangrejo': ('jefe-cangrejo-mega', 384, 0.56, 0.12, {
   'body': [dict(q, hide=CLAWS) for q in idle(8) + [dict(t=0, shell=0.6), dict(t=0, shell=1), dict(t=0, dead=0.5), dict(t=0, dead=1)]],
   'clawL': [dict(q, only=['Claw_L']) for q in idle(4) + [dict(t=0, grip=g) for g in (0.4, 0.8, 1, 1)]],
   'clawR': [dict(q, only=['Claw_R']) for q in idle(4) + [dict(t=0, grip=g) for g in (0.4, 0.8, 1, 1)]],
 }),
 'serpiente': ('jefe-serpiente-cabeza', 320, 0.62, 0.42, {
   'body': idle(8) + [dict(t=0, breath=b) for b in (0.25, 0.55, 0.85, 1, 1)] + [dict(t=0, dead=0.5), dict(t=0, dead=1)],
 }),
 'anillo': ('jefe-serpiente-anillo', 192, 0.58, 0.18, {'body': idle(6)}),
 'titan': ('jefe-titan-mega', 384, 0.58, 0.2, {
   'body': [dict(q, hide=PLATES) for q in idle(8) + [dict(t=0, thr=v) for v in (0.4, 0.8, 1, 0.5)] + [dict(t=0, slam=v) for v in (0.5, 1, 0.3)] + [dict(t=0, dead=0.5), dict(t=0, dead=1, core=0)]],
   'plates': [dict(t=0, only=[p]) for p in PLATES],
 }),
 'leviatan': ('jefe-leviatan-mega', 384, 0.56, 0.14, {
   'body': idle(8) + [dict(t=0, bite=v) for v in (0.3, 0.65, 1, 1)] + [dict(t=0, dead=0.5), dict(t=0, dead=1)],
 }),
 'senuelo': ('jefe-leviatan-senuelo', 160, 0.62, 0.45, {'body': idle(6)}),
}
async def main():
    os.makedirs(os.path.join(TOOL, 'tmp'), exist_ok=True); os.makedirs(OUT, exist_ok=True)
    only = os.environ.get('ONLY')
    jefes = {k: v for k, v in JEFES.items() if not only or k in only.split(',')}
    mp = os.path.join(OUT, 'meta.json')
    meta = json.load(open(mp)) if only and os.path.exists(mp) else {}
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'),
            args=['--allow-file-access-from-files', '--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page()
        await pg.goto('file://' + os.path.join(TOOL, 'sheet.html'))
        for k, (model, px, half, look, rows) in jefes.items():
            shutil.copy(os.path.join(ROOT, 'assets', 'models', f'{model}.glb'), os.path.join(TOOL, 'tmp', f'{model}.glb'))
            ims, m = [], None
            for name, poses in rows.items():
                res = await pg.evaluate('([k,px,q,h,l])=>window.makePoses(`tmp/${k}.glb`,k,px,q,32,h,l)', [model, px, poses, half, look])
                ims.append((name, len(poses), Image.open(io.BytesIO(base64.b64decode(res['png'].split(',')[1]))).convert('RGBA')))
                m = res['meta']
            W = max(im.width for _, _, im in ims)
            sheet = Image.new('RGBA', (W, px * len(ims)), (0, 0, 0, 0))
            for i, (_, _, im) in enumerate(ims): sheet.paste(im, (0, i * px))
            sheet.save(os.path.join(OUT, f'{k}.webp'), 'WEBP', quality=86, method=6)
            meta[k] = {'px': px, 'ox': m['ox'], 'oy': m['oy'], 'ppu': m['ppu'], 'rows': {n: [i, c] for i, (n, c, _) in enumerate(ims)}}
            print(k, sheet.size, os.path.getsize(os.path.join(OUT, f'{k}.webp')) // 1024, 'KB')
        json.dump(meta, open(mp, 'w'), indent=1)
        await b.close()
asyncio.run(main())
