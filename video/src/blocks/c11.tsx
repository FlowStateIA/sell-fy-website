import type { CSSProperties, ReactNode } from 'react'
import { AbsoluteFill, Easing, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion'

import { Backdrop, Count, Impact, MaskUp, Say, Scene, Sfx, clamp, indexOf, useAt, type BlockProps } from '../kit'
import { C, FONT, GRID, INK, PAPER, TYPE } from '../theme'

/**
 * C11 · Analítica: tu negocio en un tablero, hecho para el dueño. Seis escenas
 * y cinco cortes, cada uno nacido de lo que hay en pantalla:
 *  1. Sobre negro, todo lo anterior (anuncios, webinars, agendas, llamadas,
 *     ventas, cobros, comisiones) baja por curvas rojas a un solo tablero. El
 *     tablero se enciende y su luz se abre en iris…
 *  2. …y ya es la vista de Analítica: crece hasta ocupar el cuadro, con el
 *     titular encima. La cámara entra en sus pestañas: las cinco preguntas.
 *  3. Una pregunta por pestaña: la voz la dice (rótulo oscuro), la vista cambia
 *     de pestaña y la cámara va a la respuesta, con su dato (ficha blanca).
 *  4. Tres fichas se levantan de la vista (CAC, margen comercial, renovaciones)
 *     y se refrescan: siempre al día. Caen (van en una capa aparte, fuera de las
 *     escenas, para que el corte no las haga saltar)…
 *  5. …y queda el negro: un dato puntual entre muchos, y el reporte que ya no
 *     pides. Desde la derecha entra la caja donde se escribe…
 *  6. …que se abre y es Jarvis: se escribe la pregunta, la cámara se aleja hasta
 *     ver el chat, la pregunta queda enviada, Jarvis piensa y responde.
 * Las cifras son las de las vistas (content/vsl y financePanels): $84,500
 * vendidos, $52,300 cobrados, Webinar 48 %, VSL 24 %, Orgánico 16 %,
 * Referidos 12 %, vendido +75 %, ROAS 8.2×, $680 sin ventas, $4,100 en mora,
 * CAC $208, margen $43,900, 2 renovaciones, $32,200 por cobrar.
 */

const ease = { ...clamp, easing: Easing.inOut(Easing.cubic) }
const easeOut = { ...clamp, easing: Easing.out(Easing.cubic) }
const easeIn = { ...clamp, easing: Easing.in(Easing.cubic) }
const back = { ...clamp, easing: Easing.out(Easing.back(1.4)) }
const bold = (size: number, tracking = size >= 104 ? '-0.045em' : '-0.03em'): CSSProperties => ({ fontSize: size, fontWeight: 700, letterSpacing: tracking })
const DOTS_DARK = 'radial-gradient(rgba(255,255,255,0.07) 2px, transparent 2.5px)'
const CARD_SHADOW = '0 2px 6px rgba(21,23,24,0.06), 0 36px 80px rgba(21,23,24,0.14)'
const TAG_SHADOW = '0 2px 6px rgba(21,23,24,0.08), 0 30px 70px rgba(21,23,24,0.28)'
const lerp = (a: number, b: number, t: number) => a + (b - a) * t

/* ─────────────── Cámara y ventana ─────────────── */

const WW = 1680
const WH = 945
type Cam = { cx: number; cy: number; z: number }
/** Punto de cámara: alrededor del cuadro `f` (en `d` cuadros) se centra en (cx, cy) de la ventana con zoom `z`. */
type CamKey = Cam & { f: number; d?: number }

function camAt(frame: number, keys: CamKey[]): Cam {
  let { cx, cy, z } = keys[0]
  for (let i = 1; i < keys.length; i++) {
    const d = keys[i].d ?? 20
    const p = interpolate(frame, [keys[i].f - d * 0.35, keys[i].f + d * 0.65], [0, 1], ease)
    cx += (keys[i].cx - cx) * p
    cy += (keys[i].cy - cy) * p
    z += (keys[i].z - z) * p
  }
  // Deriva lenta, como en `AppShot`.
  z *= 1 + Math.sin(frame / 70) * 0.006
  return { cx, cy, z }
}
/** Acercamiento seco de la cámara en cada cuadro de `hits` (los rótulos no se mueven). */
const punch = (frame: number, hits: number[]) => hits.reduce((a, h) => a + interpolate(frame, [h, h + 2, h + 8, h + 16], [0, 0.06, 0.06, 0], ease), 0)
/** De fracciones de la ventana a píxeles del cuadro. */
const toX = (cam: Cam, fx: number) => 960 + (fx - cam.cx) * WW * cam.z
const toY = (cam: Cam, fy: number) => 540 + (fy - cam.cy) * WH * cam.z

type Seg = { from: number; start: number; rate?: number }
type Hl = { from: number; to: number; x: number; y: number; w: number; h: number; color?: string }

/** La ventana de una vista (igual que `AppShot`, pero sin fondo propio: aquí el fondo cambia de negro a marfil). */
function Window({ id, cam, segs, until, marks = [], inside, blur = 0 }: { id: string; cam: Cam; segs: Seg[]; until: number; marks?: Hl[]; inside?: ReactNode; blur?: number }) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const tx = 960 - cam.cx * WW * cam.z
  const ty = 540 - cam.cy * WH * cam.z
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: WW, height: WH, transformOrigin: '0 0', transform: `translate(${tx}px, ${ty}px) scale(${cam.z})`, borderRadius: 22, overflow: 'hidden', boxShadow: '0 30px 90px rgba(0,0,0,0.18)', border: `1px solid ${C.line}`, backgroundColor: C.card, filter: blur > 0.1 ? `blur(${blur}px)` : undefined }}>
      {segs.map((sg, i) => {
        const end = i < segs.length - 1 ? segs[i + 1].from : until
        return (
          <Sequence key={i} from={sg.from} durationInFrames={Math.max(1, end - sg.from)} layout="none">
            <OffthreadVideo src={staticFile(`clips/hd/${id}.mp4`)} muted startFrom={Math.round(sg.start * fps)} playbackRate={sg.rate ?? 1} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />
          </Sequence>
        )
      })}
      {marks.map((m, i) => {
        if (frame < m.from - 2 || frame > m.to + 6) return null
        const p = spring({ frame: frame - m.from, fps, config: { damping: 16, mass: 0.5 } })
        const out = interpolate(frame, [m.to, m.to + 6], [1, 0], easeIn)
        return (
          <div key={i} style={{ position: 'absolute', left: `${m.x * 100}%`, top: `${m.y * 100}%`, width: `${m.w * 100}%`, height: `${m.h * 100}%`, borderRadius: 8, border: `${4 / cam.z + 1.2}px solid ${m.color ?? C.red}`, boxSizing: 'border-box', boxShadow: `0 0 0 4000px rgba(21,23,24,${0.34 * Math.min(1, p) * out})`, opacity: Math.min(1, p * 1.5) * out, transform: `scale(${1.1 - Math.min(1, p) * 0.1})` }} />
        )
      })}
      {inside}
    </div>
  )
}

/** Recuadro rojo que salta de pestaña en pestaña (fracciones de la ventana). */
function Hopper({ hops, until, y, h }: { hops: { f: number; x: number; w: number }[]; until: number; y: number; h: number }) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  if (frame < hops[0].f - 1 || frame > until + 6) return null
  let x = hops[0].x
  let w = hops[0].w
  let kick = 0
  for (let i = 0; i < hops.length; i++) {
    const p = spring({ frame: frame - hops[i].f, fps, config: { damping: 20, mass: 0.3, stiffness: 400 } })
    if (i > 0) {
      x += (hops[i].x - x) * p
      w += (hops[i].w - w) * p
    }
    kick = Math.max(kick, Math.max(0, 1 - Math.abs(frame - hops[i].f - 2) / 3))
  }
  const show = spring({ frame: frame - hops[0].f, fps, config: { damping: 16, mass: 0.5 } })
  const out = interpolate(frame, [until, until + 6], [1, 0], easeIn)
  return <div style={{ position: 'absolute', left: `${x * 100}%`, top: `${y * 100}%`, width: `${w * 100}%`, height: `${h * 100}%`, borderRadius: 6, border: `2.6px solid ${C.red}`, boxSizing: 'border-box', backgroundColor: 'rgba(236,60,50,0.08)', opacity: Math.min(1, show * 1.5) * out, transform: `scale(${1.14 - Math.min(1, show) * 0.14 + kick * 0.06})` }} />
}

/* ─────────────── Piezas ─────────────── */

/** Glifo de línea: se dibuja con `p` (0 a 1). */
function Glyph({ paths, size, color = '#fff', p = 1, width = 1.8 }: { paths: string[]; size: number; color?: string; p?: number; width?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" style={{ flex: 'none', display: 'block' }}>
      {paths.map((d, i) => (
        <path key={i} d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} />
      ))}
    </svg>
  )
}

/** Anillo que se llena y dibuja su marca. */
function Tick({ from, size = 64, color = C.sage }: { from: number; size?: number; color?: string }) {
  const frame = useCurrentFrame()
  const fill = interpolate(frame, [from, from + 4], [0, 1], easeOut)
  const draw = interpolate(frame, [from + 1, from + 8], [0, 1], easeOut)
  const pulse = Math.max(0, 1 - Math.abs(frame - from - 3) / 4) * 0.22
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" style={{ flex: 'none', display: 'block', opacity: frame >= from ? 1 : 0, transform: `scale(${1 + pulse})` }}>
      <circle cx="20" cy="20" r="18" fill={color} fillOpacity={fill} stroke={color} strokeWidth="2" />
      <path d="M11.5 20.5 L17.5 26.5 L29 14.5" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - draw} />
    </svg>
  )
}

type Enter = 'left' | 'right' | 'up' | 'down' | 'pop' | 'flip'

/** Renglón de un rótulo que se abre cuando la voz llega a él: el rótulo nunca está medio vacío. */
function Row({ at, h, children }: { at: number; h: number; children: ReactNode }) {
  const frame = useCurrentFrame()
  return <div style={{ height: h * interpolate(frame, [at - 6, at + 2], [0, 1], easeOut) }}>{children}</div>
}

/** Rótulo oscuro sobre una vista: lo que la voz dice, en grande. Cada uno entra distinto. `step`: cuál de las cinco preguntas es. */
function Rotulo({ from, to, enter, pos, step, children }: { from: number; to: number; enter: Enter; pos: CSSProperties; step?: number; children: ReactNode }) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  if (frame < from - 1 || frame > to + 7) return null
  const s = spring({ frame: frame - from, fps, config: { damping: 12, mass: 0.6 } })
  const out = interpolate(frame, [to, to + 6], [0, 1], easeIn)
  const move = { left: `translateX(${(1 - s) * -560}px)`, right: `translateX(${(1 - s) * 560}px)`, up: `translateY(${(1 - s) * 320}px)`, down: `translateY(${(1 - s) * -340}px)`, pop: `scale(${0.5 + s * 0.5})`, flip: `perspective(1400px) rotateX(${(1 - Math.min(1, s)) * -85}deg)` }[enter]
  return (
    <div style={{ position: 'absolute', ...pos, backgroundColor: C.ink, color: '#fff', borderRadius: 32, padding: '26px 48px 30px 44px', boxShadow: '0 30px 70px rgba(0,0,0,0.35)', fontFamily: FONT, transformOrigin: pos.bottom !== undefined ? 'left bottom' : pos.right !== undefined ? 'right top' : 'left top', opacity: Math.min(1, s * 1.6) * (1 - out), transform: `${move} translateY(${out * 40}px)` }}>
      {step !== undefined && (
        <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
          {[0, 1, 2, 3, 4].map(k => {
            const fill = k < step ? 1 : k === step ? interpolate(frame, [from + 3, from + 13], [0, 1], easeOut) : 0
            return (
              <div key={k} style={{ width: 56, height: 8, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.22)', overflow: 'hidden' }}>
                <div style={{ width: `${fill * 100}%`, height: '100%', backgroundColor: '#fff' }} />
              </div>
            )
          })}
        </div>
      )}
      {children}
    </div>
  )
}

/** Ficha blanca con un dato de la vista: etiqueta y cifra. */
function Tag({ from, to, enter, pos, label, color = C.ink, size = 124, rot = 0, origin, slam = 0.9, children }: { from: number; to: number; enter: 'right' | 'stamp' | 'drop' | 'mask' | 'pop'; pos: CSSProperties; label: string; color?: string; size?: number; rot?: number; origin?: string; slam?: number; children: ReactNode }) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  if (frame < from - 1 || frame > to + 7) return null
  const s = spring({ frame: frame - from, fps, config: { damping: enter === 'drop' ? 9 : 12, mass: 0.6 } })
  const slide = interpolate(frame, [from, from + 10], [0, 1], back)
  const out = interpolate(frame, [to, to + 6], [0, 1], easeIn)
  const move = enter === 'right' ? `translateX(${(1 - slide) * 640}px)` : enter === 'stamp' ? `scale(${1 + slam - Math.min(1.05, s) * slam}) rotate(${(1 - Math.min(1, s)) * 10}deg)` : enter === 'drop' ? `translateY(${(1 - s) * -420}px)` : enter === 'pop' ? `scale(${0.4 + s * 0.6})` : `scale(${0.92 + Math.min(1, s) * 0.08})`
  const show = enter === 'right' ? Math.min(1, Math.max(0, slide) * 2) : Math.min(1, s * 1.8)
  return (
    <div style={{ position: 'absolute', ...pos, backgroundColor: '#fff', borderRadius: 32, padding: '22px 44px 24px 40px', boxShadow: TAG_SHADOW, fontFamily: FONT, color: C.ink, transformOrigin: origin, opacity: show * (1 - out), transform: `${move} rotate(${rot}deg) scale(${1 - out * 0.12})` }}>
      <div style={{ ...bold(TYPE.micro, '0.08em'), textTransform: 'uppercase', color: INK.mid, whiteSpace: 'nowrap' }}>{label}</div>
      {enter === 'mask' ? (
        <MaskUp from={from + 2} style={{ ...bold(size), lineHeight: 1.08, color, whiteSpace: 'nowrap' }}>{children}</MaskUp>
      ) : (
        <div style={{ ...bold(size), lineHeight: 1.08, color, whiteSpace: 'nowrap' }}>{children}</div>
      )}
    </div>
  )
}

/* ── Escena 1: lo que llega al tablero ── */
const CHIPS: { label: string; icon: string[] }[] = [
  { label: 'Anuncios', icon: ['M4 10v4h3l7 4V6l-7 4H4z', 'M17.5 9.5a3.5 3.5 0 0 1 0 5'] },
  { label: 'Webinars', icon: ['M3 5h18v11.5H3z', 'M8.5 20.5h7', 'M12 16.5v4', 'M10.2 8.3v5l4.3-2.5z'] },
  { label: 'Agendas', icon: ['M4.5 6h15v14h-15z', 'M4.5 10.5h15', 'M8.5 3.5v4', 'M15.5 3.5v4'] },
  { label: 'Llamadas', icon: ['M6.5 3.5h3l1.6 4.2-2.1 1.5a11 11 0 0 0 5.8 5.8l1.5-2.1 4.2 1.6v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.5 5.7a2 2 0 0 1 2-2.2z'] },
  { label: 'Ventas', icon: ['M4 4h8l8 8-8 8-8-8z', 'M9.3 8.5a.8.8 0 1 1-1.6 0a.8.8 0 0 1 1.6 0z'] },
  { label: 'Cobros', icon: ['M12 3.5a8.5 8.5 0 1 1 0 17a8.5 8.5 0 0 1 0-17z', 'M12 7v10', 'M14.6 9.6c-.5-1.2-5-1.5-5 .8c0 2.2 5 1 5 3.4c0 2.2-4.6 2-5.2.5'] },
  { label: 'Comisiones', icon: ['M6 18L18 6', 'M9.5 7.5a2 2 0 1 1-4 0a2 2 0 0 1 4 0z', 'M18.5 16.5a2 2 0 1 1-4 0a2 2 0 0 1 4 0z'] },
]
const CHIP = { x: GRID.marginX, w: 400, h: 74, gap: 12, top: 404 }
/** El tablero, pequeño, a la derecha: su borde izquierdo y su centro vertical. */
const BOARD = { z: 0.56, x: 860, y: 695 }
const BOARD_W = WW * BOARD.z
const BOARD_H = WH * BOARD.z
const boardCam: Cam = { cx: (960 - BOARD.x) / BOARD_W, cy: 0.5 - (BOARD.y - 540) / BOARD_H, z: BOARD.z }
const chipY = (i: number) => CHIP.top + i * (CHIP.h + CHIP.gap) + CHIP.h / 2
/** Punto de la curva que va de la ficha `i` al tablero. */
const curve = (i: number) => {
  const y = chipY(i)
  const x0 = CHIP.x + CHIP.w
  return { d: `M${x0},${y} C${x0 + 200},${y} ${BOARD.x - 200},${BOARD.y} ${BOARD.x},${BOARD.y}`, at: (t: number) => ({ x: (1 - t) ** 3 * x0 + 3 * (1 - t) ** 2 * t * (x0 + 200) + 3 * (1 - t) * t * t * (BOARD.x - 200) + t ** 3 * BOARD.x, y: (1 - t) ** 3 * y + 3 * (1 - t) ** 2 * t * y + 3 * (1 - t) * t * t * BOARD.y + t ** 3 * BOARD.y }) }
}

/* ── Las pestañas de la vista (fracciones de la ventana) ── */
const TABS = [
  { x: 0.0078, w: 0.0917 },
  { x: 0.1026, w: 0.1073 },
  { x: 0.213, w: 0.0516 },
  { x: 0.2677, w: 0.039 },
  { x: 0.31, w: 0.0776 },
]

/* ── De dónde viene tu dinero: los cuatro tramos de la barra (centro de cada uno, en fracción de la ventana) ── */
const SOURCES = [
  { label: 'Webinar', pct: 48, fx: 0.248, level: 0, dx: 0, sw: C.ink, op: 1 },
  { label: 'VSL', pct: 24, fx: 0.592, level: 1, dx: 0, sw: C.sage, op: 1 },
  { label: 'Orgánico', pct: 16, fx: 0.783, level: 0, dx: 0, sw: C.sage, op: 0.55 },
  { label: 'Referidos', pct: 12, fx: 0.919, level: 1, dx: -50, sw: '#C9C6BE', op: 1 },
]

/* ── Lo que siempre está al día: tres casillas de la vista (su esquina, en fracción de la ventana) ── */
const KPIS = [
  { label: 'Tu CAC', word: 'cac', to: 208, prefix: '$', fx: 0.207, w: 460, color: C.ink, dy: 0, rot: -1.5 },
  { label: 'Tu margen comercial', word: 'margen', to: 43900, prefix: '$', fx: 0.402, w: 660, color: C.sage, dy: 44, rot: 0 },
  { label: 'Tus renovaciones', word: 'renovaciones', to: 2, prefix: '', fx: 0.792, w: 540, color: C.ink, dy: 0, rot: 1.5 },
]
const KPI = { fy: 0.373, fw: 0.195, top: 262, h: 326, gap: 30 }
const KPI_X0 = (1920 - KPIS.reduce((a, k) => a + k.w, 0) - KPI.gap * (KPIS.length - 1)) / 2

/* ── La caja donde se escribe en Jarvis, tal como la ve la cámara al empezar (píxeles del cuadro) ── */
const BOX = { left: 112, top: 687, bottom: 861 }

/* ── Un dato puntual entre muchos ── */
const PTS = [0.3, 0.42, 0.3, 0.5, 0.4, 0.58, 0.46, 0.66, 0.55, 0.7, 0.6, 0.72, 0.9, 0.76]
const PICK = 12
const ptX = (i: number) => 150 + i * (1620 / (PTS.length - 1))
const ptY = (i: number) => 1030 - PTS[i] * 300

export function C11({ words, dur }: BlockProps) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const at = useAt(words)
  /** `count` palabras a partir de la n-ésima vez que se dice `from`. */
  const seg = (from: string, nth: number, count: number) => {
    const i = indexOf(words, from, nth)
    return i < 0 ? [] : words.slice(i, i + count)
  }

  /* ── Tiempos, todos tomados de la voz ── */
  const tTodo = at('todo')
  const tLlega = at('llega')
  const tSolo = at('solo')
  const tTab = at('tablero')
  const tLa = at('la')
  const tDueno = at('dueno')
  const tResp = at('responde')
  const tPreg = at('preguntas')
  const tImp = at('importan')
  const tQ1 = at('cuanto')
  const tGen = at('generando')
  const tEntro = at('entro')
  const tQ2 = at('de', 1)
  const tQ3 = at('si')
  const tCrec = at('creciendo')
  const tCay = at('cayendo')
  const tQ4 = at('en')
  const tInv = at('invertir')
  const tMas = at('mas')
  const tCual = at('cual')
  const tPausar = at('pausar')
  const tQ5 = at('y', 3)
  const tRies = at('riesgos')
  const tCart = at('cartera')
  const tH = at('tu', 3)
  const tSiempre = at('siempre')
  const tDia = at('dia')
  const tNec = at('necesitas')
  const tDato = at('dato')
  const tPunt = at('puntual')
  const tNo = at('no')
  const tRep = at('reporte')
  const tSe = at('se')
  const tJar = at('jarvis')
  const tSend = tJar - 6

  /* ── Cámara de la analítica ── */
  const camA0 = camAt(frame, [
    { f: 0, ...boardCam },
    { f: tLa + 5, d: 24, cx: 0.5, cy: 0.201, z: 1 },
    { f: tDueno - 20, d: 60, cx: 0.5, cy: 0.192, z: 1.05 },
    { f: tResp + 2, d: 24, cx: 0.215, cy: 0.2, z: 2.4 },
    { f: tQ1, d: 20, cx: 0.215, cy: 0.37, z: 2.45 },
    { f: tQ2 + 1, d: 22, cx: 0.5, cy: 0.44, z: 1.1 },
    // Los encuadres no se salen de la ventana (nada de franja de fondo a un lado)
    // ni dejan un titular de la vista cortado por el borde del cuadro.
    { f: tQ3 + 3, d: 26, cx: 0.68, cy: 0.42, z: 1.7 },
    { f: tCay + 2, d: 20, cx: 0.735, cy: 0.63, z: 2.05 },
    { f: tQ4 + 1, d: 22, cx: 0.225, cy: 0.335, z: 2.4 },
    { f: tCual + 1, d: 18, cx: 0.54, cy: 0.335, z: 2.4 },
    { f: tQ5 + 1, d: 22, cx: 0.757, cy: 0.37, z: 2.2 },
    // La cartera a todo lo ancho, medida en un cuadro: el cuadro va de 0,002 a 0,499 de la
    // ventana. La tabla de al lado (su título empieza en 0,500) queda fuera y no asoma el fondo.
    { f: tCart - 3, d: 16, cx: 0.2503, cy: 0.67, z: 2.17 },
    { f: tH + 3, d: 18, cx: 0.5, cy: 0.5, z: 1.12 },
  ])
  const camA: Cam = { ...camA0, z: camA0.z * (1 + punch(frame, [tGen, tEntro, tMas, tPausar, tRies])) }
  // Jarvis: de la caja donde se escribe, la cámara se aleja hasta ver el chat
  // (así el viaje no pasa por un panel en blanco), entra en la conversación
  // entera (la pregunta enviada, completa, y la respuesta debajo) y empuja lento.
  const camJ = camAt(frame, [
    { f: 0, cx: 0.53, cy: 0.86, z: 3.3 },
    { f: tSend - 2, d: 11, cx: 0.6, cy: 0.545, z: 1.45 },
    { f: tSend + 6, d: 12, cx: 0.688, cy: 0.285, z: 1.75 },
    { f: tSend + 30, d: 44, cx: 0.688, cy: 0.285, z: 1.82 },
  ])

  /* ── Escena 1 ── */
  const land = spring({ frame: frame - tTab + 1, fps, config: { damping: 11, mass: 0.7 } })
  const outline = interpolate(frame, [tSolo - 6, tTab - 2], [0, 1], ease)
  const iris = interpolate(frame, [tLa - 4, tLa + 9], [0, 1700], ease)

  /* ── Escena 4: las tres fichas ── */
  const veil = interpolate(frame, [tH, tH + 12], [0, 0.9], easeOut)
  // El negro ya está completo un cuadro antes del corte a la escena 5: sin escalón de luz.
  const night = interpolate(frame, [tNec - 10, tNec - 4], [0, 1], ease)
  /** Las fichas empiezan centradas en el cuadro y suben cuando llega «siempre al día». */
  const kpiDrop = interpolate(frame, [tSiempre - 7, tSiempre + 3], [115, 0], ease)
  const kpiCards = () => {
    let x = KPI_X0
    return KPIS.map((k, i) => {
      const left = x
      x += k.w + KPI.gap
      const t0 = at(k.word) - 2
      if (frame < t0 || frame > tNec + 3 + i * 2) return null
      const p = spring({ frame: frame - t0, fps, config: { damping: 13, mass: 0.7 } })
      const sx = toX(camA, k.fx)
      const sy = toY(camA, KPI.fy)
      const s0 = (KPI.fw * WW * camA.z) / k.w
      const fall = interpolate(frame, [tNec - 7 + i * 2, tNec + 1 + i * 2], [0, 1], easeIn)
      const rollAt = tSiempre + i * 3
      const top = KPI.top + k.dy + kpiDrop
      const roll = frame < rollAt + 5 ? -interpolate(frame, [rollAt, rollAt + 5], [0, 110], easeIn) : interpolate(frame, [rollAt + 5, rollAt + 13], [110, 0], back)
      return (
        <div key={k.word} style={{ position: 'absolute', left: lerp(sx, left, p), top: lerp(sy, top, p) + fall * 1000, width: k.w, height: KPI.h, boxSizing: 'border-box', borderRadius: 32, backgroundColor: '#fff', boxShadow: TAG_SHADOW, padding: '36px 46px', color: C.ink, transformOrigin: 'top left', transform: `scale(${lerp(s0, 1, p)}) rotate(${k.rot * Math.min(1, p) + fall * (i - 1) * 9}deg)`, opacity: Math.min(1, p * 2.4) }}>
          <div style={{ ...bold(48), color: INK.mid, whiteSpace: 'nowrap' }}>{k.label}</div>
          <div style={{ overflow: 'hidden', marginTop: 12, height: 170 }}>
            <div style={{ ...bold(134), lineHeight: 1.25, color: k.color, whiteSpace: 'nowrap', transform: `translateY(${roll}%)` }}>
              <Count from={t0 + 3} to={k.to} prefix={k.prefix} frames={16} />
            </div>
          </div>
          <div style={{ position: 'absolute', top: -24, right: -20 }}>
            <Tick from={tDia + 4 + i * 3} size={76} />
          </div>
        </div>
      )
    })
  }

  /* ── Escena 5 ── */
  const lineDraw = interpolate(frame, [tNec - 2, tDato], [0, 1], easeOut)
  const pick = spring({ frame: frame - tDato + 1, fps, config: { damping: 9, mass: 0.6 } })
  const cross = interpolate(frame, [tPunt, tPunt + 10], [0, 1], easeOut)
  const chartOut = interpolate(frame, [tNo - 5, tNo + 2], [0, 1], easeIn)
  const sheetIn = interpolate(frame, [tNo - 2, tNo + 9], [0, 1], back)
  const tStrike = tRep + 8
  const strike = interpolate(frame, [tStrike, tStrike + 7], [0, 1], { ...clamp, easing: Easing.out(Easing.exp) })
  const stamp = spring({ frame: frame - tStrike, fps, config: { damping: 9, mass: 0.5 } })
  const sheetFall = interpolate(frame, [tStrike + 6, tStrike + 15], [0, 1], easeIn)

  /* ── Escena 6: la caja que entra y se abre ── */
  const boxIn = interpolate(frame, [tSe - 14, tSe - 6], [1920, BOX.left], easeOut)
  const open = interpolate(frame, [tSe - 6, tSe + 1], [0, 1], ease)
  /** El cuadro en que Jarvis responde. */
  const tAns = tSend + 11

  return (
    <AbsoluteFill style={{ fontFamily: FONT, backgroundColor: C.black }}>
      {/* ── 1 a 4 · Del tablero a la analítica ── */}
      <Scene from={0} to={tNec - 3} cut>
        <Impact hits={[tTab]}>
          {/* 1 · Sobre negro: todo eso llega a un solo tablero */}
          {frame < tLa + 12 && (
            <AbsoluteFill style={{ backgroundColor: C.black, color: '#fff' }}>
              <AbsoluteFill style={{ backgroundImage: DOTS_DARK, backgroundSize: '56px 56px', backgroundPosition: `${frame * 0.35}px ${frame * 0.22}px` }} />
              <div style={{ position: 'absolute', left: GRID.marginX, top: GRID.marginY }}>
                <Say words={seg('y', 0, 4)} ghost align="left" style={{ ...bold(TYPE.headline), lineHeight: 1.08, flexWrap: 'nowrap' }} />
                <Say words={seg('a', 0, 4)} ghost align="left" mark={['solo']} style={{ ...bold(TYPE.headline), lineHeight: 1.08, flexWrap: 'nowrap' }} />
              </div>

              {/* Las curvas que bajan de cada ficha al tablero */}
              <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
                <defs>
                  <filter id="c11glow" x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur stdDeviation="9" />
                  </filter>
                </defs>
                {CHIPS.map((_, i) => {
                  const c = curve(i)
                  const p = interpolate(frame, [tLlega + i * 2, tTab - 6 + i], [0, 1], ease)
                  const beat = 1 + (frame > tTab ? Math.sin((frame - tTab) / 5 + i) * 0.14 : 0)
                  const t = ((frame - tTab + i * 5 + 40) % 16) / 16
                  const dot = c.at(t)
                  return (
                    <g key={i} opacity={p > 0 ? 1 : 0}>
                      <path d={c.d} fill="none" stroke={C.red} strokeWidth={14} filter="url(#c11glow)" opacity={0.45} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} />
                      <path d={c.d} fill="none" stroke={C.red} strokeWidth={4.5 * beat} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} />
                      {frame >= tTab - 4 && <circle cx={dot.x} cy={dot.y} r={7} fill="#fff" opacity={Math.sin(t * Math.PI)} />}
                    </g>
                  )
                })}
                {/* El hueco del tablero: está desde el primer cuadro y se traza con «un solo» */}
                <g opacity={1 - Math.min(1, land * 1.5)}>
                  <rect x={BOARD.x} y={BOARD.y - BOARD_H / 2} width={BOARD_W} height={BOARD_H} rx={14} fill="rgba(255,255,255,0.03)" stroke={PAPER.soft} strokeOpacity={0.4} strokeWidth={3} strokeDasharray="10 12" />
                  {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => (
                    <rect key={k} x={BOARD.x + 14 + (k % 5) * 183.5} y={BOARD.y - BOARD_H / 2 + 140 + Math.floor(k / 5) * 60} width={174} height={50} rx={8} fill="none" stroke="#fff" strokeOpacity={0.12 + (Math.floor(frame / 5) % 10 === k ? 0.2 : 0)} strokeWidth={2} />
                  ))}
                  <rect x={BOARD.x + 14} y={BOARD.y - BOARD_H / 2 + 292} width={610} height={128} rx={8} fill="none" stroke="#fff" strokeOpacity={0.12} strokeWidth={2} />
                  <rect x={BOARD.x + 636} y={BOARD.y - BOARD_H / 2 + 292} width={292} height={128} rx={8} fill="none" stroke="#fff" strokeOpacity={0.12} strokeWidth={2} />
                  <rect x={BOARD.x + 14} y={BOARD.y - BOARD_H / 2 + 44} width={220} height={18} rx={9} fill="#fff" fillOpacity={0.14} />
                  <rect x={BOARD.x + 14} y={BOARD.y - BOARD_H / 2 + 84} width={420} height={12} rx={6} fill="#fff" fillOpacity={0.09} />
                  <rect x={BOARD.x} y={BOARD.y - BOARD_H / 2} width={BOARD_W} height={BOARD_H} rx={14} fill="none" stroke="#fff" strokeWidth={4} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - outline} />
                </g>
              </svg>

              {/* Las siete fichas */}
              {CHIPS.map((c, i) => {
                const inn = spring({ frame: frame + 34 - i * 2, fps, config: { damping: 13, mass: 0.7 } })
                const wave = Math.max(0, 1 - Math.abs(frame - (tTodo + i * 2)) / 4)
                const idle = Math.max(0, 1 - Math.abs((frame % 28) - i * 3) / 3) * (frame < tTodo ? 1 : 0)
                const lit = Math.max(wave, idle * 0.5, frame >= tLlega + i * 2 ? 0.7 : 0)
                return (
                  <div key={c.label} style={{ position: 'absolute', left: CHIP.x, top: CHIP.top + i * (CHIP.h + CHIP.gap), width: CHIP.w, height: CHIP.h, boxSizing: 'border-box', borderRadius: 20, display: 'flex', alignItems: 'center', gap: 20, padding: '0 24px', backgroundColor: '#1B1D1F', border: `2px solid rgba(255,255,255,${0.2 + lit * 0.7})`, ...bold(TYPE.micro), color: '#fff', opacity: Math.min(1, inn * 1.4), transform: `translateX(${(1 - inn) * -160 + wave * 14}px)`, boxShadow: '0 14px 34px rgba(0,0,0,0.35)' }}>
                    <Glyph paths={c.icon} size={42} />
                    {c.label}
                    <div style={{ marginLeft: 'auto', width: 14, height: 14, borderRadius: '50%', backgroundColor: frame >= tLlega + i * 2 ? C.red : '#5C605F' }} />
                  </div>
                )
              })}
            </AbsoluteFill>
          )}

          {/* La luz del tablero se abre en iris: de negro a marfil */}
          {iris > 0 && (
            <AbsoluteFill style={{ clipPath: `circle(${iris}px at ${BOARD.x + BOARD_W / 2}px ${BOARD.y}px)` }}>
              <Backdrop tone="ivory" />
            </AbsoluteFill>
          )}

          {/* La vista de Analítica: nace como tablero y crece hasta ser la escena */}
          {frame >= tTab - 1 && (
            <div style={{ position: 'absolute', inset: 0, transformOrigin: `${BOARD.x}px ${BOARD.y}px`, transform: `scale(${0.55 + Math.min(1.06, land) * 0.45})`, opacity: Math.min(1, land * 2) }}>
              <Window
                id="analitica"
                cam={camA}
                until={tNec + 6}
                blur={veil * 5}
                segs={[
                  { from: tTab - 2, start: 0, rate: 0.05 },
                  { from: tLa - 6, start: 0.05 },
                  { from: tLa + 34, start: 1.4, rate: 0.2 },
                  // Cada pestaña entra ya cargada: la captura pasa un cuadro en blanco
                  // al cambiar (en 4,17 · 8,00 · 11,80 · 15,80 s) y aquí se salta.
                  { from: tQ2 - 1, start: 4.2, rate: 1.3 },
                  { from: tQ3 - 1, start: 8.2, rate: 1.2 },
                  { from: tQ4 - 1, start: 11.834 },
                  { from: tQ5 - 1, start: 15.834, rate: 1.5 },
                  { from: tH, start: 1.6, rate: 0.2 },
                  { from: tSiempre, start: 0 },
                ]}
                marks={[
                  { from: tGen - 2, to: tEntro - 4, x: 0.012, y: 0.264, w: 0.195, h: 0.109, color: C.ink },
                  { from: tEntro - 2, to: tQ2 - 6, x: 0.207, y: 0.264, w: 0.195, h: 0.109, color: C.sage },
                  { from: tQ2 + 5, to: tQ3 - 8, x: 0.012, y: 0.264, w: 0.9755, h: 0.114, color: C.sage },
                  { from: tCay + 4, to: tQ4 - 6, x: 0.668, y: 0.639, w: 0.3195, h: 0.0625, color: C.sage },
                  { from: tInv - 2, to: tCual - 3, x: 0.012, y: 0.263, w: 0.32, h: 0.089, color: C.sage },
                  { from: tPausar - 2, to: tQ5 - 8, x: 0.34, y: 0.263, w: 0.32, h: 0.089 },
                  { from: tRies - 2, to: tCart - 3, x: 0.744, y: 0.313, w: 0.2435, h: 0.111 },
                  { from: tCart + 2, to: tH - 5, x: 0.018, y: 0.646, w: 0.472, h: 0.084 },
                ]}
                inside={<Hopper y={0.126} h={0.042} until={tQ1 + 2} hops={[...TABS.map((t, k) => ({ f: tPreg + k * 5, ...t })), { f: tImp + 9, ...TABS[0] }]} />}
              />
            </div>
          )}

          {/* 2 · El titular sobre la vista */}
          {frame >= tLa - 3 && frame < tResp + 4 && (
            <>
              <div style={{ position: 'absolute', left: GRID.marginX, top: GRID.marginY, color: C.ink, clipPath: iris < 1700 ? `circle(${iris}px at ${BOARD.x + BOARD_W / 2 - GRID.marginX}px ${BOARD.y - GRID.marginY}px)` : undefined }}>
                <Say words={seg('la', 0, 5)} cap align="left" out={tResp - 6} style={{ ...bold(TYPE.title), lineHeight: 1.12, flexWrap: 'nowrap' }} />
                <Say words={seg('hecha', 0, 5)} align="left" mark={['dueno']} out={tResp - 5} style={{ ...bold(TYPE.title), lineHeight: 1.12, flexWrap: 'nowrap' }} />
              </div>
              {(() => {
                const p = spring({ frame: frame - tDueno - 3, fps, config: { damping: 9, mass: 0.6 } })
                const out = interpolate(frame, [tResp - 6, tResp], [0, 1], easeIn)
                return (
                  <div style={{ position: 'absolute', right: 104, top: 322, display: 'flex', alignItems: 'center', gap: 18, backgroundColor: C.ink, color: '#fff', borderRadius: 999, padding: '18px 40px 18px 24px', ...bold(TYPE.label), whiteSpace: 'nowrap', boxShadow: '0 20px 50px rgba(0,0,0,0.3)', opacity: Math.min(1, p * 1.6) * (1 - out), transform: `scale(${1.7 - Math.min(1.08, p) * 0.7 - out * 0.3}) rotate(${-3 - (1 - Math.min(1, p)) * 8}deg)` }}>
                    <Glyph paths={['M12 4.5a3.6 3.6 0 1 1 0 7.2a3.6 3.6 0 0 1 0-7.2z', 'M4.8 20c.9-3.6 3.8-5.4 7.2-5.4s6.3 1.8 7.2 5.4']} size={60} width={2} />
                    Vista del dueño
                  </div>
                )
              })()}
            </>
          )}

          {/* 3 · Las preguntas: rótulo oscuro con lo que dice la voz */}
          <Rotulo from={tResp - 2} to={tQ1 - 5} enter="up" pos={{ left: 110, bottom: 70 }}>
            <Say words={seg('responde', 0, 3)} cap align="left" style={{ ...bold(96, '-0.04em'), lineHeight: 1.14, flexWrap: 'nowrap' }} />
            <Row at={at('que')} h={110}>
              <Say words={seg('que', 0, 2)} align="left" style={{ ...bold(96, '-0.04em'), lineHeight: 1.14, flexWrap: 'nowrap' }} />
            </Row>
          </Rotulo>
          {(
            [
              { step: 0, from: tQ1, to: tQ2 - 5, enter: 'left', pos: { left: 110, bottom: 70 }, rows: [{ w: seg('cuanto', 0, 3), l: ['¿Cuánto', 'estás', 'generando'] }, { w: seg('y', 1, 3), l: ['y', 'cuánto', 'entró?'] }] },
              { step: 1, from: tQ2 - 2, to: tQ3 - 5, enter: 'pop', pos: { left: 110, top: 70 }, rows: [{ w: seg('de', 1, 3), l: ['¿De', 'dónde', 'viene'] }, { w: seg('tu', 1, 2), l: ['tu', 'dinero?'] }] },
              { step: 2, from: tQ3 - 2, to: tQ4 - 5, enter: 'down', pos: { left: 110, top: 70 }, rows: [{ w: seg('estas', 1, 2), l: ['¿Estás', 'creciendo'] }, { w: seg('o', 0, 2), l: ['o', 'cayendo?'] }] },
              { step: 3, from: tQ4 - 2, to: tQ5 - 5, enter: 'flip', pos: { left: 110, bottom: 70 }, rows: [{ w: seg('en', 0, 5), l: ['¿En', 'qué', 'canal', 'invertir', 'más'] }, { w: seg('y', 2, 3), l: ['y', 'cuál', 'pausar?'] }] },
              { step: 4, from: tQ5 - 2, to: tH - 4, enter: 'right', pos: { right: 110, top: 70 }, rows: [{ w: seg('que', 2, 3), l: ['¿Qué', 'riesgos', 'tiene'] }, { w: seg('tu', 2, 2), l: ['tu', 'cartera?'] }] },
            ] as { step: number; from: number; to: number; enter: Enter; pos: CSSProperties; rows: { w: typeof words; l: string[] }[] }[]
          ).map(q => (
            <Rotulo key={q.step} from={q.from} to={q.to} enter={q.enter} pos={q.pos} step={q.step}>
              {q.rows.map((r, k) => (
                <Row key={k} at={k === 0 ? -99 : Math.round((r.w[0]?.start ?? 0) * fps)} h={92}>
                  <Say words={r.w} labels={r.l} align="left" style={{ ...bold(80), lineHeight: 1.14, flexWrap: 'nowrap' }} />
                </Row>
              ))}
            </Rotulo>
          ))}

          {/* De dónde viene: una banderita por cada tramo de la barra */}
          {frame >= tQ2 + 4 && frame < tQ3 - 1 &&
            SOURCES.map((s, i) => {
              const t0 = tQ2 + 6 + i * 6
              const p = spring({ frame: frame - t0, fps, config: { damping: 10, mass: 0.5 } })
              // Ya no queda ninguna cuando la vista cambia de pestaña.
              const out = interpolate(frame, [tQ3 - 9 + i, tQ3 - 4 + i], [0, 1], easeIn)
              const x = toX(camA, s.fx)
              const y0 = toY(camA, 0.361)
              const top = s.level === 0 ? 520 : 716
              return (
                <div key={s.label} style={{ opacity: Math.min(1, p * 2) * (1 - out) }}>
                  <div style={{ position: 'absolute', left: x - 3, top: y0, width: 6, height: (top - y0) * Math.min(1, p), backgroundColor: C.ink, borderRadius: 3 }} />
                  <div style={{ position: 'absolute', left: x - 12, top: y0 - 12, width: 24, height: 24, borderRadius: '50%', backgroundColor: C.ink, border: '4px solid #fff', boxSizing: 'border-box' }} />
                  <div style={{ position: 'absolute', left: x + s.dx, top, transform: `translateX(-50%) scale(${0.4 + Math.min(1.08, p) * 0.6}) translateY(${out * 60}px)`, transformOrigin: 'top center', backgroundColor: '#fff', borderRadius: 28, padding: '16px 30px 16px 28px', boxShadow: TAG_SHADOW, color: C.ink }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, ...bold(TYPE.micro), color: INK.mid, whiteSpace: 'nowrap' }}>
                      <span style={{ width: 22, height: 22, borderRadius: 7, backgroundColor: s.sw, opacity: s.op, flex: 'none' }} />
                      {s.label}
                    </div>
                    <div style={{ ...bold(92), lineHeight: 1.06, whiteSpace: 'nowrap' }}>{s.pct} %</div>
                  </div>
                </div>
              )
            })}

          {/* Creciendo o cayendo: lo vendido subió */}
          <Tag from={tCrec + 6} to={tQ4 - 5} enter="mask" pos={{ left: GRID.marginX, top: 790 }} label="Vendido" color={C.sage} size={112}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 16 }}>
              <Glyph paths={['M5 19L19 5', 'M9 5h10v10']} size={84} color={C.sage} width={2.8} p={interpolate(frame, [tCrec + 8, tCrec + 18], [0, 1], easeOut)} />
              +75 %
            </span>
          </Tag>

          {/* Invertir más y cuál pausar */}
          {/* A la derecha del rótulo, con aire: no se tocan ni cuando el rótulo abre su segundo renglón.
              El sello crece poco y desde su base: ni pasa sobre el texto del rótulo ni se corta en el borde. */}
          <Tag from={tMas - 2} to={tPausar - 3} enter="right" pos={{ left: 1370, top: 596 }} label="ROAS" color={C.sage}>8.2×</Tag>
          <Tag from={tPausar + 2} to={tQ5 - 5} enter="stamp" rot={-3} origin="center bottom" slam={0.45} pos={{ left: 1370, top: 596 }} label="Sin ventas" color={C.red}>$680</Tag>

          {/* Los riesgos de la cartera */}
          <Tag from={tRies + 3} to={tH - 4} enter="drop" pos={{ left: GRID.marginX, top: 790 }} label="En mora" color={C.red}>$4,100</Tag>

          {/* 4 · Las tres fichas que se levantan de la vista */}
          {veil > 0 && <AbsoluteFill style={{ backgroundColor: C.ink, opacity: veil }} />}
          {night > 0 && <AbsoluteFill style={{ backgroundColor: C.black, opacity: night }} />}
        </Impact>
      </Scene>

      {/* ── 5 · Un dato puntual, y el reporte que ya no pides ── */}
      <Scene from={tNec - 3} to={tSe + 5} cut>
        <Impact soft={[tStrike]}>
          <AbsoluteFill style={{ backgroundColor: C.black, color: '#fff' }}>
            <AbsoluteFill style={{ backgroundImage: DOTS_DARK, backgroundSize: '56px 56px', backgroundPosition: `${frame * 0.35}px ${frame * 0.22}px` }} />

            <div style={{ position: 'absolute', left: GRID.marginX, top: 230 }}>
              <Say words={seg('necesitas', 0, 1)} align="left" out={tNo - 7} style={{ ...bold(TYPE.display, '-0.05em'), lineHeight: 1.1, flexWrap: 'nowrap' }} />
              <Say words={seg('un', 1, 3)} align="left" mark={['puntual']} out={tNo - 6} style={{ ...bold(TYPE.display, '-0.05em'), lineHeight: 1.1, flexWrap: 'nowrap' }} />
            </div>
            <div style={{ position: 'absolute', left: GRID.marginX, top: 280 }}>
              <Say words={seg('no', 0, 2)} align="left" style={{ ...bold(TYPE.display, '-0.05em'), lineHeight: 1.1, flexWrap: 'nowrap' }} />
              <span style={{ position: 'relative', display: 'inline-block' }}>
                <Say words={seg('un', 2, 2)} align="left" clean style={{ ...bold(TYPE.display, '-0.05em'), lineHeight: 1.1, flexWrap: 'nowrap' }} />
                <span style={{ position: 'absolute', left: -10, right: -10, top: '52%', height: 16, borderRadius: 4, backgroundColor: C.red, transformOrigin: 'left', transform: `scaleX(${strike})` }} />
              </span>
            </div>

            {/* Muchos datos, y uno que se elige */}
            <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, opacity: 1 - chartOut, transform: `translateY(${chartOut * 80}px)` }}>
              <path d={PTS.map((_, i) => `${i === 0 ? 'M' : 'L'}${ptX(i)},${ptY(i)}`).join(' ')} fill="none" stroke="#fff" strokeOpacity={0.32} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - lineDraw} />
              {PTS.map((_, i) => {
                const on = lineDraw * (PTS.length - 1) >= i - 0.2
                const mine = i === PICK
                return <circle key={i} cx={ptX(i)} cy={ptY(i)} r={mine ? 13 + Math.min(1.15, pick) * 15 : 13} fill={mine && frame >= tDato - 1 ? '#fff' : '#5C605F'} opacity={on ? 1 : 0} />
              })}
              {frame >= tDato - 1 && (
                <>
                  <circle cx={ptX(PICK)} cy={ptY(PICK)} r={44 + ((frame - tDato) % 24) * 2.2} fill="none" stroke="#fff" strokeWidth={3} opacity={Math.max(0, 0.7 - ((frame - tDato) % 24) / 24)} />
                  <circle cx={ptX(PICK)} cy={ptY(PICK)} r={44} fill="none" stroke="#fff" strokeWidth={4} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - Math.min(1, pick)} />
                  <path d={`M${ptX(PICK)},${ptY(PICK) + 50} V${ptY(PICK) + 50 + cross * 260}`} stroke="#fff" strokeWidth={4} strokeDasharray="4 14" strokeLinecap="round" opacity={cross * 0.7} />
                  <path d={`M${ptX(PICK) - 50},${ptY(PICK)} H${ptX(PICK) - 50 - cross * 1300}`} stroke="#fff" strokeWidth={4} strokeDasharray="4 14" strokeLinecap="round" opacity={cross * 0.7} />
                </>
              )}
            </svg>
            {/* El dato elegido: una etiqueta sobre su punto */}
            {frame >= tDato - 1 && (
              <div style={{ position: 'absolute', left: ptX(PICK) - 60, top: ptY(PICK) - 206, width: 250, height: 132, boxSizing: 'border-box', borderRadius: 26, backgroundColor: '#fff', padding: '26px 30px', transformOrigin: '20% 130%', opacity: Math.min(1, pick * 1.6) * (1 - chartOut), transform: `translateY(${chartOut * 80}px) scale(${0.3 + Math.min(1.08, pick) * 0.7})`, boxShadow: '0 20px 50px rgba(0,0,0,0.5)' }}>
                <div style={{ width: 110, height: 16, borderRadius: 8, backgroundColor: C.line }} />
                <div style={{ width: interpolate(frame, [tDato + 2, tDato + 12], [0, 190], easeOut), height: 38, borderRadius: 12, backgroundColor: C.ink, marginTop: 16 }} />
              </div>
            )}

            {/* El reporte que habría que pedir y esperar */}
            {frame >= tNo - 3 && (
              <div style={{ position: 'absolute', left: 1270, top: 190, width: 460, height: 580, boxSizing: 'border-box', borderRadius: 30, backgroundColor: '#fff', padding: '50px 46px', boxShadow: '0 30px 80px rgba(0,0,0,0.5)', opacity: Math.min(1, Math.max(0, sheetIn) * 2) * (1 - sheetFall * 0.6), transform: `translateX(${(1 - sheetIn) * 700}px) translateY(${sheetFall * 900}px) rotate(${5 + sheetFall * 22 + Math.max(0, 1 - Math.abs(frame - tStrike - 2) / 3) * -4}deg)` }}>
                <div style={{ width: 220, height: 32, borderRadius: 16, backgroundColor: C.ink }} />
                {[320, 368, 270].map((w, k) => (
                  <div key={k} style={{ width: w, height: 20, borderRadius: 10, backgroundColor: C.line, marginTop: k === 0 ? 38 : 20 }} />
                ))}
                <div style={{ display: 'flex', alignItems: 'flex-end', gap: 24, height: 200, marginTop: 44 }}>
                  {[0.5, 0.8, 0.62, 1].map((h, k) => (
                    <div key={k} style={{ width: 72, height: 200 * h, borderRadius: 12, backgroundColor: k === 3 ? '#8A8D8C' : C.line }} />
                  ))}
                </div>
                {/* Esperando… */}
                <div style={{ position: 'absolute', top: -34, right: -34, width: 104, height: 104, borderRadius: '50%', backgroundColor: '#26292C', border: '4px solid #5C605F', boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 9 }}>
                  {[0, 1, 2].map(k => (
                    <span key={k} style={{ width: 14, height: 14, borderRadius: '50%', backgroundColor: '#fff', opacity: 0.35 + Math.max(0, 1 - Math.abs(((frame / 4) % 3) - k - 0.5) * 1.4) * 0.65 }} />
                  ))}
                </div>
                <div style={{ position: 'absolute', left: 130, top: 190, width: 200, height: 200, borderRadius: '50%', backgroundColor: C.red, color: '#fff', ...bold(120), display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 16px 40px rgba(236,60,50,0.5)', opacity: Math.min(1, stamp * 1.6), transform: `scale(${1.9 - Math.min(1.06, stamp) * 0.9}) rotate(${(1 - Math.min(1, stamp)) * 30 - 5}deg)` }}>✕</div>
              </div>
            )}
          </AbsoluteFill>
        </Impact>
      </Scene>

      {/* ── 4 → 5 · Las tres fichas y «Siempre al día» van fuera de las escenas, con el
          mismo empuje que traía la primera: caen sobre el negro sin saltar en el corte ── */}
      {frame >= tH && frame <= tNec + 9 && (
        <AbsoluteFill style={{ transform: `scale(${1 + (0.05 * Math.min(frame, tNec - 3)) / 600})` }}>
          {kpiCards()}
          {frame >= tSiempre - 3 && (
            <div style={{ position: 'absolute', left: 0, right: 0, top: 730, display: 'flex', justifyContent: 'center', color: '#fff' }}>
              <Say words={seg('siempre', 0, 3)} cap out={tNec - 6} style={{ ...bold(TYPE.display, '-0.05em'), lineHeight: 1.1, flexWrap: 'nowrap' }} />
            </div>
          )}
        </AbsoluteFill>
      )}

      {/* ── 6 · La caja donde se escribe entra (con su texto), se abre y es Jarvis ── */}
      {frame >= tSe - 14 && (
        <AbsoluteFill style={{ transform: `translateX(${boxIn - BOX.left}px)`, clipPath: `inset(${BOX.top * (1 - open)}px 0px ${(1080 - BOX.bottom) * (1 - open)}px ${BOX.left * (1 - open)}px round ${44 * (1 - open)}px)` }}>
          <Impact soft={[tAns]} sound={false}>
            <Backdrop tone="ivory" />
            <Window
              id="jarvis"
              cam={camJ}
              until={dur + 60}
              segs={[
                { from: tSe - 14, start: 0.05, rate: 0.2 },
                { from: tSend - 20, start: 0.2, rate: 2 },
                // Piensa poco: la respuesta cae cuando la cámara llega, mientras la voz dice «Jarvis».
                { from: tSend, start: 1.53, rate: 3.2 },
                { from: tAns + 3, start: 2.9, rate: 0.2 },
              ]}
              marks={[{ from: tAns + 2, to: dur + 60, x: 0.405, y: 0.2595, w: 0.275, h: 0.034 }]}
            />
            {/* Entra cuando la caja ya abrió: no lo corta el borde de la caja */}
            <Rotulo from={tSe} to={dur + 60} enter="pop" pos={{ left: 110, top: 70 }}>
              <Say words={seg('se', 0, 3)} cap align="left" style={{ ...bold(96, '-0.04em'), lineHeight: 1.14, flexWrap: 'nowrap' }} />
              <Row at={at('a', 1)} h={110}>
                <Say words={seg('a', 1, 2)} align="left" style={{ ...bold(96, '-0.04em'), lineHeight: 1.14, flexWrap: 'nowrap' }} />
              </Row>
            </Rotulo>
            <Tag from={tAns + 1} to={dur + 60} enter="pop" pos={{ left: 1300, top: 480 }} label="Por cobrar" size={TYPE.title}>
              <Count from={tAns + 1} to={32200} prefix="$" frames={10} />
            </Tag>
          </Impact>
        </AbsoluteFill>
      )}

      {/* ── Sonido ── */}
      {[0, 1, 2].map(k => <Sfx key={`w${k}`} at={tTodo + k * 4} name="click" volume={0.2} pitch={1 + k * 0.06} />)}
      <Sfx at={tLlega} name="whoosh" volume={0.12} />
      <Sfx at={tTab - 12} name="riser" volume={0.16} />
      <Sfx at={tLa - 4} name="whoosh" volume={0.15} />
      <Sfx at={tDueno + 3} name="pop" volume={0.22} />
      <Sfx at={tResp - 4} name="whoosh" volume={0.1} />
      {TABS.map((_, k) => <Sfx key={`h${k}`} at={tPreg + k * 5} name="click" volume={0.22} pitch={1 + k * 0.06} />)}
      <Sfx at={tGen} name="click" volume={0.26} />
      <Sfx at={tEntro} name="ding" volume={0.2} />
      <Sfx at={tQ2 - 4} name="whoosh" volume={0.1} />
      {SOURCES.map((_, k) => <Sfx key={`s${k}`} at={tQ2 + 7 + k * 6} name="pop" volume={0.2} pitch={1 + k * 0.06} />)}
      <Sfx at={tQ3 - 3} name="whoosh" volume={0.1} />
      <Sfx at={tCrec + 7} name="pop" volume={0.22} pitch={1.12} />
      <Sfx at={tQ4 - 4} name="whoosh" volume={0.1} />
      <Sfx at={tMas - 1} name="pop" volume={0.22} pitch={1.18} />
      <Sfx at={tPausar + 2} name="click" volume={0.4} />
      <Sfx at={tQ5 - 3} name="whoosh" volume={0.1} />
      <Sfx at={tRies - 1} name="click" volume={0.3} />
      <Sfx at={tRies + 5} name="pop" volume={0.22} />
      <Sfx at={tH - 2} name="whoosh" volume={0.12} />
      {KPIS.map((k, i) => <Sfx key={k.word} at={at(k.word)} name="pop" volume={0.24} pitch={1 + i * 0.06} />)}
      <Sfx at={tDia + 4} name="ding" volume={0.22} />
      <Sfx at={tNec - 7} name="whoosh" volume={0.14} />
      <Sfx at={tDato} name="pop" volume={0.22} />
      <Sfx at={tNo} name="pop" volume={0.2} pitch={0.9} />
      <Sfx at={tStrike} name="click" volume={0.4} />
      <Sfx at={tSe - 14} name="whoosh" volume={0.16} />
      {Array.from({ length: 6 }, (_, k) => <Sfx key={`t${k}`} at={tSend - 19 + k * 3} name="click" volume={0.08} />)}
      <Sfx at={tSend} name="pop" volume={0.22} />
      <Sfx at={tSend - 4} name="whoosh" volume={0.1} />
      <Sfx at={tAns} name="ding" volume={0.24} />
    </AbsoluteFill>
  )
}
