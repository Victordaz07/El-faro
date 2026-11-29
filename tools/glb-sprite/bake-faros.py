# Hornea los faros con modelo propio de la Colección con el mismo
# encuadre y la misma ancla de linterna que el faro de fase 2 (faro-solo.glb → LAMP_Y).
# Uso (desde la raíz): npx esbuild tools/glb-sprite/fase2.js --bundle --format=iife --outfile=tools/glb-sprite/fase2.bundle.js
#                      python3 tools/glb-sprite/bake-faros.py
# Los modelos miden 6,5 unidades y la isla 1 unidad = 40 px del juego, así que se escalan por SC para
# que la linterna (y = 5,45) caiga a la misma altura que en faro-solo.glb.
import asyncio, base64, io, json, os, shutil
from playwright.async_api import async_playwright
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
TOOL = os.path.join(ROOT, 'tools', 'glb-sprite')
MODELS = os.path.join(ROOT, 'assets', 'models')
OUT = os.path.join(ROOT, 'assets', 'art', 'fase2')
TMP = os.path.join(TOOL, 'tmp')
PPU = 160  # px por unidad de la isla (40 px del juego × 4), igual que bake-fase2.py

def decode(url): return Image.open(io.BytesIO(base64.b64decode(url.split(',')[1]))).convert('RGBA')

def crop(img, pts, pad=2):
    x0, y0, x1, y1 = img.getbbox()
    x0, y0, x1, y1 = max(0, x0 - pad), max(0, y0 - pad), min(img.width, x1 + pad), min(img.height, y1 + pad)
    return img.crop((x0, y0, x1, y1)), {k: [v[0] - x0, v[1] - y0] for k, v in pts.items()}

def save(img, name, q=88):
    img.save(os.path.join(OUT, name), 'WEBP', quality=q, method=6)
    return os.path.getsize(os.path.join(OUT, name))

# Todos los assets/models/faro-<id>.glb menos faro-solo (el clásico); ONLY=marino,coral hornea solo esos.
FAROS = sorted(f[5:-4] for f in os.listdir(MODELS) if f.startswith('faro-') and f.endswith('.glb') and f != 'faro-solo.glb')
if os.environ.get('ONLY'): FAROS = [f for f in FAROS if f in os.environ['ONLY'].split(',')]
SC = float(os.environ.get('SC', '0.2176'))

async def main():
    os.makedirs(TMP, exist_ok=True)
    for f in FAROS: shutil.copy(os.path.join(MODELS, f'faro-{f}.glb'), os.path.join(TMP, f'faro-{f}.glb'))
    metaPath = os.path.join(OUT, 'meta.json'); meta = json.load(open(metaPath))
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'),
            args=['--allow-file-access-from-files', '--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page()
        pg.on('console', lambda m: print('  [chrome]', m.text) if m.type == 'error' else None)
        open(os.path.join(TOOL, 'fase2.html'), 'w').write('<html><body><script src="fase2.bundle.js"></script></body></html>')
        await pg.goto('file://' + os.path.join(TOOL, 'fase2.html'))
        for f in FAROS:
            r = await pg.evaluate('(a)=>window.bakeStatic(a)', {'parts': [{'url': f'tmp/faro-{f}.glb', 'pos': [0, 0.22, 0], 'scale': SC}], 'ppu': PPU, 'w': 1.0, 'h': 2.4, 'lookY': 0.9, 'points': {'o': [0, 0, 0]}})
            img, q = crop(decode(r['png']), r['pts'])
            print(f, img.size, save(img, f'faro-{f}.webp'), q)
            meta[f'faro-{f}'] = {'w': img.width, 'h': img.height, **q}
        await b.close()
    json.dump(meta, open(metaPath, 'w'), indent=1)

asyncio.run(main())
