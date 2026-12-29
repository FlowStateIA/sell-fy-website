import type { ReactNode } from 'react'
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion'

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
import { Finish } from './finish'
import { useVslFonts } from './fonts'
import { Sfx, type BlockProps, type Word } from './kit'
import { HITS, anchorFrame, cueSegments, type Span } from './music'
import { ENDS, Envelope, OVERLAY_FRAMES, OVERLAY_LEAD, SEAMS, SOUND_FRAMES, SOUND_LEAD, STARTS, SeamOverlay, SeamSound, hasOverlay } from './seams'
import { SFX } from './sfx'
import { C, FONT } from './theme'
import timeline from './timeline.json'

/**
 * El VSL: un bloque por cada parte del guion (src/blocks/c<N>.tsx), en el
 * tiempo que dura su voz. Se puede renderizar entero o por tramos
 * (`from`/`to`), para corregirlo por pedazos. La barra de subtítulos (`subs`)
 * va apagada: el texto en pantalla ya es parte de cada escena y no debe haber
 * dos textos a la vez.
 *
 * Capas, de abajo arriba:
 *  1. Los bloques, cada uno en su envoltura de costura (src/seams.tsx): entre
 *     un bloque y el siguiente no hay corte seco, hay un cruce.
 *  2. Lo que cruza cada corte (el punto viajero o una ficha) y su sonido.
 *  3. El acabado: grano y viñeta (src/finish.tsx).
 *  4. Los subtítulos, si se piden.
 *  5. La música y los golpes mayores, gobernados por src/music.ts.
 * Un tramo de un solo bloque (las composiciones C<N>) no lleva costura.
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

/** La música: los trozos de pista que declara src/music.ts, cada uno con su curva de volumen (nivel bajo la voz, fundidos y cruces). */
function Music({ span }: { span: Span }) {
  return (
    <>
      {cueSegments(span).map(seg => (
        <Sequence key={seg.key} from={seg.from} durationInFrames={seg.frames} layout="none">
          <Audio src={staticFile(seg.cue.file)} trimBefore={seg.trim} volume={seg.volume} />
        </Sequence>
      ))}
    </>
  )
}

/** Los golpes mayores de costura (HITS de src/music.ts): efectos largos que cruzan un corte y por eso no pueden vivir en un bloque. */
function Hits({ span }: { span: Span }) {
  return (
    <>
      {HITS.map((h, i) => {
        const def = SFX[h.name]
        // `at` es el momento fuerte; el efecto empieza `lead` cuadros antes y eso lo resuelve `Sfx`.
        const at = anchorFrame(h.at, span)
        if (at - def.lead >= span.total || at - def.lead + def.frames <= 0) return null
        return (
          <Sequence key={i} from={at - def.lead} layout="none">
            <Sfx at={def.lead} name={h.name} volume={h.volume ?? 0.5} pitch={h.pitch} />
          </Sequence>
        )
      })}
    </>
  )
}

/** `voice: false` calla la narración (los bloques siguen igual): sirve para medir música y efectos solos. */
export type VslProps = { from: number; to: number; subs: boolean; music: boolean; voice?: boolean }

/** Segundo del video en que empieza un tramo que arranca en el bloque `from`. */
const spanOffset = (from: number) => timeline.blocks[from - 1].start - PRE
/** Cuadro del tramo en que empieza la voz del bloque `n`; su montaje es `pre` cuadros antes. */
const voiceFrame = (n: number, from: number) => Math.round((timeline.blocks[n - 1].start - spanOffset(from)) * timeline.fps)
const pre = Math.round(PRE * timeline.fps)
const hold = Math.round(HOLD * timeline.fps)

/**
 * Duración en cuadros del tramo de bloques `from` a `to` (contados desde 1).
 * Un tramo intermedio deja al último bloque sus cuadros de cola (HOLD); el
 * video entero termina en el último cuadro del último bloque, sin negro después.
 */
export function spanFrames(from: number, to: number) {
  const last = timeline.blocks[to - 1]
  const end = voiceFrame(to, from) + Math.round(last.duration * timeline.fps)
  return end + (to === timeline.blocks.length ? 0 : hold)
}

export function Vsl({ from, to, subs, music, voice }: VslProps) {
  useVslFonts()
  const { fps } = useVideoConfig()
  const offset = spanOffset(from)
  const total = spanFrames(from, to)
  const span: Span = { offset, total, pre: PRE, fps }
  const inSpan = timeline.blocks.filter(b => b.n >= from && b.n <= to)
  return (
    <AbsoluteFill style={{ backgroundColor: C.black, fontFamily: FONT }}>
      {/* 1. Los bloques. La capa tiene su propio orden de apilado: una costura 'encoge' sube al saliente sin que tape lo de arriba. */}
      <AbsoluteFill style={{ zIndex: 0 }}>
        {inSpan.map(b => {
          const Block = BLOCKS[b.n - 1]
          const mount = voiceFrame(b.n, from) - pre
          const words = b.words.map(w => ({ ...w, start: w.start + PRE, end: w.end + PRE }))
          const dur = Math.round(b.duration * fps) + pre
          // La costura con la que entra (si hay bloque antes en el tramo) y la del siguiente, con la que sale.
          const enter = b.n > from ? SEAMS[b.n] ?? {} : undefined
          const exit = b.n < to ? SEAMS[b.n + 1] ?? {} : undefined
          const exitAt = b.n < to ? voiceFrame(b.n + 1, from) - pre - mount : 0
          return (
            <Sequence key={b.n} from={mount} durationInFrames={dur + hold} style={exit?.kind === 'encoge' ? { zIndex: 1 } : undefined}>
              <Envelope enter={enter} exit={exit} exitAt={exitAt} toneOut={ENDS[b.n]} toneIn={STARTS[b.n]}>
                <Block words={words} dur={dur} />
              </Envelope>
              {b.audio && voice !== false && (
                <Sequence from={pre} layout="none">
                  <Audio src={staticFile(b.audio)} />
                </Sequence>
              )}
            </Sequence>
          )
        })}
      </AbsoluteFill>
      {/* 2. Las costuras: lo que cruza cada corte y su firma de sonido. */}
      {inSpan.map(b => {
        if (b.n === from) return null
        const seam = SEAMS[b.n] ?? {}
        const mount = voiceFrame(b.n, from) - pre
        return (
          <AbsoluteFill key={b.n} style={{ pointerEvents: 'none' }}>
            {hasOverlay(seam) && (
              <Sequence from={mount - OVERLAY_LEAD} durationInFrames={OVERLAY_FRAMES} layout="none">
                <SeamOverlay seam={seam} />
              </Sequence>
            )}
            <Sequence from={mount - SOUND_LEAD} durationInFrames={SOUND_FRAMES} layout="none">
              <SeamSound seam={seam} />
            </Sequence>
          </AbsoluteFill>
        )
      })}
      {/* 3. El acabado, 4. los subtítulos y 5. la música. */}
      <Finish />
      {subs && <Subtitles offset={offset} />}
      {music && <Music span={span} />}
      <Hits span={span} />
    </AbsoluteFill>
  )
}
