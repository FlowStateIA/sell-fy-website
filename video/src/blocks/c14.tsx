import type { CSSProperties, ReactNode } from 'react'
import { AbsoluteFill, Easing, Img, interpolate, interpolateColors, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion'

import { AdArt } from '../adart'
import { Beam, Impact, Pointer, Reveal, Say, Sfx, Stage, Thread, Title, clamp, ease as kease, indexOf, useAt, usePress, type BlockProps, type Word } from '../kit'
import { GoogleMeetLogo, LineIcon, MetaLogo, StripeLogo, WhatsAppLogo } from '../logos'
import { C, FONT, GRID, INK, NODES, PAPER, TYPE } from '../theme'

/**
 * C14 · Para quién es, y la llamada. Es el cierre del video: todo lleva al
 * botón. Seis escenas, con transiciones nacidas de lo que hay en pantalla:
 *  1. Marfil. La línea de nodos, del anuncio al cobro: el hilo la recorre, cada
 *     nodo queda marcado y todos se juntan en una sola ficha, la de SellNode.
 *  2. La ficha crece hasta volverse la escena (negro): «Pero SellNode no es
 *     para todos». Una sala llena de gente se apaga y quedan tres encendidos.
 *  3. La cámara entra en uno de ellos (marfil): «Es para quien…». Tres
 *     condiciones, cada una con su dibujo, y tres marcas que se van llenando:
 *     las fichas de llamada y checkout, la pauta que sale de Meta a los
 *     anuncios, y los anuncios que se vuelven barras, se ordenan y crecen.
 *  4. «Si ese eres tú»: las tres marcas van al centro y entra el botón. El
 *     cursor lo aprieta, el botón sube a su esquina y debajo pasa la llamada:
 *     tu flujo, revisado paso a paso, y el hilo de SellNode que se dobla para
 *     calzar con él (en el bloque 1 eras tú quien se adaptaba).
 *  5. Se destapa el negro: la parte tecnológica salta de tu lado al nuestro,
 *     y de ti sale la curva que crece.
 *  6. La pantalla final, el último cuadro del video. El símbolo de la ficha
 *     «Nosotros» vuela al centro y de él se abre el logotipo, con un golpe de
 *     luz, cuando la voz dice «SellNode.». Con «Del anuncio al cobro, todo
 *     atribuido.» el logotipo sube y el eslogan entra debajo, línea por línea.
 *     Queda el botón; el cursor lo pulsa y se va. El cuadro se sostiene con
 *     deriva lenta hasta el final: no hay fundido ni negro después.
 * Rojo: el hilo de la marca, el «no», la intuición tachada y el botón. Verde
 * salvia: lo que queda resuelto.
 */

const ease = { ...clamp, easing: Easing.inOut(Easing.cubic) }
const easeOut = { ...clamp, easing: Easing.out(Easing.cubic) }
const easeIn = { ...clamp, easing: Easing.in(Easing.cubic) }
const back = { ...clamp, easing: Easing.out(Easing.back(1.5)) }
const bold = (size: number, tracking = size >= 104 ? '-0.045em' : '-0.03em'): CSSProperties => ({ fontSize: size, fontWeight: 700, letterSpacing: tracking })
const DOTS_DARK = 'radial-gradient(rgba(255,255,255,0.07) 2px, transparent 2.5px)'
const DOTS_LIGHT = 'radial-gradient(rgba(21,23,24,0.07) 2px, transparent 2.5px)'
const CARD_SHADOW = '0 2px 6px rgba(21,23,24,0.06), 0 36px 80px rgba(21,23,24,0.14)'
const GREY = '#C9C6BE'
/** La salvia para TEXTO sobre negro: mismo tono y saturación que C.sage, más luz (6,7 a 1 contra el fondo; C.sage da 3,96). La luz, los hilos y la curva siguen con C.sage. */
const SAGE_LIT = '#71A382'
/** Notas de la escala para la única serie de toques del bloque (los siete nodos). */
const SCALE = [1, 1.122, 1.26, 1.335, 1.498, 1.682, 1.888]
const bump = (frame: number, at: number, w = 4) => Math.max(0, 1 - Math.abs(frame - at) / w)
const lerp = (a: number, b: number, t: number) => a + (b - a) * t

/* ─────────────── Medidas ─────────────── */

/** Escena 1: la línea de nodos y la ficha en la que se juntan. */
const NX = (i: number) => 215 + i * 245
const LINE_Y = 752
const DISC = 96
/** La señal que recorre la línea antes de la voz: sale cuando la costura suelta el bloque y llega a «Comisión» antes del hilo rojo. */
const PULSE = { from: 12, to: 28 }
const HUB = { cx: 960, cy: LINE_Y, w: 700, h: 280, logo: 540 }

/** Escena 2: el logo como palabra del titular y la sala. */
const LOGO2 = { left: 548, top: 104, w: 690 }
const LOGO_RATIO = 809.3 / 134.04
const PPL = { cols: 10, rows: 2, size: 124, x0: 120, stepX: 173, y0: 560, stepY: 190 }
const CHOSEN = [3, 8, 15]
const HERO = { x: PPL.x0 + 3 * PPL.stepX + PPL.size / 2, y: PPL.y0 + PPL.size / 2 }

/** Escena 3: los anuncios que se vuelven barras. */
const TILE = { x: 1240, ys: [460, 620, 780], w: 560, h: 120 }
const BAR = { x0: 1260, w: 80, gap: 30, base: 900, H: 430 }
const HEI = [0.5, 0.92, 0.36, 0.74, 0.22]
/** Puesto de cada barra una vez ordenadas de menor a mayor. */
const RANK = [2, 4, 1, 3, 0]
const META = { x: GRID.marginX, y: 595, size: 240 }

/** El botón. */
const BTN = { w: 1560, h: 200, docked: 0.8 }

/** Escena 4: tu flujo (la parte de arriba de cada paso) y el hilo recto de SellNode. */
const FLOW: [number, number][] = [[250, 676], [530, 818], [810, 690], [1090, 828], [1370, 680], [1650, 816]]
const STEP = { w: 250, h: 160 }
const THREAD_Y = 580

/** Escena 5: tú, nosotros y la parte tecnológica. */
const YOU = { x: GRID.marginX, y: 600, size: 240 }
const US = { x: 1560, y: 610, size: 240 }
/** Con «Tú» el grupo «Nosotros» se encoge hacia su esquina: cuánto y desde dónde. */
const US_ORIGIN = [1800, 820]
const US_SHRINK = 0.28
const PILE: [number, number, number][] = [[490, 600, -8], [690, 700, 6], [505, 840, 5], [880, 585, -4], [900, 830, -7], [1085, 705, 8]]
const GRID_TECH: [number, number][] = [[1010, 648], [1172, 648], [1334, 648], [1010, 812], [1172, 812], [1334, 812]]
const TECH = 170
const GROW = { p0: [372, 810], p1: [700, 810], p2: [900, 760], p3: [1110, 545] }

/**
 * La pantalla final. El logotipo cae grande al centro (`logoA`) y sube a su
 * sitio (`logoB`) cuando entra el eslogan. `SYM` es el símbolo dentro del
 * logotipo, en unidades de su viewBox (809,3 de ancho): el mismo dibujo y la
 * misma escala que brand/sellnode-simbolo.svg, así el que vuela calza con él.
 */
const END = { logoA: { w: 900, cy: 520 }, logoB: { w: 560, cy: 196 }, titleTop: 322, size: 128, horizon: 668, btnY: 812, btnK: 0.8 }
const LOGO_VB = 809.3
const SYM = { x: 289.81, y: 22.59, w: 110.31, h: 85.09 }
const THREAD_MASK = 'linear-gradient(90deg, transparent 4%, #000 26%, #000 74%, transparent 96%)'

/* ─────────────── Piezas ─────────────── */

/** Empuje lento de cámara, continuo durante todo un tramo (no salta en los cortes de adentro). */
function Push({ from, to, k = 0.045, children }: { from: number; to: number; k?: number; children: ReactNode }) {
  const frame = useCurrentFrame()
  const s = 1 + k * Math.min(1, Math.max(0, (frame - from) / Math.max(1, to - from)))
  return <AbsoluteFill style={{ transform: `scale(${s})` }}>{children}</AbsoluteFill>
}

/** Una persona sin nombre: un disco con su silueta. */
function Person({ size, bg, fg, glyph = 1 }: { size: number; bg: string; fg: string; glyph?: number }) {
  return (
    <span style={{ width: size, height: size, borderRadius: '50%', display: 'inline-flex', flex: 'none', overflow: 'hidden', backgroundColor: bg }}>
      <svg width="100%" height="100%" viewBox="0 0 24 24" style={{ opacity: glyph }}>
        <circle cx="12" cy="9.4" r="4.1" fill={fg} />
        <path d="M3.6 21.5c1.3-4.3 4.6-6.3 8.4-6.3s7.1 2 8.4 6.3a12 12 0 0 1-16.8 0z" fill={fg} />
      </svg>
    </span>
  )
}

/** Aro vacío que se llena de verde y dibuja su marca en el cuadro `from`. */
function TickRing({ from, size, pulseAt, empty = GREY }: { from: number; size: number; pulseAt?: number; empty?: string }) {
  const frame = useCurrentFrame()
  const fill = interpolate(frame, [from, from + 4], [0, 1], easeOut)
  const draw = interpolate(frame, [from + 1, from + 8], [0, 1], easeOut)
  const pop = bump(frame, from + 3, 4) * 0.22 + (pulseAt === undefined ? 0 : bump(frame, pulseAt, 4) * 0.18)
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" style={{ flex: 'none', transform: `scale(${1 + pop})` }}>
      <circle cx="20" cy="20" r="17" fill={C.sage} fillOpacity={fill} stroke={fill > 0 ? C.sage : empty} strokeWidth="3.4" />
      <path d="M11.5 20.5 L17.5 26.5 L29 14.5" fill="none" stroke="#fff" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - draw} />
    </svg>
  )
}

/** Renglón cuyas palabras suben por una ranura, cada una cuando se dice. */
function Rise({ words, colors = {}, cap, style }: { words: Word[]; colors?: Record<string, string>; cap?: boolean; style?: CSSProperties }) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  return (
    <div style={{ display: 'flex', flexWrap: 'nowrap', gap: '0 0.27em', ...style }}>
      {words.map((w, i) => {
        const t0 = Math.round(w.start * fps) - 2
        const p = interpolate(frame, [t0, t0 + 8], [0, 1], { ...clamp, easing: Easing.out(Easing.exp) })
        const key = w.text.toLowerCase().replace(/[.,:]+$/, '')
        const text = cap && i === 0 ? w.text.charAt(0).toUpperCase() + w.text.slice(1) : w.text
        return (
          <span key={i} style={{ display: 'inline-block', overflow: 'hidden', padding: '0 0.05em 0.14em', margin: '0 -0.05em -0.14em' }}>
            <span style={{ display: 'inline-block', transform: `translateY(${(1 - p) * 114}%)`, color: colors[key] }}>{text}</span>
          </span>
        )
      })}
    </div>
  )
}

/** Tarjeta de cobro que se dibuja sola (`p` de 0 a 1): el checkout directo. */
function CardIcon({ size, p, color }: { size: number; p: number; color: string }) {
  const paths = ['M5 5.500h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2z', 'M3 10h18', 'M6.500 14.500h4.500']
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" style={{ flex: 'none' }}>
      {paths.map((d, i) => (
        <path key={i} d={d} fill="none" stroke={color} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} />
      ))}
    </svg>
  )
}

/** Ficha de tinta con su icono: una forma de vender. */
function Pill({ icon, shine, children }: { icon: ReactNode; shine: number; children: ReactNode }) {
  return (
    <div style={{ position: 'relative', overflow: 'hidden', display: 'inline-flex', alignItems: 'center', gap: 30, backgroundColor: C.ink, color: '#fff', borderRadius: 999, padding: '26px 64px 26px 46px', boxShadow: CARD_SHADOW }}>
      {icon}
      {children}
      <div style={{ position: 'absolute', top: 0, bottom: 0, left: `${shine}%`, width: '16%', background: 'linear-gradient(100deg, transparent, rgba(255,255,255,0.22), transparent)', transform: 'skewX(-18deg)' }} />
    </div>
  )
}

/** Un anuncio, en gris sobre blanco: su creativo y el logo de Meta. */
function AdInner({ v }: { v: number }) {
  return (
    <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', gap: 26, padding: '0 30px 0 20px' }}>
      <div style={{ width: 150, height: 90, borderRadius: 18, overflow: 'hidden', flex: 'none' }}>
        <AdArt v={v} tone="light" text={false} />
      </div>
      <MetaLogo size={64} />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ height: 20, borderRadius: 10, backgroundColor: GREY }} />
        <div style={{ height: 20, borderRadius: 10, backgroundColor: C.line, width: '62%' }} />
      </div>
    </div>
  )
}

function GearGlyph({ size, spin }: { size: number; spin: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24">
      <g transform={`rotate(${spin} 12 12)`}>
        <circle cx="12" cy="12" r="8.6" fill="none" stroke={C.ink} strokeWidth="3.4" strokeDasharray="3.377 3.377" />
        <circle cx="12" cy="12" r="5.7" fill="none" stroke={C.ink} strokeWidth="2.6" />
      </g>
    </svg>
  )
}

function CodeGlyph({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24">
      {['M8.500 7 L3.500 12 L8.500 17', 'M15.500 7 L20.500 12 L15.500 17', 'M13.400 5 L10.600 19'].map(d => (
        <path key={d} d={d} fill="none" stroke={C.ink} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      ))}
    </svg>
  )
}

/** El botón: rojo, con su flecha. Es lo único rojo que no es dolor: es lo que hay que apretar. */
function Cta({ children, shine = -40, nudge = 0, stage }: { children: ReactNode; shine?: number; nudge?: number; stage?: boolean }) {
  // Sin resplandor rojo (nada de neón): sobre marfil, sombra de tinta con un filo rojo corto; sobre el escenario negro (`stage`), filo de luz arriba y sombra negra.
  const shadow = stage ? 'inset 0 2px 0 rgba(255,255,255,0.24), 0 26px 46px rgba(0,0,0,0.55)' : '0 2px 6px rgba(236,60,50,0.22), 0 30px 64px rgba(21,23,24,0.16)'
  return (
    <div style={{ position: 'relative', overflow: 'hidden', width: BTN.w, height: BTN.h, borderRadius: BTN.h / 2, boxSizing: 'border-box', backgroundColor: C.red, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 46px 0 68px', boxShadow: shadow, ...bold(70), whiteSpace: 'nowrap' }}>
      {children}
      <span style={{ width: 112, height: 112, borderRadius: '50%', backgroundColor: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>
        <svg width="60" height="60" viewBox="0 0 24 24" style={{ transform: `translateX(${nudge}px)` }}>
          <path d="M4 12h15M13 5.500l6.500 6.500-6.500 6.500" fill="none" stroke={C.red} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <div style={{ position: 'absolute', top: 0, bottom: 0, left: `${shine}%`, width: '14%', background: 'linear-gradient(100deg, transparent, rgba(255,255,255,0.32), transparent)', transform: 'skewX(-18deg)' }} />
    </div>
  )
}

/** Cursor grande: viaja en arco hasta (x1, y1), aprieta en `click` y se queda (o se va en `out`). */
function BigCursor({ from, to, click, out, x0, y0, x1, y1, ring = C.ink }: { from: number; to: number; click: number; out?: number; x0: number; y0: number; x1: number; y1: number; ring?: string }) {
  const frame = useCurrentFrame()
  if (frame < from - 3) return null
  const p = interpolate(frame, [from, to], [0, 1], ease)
  const gone = out === undefined ? 0 : interpolate(frame, [out, out + 7], [0, 1], easeIn)
  if (gone >= 1) return null
  const x = lerp(x0, x1, p) + gone * 90
  const y = lerp(y0, y1, p) - Math.sin(Math.PI * p) * 60 + gone * 130
  const press = bump(frame, click + 1, 3)
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: interpolate(frame, [from - 3, from + 2], [0, 1], easeOut) * (1 - gone) }}>
      {[0, 6].map(d => {
        const r = interpolate(frame, [click + d, click + d + 16], [0, 1], easeOut)
        return r > 0 && r < 1 ? <div key={d} style={{ position: 'absolute', left: -70, top: -70, width: 140, height: 140, borderRadius: '50%', border: `6px solid ${ring}`, boxSizing: 'border-box', opacity: 1 - r, transform: `scale(${0.3 + r * 1.9})` }} /> : null
      })}
      <svg width="84" height="104" viewBox="0 0 26 32" style={{ position: 'absolute', left: -8, top: -6, transformOrigin: '8px 6px', transform: `scale(${1 - press * 0.16})`, filter: 'drop-shadow(0 8px 12px rgba(0,0,0,0.35))' }}>
        <path d="M2 2 L2 25 L8.5 19.5 L12.5 29 L16.5 27.3 L12.6 18 L21 18 Z" fill={C.ink} stroke="#fff" strokeWidth="2" strokeLinejoin="round" />
      </svg>
    </div>
  )
}

const bez = (t: number, k: 0 | 1) => {
  const u = 1 - t
  return u * u * u * GROW.p0[k] + 3 * u * u * t * GROW.p1[k] + 3 * u * t * t * GROW.p2[k] + t * t * t * GROW.p3[k]
}

export function C14({ words, dur }: BlockProps) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const at = useAt(words)
  const endOf = (word: string, nth = 0) => {
    const i = indexOf(words, word, nth)
    return i < 0 ? 0 : Math.round(words[i].end * fps)
  }
  const slice = (from: string, nthFrom: number, to: string): Word[] => {
    const a = indexOf(words, from, nthFrom)
    const b = indexOf(words, to, 0, Math.max(a, 0))
    return a < 0 || b < 0 ? [] : words.slice(a, b + 1)
  }
  const sp = (from: number, damping = 12, mass = 0.6) => spring({ frame: frame - from, fps, config: { damping, mass } })

  /* ── Tiempos, todos tomados de la voz ── */
  // 1 · la línea
  const tAd = at('anuncio')
  const tCobro = at('cobro')
  const tTodo = at('todo')
  const tAttr = at('atribuido')
  const tGather = at('en')
  const tLugar = at('lugar')
  // 2 · no es para todos
  const tGrow = at('pero') - 5
  const tSn = at('sellnode')
  const tTodos = at('todos')
  const tCut = at('es', 1) - 1
  const tZoom = tCut - 10
  // 3 · para quién
  const tPor1 = at('por') - 5
  const tCall = at('llamada')
  const tO = at('o')
  const tPor2 = at('por', 1) - 2
  const tDirecto = at('directo')
  const tick1 = tDirecto + 5
  const tPan = at('invierte') - 7
  const tPauta = at('pauta')
  const tick2 = tPauta + 8
  const tC = at('y') - 3
  const tCrecer = at('crecer')
  const tDatos = at('datos')
  const tOrden = at('orden')
  const tSage = tOrden + 12
  const tStrike = at('intuicion') + 12
  const tick3 = tStrike + 6
  // 4 · el botón y la llamada
  const tYou = at('si') - 3
  const tTu = at('tu')
  const tBtn = at('agenda') - 3
  const tClick = at('diagnostico') + 14
  const tDock = tClick + 4
  const tFlujo = at('flujo')
  const tB = at('y', 2) - 2
  const tThread = at('sellnode', 1) - 2
  const tAdapta = at('adapta')
  const tNegocio = at('negocio')
  // 5 · el cierre
  const tRev = at('dejanos') - 1
  const tLa = at('la')
  const tHop = at('a', 2)
  const tTu2 = at('tu', 4)
  const tEnf = at('enfocate')
  const tGrowth = at('crecer', 1)
  // 6 · la pantalla final: el logotipo queda abierto en «SellNode.»; el símbolo despega 10 cuadros antes.
  const tLogo = at('sellnode', 2)
  const tEnd = tLogo - 10
  const tLine1 = at('del', 1)
  const tLine2 = at('todo', 1)
  const tAttr2 = at('atribuido', 1)
  const tBtn2 = endOf('atribuido', 1) - 8
  // El clic llega pronto para que la tarjeta quede limpia unos 2 s antes del último cuadro.
  const tClick2 = tBtn2 + 34
  // La parte tecnológica se amontona a tu lado mientras se nombra.
  const pileAt = (i: number) => tLa - 5 + Math.round((i * (tHop - 3 - (tLa - 5))) / (PILE.length - 1))

  /* ── Escena 1 ── */
  const headAt = (f: number) => interpolate(f, [tAd, tCobro, tTodo - 5, tTodo + 1], [NX(0), NX(5), NX(5), NX(6)], { ...clamp, easing: Easing.inOut(Easing.quad) })
  const reach = NODES.map((_, i) => {
    for (let f = tAd; f <= tTodo + 1; f++) if (headAt(f) >= NX(i) - 3) return f
    return tTodo + 1
  })
  const gSpan = Math.max(8, tLugar - tGather - 9)
  const gather = (i: number) => interpolate(frame, [tGather + (3 - Math.abs(i - 3)), tGather + (3 - Math.abs(i - 3)) + gSpan], [0, 1], ease)
  const xs = NODES.map((_, i) => lerp(NX(i), HUB.cx, gather(i)))
  const tHub = tLugar - 7
  const land = sp(tHub, 10, 0.7)
  const merged = interpolate(frame, [tHub - 1, tHub + 3], [0, 1], easeOut)

  /* ── Escena 2 ── */
  const grow = interpolate(frame, [tGrow, tGrow + 9], [0, 1], ease)
  const fly = interpolate(frame, [tGrow, tGrow + 11], [0, 1], ease)
  const zt = interpolate(frame, [tZoom, tCut], [0, 1], easeIn)
  const zoom = Math.exp(Math.log(60) * zt)

  /* ── Escena 3 ── */
  const pan = interpolate(frame, [tPan, tPan + 11], [0, 1], ease)
  const leave = interpolate(frame, [tYou - 3, tYou + 2], [0, 1], easeIn)
  const toC = interpolate(frame, [tC - 5, tC], [0, 1], easeIn)
  const growBars = interpolate(frame, [tCrecer - 2, tCrecer + 10], [0.6, 1], back)
  const strike = interpolate(frame, [tStrike, tStrike + 7], [0, 1], { ...clamp, easing: Easing.out(Easing.exp) })
  const barGeo = HEI.map((hgt, k) => {
    const s = Math.min(1.08, sp(tOrden + k, 13, 0.7))
    const slot = k + (RANK[k] - k) * s
    const x = BAR.x0 + slot * (BAR.w + BAR.gap)
    const h = hgt * BAR.H * growBars
    const hop = Math.sin(Math.PI * Math.min(1, Math.max(0, s))) * 16 * Math.abs(RANK[k] - k)
    return { x, h, top: BAR.base - h - hop }
  })
  const trend = interpolate(frame, [tSage, tSage + 12], [0, 1], easeOut)
  const tops = RANK.map((_, r) => {
    const k = RANK.indexOf(r)
    return [BAR.x0 + r * (BAR.w + BAR.gap) + BAR.w / 2, BAR.base - HEI[k] * BAR.H]
  })

  /* ── Escena 4 ── */
  const tYa = at('ya')
  const hp = interpolate(frame, [tYa - 6, tYa + 4], [0, 1], ease)
  const hs = lerp(1.8, 1, hp)
  const hy = lerp(330, 0, hp)
  const mv = interpolate(frame, [tYou, tYou + 13], [0, 1], ease)
  const gy = lerp(120, 0, interpolate(frame, [tBtn - 2, tBtn + 10], [0, 1], ease))
  const dock = interpolate(frame, [tDock, tDock + 11], [0, 1], ease)
  const bIn = interpolate(frame, [tBtn, tBtn + 10], [0, 1], back)
  const press = bump(frame, tClick + 2, 3)
  // Sale con el clic, antes de que el botón suba: así el botón no cruza el titular.
  const youOut = interpolate(frame, [tClick + 1, tClick + 6], [0, 1], easeIn)
  const scanK = Math.min(FLOW.length - 1, Math.max(0, Math.floor((frame - tFlujo) / 5)))
  const scanP = interpolate(frame, [tFlujo + scanK * 5, tFlujo + scanK * 5 + 3], [0, 1], easeOut)
  const scanFrom = FLOW[Math.max(0, scanK - 1)]
  const scanTo = FLOW[scanK]
  const threadIn = interpolate(frame, [tThread, tThread + 13], [0, 1], easeOut)
  const nodeY = FLOW.map(([, y], i) => lerp(THREAD_Y, y, Math.min(1.12, sp(tAdapta + i * 2, 9, 0.6))))

  /* ── Escena 5 ── */
  // La despedida se va mientras el símbolo cruza el cuadro: así el vuelo no queda solo sobre negro.
  const out5 = interpolate(frame, [tEnd, tEnd + 7], [0, 1], easeIn)
  const aside = interpolate(frame, [tTu2 - 3, tTu2 + 8], [0, 1], ease)
  const tuP = sp(tTu2 - 2, 9, 0.6)
  const curve = interpolate(frame, [tEnf, tGrowth + 5], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) })
  const arrow = sp(tGrowth + 3, 9, 0.5)

  /* ── La pantalla final ── */
  // El golpe de luz: sube en 9 cuadros cuando el logotipo se abre y se asienta despacio.
  const hit = kease(frame, tLogo - 1, 9)
  const settle = kease(frame, tLogo + 10, 56)
  const logoUp = kease(frame, tLine1 - 4, 22)
  const logoW = lerp(END.logoA.w, END.logoB.w, logoUp)
  const logoCy = lerp(END.logoA.cy, END.logoB.cy, logoUp)
  const logoK = logoW / LOGO_VB
  const logoOpen = kease(frame, tLogo, 18)
  const sageMix = kease(frame, tAttr2, 36)
  const bIn2 = kease(frame, tBtn2, 16)
  const press2 = usePress(tClick2, 0.04)
  const hover2 = interpolate(frame, [tClick2 - 7, tClick2 - 3, tClick2 + 18, tClick2 + 26], [0, 1, 1, 0], easeOut)

  const tech = (i: number, size: number): ReactNode => [<MetaLogo key="m" size={size} />, <WhatsAppLogo key="w" size={size} />, <GoogleMeetLogo key="g" size={size} />, <StripeLogo key="s" size={size} />, <GearGlyph key="e" size={size} spin={frame * 2.4} />, <CodeGlyph key="c" size={size} />][i]

  return (
    <AbsoluteFill style={{ fontFamily: FONT, backgroundColor: C.black }}>
      {/* ═════ Tramo A · la línea y «no es para todos» ═════ */}
      {frame < tCut && (
        <Push from={0} to={tCut}>
          {/* ── 1 · Del anuncio hasta el cobro ── */}
          {frame < tGrow + 10 && (
            <Impact soft={[tLugar]} punches={[tCobro]} tone="ivory" sound={false}>
              <AbsoluteFill style={{ backgroundColor: C.ivory, color: C.ink }}>
                <AbsoluteFill style={{ backgroundImage: DOTS_LIGHT, backgroundSize: '56px 56px', backgroundPosition: `${frame * 0.35}px ${frame * 0.22}px` }} />

                {/* El titular: entero desde el primer cuadro, se enciende con la voz */}
                <div style={{ position: 'absolute', left: GRID.marginX, top: GRID.marginY, ...bold(112), lineHeight: 1.1 }}>
                  <Say words={slice('del', 0, 'cobro')} ghost align="left" style={{ flexWrap: 'nowrap' }} />
                  <div style={{ display: 'flex', gap: '0 0.26em' }}>
                    <Say words={slice('todo', 0, 'todo')} ghost align="left" style={{ flexWrap: 'nowrap' }} />
                    <Say words={slice('atribuido', 0, 'atribuido')} ghost align="left" style={{ flexWrap: 'nowrap', color: C.sage }} />
                  </div>
                  <Say words={slice('en', 0, 'lugar')} ghost align="left" style={{ flexWrap: 'nowrap' }} />
                </div>

                {/* La línea: la base gris, el hilo rojo que la recorre y sus nodos */}
                <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, opacity: 1 - merged }}>
                  <line x1={xs[0]} y1={LINE_Y} x2={xs[6]} y2={LINE_Y} stroke={C.line} strokeWidth={8} strokeLinecap="round" />
                  {/* Antes de la voz: una señal de tinta recorre la base, de «Anuncio» a «Comisión», y le abre paso al hilo rojo (sobre marfil, un pulso blanco no se ve) */}
                  {frame >= PULSE.from - 1 && frame < PULSE.to + 4 && (() => {
                    const hx = lerp(NX(0), NX(6), interpolate(frame, [PULSE.from, PULSE.to], [0, 1], clamp))
                    const o = Math.min(1, (frame - PULSE.from + 2) / 3, (PULSE.to + 4 - frame) / 4)
                    return (
                      <>
                        <line x1={Math.max(NX(0), hx - 150)} y1={LINE_Y} x2={hx} y2={LINE_Y} stroke={C.ink} strokeOpacity={0.16 * o} strokeWidth={8} strokeLinecap="round" />
                        <line x1={Math.max(NX(0), hx - 56)} y1={LINE_Y} x2={hx} y2={LINE_Y} stroke={C.ink} strokeOpacity={0.5 * o} strokeWidth={8} strokeLinecap="round" />
                      </>
                    )
                  })()}
                  {frame >= tAd && <line x1={xs[0]} y1={LINE_Y} x2={Math.min(xs[6], Math.max(xs[0], frame < tGather ? headAt(frame) : xs[6]))} y2={LINE_Y} stroke={C.red} strokeWidth={10} strokeLinecap="round" />}
                  {frame >= tAttr && frame < tGather + 6 && <line x1={xs[0]} y1={LINE_Y} x2={xs[6]} y2={LINE_Y} stroke="#fff" strokeOpacity={0.8} strokeWidth={4} strokeLinecap="round" strokeDasharray="26 219" strokeDashoffset={-(frame - tAttr) * 14} />}
                </svg>
                {NODES.map((n, i) => {
                  const lit = sp(reach[i], 9, 0.5)
                  const on = frame >= reach[i]
                  const g = gather(i)
                  // Cada nodo responde cuando la señal pasa por él, ya con la costura suelta (cuadro 12 en adelante).
                  const wave = bump(frame, lerp(PULSE.from, PULSE.to, i / 6) + 1, 5)
                  const ripple = wave * 0.18
                  const done = frame >= tAttr + i * 2
                  const up = i % 2 === 0
                  return (
                    <div key={n} style={{ position: 'absolute', left: xs[i], top: LINE_Y, opacity: 1 - merged }}>
                      <div style={{ position: 'absolute', left: -DISC / 2, top: -DISC / 2, width: DISC, height: DISC, borderRadius: '50%', boxSizing: 'border-box', backgroundColor: on ? C.ink : '#fff', border: on ? 'none' : `5px solid ${interpolateColors(wave, [0, 1], [GREY, INK.mid])}`, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${(on ? 0.6 + lit * 0.4 : 1 + ripple) * (1 - g * 0.3)})`, boxShadow: on ? '0 14px 30px rgba(21,23,24,0.22)' : 'none' }}>
                        {on && !done && <span style={{ width: 22, height: 22, borderRadius: '50%', backgroundColor: '#fff' }} />}
                        {done && <div style={{ position: 'absolute', inset: 0 }}><TickRing from={tAttr + i * 2} size={DISC} /></div>}
                      </div>
                      <div style={{ position: 'absolute', left: -200, width: 400, top: up ? -DISC / 2 - 92 : DISC / 2 + 16, textAlign: 'center', ...bold(TYPE.label), color: on ? INK.strong : INK.soft, opacity: 1 - Math.min(1, g * 6), transform: `translateY(${on ? (1 - Math.min(1, lit)) * (up ? 14 : -14) : 0}px)`, whiteSpace: 'nowrap' }}>{n}</div>
                    </div>
                  )
                })}

                {/* Un solo lugar: la ficha de SellNode */}
                {frame >= tHub && (
                  <div style={{ position: 'absolute', left: HUB.cx - HUB.w / 2, top: HUB.cy - HUB.h / 2, width: HUB.w, height: HUB.h, borderRadius: 40, backgroundColor: C.black, boxShadow: '0 2px 6px rgba(21,23,24,0.1), 0 40px 90px rgba(21,23,24,0.34)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: Math.min(1, land * 2), transform: `scale(${0.3 + land * 0.7})` }}>
                    <Img src={staticFile('brand/sellnode-logo-inversa.svg')} style={{ width: HUB.logo, opacity: frame >= tGrow ? 0 : 1 }} />
                  </div>
                )}
              </AbsoluteFill>
            </Impact>
          )}

          {/* ── 2 · La ficha crece y es la escena: «Pero SellNode no es para todos» ── */}
          {frame >= tGrow && (
            <AbsoluteFill style={{ clipPath: grow < 1 ? `inset(${(HUB.cy - HUB.h / 2) * (1 - grow)}px ${(1920 - HUB.cx - HUB.w / 2) * (1 - grow)}px ${(1080 - HUB.cy - HUB.h / 2) * (1 - grow)}px ${(HUB.cx - HUB.w / 2) * (1 - grow)}px round ${40 * (1 - grow)}px)` : undefined }}>
              <Impact soft={[tTodos]} sound={false}>
                <AbsoluteFill style={{ backgroundColor: C.black, color: '#fff', transformOrigin: `${HERO.x}px ${HERO.y}px`, transform: `scale(${zoom})` }}>
                  <AbsoluteFill style={{ backgroundImage: DOTS_DARK, backgroundSize: '56px 56px', backgroundPosition: `${frame * 0.35}px ${frame * 0.22}px`, opacity: grow }} />

                  <div style={{ position: 'absolute', left: GRID.marginX, top: GRID.marginY, ...bold(TYPE.display, '-0.05em'), lineHeight: 1.1 }}>
                    <Rise words={slice('pero', 0, 'pero')} />
                    <Say words={slice('no', 0, 'todos')} align="left" mark={['no']} style={{ flexWrap: 'nowrap' }} />
                  </div>
                  {/* El logo viaja de la ficha al titular: es la palabra «SellNode» */}
                  {(() => {
                    const w = lerp(HUB.logo, LOGO2.w, fly)
                    const cx = lerp(HUB.cx, LOGO2.left + LOGO2.w / 2, fly)
                    const cy = lerp(HUB.cy, LOGO2.top + LOGO2.w / LOGO_RATIO / 2, fly)
                    return <Img src={staticFile('brand/sellnode-logo-inversa.svg')} style={{ position: 'absolute', left: cx - w / 2, top: cy - w / LOGO_RATIO / 2, width: w, transform: `scale(${1 + bump(frame, tSn + 3, 5) * 0.06})` }} />
                  })()}

                  {/* La sala: todos encendidos; con «todos» se apagan y quedan tres */}
                  {Array.from({ length: PPL.cols * PPL.rows }, (_, i) => {
                    const c = i % PPL.cols
                    const r = Math.floor(i / PPL.cols)
                    const p = sp(tGrow + 5 + c * 0.8 + r * 2, 11, 0.5)
                    const keep = CHOSEN.includes(i)
                    const off = keep ? 0 : interpolate(frame, [tTodos + c * 0.8 + r, tTodos + c * 0.8 + r + 5], [0, 1], easeOut)
                    const stay = keep ? bump(frame, tTodos + c * 0.8 + 4, 5) * 0.16 + (frame > tTodos + 10 ? Math.sin((frame - tTodos) / 5 + i) * 0.02 : 0) : 0
                    const hero = i === CHOSEN[0]
                    if (p < 0.02) return null
                    return (
                      <div key={i} style={{ position: 'absolute', left: PPL.x0 + c * PPL.stepX, top: PPL.y0 + r * PPL.stepY, transform: `scale(${Math.min(1.1, p) * (1 - off * 0.2) * (1 + stay)})`, boxShadow: keep && frame > tTodos ? '0 0 0 8px rgba(255,255,255,0.14)' : 'none', borderRadius: '50%', display: 'flex' }}>
                        <Person size={PPL.size} bg={interpolateColors(off, [0, 1], [C.ivory, '#1B1D1F'])} fg={interpolateColors(off, [0, 1], [C.ink, '#34383B'])} glyph={hero ? 1 - interpolate(frame, [tZoom, tZoom + 5], [0, 1], easeOut) : 1} />
                      </div>
                    )
                  })}
                </AbsoluteFill>
              </Impact>
            </AbsoluteFill>
          )}
        </Push>
      )}

      {/* ═════ Tramo B · para quién es, el botón y la llamada ═════ */}
      {frame >= tCut && frame < tRev + 7 && (
        <Push from={tCut} to={tRev + 7}>
          <Impact hits={[tTu]} tone="ivory" sound={false}>
            <AbsoluteFill style={{ backgroundColor: C.ivory, color: C.ink }}>
              <AbsoluteFill style={{ backgroundImage: DOTS_LIGHT, backgroundSize: '56px 56px', backgroundPosition: `${frame * 0.35}px ${frame * 0.22}px` }} />

              {/* ── 3 · «Es para quien…» ── */}
              {frame < tYou + 9 && (
                <div style={{ position: 'absolute', left: GRID.marginX + 164 * hs, top: 86 + hy, transformOrigin: 'top left', transform: `scale(${hs})` }}>
                  <Say words={slice('es', 1, 'quien')} cap align="left" out={tYou - 2} style={{ ...bold(TYPE.title), lineHeight: 1.1, flexWrap: 'nowrap', color: interpolateColors(hp, [0, 1], [INK.strong, INK.mid]) }} />
                </div>
              )}

              {/* 3a · ya vende por llamada o por checkout directo */}
              {pan < 1 && (
                <AbsoluteFill style={{ transform: `translateX(${-pan * 2040}px)` }}>
                  <div style={{ position: 'absolute', left: GRID.marginX, top: 258 }}>
                    <Rise words={slice('ya', 0, 'vende')} cap style={{ ...bold(TYPE.display, '-0.05em'), lineHeight: 1.14 }} />
                  </div>
                  {(() => {
                    const a = interpolate(frame, [tPor1, tPor1 + 10], [0, 1], back)
                    const b = interpolate(frame, [tPor2, tPor2 + 10], [0, 1], back)
                    const ringing = Math.sin((frame - tCall) * 1.5) * 16 * Math.max(0, 1 - Math.abs(frame - tCall - 8) / 12)
                    const oIn = interpolate(frame, [tO - 2, tO + 6], [0, 1], { ...clamp, easing: Easing.out(Easing.exp) })
                    return (
                      <>
                        <div style={{ position: 'absolute', left: GRID.marginX, top: 474, opacity: Math.min(1, Math.max(0, a) * 1.6), transform: `translateX(${(1 - a) * -520}px)` }}>
                          <Pill shine={interpolate(frame, [tCall + 4, tCall + 18], [-30, 130], easeOut)} icon={<span style={{ display: 'inline-flex', transform: `rotate(${ringing}deg)` }}><LineIcon name="call" size={108} color="#fff" p={interpolate(frame, [tPor1 + 3, tPor1 + 12], [0, 1], easeOut)} /></span>}>
                            <Say words={slice('por', 0, 'llamada')} ghost align="left" style={{ ...bold(112), lineHeight: 1.12, flexWrap: 'nowrap' }} />
                          </Pill>
                        </div>
                        <div style={{ position: 'absolute', left: GRID.marginX, top: 710, overflow: 'hidden', height: 180, display: 'flex', alignItems: 'center' }}>
                          <div style={{ ...bold(112), color: INK.mid, transform: `translateY(${(1 - oIn) * 110}%)` }}>o</div>
                        </div>
                        <div style={{ position: 'absolute', left: GRID.marginX + 116, top: 702, opacity: Math.min(1, Math.max(0, b) * 1.6), transform: `translateX(${(1 - b) * 620}px)` }}>
                          <Pill shine={interpolate(frame, [tDirecto + 4, tDirecto + 18], [-30, 130], easeOut)} icon={<CardIcon size={108} color="#fff" p={interpolate(frame, [tPor2 + 3, tPor2 + 14], [0, 1], easeOut)} />}>
                            <Say words={slice('por', 1, 'directo')} clean ghost align="left" style={{ ...bold(112), lineHeight: 1.12, flexWrap: 'nowrap' }} />
                          </Pill>
                        </div>
                      </>
                    )
                  })()}
                </AbsoluteFill>
              )}

              {/* 3b · invierte en pauta: de Meta a los anuncios */}
              {pan > 0 && frame < tC + 12 && (
                <AbsoluteFill style={{ transform: `translateX(${(1 - pan) * 2040}px)` }}>
                  <div style={{ position: 'absolute', left: GRID.marginX, top: 240, opacity: 1 - toC, transform: `translateX(${-toC * 300}px)` }}>
                    <Say words={slice('invierte', 0, 'pauta')} cap align="left" style={{ ...bold(TYPE.display, '-0.05em'), lineHeight: 1.14, flexWrap: 'nowrap' }} />
                  </div>
                  <div style={{ opacity: 1 - toC, transform: `translateX(${-toC * 300}px)` }}>
                    <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
                      {TILE.ys.map((y, k) => {
                        const x0 = META.x + META.size
                        const y0 = META.y + META.size / 2 + (k - 1) * 46
                        const y1 = y + TILE.h / 2
                        const pts = [[x0, y0], [x0 + 330, y0], [TILE.x - 330, y1], [TILE.x, y1]]
                        const p = interpolate(frame, [tPan + 9 + k * 2, tPauta - 5 + k * 4], [0, 1], ease)
                        const flow = ((frame - tPan) * 0.035 + k * 0.33) % 1
                        const u = 1 - flow
                        const dot = [0, 1].map(a => u * u * u * pts[0][a] + 3 * u * u * flow * pts[1][a] + 3 * u * flow * flow * pts[2][a] + flow * flow * flow * pts[3][a])
                        return (
                          <g key={k} opacity={p > 0 ? 1 : 0}>
                            <path d={`M${pts[0].join(',')} C${pts[1].join(',')} ${pts[2].join(',')} ${pts[3].join(',')}`} fill="none" stroke={C.ink} strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />
                            {p >= 1 && <circle cx={dot[0]} cy={dot[1]} r={13} fill={C.ink} stroke={C.ivory} strokeWidth={5} />}
                          </g>
                        )
                      })}
                    </svg>
                    {(() => {
                      const p = sp(tPan + 6, 10, 0.6)
                      return (
                        <div style={{ position: 'absolute', left: META.x, top: META.y, width: META.size, height: META.size, borderRadius: 54, backgroundColor: '#fff', boxShadow: CARD_SHADOW, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: Math.min(1, p * 1.6), transform: `scale(${(0.5 + p * 0.5) * (1 + Math.sin(frame / 4) * 0.012)})` }}>
                          <MetaLogo size={150} />
                        </div>
                      )
                    })()}
                  </div>
                </AbsoluteFill>
              )}

              {/* Los anuncios, que luego son las barras: entran con 3b y se quedan en 3c */}
              {pan > 0 && leave < 1 && (
                <AbsoluteFill style={{ transform: `translateX(${(1 - pan) * 2040}px) translateY(${leave * 200}px)`, opacity: 1 - leave }}>
                  <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
                    <line x1={1236} y1={BAR.base + 4} x2={lerp(1236, 1806, interpolate(frame, [tC + 6, tC + 18], [0, 1], easeOut))} y2={BAR.base + 4} stroke={C.ink} strokeWidth={6} strokeLinecap="round" opacity={frame >= tC + 6 ? 1 : 0} />
                    {[0.34, 0.67, 1].map((g, k) => {
                      const p = interpolate(frame, [tDatos - 2 + k * 2, tDatos + 9 + k * 2], [0, 1], easeOut)
                      return <line key={g} x1={1236} y1={BAR.base - g * BAR.H} x2={lerp(1236, 1806, p)} y2={BAR.base - g * BAR.H} stroke={GREY} strokeWidth={4} strokeLinecap="round" strokeDasharray="2 14" opacity={p > 0 ? 1 : 0} />
                    })}
                  </svg>
                  {HEI.map((_, k) => {
                    const geo = barGeo[k]
                    const isTile = k < 3
                    const land3 = isTile ? sp(tPauta - 5 + k * 4, 10, 0.6) : 1
                    // Un anuncio se vuelve barra en dos tiempos, sin encimarse con los otros:
                    // primero se angosta en su sitio (mA) y luego cae a la base y toma su altura (mB).
                    const mA = isTile ? interpolate(frame, [tC + 1 + k, tC + 8 + k], [0, 1], ease) : 1
                    const mB = isTile ? interpolate(frame, [tC + 7 + k * 2, tC + 14 + k * 2], [0, 1], ease) : interpolate(frame, [tC + 9 + (k - 3) * 3, tC + 19 + (k - 3) * 3], [0, 1], easeOut)
                    const sg = interpolate(frame, [tSage + RANK[k] * 2, tSage + RANK[k] * 2 + 6], [0, 1], easeOut)
                    const left = isTile ? lerp(TILE.x, geo.x, mA) : geo.x
                    const width = isTile ? lerp(TILE.w, BAR.w, mA) : BAR.w
                    const height = isTile ? lerp(TILE.h, geo.h, mB) : geo.h * mB
                    const top = isTile ? lerp(TILE.ys[k], geo.top, mB) : BAR.base - geo.h * mB - (BAR.base - geo.h - geo.top)
                    const color = interpolateColors(sg, [0, 1], [isTile ? interpolateColors(mA, [0.1, 0.7], ['#ffffff', C.ink]) : C.ink, C.sage])
                    const dot = sp(tDatos + k * 2, 9, 0.5)
                    if (isTile && frame < tPauta - 5 + k * 4) return null
                    return (
                      <div key={k}>
                        <div style={{ position: 'absolute', left, top, width, height, borderRadius: lerp(32, 16, mA), backgroundColor: color, overflow: 'hidden', boxShadow: isTile && mA < 0.5 ? CARD_SHADOW : 'none', opacity: Math.min(1, land3 * 1.6), transform: `scale(${0.6 + Math.min(1.1, land3) * 0.4})` }}>
                          {isTile && mA < 0.5 && <div style={{ position: 'absolute', inset: 0, width: TILE.w, opacity: 1 - mA * 2 }}><AdInner v={k} /></div>}
                        </div>
                        {frame >= tDatos + k * 2 && <div style={{ position: 'absolute', left: left + width / 2 - 20, top: top - 20, width: 40, height: 40, borderRadius: '50%', boxSizing: 'border-box', backgroundColor: '#fff', border: `9px solid ${interpolateColors(sg, [0, 1], [C.ink, C.sage])}`, transform: `scale(${Math.min(1.2, dot)})` }} />}
                      </div>
                    )
                  })}
                  {/* La tendencia: una vez en orden, la línea sube por las puntas */}
                  {trend > 0 && (
                    <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
                      <path d={`M${tops.map(t => t.join(',')).join(' L')} L${tops[4][0] + 62},${tops[4][1] - 66}`} fill="none" stroke={C.sage} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - trend} />
                      {trend >= 1 && <path d="M-28,-22 L0,0 L-28,22" fill="none" stroke={C.sage} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" transform={`translate(${tops[4][0] + 62},${tops[4][1] - 66}) rotate(-46.800) scale(${Math.min(1.15, sp(tSage + 12, 9, 0.5))})`} />}
                    </svg>
                  )}
                </AbsoluteFill>
              )}

              {/* 3c · y quiere crecer con datos y orden, no a intuición */}
              {frame >= tC && leave < 1 && (
                <div style={{ position: 'absolute', left: GRID.marginX, top: 270, ...bold(TYPE.title), lineHeight: 1.22, opacity: 1 - leave, transform: `translateY(${-leave * 120}px)` }}>
                  <Rise words={slice('y', 0, 'crecer')} cap />
                  <Say words={slice('con', 0, 'orden')} align="left" style={{ flexWrap: 'nowrap' }} />
                  <div style={{ display: 'flex', gap: '0 0.27em' }}>
                    <Rise words={slice('no', 1, 'a')} />
                    <span style={{ position: 'relative' }}>
                      <Rise words={slice('intuicion', 0, 'intuicion')} />
                      <span style={{ position: 'absolute', left: -10, right: -6, top: '52%', height: 13, borderRadius: 7, backgroundColor: C.red, transformOrigin: 'left', transform: `scaleX(${strike}) rotate(-1.4deg)` }} />
                    </span>
                  </div>
                </div>
              )}

              {/* Quien pasa el filtro y sus tres marcas: arriba mientras se cuentan, al centro cuando «ese eres tú» */}
              {youOut < 1 && (
                <div style={{ opacity: 1 - youOut, transform: `translateY(${-youOut * 90}px)` }}>
                  {(() => {
                    const size = lerp(130, 180, mv)
                    const inP = interpolate(frame, [tCut, tCut + 6], [0, 1], easeOut)
                    return (
                      <div style={{ position: 'absolute', left: lerp(GRID.marginX, 678, mv), top: lerp(GRID.marginY + hy, 140 + gy, mv), transformOrigin: 'top left', transform: `scale(${hs})` }}>
                        {/* Entra achicándose hacia su borde derecho, para no tapar el «Es» que llega a su lado */}
                        <div style={{ display: 'flex', transformOrigin: 'right center', transform: `scale(${(1.35 - 0.35 * inP) * (1 + bump(frame, tTu + 2, 5) * 0.14)})` }}>
                          <Person size={size} bg={C.ink} fg={C.ivory} />
                        </div>
                      </div>
                    )
                  })()}
                  {[tick1, tick2, tick3].map((t, i) => {
                    const p = sp(tCut + 4 + i * 3, 10, 0.5)
                    const size = lerp(84, 104, mv)
                    return (
                      <div key={i} style={{ position: 'absolute', left: lerp(1512 + i * 102, 894 + i * 122, mv), top: lerp(101, 178 + gy, mv), opacity: Math.min(1, p * 1.6), transform: `scale(${0.4 + Math.min(1.1, p) * 0.6}) translateY(${-Math.sin(Math.PI * mv) * (30 + i * 16)}px)`, display: 'flex' }}>
                        <TickRing from={t} size={size} pulseAt={frame < tYou ? tick3 + 5 + i * 2 : tTu + 2 + i * 2} />
                      </div>
                    )
                  })}
                </div>
              )}

              {/* ── 4 · «Si ese eres tú» y el botón ── */}
              {frame >= tYou && youOut < 1 && (
                <div style={{ position: 'absolute', left: 0, right: 0, top: 340 + gy, opacity: 1 - youOut, transform: `translateY(${-youOut * 90}px)` }}>
                  <Say words={slice('si', 0, 'tu')} mark={['tu']} style={{ ...bold(170, '-0.05em'), lineHeight: 1.16, flexWrap: 'nowrap' }} />
                </div>
              )}

              {/* 4b · la llamada: tu flujo, revisado, y SellNode que se adapta a él */}
              {frame >= tDock && (
                <>
                  <div style={{ position: 'absolute', left: GRID.marginX, top: 268 }}>
                    <Say words={slice('revisamos', 0, 'trabajo')} cap align="left" out={tB - 4} style={{ ...bold(TYPE.title), lineHeight: 1.12, flexWrap: 'nowrap' }} />
                  </div>
                  {frame >= tB && (
                    <div style={{ position: 'absolute', left: GRID.marginX, top: 268, ...bold(TYPE.title), lineHeight: 1.12 }}>
                      <Rise words={slice('y', 2, 'sellnode')} cap />
                      <Rise words={slice('se', 0, 'negocio')} colors={{ adapta: C.sage }} />
                    </div>
                  )}

                  <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
                    {/* Tu flujo: los pasos, unidos a tu manera */}
                    {FLOW.slice(1).map(([x, y], i) => {
                      const p = interpolate(frame, [tDock + 5 + i * 3, tDock + 12 + i * 3], [0, 1], easeOut)
                      const [px, py] = FLOW[i]
                      return <line key={i} x1={px} y1={py + STEP.h / 2} x2={lerp(px, x, p)} y2={lerp(py + STEP.h / 2, y + STEP.h / 2, p)} stroke={GREY} strokeWidth={6} strokeLinecap="round" strokeDasharray="4 18" opacity={p > 0 ? 1 : 0} />
                    })}
                  </svg>
                  {FLOW.map(([x, y], i) => {
                    const p = sp(tDock + 1 + i * 3, 11, 0.6)
                    const seen = frame >= tFlujo + i * 5
                    const fit = interpolate(frame, [tNegocio + i * 2, tNegocio + i * 2 + 5], [0, 1], easeOut)
                    const tap = bump(frame, tFlujo + i * 5 + 2, 4) * 0.07 + bump(frame, tAdapta + i * 2 + 5, 4) * 0.08
                    return (
                      <div key={i} style={{ position: 'absolute', left: x - STEP.w / 2, top: y, width: STEP.w, height: STEP.h, borderRadius: 32, backgroundColor: '#fff', boxShadow: `0 0 0 ${fit > 0 ? fit * 7 : seen ? 5 : 0}px ${fit > 0 ? C.sage : C.ink}, ${CARD_SHADOW}`, boxSizing: 'border-box', padding: '50px 30px 0', display: 'flex', flexDirection: 'column', gap: 18, opacity: Math.min(1, p * 1.6), transform: `scale(${(0.5 + Math.min(1.08, p) * 0.5) * (1 + tap)}) rotate(${(1 - Math.min(1, p)) * (i % 2 ? 8 : -8)}deg)` }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                          <div style={{ width: 46, height: 46, borderRadius: 14, backgroundColor: seen ? C.ink : GREY, flex: 'none' }} />
                          <div style={{ height: 22, borderRadius: 11, backgroundColor: seen ? INK.mid : GREY, width: 80 + ((i * 37) % 50) }} />
                        </div>
                        <div style={{ height: 20, borderRadius: 10, backgroundColor: seen ? GREY : C.line, width: `${62 + ((i * 23) % 34)}%` }} />
                      </div>
                    )
                  })}
                  {/* El recuadro que revisa paso por paso */}
                  {frame >= tFlujo - 1 && frame < tB + 8 && (
                    <div style={{ position: 'absolute', left: lerp(scanFrom[0], scanTo[0], scanP) - STEP.w / 2 - 18, top: lerp(scanFrom[1], scanTo[1], scanP) - 18, width: STEP.w + 36, height: STEP.h + 36, borderRadius: 48, border: `7px solid ${C.red}`, boxSizing: 'border-box', opacity: interpolate(frame, [tFlujo - 1, tFlujo + 3], [0, 1], easeOut) * (1 - interpolate(frame, [tB, tB + 7], [0, 1], easeIn)) }} />
                  )}

                  {/* El hilo de SellNode: recto, y luego doblado a la forma de tu flujo */}
                  {frame >= tThread && (
                    <>
                      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
                        <path d={`M${GRID.marginX + 110},${THREAD_Y} L${FLOW.map(([x], i) => `${x},${nodeY[i]}`).join(' L')}`} fill="none" stroke={C.red} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - threadIn} />
                      </svg>
                      {(() => {
                        const p = sp(tThread, 10, 0.6)
                        return (
                          <div style={{ position: 'absolute', left: GRID.marginX, top: THREAD_Y - 55, width: 110, height: 110, borderRadius: 30, backgroundColor: '#fff', boxShadow: CARD_SHADOW, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: Math.min(1, p * 1.6), transform: `scale(${0.5 + Math.min(1.1, p) * 0.5})` }}>
                            <Img src={staticFile('brand/sellnode-simbolo.svg')} style={{ width: 68 }} />
                          </div>
                        )
                      })()}
                      {FLOW.map(([x], i) => {
                        const t0 = tThread + 2 + Math.round((i * 11) / 5)
                        const p = sp(t0, 9, 0.5)
                        const done = frame >= tNegocio + i * 2
                        if (frame < t0) return null
                        return (
                          <div key={i} style={{ position: 'absolute', left: x - 30, top: nodeY[i] - 30, width: 60, height: 60, borderRadius: '50%', backgroundColor: done ? '#fff' : C.red, transform: `scale(${Math.min(1.2, p)})`, display: 'flex' }}>
                            {done && <TickRing from={tNegocio + i * 2} size={60} />}
                          </div>
                        )
                      })}
                    </>
                  )}
                </>
              )}

              {/* El botón: entra con «agenda», se aprieta y sube a su esquina */}
              {frame >= tBtn && (
                <div style={{ position: 'absolute', left: lerp(960, GRID.marginX + (BTN.w * BTN.docked) / 2, dock) - BTN.w / 2, top: lerp(770, GRID.marginY + (BTN.h * BTN.docked) / 2, dock) - BTN.h / 2 + (1 - bIn) * 240, opacity: Math.min(1, Math.max(0, bIn) * 1.8), transform: `scale(${(0.7 + bIn * 0.3) * lerp(1, BTN.docked, dock) * (1 - press * 0.05)})` }}>
                  <Cta shine={interpolate(frame, [tClick + 3, tClick + 17], [-30, 130], easeOut)} nudge={bump(frame, tClick + 4, 5) * 12}>
                    <Say words={slice('agenda', 0, 'diagnostico')} labels={['Agenda', 'tu', 'llamada', 'de', 'diagnóstico']} align="left" style={{ flexWrap: 'nowrap' }} />
                  </Cta>
                </div>
              )}
              <BigCursor from={tClick - 18} to={tClick - 2} click={tClick} out={tDock - 1} x0={1620} y0={1070} x1={1190} y1={826} />
            </AbsoluteFill>
          </Impact>
        </Push>
      )}

      {/* ═════ Tramo C · el cierre y la tarjeta final ═════ */}
      <Reveal at={tRev}>
        <Push from={tRev - 6} to={dur + 18}>
          <Impact soft={[tGrowth]} sound={false}>
            <AbsoluteFill style={{ backgroundColor: C.black, color: '#fff' }}>
              {/* Un solo escenario para todo el tramo (luz cenital, horizonte y suelo): la despedida ocurre a media luz y el logotipo solo la sube */}
              <Stage tone="resuelto" prev="neutral" mix={sageMix} light={0.34 + 0.66 * hit - 0.22 * settle} horizon={END.horizon} />

              {/* ── 5 · «Déjanos la parte tecnológica a nosotros» ── */}
              {frame < tTu2 + 6 && (
                <div style={{ position: 'absolute', left: GRID.marginX, top: GRID.marginY, ...bold(TYPE.headline), lineHeight: 1.12 }}>
                  <Say words={slice('dejanos', 0, 'parte')} align="left" out={tTu2 - 7} style={{ flexWrap: 'nowrap' }} />
                  <Say words={slice('tecnologica', 0, 'nosotros')} align="left" out={tTu2 - 6} style={{ flexWrap: 'nowrap' }} />
                </div>
              )}

              {/* «Tú, enfócate en crecer.» */}
              {frame >= tTu2 - 2 && out5 < 1 && (
                <div style={{ opacity: 1 - out5, transform: `translateY(${-out5 * 110}px)` }}>
                  <div style={{ position: 'absolute', left: 112, top: 70, ...bold(TYPE.slam, '-0.05em'), lineHeight: 1.1, transformOrigin: 'left center', opacity: Math.min(1, tuP * 1.6), transform: `scale(${1.7 - Math.min(1.06, tuP) * 0.7})` }}>Tú,</div>
                  <div style={{ position: 'absolute', left: GRID.marginX, top: 318 }}>
                    <Rise words={slice('enfocate', 0, 'crecer')} colors={{ crecer: SAGE_LIT }} style={{ ...bold(TYPE.display, '-0.05em'), lineHeight: 1.14 }} />
                  </div>
                </div>
              )}

              {out5 < 1 && (
                <div style={{ opacity: 1 - out5, transform: `translateY(${out5 * 140}px)` }}>
                  {/* Tú */}
                  {(() => {
                    const p = sp(tRev - 2, 11, 0.6)
                    return (
                      <div style={{ position: 'absolute', left: YOU.x, top: YOU.y, transform: `scale(${Math.min(1.08, p) * (1 + bump(frame, tTu2 + 2, 5) * 0.14)})`, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
                        <span style={{ display: 'flex', borderRadius: '50%', boxShadow: `0 0 0 ${8 + aside * 4}px rgba(255,255,255,${0.14 + aside * 0.1})` }}>
                          <Person size={YOU.size} bg={C.ivory} fg={C.ink} />
                        </span>
                        <span style={{ ...bold(TYPE.label), color: PAPER.mid, opacity: 1 - aside }}>Tú</span>
                      </div>
                    )
                  })()}

                  {/* La curva que crece: sale de ti */}
                  {frame >= tEnf && (
                    <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
                      <path d={`M${GROW.p0.join(',')} C${GROW.p1.join(',')} ${GROW.p2.join(',')} ${GROW.p3.join(',')}`} fill="none" stroke={C.sage} strokeWidth={16} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - curve} />
                      {[0.34, 0.6, 0.82].map((t, k) => {
                        const p = curve >= t ? sp(tEnf + Math.round(t * (tGrowth + 5 - tEnf)), 9, 0.5) : 0
                        return p > 0 ? <circle key={t} cx={bez(t, 0)} cy={bez(t, 1)} r={(15 + k * 3) * Math.min(1.2, p)} fill={C.black} stroke={C.sage} strokeWidth={8} /> : null
                      })}
                      {frame >= tGrowth + 3 && <path d="M-46,-36 L0,0 L-46,36" fill="none" stroke={C.sage} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" transform={`translate(${GROW.p3[0]},${GROW.p3[1]}) rotate(${(Math.atan2(GROW.p3[1] - GROW.p2[1], GROW.p3[0] - GROW.p2[0]) * 180) / Math.PI}) scale(${Math.min(1.2, arrow)})`} />}
                    </svg>
                  )}

                  {/* Nosotros: la ficha de SellNode y, a su lado, la parte tecnológica ya en orden */}
                  <div style={{ transformOrigin: `${US_ORIGIN[0]}px ${US_ORIGIN[1]}px`, transform: `scale(${1 - aside * US_SHRINK})` }}>
                    {frame < tEnd && (() => {
                      const p = sp(tRev, 11, 0.6)
                      const got = PILE.reduce((s, _, i) => s + bump(frame, tHop + i * 3 + 14, 4), 0)
                      return (
                        <div style={{ position: 'absolute', left: US.x, top: US.y, width: US.size, height: US.size, borderRadius: 60, backgroundColor: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.08, p) * (1 + Math.min(1, got) * 0.07)})` }}>
                          <Img src={staticFile('brand/sellnode-simbolo.svg')} style={{ width: 150 }} />
                          <span style={{ position: 'absolute', left: -80, right: -80, top: US.size + 10, textAlign: 'center', ...bold(TYPE.label), color: PAPER.mid, opacity: interpolate(frame, [at('nosotros') - 2, at('nosotros') + 5], [0, 1], easeOut) * (1 - aside), transform: `translateY(${(1 - interpolate(frame, [at('nosotros') - 2, at('nosotros') + 6], [0, 1], easeOut)) * 24}px)` }}>Nosotros</span>
                        </div>
                      )
                    })()}
                    {PILE.map(([px, py, rot], i) => {
                      const t0 = pileAt(i)
                      const p = sp(t0, 9, 0.5)
                      const h = interpolate(frame, [tHop + i * 3, tHop + i * 3 + 14], [0, 1], ease)
                      const [tx, ty] = GRID_TECH[i]
                      if (frame < t0) return null
                      return (
                        <div key={i} style={{ position: 'absolute', left: lerp(px, tx, h) - TECH / 2, top: lerp(py, ty, h) - TECH / 2 - Math.sin(Math.PI * h) * 110, width: TECH, height: TECH, borderRadius: 44, backgroundColor: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 20px 44px rgba(0,0,0,0.5)', transform: `scale(${Math.min(1.14, p) * lerp(1, 0.84, h) * (1 + bump(frame, tHop + i * 3 + 15, 4) * 0.1)}) rotate(${rot * (1 - h) + Math.sin(Math.PI * h) * 14}deg)` }}>
                          {tech(i, 104)}
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}

              {/* ── 6 · La pantalla final ── */}
              {/* El símbolo deja la ficha «Nosotros» y vuela a su sitio dentro del logotipo */}
              {frame >= tEnd && frame < tLogo && (() => {
                // De dónde sale: el centro y el tamaño de la ficha ya encogida por `aside`.
                const k0 = 1 - US_SHRINK
                const from = { cx: US_ORIGIN[0] + (US.x + US.size / 2 - US_ORIGIN[0]) * k0, cy: US_ORIGIN[1] + (US.y + US.size / 2 - US_ORIGIN[1]) * k0, tile: US.size * k0, sym: 150 * k0 }
                // A dónde llega: el símbolo del logotipo grande.
                const kA = END.logoA.w / LOGO_VB
                const to = { cx: 960 - END.logoA.w / 2 + (SYM.x + SYM.w / 2) * kA, cy: END.logoA.cy - END.logoA.w / LOGO_RATIO / 2 + (SYM.y + SYM.h / 2) * kA, sym: SYM.w * kA }
                const pos = (f: number) => {
                  // Viaje con arranque y frenada (no la curva de entrada): así cruza el cuadro durante los 10 cuadros y no espera parado.
                  const p = interpolate(f, [tEnd, tLogo], [0, 1], ease)
                  return { p, cx: lerp(from.cx, to.cx, p), cy: lerp(from.cy, to.cy, p) - Math.sin(Math.PI * p) * 130, sym: lerp(from.sym, to.sym, p) }
                }
                const now = pos(frame)
                const tile = lerp(from.tile, to.sym * 1.2, now.p)
                return (
                  <>
                    <div style={{ position: 'absolute', left: now.cx - tile / 2, top: now.cy - tile / 2, width: tile, height: tile, borderRadius: tile * 0.25, backgroundColor: '#fff', opacity: 1 - interpolate(now.p, [0.03, 0.24], [0, 1], clamp) }} />
                    {/* Estela: cuatro copias cada vez más tenues, muy juntas (un quinto de cuadro entre una y otra), para que se lea como desenfoque y no como imagen triple */}
                    {([[0.8, 0.08], [0.6, 0.12], [0.4, 0.18], [0.2, 0.28], [0, 1]] as const).map(([d, o]) => {
                      const g = pos(frame - d)
                      return <Img key={d} src={staticFile('brand/sellnode-simbolo.svg')} style={{ position: 'absolute', left: g.cx - g.sym / 2, top: g.cy - (g.sym * SYM.h) / SYM.w / 2, width: g.sym, opacity: o }} />
                    })}
                  </>
                )
              })()}

              {frame >= tLogo - 1 && (
                <>
                  {/* El golpe de luz: nace detrás del logotipo y lo sigue cuando sube */}
                  {(() => {
                    const a = 0.1 * hit - 0.062 * settle
                    const wide = 1 + 0.4 * (hit - settle)
                    return <AbsoluteFill style={{ background: `radial-gradient(ellipse ${1040 * wide}px ${460 * wide}px at 50% ${logoCy}px, rgba(243,241,236,${a}) 0%, rgba(243,241,236,${a * 0.42}) 38%, rgba(243,241,236,0) 72%)` }} />
                  })()}

                  {/* Del anuncio al cobro: un solo hilo, entero, que cruza el escenario por el horizonte y se pierde en los bordes */}
                  <AbsoluteFill style={{ maskImage: THREAD_MASK, WebkitMaskImage: THREAD_MASK }}>
                    <Thread a={[-40, END.horizon]} b={[1960, END.horizon]} bend={0} from={tLine1 + 3} draw={tLine2 - tLine1 - 8} tone="resuelto" period={96} />
                  </AbsoluteFill>

                  {/* El logotipo: se abre desde su símbolo hacia los dos lados */}
                  {frame >= tLogo && <Img src={staticFile('brand/sellnode-logo-inversa.svg')} style={{ position: 'absolute', left: 960 - logoW / 2, top: logoCy - logoW / LOGO_RATIO / 2, width: logoW, clipPath: logoOpen < 1 ? `inset(-6px ${(LOGO_VB - SYM.x - SYM.w) * logoK * (1 - logoOpen)}px -6px ${SYM.x * logoK * (1 - logoOpen)}px)` : undefined }} />}

                  {/* El eslogan, línea por línea con la voz */}
                  <Title lines={['Del anuncio al cobro,', 'todo atribuido.']} from={[tLine1, tLine2]} accent={['todo', 'atribuido']} accentColor={SAGE_LIT} size={END.size} align="center" style={{ position: 'absolute', left: 0, right: 0, top: END.titleTop }} />

                  {/* El botón, y el cursor que lo pulsa y se va */}
                  {frame >= tBtn2 && (
                    <div style={{ position: 'absolute', left: 960 - BTN.w / 2, top: END.btnY - BTN.h / 2 + (1 - bIn2) * 110, opacity: Math.min(1, bIn2 * 1.8), transform: `scale(${END.btnK * (1 + hover2 * 0.014) * press2})` }}>
                      <Cta stage shine={interpolate(frame, [tBtn2 + 12, tBtn2 + 30], [-30, 130], easeOut)} nudge={bump(frame, tClick2 + 4, 5) * 14}>
                        <span>Agenda tu llamada de diagnóstico</span>
                      </Cta>
                      <Beam w={BTN.w} h={BTN.h} r={BTN.h / 2} grow={1} from={tClick2 + 3} frames={40} start={0.62} len={0.2} />
                    </div>
                  )}
                  <Pointer size={2.7} from={tClick2 - 27} out={tClick2 + 28} stops={[{ at: tClick2 - 23, x: 1560, y: 1030 }, { at: tClick2, x: 1196, y: END.btnY + 42, click: true, travel: 21 }, { at: tClick2 + 34, x: 1310, y: END.btnY + 190, travel: 16 }]} />
                </>
              )}
            </AbsoluteFill>
          </Impact>
        </Push>
      </Reveal>

      {/* ── Sonido: uno por gesto, no uno por elemento ── */}
      {/* La única serie del bloque: el hilo enciende los siete nodos y sube por la escala */}
      {reach.map((f, i) => <Sfx key={`n${i}`} at={f} name="toque" volume={0.16} pitch={SCALE[i]} />)}
      {/* Las siete marcas son una sola ola: un toque */}
      <Sfx at={tAttr} name="toque" volume={0.2} pitch={SCALE[4]} />
      <Sfx at={tGather} name="whoosh" volume={0.12} />
      <Sfx at={tLugar - 2} name="impact" volume={0.2} />
      <Sfx at={tLugar + 2} name="ding" volume={0.22} />
      <Sfx at={tGrow - 1} name="whoosh" volume={0.18} />
      <Sfx at={tSn + 3} name="pop" volume={0.2} />
      <Sfx at={tTodos - 1} name="impact" volume={0.2} />
      <Sfx at={tZoom} name="whoosh" volume={0.16} />
      <Sfx at={tPor1 + 4} name="pop" volume={0.22} />
      <Sfx at={tPor2 + 4} name="pop" volume={0.22} pitch={1.06} />
      <Sfx at={tick1} name="click" volume={0.24} />
      <Sfx at={tPan - 1} name="whoosh" volume={0.12} />
      {/* Los tres anuncios llegan en un gesto: suena el primero */}
      <Sfx at={tPauta - 4} name="pop" volume={0.2} pitch={1.12} />
      <Sfx at={tick2} name="click" volume={0.24} pitch={1.06} />
      <Sfx at={tC + 13} name="pop" volume={0.18} />
      {/* Los cinco puntos de dato: un toque */}
      <Sfx at={tDatos} name="toque" volume={0.16} />
      <Sfx at={tOrden} name="whoosh" volume={0.1} />
      <Sfx at={tSage + 8} name="ding" volume={0.2} />
      <Sfx at={tStrike} name="click" volume={0.4} />
      <Sfx at={tick3} name="click" volume={0.24} pitch={1.12} />
      <Sfx at={tTu - 12} name="riser" volume={0.14} />
      <Sfx at={tTu - 1} name="impact" volume={0.28} />
      <Sfx at={tBtn + 3} name="pop" volume={0.25} />
      <Sfx at={tClick} name="click" volume={0.5} />
      <Sfx at={tDock} name="whoosh" volume={0.1} />
      {/* El recuadro que revisa los seis pasos: un solo sonido para todo el repaso */}
      <Sfx at={tFlujo} name="tecleo" volume={0.16} />
      <Sfx at={tThread + 1} name="whoosh" volume={0.1} />
      {/* El hilo se dobla a tu flujo: un pop cuando empieza a calzar, y la campana cuando calzó */}
      <Sfx at={tAdapta + 4} name="pop" volume={0.2} />
      <Sfx at={tNegocio + 8} name="ding" volume={0.24} />
      {/* La parte tecnológica: un pop cuando empieza a amontonarse y un barrido cuando salta a nuestro lado; aterriza con el pop de «Tú» */}
      <Sfx at={pileAt(0) + 1} name="pop" volume={0.18} pitch={0.9} />
      <Sfx at={tHop + 8} name="barrido-s" volume={0.24} />
      <Sfx at={tTu2} name="pop" volume={0.24} />
      <Sfx at={tGrowth - 12} name="riser" volume={0.16} />
      {/* Más bajo que antes: el acento mayor del cierre es el brillo del logotipo */}
      <Sfx at={tGrowth - 1} name="impact" volume={0.24} />
      {/* La pantalla final: silencio antes del logotipo, su brillo y el clic del botón. El remate de música lo pone Vsl. */}
      <Sfx at={tLogo} name="brillo" volume={0.38} />
      <Sfx at={tClick2} name="clic" volume={0.28} />
    </AbsoluteFill>
  )
}
