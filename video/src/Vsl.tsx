import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion'

import { C1 } from './blocks/c1'
import { C2 } from './blocks/c2'
import { C3 } from './blocks/c3'
import { C4 } from './blocks/c4'
import { Brand, End, Hook, Logos, Steps, type Word } from './graphics'
import { Wipe, type BlockProps } from './kit'
import { SHOTS, type Graphic } from './shots'
import { C, FONT, NODES } from './theme'
import timeline from './timeline.json'

/**
 * El VSL: un bloque por cada parte del guion, en el tiempo que dura su voz.
 * Se puede renderizar entero o por tramos (`from`/`to`), para corregirlo por
 * pedazos. La barra de subtítulos (`subs`) va apagada: el texto en pantalla ya
 * es parte de cada escena y no debe haber dos textos a la vez.
 */

type Block = (typeof timeline.blocks)[number]
const CLIP_SECONDS = 20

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

const GRAPHICS: Record<Graphic, (p: { words: Word[]; dur: number }) => ReactNode> = {
  hook: Hook,
  brand: Brand,
  steps: Steps,
  logos: Logos,
  end: End,
}

/** Una vista de la app dentro de su ventana, con un acercamiento lento. */
function ViewShot({ id, label, dur }: { id: string; label: string; dur: number }) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const enter = spring({ frame, fps, config: { damping: 20 } })
  const zoom = interpolate(frame, [0, dur], [1, 1.045])
  // Si la vista se queda más que la captura, la captura se estira.
  const rate = Math.min(1, (CLIP_SECONDS * fps - 2) / dur)
  return (
    <AbsoluteFill style={{ backgroundColor: C.ivory, alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ width: 1680, height: 945, borderRadius: 22, overflow: 'hidden', boxShadow: '0 30px 80px rgba(0,0,0,0.14)', border: `1px solid ${C.line}`, transform: `translateY(${(1 - enter) * 40}px) scale(${zoom})`, opacity: enter, marginTop: 40 }}>
        <OffthreadVideo src={staticFile(`clips/${id}.mp4`)} muted playbackRate={rate} style={{ width: '100%', height: '100%' }} />
      </div>
      <div style={{ position: 'absolute', top: 92, left: 120, fontFamily: FONT, fontSize: 22, fontWeight: 700, color: C.ink, backgroundColor: C.card, border: `1px solid ${C.line}`, borderRadius: 999, padding: '8px 18px', opacity: enter }}>
        {label}
      </div>
    </AbsoluteFill>
  )
}

function BlockView({ block, index }: { block: Block; index: number }) {
  const { fps } = useVideoConfig()
  const dur = Math.round(block.duration * fps)
  const shot = SHOTS[index]
  if (shot.graphic) {
    const G = GRAPHICS[shot.graphic]
    return <G words={block.words} dur={dur} />
  }
  const views = shot.views ?? []
  const total = views.reduce((t, v) => t + (v.weight ?? 1), 0)
  const starts = views.map((_, i) => Math.round((views.slice(0, i).reduce((t, v) => t + (v.weight ?? 1), 0) / total) * dur))
  return (
    <>
      {views.map((v, i) => {
        const len = (i === views.length - 1 ? dur : starts[i + 1]) - starts[i]
        return (
          <Sequence key={v.id} from={starts[i]} durationInFrames={len + (i === views.length - 1 ? Math.round(0.6 * fps) : 0)}>
            <ViewShot id={v.id} label={v.label} dur={len} />
          </Sequence>
        )
      })}
    </>
  )
}

/** La línea de nodos arriba: se enciende hasta el nodo más lejano visto. */
function NodeBar({ offset }: { offset: number }) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const t = frame / fps + offset
  const i = timeline.blocks.findIndex(b => t >= b.start && t < b.start + b.duration + 0.6)
  const node = i >= 0 && !DIRECTED[i] ? SHOTS[i].node : null
  if (node === null) return null
  const reached = Math.max(...SHOTS.slice(0, i + 1).map(s => s.node ?? -1))
  return (
    <div style={{ position: 'absolute', top: 28, left: 0, right: 0, display: 'flex', justifyContent: 'center', fontFamily: FONT }}>
      {NODES.map((n, k) => (
        <div key={n} style={{ display: 'flex', alignItems: 'center' }}>
          {k > 0 && <div style={{ width: 54, height: 2, backgroundColor: k <= reached ? C.ink : C.line }} />}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 12px', borderRadius: 999, backgroundColor: k === node ? C.ink : 'transparent' }}>
            <span style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: k <= reached ? C.red : C.line }} />
            <span style={{ fontSize: 18, color: k === node ? '#fff' : k <= reached ? C.ink : C.faint }}>{n}</span>
          </div>
        </div>
      ))}
    </div>
  )
}

/** Subtítulos: frases de hasta ~44 letras, con la palabra que suena resaltada. */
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

/**
 * Bloques ya dirigidos frase por frase (textos y cámara amarrados a la voz).
 * Los demás siguen con el montaje del borrador 1 hasta que les llegue el turno.
 */
const DIRECTED: Record<number, (p: BlockProps) => ReactNode> = { 0: C1, 1: C2, 2: C3, 3: C4 }
/** Cortes entre bloques que llevan barrido (los dos lados del corte son del mismo tono). */
const BLOCK_WIPES = [3]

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
  const tail = to === timeline.blocks.length ? timeline.total - (last.start + last.duration) : 0.6
  return Math.ceil((last.start + last.duration + tail - (first.start - 0.8)) * timeline.fps)
}

export function Vsl({ from, to, subs, music }: VslProps) {
  useFonts()
  const { fps } = useVideoConfig()
  const offset = timeline.blocks[from - 1].start - 0.8
  const total = spanFrames(from, to)
  return (
    <AbsoluteFill style={{ backgroundColor: C.black, fontFamily: FONT }}>
      {timeline.blocks.map((b, i) => {
        if (b.n < from || b.n > to) return null
        const Directed = DIRECTED[i]
        const begin = Math.round((b.start - offset) * fps)
        // El primer bloque del tramo también ocupa los 0,8 s previos a la voz:
        // así el video no abre en negro. Sus palabras se corren ese tiempo.
        const pre = i in DIRECTED && b.n === from ? begin : 0
        const words = pre ? b.words.map(w => ({ ...w, start: w.start + pre / fps, end: w.end + pre / fps })) : b.words
        return (
          <Sequence key={b.n} from={begin - pre} durationInFrames={Math.round((b.duration + 0.6) * fps) + pre}>
            {Directed ? <Directed words={words} dur={Math.round(b.duration * fps) + pre} /> : <BlockView block={b} index={i} />}
            {b.audio && (
              <Sequence from={pre} layout="none">
                <Audio src={staticFile(b.audio)} />
              </Sequence>
            )}
          </Sequence>
        )
      })}
      {BLOCK_WIPES.filter(i => i + 1 > from && i + 1 <= to).map(i => (
        <Wipe key={i} at={Math.round((timeline.blocks[i].start - offset) * fps)} />
      ))}
      <NodeBar offset={offset} />
      {subs && <Subtitles offset={offset} />}
      {music && <Music offset={offset} total={total} />}
    </AbsoluteFill>
  )
}
