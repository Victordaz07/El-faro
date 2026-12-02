#!/usr/bin/env python3
"""Convierte el arte del juego web (WebP) a PNG para libGDX y copia los metadatos.
Uso: python3 native/tools/prepare_assets.py   (desde la raíz del repositorio)"""
import json, os, shutil, sys
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SRC = os.path.join(ROOT, 'assets', 'art')
DST = os.path.join(ROOT, 'native', 'android', 'src', 'main', 'assets', 'art')

# (carpeta de origen, patrón de nombres a convertir; None = todos)
GROUPS = [
    ('enemigos', None), ('fase2', None), ('mejoras', None),
    ('ui', None), ('barcos', None), ('costa', None), ('armas', None), ('arsenal', None), ('catalogo', None),
    ('botones', None), ('bendiciones', None), ('investigacion', None), ('coleccion', None), ('logros', None),
    ('menu', None), ('jefes-escenas', None),
]

def wanted(name, pats):
    if pats is None: return True
    import fnmatch
    return any(fnmatch.fnmatch(name, p) for p in pats)

n = 0
for folder, pats in GROUPS:
    d = os.path.join(SRC, folder)
    if not os.path.isdir(d): continue
    for f in sorted(os.listdir(d)):
        p = os.path.join(d, f)
        if not os.path.isfile(p): continue
        stem, ext = os.path.splitext(f)
        out = os.path.join(DST, folder)
        os.makedirs(out, exist_ok=True)
        if ext == '.webp' and wanted(stem, pats):
            Image.open(p).convert('RGBA').save(os.path.join(out, stem + '.png'), optimize=True); n += 1
        elif ext == '.json':
            shutil.copy(p, os.path.join(out, f))
# Arte suelto de assets/art: fondo y capa del faro del menú (JPG/PNG) y retratos de jefes
top = os.path.join(DST, 'top'); os.makedirs(top, exist_ok=True)
for f in sorted(os.listdir(SRC)):
    stem, ext = os.path.splitext(f)
    if ext != '.webp': continue
    im = Image.open(os.path.join(SRC, f))
    if stem == 'menu-fondo': im.convert('RGB').save(os.path.join(top, stem + '.jpg'), quality=88); n += 1
    elif stem == 'menu-faro' or stem.startswith('jefe-'):
        if stem.startswith('jefe-'): im = im.resize((256, 256), Image.LANCZOS)
        im.convert('RGBA').save(os.path.join(top, stem + '.png'), optimize=True); n += 1
print('PNG convertidos:', n)

# Jefes épicos y Mega Kraken: hojas de una fila por capa → una imagen por capa en cuadrícula (máx. 4096 px de ancho)
def repack(src_img, px, row, n, out_path):
    cols = max(1, min(n, 4096 // px)); rows = (n + cols - 1) // cols
    sheet = Image.new('RGBA', (cols * px, rows * px), (0, 0, 0, 0))
    for i in range(n):
        fr = src_img.crop((i * px, row * px, (i + 1) * px, (row + 1) * px))
        sheet.paste(fr, ((i % cols) * px, (i // cols) * px))
    sheet.save(out_path, optimize=True)
    return cols
epic = {}
ej = os.path.join(DST, 'jefes'); os.makedirs(ej, exist_ok=True)
jm = json.load(open(os.path.join(SRC, 'jefes', 'meta.json')))
for name, m in jm.items():
    im = Image.open(os.path.join(SRC, 'jefes', name + '.webp')).convert('RGBA')
    layers = {}
    for layer, (row, n) in m['rows'].items():
        cols = repack(im, m['px'], row, n, os.path.join(ej, f'{name}-{layer}.png')); n_ = n
        layers[layer] = {'n': n_, 'cols': cols}; n += 0
    epic[name] = {'px': m['px'], 'ox': m['ox'], 'oy': m['oy'], 'ppu': m['ppu'], 'layers': layers}
km = json.load(open(os.path.join(SRC, 'kraken', 'meta.json')))
for name, m in km.items():
    im = Image.open(os.path.join(SRC, 'kraken', name + '.webp')).convert('RGBA')
    cols = repack(im, m['px'], 0, m['frames'], os.path.join(ej, f'{name}-body.png'))
    epic[name] = {'px': m['px'], 'ox': m['ox'], 'oy': m['oy'], 'ppu': m['ppu'], 'layers': {'body': {'n': m['frames'], 'cols': cols}}}
json.dump(epic, open(os.path.join(ej, 'epic.json'), 'w'), indent=1)
print('jefes épicos:', ', '.join(epic))
