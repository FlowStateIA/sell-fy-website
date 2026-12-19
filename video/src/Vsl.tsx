import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { AbsoluteFill, Audio, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion'

import { C1 } from './blocks/c1'
import { C2 } from './blocks/c2'
import { C3 } from './blocks/c3'
import { C4 } from './blocks/c4'
import { C5 } from './blocks/c5'
import { C6 } from './blocks/c6'
import { C7 } from './blocks/c7'
import { C8 } from './blocks/c8'
import { C9 } from './blocks/c9'
import { C10 } from './blocks/c10'
import { C11 } from './blocks/c11'
import { C12 } from './blocks/c12'
import { C13 } from './blocks/c13'
import { C14 } from './blocks/c14'
import type { BlockProps, Word } from './kit'
import { C, FONT } from './theme'
import timeline from './timeline.json'

/**
 * El VSL: un bloque por cada parte del guion (src/blocks/c<N>.tsx), en el
 * tiempo que dura su voz. Se puede renderizar entero o por tramos
 * (`from`/`to`), para corregirlo por pedazos. La barra de subtítulos (`subs`)
 * va apagada: el texto en pantalla ya es parte de cada escena y no debe haber
 * dos textos a la vez.
 */

const BLOCKS: ((p: BlockProps) => ReactNode)[] = [C1, C2, C3, C4, C5, C6, C7, C8, C9, C10, C11, C12, C13, C14]

/**
 * Cada bloque entra 0,8 s antes de que empiece su voz, ya compuesto, encima
 * del final del bloque anterior. Sus palabras llegan corridas ese tiempo y
 * `dur` lo incluye (igual que en el banco de pruebas, src/harness.tsx).
 */
const PRE = 0.8
/** Lo que un bloque sigue montado después de su duración. */
const HOLD = 0.6

function useFonts() {
  const [handle] = useState(() => delayRender('fuentes'))
  useEffect(() => {
    const faces = [
      new FontFace('DejaVu Sans', `url(${staticFile('fonts/DejaVuSans.woff2')})`, { weight: '400' }),
      new FontFace('DejaVu Sans', `url(${staticFile('fonts/DejaVuSans-Bold.woff2')})`, { weight: '700' }),
    ]
    Promise.all(faces.map(f => f.load()))
      .then(loaded => {
        loaded.forEach(f => document.fonts.add(f))
        continueRender(handle)
      })
      .catch(() => continueRender(handle))
  }, [handle])
}

/** Subtítulos (apagados por defecto; para un corte que se vea sin sonido): frases de hasta ~44 letras, con la palabra que suena resaltada. */
function Subtitles({ offset }: { offset: number }) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const t = frame / fps + offset
  const block = timeline.blocks.find(b => t >= b.start && t < b.start + b.duration)
  if (!block) return null
  const local = t - block.start
  const lines: Word[][] = []
  block.words.forEach(w => {
    const cur = lines[lines.length - 1]
    const len = cur ? cur.reduce((n, x) => n + x.text.length + 1, 0) : 0
    const breakAfter = cur && /[.:?!]$/.test(cur[cur.length - 1].text)
    if (!cur || len + w.text.length > 44 || breakAfter) lines.push([w])
    else cur.push(w)
  })
  const line = lines.find(l => local >= l[0].start - 0.05 && local <= l[l.length - 1].end + 0.35)
  if (!line) return null
  return (
    <div style={{ position: 'absolute', bottom: 46, left: 0, right: 0, display: 'flex', justifyContent: 'center', fontFamily: FONT }}>
      <div style={{ backgroundColor: 'rgba(11,12,13,0.82)', color: '#fff', fontSize: 38, fontWeight: 700, letterSpacing: '-0.02em', padding: '12px 26px', borderRadius: 16, maxWidth: 1400, textAlign: 'center' }}>
        {line.map((w, k) => (
          <span key={k} style={{ color: local >= w.start ? '#fff' : 'rgba(255,255,255,0.55)' }}>{w.text} </span>
        ))}
      </div>
    </div>
  )
}

/** La pista de fondo: se repite con un cruce suave. Opciones en public/audio: musica-a (sobria), musica-b (enérgica), musica-c (cinemática). */
const MUSIC_FILE = 'audio/musica-b.mp3'
const MUSIC_SECONDS = 60
const MUSIC_OVERLAP = 2
const MUSIC_UNDER_VOICE = 0.06
const MUSIC_ALONE = 0.11

/** La música baja cuando hay voz y sube en los silencios entre bloques. */
function musicLevel(t: number) {
  let gap = Infinity // segundos hasta la voz más cercana (0 si hay voz)
  for (const b of timeline.blocks) {
    const end = b.start + b.words[b.words.length - 1].end
    if (t >= b.start && t <= end) return MUSIC_UNDER_VOICE
    gap = Math.min(gap, Math.abs(t - b.start), Math.abs(t - end))
  }
  return interpolate(gap, [0, 0.5], [MUSIC_UNDER_VOICE, MUSIC_ALONE], { extrapolateRight: 'clamp' })
}

function Music({ offset, total }: { offset: number; total: number }) {
  const { fps } = useVideoConfig()
  const step = (MUSIC_SECONDS - MUSIC_OVERLAP) * fps
  const loops = Math.ceil(total / step)
  const fade = MUSIC_OVERLAP * fps
  return (
    <>
      {Array.from({ length: loops }, (_, k) => (
        <Sequence key={k} from={k * step} durationInFrames={MUSIC_SECONDS * fps}>
          <Audio
            src={staticFile(MUSIC_FILE)}
            volume={f => {
              const global = k * step + f
              const edges = Math.min(1, f / fade, (MUSIC_SECONDS * fps - f) / fade)
              const tail = Math.min(1, Math.max(0, (total - global) / (1.5 * fps)))
              return musicLevel(global / fps + offset) * Math.max(0, edges) * tail
            }}
          />
        </Sequence>
      ))}
    </>
  )
}

export type VslProps = { from: number; to: number; subs: boolean; music: boolean }

/** Duración en cuadros del tramo de bloques `from` a `to` (contados desde 1). */
export function spanFrames(from: number, to: number) {
  const first = timeline.blocks[from - 1]
  const last = timeline.blocks[to - 1]
  const tail = to === timeline.blocks.length ? timeline.total - (last.start + last.duration) : HOLD
  return Math.ceil((last.start + last.duration + tail - (first.start - PRE)) * timeline.fps)
}

export function Vsl({ from, to, subs, music }: VslProps) {
  useFonts()
  const { fps } = useVideoConfig()
  const offset = timeline.blocks[from - 1].start - PRE
  const total = spanFrames(from, to)
  const pre = Math.round(PRE * fps)
  return (
    <AbsoluteFill style={{ backgroundColor: C.black, fontFamily: FONT }}>
      {timeline.blocks.map((b, i) => {
        if (b.n < from || b.n > to) return null
        const Block = BLOCKS[i]
        const begin = Math.round((b.start - offset) * fps)
        const words = b.words.map(w => ({ ...w, start: w.start + PRE, end: w.end + PRE }))
        const dur = Math.round(b.duration * fps) + pre
        return (
          <Sequence key={b.n} from={begin - pre} durationInFrames={dur + Math.round(HOLD * fps)}>
            <Block words={words} dur={dur} />
            {b.audio && (
              <Sequence from={pre} layout="none">
                <Audio src={staticFile(b.audio)} />
              </Sequence>
            )}
          </Sequence>
        )
      })}
      {subs && <Subtitles offset={offset} />}
      {music && <Music offset={offset} total={total} />}
    </AbsoluteFill>
  )
}
