"""Mide la música y los efectos contra la voz, sin oído: dónde el fondo tapa la
voz, los golpes más fuertes y si la mezcla satura.

1. Saca el audio del video sin la narración (unos 5 minutos):
   npx remotion render Vsl out/fondo.wav --props='{"from":1,"to":14,"subs":false,"music":true,"voice":false}'
2. python3 capture/mezcla.py out/fondo.wav [ganancia_voz=0.708] [mezcla_simulada.wav]

La voz se coloca donde la monta Vsl (cuadro round(start*fps)) y con la ganancia
con que Remotion mezcla un archivo mono (0,708, es decir, -3 dB)."""
import json
import os
import subprocess
import sys
import wave

import numpy as np

V = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
fondo_path = sys.argv[1]
GV = float(sys.argv[2]) if len(sys.argv) > 2 else 0.708
out = sys.argv[3] if len(sys.argv) > 3 else None

w = wave.open(fondo_path)
sr = w.getframerate()
n = w.getnframes()
fondo = np.frombuffer(w.readframes(n), dtype=np.int16).reshape(-1, 2).astype(np.float32) / 32768
tl = json.load(open(V + '/src/timeline.json'))
fps = tl['fps']
voz = np.zeros(n, dtype=np.float32)
for b in tl['blocks']:
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f"{V}/public/{b['audio']}", '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-'], capture_output=True).stdout
    a = np.frombuffer(raw, dtype=np.float32)
    s = int(round(round(b['start'] * fps) / fps * sr))
    e = min(n, s + len(a))
    voz[s:e] += a[:e - s]
voz *= GV
mix = fondo + voz[:, None]


def db(p):
    return 10 * np.log10(np.maximum(p, 1e-10))


print('pico fondo %.1f dBFS · pico voz %.1f · pico mezcla %.1f · muestras sobre 0 dBFS: %d' % (
    db(np.abs(fondo).max() ** 2), db(np.abs(voz).max() ** 2), db(np.abs(mix).max() ** 2), (np.abs(mix).max(axis=1) > 1).sum()))
W = int(0.25 * sr)
N = n // W
pv = (voz[:N * W].reshape(N, W) ** 2).mean(axis=1)
pb = (fondo[:N * W] ** 2).mean(axis=1).reshape(N, W).mean(axis=1)
act = db(pv) > -35 + 20 * np.log10(GV / 0.708)
ratio = db(pv) - db(pb)
print('con voz: voz-fondo mediana %.1f dB · p10 %.1f · p2 %.1f' % (np.median(ratio[act]), np.percentile(ratio[act], 10), np.percentile(ratio[act], 2)))
print('fondo sin voz (huecos): mediana %.1f dBFS · máximo %.1f' % (np.median(db(pb[~act])), db(pb[~act]).max()))
print('\nbloque  voz   fondo-med  voz-fondo  ventanas<6dB  | hueco previo: fondo-máx')
prev = 0
for b in tl['blocks']:
    i0 = int(b['start'] / 0.25)
    i1 = int((b['start'] + b['duration']) / 0.25)
    a = act[i0:i1]
    r = ratio[i0:i1][a]
    g0 = int(prev / 0.25)
    gap = db(pb[g0:i0]).max() if i0 > g0 else -99
    print('c%-2d   %6.1f  %6.1f    %5.1f      %3d de %3d   | %6.1f' % (b['n'], db(pv[i0:i1][a].mean()), np.median(db(pb[i0:i1][a])), np.median(r), (r < 6).sum(), a.sum(), gap))
    prev = b['start'] + b['duration']
print('\nMomentos en que el fondo queda a menos de 6 dB de la voz (con voz activa):')
bad = np.where(act & (ratio < 6))[0]
if len(bad):
    s = p = bad[0]
    groups = []
    for v in bad[1:]:
        if v - p > 1:
            groups.append((s, p))
            s = v
        p = v
    groups.append((s, p))
    for a, b in groups:
        print('  %7.2f-%7.2f s  voz %6.1f  fondo %6.1f' % (a * 0.25, (b + 1) * 0.25, db(pv[a:b + 1].mean()), db(pb[a:b + 1].mean())))
print('\nLos 25 momentos de fondo más fuertes (250 ms):')
for i in sorted(np.argsort(-pb)[:25]):
    print('  %7.2f s  fondo %6.1f  voz %6.1f' % (i * 0.25, db(pb[i]), db(pv[i])))
if out:
    o = wave.open(out, 'w')
    o.setnchannels(2)
    o.setsampwidth(2)
    o.setframerate(sr)
    o.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())
    o.close()
    r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', out, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    print('\n' + '\n'.join(l for l in r.splitlines()[-12:] if 'I:' in l or 'LRA:' in l or 'Peak:' in l))
