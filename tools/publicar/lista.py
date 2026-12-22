#!/usr/bin/env python3
"""Qué subir al artifact después de `npm run build` (Fase 1: el arte va en archivos aparte).

Los archivos de dist/assets llevan una huella en el nombre: si una imagen no cambió, su nombre
tampoco, y no hace falta subirla otra vez. Este script compara dist/ con lo último publicado
(`tools/publicar/publicado.json`) y escribe en /tmp/faro-publicar/:
  - lote-N.json  → listas para `files` de publish_files (máx. 250 por llamada; index.html va en el último)
  - quitar.json  → rutas viejas para `remove` (ya no las usa la página)
Después de publicar bien: `python3 tools/publicar/lista.py --hecho` guarda el estado nuevo.
La música (public/music) y thumb.png se suben solo si cambian (se comparan por sha256)."""
import hashlib, json, os, sys
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
# EST=… guarda el estado de otro artifact (p. ej. la vista previa de una rama: tools/publicar/vista-previa.json)
DIST = os.path.join(R, 'dist'); EST = os.environ.get('EST') or os.path.join(R, 'tools', 'publicar', 'publicado.json'); OUT = os.environ.get('OUT') or '/tmp/faro-publicar'
def sha(p): return hashlib.sha256(open(p, 'rb').read()).hexdigest()
actual = {}
for d, _, fs in os.walk(DIST):
    for f in fs:
        p = os.path.join(d, f); actual[os.path.relpath(p, DIST)] = sha(p)
if '--hecho' in sys.argv:
    json.dump(actual, open(EST, 'w'), indent=0, sort_keys=True); print('guardado', len(actual), 'archivos'); sys.exit()
antes = json.load(open(EST)) if os.path.exists(EST) else {}
nuevos = sorted(k for k, v in actual.items() if antes.get(k) != v and k != 'index.html')
quitar = sorted(k for k in antes if k not in actual)
os.makedirs(OUT, exist_ok=True)
for f in os.listdir(OUT): os.remove(os.path.join(OUT, f))
lotes = [nuevos[i:i + 250] for i in range(0, len(nuevos), 250)] or [[]]
lotes[-1].append('index.html')
for i, l in enumerate(lotes, 1):
    json.dump([{'as': k, 'path': os.path.join(DIST, k)} for k in l], open(f'{OUT}/lote-{i}.json', 'w'))
json.dump(quitar, open(f'{OUT}/quitar.json', 'w'))
mb = sum(os.path.getsize(os.path.join(DIST, k)) for l in lotes for k in l) / 1e6
print(f'{len(nuevos)} nuevos/cambiados + index.html en {len(lotes)} lote(s), {mb:.1f} MB; quitar {len(quitar)}')
