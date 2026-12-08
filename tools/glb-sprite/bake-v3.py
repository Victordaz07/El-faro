# Bestiario v3 (dic 2026): hojas de enemigos desde los modelos con esqueleto y clips de assets/models/v3/.
# Uso: python3 tools/glb-sprite/bake-v3.py   (PX=192, ONLY=cangrejo,medusa)
import asyncio, base64, json, os, shutil
from playwright.async_api import async_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
TOOL = os.path.join(ROOT, 'tools', 'glb-sprite')
KINDS = ['cangrejo', 'medusa', 'anguila', 'pez-globo', 'tortuga', 'ermitano', 'sardina',
         'caballito', 'estrella', 'langosta', 'pez-leon', 'narval', 'foca', 'pez-igneo', 'tortuga-volcanica', 'rape', 'medusa-fantasma', 'dragon-algas', 'marinero', 'raya', 'tiburon']
if os.environ.get('ONLY'): KINDS = os.environ['ONLY'].split(',')
PX = int(os.environ.get('PX', '192'))
FR = int(os.environ.get('FR', '6'))
# Las altas (caballito, medusa fantasma) necesitan más encuadre; el juego escala con ppu, así que el tamaño no cambia
HALF = {'caballito': 0.98, 'medusa-fantasma': 0.92, 'marinero': 0.98}
async def main():
    os.makedirs(os.path.join(TOOL, 'tmp', 'v3'), exist_ok=True)
    for k in KINDS:
        shutil.copy(os.path.join(ROOT, 'assets', 'models', 'v3', f'enemigo-{k}.glb'), os.path.join(TOOL, 'tmp', 'v3', f'{k}.glb'))
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'),
            args=['--allow-file-access-from-files', '--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page()
        await pg.goto('file://' + os.path.join(TOOL, 'sheet.html'))
        mp = os.path.join(TOOL, 'tmp', 'v3', 'meta.json')
        out = json.load(open(mp)) if os.path.exists(mp) else {}
        for k in KINDS:
            res = await pg.evaluate('([k,px,fr,h])=>window.makeSheetClip(`tmp/v3/${k}.glb`,k,px,16,fr,32,h,{lookY:0.18+(h-0.72)*0.8})', [k, PX, FR, HALF.get(k, 0.72)])
            open(os.path.join(TOOL, 'tmp', 'v3', f'{k}.png'), 'wb').write(base64.b64decode(res['png'].split(',')[1]))
            out[k] = res['meta']
            print(k, res['meta'])
        json.dump(out, open(mp, 'w'), indent=1)
        await b.close()
asyncio.run(main())
