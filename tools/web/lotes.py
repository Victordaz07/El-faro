"""Arma los lotes para publicar site/ como artifact con publish_files (máx. 250 archivos por llamada,
index.html en el último). Escribe /tmp/web-publicar/lote-N.json con [{"as": ..., "path": ...}].
El primer lote se publica con mode "replace" (quita lo viejo) y los demás con "patch"."""
import json, os
from pathlib import Path
SITE = Path(__file__).resolve().parents[2] / 'site'
OUT = Path('/tmp/web-publicar'); OUT.mkdir(exist_ok=True)
for f in OUT.glob('lote-*.json'): f.unlink()
fs = sorted(p for p in SITE.rglob('*') if p.is_file() and p.name != 'index.html')
fs.append(SITE / 'index.html')
N = 250
lotes = [fs[i:i + N] for i in range(0, len(fs), N)]
for i, l in enumerate(lotes, 1):
    (OUT / f'lote-{i}.json').write_text(json.dumps([{'as': str(p.relative_to(SITE)), 'path': str(p)} for p in l]))
print(len(fs), 'archivos en', len(lotes), 'lotes:', [len(l) for l in lotes])
