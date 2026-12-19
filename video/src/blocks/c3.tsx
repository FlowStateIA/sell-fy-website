import type { CSSProperties, ReactNode } from 'react'
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion'

import { AppShot, Backdrop, Count, Impact, MaskUp, Say, Scene, Sfx, Wipe, clamp, range, useAt, type BlockProps } from '../kit'
import { ExcelLogo, GoogleMeetLogo, LogoTile, MetaLogo, StripeLogo } from '../logos'
import { C, FONT, GRID, INK, PAPER, TYPE } from '../theme'

/**
 * C3 · Los datos, conectados. Cuatro escenas y cuatro transiciones distintas:
 *  1. «Empecemos por los datos»: el titular y una pila de tres fichas en blanco.
 *     Un iris marfil nace del marcador de «datos».
 *  2. Dispersos: la pila revienta y cada ficha se enciende cuando la voz la
 *     nombra (qué dato es y dónde vive). Al final las traga la ventana de la app.
 *  3. El recorrido de un lead en la app: la cámara baja con los pasos, recorre
 *     el embudo etapa por etapa y vuelve a los cuatro datos que la voz nombra.
 *     Sale con el único barrido rojo del bloque.
 *  4. Conectados: las piezas se unen con curvas rojas en SellNode, y esa ficha
 *     se vuelve el número: uno solo, el mismo para todos.
 * Rojo: «datos», «dispersos», las curvas y «conectados». Salvia: el dinero que sí entró.
 * Las cifras son las de la vista Recorrido (content/adsPanels.ts).
 */

const ease = { ...clamp, easing: Easing.inOut(Easing.cubic) }
const easeOut = { ...clamp, easing: Easing.out(Easing.cubic) }
const easeIn = { ...clamp, easing: Easing.in(Easing.cubic) }
const back = { ...clamp, easing: Easing.out(Easing.back(1.4)) }
const bold = (size: number, tracking = size >= 104 ? '-0.045em' : '-0.03em'): CSSProperties => ({ fontSize: size, fontWeight: 700, letterSpacing: tracking })
const CARD_SHADOW = '0 2px 6px rgba(21,23,24,0.06), 0 36px 80px rgba(21,23,24,0.14)'
const TAG_SHADOW = '0 2px 6px rgba(21,23,24,0.2), 0 36px 80px rgba(21,23,24,0.34)'
const DARK_CHIP: CSSProperties = { backgroundColor: '#1B1D1F', border: '2px solid #34383B', boxSizing: 'border-box' }

/* ─────────────── Piezas ─────────────── */

/** Una app de formularios cualquiera (no es una marca): una hoja con sus campos, que se dibuja sola. */
function FormGlyph({ size = 22, p = 1 }: { size?: number; p?: number }) {
  const paths = ['M6 3h12a1.500 1.500 0 0 1 1.500 1.500v15a1.500 1.500 0 0 1-1.500 1.500H6a1.500 1.500 0 0 1-1.500-1.500v-15A1.500 1.500 0 0 1 6 3z', 'M8.200 8h7.600', 'M8.200 12h7.600', 'M8.200 16h4.200']
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden style={{ flex: 'none' }}>
      {paths.map((d, i) => (
        <path key={i} d={d} fill="none" stroke={C.ink} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} />
      ))}
    </svg>
  )
}

/** Los tres datos sueltos: cómo se llama cada uno y dónde vive hoy. */
const DATA = [
  { word: 'Registros', tool: 'Formularios', say: 'registros', logoSay: 'app', toolSay: 'formularios' },
  { word: 'Ventas', tool: 'Checkout', say: 'ventas', logoSay: 'checkout', toolSay: 'checkout' },
  { word: 'Cobros', tool: 'Excel', say: 'cobros', logoSay: 'excel', toolSay: 'excel' },
]
const CARD_W = 620
const CARD_H = 340
const PILE_AT = { x: 1360, y: 668 }
const PILE = [{ x: -48, y: 36, r: -7 }, { x: 38, y: -18, r: 5 }, { x: -4, y: 2, r: -1.5 }]
const SLOT = [{ x: 440, y: 492, r: -4 }, { x: 990, y: 812, r: 3 }, { x: 1482, y: 486, r: -2.5 }]

/**
 * Ficha de un dato. Nace en blanco (solo barras grises); cuando la voz lo
 * nombra entra la palabra, y cuando nombra dónde vive, el logo y el nombre.
 * Cada una entra distinto. `dark`: la versión apagada de la primera escena.
 */
function DataCard({ i, dark, wordAt = 1e7, logoAt = 1e7, toolAt = 1e7, shine }: { i: number; dark?: boolean; wordAt?: number; logoAt?: number; toolAt?: number; shine?: number }) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const d = DATA[i]
  const lit = spring({ frame: frame - wordAt, fps, config: { damping: 11, mass: 0.6 } })
  const pulse = Math.max(0, 1 - Math.abs(frame - wordAt - 3) / 6) * 0.06
  const slide = interpolate(frame, [wordAt, wordAt + 9], [0, 1], back)
  const logo = spring({ frame: frame - logoAt, fps, config: { damping: 9, mass: 0.5 } })
  const draw = interpolate(frame, [logoAt, logoAt + 10], [0, 1], easeOut)
  const name = interpolate(frame, [toolAt, toolAt + 8], [0, 1], easeOut)
  const bar = dark ? '#5E6468' : C.line
  const word: CSSProperties = { ...bold(96, '-0.045em'), lineHeight: 1.14, whiteSpace: 'nowrap' }
  return (
    <div style={{ position: 'relative', overflow: 'hidden', width: CARD_W, height: CARD_H, borderRadius: 32, boxSizing: 'border-box', padding: '34px 44px 40px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', backgroundColor: dark ? '#24282B' : '#fff', border: dark ? '2px solid #50565A' : 'none', boxShadow: dark ? '0 30px 60px rgba(0,0,0,0.5)' : CARD_SHADOW, color: C.ink, fontFamily: FONT, transform: `scale(${1 + pulse})` }}>
      {shine !== undefined && <div style={{ position: 'absolute', top: 0, bottom: 0, left: `${shine}%`, width: '24%', background: 'linear-gradient(100deg, transparent, rgba(255,255,255,0.13), transparent)', transform: 'skewX(-18deg)' }} />}
      {/* Qué dato es */}
      <div style={{ position: 'relative', height: 110 }}>
        <div style={{ position: 'absolute', left: 0, top: 38, width: 340, height: 34, borderRadius: 16, backgroundColor: bar, opacity: 1 - Math.min(1, lit * 2) }} />
        {frame >= wordAt && i === 0 && <MaskUp from={wordAt} style={word}>{d.word}</MaskUp>}
        {frame >= wordAt && i === 1 && <div style={{ ...word, opacity: Math.min(1, Math.max(0, slide) * 1.6), transform: `translateX(${(1 - slide) * -200}px)` }}>{d.word}</div>}
        {frame >= wordAt && i === 2 && <div style={{ ...word, transformOrigin: 'left center', opacity: Math.min(1, lit * 1.6), transform: `scale(${1.5 - lit * 0.5})` }}>{d.word}</div>}
      </div>
      {/* Dónde vive */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 24, height: 104 }}>
        <span style={{ width: 104, height: 104, borderRadius: 25, backgroundColor: dark ? '#303538' : C.ivory, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none', overflow: 'hidden' }}>
          {frame >= logoAt && i === 0 && <FormGlyph size={70} p={draw} />}
          {frame >= logoAt && i === 1 && <span style={{ display: 'inline-flex', transform: `scale(${logo}) rotate(${(1 - Math.min(1, logo)) * -90}deg)` }}><StripeLogo size={66} /></span>}
          {frame >= logoAt && i === 2 && <span style={{ display: 'inline-flex', transform: `translateY(${(1 - logo) * -120}px)` }}><ExcelLogo size={66} /></span>}
        </span>
        <div style={{ position: 'relative', flex: 1, height: 70 }}>
          <div style={{ position: 'absolute', left: 0, top: 22, width: 230, height: 26, borderRadius: 13, backgroundColor: bar, opacity: 1 - name }} />
          {frame >= toolAt && i !== 1 && <div style={{ ...bold(TYPE.label), color: INK.mid, lineHeight: '70px', whiteSpace: 'nowrap', opacity: name, transform: `translateX(${(1 - name) * 70}px)` }}>{d.tool}</div>}
          {frame >= toolAt && i === 1 && <MaskUp from={toolAt} style={{ ...bold(TYPE.label), color: INK.mid, lineHeight: '70px', whiteSpace: 'nowrap' }}>{d.tool}</MaskUp>}
        </div>
      </div>
    </div>
  )
}

/** Rótulo sobre la vista: tarjeta de tinta (o salvia, para el dinero que entró) que entra cada vez de un modo. */
function Tag({ from, to, top, enter, tone = 'ink', width = 680, children }: { from: number; to: number; top: number; enter: 'right' | 'up' | 'punch' | 'down'; tone?: 'ink' | 'sage'; width?: number; children: ReactNode }) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  if (frame < from - 1 || frame > to + 7) return null
  const p = spring({ frame: frame - from, fps, config: { damping: 12, mass: 0.6 } })
  const s = interpolate(frame, [from, from + 10], [0, 1], back)
  const out = interpolate(frame, [to, to + 6], [0, 1], easeIn)
  const move = enter === 'right' ? `translateX(${(1 - s) * 340}px)` : enter === 'up' ? `translateY(${(1 - p) * 170}px)` : enter === 'down' ? `translateY(${(1 - p) * -170}px)` : `scale(${0.5 + p * 0.5})`
  const show = enter === 'right' ? Math.max(0, s) : p
  return (
    <div style={{ position: 'absolute', right: 70, top, width, boxSizing: 'border-box', backgroundColor: tone === 'sage' ? C.sage : C.ink, color: '#fff', borderRadius: 32, padding: '28px 40px 34px', boxShadow: TAG_SHADOW, fontFamily: FONT, opacity: Math.min(1, show * 1.6) * (1 - out), transform: `translateY(${-out * 50}px) ${move}` }}>
      {children}
    </div>
  )
}

/** Cabecera de un rótulo: la pregunta de la voz en pequeño y el logo de donde sale el dato. */
function TagLabel({ children, logo, tone = 'ink' }: { children: ReactNode; logo?: ReactNode; tone?: 'ink' | 'sage' }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 72, marginBottom: 6 }}>
      <span style={{ ...bold(TYPE.micro, '0.08em'), textTransform: 'uppercase', color: tone === 'sage' ? '#fff' : PAPER.soft, whiteSpace: 'nowrap' }}>{children}</span>
      {logo && <LogoTile size={72}>{logo}</LogoTile>}
    </div>
  )
}

/** Las seis etapas del embudo de la vista: dónde está cada fila (en fracciones de la ventana) y su cifra. */
const STAGES = [
  { name: 'Registros', value: '1,042', y: 0.31, h: 0.068 },
  { name: 'En clase', value: '486', y: 0.393, h: 0.068 },
  { name: 'Agendaron', value: '58', y: 0.477, h: 0.068 },
  { name: 'Asistieron', value: '44', y: 0.56, h: 0.068 },
  { name: 'Ventas', value: '11', y: 0.643, h: 0.068 },
  { name: 'Cobrado', value: '$24,900', y: 0.7185, h: 0.0815 },
]

/** Recuadro que baja por el embudo, etapa por etapa, con la cifra de cada una en grande. Va dentro de la ventana. */
function Scanner({ hops, to }: { hops: number[]; to: number }) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  if (frame < hops[0] - 1 || frame > to + 7) return null
  const show = spring({ frame: frame - hops[0], fps, config: { damping: 16, mass: 0.5 } }) * interpolate(frame, [to, to + 6], [1, 0], easeIn)
  let y = STAGES[0].y
  let h = STAGES[0].h
  for (let k = 1; k < STAGES.length; k++) {
    const p = interpolate(frame, [hops[k] - 1, hops[k] + 4], [0, 1], { ...clamp, easing: Easing.out(Easing.exp) })
    y += (STAGES[k].y - STAGES[k - 1].y) * p
    h += (STAGES[k].h - STAGES[k - 1].h) * p
  }
  const cur = Math.max(0, hops.filter(f => frame >= f).length - 1)
  const paid = cur === STAGES.length - 1
  const tick = Math.max(0, 1 - (frame - hops[cur]) / 5)
  return (
    <div style={{ position: 'absolute', left: '48.3%', width: '50%', top: `${y * 100}%`, height: `${h * 100}%`, borderRadius: 10, border: `3px solid ${paid ? C.sage : C.red}`, boxSizing: 'border-box', boxShadow: `0 0 0 4000px rgba(21,23,24,${0.34 * Math.min(1, show)})`, opacity: Math.min(1, show * 1.5) }}>
      <div style={{ position: 'absolute', right: 8, top: '50%', display: 'flex', alignItems: 'baseline', gap: 16, backgroundColor: paid ? C.sage : C.ink, color: '#fff', borderRadius: 18, padding: '6px 22px 8px', boxShadow: '0 14px 30px rgba(21,23,24,0.3)', fontFamily: FONT, whiteSpace: 'nowrap', transformOrigin: 'right center', transform: `translateY(-50%) scale(${1 + tick * (paid ? 0.22 : 0.1)})` }}>
        <span style={{ ...bold(31, '0.06em'), textTransform: 'uppercase', color: paid ? '#fff' : PAPER.soft }}>{STAGES[cur].name}</span>
        <span style={{ ...bold(paid ? 52 : 44), fontVariantNumeric: 'tabular-nums' }}>{STAGES[cur].value}</span>
      </div>
    </div>
  )
}

/** Recuadro que resalta una fila de la vista y atenúa el resto. Rojo por defecto; salvia para el dinero que entró. */
type RowMark = { from: number; to: number; x: number; y: number; w: number; h: number; tone?: 'red' | 'sage' }

/** Las marcas van dentro de la ventana y encima del parche de `Cover`, para que la atenuación también lo cubra. */
function Marks({ marks }: { marks: RowMark[] }) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  return (
    <>
      {marks.map((m, i) => {
        if (frame < m.from - 2 || frame > m.to + 6) return null
        const p = spring({ frame: frame - m.from, fps, config: { damping: 16, mass: 0.5 } })
        const out = interpolate(frame, [m.to, m.to + 6], [1, 0], easeIn)
        return (
          <div key={i} style={{ position: 'absolute', left: `${m.x * 100}%`, top: `${m.y * 100}%`, width: `${m.w * 100}%`, height: `${m.h * 100}%`, borderRadius: 8, border: `3.2px solid ${m.tone === 'sage' ? C.sage : C.red}`, boxShadow: `0 0 0 4000px rgba(21,23,24,${0.34 * Math.min(1, p) * out})`, opacity: Math.min(1, p * 1.5) * out, transform: `scale(${1.1 - Math.min(1, p) * 0.1})` }} />
        )
      })}
    </>
  )
}

/**
 * El renglón del paso «Registro» trae la dirección de la demo (resto de
 * «Academia Norte» y `sell-fy.app`). Un parche opaco del color de la fila lo
 * tapa y deja solo la parte neutra del renglón, con la letra de la vista.
 * `on`: cuadro en que el paso se enciende; `off`: cuadro en que deja de ser el paso activo.
 */
function Cover({ on, off }: { on: number; off: number }) {
  const frame = useCurrentFrame()
  const lit = interpolate(frame, [on, on + 2], [0, 1], easeOut)
  const active = lit * (1 - interpolate(frame, [off, off + 2], [0, 1], easeOut))
  const bg = [252 - 7 * active, 252 - 7 * active, 249 - 7 * active].map(Math.round)
  const ink = [193 - 78 * lit, 193 - 78 * lit, 190 - 78 * lit].map(Math.round)
  return (
    <div style={{ position: 'absolute', left: '5.15%', top: '42.5%', width: '23.4%', height: '2.45%', boxSizing: 'border-box', paddingLeft: 4.6, backgroundColor: `rgb(${bg.join(',')})`, color: `rgb(${ink.join(',')})`, fontFamily: FONT, fontSize: 12, fontWeight: 400, lineHeight: '23.1px', whiteSpace: 'nowrap', overflow: 'hidden' }}>
      Encuesta completa
    </div>
  )
}

/** Las piezas del proceso, que hoy viven cada una por su lado. */
const CHAIN: { label: string; logo: ReactNode }[] = [
  { label: 'Anuncios', logo: <MetaLogo size={44} /> },
  { label: 'Registros', logo: <FormGlyph size={46} /> },
  { label: 'Llamadas', logo: <GoogleMeetLogo size={46} /> },
  { label: 'Ventas', logo: <StripeLogo size={44} /> },
  { label: 'Cobros', logo: <ExcelLogo size={44} /> },
]
const CHIP = { x: GRID.marginX, w: 540, h: 108, top: 306, step: 128 }
const HUB = { x: 1110, y: 496, w: 690, h: 240 }
const NUM = { x: GRID.marginX, y: 286, w: 1090, h: 400 }
const ROLES = ['Marketing', 'Ventas', 'Finanzas']
const ROLE = { x: 1320, w: 480, h: 112, ys: [346, 486, 626] }

type Pt = [number, number]
const bez = (t: number, a: Pt, b: Pt, c: Pt, d: Pt): Pt => {
  const u = 1 - t
  return [u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0], u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]]
}

export function C3({ words, dur }: BlockProps) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const at = useAt(words)
  const logoInk = staticFile('brand/sellnode-logo.svg')
  const logoPaper = staticFile('brand/sellnode-logo-inversa.svg')

  /* ── Tiempos, todos tomados de la voz ── */
  const tDatos = at('datos')
  const tLoose = at('hoy') - 2
  const tBurst = at('dispersos') - 2
  const wordAt = DATA.map(d => at(d.say) - 2)
  const logoAt = DATA.map(d => at(d.logoSay) - 2)
  const toolAt = DATA.map(d => at(d.toolSay) - 2)
  const tSuck = at('sellnode') - 8
  // La ventana empieza a crecer con el tirón de las fichas: así no queda un cuadro vacío entre las dos.
  const tShot = tSuck
  const tLead = at('sigue') + 4
  const tCas = at('primer')
  const tCob = at('pago')
  const tFunnel = at('mide') - 4
  const tScan = at('mide') + 2
  const hops = [0, 7, 14, 21, 27, 33].map(k => tScan + k)
  const tAd = at('de', 1)
  const tCall = at('a', 1) - 1
  const tCloser = at('quien') - 1
  const tPaid = at('cuanto') - 2
  const tPago = at('pago', 1)
  const tJoin = at('todo') - 4
  // El corte va un cuadro después del centro del barrido: ahí la barra tapa todo el cuadro.
  const tCut = tJoin + 1
  const chipAt = CHAIN.map((_, i) => tJoin + 4 + i * 4)
  const tDraw = at('proceso')
  const tLink = at('conectados')
  const tOne = at('un', 1) - 3
  const tNum = at('numero')
  const roleAt = [at('mismo') - 2, at('para') - 2, at('todos') - 2]
  const tAll = at('todos') + 5

  /* ── La captura: el anuncio queda encendido hasta «primer clic» y de ahí los pasos caen en cascada hasta «pago» ── */
  const STEP_T = [1.17, 2.35, 3.5, 4.68, 5.83, 7.0]
  const casRate = (7.02 - 1.08) / ((tCob - tCas) / fps)
  const stepAt = STEP_T.map(t => Math.round(tCas + ((t - 1.08) / casRate) * fps))

  /* ── Escenas 1 y 2: la pila y las fichas ── */
  const iris = interpolate(frame, [tLoose - 2, tLoose + 10], [0, 1], ease)
  const IRIS = { x: 660, y: 322 }
  const fan = spring({ frame: frame - tDatos, fps, config: { damping: 9, mass: 0.6 } })
  const suck = interpolate(frame, [tSuck, tSuck + 10], [0, 1], easeIn)
  const drift = interpolate(frame, [tBurst, tSuck], [0, 0.045], { ...clamp, easing: Easing.out(Easing.quad) })
  const pose = (i: number) => {
    const land = spring({ frame: frame + [24, 13, -2][i], fps, config: { damping: 13, mass: 0.7 } })
    const bob = Math.sin((frame + i * 40) / 22) * 7
    const px = PILE_AT.x + PILE[i].x * (1 + fan * 0.45)
    const py = PILE_AT.y + PILE[i].y * (1 + fan * 0.45) - (1 - land) * 460
    const pr = PILE[i].r * (1 + fan * 0.5)
    const b = spring({ frame: frame - tBurst - i, fps, config: { damping: 10, mass: 0.7 } })
    let sx = SLOT[i].x + (SLOT[i].x - 960) * drift
    let sy = SLOT[i].y + (SLOT[i].y - 600) * drift
    // Cada ficha que se enciende empuja un poco a las otras: cada dato por su lado.
    wordAt.forEach((f, j) => {
      if (j === i) return
      const k = Math.max(0, 1 - Math.abs(frame - f - 4) / 9)
      const dx = SLOT[i].x - SLOT[j].x
      const dy = SLOT[i].y - SLOT[j].y
      const n = Math.hypot(dx, dy)
      sx += (dx / n) * k * 18
      sy += (dy / n) * k * 18
    })
    const x = px + (sx - px) * b
    const y = py + (sy - py) * b + bob
    const r = pr + (SLOT[i].r - pr) * b + Math.sin((frame + i * 31) / 29) * 0.8
    return { x: x + (960 - x) * suck, y: y + (540 - y) * suck, r: r * (1 - suck), s: (1.22 - 0.22 * Math.min(1, b)) * (1 - suck * 0.82), o: Math.min(1, land * 1.6) * (1 - interpolate(frame, [tSuck + 6, tSuck + 10], [0, 1], easeIn)), b: Math.min(1, Math.max(0, b)) }
  }
  const cards = (dark: boolean) =>
    DATA.map((_, i) => {
      const p = pose(i)
      // En la pila van opacas (si no, se transparentan unas sobre otras); ya sueltas, las que la voz aún no nombra quedan apagadas.
      const lit = dark ? 1 : 1 - 0.22 * p.b * (1 - interpolate(frame, [wordAt[i], wordAt[i] + 6], [0, 1], easeOut))
      return (
        <div key={i} style={{ position: 'absolute', left: p.x - CARD_W / 2, top: p.y - CARD_H / 2, opacity: p.o, transform: `rotate(${p.r}deg) scale(${p.s})`, zIndex: !dark && frame >= wordAt[i] ? 2 : 1 }}>
          <div style={{ opacity: lit }}>
            <DataCard i={i} dark={dark} wordAt={dark ? undefined : wordAt[i]} logoAt={dark ? undefined : logoAt[i]} toolAt={dark ? undefined : toolAt[i]} shine={dark && i === 2 ? (frame < tDatos - 4 ? interpolate(frame, [6, 24], [-40, 140], easeOut) : interpolate(frame, [tDatos - 2, tDatos + 14], [-40, 140], easeOut)) : undefined} />
          </div>
        </div>
      )
    })

  /* ── Escena 4: unión y número ── */
  const chipY = (i: number) => CHIP.top + i * CHIP.step + CHIP.h / 2
  const hubY = HUB.y + HUB.h / 2
  const retract = interpolate(frame, [tOne - 2, tOne + 8], [0, 1], easeIn)
  const land = spring({ frame: frame - tLink + 1, fps, config: { damping: 10, mass: 0.7 } })
  const slot = spring({ frame: frame - tJoin - 7, fps, config: { damping: 13, mass: 0.6 } })
  // El hueco late cada vez que entra una pieza: la está esperando.
  const slotBeat = chipAt.reduce((m, f) => Math.max(m, Math.max(0, 1 - Math.abs(frame - f - 5) / 5) * 0.025), 0)
  const glow = Math.max(0, 1 - (frame - tLink) / 26)
  const morph = interpolate(frame, [tOne, tOne + 13], [0, 1], ease)
  const lerp = (a: number, b: number) => a + (b - a) * morph
  const tuck = interpolate(morph, [0.1, 0.85], [0, 1], ease)
  const numIn = interpolate(frame, [tOne + 6, tOne + 11], [0, 1], easeOut)
  // Mientras la ficha se ensancha, el número se encoge lo justo para caber (si no, el borde lo corta).
  const numFit = Math.min(1, (lerp(HUB.w, NUM.w) - 92) / 975)
  const settle = Math.max(0, 1 - Math.abs(frame - tNum - 2) / 6) * 0.04

  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      {/* ── 1 · «Empecemos por los datos»: el titular ya está puesto y la pila termina de caer ── */}
      {frame < tLoose + 12 && (
        <Backdrop tone="black" style={{ alignItems: 'stretch', justifyContent: 'flex-start', isolation: 'isolate' }}>
          <div style={{ position: 'absolute', left: GRID.marginX, top: GRID.marginY }}>
            <Say words={range(words, 'empecemos', 'por')} ghost align="left" style={{ ...bold(TYPE.display, '-0.05em'), lineHeight: 1.08, flexWrap: 'nowrap' }} />
            <Say words={range(words, 'los', 'datos')} ghost align="left" mark={['datos']} style={{ ...bold(TYPE.display, '-0.05em'), lineHeight: 1.08, flexWrap: 'nowrap' }} />
          </div>
          {cards(true)}
        </Backdrop>
      )}

      {/* El iris: nace del marcador de «datos» y destapa la escena clara */}
      {iris > 0 && iris < 1 && <AbsoluteFill style={{ backgroundColor: C.red, clipPath: `circle(${iris * 1600 + 20}px at ${IRIS.x}px ${IRIS.y}px)` }} />}
      <AbsoluteFill style={iris < 1 ? { clipPath: `circle(${iris * 1600}px at ${IRIS.x}px ${IRIS.y}px)` } : undefined}>
        {/* ── 2 · Dispersos: el fondo ── */}
        <Scene from={tLoose - 2} to={tSuck + 10} cut>
          <Backdrop tone="ivory" />
        </Scene>

        {/* ── 3 · El recorrido de un lead, paso por paso. Va fuera de `Scene`: la cámara es la de la vista, sin empuje encima ── */}
        {frame >= tShot && frame < tCut && (
          <AppShot
            id="recorrido"
            hd
            until={tCut + 12}
            segs={[
              { from: tShot, start: 0, rate: 0.5 },
              { from: tCas, start: 1.08, rate: casRate },
              { from: tCob + 1, start: 7.2, rate: 0.3 },
            ]}
            keys={[
              { f: tShot, cx: 0.5, cy: 0.5, z: 0.004 },
              { f: tShot + 7, cx: 0.5, cy: 0.5, z: 1 },
              { f: tLead, cx: 0.382, cy: 0.385, z: 1.5 },
              { f: tCas + 14, cx: 0.382, cy: 0.625, z: 1.5 },
              { f: tFunnel, cx: 0.683, cy: 0.515, z: 1.8 },
              { f: tAd, cx: 0.382, cy: 0.385, z: 1.5 },
              { f: tCall, cx: 0.382, cy: 0.6, z: 1.5 },
              { f: tCloser, cx: 0.31, cy: 0.7, z: 1.9 },
              { f: tPaid, cx: 0.382, cy: 0.665, z: 1.5 },
            ]}
            inside={
              <>
                <Cover on={stepAt[0]} off={stepAt[1]} />
                <Marks
                  marks={[
                    { from: tLead + 6, to: tCas - 4, x: 0.012, y: 0.219, w: 0.447, h: 0.073 },
                    { from: tCob, to: tFunnel - 9, x: 0.016, y: 0.816, w: 0.443, h: 0.08, tone: 'sage' },
                    { from: tAd + 7, to: tCall - 8, x: 0.016, y: 0.303, w: 0.443, h: 0.076 },
                    { from: tCall + 6, to: tCloser - 8, x: 0.016, y: 0.59, w: 0.443, h: 0.072 },
                    { from: tCloser + 5, to: tPaid - 8, x: 0.016, y: 0.667, w: 0.443, h: 0.072 },
                    { from: tPaid + 6, to: tCut, x: 0.016, y: 0.816, w: 0.443, h: 0.08, tone: 'sage' },
                  ]}
                />
                <Scanner hops={hops} to={tAd - 9} />
              </>
            }
          >
            {/* SellNode sigue a cada lead: el logo y la frase, palabra por palabra */}
            <Tag from={tShot + 11} to={tFunnel - 9} top={318} enter="right">
              <Img src={logoPaper} style={{ height: 56, display: 'block', marginBottom: 22 }} />
              {[range(words, 'sigue', 'lead'), range(words, 'del', 'clic'), range(words, 'al', 'pago')].map((row, k) => (
                <Say key={k} words={row} ghost align="left" style={{ ...bold(64), lineHeight: 1.22, flexWrap: 'nowrap' }} />
              ))}
            </Tag>

            {/* Los cuatro datos que la voz nombra, cada uno con el logo de donde sale */}
            <Tag from={tAd + 9} to={tCall - 7} top={330} enter="right">
              <TagLabel logo={<MetaLogo size={48} />}>De qué anuncio</TagLabel>
              <div style={{ ...bold(TYPE.body), lineHeight: 1.12, whiteSpace: 'nowrap' }}>Escalar sin caos</div>
              <div style={{ ...bold(TYPE.body), lineHeight: 1.12, color: PAPER.soft }}>Video 03</div>
            </Tag>
            <Tag from={tCall + 7} to={tCloser - 7} top={400} enter="up">
              <TagLabel logo={<GoogleMeetLogo size={50} />}>A qué llamada</TagLabel>
              <div style={{ ...bold(96, '-0.045em'), lineHeight: 1.1, whiteSpace: 'nowrap' }}>Vie 13 nov</div>
              <div style={{ ...bold(TYPE.body), lineHeight: 1.12, color: PAPER.soft }}>21:00</div>
            </Tag>
            {/* Con la cámara tan cerca la fila pasa por debajo del rótulo: este va encima de la fila, no a su lado */}
            <Tag from={tCloser + 6} to={tPaid - 7} top={176} enter="punch">
              <TagLabel>Quién la cerró</TagLabel>
              <div style={{ ...bold(116), lineHeight: 1.1, whiteSpace: 'nowrap' }}>Laura M.</div>
            </Tag>
            <Tag from={tPaid + 7} to={tCut + 20} top={590} enter="down" tone="sage">
              <TagLabel tone="sage" logo={<StripeLogo size={50} />}>Cuánto pagó</TagLabel>
              <div style={{ ...bold(TYPE.display, '-0.04em'), lineHeight: 1.05 }}>
                <Count from={tPaid + 7} to={3000} prefix="$" frames={Math.max(8, tPago - tPaid - 7)} />
              </div>
            </Tag>
          </AppShot>
        )}

        {/* El titular y las fichas, encima de la ventana que nace: de la pila a su sitio, y al final se las traga la vista */}
        <Scene from={tLoose - 2} to={tSuck + 10} cut>
          <div style={{ position: 'absolute', left: GRID.marginX, top: GRID.marginY, fontFamily: FONT, color: C.ink }}>
            <Say words={range(words, 'hoy', 'dispersos')} ghost clean align="left" mark={['dispersos']} out={tSuck - 2} style={{ ...bold(TYPE.headline), lineHeight: 1.08, flexWrap: 'nowrap' }} />
          </div>
          <AbsoluteFill>{cards(false)}</AbsoluteFill>
        </Scene>
      </AbsoluteFill>

      {/* ── 4 · Conectados, y un solo número ── */}
      <Scene from={tCut} to={dur + 40} cut>
        <Impact hits={[tLink]} strong={[tNum]} soft={[tAll]}>
          <Backdrop tone="black" style={{ alignItems: 'stretch', justifyContent: 'flex-start' }}>
            {/* «Todo tu equipo y tu proceso, conectados.» */}
            <div style={{ position: 'absolute', left: GRID.marginX, top: GRID.marginY }}>
              <Say words={range(words, 'todo', 'proceso')} align="left" out={tOne - 3} style={{ ...bold(TYPE.title), lineHeight: 1.1, flexWrap: 'nowrap' }} />
            </div>
            <div style={{ position: 'absolute', left: HUB.x, top: HUB.y + HUB.h + 46 }}>
              <Say words={range(words, 'conectados', 'conectados')} align="left" mark={['conectados']} out={tOne - 3} style={{ ...bold(TYPE.title), lineHeight: 1.16, flexWrap: 'nowrap' }} />
            </div>

            {/* Las curvas: se dibujan hacia SellNode y luego se recogen en él */}
            <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
              <defs>
                <filter id="c3glow" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="9" />
                </filter>
              </defs>
              {CHAIN.map((_, i) => {
                const a: Pt = [CHIP.x + CHIP.w, chipY(i)]
                const d: Pt = [HUB.x, hubY]
                const b: Pt = [a[0] + 280, a[1]]
                const c: Pt = [d[0] - 280, d[1]]
                const path = `M${a[0]},${a[1]} C${b[0]},${b[1]} ${c[0]},${c[1]} ${d[0]},${d[1]}`
                const p = interpolate(frame, [tDraw + i * 2, tLink], [0, 1], ease)
                const len = Math.max(0, p - retract)
                if (len <= 0) return null
                const beat = frame > tLink ? 1 + Math.sin((frame - tLink) / 5 + i) * 0.14 : 1
                const t = (((frame - tLink) / 20 + i * 0.23) % 1 + 1) % 1
                const dot = bez(t, a, b, c, d)
                return (
                  <g key={i}>
                    <path d={path} fill="none" stroke={C.red} strokeWidth={16} filter="url(#c3glow)" opacity={0.45} pathLength={1} strokeDasharray={`${len} 1`} strokeDashoffset={-retract} />
                    <path d={path} fill="none" stroke={C.red} strokeWidth={5 * beat} strokeLinecap="round" pathLength={1} strokeDasharray={`${len} 1`} strokeDashoffset={-retract} />
                    {frame > tLink + 2 && t > retract && <circle cx={dot[0]} cy={dot[1]} r={8} fill="#fff" opacity={Math.sin(t * Math.PI)} />}
                  </g>
                )
              })}
              {/* Del número a cada quien */}
              {ROLE.ys.map((y, i) => {
                const p = interpolate(frame, [roleAt[i] - 5, roleAt[i] + 4], [0, 1], easeOut)
                if (p <= 0) return null
                const ok = frame >= tAll + i * 2
                const a: Pt = [NUM.x + NUM.w, NUM.y + NUM.h / 2]
                const d: Pt = [ROLE.x, y]
                const b: Pt = [a[0] + 64, a[1]]
                const c: Pt = [d[0] - 64, d[1]]
                const t = (((frame - tAll) / 16 + i * 0.3) % 1 + 1) % 1
                const dot = bez(t, a, b, c, d)
                return (
                  <g key={`r${i}`}>
                    <path d={`M${a[0]},${a[1]} C${b[0]},${b[1]} ${c[0]},${c[1]} ${d[0]},${d[1]}`} fill="none" stroke={ok ? C.sage : '#5C605F'} strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} />
                    {frame > tAll + 8 && <circle cx={dot[0]} cy={dot[1]} r={7} fill="#fff" opacity={Math.sin(t * Math.PI)} />}
                  </g>
                )
              })}
            </svg>

            {/* Las piezas sueltas */}
            {CHAIN.map((c, i) => {
              const p = spring({ frame: frame - chipAt[i], fps, config: { damping: 12, mass: 0.6 } })
              const gone = interpolate(frame, [tOne - 3 + i, tOne + 4 + i], [0, 1], easeIn)
              const joined = Math.max(0, 1 - Math.abs(frame - tLink - 2) / 5) * 0.05
              return (
                <div key={c.label} style={{ position: 'absolute', left: CHIP.x, top: CHIP.top + i * CHIP.step, width: CHIP.w, height: CHIP.h, borderRadius: 28, ...DARK_CHIP, display: 'flex', alignItems: 'center', gap: 26, padding: '0 22px', ...bold(60), color: '#fff', whiteSpace: 'nowrap', opacity: Math.min(1, p * 1.6) * (1 - gone), transform: `translateX(${(1 - p) * -220 - gone * 260}px) scale(${1 + joined})` }}>
                  <LogoTile size={72}>{c.logo}</LogoTile>
                  {c.label}
                </div>
              )
            })}

            {/* El hueco donde va a caer SellNode: el cuadro ya está compuesto mientras entran las piezas */}
            {frame < tLink && (
              <div style={{ position: 'absolute', left: HUB.x, top: HUB.y, width: HUB.w, height: HUB.h, borderRadius: 32, boxSizing: 'border-box', border: '3px dashed #4A4F53', backgroundColor: 'rgba(27,29,31,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: Math.min(1, slot * 1.6) * (1 - interpolate(frame, [tLink - 5, tLink - 1], [0, 1], easeIn)), transform: `scale(${0.86 + slot * 0.14 + slotBeat})` }}>
                <Img src={logoPaper} style={{ height: 100, opacity: 0.16 }} />
              </div>
            )}

            {/* SellNode: la ficha a la que llega todo. Luego se vuelve el número. */}
            {frame >= tLink - 1 && (
              <div style={{ position: 'absolute', left: lerp(HUB.x, NUM.x), top: lerp(HUB.y, NUM.y), width: lerp(HUB.w, NUM.w), height: lerp(HUB.h, NUM.h), borderRadius: 32, backgroundColor: '#fff', boxShadow: `0 0 ${90 + glow * 60}px rgba(236,60,50,${0.3 + glow * 0.4 - morph * 0.3}), 0 30px 70px rgba(0,0,0,0.5)`, overflow: 'hidden', color: C.ink, transformOrigin: 'left center', opacity: Math.min(1, land * 1.6), transform: `scale(${(0.6 + Math.min(1.08, land) * 0.4) * (1 + settle)})` }}>
                {/* El logo no se va: se encoge y sube a la esquina de la ficha */}
                <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `translate(${(lerp(HUB.w, NUM.w) / 2 - 185) * tuck}px, ${(65 - lerp(HUB.h, NUM.h) / 2) * tuck}px) scale(${1 - 0.54 * tuck})` }}>
                  <Img src={logoInk} style={{ height: 100 }} />
                </div>
                <div style={{ position: 'absolute', left: 46, right: 46, top: 32, opacity: numIn }}>
                  <div style={{ ...bold(TYPE.label), color: INK.mid, lineHeight: '66px' }}>Cobrado</div>
                  <div style={{ ...bold(220, '-0.045em'), lineHeight: 1.16, color: C.sage, whiteSpace: 'nowrap', transformOrigin: 'left top', transform: `translateY(${(1 - numIn) * 60}px) scale(${numFit})` }}>
                    <Count from={tOne + 6} to={24900} prefix="$" frames={Math.max(8, tNum - tOne - 5)} />
                  </div>
                </div>
              </div>
            )}

            {/* «Un solo número, el mismo para todos.» */}
            <div style={{ position: 'absolute', left: GRID.marginX, top: GRID.marginY - 14 }}>
              <Say words={range(words, 'un', 'numero', 1)} clean align="left" mark={['numero']} style={{ ...bold(TYPE.display, '-0.05em'), lineHeight: 1.1, flexWrap: 'nowrap' }} />
            </div>
            {ROLES.map((r, i) => {
              const s = interpolate(frame, [roleAt[i], roleAt[i] + 10], [0, 1], back)
              const ok = spring({ frame: frame - tAll - i * 2, fps, config: { damping: 10, mass: 0.5 } })
              const check = interpolate(frame, [tAll + i * 2 + 1, tAll + i * 2 + 7], [0, 1], easeOut)
              return (
                <div key={r} style={{ position: 'absolute', left: ROLE.x, top: ROLE.ys[i] - ROLE.h / 2, width: ROLE.w, height: ROLE.h, borderRadius: 28, ...DARK_CHIP, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 24px 0 34px', ...bold(TYPE.label), color: '#fff', opacity: Math.min(1, Math.max(0, s) * 1.6), transform: `translateX(${(1 - s) * 300}px)` }}>
                  {r}
                  <svg width={64} height={64} viewBox="0 0 40 40" style={{ flex: 'none', transform: `scale(${1 + Math.max(0, ok - 1) * 2})` }}>
                    <circle cx="20" cy="20" r="17.5" fill={C.sage} fillOpacity={Math.min(1, ok)} stroke={frame >= tAll + i * 2 ? C.sage : '#5C605F'} strokeWidth="2" />
                    <path d="M11.500 20.500 L17.500 26.500 L29 14.500" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - check} />
                  </svg>
                </div>
              )
            })}
            <div style={{ position: 'absolute', left: GRID.marginX, top: 756 }}>
              <Say words={range(words, 'el', 'todos', 1)} cap align="left" style={{ ...bold(TYPE.headline), lineHeight: 1.1, flexWrap: 'nowrap' }} />
            </div>
          </Backdrop>
        </Impact>
      </Scene>

      {/* El único barrido rojo del bloque: de la vista a la unión */}
      <Wipe at={tJoin} />

      {/* ── Sonido ── */}
      <Sfx at={4} name="click" volume={0.25} />
      <Sfx at={tDatos} name="pop" volume={0.22} />
      <Sfx at={tLoose - 3} name="whoosh" volume={0.14} />
      <Sfx at={tBurst} name="pop" volume={0.25} pitch={0.9} />
      {wordAt.map((f, i) => <Sfx key={`w${i}`} at={f + 1} name="pop" volume={0.22} pitch={1 + i * 0.06} />)}
      {toolAt.map((f, i) => <Sfx key={`t${i}`} at={f + 2} name="click" volume={0.2} pitch={1 + i * 0.06} />)}
      <Sfx at={tSuck} name="whoosh" volume={0.16} />
      {stepAt.slice(0, 5).map((f, i) => <Sfx key={`s${i}`} at={f} name="click" volume={0.14} pitch={1 + i * 0.07} />)}
      <Sfx at={tCob} name="pop" volume={0.22} pitch={1.2} />
      {hops.slice(0, 5).map((f, i) => <Sfx key={`h${i}`} at={f} name="click" volume={0.12} pitch={1 + i * 0.07} />)}
      <Sfx at={hops[5]} name="ding" volume={0.2} />
      {[tAd + 9, tCall + 7, tCloser + 6].map((f, i) => <Sfx key={`c${i}`} at={f + 1} name="pop" volume={0.22} pitch={1 + i * 0.06} />)}
      <Sfx at={tPago} name="ding" volume={0.22} />
      {chipAt.map((f, i) => <Sfx key={`k${i}`} at={f + 1} name="pop" volume={0.18} pitch={1 + i * 0.06} />)}
      <Sfx at={tLink - 12} name="riser" volume={0.16} />
      <Sfx at={tOne - 2} name="whoosh" volume={0.12} />
      {roleAt.map((f, i) => <Sfx key={`r${i}`} at={f + 1} name="pop" volume={0.2} pitch={1 + i * 0.06} />)}
      <Sfx at={tAll + 2} name="ding" volume={0.22} />
    </AbsoluteFill>
  )
}
