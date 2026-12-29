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
GAP = 0.75      # silencio entre bloques (cada bloque entra 0,8 s antes de su voz; la costura lo llena, ver src/seams.tsx)
VOICE_LUFS = -16  # sonoridad de cada bloque de voz, todos al mismo nivel
TAIL = 4.0      # la tarjeta final se queda un poco después de la voz

def master_voice(orig, audio):
    """Acelera la voz y la deja lista para mezclar: sin graves inútiles, comprimida
    (la voz cruda tiene 20 dB entre pico y sonoridad), a VOICE_LUFS y con tope en -2 dB."""
    tmp = audio + '.tmp.wav'
    chain = f'highpass=f=80,acompressor=threshold=-22dB:ratio=3:attack=4:release=120,atempo={VOICE_SPEED}'
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', orig, '-af', chain, tmp], check=True)
    out = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', tmp, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    loud = float(re.findall(r'I:\s+(-?[0-9.]+) LUFS', out)[-1])
    gain = VOICE_LUFS - loud + 0.6  # el limitador se come unas décimas
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', tmp, '-af', f'volume={gain:.2f}dB,alimiter=limit=0.794:level=disabled:attack=3:release=60', '-b:a', '192k', audio], check=True)
    os.remove(tmp)


script = json.load(open(os.path.join(HERE, 'script.json')))
blocks = []
t = 0.8  # entrada en negro
for i, s in enumerate(script, 1):
    orig = os.path.join(HERE, 'public', 'audio', 'orig', f'c{i}.mp3')
    audio = os.path.join(HERE, 'public', 'audio', f'c{i}.mp3')
    words_file = os.path.join(HERE, 'public', 'audio', 'orig', f'c{i}.json')
    if os.path.exists(orig) and os.path.exists(words_file):
        master_voice(orig, audio)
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
    t += dur + (GAP if i < len(script) else 0)  # tras el último bloque no hay silencio: el video termina en la tarjeta final

timeline = {'fps': FPS, 'total': round(t, 3), 'blocks': blocks}
json.dump(timeline, open(os.path.join(HERE, 'src', 'timeline.json'), 'w'), ensure_ascii=False)
print(f'{len(blocks)} bloques, {int(t // 60)}:{int(t % 60):02d}', 'con voz' if all(b['audio'] for b in blocks) else 'con tiempos estimados')
