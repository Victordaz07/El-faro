# Genera las hojas de sprites de barcos y objetos de los modos nuevos (necesita Chrome y Playwright).
# Uso (desde la raíz del repo):
#   npx esbuild tools/glb-sprite/sheet.js --bundle --format=iife --outfile=tools/glb-sprite/sheet.bundle.js
#   python3 tools/glb-sprite/bake-barcos.py
# Escribe assets/art/barcos/*.webp + meta.json
import asyncio, base64, io, json, os, shutil
from PIL import Image
from playwright.async_api import async_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
TOOL = os.path.join(ROOT, 'tools', 'glb-sprite')
OUT = os.path.join(ROOT, 'assets', 'art', 'barcos')
# nombre: (px por cuadro, direcciones, cuadros, semilado de la cámara)
KINDS = {
    'barco-jugador': (448, 16, 1, 0.88), 'barco-jugador-velas': (448, 16, 2, 0.88), 'barco-jugador-canon': (448, 16, 1, 0.88), 'barco-guerra': (144, 16, 4, 0.9), 'barco-suministros': (128, 16, 4, 0.9),
    'barco-pirata': (288, 16, 1, 0.9), 'barco-capitan': (384, 16, 1, 0.95),
    'barco-abordador': (96, 16, 4, 0.8),
    # Galeón de la Travesía: solo cruza de lado (rumbo 0 o π), así que basta con 2 direcciones en alta resolución
    'barco-galeon': (640, 2, 4, 0.72),
    # Faro de la Travesía: una sola vista (de frente) en alta resolución; 4 cuadros de lente, bandera y espuma
    'faro-travesia': (1024, 1, 4, 0.97),
    'barco-mega': (384, 24, 1, 0.72),
    # Mega barco por capas: el casco sin armas y cada arma sola (columna = arma, en el orden de MEGA.guns de game.ts)
    'barco-mega-casco': (384, 24, 1, 0.72),
    'barco-mega-armas': (256, 24, 10, 0.72),
    'objeto-barril': (64, 8, 1, 0.72), 'objeto-restos': (64, 8, 2, 0.72), 'objeto-cofre': (64, 8, 4, 0.72),
}
MEGA_GUNS = ['Bow_Cannon', 'Mortar_Center', 'Cannon_L1', 'Cannon_L2', 'Cannon_L3', 'Cannon_R1', 'Cannon_R2', 'Cannon_R3', 'Ballista_L', 'Ballista_R']
SRC = {'barco-mega-casco': 'barco-mega', 'barco-mega-armas': 'barco-mega', 'barco-jugador-velas': 'barco-jugador', 'barco-jugador-canon': 'barco-jugador'}
LAYERS = {'barco-mega-casco': [{'hide': MEGA_GUNS}], 'barco-mega-armas': [{'only': [n], 'occlude': True} for n in MEGA_GUNS]}
async def main():
    os.makedirs(os.path.join(TOOL, 'tmp'), exist_ok=True); os.makedirs(OUT, exist_ok=True)
    only = os.environ.get('ONLY')  # p. ej. ONLY=barco-mega: hornea solo esos y conserva el resto del meta.json
    kinds = {k: v for k, v in KINDS.items() if not only or k in only.split(',')}
    for k in kinds: shutil.copy(os.path.join(ROOT, 'assets', 'models', f'{SRC.get(k, k)}.glb'), os.path.join(TOOL, 'tmp', f'{k}.glb'))
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'),
            args=['--allow-file-access-from-files', '--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page()
        await pg.goto('file://' + os.path.join(TOOL, 'sheet.html'))
        mp = os.path.join(OUT, 'meta.json')
        meta = json.load(open(mp)) if only and os.path.exists(mp) else {}
        for k, (px, dirs, frames, half) in kinds.items():
            res = await pg.evaluate('([k,px,d,f,h,l])=>window.makeSheet(`tmp/${k}.glb`,k,px,d,f,32,h,l)', [k, px, dirs, frames, half, LAYERS.get(k)])
            im = Image.open(io.BytesIO(base64.b64decode(res['png'].split(',')[1]))).convert('RGBA')
            im.save(os.path.join(OUT, f'{k}.webp'), 'WEBP', quality=88, method=6)
            meta[k] = res['meta']; print(k, im.size, os.path.getsize(os.path.join(OUT, f'{k}.webp')) // 1024, 'KB')
        json.dump(meta, open(os.path.join(OUT, 'meta.json'), 'w'), indent=1)
        await b.close()
asyncio.run(main())
