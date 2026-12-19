import type { CSSProperties, ReactNode } from 'react'
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion'

import { AppShot, Count, Cursor, Impact, MaskUp, Reveal, Say, Scene, Sfx, clamp, indexOf, type BlockProps } from '../kit'
import { MetaLogo } from '../logos'
import { C, FONT, GRID, INK, PAPER, TYPE } from '../theme'

/**
 * C9 · Cobros, comisiones y finanzas. Siete escenas y seis cortes, cada uno
 * nacido de lo que hay en pantalla:
 *  1. Sobre negro, una venta de $5,000 que se parte en tres cuotas, y el golpe:
 *     venta ≠ cobro. Del «≠» sale una línea roja que se abre como una ranura…
 *  2. …y detrás está la cartera de cobros: cada cuota con su seguimiento, los
 *     recordatorios del equipo (dibujados: la vista no los muestra) y el
 *     diálogo para registrar el pago. El clic en «Registrar pago» se vuelve un
 *     iris verde: dinero que entró.
 *  3. La cartera completa, con el mismo dibujo de la escena 1 pero de las 24
 *     ventas: lo acordado contra lo que entró. Se destapa con borde rojo…
 *  4. …la mecánica de las comisiones sobre la misma venta: nacen con la venta,
 *     bloqueadas, y se liberan cuota por cuota con el pago. La que sigue
 *     bloqueada crece hasta volverse…
 *  5. …la vista de comisiones, con la cámara en «Bloqueado».
 *  6. Sube un telón negro con el titular de las finanzas…
 *  7. …y baja hasta quedar como riel: encima, la vista de finanzas; en el riel,
 *     una ficha por cada cosa que la voz nombra.
 * Las cifras son las de las vistas (content/financePanels.ts): la venta de
 * Diego F. ($5,000 en cuotas de $2,000, $1,500 y $1,500), $84,500 vendidos,
 * $52,300 cobrados, $4,186 de comisiones bloqueadas.
 */

const ease = { ...clamp, easing: Easing.inOut(Easing.cubic) }
const easeOut = { ...clamp, easing: Easing.out(Easing.cubic) }
const easeIn = { ...clamp, easing: Easing.in(Easing.cubic) }
const back = { ...clamp, easing: Easing.out(Easing.back(1.4)) }
const bold = (size: number, tracking = size >= 104 ? '-0.045em' : '-0.03em'): CSSProperties => ({ fontSize: size, fontWeight: 700, letterSpacing: tracking })
const DOTS_DARK = 'radial-gradient(rgba(255,255,255,0.07) 2px, transparent 2.5px)'
const DOTS_LIGHT = 'radial-gradient(rgba(21,23,24,0.07) 2px, transparent 2.5px)'
const CARD_SHADOW = '0 2px 6px rgba(21,23,24,0.06), 0 36px 80px rgba(21,23,24,0.14)'
const lerp = (a: number, b: number, t: number) => a + (b - a) * t

/* ─────────────── Piezas ─────────────── */

/** Círculo que se llena y dibuja su marca. */
function Tick({ from, size = 56, color = C.sage }: { from: number; size?: number; color?: string }) {
  const frame = useCurrentFrame()
  const fill = interpolate(frame, [from, from + 4], [0, 1], easeOut)
  const draw = interpolate(frame, [from + 1, from + 8], [0, 1], easeOut)
  const pulse = Math.max(0, 1 - Math.abs(frame - from - 3) / 4) * 0.22
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" style={{ flex: 'none', transform: `scale(${1 + pulse})` }}>
      <circle cx="20" cy="20" r="18" fill={color} fillOpacity={fill} stroke={color} strokeWidth="2" />
      <path d="M11.5 20.5 L17.5 26.5 L29 14.5" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - draw} />
    </svg>
  )
}

/** Candado: con `open` (0 a 1) el arco se levanta y gira. */
function Lock({ size, open = 0, color = C.ink, hole = '#fff' }: { size: number; open?: number; color?: string; hole?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" style={{ display: 'block', flex: 'none', overflow: 'visible' }}>
      <g transform={`translate(0 ${-open * 1.6}) rotate(${-open * 40} 16.5 10.5)`}>
        <path d="M7.5 11 V8 a4.5 4.5 0 0 1 9 0 V11" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
      </g>
      <rect x="4.5" y="10.5" width="15" height="10.5" rx="2.6" fill={color} />
      <circle cx="12" cy="15.6" r="1.7" fill={hole} />
    </svg>
  )
}

/** Campana de un recordatorio. */
function Bell({ size, swing = 0 }: { size: number; swing?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" style={{ display: 'block', transform: `rotate(${swing}deg)`, transformOrigin: '50% 12%' }}>
      <path d="M12 3a5.200 5.200 0 0 0-5.200 5.200v3.400L4.800 15.200v1.400h14.400v-1.400l-2-3.600V8.200A5.200 5.200 0 0 0 12 3z" fill={C.ink} />
      <path d="M9.800 18.600a2.200 2.200 0 0 0 4.400 0z" fill={C.ink} />
    </svg>
  )
}

/** Rótulo oscuro sobre una vista: el texto que la voz dice, en grande. Cada uno entra distinto. */
function Rotulo({ from, to, enter, style, children }: { from: number; to: number; enter: 'left' | 'up' | 'pop' | 'flip'; style?: CSSProperties; children: ReactNode }) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  if (frame < from - 1 || frame > to + 7) return null
  const s = spring({ frame: frame - from, fps, config: { damping: 12, mass: 0.6 } })
  const out = interpolate(frame, [to, to + 6], [0, 1], easeIn)
  const move = enter === 'left' ? `translateX(${(1 - s) * -520}px)` : enter === 'up' ? `translateY(${(1 - s) * 300}px)` : enter === 'pop' ? `scale(${0.5 + s * 0.5})` : `perspective(1400px) rotateX(${(1 - Math.min(1, s)) * -85}deg)`
  return (
    <div style={{ position: 'absolute', left: 90, bottom: 64, backgroundColor: C.ink, color: '#fff', borderRadius: 32, padding: '24px 46px 30px 44px', boxShadow: '0 30px 70px rgba(0,0,0,0.35)', fontFamily: FONT, transformOrigin: 'left bottom', ...style, opacity: Math.min(1, s * 1.6) * (1 - out), transform: `${move} translateY(${out * 40}px)` }}>
      {children}
    </div>
  )
}

/** Recuadro que salta de fila en fila dentro de una vista (en fracciones de la ventana), sin atenuar el resto. Rojo, o verde con `sage`. */
function Hopper({ hops, until, x, w, h, sage }: { hops: { f: number; y: number }[]; until: number; x: number; w: number; h: number; sage?: boolean }) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  if (frame < hops[0].f - 1 || frame > until + 6) return null
  let y = hops[0].y
  let kick = 0
  for (let i = 0; i < hops.length; i++) {
    const p = spring({ frame: frame - hops[i].f, fps, config: { damping: 13, mass: 0.5 } })
    if (i > 0) y += (hops[i].y - y) * p
    kick = Math.max(kick, Math.max(0, 1 - Math.abs(frame - hops[i].f - 2) / 4))
  }
  const show = spring({ frame: frame - hops[0].f, fps, config: { damping: 16, mass: 0.5 } })
  const out = interpolate(frame, [until, until + 6], [1, 0], easeIn)
  return <div style={{ position: 'absolute', left: `${x * 100}%`, top: `${y * 100}%`, width: `${w * 100}%`, height: `${h * 100}%`, borderRadius: 8, border: `3px solid ${sage ? C.sage : C.red}`, boxSizing: 'border-box', backgroundColor: sage ? 'rgba(79,122,94,0.1)' : 'rgba(236,60,50,0.07)', opacity: Math.min(1, show * 1.5) * out, transform: `scale(${1.12 - Math.min(1, show) * 0.12 + kick * 0.03})` }} />
}

/**
 * Recuadro rojo sobre una zona de la ventana (fracciones 0 a 1) que atenúa todo lo demás, también el
 * fondo que queda fuera de la ventana (el `marks` de AppShot solo atenúa la ventana, y si se ve su
 * borde queda una franja clara). Va como hijo de AppShot, con la cámara ya quieta en `cam`.
 */
function Foco({ from, to, cam, x, y, w, h }: { from: number; to: number; cam: { cx: number; cy: number; z: number }; x: number; y: number; w: number; h: number }) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  if (frame < from - 1 || frame > to + 6) return null
  // La misma deriva lenta que aplica la cámara de AppShot.
  const z = cam.z * (1 + Math.sin(frame / 70) * 0.006)
  const p = spring({ frame: frame - from, fps, config: { damping: 16, mass: 0.5 } })
  const out = interpolate(frame, [to, to + 6], [1, 0], easeIn)
  return (
    <div style={{ position: 'absolute', left: 960 + (x - cam.cx) * 1680 * z, top: 540 + (y - cam.cy) * 945 * z, width: w * 1680 * z, height: h * 945 * z, boxSizing: 'border-box', borderRadius: 8 * z, border: `5px solid ${C.red}`, boxShadow: `0 0 0 4000px rgba(21,23,24,${0.34 * Math.min(1, p) * out})`, opacity: Math.min(1, p * 1.5) * out, transform: `scale(${1.1 - Math.min(1, p) * 0.1})` }} />
  )
}

/* ── La venta de Diego F.: $5,000 en tres cuotas (las de la vista de cobros) ── */
const CUOTAS = [
  { n: 1, value: '$2,000', f: 0.4 },
  { n: 2, value: '$1,500', f: 0.3 },
  { n: 3, value: '$1,500', f: 0.3 },
]

/* ── Los recordatorios: cada closer y el cliente que le toca cobrar (columnas Closer y Cliente) ── */
const NOTIFS = [
  { who: 'Sofía T.', client: 'Ramiro S.' },
  { who: 'Laura M.', client: 'Diego F.' },
  { who: 'Andrés R.', client: 'Lucía B.' },
]

/* ── La cartera: 24 ventas; de cada una, sus cuotas, las pagadas y si tiene una vencida ── */
const TILES: [number, number, number][] = [
  [3, 2, 0], [2, 1, 0], [3, 3, 0], [3, 1, 1], [2, 2, 0], [3, 2, 0],
  [2, 1, 0], [3, 2, 0], [3, 1, 0], [2, 2, 0], [3, 2, 1], [3, 3, 0],
  [3, 2, 0], [3, 1, 0], [2, 1, 0], [3, 3, 0], [2, 1, 1], [3, 2, 0],
  [2, 2, 0], [3, 2, 0], [3, 1, 0], [3, 2, 0], [2, 1, 0], [3, 2, 0],
]
const TILE = { w: 150, h: 96, gx: 16, gy: 28 }

/* ── El riel de las finanzas: lo que la voz nombra y su cifra en la vista ── */
const RAIL_TOP = 812
const CHIPS: { label: string; value: string; w: number; enter: 'pop' | 'flip' | 'up'; sage?: boolean; meta?: boolean }[] = [
  { label: 'Ingresos', value: '$52,300', w: 344, enter: 'pop', sage: true },
  { label: 'Gastos', value: '$700', w: 256, enter: 'flip' },
  { label: 'Nómina', value: '$9,800', w: 300, enter: 'up' },
  { label: 'Publicidad', value: '$5,000', w: 400, enter: 'pop', meta: true },
  { label: 'Tu equipo', value: '$3,399', w: 316, enter: 'flip' },
]
const CHIP_GAP = 16
const chipLeft = (i: number) => CHIPS.slice(0, i).reduce((x, c) => x + c.w + CHIP_GAP, 0)
/** Cámara sobre «Bloqueado» en la vista de comisiones. */
const BLOQ = { cx: 0.8, cy: 0.3, z: 2.4 }
/** Filas de la tabla de nómina (fracciones de la ventana): seis personas y el total. */
const PAY_ROWS = [0.343, 0.4, 0.457, 0.514, 0.571, 0.628, 0.679]

export function C9({ words, dur }: BlockProps) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const ix = (word: string, nth = 0) => indexOf(words, word, nth)
  const cut = (a: number, b: number) => (a < 0 || b < 0 ? [] : words.slice(a, b + 1))
  const at = (word: string, nth = 0) => {
    const i = ix(word, nth)
    return i < 0 ? 0 : Math.round(words[i].start * fps)
  }

  /* ── Tiempos, todos tomados de la voz ── */
  const tSplit = at('cuotas')
  const tKnow = at('ya') - 8
  const tVenta = at('venta')
  const tNo = at('no')
  const tCobro = at('cobro')
  const tT1 = at('aqui') - 2
  const tCada = at('cada')
  const tCuota = at('cuota')
  const tTiene = at('tiene')
  const tSeg = at('seguimiento')
  const tEquipo = at('equipo')
  const tRec = at('recordatorios')
  const tCobrar = at('cobrar')
  const tClick = at('y')
  const tCartera = at('cartera')
  const tAcordado = at('acordado')
  const tEntro = at('entro')
  const tLas = at('las')
  const tCalculan = at('calculan')
  const tVenta2 = at('venta', 1)
  const tLiberan = at('liberan')
  const tPago = at('pago')
  const tT3 = at('dejas') - 5
  const tComis2 = at('comisiones', 1)
  const tSobre = at('sobre')
  const tNo2 = at('no', 1)
  const tT4 = at('y', 2) - 2
  const tFinanzas = at('finanzas')
  const tIngresos = at('ingresos')
  const tT5 = tIngresos - 9
  const tGastos = at('gastos')
  const tNomina = at('nomina')
  const tPubli = at('publicidad')
  const tLo3 = at('lo', 3)
  const tTeam = at('a', 1)
  const tWave = at('equipo', 1) + 12

  /* ── Escena 1 ── */
  const barIn = spring({ frame: frame + 14, fps, config: { damping: 14, mass: 0.7 } })
  const split = spring({ frame: frame - tSplit, fps, config: { damping: 11, mass: 0.6 } })
  const up = interpolate(frame, [tKnow, tKnow + 8], [0, 1], ease)
  const paid = interpolate(frame, [tCobro + 1, tCobro + 8], [0, 1], easeOut)
  const barTop = lerp(520, 116, up)
  const barH = lerp(300, 124, up)
  const gap = 24 * Math.max(0, split)
  const avail = 1680 - 2 * gap
  const inner = 32 * Math.min(1, Math.max(0, split))
  const wholeOut = interpolate(frame, [tSplit - 2, tSplit + 1], [0, 1], easeIn)
  const vS = spring({ frame: frame - (tVenta - 2), fps, config: { damping: 9, mass: 0.7 } })
  const bS = spring({ frame: frame - (tNo - 1), fps, config: { damping: 8, mass: 0.7 } })
  const slash = interpolate(frame, [tNo + 2, tNo + 6], [0, 1], easeOut)
  const ring = interpolate(frame, [tNo, tNo + 12], [0, 1], easeOut)
  const cS = interpolate(frame, [tCobro - 2, tCobro + 8], [0, 1], back)
  const ghostIn = interpolate(frame, [tKnow + 4, tKnow + 12], [0, 1], easeOut)
  const BADGE_Y = 589

  /* ── La ranura: del «≠» sale una línea que se abre ── */
  const lineGrow = interpolate(frame, [tT1 - 9, tT1 - 2], [0, 1], easeOut)
  const slit = interpolate(frame, [tT1 - 2, tT1 + 10], [0, 1], ease)
  const slitSide = 960 * (1 - slit)

  /* ── Escena 2 ── */
  const notifAt = [tRec - 2, tRec + 7, tRec + 16]
  const notifOut = interpolate(frame, [tCobrar - 4, tCobrar + 2], [0, 1], easeIn)
  const tagS = spring({ frame: frame - (tEquipo - 4), fps, config: { damping: 12, mass: 0.6 } })
  const tagOut = interpolate(frame, [tCobrar - 6, tCobrar], [0, 1], easeIn)

  /* ── El iris verde: el pago quedó registrado ── */
  const IRIS = { x: 1468, y: 806 }
  const irisIn = interpolate(frame, [tClick, tClick + 7], [0, 1], easeIn)
  const irisOut = interpolate(frame, [tClick + 8, tClick + 17], [0, 1], easeOut)
  const checkS = spring({ frame: frame - (tClick + 2), fps, config: { damping: 10, mass: 0.6 } })

  /* ── Escena 3 ── */
  const colB = (c: number) => interpolate(frame, [tAcordado - 1 + c * 1.5, tAcordado + 3 + c * 1.5], [0, 1], easeOut)
  const colC = (c: number) => interpolate(frame, [tEntro - 1 + c * 1.5, tEntro + 3 + c * 1.5], [0, 1], easeOut)
  const inS = spring({ frame: frame - (tEntro - 1), fps, config: { damping: 9, mass: 0.6 } })

  /* ── Escena 4 ── */
  const chipAt = [tCalculan - 2, tCalculan + 5, tCalculan + 12]
  const freeAt = [tLiberan, tPago]
  const tShake = tPago + 8
  const shake = Math.sin((frame - tShake) * 1.9) * 12 * Math.max(0, 1 - Math.abs(frame - tShake - 4) / 5)
  const grow = interpolate(frame, [tT3, tT3 + 9], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) })
  const veil = interpolate(frame, [tT3 + 8, tT3 + 15], [1, 0], easeOut)
  const salePunch = Math.max(0, 1 - Math.abs(frame - tVenta2 - 2) / 5) * 0.12
  // Geometría de la tarjeta de la venta y de sus cuotas (la ficha de comisión va debajo de cada una).
  const SALE = { left: GRID.marginX, top: 470, w: 1680, h: 280, pad: 36 }
  const pillAvail = SALE.w - 2 * SALE.pad - 2 * 20
  const pillX = (i: number) => SALE.left + SALE.pad + CUOTAS.slice(0, i).reduce((s, c) => s + c.f * pillAvail + 20, 0)
  const pillW = (i: number) => CUOTAS[i].f * pillAvail
  const CHIP_Y = 794
  const CHIP_H = 150

  /* ── El telón y el riel ── */
  const sheetUp = interpolate(frame, [tT4, tT4 + 12], [0, 1], ease)
  const sheetDown = interpolate(frame, [tT5, tT5 + 12], [0, 1], ease)
  const sheetTop = 1080 * (1 - sheetUp) + RAIL_TOP * sheetDown
  const chipAtF = [tIngresos - 1, tGastos - 1, tNomina - 1, tPubli - 1, tTeam]
  const payUp = interpolate(frame, [tLo3 - 4, tLo3 + 8], [0, 1], { ...clamp, easing: Easing.out(Easing.exp) })

  return (
    <AbsoluteFill style={{ fontFamily: FONT, backgroundColor: C.black }}>
      {/* ── 1 · Una venta no es un cobro ── */}
      <Scene from={-99} to={tT1 + 11} cut>
        <Impact strong={[tNo]}>
          <AbsoluteFill style={{ backgroundColor: C.black, color: '#fff' }}>
            <AbsoluteFill style={{ backgroundImage: DOTS_DARK, backgroundSize: '56px 56px', backgroundPosition: `${frame * 0.35}px ${frame * 0.22}px` }} />

            {/* El titular: entero desde el primer cuadro, se enciende con la voz */}
            <div style={{ position: 'absolute', left: GRID.marginX, top: GRID.marginY, opacity: 1 - Math.min(1, up * 1.6), transform: `translateY(${-up * 150}px)` }}>
              <Say words={cut(ix('si'), ix('vendes'))} ghost align="left" style={{ ...bold(TYPE.display, '-0.05em'), lineHeight: 1.08, flexWrap: 'nowrap' }} />
              <Say words={cut(ix('a'), ix('cuotas'))} ghost align="left" style={{ ...bold(TYPE.display, '-0.05em'), lineHeight: 1.08, flexWrap: 'nowrap' }} />
            </div>

            {/* La venta: una barra que se parte en tres cuotas */}
            <div style={{ position: 'absolute', left: 0, top: 0, opacity: Math.min(1, barIn * 1.4), transform: `translateY(${(1 - barIn) * 200}px)` }}>
              {CUOTAS.map((c, i) => {
                const left = GRID.marginX + CUOTAS.slice(0, i).reduce((s, k) => s + k.f * avail + gap, 0)
                const w = c.f * avail + (gap < 0.5 && i < 2 ? 1.5 : 0)
                const radius = i === 0 ? `32px ${inner}px ${inner}px 32px` : i === 2 ? `${inner}px 32px 32px ${inner}px` : `${inner}px`
                const isPaid = i === 0
                const bump = Math.max(0, 1 - Math.abs(frame - tSplit - 3 - i * 3) / 4) * 0.04
                const textColor = paid < 0.5 ? C.ink : isPaid ? '#fff' : PAPER.soft
                return (
                  <div key={c.n} style={{ position: 'absolute', left, top: barTop, width: w, height: barH, transform: `scale(${1 + bump + (isPaid ? Math.max(0, 1 - Math.abs(frame - tCobro - 4) / 5) * 0.05 : 0)})` }}>
                    <div style={{ position: 'absolute', inset: 0, borderRadius: radius, backgroundColor: '#fff', opacity: 1 - paid }} />
                    <div style={{ position: 'absolute', inset: 0, borderRadius: radius, boxSizing: 'border-box', opacity: paid, ...(isPaid ? { backgroundColor: C.sage } : { border: `4px dashed ${INK.mid}` }) }} />
                    {/* Grande: etiqueta arriba y cifra abajo */}
                    {up < 0.5 && frame >= tSplit && (
                      <div style={{ position: 'absolute', left: 40, top: 34, color: C.ink, opacity: 1 - Math.min(1, up * 2.5) }}>
                        <MaskUp from={tSplit + 2 + i * 3} style={{ ...bold(TYPE.label), color: INK.mid, lineHeight: 1.2, whiteSpace: 'nowrap' }}>Cuota {c.n}</MaskUp>
                        <MaskUp from={tSplit + 3 + i * 3} style={{ ...bold(100), lineHeight: 1.2, marginTop: 44, whiteSpace: 'nowrap' }}>{c.value}</MaskUp>
                      </div>
                    )}
                    {/* Pequeña: una sola línea */}
                    {up > 0.4 && (
                      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 34px', color: textColor, opacity: Math.min(1, Math.max(0, (up - 0.5) * 2.5)) }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 16, ...bold(TYPE.micro), whiteSpace: 'nowrap' }}>
                          {isPaid && frame >= tCobro + 2 && <Tick from={tCobro + 2} size={50} color="#fff0" />}
                          Cuota {c.n}
                        </span>
                        <span style={{ ...bold(62), whiteSpace: 'nowrap' }}>{c.value}</span>
                      </div>
                    )}
                  </div>
                )
              })}
              {/* Antes de partirse: la venta entera */}
              {wholeOut < 1 && (
                <div style={{ position: 'absolute', left: GRID.marginX + 44, top: barTop + 30, color: C.ink, opacity: 1 - wholeOut }}>
                  <div style={{ ...bold(TYPE.label, '0.08em'), textTransform: 'uppercase', color: INK.mid, whiteSpace: 'nowrap' }}>Una venta</div>
                  <div style={{ ...bold(170, '-0.05em'), lineHeight: 1.05, whiteSpace: 'nowrap' }}><Count from={-10} to={5000} prefix="$" frames={22} /></div>
                </div>
              )}
            </div>

            {/* «ya sabes que» */}
            <div style={{ position: 'absolute', left: GRID.marginX, top: 290 }}>
              <Say words={cut(ix('ya'), ix('que'))} align="left" style={{ ...bold(72), color: PAPER.mid, flexWrap: 'nowrap' }} />
            </div>

            {/* venta ≠ cobro */}
            <div style={{ position: 'absolute', left: GRID.marginX, top: 400, width: 1680, display: 'flex', justifyContent: 'space-between', ...bold(196, '-0.05em'), lineHeight: '210px', whiteSpace: 'nowrap', color: '#fff', opacity: 0.14 * ghostIn }}>
              <div style={{ width: 640, marginTop: 84, opacity: 1 - Math.min(1, vS * 1.6) }}>venta</div>
              <div style={{ width: 200, height: 200, marginTop: 89, borderRadius: '50%', border: '6px solid #fff', boxSizing: 'border-box', opacity: 1 - Math.min(1, bS * 2) }} />
              <div style={{ width: 640, marginTop: 84, opacity: 1 - Math.min(1, Math.max(0, cS) * 1.6) }}>cobro</div>
            </div>
            <div style={{ position: 'absolute', left: GRID.marginX, top: 400, width: 1680, display: 'flex', justifyContent: 'space-between' }}>
              <div style={{ width: 640 }}>
                <div style={{ height: 84 }}><Say words={cut(ix('una'), ix('una'))} align="left" style={{ ...bold(TYPE.body), color: PAPER.mid }} /></div>
                <div style={{ height: 210, ...bold(196, '-0.05em'), lineHeight: '210px', whiteSpace: 'nowrap', transformOrigin: 'left bottom', opacity: Math.min(1, vS * 1.6), transform: `scale(${1.7 - vS * 0.7}) rotate(${(1 - vS) * -5}deg)` }}>venta</div>
                <MaskUp from={tVenta + 5} style={{ ...bold(TYPE.headline), lineHeight: 1.2, whiteSpace: 'nowrap' }}><Count from={tVenta + 5} to={5000} prefix="$" frames={12} /></MaskUp>
              </div>
              <div style={{ width: 220, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <div style={{ height: 84 }} />
                <div style={{ height: 210, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
                  {ring > 0 && ring < 1 && <div style={{ position: 'absolute', width: 200, height: 200, borderRadius: '50%', border: `3px solid ${C.red}`, opacity: 1 - ring, transform: `scale(${0.6 + ring * 3.4})` }} />}
                  <div style={{ width: 200, height: 200, borderRadius: '50%', backgroundColor: C.red, position: 'relative', boxShadow: '0 0 60px rgba(236,60,50,0.55)', opacity: Math.min(1, bS * 2), transform: `scale(${2.6 - bS * 1.6}) rotate(${(1 - bS) * -25}deg)` }}>
                    <div style={{ position: 'absolute', left: 50, top: 70, width: 100, height: 20, borderRadius: 6, backgroundColor: '#fff' }} />
                    <div style={{ position: 'absolute', left: 50, top: 110, width: 100, height: 20, borderRadius: 6, backgroundColor: '#fff' }} />
                    <div style={{ position: 'absolute', left: 90, top: 30, width: 20, height: 140, borderRadius: 6, backgroundColor: '#fff', transformOrigin: '50% 100%', transform: `rotate(26deg) scaleY(${slash})`, boxShadow: `0 0 0 6px ${C.red}` }} />
                  </div>
                </div>
                <Say words={cut(ix('no'), ix('es'))} style={{ ...bold(60), color: PAPER.mid, lineHeight: 1.5, flexWrap: 'nowrap' }} />
              </div>
              <div style={{ width: 640 }}>
                <div style={{ height: 84 }}><Say words={cut(ix('un'), ix('un'))} align="left" style={{ ...bold(TYPE.body), color: PAPER.mid }} /></div>
                <div style={{ height: 210, ...bold(196, '-0.05em'), lineHeight: '210px', whiteSpace: 'nowrap', opacity: Math.min(1, Math.max(0, cS) * 1.6), transform: `translateX(${(1 - cS) * 520}px)` }}>cobro</div>
                <MaskUp from={tCobro + 4} style={{ ...bold(TYPE.headline), lineHeight: 1.2, whiteSpace: 'nowrap' }}>
                  <span style={{ display: 'inline-block', backgroundColor: C.sage, borderRadius: 22, padding: '0 28px', marginLeft: -6 }}><Count from={tCobro + 4} to={2000} prefix="$" frames={12} /></span>
                </MaskUp>
              </div>
            </div>
          </AbsoluteFill>
        </Impact>
      </Scene>

      {/* ── 2 · La cartera de cobros: seguimiento, recordatorios y el pago ── */}
      <AbsoluteFill style={{ clipPath: `inset(0 ${slitSide}px 0 ${slitSide}px)` }}>
        <Scene from={tT1 - 2} to={tClick + 12} cut>
          <AppShot
            id="cobros"
            hd
            until={tClick + 14}
            segs={[
              { from: tT1 - 2, start: 0.15 },
              { from: tT1 + 26, start: 1.15, rate: 0.3 },
              { from: tCobrar, start: 2.53 },
            ]}
            keys={[
              { f: tT1, cx: 0.5, cy: 0.4, z: 1.1 },
              { f: tCada + 3, cx: 0.672, cy: 0.45, z: 1.8 },
              { f: tEquipo, cx: 0.335, cy: 0.45, z: 1.9 },
              { f: tCobrar - 2, cx: 0.44, cy: 0.525, z: 1.85 },
            ]}
            marks={[{ from: tEquipo, to: tCobrar - 7, x: 0.166, y: 0.337, w: 0.05, h: 0.148 }]}
            inside={
              <>
                <Hopper x={0.495} w={0.33} h={0.0475} until={tEquipo - 7} hops={[{ f: tCuota, y: 0.34 }, { f: tTiene, y: 0.388 }, { f: tSeg, y: 0.436 }]} />
                <Cursor from={tCobrar + 5} to={tClick} x0={0.555} y0={0.585} x1={0.6} y1={0.674} />
              </>
            }
          >
            <Rotulo from={tT1 + 5} to={tEquipo - 7} enter="left">
              <Say words={cut(ix('aqui'), ix('cuota'))} ghost align="left" style={{ ...bold(TYPE.label), color: PAPER.mid, lineHeight: 1.2, flexWrap: 'nowrap' }} />
              <Say words={cut(ix('tiene'), ix('seguimiento'))} clean ghost align="left" style={{ ...bold(88), lineHeight: 1.12, flexWrap: 'nowrap' }} />
            </Rotulo>

            {/* «Tu equipo», sobre la columna de closers */}
            {frame >= tEquipo - 5 && tagOut < 1 && (
              <div style={{ position: 'absolute', left: 330, top: 176, backgroundColor: C.ink, color: '#fff', borderRadius: 999, padding: '14px 44px 18px', boxShadow: '0 20px 50px rgba(0,0,0,0.3)', opacity: Math.min(1, tagS * 1.6) * (1 - tagOut), transform: `translateY(${(1 - tagS) * -220 - tagOut * 40}px)` }}>
                <Say words={cut(ix('tu'), ix('equipo'))} cap align="left" style={{ ...bold(64), lineHeight: 1.2, flexWrap: 'nowrap' }} />
              </div>
            )}

            {/* Los recordatorios: la vista no los muestra, así que se dibujan */}
            {NOTIFS.map((n, i) => {
              const t0 = notifAt[i]
              if (frame < t0 - 1 || notifOut >= 1) return null
              const s = interpolate(frame, [t0, t0 + 10], [0, 1], back)
              const swing = Math.sin((frame - t0) * 1.1) * 16 * Math.max(0, 1 - (frame - t0) / 16)
              const leave = i === 1 ? `translate(${-notifOut * 420}px, ${notifOut * 40}px) scale(${1 + notifOut * 0.12})` : `translateX(${notifOut * 900}px)`
              return (
                <div key={n.who} style={{ position: 'absolute', left: 990, top: 196 + i * 196, width: 830, height: 172, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 28, padding: '0 34px', backgroundColor: '#fff', color: C.ink, borderRadius: 32, boxShadow: CARD_SHADOW, fontFamily: FONT, opacity: Math.min(1, Math.max(0, s) * 1.6) * (1 - notifOut), transform: i === 2 ? `${leave} translateY(${(1 - s) * 120}px) scale(${0.5 + s * 0.5})` : `${leave} translateX(${(1 - s) * 900}px) rotate(${(1 - s) * 4}deg)` }}>
                  <span style={{ position: 'relative', width: 108, height: 108, borderRadius: 26, backgroundColor: C.ivory, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>
                    <Bell size={66} swing={swing} />
                    <span style={{ position: 'absolute', top: -8, right: -8, width: 30, height: 30, borderRadius: '50%', backgroundColor: C.red, border: '4px solid #fff' }} />
                  </span>
                  <div>
                    <div style={{ ...bold(TYPE.micro), color: INK.mid, whiteSpace: 'nowrap' }}>Recordatorio · {n.who}</div>
                    <div style={{ ...bold(TYPE.label), marginTop: 2, whiteSpace: 'nowrap' }}>Cobrar a {n.client}</div>
                  </div>
                </div>
              )
            })}

            {/* La cuota que se cobra, junto al diálogo */}
            <Rotulo from={tCobrar + 3} to={tClick} enter="pop" style={{ left: 90, bottom: 'auto', top: 400, padding: '20px 36px 24px', transformOrigin: 'left center' }}>
              <div style={{ ...bold(TYPE.micro), color: PAPER.soft, whiteSpace: 'nowrap' }}>Cuota 2 de 3</div>
              <div style={{ ...bold(96), lineHeight: 1.1, whiteSpace: 'nowrap' }}>$1,500</div>
            </Rotulo>
          </AppShot>
        </Scene>
      </AbsoluteFill>

      {/* La línea roja que baja del «≠» y separa venta de cobro: se abre en ranura */}
      {lineGrow > 0 && slit < 1 && (
        <>
          <div style={{ position: 'absolute', top: 0, bottom: 0, left: slitSide - 8, width: 8, backgroundColor: C.red, transformOrigin: `50% ${BADGE_Y}px`, transform: `scaleY(${lineGrow})` }} />
          <div style={{ position: 'absolute', top: 0, bottom: 0, left: 1920 - slitSide, width: 8, backgroundColor: C.red, transformOrigin: `50% ${BADGE_Y}px`, transform: `scaleY(${lineGrow})` }} />
        </>
      )}

      {/* El iris verde: pago registrado */}
      {irisIn > 0 && irisOut < 1 && (
        <AbsoluteFill style={{ backgroundColor: C.sage, clipPath: `circle(${irisIn * 2300}px at ${IRIS.x}px ${IRIS.y}px)`, alignItems: 'center', justifyContent: 'center' }}>
          <svg width={360} height={360} viewBox="0 0 40 40" style={{ transform: `scale(${0.4 + checkS * 0.6})`, opacity: Math.min(1, checkS * 2) }}>
            <circle cx="20" cy="20" r="17" fill="none" stroke="#fff" strokeWidth="3" />
            <path d="M11.5 20.5 L17.5 26.5 L29 14.5" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - interpolate(frame, [tClick + 3, tClick + 8], [0, 1], easeOut)} />
          </svg>
        </AbsoluteFill>
      )}

      {/* ── 3 · La cartera completa: lo acordado contra lo que entró ── */}
      <AbsoluteFill style={{ clipPath: irisOut < 1 ? `circle(${irisOut * 1250}px at 960px 540px)` : undefined }}>
        <Scene from={tClick + 5} to={tLas + 8} cut>
          <Impact soft={[tEntro]}>
            <AbsoluteFill style={{ backgroundColor: C.black, color: '#fff' }}>
              <AbsoluteFill style={{ backgroundImage: DOTS_DARK, backgroundSize: '56px 56px', backgroundPosition: `${frame * 0.35}px ${frame * 0.22}px` }} />
              <div style={{ position: 'absolute', left: GRID.marginX, top: GRID.marginY }}>
                <Say words={cut(ix('y'), ix('ves'))} cap align="left" style={{ ...bold(80), color: PAPER.mid, lineHeight: 1.12, flexWrap: 'nowrap' }} />
                <Say words={cut(ix('tu', 2), ix('completa'))} clean ghost align="left" style={{ ...bold(TYPE.headline), lineHeight: 1.1, flexWrap: 'nowrap' }} />
              </div>

              {/* Las 24 ventas, cada una con sus cuotas */}
              <div style={{ position: 'absolute', left: GRID.marginX, top: 384 }}>
                {TILES.map(([n, p, late], k) => {
                  const col = k % 6
                  const row = Math.floor(k / 6)
                  const e = spring({ frame: frame - (tCartera - 11) - k * 0.9, fps, config: { damping: 13, mass: 0.5 } })
                  const b = colB(col)
                  const c = colC(col)
                  const bumpB = Math.max(0, 1 - Math.abs(frame - (tAcordado + 1 + col * 1.5)) / 3) * 0.07
                  return (
                    <div key={k} style={{ position: 'absolute', left: col * (TILE.w + TILE.gx), top: row * (TILE.h + TILE.gy), width: TILE.w, height: TILE.h, boxSizing: 'border-box', borderRadius: 18, backgroundColor: '#1B1D1F', border: '2px solid #34383B', padding: 12, display: 'flex', gap: 6, opacity: Math.min(1, e * 1.5), transform: `translateY(${(1 - e) * 60}px) scale(${0.6 + e * 0.4 + bumpB})` }}>
                      {Array.from({ length: n }, (_, j) => {
                        const isPaid = j < p
                        const isLate = late === 1 && j === p
                        return (
                          <div key={j} style={{ flex: 1, borderRadius: 8, position: 'relative', backgroundColor: '#5C605F' }}>
                            <div style={{ position: 'absolute', inset: 0, borderRadius: 8, backgroundColor: '#fff', opacity: b * (1 - c) }} />
                            <div style={{ position: 'absolute', inset: 0, borderRadius: 8, boxSizing: 'border-box', opacity: c, ...(isPaid ? { backgroundColor: C.sage } : { backgroundColor: '#1B1D1F', border: `3px solid ${isLate ? C.red : '#5C605F'}` }) }} />
                          </div>
                        )
                      })}
                    </div>
                  )
                })}
              </div>

              {/* Las dos cifras */}
              <div style={{ position: 'absolute', left: 1170, top: 372, width: 640 }}>
                <Say words={cut(ix('lo', 1), ix('acordado'))} cap align="left" style={{ ...bold(60), color: PAPER.mid, lineHeight: 1.2, flexWrap: 'nowrap' }} />
                <MaskUp from={tAcordado} style={{ ...bold(122, '-0.05em'), lineHeight: 1.14, whiteSpace: 'nowrap' }}><Count from={tAcordado} to={84500} prefix="$" frames={16} /></MaskUp>
                <Say words={cut(ix('contra'), ix('contra'))} align="left" style={{ ...bold(TYPE.label), color: INK.soft, lineHeight: 1.3, marginTop: 14 }} />
                <Say words={cut(ix('lo', 2), ix('entro'))} cap clean align="left" style={{ ...bold(60), color: PAPER.mid, lineHeight: 1.2, flexWrap: 'nowrap', marginTop: 6 }} />
                <div style={{ ...bold(122, '-0.05em'), lineHeight: 1.14, whiteSpace: 'nowrap', transformOrigin: 'left center', opacity: Math.min(1, inS * 1.6), transform: `translateY(${(1 - inS) * 46}px) scale(${1.1 - inS * 0.1})`, marginTop: 10 }}>
                  <span style={{ display: 'inline-block', backgroundColor: C.sage, borderRadius: 24, padding: '0 26px', marginLeft: -8 }}><Count from={tEntro - 1} to={52300} prefix="$" frames={14} /></span>
                </div>
              </div>
            </AbsoluteFill>
          </Impact>
        </Scene>
      </AbsoluteFill>

      {/* ── 4 · Las comisiones nacen con la venta y se liberan con el pago ── */}
      <Reveal at={tLas}>
        <Scene from={tLas - 6} to={tT3 + 9} cut>
          <AbsoluteFill style={{ backgroundColor: C.ivory, color: C.ink }}>
            <AbsoluteFill style={{ backgroundImage: DOTS_LIGHT, backgroundSize: '56px 56px', backgroundPosition: `${frame * 0.35}px ${frame * 0.22}px` }} />
            <div style={{ position: 'absolute', left: GRID.marginX, top: 64 }}>
              <Say words={cut(ix('las'), ix('comisiones'))} ghost align="left" style={{ ...bold(TYPE.headline), lineHeight: 1.1, flexWrap: 'nowrap' }} />
              <Say words={cut(ix('se'), ix('venta', 1))} align="left" style={{ ...bold(96, '-0.04em'), color: INK.mid, lineHeight: 1.14, flexWrap: 'nowrap' }} />
              <div style={{ display: 'flex', gap: '0 0.26em', ...bold(96, '-0.04em'), lineHeight: 1.14, color: INK.mid }}>
                <Say words={cut(ix('y', 1), ix('se', 1))} align="left" style={{ flexWrap: 'nowrap' }} />
                <Say words={cut(ix('liberan'), ix('liberan'))} align="left" style={{ color: C.sage }} />
                <Say words={cut(ix('con', 1), ix('pago'))} clean align="left" style={{ flexWrap: 'nowrap' }} />
              </div>
            </div>

            {/* La venta de Diego F. y sus tres cuotas */}
            <div style={{ position: 'absolute', left: SALE.left, top: SALE.top, width: SALE.w, height: SALE.h, boxSizing: 'border-box', borderRadius: 32, backgroundColor: '#fff', boxShadow: CARD_SHADOW, transform: `scale(${1 + salePunch * 0.25})` }}>
              <div style={{ position: 'absolute', left: SALE.pad, right: SALE.pad, top: 22, display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <span style={{ ...bold(TYPE.micro, '0.08em'), textTransform: 'uppercase', color: INK.mid, whiteSpace: 'nowrap' }}>Venta · Diego F.</span>
                <span style={{ ...bold(TYPE.label), whiteSpace: 'nowrap', transformOrigin: 'right center', transform: `scale(${1 + salePunch * 2.2})` }}>$5,000</span>
              </div>
            </div>
            {CUOTAS.map((c, i) => {
              const done = i < 2
              return (
                <div key={c.n} style={{ position: 'absolute', left: pillX(i), top: SALE.top + 94, width: pillW(i), height: 158, boxSizing: 'border-box', borderRadius: 24, padding: '16px 28px 0', ...(done ? { backgroundColor: C.ivory } : { border: `4px dashed ${C.line}`, padding: '12px 24px 0' }), color: done ? C.ink : INK.soft }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14, ...bold(TYPE.micro), color: done ? INK.mid : INK.soft, whiteSpace: 'nowrap' }}>
                    {done ? <Tick from={-99} size={44} /> : <span style={{ width: 40, height: 40, borderRadius: '50%', border: `4px dashed ${C.line}`, boxSizing: 'border-box', flex: 'none' }} />}
                    Cuota {c.n}
                  </div>
                  <div style={{ ...bold(66), lineHeight: 1.15, whiteSpace: 'nowrap' }}>{c.value}</div>
                </div>
              )
            })}

            {/* Una comisión por cuota: nace bloqueada y se libera cuando la cuota entra */}
            {CUOTAS.map((c, i) => {
              const t0 = chipAt[i]
              const s = spring({ frame: frame - t0, fps, config: { damping: 11, mass: 0.6 } })
              const free = i < 2 ? spring({ frame: frame - freeAt[i], fps, config: { damping: 10, mass: 0.6 } }) : 0
              const on = free > 0.5
              const line = interpolate(frame, [t0 - 2, t0 + 6], [0, 1], easeOut)
              const pulse = i < 2 ? interpolate(frame, [freeAt[i] - 6, freeAt[i]], [0, 1], easeIn) : 0
              const cx = pillX(i) + pillW(i) / 2
              const isLast = i === 2
              return (
                <div key={`c${c.n}`}>
                  <div style={{ position: 'absolute', left: cx - 3, top: SALE.top + SALE.h, width: 6, height: (CHIP_Y - SALE.top - 232) * line, borderRadius: 3, backgroundColor: on ? C.sage : C.line }} />
                  {pulse > 0 && pulse < 1 && <div style={{ position: 'absolute', left: cx - 13, top: SALE.top + SALE.h - 28 + pulse * (CHIP_Y - SALE.top - 204) - 13, width: 26, height: 26, borderRadius: '50%', backgroundColor: C.sage }} />}
                  {frame >= t0 - 1 && !(isLast && grow > 0) && (
                    <div style={{ position: 'absolute', left: pillX(i), top: CHIP_Y, width: pillW(i), height: CHIP_H, boxSizing: 'border-box', borderRadius: 28, backgroundColor: '#fff', boxShadow: on ? `0 0 0 5px ${C.sage}, ${CARD_SHADOW}` : CARD_SHADOW, display: 'flex', alignItems: 'center', gap: 16, padding: '0 18px', opacity: Math.min(1, s * 1.6), transform: isLast ? `translateX(${shake + (1 - s) * 420}px)` : `translateY(${(1 - s) * -70}px) scale(${0.6 + s * 0.4 + Math.max(0, free - 1) * 0.6})` }}>
                      <span style={{ width: 76, height: 76, borderRadius: 20, backgroundColor: on ? C.sage : C.ivory, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>
                        <Lock size={48} open={Math.min(1, Math.max(0, free))} color={on ? '#fff' : C.ink} hole={on ? C.sage : '#fff'} />
                      </span>
                      <div>
                        <div style={{ ...bold(TYPE.micro, '0.06em'), textTransform: 'uppercase', color: INK.mid, whiteSpace: 'nowrap' }}>Comisión</div>
                        <div style={{ ...bold(TYPE.label), color: on ? C.sage : C.ink, whiteSpace: 'nowrap', marginTop: -2 }}>{on ? 'Liberada' : 'Bloqueada'}</div>
                      </div>
                    </div>
                  )}
                </div>
              )
            })}

            {/* La que sigue bloqueada crece hasta volverse la vista */}
            {grow > 0 && (
              <div style={{ position: 'absolute', left: lerp(pillX(2), -120, grow), top: lerp(CHIP_Y, -120, grow), width: lerp(pillW(2), 2160, grow), height: lerp(CHIP_H, 1320, grow), borderRadius: lerp(28, 0, grow), backgroundColor: grow > 0.5 ? C.ivory : '#fff', boxShadow: CARD_SHADOW, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ transform: `scale(${1 + grow * 4})` }}><Lock size={62} /></div>
              </div>
            )}
          </AbsoluteFill>
        </Scene>
      </Reveal>

      {/* ── 5 · La vista de comisiones: lo bloqueado ── */}
      <Scene from={tT3 + 8} to={tT4 + 14} cut>
        <Impact hits={[tNo2]} tone="ivory">
          <AppShot
            id="comisiones"
            hd
            until={tT4 + 16}
            segs={[
              { from: tT3 + 8, start: 0.25 },
              { from: tT3 + 40, start: 1.35, rate: 0.5 },
            ]}
            keys={[
              { f: tT3 + 8, cx: 0.5, cy: 0.52, z: 1.12 },
              { f: tComis2, cx: 0.66, cy: 0.36, z: 1.75 },
              { f: tSobre + 2, ...BLOQ },
            ]}
            inside={(() => {
              const s = spring({ frame: frame - tNo2, fps, config: { damping: 9, mass: 0.6 } })
              if (frame < tNo2) return null
              return (
                <div style={{ position: 'absolute', left: '95.6%', top: '16.2%', width: 52, height: 52, marginLeft: -26, marginTop: -26, borderRadius: '50%', backgroundColor: C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 16px rgba(0,0,0,0.3)', opacity: Math.min(1, s * 2), transform: `scale(${2.2 - s * 1.2}) rotate(${(1 - s) * 30}deg)` }}>
                  <Lock size={32} color="#fff" hole={C.ink} />
                </div>
              )
            })()}
          >
            <Foco from={tNo2} to={tT4 + 20} cam={BLOQ} x={0.748} y={0.186} w={0.237} h={0.108} />
            <Rotulo from={tT3 + 10} to={tT4 + 2} enter="up">
              <Say words={cut(ix('dejas'), ix('comisiones', 1))} cap ghost align="left" style={{ ...bold(TYPE.label), color: PAPER.mid, lineHeight: 1.2, flexWrap: 'nowrap' }} />
              <Say words={cut(ix('sobre'), ix('dinero'))} ghost align="left" style={{ ...bold(88), lineHeight: 1.14, flexWrap: 'nowrap' }} />
              <Say words={cut(ix('que', 3), ix('entrado'))} clean ghost align="left" mark={['no', 'ha', 'entrado']} style={{ ...bold(88), lineHeight: 1.14, flexWrap: 'nowrap' }} />
            </Rotulo>
          </AppShot>
        </Impact>
        {veil > 0 && (
          <AbsoluteFill style={{ backgroundColor: C.ivory, opacity: veil, alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ transform: `scale(${5 + (1 - veil) * 2})` }}><Lock size={62} /></div>
          </AbsoluteFill>
        )}
      </Scene>

      {/* ── 7 · La vista de finanzas, sobre el riel: primero el resumen… ── */}
      <Scene from={tT5 - 8} to={tLo3 + 12} cut>
        <AppShot
          id="finanzas"
          hd
          until={tLo3 + 14}
          segs={[
            { from: tT5 - 8, start: 0.6 },
            { from: tGastos - 3, start: 1.8, rate: 0.1 },
          ]}
          keys={[
            { f: tT5 - 8, cx: 0.5, cy: 0.47, z: 1.12 },
            { f: tIngresos - 4, cx: 0.3, cy: 0.373, z: 1.7 },
            { f: tGastos - 2, cx: 0.7, cy: 0.815, z: 1.9 },
          ]}
          marks={[
            { from: tGastos, to: tNomina - 4, x: 0.506, y: 0.8, w: 0.479, h: 0.05 },
            { from: tNomina, to: tPubli - 4, x: 0.506, y: 0.632, w: 0.479, h: 0.05 },
            { from: tPubli, to: tLo3 - 9, x: 0.506, y: 0.688, w: 0.479, h: 0.05 },
          ]}
          inside={<Hopper sage x={0.015} w={0.135} h={0.08} until={tGastos - 8} hops={[{ f: tIngresos, y: 0.193 }]} />}
        />
      </Scene>

      {/* …y la pestaña de nómina, que sube desde detrás del riel */}
      {frame >= tLo3 - 4 && (
        <AbsoluteFill style={{ transform: `translateY(${(1 - payUp) * (RAIL_TOP + 20)}px)`, boxShadow: '0 -24px 60px rgba(21,23,24,0.28)' }}>
          <Scene from={tLo3 - 4} to={dur + 400} cut>
            <AppShot
              id="finanzas"
              hd
              until={dur + 400}
              segs={[
                { from: tLo3 - 4, start: 6.9 },
                { from: tLo3 + 29, start: 8.0, rate: 0.25 },
              ]}
              keys={[{ f: tLo3 - 4, cx: 0.41, cy: 0.58, z: 1.4 }]}
              inside={<Hopper x={0.012} w={0.795} h={0.05} until={dur + 400} hops={PAY_ROWS.map((y, k) => ({ f: k < 6 ? tLo3 + 8 + k * 2.5 : tTeam + 5, y }))} />}
            />
          </Scene>
        </AbsoluteFill>
      )}

      {/* ── 6 · El telón: «Y gestionas todas las finanzas», y luego el riel ── */}
      {frame >= tT4 - 1 && (
        <div style={{ position: 'absolute', left: 0, top: sheetTop, width: 1920, height: 1080, overflow: 'hidden', backgroundColor: C.black, color: '#fff', boxShadow: '0 -24px 60px rgba(0,0,0,0.35)' }}>
          <div style={{ position: 'absolute', inset: 0, backgroundImage: DOTS_DARK, backgroundSize: '56px 56px', backgroundPosition: `${frame * 0.35}px ${frame * 0.22}px` }} />
          <div style={{ position: 'absolute', left: GRID.marginX, top: 250, opacity: 1 - sheetDown, transform: `scale(${1 + Math.max(0, 1 - Math.abs(frame - tFinanzas - 3) / 6) * 0.03})`, transformOrigin: 'left center' }}>
            <Say words={cut(ix('y', 2), ix('gestionas'))} cap align="left" style={{ ...bold(88), color: PAPER.mid, lineHeight: 1.2, flexWrap: 'nowrap' }} />
            <Say words={cut(ix('todas'), ix('finanzas'))} clean ghost align="left" style={{ ...bold(168, '-0.05em'), lineHeight: 1.1, flexWrap: 'nowrap' }} />
          </div>
          {/* El riel: cinco casillas que se llenan con lo que la voz nombra */}
          <div style={{ position: 'absolute', left: GRID.marginX, top: RAIL_TOP + 36 - sheetTop }}>
            {CHIPS.map((c, i) => {
              const slot = interpolate(frame, [tT4 + 14 + i * 3, tT4 + 22 + i * 3], [0, 1], easeOut)
              const t0 = chipAtF[i]
              const s = spring({ frame: frame - t0, fps, config: { damping: 11, mass: 0.6 } })
              const wave = Math.max(0, 1 - Math.abs(frame - (tWave + i * 2)) / 3) * 0.07
              const move = c.enter === 'pop' ? `scale(${0.4 + s * 0.6})` : c.enter === 'flip' ? `perspective(900px) rotateX(${(1 - Math.min(1, s)) * -90}deg)` : `translateY(${(1 - s) * 200}px)`
              return (
                <div key={c.label} style={{ position: 'absolute', left: chipLeft(i), top: 0, width: c.w, height: 196 }}>
                  <div style={{ position: 'absolute', inset: 0, borderRadius: 28, border: `3px dashed ${INK.soft}`, boxSizing: 'border-box', padding: '25px 21px 0', opacity: slot * 0.6, transform: `translateY(${(1 - slot) * 40}px) scale(${0.9 + slot * 0.1})` }}>
                    <div style={{ ...bold(TYPE.micro), color: PAPER.soft, whiteSpace: 'nowrap', opacity: 0.55 }}>{c.label}</div>
                  </div>
                  {frame >= t0 - 1 && (
                    <div style={{ position: 'absolute', inset: 0, borderRadius: 28, backgroundColor: '#fff', color: C.ink, boxSizing: 'border-box', padding: '28px 24px 0', boxShadow: '0 14px 40px rgba(0,0,0,0.5)', transformOrigin: 'center bottom', opacity: Math.min(1, s * 1.6), transform: `${move} scale(${1 + wave})` }}>
                      <div style={{ ...bold(TYPE.micro), color: INK.mid, whiteSpace: 'nowrap' }}>{c.label}</div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 14, ...bold(62), color: c.sage ? C.sage : C.ink, whiteSpace: 'nowrap', marginTop: 8 }}>
                        {c.value}
                        {c.meta && <MetaLogo size={52} />}
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* ── Sonido ── */}
      <Sfx at={1} name="pop" volume={0.2} pitch={0.94} />
      <Sfx at={tSplit} name="click" volume={0.4} />
      {CUOTAS.map((c, i) => <Sfx key={`q${c.n}`} at={tSplit + 2 + i * 3} name="pop" volume={0.22} pitch={1 + i * 0.06} />)}
      <Sfx at={tVenta - 1} name="pop" volume={0.24} pitch={0.9} />
      <Sfx at={tNo - 12} name="riser" volume={0.16} />
      <Sfx at={tNo + 2} name="click" volume={0.4} />
      <Sfx at={tCobro} name="pop" volume={0.24} pitch={1.06} />
      <Sfx at={tCobro + 5} name="ding" volume={0.2} />
      <Sfx at={tT1 - 6} name="whoosh" volume={0.14} />
      {[tCuota, tTiene, tSeg].map((f, i) => <Sfx key={`h${f}`} at={f} name="click" volume={0.22} pitch={1 + i * 0.07} />)}
      <Sfx at={tEquipo - 3} name="pop" volume={0.2} />
      {notifAt.map((f, i) => <Sfx key={`n${f}`} at={f + 2} name="pop" volume={0.23} pitch={1 + i * 0.06} />)}
      <Sfx at={tCobrar - 1} name="click" volume={0.3} />
      <Sfx at={tClick} name="click" volume={0.45} />
      <Sfx at={tClick + 2} name="ding" volume={0.22} />
      <Sfx at={tClick + 3} name="whoosh" volume={0.12} />
      {Array.from({ length: 7 }, (_, k) => <Sfx key={`t${k}`} at={tCartera - 10 + k * 3} name="click" volume={0.07} />)}
      <Sfx at={tAcordado} name="pop" volume={0.24} />
      <Sfx at={tEntro + 1} name="ding" volume={0.18} />
      {chipAt.map((f, i) => <Sfx key={`k${f}`} at={f + 1} name="pop" volume={0.22} pitch={1 + i * 0.06} />)}
      {freeAt.map((f, i) => <Sfx key={`f${f}`} at={f} name="ding" volume={0.18} pitch={1 + i * 0.12} />)}
      <Sfx at={tShake} name="click" volume={0.35} />
      <Sfx at={tT3} name="whoosh" volume={0.14} />
      <Sfx at={tT4 - 2} name="whoosh" volume={0.16} />
      <Sfx at={tFinanzas + 1} name="pop" volume={0.24} pitch={0.9} />
      <Sfx at={tT5 - 2} name="whoosh" volume={0.12} />
      {chipAtF.map((f, i) => <Sfx key={`c${f}`} at={f + 1} name="pop" volume={0.23} pitch={1 + i * 0.06} />)}
      <Sfx at={tIngresos + 2} name="ding" volume={0.18} />
      <Sfx at={tLo3 - 5} name="whoosh" volume={0.1} />
      {[0, 2, 4].map(k => <Sfx key={`p${k}`} at={Math.round(tLo3 + 8 + k * 2.5)} name="click" volume={0.08} />)}
    </AbsoluteFill>
  )
}
