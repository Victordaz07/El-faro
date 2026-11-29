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
    ('ui', ['perla', 'coral', 'estrella', 'logo', 'logo-en', 'boton-ajustes', 'boton-ayuda', 'boton-bestiario', 'cofre-faro', 'cofre-dia', 'menu-*', 'cinta', 'rib-*']),
    ('botones', None), ('bendiciones', None), ('investigacion', None), ('coleccion', None), ('logros', None),
    ('menu', None),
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
print('PNG convertidos:', n)
