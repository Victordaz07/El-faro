#!/usr/bin/env python3
"""Prepara la música de Suno para el juego.

Uso: python3 tools/musica/procesar.py <carpeta con los MP3> [más carpetas...]

- Nombre de cada archivo: <ánimo>-<pista>[-b|-c].mp3  (ánimo: calma, puerto, tormenta, clasica).
  Las versiones -b/-c son alternativas de la misma pista: el juego elige una al azar.
- Bucles: quita el silencio del principio y el final que se apaga (el juego une las vueltas con un fundido).
- Jingles (victoria, derrota): solo los primeros 18 s, con salida suave.
- Iguala el volumen (-16 LUFS) y comprime a AAC 80 kbps → public/music/<nombre>.mp4 (audio AAC en MP4: el artifact no sirve .m4a)
- Reescribe src/musicList.ts con las pistas que hay en public/music (se suman a las anteriores).
Los MP3 originales no se guardan en el repo (pesan demasiado); los tiene Victor.
"""
import glob, json, os, re, subprocess, sys
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, 'public', 'music')
LIST = os.path.join(ROOT, 'src', 'musicList.ts')
JINGLE = {'victoria', 'derrota'}
NAME = re.compile(r'^(calma|puerto|tormenta|clasica)-([a-z0-9]+?)(?:-([b-z]))?$')


def envelope(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', '8000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32)
    w = 800  # 0.1 s
    n = len(x) // w
    rms = np.sqrt((x[:n * w].reshape(n, w) ** 2).mean(1))
    return 20 * np.log10(rms + 1e-9), 0.1


def process(src):
    base = os.path.splitext(os.path.basename(src))[0].lower()
    m = NAME.match(base)
    if not m:
        print('  (se salta, nombre raro):', base)
        return
    track = m.group(2)
    db, step = envelope(src)
    med = float(np.median(db))
    loud = np.where(db > med - 30)[0]
    start = max(0.0, loud[0] * step - 0.05) if len(loud) else 0.0
    if track in JINGLE:
        end, fade = start + 18.0, 2.5
    else:
        body = np.where(db > med - 6)[0]
        end = (body[-1] + 1) * step if len(body) else len(db) * step
        fade = 0.4
    dur = end - start
    dst = os.path.join(OUT, base + '.mp4')
    af = f'atrim={start:.2f}:{end:.2f},asetpts=N/SR/TB,afade=t=in:d=0.03,afade=t=out:st={max(0, dur - fade):.2f}:d={fade},loudnorm=I=-16:TP=-1.5:LRA=11,aresample=44100'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-vn', '-map_metadata', '-1', '-af', af, '-ac', '2', '-c:a', 'aac', '-b:a', '80k', '-movflags', '+faststart', '-f', 'mp4', dst], check=True)
    print(f'  {base}: {start:.1f}-{end:.1f} s ({dur:.0f} s) → {os.path.getsize(dst) / 1e6:.2f} MB')


def write_list():
    tracks = {}
    for f in sorted(glob.glob(os.path.join(OUT, '*.mp4'))):
        base = os.path.splitext(os.path.basename(f))[0]
        m = NAME.match(base)
        if not m:
            continue
        key = f'{m.group(1)}-{m.group(2)}'
        tracks.setdefault(key, []).append(base)
    body = ',\n'.join(f'  {json.dumps(k)}: {json.dumps(v)}' for k, v in sorted(tracks.items()))
    with open(LIST, 'w') as fh:
        fh.write('// Generado por tools/musica/procesar.py: pistas de música que existen en public/music (clave <ánimo>-<pista> → archivos).\n')
        fh.write('// No editar a mano.\n')
        fh.write(f'export const MUSIC_FILES: Record<string, string[]> = {{\n{body}\n}};\n')
    print('musicList.ts:', ', '.join(sorted(tracks)))


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for d in sys.argv[1:]:
        files = sorted(glob.glob(os.path.join(d, '*.mp3'))) if os.path.isdir(d) else [d]
        for f in files:
            process(f)
    write_list()
