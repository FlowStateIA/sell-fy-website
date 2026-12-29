import type { CSSProperties, ReactNode } from 'react'
import { AbsoluteFill, Audio, Easing, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion'

import { SFX, type SfxDef, type SfxName, SFX_MASTER } from './sfx'
import { C, FONT, H, INK, MONO, PAPER, W } from './theme'

export type { SfxName }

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
      {/* Luz cenital marfil muy tenue: da profundidad al negro sin llegar a verse como un foco. */}
      {dark && <AbsoluteFill style={{ background: 'radial-gradient(ellipse 1280px 600px at 50% -8%, rgba(243,241,236,0.07) 0%, rgba(243,241,236,0.03) 38%, rgba(243,241,236,0) 72%)' }} />}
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

/* ─────────────── Golpes: sonido, sacudida y luz ─────────────── */

/**
 * Efecto de sonido cuyo momento fuerte cae en el cuadro `at`. Los nombres, y lo
 * que se adelanta, dura y pesa cada uno, están en la tabla `SFX` de `./sfx`:
 * el disparo se adelanta `lead` cuadros (si no cabe antes del cuadro 0, empieza
 * en 0 y se salta el trozo que falta), `volume` se multiplica por `gain` y el
 * sonido queda montado `frames` cuadros. `pitch` cambia el tono (solo se oye en
 * el render, no en la vista previa).
 */
export function Sfx({ at, name, volume = 0.3, pitch }: { at: number; name: SfxName; volume?: number; pitch?: number }) {
  const def: SfxDef = SFX[name]
  const start = Math.round(at) - def.lead
  const skip = Math.max(0, -start)
  const frames = def.frames - skip
  if (frames <= 0) return null
  return (
    <Sequence from={Math.max(0, start)} durationInFrames={frames} layout="none">
      <Audio src={staticFile(`audio/sfx-${def.file}.mp3`)} volume={volume * def.gain * SFX_MASTER} toneFrequency={pitch} startFrom={skip} />
    </Sequence>
  )
}

/**
 * Envuelve una escena y la sacude un instante en cada cuadro de `hits`, con una
 * luz corta y un golpe (`golpe` en `hits` y `soft`, `boom` en `strong`). Para
 * las frases que tienen que pegar.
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
    // La luz dura 5 cuadros y cae rápido: un parpadeo de exposición, no una niebla.
    flash = Math.max(flash, (1 - Math.min(1, t / 5)) ** 2 * (strong.includes(h) ? 1 : soft.includes(h) ? 0.5 : 0.75))
  }
  // `punches`: acercamiento seco (entra en 2 cuadros, se sostiene 6 y vuelve en 8), sin sacudida.
  for (const h of punches) {
    zoom += interpolate(frame, [h, h + 2, h + 8, h + 16], [0, 0.07, 0.07, 0], clamp)
  }
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `translate(${x}px, ${y}px) scale(${zoom})` }}>{children}</AbsoluteFill>
      {flash > 0.01 && <AbsoluteFill style={{ background: tone === 'black' ? `radial-gradient(ellipse 1400px 760px at 50% 46%, rgba(243,241,236,${0.1 * flash}) 0%, rgba(243,241,236,${0.04 * flash}) 40%, rgba(243,241,236,0) 72%)` : `radial-gradient(ellipse 1400px 760px at 50% 46%, rgba(255,255,255,${0.5 * flash}) 0%, rgba(255,255,255,${0.2 * flash}) 40%, rgba(255,255,255,0) 72%)`, pointerEvents: 'none' }} />}
      {sound && [...hits, ...soft, ...strong].map(h => (strong.includes(h) ? <Sfx key={h} at={h - 1} name="boom" volume={0.5} /> : <Sfx key={h} at={h - 1} name="golpe" volume={soft.includes(h) ? 0.3 : 0.42} />))}
    </AbsoluteFill>
  )
}

export { clamp }

/* ─────────────── Lenguaje de lanzamiento (desde el borrador 7) ─────────────── */
/*
 * Piezas del escenario oscuro: luz, suelo, vidrio, hilos, cifras que ruedan,
 * titulares por línea, ventanas inclinadas y cursor. Todo sale de degradados,
 * trazos apilados y transformaciones 3D: nada de backdrop-filter, de blur a
 * pantalla completa ni de feGaussianBlur. Cuándo usar cada una: ESTANDAR.md.
 */

/** La única curva de entrada del video: arranca rápido y se posa sin rebote. */
export const EASE = Easing.bezier(0.16, 1, 0.3, 1)

/** Va de `a` a `b` con EASE entre los cuadros `from` y `from + frames`; fuera de ese tramo se queda en el extremo. */
export function ease(frame: number, from: number, frames = 14, a = 0, b = 1) {
  return interpolate(frame, [from, from + Math.max(1, frames)], [a, b], { ...clamp, easing: EASE })
}

/** Lo mismo que `ease`, leyendo el cuadro actual. */
export function useEase(from: number, frames = 14, a = 0, b = 1) {
  return ease(useCurrentFrame(), from, frames, a, b)
}

/* ── Escenario ── */

export type StageTone = 'neutral' | 'tension' | 'resuelto'

/** Color y alfa máximo de la luz cenital de cada tono (los topes del estándar). */
const LIGHTS: Record<StageTone, { rgb: string; max: number }> = {
  neutral: { rgb: '243,241,236', max: 0.1 },
  tension: { rgb: '236,60,50', max: 0.22 },
  resuelto: { rgb: '79,122,94', max: 0.22 },
}

function stageLight(tone: StageTone, k: number) {
  const { rgb, max } = LIGHTS[tone]
  const a = max * Math.max(0, Math.min(1, k))
  return `radial-gradient(ellipse 1280px 600px at 50% -8%, rgba(${rgb},${a}) 0%, rgba(${rgb},${a * 0.46}) 36%, rgba(${rgb},0) 74%)`
}

/** El suelo: rejilla en perspectiva que fuga en el horizonte `hz` y avanza hacia la cámara. Líneas SVG sin filtro. */
function Floor({ hz, k }: { hz: number; k: number }) {
  const frame = useCurrentFrame()
  const cam = H - hz + 40 // altura de la cámara: a profundidad 0 el suelo cae 40 px por debajo del cuadro
  const focal = 420
  const cell = 150
  const cx = W / 2
  const phase = (frame * 2.2) % cell
  // Brillo según la altura en pantalla: nace en el horizonte, sube hasta el 35 % y se apaga abajo.
  const fade = (y: number) => {
    const t = (y - hz) / (H - hz)
    return t <= 0.35 ? Math.max(0, t / 0.35) : Math.max(0, 1 - (t - 0.35) / 0.6)
  }
  const across: { y: number; o: number; w: number }[] = []
  for (let i = 1; i < 40; i++) {
    const d = i * cell - phase
    const y = hz + (cam * focal) / (focal + d)
    if (y > H + 2) continue
    // Separación con la línea siguiente: cerca del horizonte se apelmazan y se apagan para que no vibren.
    const gap = (cam * focal * cell) / (focal + d) ** 2
    if (gap < 2.5) break
    across.push({ y, o: fade(y) * Math.min(1, (gap - 2.5) / 9), w: 1 + (1.2 * (y - hz)) / cam })
  }
  const t0 = 0.05
  const t1 = (H - hz) / cam
  const away: number[] = []
  for (let i = -44; i <= 44; i++) away.push(i * cell)
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', left: 0, top: 0, opacity: k }}>
      <defs>
        <linearGradient id={`kit-floor-${hz}`} gradientUnits="userSpaceOnUse" x1={0} y1={hz} x2={0} y2={H}>
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.35" stopColor="#fff" stopOpacity="0.11" />
          <stop offset="0.95" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      {away.map(x => (
        <line key={x} x1={cx + x * t0} y1={hz + cam * t0} x2={cx + x * t1} y2={H} stroke={`url(#kit-floor-${hz})`} strokeWidth={1.25} />
      ))}
      {across.map((l, i) => (
        <line key={i} x1={0} y1={l.y} x2={W} y2={l.y} stroke="#fff" strokeOpacity={0.11 * l.o} strokeWidth={l.w} />
      ))}
    </svg>
  )
}

/**
 * El escenario por defecto: negro con luz cenital, línea de horizonte y suelo
 * de rejilla en perspectiva que avanza. La interfaz clara es lo que ilumina.
 *  · `tone`: 'neutral' (luz marfil), 'tension' (roja, solo en dolor) o
 *    'resuelto' (salvia, solo en lo resuelto). Una sola luz de color por plano.
 *  · `light`: intensidad de 0 a 1 (1 = el tope del estándar: alfa 0,10 en
 *    marfil y 0,22 en rojo y salvia). Se puede animar con la voz.
 *  · `prev` y `mix`: para pasar de un tono a otro, `prev` es el tono anterior y
 *    `mix` va de 0 a 1 (por ejemplo `useEase(t, 20)`).
 *  · `floor`: dibuja el suelo y el horizonte (por defecto sí). `horizon`: su altura.
 *  · `style`: estilo del contenedor de los hijos (ocupa todo el cuadro).
 */
export function Stage({ tone = 'neutral', prev, mix = 1, light = 1, floor = true, horizon = 660, children, style }: { tone?: StageTone; prev?: StageTone; mix?: number; light?: number; floor?: boolean; horizon?: number; children?: ReactNode; style?: CSSProperties }) {
  const m = prev === undefined || prev === tone ? 1 : Math.max(0, Math.min(1, mix))
  return (
    <AbsoluteFill style={{ backgroundColor: C.black, color: '#fff', fontFamily: FONT }}>
      {floor && <Floor hz={horizon} k={0.55 + 0.45 * Math.min(1, light)} />}
      {floor && <div style={{ position: 'absolute', left: 0, right: 0, top: horizon - 1, height: 2, background: 'linear-gradient(90deg, rgba(243,241,236,0) 6%, rgba(243,241,236,0.16) 50%, rgba(243,241,236,0) 94%)', opacity: 0.4 + 0.6 * Math.min(1, light) }} />}
      {floor && <AbsoluteFill style={{ background: `radial-gradient(ellipse 1100px 520px at 50% ${horizon}px, rgba(243,241,236,${0.045 * Math.min(1, light)}) 0%, rgba(243,241,236,0) 70%)` }} />}
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 45%, transparent 35%, rgba(0,0,0,0.65) 100%)' }} />
      {m < 1 && prev !== undefined && <AbsoluteFill style={{ background: stageLight(prev, light * (1 - m)) }} />}
      <AbsoluteFill style={{ background: stageLight(tone, light * m) }} />
      <AbsoluteFill style={style}>{children}</AbsoluteFill>
    </AbsoluteFill>
  )
}

/* ── Vidrio ── */

/** Tarjeta de vidrio oscuro para todo lo que flota sobre el escenario negro. Sin backdrop-filter. */
export const glass: CSSProperties = {
  backgroundColor: 'rgba(21,23,24,0.72)',
  backgroundImage: 'linear-gradient(180deg, rgba(255,255,255,0.09), rgba(255,255,255,0) 42%)',
  border: '1px solid rgba(255,255,255,0.10)',
  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.16), 0 24px 48px rgba(0,0,0,0.45)',
  borderRadius: 28,
  color: '#fff',
}

/** La variante clara, para escenas en marfil o para flotar sobre una ventana clara. */
export const glassLight: CSSProperties = {
  backgroundColor: 'rgba(255,255,255,0.86)',
  backgroundImage: 'linear-gradient(180deg, rgba(255,255,255,0.9), rgba(255,255,255,0) 46%)',
  border: '1px solid rgba(21,23,24,0.08)',
  boxShadow: 'inset 0 1px 0 #fff, 0 2px 6px rgba(21,23,24,0.06), 0 24px 48px rgba(21,23,24,0.16)',
  borderRadius: 28,
  color: C.ink,
}

/** Una tarjeta de vidrio: oscura por defecto, clara con `light`. `pad` es el relleno y `r` el radio. */
export function Glass({ light, pad = '30px 38px', r = 28, style, children }: { light?: boolean; pad?: number | string; r?: number; style?: CSSProperties; children?: ReactNode }) {
  return <div style={{ ...(light ? glassLight : glass), borderRadius: r, padding: pad, boxSizing: 'border-box', fontFamily: FONT, ...style }}>{children}</div>
}

/* ── Brillo de contorno ── */

/**
 * Destello que recorre una vez el contorno de un rectángulo redondeado de
 * `w` × `h` y radio `r`, desde el cuadro `from` y durante `frames`. Va como
 * hijo del elemento (que debe tener `position`), encima de su contenido.
 *  · `color`: marfil por defecto; rojo solo en tensión; salvia al conectar o cobrar.
 *  · `start`: en qué punto del contorno arranca (0 = esquina superior izquierda,
 *    en el sentido del reloj; 0,5 = esquina inferior derecha).
 *  · `grow`: píxeles que el recorrido se separa hacia fuera del borde. Sobre
 *    una pieza clara (una `Window`) usa 2 o 3: el brillo se ve contra el negro
 *    de fuera, no contra el marfil de dentro.
 *  · `rim`: deja además un filo fijo de 1 px (si el elemento no trae borde).
 * Un solo elemento con brillo a la vez, y nunca en bucle.
 */
export function Beam({ w, h, r = 28, from, frames = 44, color = C.ivory, start = 0, len = 0.16, grow = 0, rim }: { w: number; h: number; r?: number; from: number; frames?: number; color?: string; start?: number; len?: number; grow?: number; rim?: boolean }) {
  const frame = useCurrentFrame()
  const t = frame - from
  const on = t >= 0 && t <= frames
  if (!on && !rim) return null
  const p = start + interpolate(t, [0, frames], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) })
  const show = Math.min(1, t / 4) * Math.min(1, (frames - t) / 8)
  const plain = color === C.ivory
  // Trazos apilados con la cabeza en el mismo punto: seis anchos tenues hacen
  // el halo (más ancho y corto hacia la cabeza) sin filtro; encima, el núcleo.
  const layers: [number, number, number, string][] = []
  for (let i = 5; i >= 0; i--) layers.push([len * (1 - 0.11 * i), 5 + i * 5.5, plain ? 0.075 : 0.13, color])
  layers.push([len * 0.7, 5, plain ? 0.4 : 0.7, color])
  layers.push([len * 0.42, 2.5, 1, C.ivory])
  const rect = { x: 0.5 - grow, y: 0.5 - grow, width: Math.max(0, w - 1 + grow * 2), height: Math.max(0, h - 1 + grow * 2), rx: r + grow, fill: 'none' as const }
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', pointerEvents: 'none' }}>
      {rim && <rect {...rect} stroke="rgba(255,255,255,0.10)" strokeWidth={1} />}
      {on && (
        <g opacity={show}>
          {layers.map(([l, sw, o, c], i) => (
            <rect key={i} {...rect} stroke={c} strokeOpacity={o} strokeWidth={sw} strokeLinecap="round" pathLength={1} strokeDasharray={`${l} ${1 - l}`} strokeDashoffset={l - p} />
          ))}
        </g>
      )}
    </svg>
  )
}

/* ── Hilos ── */

type Pt = [number, number]

/** Punto de una curva cuadrática en la fracción `f` de su longitud. */
function alongCurve(a: Pt, c: Pt, b: Pt, f: number): Pt {
  const at = (t: number): Pt => [(1 - t) ** 2 * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0], (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1]]
  const N = 48
  const pts: Pt[] = []
  const acc: number[] = [0]
  for (let i = 0; i <= N; i++) {
    pts.push(at(i / N))
    if (i > 0) acc.push(acc[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]))
  }
  const want = acc[N] * Math.max(0, Math.min(1, f))
  for (let i = 1; i <= N; i++) {
    if (acc[i] >= want) {
      const k = (want - acc[i - 1]) / Math.max(1e-6, acc[i] - acc[i - 1])
      return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k]
    }
  }
  return b
}

/**
 * Hilo de datos entre dos puntos `a` y `b` (en píxeles del contenedor), con un
 * pulso de luz que lo recorre. Es el motivo de la marca: nodos conectados.
 *  · `from` y `draw`: cuadro en que empieza a dibujarse y cuánto tarda.
 *  · `bend`: cuánto se curva (fracción de su largo; el signo elige el lado).
 *    `via` fija a mano el punto de control.
 *  · `broken`: hilo roto. Se dibuja hasta un hueco (`gap`, fracciones del largo),
 *    el extremo lleva un punto rojo que parpadea y el pulso muere en el hueco.
 *  · `connectAt`: cuadro en que el hueco se cierra (8 cuadros), el hilo pasa a
 *    salvia y sale un pulso completo. Es el momento del `campana` o `brillo`.
 *  · `tone`: sin `broken`, 'neutral' (marfil) o 'resuelto' (salvia).
 *  · `period`: cuadros entre pulsos; `phase` lo desfasa para que varios hilos
 *    no laten a la vez; `pulse={false}` lo deja quieto. `dots`: nodos en los extremos.
 */
export function Thread({ a, b, from = 0, draw = 16, bend = 0.16, via, broken, gap = [0.44, 0.56], connectAt, tone = 'neutral', period = 54, phase = 0, pulse = true, dots, w = W, h = H }: { a: Pt; b: Pt; from?: number; draw?: number; bend?: number; via?: Pt; broken?: boolean; gap?: [number, number]; connectAt?: number; tone?: 'neutral' | 'resuelto'; period?: number; phase?: number; pulse?: boolean; dots?: boolean; w?: number; h?: number }) {
  const frame = useCurrentFrame()
  if (frame < from) return null
  const c: Pt = via ?? [(a[0] + b[0]) / 2 - (b[1] - a[1]) * bend, (a[1] + b[1]) / 2 + (b[0] - a[0]) * bend]
  const d = `M${a[0]},${a[1]} Q${c[0]},${c[1]} ${b[0]},${b[1]}`
  const [g0, g1] = gap
  // `joined`: 0 roto, 1 conectado. Sin `broken`, el hilo nace entero.
  const joined = !broken ? 1 : connectAt === undefined ? 0 : ease(frame, connectAt, 8)
  const sage = !broken ? (tone === 'resuelto' ? 1 : 0) : joined
  const drawn = ease(frame, from, draw, 0, broken ? g0 : 1)
  // Tramos visibles del hilo: entero, o el lado vivo y el lado suelto con el hueco en medio.
  const whole = !broken || joined >= 1
  const near = drawn >= g0 ? g0 + (g1 - g0) * joined : drawn
  const end = broken ? 1 : drawn
  const tDrawn = from + draw
  const far = broken ? ease(frame, tDrawn - 4, 12) : 0
  const L = 0.07
  const line = { d, fill: 'none' as const, pathLength: 1 }
  // Un tramo del hilo, de la fracción s a la e.
  const seg = (s: number, e: number) => ({ strokeDasharray: `${Math.max(0, e - s)} 3`, strokeDashoffset: -s })

  // El pulso: la cabeza va de 0 al final (o al hueco) y deja una cola de largo L.
  let head = -1
  let limit = 1
  let glow = 1
  if (pulse && frame >= tDrawn) {
    if (broken && joined < 1 && (connectAt === undefined || frame < connectAt)) {
      const tt = (frame - tDrawn + phase) % period
      head = (tt / (period * 0.55)) * (g0 + L)
      limit = g0
      glow = Math.max(0, Math.min(1, (g0 + L - head) / L))
      if (head > g0 + L) head = -1
    } else {
      const t0 = broken && connectAt !== undefined ? connectAt + 2 : tDrawn - phase
      const tt = (((frame - t0) % period) + period) % period
      head = (tt / (period * 0.6)) * (1 + L)
      if (head > 1 + L || frame < t0) head = -1
    }
  }
  const ps = Math.max(0, head - L)
  const pe = Math.min(head, limit)
  const knot = broken && joined < 1 ? alongCurve(a, c, b, g0) : null
  const tKnot = tDrawn - 3
  const blink = (frame - tKnot) % 18 < 2 && frame > tKnot + 8 ? 0.3 : 1
  const knotIn = ease(frame, tKnot, 8)
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', pointerEvents: 'none' }}>
      {/* Base: el hilo apagado. Roto, el lado suelto queda más tenue. */}
      <path {...line} stroke="#fff" strokeOpacity={0.3} strokeWidth={2.5} {...seg(0, whole ? end : near)} />
      {!whole && far > 0 && <path {...line} stroke="#fff" strokeOpacity={0.3} strokeWidth={2.5} opacity={0.45 * far + 0.55 * joined} {...seg(g1, 1)} />}
      {/* Conectado: el mismo hilo en salvia, con una copia ancha como halo. */}
      {sage > 0 &&
        (whole ? [[0, end]] : [[0, near], [g1, 1]]).map(([s0, s1], i) => (
          <g key={i} opacity={sage}>
            <path {...line} stroke={C.sage} strokeOpacity={0.3} strokeWidth={10} {...seg(s0, s1)} />
            <path {...line} stroke={C.sage} strokeWidth={3.5} {...seg(s0, s1)} />
          </g>
        ))}
      {head >= 0 && pe > ps && (
        <g opacity={glow}>
          <path {...line} stroke={sage > 0.5 ? C.sage : C.ivory} strokeOpacity={sage > 0.5 ? 0.55 : 0.15} strokeWidth={9} strokeLinecap="round" {...seg(ps, pe)} />
          <path {...line} stroke={C.ivory} strokeWidth={3} strokeLinecap="round" {...seg(ps, pe)} />
        </g>
      )}
      {knot && knotIn > 0 && (
        <g opacity={(1 - joined) * blink * Math.min(1, knotIn * 1.5)}>
          <circle cx={knot[0]} cy={knot[1]} r={20 * knotIn} fill={C.red} fillOpacity={0.1} />
          <circle cx={knot[0]} cy={knot[1]} r={13 * knotIn} fill={C.red} fillOpacity={0.2} />
          <circle cx={knot[0]} cy={knot[1]} r={7 * knotIn} fill={C.red} />
        </g>
      )}
      {dots && (
        <>
          <circle cx={a[0]} cy={a[1]} r={6} fill={sage > 0.5 ? C.sage : PAPER.soft} opacity={Math.min(1, drawn * 8)} />
          <circle cx={b[0]} cy={b[1]} r={6} fill={sage > 0.5 ? C.sage : PAPER.soft} opacity={broken ? Math.max(far * 0.6, joined) : drawn >= 1 ? 1 : 0} />
        </>
      )}
    </svg>
  )
}

/* ── Cifras que ruedan ── */

const isDigit = (ch: string) => ch >= '0' && ch <= '9'

/** Cuadro en que se asienta el último dígito de un `Roll` (para el `clic` o el `dinero`). */
export function rollEnd(text: string, from: number, frames = 18, stagger = 2) {
  const n = Array.from(text).filter(isDigit).length
  return from + frames + Math.max(0, n - 1) * stagger
}

/**
 * Cifra en odómetro: cada dígito es una columna que rueda hasta su valor y
 * frena de derecha a izquierda. Sustituye a `Count`, que enseña valores falsos.
 *  · `text`: el texto final («$11,600», «8.2×», «23:47»). Símbolos, comas y
 *    puntos quedan fijos; solo ruedan los dígitos.
 *  · `from` y `frames`: cuadro de inicio y lo que tarda el dígito de la derecha;
 *    cada posición frena `stagger` cuadros después de la de su derecha.
 *  · `start`: texto inicial con la misma forma («09:14»). Con él la cifra está
 *    visible antes de `from` y rueda de un valor al otro; sin él aparece rodando.
 *  · `turns`: vueltas completas que da cada dígito antes de frenar.
 * Ocupa siempre el ancho final (no empuja lo de al lado). Hereda letra, tamaño
 * y color; ponle `fontFamily: MONO` para rótulos y contadores.
 */
export function Roll({ text, from, frames = 18, stagger = 2, start, turns = 1, style }: { text: string; from: number; frames?: number; stagger?: number; start?: string; turns?: number; style?: CSSProperties }) {
  const frame = useCurrentFrame()
  const chars = Array.from(text)
  const first = start === undefined ? null : Array.from(start)
  const total = chars.filter(isDigit).length
  const cell: CSSProperties = { display: 'block', height: '1em', lineHeight: 1 }
  let seen = 0
  return (
    <span style={{ display: 'inline-flex', height: '1em', lineHeight: 1, letterSpacing: 0, whiteSpace: 'pre', fontVariantNumeric: 'tabular-nums', ...style }}>
      {/* Marca la línea de base para que la cifra se alinee con el texto de al lado. */}
      <span style={{ ...cell, width: 0 }}>{'\u200b'}</span>
      {chars.map((ch, i) => {
        if (!isDigit(ch)) {
          return (
            <span key={i} style={{ ...cell, opacity: first ? 1 : interpolate(frame, [from, from + 4], [0, 1], clamp) }}>
              {ch}
            </span>
          )
        }
        // Todos arrancan a la vez; cada posición frena `stagger` cuadros después de la de su derecha.
        const order = total - 1 - seen++
        const p = interpolate(frame, [from, from + frames + order * stagger], [0, 1], { ...clamp, easing: Easing.out(Easing.exp) })
        const s = first && isDigit(first[i] ?? '') ? Number(first[i]) : 0
        const pos = s + (turns * 10 + Number(ch) - s) * p
        const lo = Math.floor(pos + 1e-4)
        const frac = Math.max(0, pos - lo)
        const moving = p > 0 && p < 1
        const mask = moving ? 'linear-gradient(to bottom, transparent 0%, #000 14%, #000 86%, transparent 100%)' : undefined
        const digit: CSSProperties = { position: 'absolute', left: 0, top: 0, width: '100%', height: '1em', lineHeight: 1, textAlign: 'center' }
        return (
          <span key={i} style={{ ...cell, position: 'relative', width: '1ch', overflow: 'hidden', opacity: first ? 1 : interpolate(frame, [from, from + 4], [0, 1], clamp), maskImage: mask, WebkitMaskImage: mask }}>
            <span style={{ ...digit, transform: `translateY(${-frac}em)` }}>{lo % 10}</span>
            {frac > 0.002 && <span style={{ ...digit, transform: `translateY(${1 - frac}em)` }}>{(lo + 1) % 10}</span>}
          </span>
        )
      })}
    </span>
  )
}

/* ── Titulares ── */

/**
 * Rótulo de contexto: mono, mayúsculas y un cuadradito de color delante. Dice
 * dónde estamos («TU NEGOCIO · HOY», «COBRADO»); no es una frase de venta.
 *  · `color`: el del cuadradito (rojo en tensión, salvia en lo resuelto).
 *  · `on`: 'black' (texto gris claro) o 'ivory' (gris tinta).
 *  · `from` y `out`: cuadros de entrada y salida. `size`: 44 como mínimo.
 */
export function Kicker({ children, from = 0, out, color = C.red, on = 'black', size = 44, style }: { children: ReactNode; from?: number; out?: number; color?: string; on?: 'black' | 'ivory'; size?: number; style?: CSSProperties }) {
  const frame = useCurrentFrame()
  const p = ease(frame, from, 14)
  const dot = ease(frame, from, 8)
  const gone = out === undefined ? 0 : interpolate(frame, [out, out + 6], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) })
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.42em', fontFamily: MONO, fontWeight: 700, fontSize: size, lineHeight: 1.1, letterSpacing: '0.14em', textTransform: 'uppercase', whiteSpace: 'nowrap', color: on === 'black' ? PAPER.soft : INK.mid, opacity: 1 - gone, ...style }}>
      <span style={{ flex: 'none', width: '0.32em', height: '0.32em', backgroundColor: color, transform: `scale(${dot})` }} />
      <span style={{ clipPath: `inset(-10% ${(1 - p) * 100}% -10% 0)`, transform: `translateX(${(1 - p) * -14}px)` }}>{children}</span>
    </div>
  )
}

/**
 * Titular de película: cada línea sube desde detrás de una máscara con EASE.
 * Una frase tesis por escena, de 5 palabras o menos, con una sola palabra de acento.
 *  · `lines`: un texto (o un nodo) por renglón; el salto es siempre forzado.
 *  · `from`: cuadro de entrada. Un número: las líneas salen una tras otra cada
 *    `stagger` cuadros. Una lista: el cuadro de cada línea (el de su primera palabra).
 *  · `accent`: palabras que llevan el acento (se comparan sin tildes ni signos)
 *    y `accentColor` (rojo o salvia). Con `mark="underline"` el acento es un
 *    subrayado que se dibuja en `markAt` en vez de color de texto.
 *  · `size`: de 96 a 132. `out`: cuadro en que el titular se va por arriba.
 */
export function Title({ lines, from, stagger = 3, out, size = 112, color = C.ivory, accent = [], accentColor = C.red, mark = 'color', markAt, align = 'left', style }: { lines: ReactNode[]; from: number | number[]; stagger?: number; out?: number; size?: number; color?: string; accent?: string[]; accentColor?: string; mark?: 'color' | 'underline'; markAt?: number; align?: 'left' | 'center'; style?: CSSProperties }) {
  const frame = useCurrentFrame()
  const accents = accent.map(norm)
  return (
    <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: size, lineHeight: 1.04, letterSpacing: '-0.045em', color, textAlign: align, ...style }}>
      {lines.map((line, i) => {
        const t0 = Array.isArray(from) ? (from[i] ?? from[from.length - 1]) : from + i * stagger
        const p = ease(frame, t0, 12)
        const gone = out === undefined ? 0 : interpolate(frame, [out + i * 2, out + i * 2 + 8], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) })
        const body =
          typeof line !== 'string'
            ? line
            : line.split(' ').map((word, k) => {
                const hit = accents.includes(norm(word))
                const under = hit && mark === 'underline'
                const u = under ? ease(frame, markAt ?? t0 + 10, 14) : 0
                return (
                  <span key={k}>
                    {k > 0 ? ' ' : ''}
                    <span style={{ position: 'relative', display: 'inline-block', color: hit && !under ? accentColor : undefined }}>
                      {word}
                      {under && <span style={{ position: 'absolute', left: '0.02em', right: '0.04em', bottom: '-0.03em', height: Math.max(6, Math.round(size * 0.055)), backgroundColor: accentColor, transformOrigin: 'left center', transform: `scaleX(${u})` }} />}
                    </span>
                  </span>
                )
              })
        return (
          // El relleno deja sitio a tildes y descendentes; el margen negativo lo compensa.
          <div key={i} style={{ overflow: 'hidden', padding: '0.12em 0.08em 0.16em', margin: '-0.12em -0.08em -0.16em' }}>
            <div style={{ whiteSpace: 'nowrap', transform: `translateY(${(1 - p) * 130 - gone * 135}%)` }}>{body}</div>
          </div>
        )
      })}
    </div>
  )
}

/* ── Ventanas en 3D ── */

/**
 * Contenedor con perspectiva que inclina a sus hijos. Ponle posición y tamaño
 * con `style`. Los hijos comparten el mismo espacio 3D: una `Window` queda en
 * el plano y un `Float` hermano flota por delante y se mueve más que ella
 * (paralaje) cuando cambian `rx` y `ry`.
 *  · `rx`, `ry`, `rz`: giros en grados (entrada típica: ry 14, rx 6; al leer, 3 o menos).
 *  · `z`: escala. `x`, `y`: desplazamiento en píxeles. `origin`: centro del giro.
 *  · `perspective`: distancia de la cámara (1800); `eye`: hacia dónde fuga.
 * No le pongas `opacity` ni `filter` (aplanan el 3D): atenúa con `dim` de `Window`.
 */
export function Tilt({ rx = 0, ry = 0, rz = 0, z = 1, x = 0, y = 0, origin = '50% 50%', perspective = 1800, eye = '50% 50%', style, children }: { rx?: number; ry?: number; rz?: number; z?: number; x?: number; y?: number; origin?: string; perspective?: number; eye?: string; style?: CSSProperties; children?: ReactNode }) {
  return (
    <div style={{ position: 'absolute', perspective, perspectiveOrigin: eye, ...style }}>
      <div style={{ position: 'absolute', inset: 0, transformStyle: 'preserve-3d', transformOrigin: origin, transform: `translate3d(${x}px, ${y}px, 0) scale(${z}) rotateY(${ry}deg) rotateX(${rx}deg) rotateZ(${rz}deg)` }}>{children}</div>
    </div>
  )
}

/** Pieza que flota `lift` píxeles por delante del plano de un `Tilt` (de 80 a 160). Va como hermana de la ventana, nunca dentro. */
export function Float({ lift = 120, style, children }: { lift?: number; style?: CSSProperties; children?: ReactNode }) {
  return <div style={{ position: 'absolute', transform: `translateZ(${lift}px)`, ...style }}>{children}</div>
}

/**
 * Ventana de interfaz genérica: barra de título con tres puntos, logo y título
 * opcionales, y cuerpo claro donde va contenido React propio (una hoja de
 * cálculo, un CRM, un chat…). Es la fuente de luz del escenario negro.
 *  · `w`, `h`: tamaño. `bar`: alto de la barra. `r`: radio (22).
 *  · `dim`: de 0 a 1, la apaga (para que el dato que flota delante mande).
 *  · `bodyStyle`: estilo del cuerpo. `shadow={false}` quita la sombra de contacto.
 */
export function Window({ w, h, title, logo, dim = 0, bar = 60, r = 22, shadow = true, style, bodyStyle, children }: { w: number; h: number; title?: ReactNode; logo?: ReactNode; dim?: number; bar?: number; r?: number; shadow?: boolean; style?: CSSProperties; bodyStyle?: CSSProperties; children?: ReactNode }) {
  const k = Math.max(0, Math.min(1, dim))
  const dot: CSSProperties = { width: bar * 0.22, height: bar * 0.22, borderRadius: '50%', backgroundColor: 'rgba(21,23,24,0.16)' }
  return (
    <div style={{ position: 'relative', width: w, height: h, ...style }}>
      {/* Sombra de contacto: una elipse de degradado, no un box-shadow grande. */}
      {shadow && <div style={{ position: 'absolute', left: -w * 0.05, right: -w * 0.05, top: h - 34, height: 130, background: 'radial-gradient(ellipse 50% 50% at 50% 50%, rgba(0,0,0,0.62) 0%, rgba(0,0,0,0.3) 42%, rgba(0,0,0,0) 72%)' }} />}
      <div style={{ position: 'absolute', inset: 0, borderRadius: r, overflow: 'hidden', backgroundColor: C.card, boxShadow: `0 0 0 1px rgba(255,255,255,${0.2 - 0.12 * k})` }}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: bar, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: bar * 0.16, padding: `0 ${bar * 0.4}px`, backgroundColor: C.ivory, borderBottom: `1px solid ${C.line}` }}>
          <span style={dot} />
          <span style={dot} />
          <span style={dot} />
          {logo && <span style={{ display: 'flex', marginLeft: bar * 0.22 }}>{logo}</span>}
          {title && <span style={{ marginLeft: logo ? 0 : bar * 0.22, fontFamily: MONO, fontWeight: 700, fontSize: bar * 0.4, letterSpacing: '0.04em', color: INK.mid, whiteSpace: 'nowrap' }}>{title}</span>}
        </div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: bar, bottom: 0, color: C.ink, fontFamily: FONT, ...bodyStyle }}>{children}</div>
        {k > 0 && <div style={{ position: 'absolute', inset: 0, backgroundColor: C.black, opacity: 0.8 * k }} />}
      </div>
    </div>
  )
}

/* ── Cursor con microinteracciones ── */

/** Parada del cursor: llega a (x, y) en el cuadro `at`; `travel` es lo que tarda en venir desde la anterior. */
export type PointerStop = { at: number; x: number; y: number; click?: boolean; travel?: number; arc?: number }

/** Escala de un botón que se hunde con el clic del cuadro `at` (4 cuadros abajo y vuelve con un rebote corto). */
export function usePress(at: number, depth = 0.03) {
  const frame = useCurrentFrame()
  const down = interpolate(frame, [at, at + 1], [0, 1], clamp)
  const up = interpolate(frame, [at + 4, at + 10], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2.4)) })
  return 1 - depth * (down - up)
}

/**
 * El cursor como personaje: viaja en arco entre las paradas `stops`, toma
 * impulso antes de salir, se pasa 3 px y vuelve, y con `click` se hunde y
 * suelta dos ondas. Coordenadas en píxeles de su contenedor. Mide 1,6 veces el
 * cursor real para que se lea en celular.
 *  · `from`: cuadro en que aparece (por defecto, 6 antes de la primera parada).
 *  · `out`: cuadro en que se desvanece.
 *  · `ripple`: color de las ondas: marfil sobre oscuro (por defecto); pásale
 *    tinta (`C.ink`) si el clic cae sobre una superficie clara.
 *  · `arc`: cuánto se curva el viaje (0,1 = 10 % de la distancia).
 * El `Cursor` de antes sigue igual para las vistas con `AppShot`.
 */
export function Pointer({ stops, from, out, size = 1.6, arc = 0.1, ripple = C.ivory }: { stops: PointerStop[]; from?: number; out?: number; size?: number; arc?: number; ripple?: string }) {
  const frame = useCurrentFrame()
  if (stops.length === 0) return null
  const born = from ?? stops[0].at - 6
  if (frame < born) return null
  let x = stops[0].x
  let y = stops[0].y
  for (let i = 1; i < stops.length; i++) {
    const s = stops[i]
    const prev = stops[i - 1]
    const travel = s.travel ?? 16
    const t0 = s.at - travel
    if (frame < t0 - 3) break
    const dx = s.x - prev.x
    const dy = s.y - prev.y
    const dist = Math.hypot(dx, dy) || 1
    const ux = dx / dist
    const uy = dy / dist
    // El arco se comba hacia arriba, como una mano que levanta el ratón.
    const side = (s.arc ?? arc) * (ux >= 0 ? 1 : -1)
    const cx = (prev.x + s.x) / 2 + dy * side
    const cy = (prev.y + s.y) / 2 - dx * side
    // Impulso: 2 cuadros hacia atrás antes de salir. Rebase: llega 3 px más allá y vuelve.
    const back = interpolate(frame, [t0 - 3, t0 - 1, t0 + 2], [0, 1, 0], clamp) * 5
    const over = interpolate(frame, [s.at - 3, s.at], [3, 0], { ...clamp, easing: Easing.out(Easing.cubic) })
    const q = interpolate(frame, [t0, s.at - 3], [0, 1], { ...clamp, easing: Easing.bezier(0.3, 0, 0.1, 1) })
    const ex = s.x + ux * 3
    const ey = s.y + uy * 3
    x = (1 - q) ** 2 * prev.x + 2 * (1 - q) * q * cx + q * q * ex - ux * back - (q >= 1 ? ux * (3 - over) : 0)
    y = (1 - q) ** 2 * prev.y + 2 * (1 - q) * q * cy + q * q * ey - uy * back - (q >= 1 ? uy * (3 - over) : 0)
  }
  let squash = 1
  const waves: { r: number; o: number }[] = []
  let wx = x
  let wy = y
  for (const s of stops) {
    if (!s.click) continue
    const t = frame - s.at
    if (t < 0 || t > 22) continue
    squash = Math.min(squash, interpolate(t, [0, 1, 3, 7], [1, 0.86, 0.86, 1], { ...clamp, easing: Easing.out(Easing.cubic) }))
    wx = s.x
    wy = s.y
    const w1 = interpolate(t, [0, 14], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) })
    const w2 = interpolate(t, [3, 21], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) })
    if (t <= 14) waves.push({ r: 10 + 40 * w1, o: 0.5 * (1 - w1) })
    if (t >= 3) waves.push({ r: 10 + 66 * w2, o: 0.25 * (1 - w2) })
  }
  const show = interpolate(frame, [born, born + 5], [0, 1], clamp) * (out === undefined ? 1 : interpolate(frame, [out, out + 6], [1, 0], clamp))
  const arrow = 'M2 2 L2 25 L8.5 19.5 L12.5 29 L16.5 27.3 L12.6 18 L21 18 Z'
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none', opacity: show }}>
      {waves.map((wv, i) => (
        <div key={i} style={{ position: 'absolute', left: wx - wv.r, top: wy - wv.r, width: wv.r * 2, height: wv.r * 2, boxSizing: 'border-box', borderRadius: '50%', border: `${3 * size * 0.625}px solid ${ripple}`, opacity: wv.o }} />
      ))}
      <svg width={30 * size} height={36 * size} viewBox="0 0 30 36" style={{ position: 'absolute', left: x - 2 * size, top: y - 2 * size, overflow: 'visible', transformOrigin: `${2 * size}px ${2 * size}px`, transform: `scale(${squash})` }}>
        {/* La sombra es un segundo trazo desplazado, no un drop-shadow. */}
        <path d={arrow} transform="translate(2.2 3.4)" fill="rgba(0,0,0,0.32)" />
        <path d={arrow} fill={C.ink} stroke="#fff" strokeWidth={2} strokeLinejoin="round" />
      </svg>
    </div>
  )
}
