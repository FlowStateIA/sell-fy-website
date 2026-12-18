import type { CSSProperties, ReactNode } from 'react'
import { AbsoluteFill, Easing, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion'

import { C, FONT, H, W } from './theme'

/**
 * Piezas comunes de las animaciones. Todo se amarra a la voz: `useAt` da el
 * cuadro en que se dice una palabra, y con eso entran los textos, se mueve la
 * cámara y cambian las escenas.
 */

export type Word = { text: string; start: number; end: number }
export type BlockProps = { words: Word[]; dur: number }

export const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '')

/** Índice de la n-ésima vez que se dice `word` (desde `after`, si se da). */
export function indexOf(words: Word[], word: string, nth = 0, after = 0) {
  let seen = 0
  for (let i = after; i < words.length; i++) {
    if (norm(words[i].text) === norm(word)) {
      if (seen === nth) return i
      seen++
    }
  }
  return -1
}

/** Devuelve `at('palabra', n)`: el cuadro en que la voz la dice. */
export function useAt(words: Word[]) {
  const { fps } = useVideoConfig()
  return (word: string, nth = 0) => {
    const i = indexOf(words, word, nth)
    return i < 0 ? 0 : Math.round(words[i].start * fps)
  }
}

/** Las palabras entre `from` y `to` (incluidas), para mostrarlas con `Say`. */
export function range(words: Word[], from: string, to: string, nthFrom = 0) {
  const a = indexOf(words, from, nthFrom)
  const b = indexOf(words, to, 0, Math.max(a, 0))
  return a < 0 || b < 0 ? [] : words.slice(a, b + 1)
}

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const

export function usePop(from: number, dist = 26, damping = 16) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const p = spring({ frame: frame - from, fps, config: { damping, mass: 0.6 } })
  return { p, style: { opacity: Math.min(1, p * 1.4), transform: `translateY(${(1 - p) * dist}px)` } satisfies CSSProperties }
}

/** Entra con resorte a partir del cuadro `from`; con `out`, sale en ese cuadro. */
export function Pop({ from, out, children, style, dist, scale }: { from: number; out?: number; children: ReactNode; style?: CSSProperties; dist?: number; scale?: boolean }) {
  const frame = useCurrentFrame()
  const { p } = usePop(from, dist)
  const gone = out === undefined ? 1 : interpolate(frame, [out, out + 8], [1, 0], clamp)
  const d = dist ?? 26
  return (
    <div style={{ ...style, opacity: Math.min(1, p * 1.4) * gone, transform: scale ? `scale(${0.7 + p * 0.3})` : `translateY(${(1 - p) * d - (1 - gone) * 18}px)` }}>
      {children}
    </div>
  )
}

/**
 * Texto que aparece palabra por palabra, cada una cuando la voz la dice.
 * `red`: palabras (normalizadas) que van en rojo. `clean`: quita la puntuación
 * final. `cap`: pone en mayúscula la primera letra.
 */
export function Say({ words, style, red = [], clean, dim, cap }: { words: Word[]; style?: CSSProperties; red?: string[]; clean?: boolean; dim?: number; cap?: boolean }) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const reds = red.map(norm)
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0 0.26em', ...style, opacity: dim === undefined ? 1 : interpolate(frame, [dim, dim + 10], [1, 0.28], clamp) }}>
      {words.map((w, i) => {
        const p = spring({ frame: frame - Math.round(w.start * fps) + 2, fps, config: { damping: 15, mass: 0.5 } })
        const raw = clean && i === words.length - 1 ? w.text.replace(/[,:.]+$/, '') : clean ? w.text.replace(/[:]+$/, '') : w.text
        const text = cap && i === 0 ? raw.charAt(0).toUpperCase() + raw.slice(1) : raw
        return (
          <span key={i} style={{ display: 'inline-block', opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - p) * 0.45}em)`, color: reds.includes(norm(w.text)) ? C.red : undefined }}>
            {text}
          </span>
        )
      })}
    </div>
  )
}

/** Fondo con una retícula de puntos que se desliza despacio: nada queda quieto. */
export function Backdrop({ tone, children, style }: { tone: 'ivory' | 'black'; children?: ReactNode; style?: CSSProperties }) {
  const frame = useCurrentFrame()
  const dark = tone === 'black'
  const dot = dark ? 'rgba(255,255,255,0.07)' : 'rgba(21,23,24,0.07)'
  return (
    <AbsoluteFill style={{ backgroundColor: dark ? C.black : C.ivory, color: dark ? '#fff' : C.ink, fontFamily: FONT }}>
      <AbsoluteFill style={{ backgroundImage: `radial-gradient(${dot} 2px, transparent 2.5px)`, backgroundSize: '56px 56px', backgroundPosition: `${frame * 0.35}px ${frame * 0.22}px` }} />
      <AbsoluteFill style={{ background: dark ? 'radial-gradient(ellipse at 50% 45%, transparent 35%, rgba(0,0,0,0.65) 100%)' : 'radial-gradient(ellipse at 50% 45%, transparent 45%, rgba(222,219,211,0.75) 100%)' }} />
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', ...style }}>{children}</AbsoluteFill>
    </AbsoluteFill>
  )
}

/** Una escena que entra en `from` con un pequeño empuje y dura hasta `to`. */
export function Scene({ from, to, children }: { from: number; to: number; children: ReactNode }) {
  const frame = useCurrentFrame()
  if (frame < from || frame >= to) return null
  const p = interpolate(frame, [from, from + 9], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) })
  return <AbsoluteFill style={{ opacity: p, transform: `scale(${1.035 - p * 0.035})` }}>{children}</AbsoluteFill>
}

/** Barrido rojo que cruza la pantalla y tapa el corte en el cuadro `at`. */
export function Wipe({ at }: { at: number }) {
  const frame = useCurrentFrame()
  const t = frame - at
  if (t < -9 || t > 10) return null
  const x = interpolate(t, [-9, 0, 10], [-105, 0, 105], { easing: Easing.inOut(Easing.cubic) })
  return (
    <AbsoluteFill style={{ transform: `translateX(${x}%)`, backgroundColor: C.red }} />
  )
}

/** Número que cuenta hasta `to` a partir del cuadro `from`. */
export function Count({ from, to, prefix = '', suffix = '', decimals = 0, frames = 22 }: { from: number; to: number; prefix?: string; suffix?: string; decimals?: number; frames?: number }) {
  const frame = useCurrentFrame()
  const v = interpolate(frame, [from, from + frames], [0, to], { ...clamp, easing: Easing.out(Easing.cubic) })
  const text = v.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
  return <span style={{ fontVariantNumeric: 'tabular-nums' }}>{prefix}{text}{suffix}</span>
}

/* ─────────────── Vistas de la app con cámara ─────────────── */

/** Punto de cámara: en el cuadro `f` se centra en (cx, cy) de la ventana (0 a 1) con zoom `z`. */
export type Key = { f: number; cx: number; cy: number; z: number }
/** Recuadro que resalta una zona de la ventana (en fracciones 0 a 1) entre `from` y `to`. */
export type Mark = { from: number; to: number; x: number; y: number; w: number; h: number }

const WW = 1680
const WH = 945

function useCamera(keys: Key[]) {
  const frame = useCurrentFrame()
  let cx = keys[0].cx
  let cy = keys[0].cy
  let z = keys[0].z
  for (let i = 1; i < keys.length; i++) {
    const p = interpolate(frame, [keys[i].f - 7, keys[i].f + 13], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) })
    cx += (keys[i].cx - cx) * p
    cy += (keys[i].cy - cy) * p
    z += (keys[i].z - z) * p
  }
  // Deriva lenta para que la toma respire.
  z *= 1 + Math.sin(frame / 70) * 0.006
  return { cx, cy, z }
}

/** Tramo de la captura: desde el cuadro `from` se ve la captura a partir del segundo `start`, a velocidad `rate`. */
export type Seg = { from: number; start: number; rate?: number }

/**
 * Una vista de la app (captura en video) dentro de su ventana. La cámara se
 * mueve entre los puntos `keys`; `marks` resalta zonas y atenúa el resto.
 * `segs` dice qué parte de la captura se ve en cada momento, para que lo que
 * pasa en la app coincida con lo que dice la voz. `inside` se dibuja dentro de
 * la ventana (un cursor, por ejemplo) y se mueve con la cámara.
 */
export function AppShot({ id, hd, segs, until, keys, marks = [], inside, children }: { id: string; hd?: boolean; segs: Seg[]; until: number; keys: Key[]; marks?: Mark[]; inside?: ReactNode; children?: ReactNode }) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const cam = useCamera(keys)
  const tx = W / 2 - cam.cx * WW * cam.z
  const ty = H / 2 - cam.cy * WH * cam.z
  return (
    <Backdrop tone="ivory" style={{ alignItems: 'stretch', justifyContent: 'flex-start' }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: WW, height: WH, transformOrigin: '0 0', transform: `translate(${tx}px, ${ty}px) scale(${cam.z})`, borderRadius: 22, overflow: 'hidden', boxShadow: '0 30px 90px rgba(0,0,0,0.18)', border: `1px solid ${C.line}`, backgroundColor: C.card }}>
        {segs.map((sg, i) => {
          const end = i < segs.length - 1 ? segs[i + 1].from : until
          return (
            <Sequence key={i} from={sg.from} durationInFrames={Math.max(1, end - sg.from)} layout="none">
              <OffthreadVideo src={staticFile(`clips/${hd ? 'hd/' : ''}${id}.mp4`)} muted startFrom={Math.round(sg.start * fps)} playbackRate={sg.rate ?? 1} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />
            </Sequence>
          )
        })}
        {marks.map((m, i) => {
          if (frame < m.from - 2 || frame > m.to + 6) return null
          const p = spring({ frame: frame - m.from, fps, config: { damping: 16, mass: 0.5 } })
          const out = interpolate(frame, [m.to, m.to + 6], [1, 0], clamp)
          return (
            <div key={i} style={{ position: 'absolute', left: `${m.x * 100}%`, top: `${m.y * 100}%`, width: `${m.w * 100}%`, height: `${m.h * 100}%`, borderRadius: 8, border: `${3 / cam.z + 1.2}px solid ${C.red}`, boxShadow: `0 0 0 4000px rgba(21,23,24,${0.34 * Math.min(1, p) * out})`, opacity: Math.min(1, p * 1.5) * out, transform: `scale(${1.1 - Math.min(1, p) * 0.1})` }} />
          )
        })}
        {inside}
      </div>
      {children}
    </Backdrop>
  )
}

/** Cursor que viaja dentro de la ventana de (x0, y0) a (x1, y1) y hace clic al llegar. */
export function Cursor({ from, to, x0, y0, x1, y1 }: { from: number; to: number; x0: number; y0: number; x1: number; y1: number }) {
  const frame = useCurrentFrame()
  if (frame < from - 4 || frame > to + 16) return null
  const p = interpolate(frame, [from, to], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) })
  const click = interpolate(frame, [to, to + 12], [0, 1], clamp)
  const show = interpolate(frame, [from - 4, from], [0, 1], clamp) * interpolate(frame, [to + 8, to + 16], [1, 0], clamp)
  return (
    <div style={{ position: 'absolute', left: `${(x0 + (x1 - x0) * p) * 100}%`, top: `${(y0 + (y1 - y0) * p) * 100}%`, opacity: show }}>
      <div style={{ position: 'absolute', left: -22, top: -22, width: 44, height: 44, borderRadius: '50%', border: `3px solid ${C.red}`, opacity: frame >= to ? 1 - click : 0, transform: `scale(${0.4 + click * 1.4})` }} />
      <svg width="26" height="32" viewBox="0 0 26 32" style={{ position: 'absolute', left: -3, top: -2, filter: 'drop-shadow(0 3px 5px rgba(0,0,0,0.35))' }}>
        <path d="M2 2 L2 25 L8.5 19.5 L12.5 29 L16.5 27.3 L12.6 18 L21 18 Z" fill="#151718" stroke="#fff" strokeWidth="2" strokeLinejoin="round" />
      </svg>
    </div>
  )
}

/** Rótulo sobre una vista: etiqueta pequeña en rojo y el dato grande. Es el único texto en pantalla. */
export function Caption({ from, to, label, value, side = 'left', top, big }: { from: number; to: number; label: string; value: ReactNode; side?: 'left' | 'right' | 'center'; top?: number; big?: boolean }) {
  const frame = useCurrentFrame()
  const { p } = usePop(from, 30)
  if (frame < from - 1 || frame > to + 8) return null
  const out = interpolate(frame, [to, to + 8], [1, 0], clamp)
  const pos: CSSProperties = side === 'left' ? { left: 90 } : side === 'right' ? { right: 90 } : { left: 0, right: 0, margin: '0 auto', width: 'fit-content' }
  return (
    <div style={{ position: 'absolute', ...(top === undefined ? { bottom: 80 } : { top }), ...pos, opacity: Math.min(1, p * 1.4) * out, transform: `translateY(${(1 - p) * 30}px)`, backgroundColor: C.ink, color: '#fff', borderRadius: 22, padding: '20px 32px', boxShadow: '0 20px 50px rgba(0,0,0,0.3)', fontFamily: FONT, maxWidth: 900 }}>
      <div style={{ fontSize: 25, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: C.red }}>{label}</div>
      <div style={{ fontSize: big ? 96 : 54, fontWeight: 700, letterSpacing: '-0.03em', lineHeight: 1.1, marginTop: 4 }}>{value}</div>
    </div>
  )
}

export { clamp }
