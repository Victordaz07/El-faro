# Jefes del bestiario v3 (dic 2026): hornea los 5 jefes y sus piezas desde assets/models/v3/ con makeBoss (sheet.js),
# en el MISMO formato de hojas que antes (filas = capas, cuadros = poses), así el juego no cambia:
#   assets/art/jefes/{cangrejo,serpiente,anillo,titan,leviatan,senuelo}.webp + meta.json
#   assets/art/kraken/{kraken-mega,kraken-tentaculo}.webp + meta.json
# Las poses especiales (caparazón, aliento, lanzar, golpe, mordida, rugido, muerte) se arman girando huesos sobre el clip Idle.
# Uso: npx esbuild tools/glb-sprite/sheet.js --bundle --format=iife --outfile=tools/glb-sprite/sheet.bundle.js
#      python3 tools/glb-sprite/bake-jefes-v3.py      (ONLY=titan,cangrejo · OUT=/tmp/x para probar sin tocar assets)
import asyncio, base64, io, json, math, os, shutil
from PIL import Image
from playwright.async_api import async_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
TOOL = os.path.join(ROOT, 'tools', 'glb-sprite')
OUTJ = (os.environ['OUT'] + '/jefes') if os.environ.get('OUT') else os.path.join(ROOT, 'assets', 'art', 'jefes')
OUTK = (os.environ['OUT'] + '/kraken') if os.environ.get('OUT') else os.path.join(ROOT, 'assets', 'art', 'kraken')
M = lambda n: f'tmp/v3/{n}.glb'
E = math.radians(32)
idle = lambda n, **k: [dict(clip={'body': ['Idle', i / n]}, **k) for i in range(n)]
def dead(d, **k): return dict(clip={'body': ['Idle', 0]}, dead=d, glow=1 - 0.9 * d, **k)

# ---- Rey Cangrejo: cuerpo (sin pinzas) + pinza derecha y su reflejo en los sockets ----
CLAW_S = 0.78
def claw(side, g=None, i=0, n=4):
    nm = 'clawL' if side == 'L' else 'clawR'
    q = dict(show=[nm], clip={'body': ['Idle', 0], nm: ['Idle', i / n]})
    if g is not None: q['clip'][nm] = ['Attack', 0.5]; q['bones'] = [[nm, 'Royal_Right_Arm', 0.5 * g, 0, 0], [nm, 'Royal_Right_Movable_Finger', 0, 0, 0.35 * g]]
    return q
CANGREJO = dict(px=384, half=0.56, lookY=0.12, body=dict(url=M('jefe-cangrejo'), width=0.8),
  parts={'clawL': dict(url=M('jefe-cangrejo-pinza'), socket='Claw_L_Socket', mirror=True, scale=CLAW_S),
         'clawR': dict(url=M('jefe-cangrejo-pinza'), socket='Claw_R_Socket', scale=CLAW_S)},
  rows=[dict(name='body', frames=[dict(q, show=['body']) for q in idle(8) + [dict(clip={'body': ['Idle', 0]}, squash=0.5), dict(clip={'body': ['Idle', 0]}, squash=1), dead(0.5), dead(1)]]),
        dict(name='clawL', frames=[claw('L', i=i) for i in range(4)] + [claw('L', g) for g in (0.4, 0.8, 1, 1)]),
        dict(name='clawR', frames=[claw('R', i=i) for i in range(4)] + [claw('R', g) for g in (0.4, 0.8, 1, 1)])])

# ---- Serpiente: cabeza y cuello; el aliento echa el cuello atrás y abre la mandíbula ----
SER_BASE = [['body', 'Neck_1', -0.35, 0, 0], ['body', 'Head', 0.3, 0, 0]]  # se alza y mira de tres cuartos
def breath(b): return dict(clip={'body': ['Idle', 0]}, bones=SER_BASE + [['body', 'Neck_2', -0.25 * b, 0, 0], ['body', 'Head', 0.15 * b, 0, 0], ['body', 'Jaw', 0.9 * b, 0, 0]], glow=1 + 0.8 * b)
SERPIENTE = dict(px=320, half=0.7, lookY=0.45, body=dict(url=M('jefe-serpiente'), height=1.0, rotY=0.6),
  rows=[dict(name='body', frames=[dict(q, bones=SER_BASE) for q in idle(8)] + [breath(b) for b in (0.25, 0.55, 0.85, 1, 1)] + [dict(dead(d), bones=SER_BASE) for d in (0.5, 1)])])
ANILLO = dict(px=192, half=0.58, lookY=0.18, body=dict(url=M('jefe-serpiente-anillo'), width=1.0, rotY=math.pi / 2),
  rows=[dict(name='body', frames=idle(6))])

# ---- Titán: cuerpo con el núcleo + 6 placas colocadas donde el juego las espera (TITAN_PLATES, fracciones del ancho) ----
# Placas sobre el pecho (2×2 encima del núcleo) y los hombros, en unidades del modelo ya escalado (ancho 1.0).
# Sus centros en pantalla (x, −Y·cos32 + Z·sen32) son TITAN_PLATES en game.ts: si cambian aquí, cambiarlas allá.
PLATES3 = [(-0.075, 0.36, 0.15), (0.075, 0.36, 0.15), (-0.075, 0.25, 0.16), (0.075, 0.25, 0.16), (-0.3, 0.44, 0.04), (0.3, 0.44, 0.04)]
def plate_at(i):
    x, y, z = PLATES3[i]
    return dict(url=M('jefe-titan-placa'), at=[x, y - 0.06, z], scale=0.25 if i < 4 else 0.32, rot=[-0.2, (0.45 if x > 0 else -0.45) * (i >= 4), 0])
def titan_arms(r, l): return [['body', 'R_Shoulder', 0, 0, r], ['body', 'L_Shoulder', 0, 0, -l]]
TB = lambda **k: dict(clip={'body': ['Idle', 0]}, show=['body'], **k)
TITAN = dict(px=384, half=0.7, lookY=0.24, body=dict(url=M('jefe-titan'), width=1.0),
  parts={f'p{i}': plate_at(i) for i in range(6)},
  rows=[dict(name='body', frames=[dict(q, show=['body']) for q in idle(8)] + [TB(bones=titan_arms(1.2 * v, 0)) for v in (0.4, 0.8, 1, 0.5)]
             + [TB(bones=titan_arms(1.1 * v, 1.1 * v)) for v in (0.5, 1, 0.3)] + [dict(dead(0.5), show=['body']), dict(dead(1), show=['body'], glow=0.15)]),
        dict(name='plates', frames=[dict(show=[f'p{i}'], clip={'body': ['Idle', 0]}) for i in range(6)])])

# ---- Leviatán y su señuelo ----
LEVIATAN = dict(px=384, half=0.7, lookY=0.2, body=dict(url=M('jefe-leviatan'), width=0.95),
  rows=[dict(name='body', frames=idle(8) + [dict(clip={'body': ['Idle', 0]}, bones=[['body', 'Mandible', 0.55 * v, 0, 0]], glow=1 + 0.6 * v) for v in (0.3, 0.65, 1, 1)] + [dead(0.5), dead(1)])])
SENUELO = dict(px=160, half=0.62, lookY=0.45, body=dict(url=M('jefe-leviatan-senuelo'), height=1.0),
  rows=[dict(name='body', frames=idle(6))])

# ---- Kraken (Costa y campaña): cuerpo y tentáculo, hojas de una fila ----
KARMS = [f'Arm_{s}{i}_1' for s in 'LR' for i in (1, 2, 3)]
def roar(r): return dict(clip={'body': ['Idle', 0]}, bones=[['body', 'Mantle', -0.25 * r, 0, 0]] + [['body', a, 0, 0, (0.45 if a[4] == 'L' else -0.45) * r] for a in KARMS], glow=1 + 1.2 * r)
KRAKEN = dict(px=384, half=0.56, lookY=0.12, body=dict(url=M('jefe-kraken'), width=1.0),
  rows=[dict(name='body', frames=idle(8) + [roar(r) for r in (0.2, 0.45, 0.7, 0.9, 1.0, 0.75)] + [dead(0.5), dead(1)])])
STRIKE = ((-0.1, -0.03), (-0.16, -0.05), (0.15, 0.02), (0.38, 0.05), (0.6, 0.08), (0.08, 0.02))
def strike(b, c): return dict(clip={'body': ['Idle', 0]}, bones=[['body', 'Tentacle_1', 1.4 * b, 0, 0], ['body', 'Tentacle_2', 1.2 * b, 0, 0]] + [['body', f'Tentacle_{i}', c * (5 + i), 0, 0] for i in (3, 4, 5)])
TENT = dict(px=256, half=1.02, lookY=0.1, body=dict(url=M('kraken-tentaculo'), height=1.05),
  rows=[dict(name='body', frames=idle(6) + [strike(b, c) for b, c in STRIKE])])

# ---- Hidra del Kelp (mar 6): casco del naufragio + 3 cabezas en Head_L/C/R_Socket (filas aparte: el juego las rompe por separado) ----
HEADS = {'hL': 'Head_L_Socket', 'hC': 'Head_C_Socket', 'hR': 'Head_R_Socket'}
def head(nm, i=None, a=None, n=4):
    q = dict(show=[nm], clip={'body': ['Idle', 0], nm: ['Idle', (i or 0) / n]})
    if a is not None: q['clip'][nm] = ['Attack', a]; q['glow'] = 1.6
    return q
HIDRA = dict(px=384, half=0.8, lookY=0.36, body=dict(url=M('jefe-hidra'), width=1.0),
  parts={nm: dict(url=M('jefe-hidra-cabeza'), socket=s) for nm, s in HEADS.items()},
  rows=[dict(name='body', frames=[dict(q, show=['body']) for q in idle(8) + [dict(clip={'body': ['Attack', a]}, glow=1.5) for a in (0.25, 0.45, 0.6, 0.8)] + [dead(0.5), dead(1)]])]
       + [dict(name=nm, frames=[head(nm, i=i) for i in range(4)] + [head(nm, a=a) for a in (0.25, 0.45, 0.6, 0.8)]) for nm in HEADS])

# ---- Señor de la Tormenta (mar 7, jefe final): cuerpo sin orbes + el orbe solo (el juego los hace girar alrededor) ----
TORMENTA = dict(px=384, half=0.8, lookY=0.42, body=dict(url=M('jefe-tormenta'), width=1.0),
  rows=[dict(name='body', frames=idle(8) + [dict(clip={'body': ['Attack', a]}, glow=1 + 1.2 * a) for a in (0.2, 0.4, 0.6, 0.8)] + [dead(0.5), dead(1)])])
ORBE = dict(px=160, half=0.72, lookY=0.5, body=dict(url=M('jefe-tormenta-orbe'), height=1.0),
  rows=[dict(name='body', frames=idle(6) + [dict(clip={'body': ['Attack', a]}, glow=2) for a in (0.3, 0.6)])])

JEFES = {'cangrejo': CANGREJO, 'serpiente': SERPIENTE, 'anillo': ANILLO, 'titan': TITAN, 'leviatan': LEVIATAN, 'senuelo': SENUELO,
         'kraken-mega': KRAKEN, 'kraken-tentaculo': TENT, 'hidra': HIDRA, 'tormenta': TORMENTA, 'orbe': ORBE}
async def main():
    os.makedirs(os.path.join(TOOL, 'tmp', 'v3'), exist_ok=True); os.makedirs(OUTJ, exist_ok=True); os.makedirs(OUTK, exist_ok=True)
    for f in os.listdir(os.path.join(ROOT, 'assets', 'models', 'v3')):
        shutil.copy(os.path.join(ROOT, 'assets', 'models', 'v3', f), os.path.join(TOOL, 'tmp', 'v3', f))
    only = os.environ.get('ONLY')
    todo = {k: v for k, v in JEFES.items() if not only or k in only.split(',')}
    mj, mk = os.path.join(OUTJ, 'meta.json'), os.path.join(OUTK, 'meta.json')
    metaJ = json.load(open(mj)) if os.path.exists(mj) else {}
    metaK = json.load(open(mk)) if os.path.exists(mk) else {}
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'),
            args=['--allow-file-access-from-files', '--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page()
        pg.on('console', lambda m: print('console:', m.text) if m.type == 'error' else None)
        await pg.goto('file://' + os.path.join(TOOL, 'sheet.html'))
        for k, spec in todo.items():
            res = await pg.evaluate('(s)=>window.makeBoss(s)', spec)
            im = Image.open(io.BytesIO(base64.b64decode(res['png'].split(',')[1]))).convert('RGBA')
            m = res['meta']
            if k.startswith('kraken'):
                im.save(os.path.join(OUTK, f'{k}.webp'), 'WEBP', quality=86, method=6)
                metaK[k] = {'px': m['px'], 'frames': m['rows']['body'][1], 'half': m['half'], 'ox': m['ox'], 'oy': m['oy'], 'ppu': m['ppu']}
                path = os.path.join(OUTK, f'{k}.webp')
            else:
                im.save(os.path.join(OUTJ, f'{k}.webp'), 'WEBP', quality=86, method=6)
                metaJ[k] = {'px': m['px'], 'ox': m['ox'], 'oy': m['oy'], 'ppu': m['ppu'], 'rows': m['rows']}
                path = os.path.join(OUTJ, f'{k}.webp')
            print(k, im.size, os.path.getsize(path) // 1024, 'KB', 'escala', round(m['scale'], 3))
        json.dump(metaJ, open(mj, 'w'), indent=1); json.dump(metaK, open(mk, 'w'), indent=1)
        await b.close()
asyncio.run(main())
