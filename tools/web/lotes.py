"""Arma los lotes para publicar site/ como artifact con publish_files.

Límites del artifact: máx. 512 archivos en total y ~250 por llamada. La página importa art.ts del juego,
así que Vite copia a site/assets también el arte de la interfaz del juego (logros, reliquias, mejoras,
stickers…) que la página nunca pide: esos se dejan fuera (`FUERA`). La página solo dibuja con render.ts,
que no usa ese arte.

Escribe /tmp/web-publicar/lote-N.json con [{"as": ..., "path": ...}]:
  lote-1 → mode "replace" (lleva index.html y quita todo lo viejo), los demás → mode "patch".
"""
import json, re
from pathlib import Path

SITE = Path(__file__).resolve().parents[2] / 'site'
OUT = Path('/tmp/web-publicar'); OUT.mkdir(exist_ok=True)
for f in OUT.glob('lote-*.json'): f.unlink()

# Familias de assets/ que solo usa la interfaz del juego (DOM), nunca el dibujo de la partida.
FUERA = re.compile(
    r'^assets/(?:ach|gear|up|av|bless|ic|perm|fr|rib|sticker|bulb|el|gremio|rango|enemigo|tab|modo|kind|bando|carta|'
    r'cofre|mercado|pergamino|boton|menu(?!-fondo|-faro)|[a-z]+-(?:apuro|derrota|entrada))(?:-[a-z0-9]+)*-[A-Za-z0-9_-]{8}\.webp$'
    r'|\.woff$')  # las .woff sobran: todos los navegadores actuales usan las .woff2

fs = sorted(p for p in SITE.rglob('*') if p.is_file() and not FUERA.search(str(p.relative_to(SITE))))
idx = SITE / 'index.html'
fs.remove(idx)
fs.insert(0, idx)  # index.html va en el primer lote (mode "replace" lo exige)
N = 250
lotes = [fs[i:i + N] for i in range(0, len(fs), N)]
for i, l in enumerate(lotes, 1):
    (OUT / f'lote-{i}.json').write_text(json.dumps([{'as': str(p.relative_to(SITE)), 'path': str(p)} for p in l]))
total = sum(len(l) for l in lotes)
print(total, 'archivos en', len(lotes), 'lotes:', [len(l) for l in lotes], '(máx. 512)')
if total > 512: raise SystemExit('¡Pasa de 512 archivos! Saca más familias en FUERA.')
