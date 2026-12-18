import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion'

import { Brand, End, Hook, Logos, Steps, type Word } from './graphics'
import { SHOTS, type Graphic } from './shots'
import { C, FONT, NODES } from './theme'
import timeline from './timeline.json'

/**
 * El VSL completo: un bloque por cada parte del guion, en el tiempo que dura su
 * voz. Encima, la línea de nodos (del bloque 3 al 11), los subtítulos y la
 * marca «Demo» cuando se ve la app.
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
function NodeBar() {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const t = frame / fps
  const i = timeline.blocks.findIndex(b => t >= b.start && t < b.start + b.duration + 0.6)
  const node = i >= 0 ? SHOTS[i].node : null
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
function Subtitles() {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const t = frame / fps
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

export function Vsl() {
  useFonts()
  const { fps } = useVideoConfig()
  return (
    <AbsoluteFill style={{ backgroundColor: C.black, fontFamily: FONT }}>
      {timeline.blocks.map((b, i) => (
        <Sequence key={b.n} from={Math.round(b.start * fps)} durationInFrames={Math.round((b.duration + 0.6) * fps)}>
          <BlockView block={b} index={i} />
          {b.audio && <Audio src={staticFile(b.audio)} />}
        </Sequence>
      ))}
      <NodeBar />
      <Subtitles />
    </AbsoluteFill>
  )
}
