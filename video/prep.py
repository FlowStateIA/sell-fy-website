"""Arma src/timeline.json: cuándo empieza cada bloque, cuánto dura y el tiempo
de cada palabra (con eso se sincronizan textos, cámara y escenas).

La voz original de ElevenLabs va en public/audio/orig/c<N>.mp3 con sus palabras
(start/end) en c<N>.json. Este script la acelera a VOICE_SPEED sin cambiar el
tono, la deja en public/audio/c<N>.mp3 y ajusta los tiempos de las palabras.
Sin voz, estima a 2,9 palabras por segundo.

Uso: python3 prep.py
"""
import json
import os
import re
import subprocess

VOICE_SPEED = 1.07  # 1 = la voz tal como salió de ElevenLabs

HERE = os.path.dirname(os.path.abspath(__file__))
FPS = 30
WPS = 2.9
GAP = 1.0       # silencio entre bloques (cada bloque entra 0,8 s antes de su voz)
TAIL = 4.0      # la tarjeta final se queda un poco después de la voz

script = json.load(open(os.path.join(HERE, 'script.json')))
blocks = []
t = 0.8  # entrada en negro
for i, s in enumerate(script, 1):
    orig = os.path.join(HERE, 'public', 'audio', 'orig', f'c{i}.mp3')
    audio = os.path.join(HERE, 'public', 'audio', f'c{i}.mp3')
    words_file = os.path.join(HERE, 'public', 'audio', 'orig', f'c{i}.json')
    if os.path.exists(orig) and os.path.exists(words_file):
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', orig, '-af', f'atempo={VOICE_SPEED}', '-b:a', '160k', audio], check=True)
        words = [{'text': w['text'], 'start': round(w['start'] / VOICE_SPEED, 3), 'end': round(w['end'] / VOICE_SPEED, 3)} for w in json.load(open(words_file))]
        dur = words[-1]['end'] + 0.25
        has_audio = True
    else:
        toks = re.findall(r'\S+', s['v'])
        step = 1 / WPS
        words = [{'text': w, 'start': round(k * step, 3), 'end': round((k + 0.85) * step, 3)} for k, w in enumerate(toks)]
        dur = len(toks) * step + 0.25
        has_audio = False
    if i == len(script):
        dur += TAIL
    blocks.append({
        'n': i,
        'title': s['t'],
        'start': round(t, 3),
        'duration': round(dur, 3),
        'audio': f'audio/c{i}.mp3' if has_audio else None,
        'words': words,
    })
    t += dur + GAP

timeline = {'fps': FPS, 'total': round(t, 3), 'blocks': blocks}
json.dump(timeline, open(os.path.join(HERE, 'src', 'timeline.json'), 'w'), ensure_ascii=False)
print(f'{len(blocks)} bloques, {int(t // 60)}:{int(t % 60):02d}', 'con voz' if all(b['audio'] for b in blocks) else 'con tiempos estimados')
