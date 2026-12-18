import type { CSSProperties, ReactNode } from 'react'
import { AbsoluteFill, Audio, Easing, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion'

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
 * Texto que aparece palabra por palabra, cada una cuando la voz la dice: entra
 * grande y borrosa y se asienta de golpe.
 *  · `red`: palabras (normalizadas) en rojo.
 *  · `mark`: palabras dentro de un marcador rojo que se despliega; las que van
 *    seguidas comparten un solo marcador.
 *  · `labels`: el texto que se muestra por cada palabra, si no es el de la voz
 *    (para agregar «¿» o cambiar la puntuación).
 *  · `ghost`: las palabras aún no dichas ya están en su sitio, apenas visibles,
 *    y se encienden al decirse. Sirve para que el cuadro esté compuesto desde
 *    el principio.
 *  · `align`: 'left' para titulares en la retícula; centrado por defecto.
 *  · `out`: cuadro en que el texto sale (5 cuadros, hacia arriba).
 *  · `clean`: quita la puntuación final. `cap`: mayúscula inicial.
 */
export function Say({ words, style, red = [], mark = [], labels, clean, dim, cap, ghost, align = 'center', out }: { words: Word[]; style?: CSSProperties; red?: string[]; mark?: string[]; labels?: string[]; clean?: boolean; dim?: number; cap?: boolean; ghost?: boolean; align?: 'left' | 'center'; out?: number }) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const reds = red.map(norm)
  const marks = mark.map(norm)
  const gone = out === undefined ? 0 : interpolate(frame, [out, out + 5], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) })
  const dimmed = dim === undefined ? 1 : interpolate(frame, [dim, dim + 10], [1, 0.28], clamp)

  const word = (w: Word, i: number, marked: boolean) => {
    const t0 = Math.round(w.start * fps) - 2
    const p = spring({ frame: frame - t0, fps, config: { damping: 13, mass: 0.45 } })
    const blur = ghost ? 0 : interpolate(frame, [t0, t0 + 5], [10, 0], clamp)
    const raw = labels?.[i] ?? (clean && i === words.length - 1 ? w.text.replace(/[,:.]+$/, '') : clean ? w.text.replace(/[:]+$/, '') : w.text)
    const text = cap && i === 0 ? raw.charAt(0).toUpperCase() + raw.slice(1) : raw
    const lit = Math.min(1, p * 1.6)
    return (
      <span key={i} style={{ position: 'relative', display: 'inline-block', opacity: ghost ? 0.16 + 0.84 * lit : lit, transform: ghost ? `scale(${frame < t0 ? 1 : 1.18 - Math.min(1, p) * 0.18})` : `translateY(${(1 - p) * 0.4}em) scale(${1.32 - p * 0.32})`, filter: blur > 0.05 ? `blur(${blur}px)` : undefined, color: marked ? '#fff' : reds.includes(norm(w.text)) ? C.red : undefined }}>
        {text}
      </span>
    )
  }

  // Las palabras marcadas que van seguidas forman un grupo con un solo marcador.
  const groups: { marked: boolean; items: { w: Word; i: number }[] }[] = []
  words.forEach((w, i) => {
    const marked = marks.includes(norm(w.text))
    const last = groups[groups.length - 1]
    if (marked && last?.marked) last.items.push({ w, i })
    else groups.push({ marked, items: [{ w, i }] })
  })

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: align === 'left' ? 'flex-start' : 'center', gap: '0 0.26em', ...style, opacity: dimmed * (1 - gone), transform: gone > 0 ? `translateY(${-gone * 50}px)` : undefined }}>
      {groups.map((g, k) => {
        if (!g.marked) return word(g.items[0].w, g.items[0].i, false)
        const t0 = Math.round(g.items[0].w.start * fps)
        const sweep = interpolate(frame, [t0, t0 + 7], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) })
        return (
          <span key={`g${k}`} style={{ position: 'relative', display: 'inline-flex', gap: '0 0.26em', padding: '0 0.16em' }}>
            <span style={{ position: 'absolute', inset: '0.06em 0 0.02em', backgroundColor: C.red, borderRadius: '0.14em', transformOrigin: 'left', transform: `scaleX(${sweep}) rotate(-1.2deg)` }} />
            {g.items.map(it => word(it.w, it.i, true))}
          </span>
        )
      })}
    </div>
  )
}

/** Texto (o lo que sea) que sube desde detrás de una línea, como por una ranura. */
export function MaskUp({ from, out, children, style }: { from: number; out?: number; children: ReactNode; style?: CSSProperties }) {
  const frame = useCurrentFrame()
  const p = interpolate(frame, [from, from + 8], [0, 1], { ...clamp, easing: Easing.out(Easing.exp) })
  const gone = out === undefined ? 0 : interpolate(frame, [out, out + 6], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) })
  return (
    <div style={{ overflow: 'hidden', ...style }}>
      <div style={{ transform: `translateY(${(1 - p) * 105 - gone * 110}%)` }}>{children}</div>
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
export function Scene({ from, to, cut, children }: { from: number; to: number; cut?: boolean; children: ReactNode }) {
  const frame = useCurrentFrame()
  if (frame < from || frame >= to) return null
  // Con `cut` entra completa desde su primer cuadro: para cortes que tapa otra cosa.
  const p = cut ? 1 : interpolate(frame, [from, from + 9], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) })
  // Empuje lento de cámara durante toda la escena: de 1 a 1,05.
  const push = (0.05 * Math.max(0, frame - from)) / Math.max(1, Math.min(to - from, 600))
  return <AbsoluteFill style={{ opacity: p, transform: `scale(${1.035 - p * 0.035 + push})` }}>{children}</AbsoluteFill>
}

/**
 * Transición: lo que envuelve se destapa de izquierda a derecha alrededor del
 * cuadro `at`, con una barra roja en el borde. Nunca tapa todo el cuadro.
 */
export function Reveal({ at, children }: { at: number; children: ReactNode }) {
  const frame = useCurrentFrame()
  const x = interpolate(frame, [at - 5, at + 6], [0, 100], { ...clamp, easing: Easing.inOut(Easing.cubic) })
  if (frame < at - 5) return null
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ clipPath: `inset(0 ${100 - x}% 0 0)` }}>{children}</AbsoluteFill>
      {x < 100 && <div style={{ position: 'absolute', top: 0, bottom: 0, left: `${x}%`, width: 26, marginLeft: -13, backgroundColor: C.red }} />}
      <Sfx at={at - 5} name="whoosh" volume={0.18} />
    </AbsoluteFill>
  )
}

/** Barrido rojo que cruza la pantalla y tapa el corte en el cuadro `at`. */
export function Wipe({ at }: { at: number }) {
  return (
    <>
      <Sfx at={at - 8} name="whoosh" volume={0.22} />
      <WipeBar at={at} />
    </>
  )
}

function WipeBar({ at }: { at: number }) {
  const frame = useCurrentFrame()
  const t = frame - at
  if (t < -9 || t > 10) return null
  // Una sola pasada, sin frenar: la barra mide 140 % y tapa el corte dos o tres cuadros.
  const x = interpolate(t, [-9, 10], [-140, 140], { easing: Easing.inOut(Easing.cubic) })
  return <AbsoluteFill style={{ left: '-20%', width: '140%', transform: `translateX(${x / 1.4}%)`, backgroundColor: C.red }} />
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

/* ─────────────── Golpes: sonido, sacudida y destello ─────────────── */

/** Efecto de sonido en el cuadro `at`: whoosh, pop, impact, ding o click. */
export function Sfx({ at, name, volume = 0.3, pitch }: { at: number; name: 'whoosh' | 'pop' | 'impact' | 'ding' | 'click' | 'riser'; volume?: number; pitch?: number }) {
  return (
    <Sequence from={Math.max(0, at)} durationInFrames={50} layout="none">
      <Audio src={staticFile(`audio/sfx-${name}.mp3`)} volume={volume} toneFrequency={pitch} />
    </Sequence>
  )
}

/**
 * Envuelve una escena y la sacude un instante en cada cuadro de `hits`, con un
 * destello y un golpe grave. Para las frases que tienen que pegar.
 */
export function Impact({ hits = [], soft = [], strong = [], punches = [], children, sound = true, tone = 'black' }: { hits?: number[]; soft?: number[]; strong?: number[]; punches?: number[]; children: ReactNode; sound?: boolean; tone?: 'ivory' | 'black' }) {
  const frame = useCurrentFrame()
  let x = 0
  let y = 0
  let zoom = 1
  let flash = 0
  for (const h of [...hits, ...soft, ...strong]) {
    const t = frame - h
    if (t < 0 || t > 12) continue
    const amp = strong.includes(h) ? 1.7 : soft.includes(h) ? 0.5 : 1
    const k = (1 - t / 12) ** 2
    x += Math.sin(t * 2.6) * 12 * k * amp
    y += Math.cos(t * 3.3) * 8 * k * amp
    zoom += 0.035 * k * amp
    flash = Math.max(flash, (1 - Math.min(1, t / 7)) * 0.22 * amp)
  }
  // `punches`: acercamiento seco (entra en 2 cuadros, se sostiene 6 y vuelve en 8), sin sacudida.
  for (const h of punches) {
    zoom += interpolate(frame, [h, h + 2, h + 8, h + 16], [0, 0.07, 0.07, 0], clamp)
  }
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `translate(${x}px, ${y}px) scale(${zoom})` }}>{children}</AbsoluteFill>
      {flash > 0 && <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 50%, ${tone === 'black' ? 'rgba(255,255,255,0.9)' : 'rgba(21,23,24,0.5)'}, transparent 70%)`, opacity: Math.min(0.4, flash), pointerEvents: 'none' }} />}
      {sound && [...hits, ...soft, ...strong].map(h => <Sfx key={h} at={h - 1} name="impact" volume={strong.includes(h) ? 0.34 : soft.includes(h) ? 0.2 : 0.28} />)}
    </AbsoluteFill>
  )
}

export { clamp }
