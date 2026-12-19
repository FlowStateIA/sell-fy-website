import type { CSSProperties, ReactNode } from 'react'
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion'

import { AppShot, Count, Cursor, Impact, MaskUp, Reveal, Say, Scene, Sfx, clamp, range, useAt, type BlockProps } from '../kit'
import { LineIcon, MetaLogo } from '../logos'
import { C, FONT, GRID, INK, PAPER, TYPE } from '../theme'

/**
 * C8 · Cada llamada se audita sola. Siete escenas, cada corte distinto:
 *  1. La grabación de una llamada se recorre sola y queda «Auditada» (abre ya
 *     dibujada). Entra Jarvis, la inteligencia artificial de SellNode.
 *  2. De la ficha de Jarvis se abre la vista de Auditorías: lista, clic, las
 *     siete fases una por una, el puntaje y el minuto exacto, que cae como un
 *     pin sobre la línea de tiempo de la llamada.
 *  3. Esa línea de tiempo crece hasta ser el fondo: las 96 auditorías juntas,
 *     y al alinearse aparecen las tres franjas que se repiten.
 *  4. La cámara entra en una franja y es la vista de Patrones: en qué fallan
 *     los closers, una y otra vez, y qué objeción repite el lead.
 *  5. Con eso se arma la ficha del avatar real (se destapa).
 *  6. La ficha se vuelve la vista de Avatar real: por oferta y por período.
 *  7. Se cierra sobre el cliente: tus anuncios, unidos a quien de verdad traen.
 * Cifras de las vistas: Carla P., 41:12, 78/100, 24:05 (Auditorías); 96, 22,
 * 26 y 28 llamadas, 22 de 96 (Patrones); 62 %, 58 %, 13 de 58 y 312 llamadas
 * (Avatar real). Rojo para lo que falla; salvia para lo resuelto.
 */

const ease = { ...clamp, easing: Easing.inOut(Easing.cubic) }
const easeOut = { ...clamp, easing: Easing.out(Easing.cubic) }
const easeIn = { ...clamp, easing: Easing.in(Easing.cubic) }
const back = { ...clamp, easing: Easing.out(Easing.back(1.4)) }
const bold = (size: number, tracking = size >= 104 ? '-0.045em' : '-0.03em'): CSSProperties => ({ fontSize: size, fontWeight: 700, letterSpacing: tracking })
const DOTS_DARK = 'radial-gradient(rgba(255,255,255,0.07) 2px, transparent 2.5px)'
const DOTS_LIGHT = 'radial-gradient(rgba(21,23,24,0.07) 2px, transparent 2.5px)'
const CARD_SHADOW = '0 2px 6px rgba(21,23,24,0.06), 0 36px 80px rgba(21,23,24,0.14)'
const TAG_SHADOW = '0 4px 10px rgba(0,0,0,0.18), 0 30px 70px rgba(0,0,0,0.34)'
const lerp = (a: number, b: number, p: number) => a + (b - a) * p
const rnd = (i: number, seed = 1) => {
  const x = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453
  return x - Math.floor(x)
}
const mmss = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`

/* ── La llamada de la vista: 41:12, y el minuto 24:05 donde empieza «Objeciones» ── */
const CALL = 41 * 60 + 12
const PIN = (24 * 60 + 5) / CALL
const PIN_END = (31 * 60 + 30) / CALL

/* ── Las 96 auditorías y las tres cosas que más se repiten (vista de Patrones) ── */
const N_ROWS = 96
const ROWS_X = 120
const ROWS_W = 1680
const ROWS_Y = 356
const PITCH = 5.9
const BANDS = [
  { c: 0.2, n: 22 },
  { c: 0.52, n: 26 },
  { c: 0.84, n: 28 },
]
const shuffled = (seed: number) => Array.from({ length: N_ROWS }, (_, i) => i).sort((a, b) => rnd(a, seed) - rnd(b, seed))
const ROW_RANK = shuffled(7).reduce<number[]>((acc, row, rank) => ((acc[row] = rank), acc), [])
const BAND_ROWS = BANDS.map((b, k) => new Set(shuffled(11 + k).slice(0, b.n)))
const STRAY = new Map(
  shuffled(31)
    .slice(0, 20)
    .map(i => [i, 0.04 + rnd(i, 41) * 0.92] as const)
    .filter(([, x]) => BANDS.every(b => Math.abs(b.c - x) > 0.07)),
)

/* ── Filas del «Mapa de la llamada» en la vista de Auditorías (fracción de la ventana) ── */
const PHASE_Y = [365, 451, 538, 623, 709, 796, 882].map(y => y / 1080)

/* ── La ficha del avatar que se arma (cifras de la vista: Mentoría, este período) ── */
const TRAITS = [
  { label: 'Dolores', value: '62 %', fill: 0.62 },
  { label: 'Deseos', value: '58 %', fill: 0.58 },
  { label: 'Objeciones', value: '13 de 58', fill: 13 / 58 },
]
const CARD_E = { left: 1180, top: 180, w: 620, h: 720 }
const SLOT = (k: number) => ({ x: CARD_E.left + 44, y: CARD_E.top + 244 + k * 146 })
const CARD_G = { left: 740, top: 410, w: 1060, h: 507 }
const G_CENTER = { x: CARD_G.left + CARD_G.w / 2, y: CARD_G.top + CARD_G.h / 2 }
/* Las curvas salen del borde derecho de cada anuncio y llegan al borde izquierdo de la ficha. */
const AD_X = 390
const CURVE_C = AD_X + (CARD_G.left - AD_X) * 0.55
/* Parte del marcador de «avatar real» que cubre solo «avatar» (anchos de DejaVu Sans Bold). */
const MARK_AVATAR = 0.635

/* ─────────────── Piezas ─────────────── */

/** La grabación: barras que se encienden hasta `lit`; `hot` pinta un tramo en rojo. */
function Wave({ n, w, h, lit = 1, live = 0, head, hot }: { n: number; w: number; h: number; lit?: number; live?: number; head?: boolean; hot?: [number, number] }) {
  const frame = useCurrentFrame()
  const pitch = w / n
  return (
    <div style={{ position: 'relative', width: w, height: h }}>
      {Array.from({ length: n }, (_, i) => {
        const u = (i + 0.5) / n
        const env = 0.45 + 0.55 * Math.abs(Math.sin(u * 9.2 + 0.6))
        const wob = 1 + live * 0.4 * Math.sin(frame / 2.6 + i * 0.9)
        const near = head ? Math.max(0, 1 - (Math.abs(u - lit) * n) / 3) : 0
        const amp = Math.min(1, (0.18 + 0.82 * env * rnd(i, 3)) * wob * (1 + near * 0.6))
        const red = hot !== undefined && u >= hot[0] && u <= hot[1]
        return <div key={i} style={{ position: 'absolute', left: i * pitch, top: (h * (1 - amp)) / 2, width: Math.max(3, pitch * 0.56), height: h * amp, borderRadius: pitch, backgroundColor: red ? C.red : u <= lit ? '#fff' : '#3A3D3F' }} />
      })}
    </div>
  )
}

/** Jarvis: el símbolo de SellNode en su ficha. */
function JarvisTile({ size }: { size: number }) {
  return (
    <div style={{ width: size, height: size, borderRadius: size * 0.24, backgroundColor: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 0 1px rgba(255,255,255,0.2), 0 24px 70px rgba(0,0,0,0.5)' }}>
      <Img src={staticFile('brand/sellnode-simbolo.svg')} style={{ width: size * 0.62 }} />
    </div>
  )
}

/** Marca de «resuelto»: un disco salvia con su visto, que se dibuja con `p`. */
function Check({ size, p }: { size: number; p: number }) {
  const q = Math.max(0, Math.min(1, p))
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" style={{ flex: 'none', transform: `scale(${0.4 + Math.min(1.15, p) * 0.6})`, opacity: Math.min(1, p * 2) }}>
      <circle cx="20" cy="20" r="19" fill={C.sage} />
      <path d="M11.500 20.500 L17.500 26.500 L29 14.500" fill="none" stroke="#fff" strokeWidth="4.200" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - q} />
    </svg>
  )
}

/** Alguien: la silueta se traza (`draw`) y luego se llena (`fill`). */
function Person({ size, draw = 1, fill = 1 }: { size: number; draw?: number; fill?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" style={{ flex: 'none' }}>
      <circle cx="12" cy="12" r="12" fill={C.ivory} />
      <g fill="#8A8D8C" fillOpacity={fill}>
        <circle cx="12" cy="9.200" r="3.900" />
        <path d="M4.600 19.600c1.300-3.300 4.100-5 7.400-5s6.100 1.700 7.400 5a11.900 11.900 0 0 1-14.800 0z" />
      </g>
      <g fill="none" stroke={C.ink} strokeWidth={0.8} strokeLinecap="round" opacity={1 - fill}>
        <circle cx="12" cy="9.200" r="3.900" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - draw} />
        <path d="M4.600 19.600c1.300-3.300 4.100-5 7.400-5s6.100 1.700 7.400 5" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - draw} />
      </g>
    </svg>
  )
}

/** Lo que dice el lead en la llamada: un globo con tres puntos. */
function BubbleGlyph({ size, color = C.ink }: { size: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" style={{ flex: 'none', display: 'block' }}>
      <path d="M4 3.500h16a2.500 2.500 0 0 1 2.500 2.500v8.500a2.500 2.500 0 0 1-2.500 2.500h-8.500l-5.500 4.300v-4.300H4a2.500 2.500 0 0 1-2.500-2.500V6A2.500 2.500 0 0 1 4 3.500z" fill={color} />
      {[7.6, 12, 16.4].map(x => <circle key={x} cx={x} cy={10.3} r={1.35} fill="#fff" />)}
    </svg>
  )
}

/** Rótulo oscuro sobre una vista: lo que hay que leer del dato que la cámara mira. */
function Tag({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return <div style={{ position: 'absolute', backgroundColor: C.ink, color: '#fff', borderRadius: 30, padding: '26px 42px 30px', boxShadow: TAG_SHADOW, fontFamily: FONT, ...style }}>{children}</div>
}
const tagLabel: CSSProperties = { ...bold(TYPE.micro, '0.08em'), textTransform: 'uppercase', color: PAPER.soft, whiteSpace: 'nowrap' }

/** Un anuncio, en gris, con el logo de Meta. */
function AdChip({ lit }: { lit: number }) {
  return (
    <div style={{ width: 270, height: 180, borderRadius: 26, backgroundColor: '#1F2224', border: `3px solid ${lit > 0.5 ? PAPER.mid : '#5C605F'}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 22, padding: 22, opacity: 0.88 + lit * 0.12, filter: `grayscale(${1 - lit})` }}>
      <div style={{ width: 118, height: 130, borderRadius: 16, backgroundColor: '#2E3235', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>
        <div style={{ width: 52, height: 52, borderRadius: '50%', border: '3px solid #8A8D8C', color: '#8A8D8C', fontSize: 20, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>▶</div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <MetaLogo size={54} />
        <div style={{ width: 74, height: 12, borderRadius: 6, backgroundColor: '#5C605F' }} />
        <div style={{ width: 50, height: 12, borderRadius: 6, backgroundColor: '#5C605F' }} />
      </div>
    </div>
  )
}

export function C8({ words, dur }: BlockProps) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const at = useAt(words)
  const pop = (from: number, damping = 11, mass = 0.6) => spring({ frame: frame - from, fps, config: { damping, mass } })

  /* ── Tiempos, todos tomados de la voz ── */
  const tSola = at('sola')
  const tJ = at('jarvis') - 2
  const tSell = at('sellnode')
  const tSiete = at('siete')
  const tFases = at('fases')
  const tLe = at('le')
  const tPuntaje = at('puntaje')
  const tY1 = at('y', 1)
  const tMarca = at('marca')
  const tExacto = at('exacto')
  const tDonde = at('donde')
  const tPudo = at('pudo')
  const tMejor = at('mejor')
  const tCon = at('con')
  const tJuntas = at('juntas')
  const tVes = at('ves')
  const tPat = at('patrones')
  const tEn2 = at('en', 1)
  const tFallan = at('fallan')
  const tUna = at('una')
  const tVez = at('vez')
  const tY2 = at('y', 3)
  const tObj = at('objeciones')
  const tRep = at('repite')
  const tCon2 = at('con', 1)
  const tArm = at('armamos')
  const tTu = at('tu', 1)
  const tAvatar = at('avatar')
  const tReal = at('real')
  const tPor = at('por')
  const tOferta = at('oferta')
  const tY3 = at('y', 4)
  const tPor2 = at('por', 1)
  const tPeriodo = at('periodo')
  const tEl = at('el', 1)
  const tCliente = at('cliente')
  const tEstan = at('estan')
  const tTus = at('tus', 1)
  const tAnun = at('anuncios')

  /* ── 1 · La llamada se audita sola; entra Jarvis ── */
  const scan = interpolate(frame, [22, tSola + 4], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) })
  const audited = pop(tSola, 9)
  const park = pop(tJ - 3, 14)
  const tileIn = interpolate(frame, [tJ - 2, tJ + 8], [0, 1], back)
  const name = pop(tJ + 1, 9, 0.7)
  const tIris = tSell + 10
  const iris = interpolate(frame, [tIris, tIris + 12], [0, 1], ease)

  /* ── 2 · Auditorías: lista, detalle, puntaje y minuto exacto ── */
  const tB0 = tIris - 2
  const tClick = tSiete - 2
  const stepF = interpolate(frame, [tSiete + 2, tFases + 14], [0, 7], clamp)
  const stepOn = frame >= tSiete + 2 && stepF < 7
  const phases = frame < tSiete + 2 ? 0 : Math.min(7, Math.floor(stepF) + 1)
  const tag1 = interpolate(frame, [tSiete - 3, tSiete + 7], [0, 1], back)
  const tag1Out = interpolate(frame, [tLe - 4, tLe + 2], [0, 1], easeIn)
  const dial = pop(tPuntaje - 2, 10)
  const dialOut = interpolate(frame, [tY1, tY1 + 5], [0, 1], easeIn)
  const dialArc = interpolate(frame, [tPuntaje - 1, tPuntaje + 12], [0, 78], easeOut)
  const stripIn = interpolate(frame, [tMarca - 5, tMarca + 6], [0, 1], back)
  const head = interpolate(frame, [tMarca, tExacto], [0, PIN], { ...clamp, easing: Easing.inOut(Easing.quad) })
  const locked = frame >= tExacto
  const lockPulse = locked ? Math.max(0, 1 - (frame - tExacto) / 6) : 0
  const lockRing = interpolate(frame, [tExacto, tExacto + 12], [0, 1], easeOut)
  const hot = interpolate(frame, [tDonde, tMejor], [0, 1], easeOut)
  const plan = interpolate(frame, [tPudo - 3, tPudo + 3], [0, 1], easeOut)
  const planOut = interpolate(frame, [tCon - 6, tCon], [0, 1], easeIn)

  /* ── 3 · La línea de tiempo crece y es el fondo de las 96 ── */
  const grow = interpolate(frame, [tCon - 5, tCon + 7], [0, 1], ease)
  const strip = { l: lerp(120, 0, grow), t: lerp(770, 0, grow) + (1 - stripIn) * 360, w: lerp(1680, 1920, grow), h: lerp(200, 1080, grow), r: lerp(32, 0, grow) }
  const snap = pop(tJuntas - 1, 11)
  const strayDim = interpolate(frame, [tVes, tVes + 8], [0, 1], easeOut)
  const zoomIn = interpolate(frame, [tEn2 - 5, tEn2 + 5], [0, 1], easeIn)

  /* ── 4 · Patrones ── */
  const tD0 = tEn2 - 5
  const d1 = interpolate(frame, [tFallan - 3, tFallan + 8], [0, 1], back)
  const d1Out = interpolate(frame, [tY2 - 4, tY2 + 4], [0, 1], easeIn)
  const tallyEnd = tVez + 8
  const tally = Math.floor(interpolate(frame, [tUna, tallyEnd], [0, 28], clamp))
  const d2 = pop(tObj - 2, 10)
  const d2Small = interpolate(frame, [tCon2 - 4, tCon2 + 3], [0, 1], easeOut)
  const landAt = [tArm - 2, tArm + 4, tArm + 10]
  // El globo no se queda quieto en pequeño: desde que se destapa la escena vuela y se encoge de una sola vez.
  const d2Fly = interpolate(frame, [tCon2 - 3, landAt[2]], [0, 1], ease)

  /* ── 5 · Se arma el avatar ── */
  const personDraw = interpolate(frame, [tTu - 2, tAvatar + 4], [0, 1], ease)
  const personFill = interpolate(frame, [tAvatar + 2, tAvatar + 10], [0, 1], easeOut)
  const realTick = pop(tReal, 9)
  const markW = interpolate(frame, [tAvatar, tAvatar + 7], [0, MARK_AVATAR], easeOut) + interpolate(frame, [tReal - 2, tReal + 5], [0, 1 - MARK_AVATAR], easeOut)

  /* ── 6 · Avatar real: por oferta y por período ── */
  const tF0 = tPor - 8
  const fIn = interpolate(frame, [tF0, tF0 + 6], [0, 1], easeOut)
  const line2Out = interpolate(frame, [tF0, tF0 + 5], [0, 1], easeIn)
  const f1 = interpolate(frame, [tPor - 4, tPor + 6], [0, 1], back)
  const f1Dim = interpolate(frame, [tY3, tY3 + 6], [0, 1], easeOut)
  const f2 = pop(tPor2 - 2, 10)

  /* ── 7 · El cliente que traen tus anuncios ── */
  const tG0 = tEl - 5
  const close = interpolate(frame, [tG0, tG0 + 11], [0, 1], ease)
  const cardG = pop(tEl - 1, 12, 0.7)
  const lit = interpolate(frame, [tTus - 3, tTus + 5], [0, 1], easeOut)
  const arrive = pop(tAnun, 9)
  const arriveRing = interpolate(frame, [tAnun, tAnun + 14], [0, 1], easeOut)

  const steps = Array.from({ length: 7 }, (_, k) => Math.round(tSiete + 2 + (k * (tFases + 12 - tSiete)) / 7))

  return (
    <AbsoluteFill style={{ fontFamily: FONT, backgroundColor: C.black }}>
      {/* ── 1 · La llamada se audita sola; Jarvis ── */}
      <Impact soft={[tSola]} punches={[tJ + 1]}>
        <Scene from={0} to={tIris + 13} cut>
          <AbsoluteFill style={{ backgroundColor: C.black, color: '#fff' }}>
            <AbsoluteFill style={{ backgroundImage: DOTS_DARK, backgroundSize: '56px 56px', backgroundPosition: `${frame * 0.35}px ${frame * 0.22}px` }} />

            {/* El titular: entero desde el primer cuadro, se enciende con la voz */}
            <div style={{ position: 'absolute', left: GRID.marginX, top: GRID.marginY }}>
              <Say words={range(words, 'y', 'llamada')} ghost align="left" out={tJ - 7} style={{ ...bold(TYPE.display, '-0.05em'), lineHeight: 1.1, flexWrap: 'nowrap' }} />
              <Say words={range(words, 'se', 'sola')} ghost align="left" mark={['sola']} out={tJ - 5} style={{ ...bold(TYPE.display, '-0.05em'), lineHeight: 1.1, flexWrap: 'nowrap' }} />
            </div>

            {/* La grabación de la llamada, que se recorre sola. Cuando entra Jarvis se aparta abajo a la derecha, para que el cuadro no quede cargado a un lado. */}
            <div style={{ position: 'absolute', left: GRID.marginX + park * 504, top: 500 + park * 250, width: 1680, height: 410, boxSizing: 'border-box', padding: '34px 44px', borderRadius: 32, backgroundColor: '#141618', border: '2px solid #2A2D30', transformOrigin: 'top left', transform: `scale(${1 - park * 0.3})`, opacity: 1 - park * 0.4 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 20, height: 76 }}>
                <LineIcon name="call" size={60} color={PAPER.mid} />
                <span style={{ ...bold(TYPE.label), whiteSpace: 'nowrap' }}>Carla P.</span>
                <span style={{ ...bold(TYPE.micro), color: PAPER.soft, whiteSpace: 'nowrap' }}>con Laura M.</span>
                <span style={{ marginLeft: 'auto', ...bold(TYPE.label), fontVariantNumeric: 'tabular-nums', color: PAPER.mid }}>41:12</span>
              </div>
              <div style={{ position: 'relative', marginTop: 22 }}>
                <Wave n={120} w={1592} h={230} lit={scan} head={scan < 1} live={0.12 + park * 0.9} />
                <div style={{ position: 'absolute', left: scan * 1592 - 3, top: -16, width: 6, height: 262, borderRadius: 3, backgroundColor: '#fff', boxShadow: '0 0 26px 6px rgba(255,255,255,0.55)', opacity: (0.7 + 0.3 * Math.sin(frame / 2)) * (1 - interpolate(frame, [tSola + 4, tSola + 9], [0, 1], easeIn)) }} />
              </div>
            </div>

            {/* El aro de la auditoría: se llena solo y queda «Auditada» */}
            <div style={{ position: 'absolute', right: GRID.marginX, top: 84, width: 250, opacity: 1 - interpolate(frame, [tJ - 7, tJ - 2], [0, 1], easeIn), transform: `translateY(${-interpolate(frame, [tJ - 7, tJ - 2], [0, 60], easeIn)}px)` }}>
              <div style={{ position: 'relative', width: 250, height: 250, transform: `scale(${1 + Math.max(0, 1 - Math.abs(frame - tSola - 3) / 5) * 0.14})` }}>
                <svg width={250} height={250} viewBox="0 0 250 250" style={{ transform: 'rotate(-90deg)' }}>
                  <circle cx="125" cy="125" r="110" fill="none" stroke="#2A2D30" strokeWidth="20" />
                  <circle cx="125" cy="125" r="110" fill="none" stroke="#fff" strokeWidth="20" strokeLinecap="round" pathLength={100} strokeDasharray={`${scan * 100} 100`} opacity={scan > 0.005 ? 1 : 0} />
                </svg>
                <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', ...bold(TYPE.label), fontVariantNumeric: 'tabular-nums', opacity: 1 - Math.min(1, audited * 2) }}>{mmss(scan * CALL)}</div>
                <div style={{ position: 'absolute', inset: 0 }}><Check size={250} p={audited} /></div>
              </div>
              <div style={{ textAlign: 'center', marginTop: 14, ...bold(TYPE.label), whiteSpace: 'nowrap', opacity: Math.min(1, audited * 1.6), transform: `translateY(${(1 - Math.min(1, audited)) * 24}px)` }}>Auditada</div>
            </div>

            {/* Jarvis */}
            {frame >= tJ - 2 && (
              <>
                {[0, 1].map(k => {
                  const t = (frame - tJ - 6 - k * 16) % 32
                  if (frame < tJ + 6 + k * 16) return null
                  return <div key={k} style={{ position: 'absolute', left: GRID.marginX, top: 120, width: 240, height: 240, borderRadius: 58, border: '3px solid #fff', boxSizing: 'border-box', opacity: (1 - t / 32) * 0.5, transform: `scale(${1 + (t / 32) * 0.7})` }} />
                })}
                <div style={{ position: 'absolute', left: GRID.marginX, top: 120, opacity: Math.min(1, Math.max(0, tileIn) * 1.5) * (1 - iris), transform: `translateX(${(1 - tileIn) * -420}px) scale(${1 + iris * 0.6})` }}>
                  <JarvisTile size={240} />
                </div>
                <div style={{ position: 'absolute', left: 408, top: 104, ...bold(TYPE.slam, '-0.05em'), lineHeight: '270px', transformOrigin: 'left center', opacity: Math.min(1, name * 1.6), transform: `scale(${1.5 - Math.min(1.1, name) * 0.5})` }}>Jarvis</div>
                <div style={{ position: 'absolute', left: GRID.marginX, top: 412 }}>
                  <Say words={range(words, 'la', 'artificial')} align="left" style={{ ...bold(TYPE.title), lineHeight: 1.14, color: PAPER.mid, flexWrap: 'nowrap' }} />
                  <Say words={range(words, 'de', 'sellnode')} clean align="left" style={{ ...bold(TYPE.title), lineHeight: 1.14, flexWrap: 'nowrap' }} />
                </div>
              </>
            )}
          </AbsoluteFill>
        </Scene>
      </Impact>

      {/* ── 2 · Auditorías: se abre desde la ficha de Jarvis ── */}
      <Impact soft={[tExacto]} tone="ivory">
        <AbsoluteFill style={{ clipPath: `circle(${iris * 2000}px at 240px 240px)` }}>
          <Scene from={tB0} to={tCon + 8} cut>
            <AppShot
              id="auditorias"
              hd
              until={tCon + 10}
              segs={[
                { from: tB0, start: 2.3 - (tClick - tB0) / fps },
                // La captura pasa por un cuadro en blanco entre la lista y el detalle (2,40 s): se salta.
                { from: tClick + 1, start: 2.47, rate: 1.3 },
                { from: tMarca - 4, start: 5.3 },
                { from: tMarca + 8, start: 5.7, rate: 0.5 },
              ]}
              keys={[
                { f: tB0, cx: 0.29, cy: 0.3, z: 1.9 },
                { f: tClick + 3, cx: 0.5, cy: 0.5, z: 1.14 },
                { f: tLe + 2, cx: 0.13, cy: 0.2, z: 2.6 },
                { f: tMarca, cx: 0.285, cy: 0.45, z: 2.1 },
                { f: tDonde, cx: 0.3, cy: 0.455, z: 1.9 },
              ]}
              marks={[
                { from: tLe + 4, to: tY1, x: 0.014, y: 0.136, w: 0.066, h: 0.07 },
                { from: tMarca + 7, to: tDonde - 3, x: 0.085, y: 0.388, w: 0.054, h: 0.032 },
                { from: tDonde, to: tCon - 6, x: 0.016, y: 0.428, w: 0.29, h: 0.05 },
              ]}
              inside={
                <>
                  <Cursor from={tB0 + 3} to={tClick} x0={0.3} y0={0.56} x1={0.05} y1={0.314} />
                  {stepOn && <div style={{ position: 'absolute', left: '1.25%', top: `${PHASE_Y[Math.min(6, Math.floor(stepF))] * 100}%`, width: '97.5%', height: '7.97%', boxSizing: 'border-box', borderRadius: 10, border: `3px solid ${C.ink}`, backgroundColor: 'rgba(21,23,24,0.08)' }} />}
                </>
              }
            >
              {/* Siete fases */}
              <Tag style={{ right: 100, top: 84, opacity: Math.min(1, Math.max(0, tag1) * 1.5) * (1 - tag1Out), transform: `translateX(${(1 - tag1) * 520}px) translateY(${-tag1Out * 40}px)` }}>
                <div style={tagLabel}>Cada llamada</div>
                <div style={{ ...bold(TYPE.headline), lineHeight: 1.08, whiteSpace: 'nowrap', transformOrigin: 'left center', transform: `scale(${1 + Math.max(0, 1 - Math.abs(frame - steps[6] - 2) / 5) * 0.1})` }}>7 fases</div>
                <div style={{ display: 'flex', gap: 10, marginTop: 12 }}>
                  {Array.from({ length: 7 }, (_, k) => <div key={k} style={{ width: 56, height: 14, borderRadius: 7, backgroundColor: k < phases ? '#fff' : 'rgba(255,255,255,0.2)', transform: `scaleY(${k === phases - 1 ? 1.5 : 1})` }} />)}
                </div>
              </Tag>

              {/* Puntaje */}
              {frame >= tPuntaje - 3 && dialOut < 1 && (
                <Tag style={{ left: 860, top: 350, display: 'flex', alignItems: 'center', gap: 40, padding: '34px 54px 34px 38px', transformOrigin: 'left center', opacity: Math.min(1, dial * 1.6) * (1 - dialOut), transform: `scale(${(0.4 + dial * 0.6) * (1 - dialOut * 0.2)})` }}>
                  <div style={{ position: 'relative', width: 260, height: 260 }}>
                    <svg width={260} height={260} viewBox="0 0 260 260" style={{ transform: 'rotate(-90deg)' }}>
                      <circle cx="130" cy="130" r="112" fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth="22" />
                      <circle cx="130" cy="130" r="112" fill="none" stroke="#fff" strokeWidth="22" strokeLinecap="round" pathLength={100} strokeDasharray={`${dialArc} 100`} />
                    </svg>
                    <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', ...bold(TYPE.title) }}>
                      <Count from={tPuntaje - 1} to={78} frames={13} />
                    </div>
                  </div>
                  <div>
                    <div style={{ ...bold(88), lineHeight: 1.1, whiteSpace: 'nowrap' }}>Puntaje</div>
                    <div style={{ ...bold(TYPE.label), color: PAPER.soft, whiteSpace: 'nowrap' }}>sobre 100</div>
                  </div>
                </Tag>
              )}

              {/* Dónde se pudo hacer mejor: el plan de mejora de la vista */}
              {frame >= tPudo - 3 && planOut < 1 && (
                <Tag style={{ left: 1004, top: 312, opacity: plan * (1 - planOut), transform: `translateY(${(1 - plan) * 30}px)` }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16, ...tagLabel }}>
                    <Check size={50} p={interpolate(frame, [tPudo - 2, tPudo + 6], [0, 1], easeOut)} />
                    Plan de mejora
                  </div>
                  {['Preguntar antes de', 'responder una objeción'].map((line, k) => (
                    <MaskUp key={line} from={tPudo - 2 + k * 3} style={{ height: 76 }}>
                      <div style={{ ...bold(TYPE.label), lineHeight: '76px', whiteSpace: 'nowrap' }}>{line}</div>
                    </MaskUp>
                  ))}
                </Tag>
              )}
            </AppShot>
          </Scene>
        </AbsoluteFill>

        {/* La línea de tiempo de la llamada: el pin cae en el minuto exacto. Después crece y es el fondo. */}
        {frame >= tMarca - 5 && frame < tCon + 8 && (
          <div style={{ position: 'absolute', left: strip.l, top: strip.t, width: strip.w, height: strip.h, borderRadius: strip.r, backgroundColor: C.ink, boxShadow: TAG_SHADOW, color: '#fff' }}>
            <div style={{ position: 'absolute', left: 0, top: 0, width: 1680, height: 200, opacity: 1 - Math.min(1, grow * 2.5) }}>
              <div style={{ position: 'absolute', left: 44, top: 0, lineHeight: '200px', ...bold(TYPE.micro), color: PAPER.soft, fontVariantNumeric: 'tabular-nums' }}>00:00</div>
              <div style={{ position: 'absolute', right: 44, top: 0, lineHeight: '200px', ...bold(TYPE.micro), color: PAPER.soft, fontVariantNumeric: 'tabular-nums' }}>41:12</div>
              <div style={{ position: 'absolute', left: 210, top: 40 }}>
                <Wave n={105} w={1260} h={120} lit={head} head={!locked} hot={[PIN, PIN + (PIN_END - PIN) * hot - 0.0001]} />
              </div>
              {/* El pin con su minuto */}
              <div style={{ position: 'absolute', left: 210 + head * 1260 - 4, top: -20, width: 8, height: 220, borderRadius: 4, backgroundColor: locked ? C.red : '#fff' }} />
              {lockRing > 0 && lockRing < 1 && <div style={{ position: 'absolute', left: 210 + PIN * 1260 - 70, top: -110, width: 140, height: 140, borderRadius: '50%', border: `4px solid ${C.red}`, boxSizing: 'border-box', opacity: 1 - lockRing, transform: `scale(${0.5 + lockRing * 2.4})` }} />}
              <div style={{ position: 'absolute', left: 210 + head * 1260, top: -86, transform: `translateX(-50%) scale(${1 + lockPulse * 0.3})`, height: 96, padding: '0 34px', borderRadius: 24, backgroundColor: locked ? C.red : '#fff', color: locked ? '#fff' : C.ink, ...bold(68), lineHeight: '96px', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap', boxShadow: locked ? '0 14px 40px rgba(236,60,50,0.5)' : '0 10px 30px rgba(0,0,0,0.3)' }}>
                {locked ? '24:05' : mmss(head * CALL)}
              </div>
            </div>
          </div>
        )}
      </Impact>

      {/* ── 4 · Patrones (va debajo de la escena 3, que se abre sobre ella) ── */}
      <Scene from={tD0} to={tCon2 + 8} cut>
        <AppShot
          id="patrones"
          hd
          until={tCon2 + 10}
          segs={[
            { from: tD0, start: 0.35 },
            { from: tUna - 5, start: 2.45 },
          ]}
          keys={[
            { f: tD0, cx: 0.3, cy: 0.42, z: 2.5 },
            { f: tD0 + 6, cx: 0.33, cy: 0.52, z: 1.5 },
            { f: tUna, cx: 0.31, cy: 0.5, z: 1.62 },
            { f: tY2 + 2, cx: 0.72, cy: 0.6, z: 1.62 },
            { f: tRep, cx: 0.74, cy: 0.6, z: 1.72 },
          ]}
          marks={[
            { from: tFallan - 2, to: tUna - 5, x: 0.0125, y: 0.362, w: 0.58, h: 0.076 },
            { from: tUna - 1, to: tY2 - 5, x: 0.0125, y: 0.362, w: 0.58, h: 0.172 },
            { from: tObj - 2, to: tCon2 - 7, x: 0.602, y: 0.362, w: 0.386, h: 0.066 },
          ]}
        >
          {/* En qué fallan, una y otra vez */}
          {frame >= tFallan - 4 && d1Out < 1 && (
            <Tag style={{ left: GRID.marginX, top: 650, opacity: Math.min(1, Math.max(0, d1) * 1.6), transform: `translate(${-d1Out * 1300}px, ${(1 - d1) * 460}px)` }}>
              <div style={{ ...bold(TYPE.body), lineHeight: 1.16, whiteSpace: 'nowrap' }}>Cierra sin fecha</div>
              <div style={{ ...bold(TYPE.body), lineHeight: 1.16, whiteSpace: 'nowrap' }}>para el siguiente paso</div>
              <div style={{ display: 'flex', alignItems: 'center', marginTop: 20, height: 72 }}>
                {Array.from({ length: 28 }, (_, k) => {
                  const on = k < tally
                  const hit = on && k === tally - 1 && frame < tallyEnd + 2 ? 1.35 : 1
                  return <div key={k} style={{ width: 9, height: 56, borderRadius: 5, marginRight: k % 7 === 6 ? 27 : 11, backgroundColor: on ? C.red : 'rgba(255,255,255,0.18)', transform: `scaleY(${hit}) rotate(${on ? 8 : 0}deg)` }} />
                })}
                <div style={{ marginLeft: 6, ...bold(TYPE.label), whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums', opacity: frame >= tUna ? 1 : 0.25 }}>
                  {frame >= tUna ? tally : 28} <span style={{ color: PAPER.soft }}>llamadas</span>
                </div>
              </div>
            </Tag>
          )}
        </AppShot>
      </Scene>

      {/* ── 3 · Las 96 auditorías juntas: aparecen los patrones ── */}
      <AbsoluteFill style={{ clipPath: `inset(${strip.t}px ${1920 - strip.l - strip.w}px ${1080 - strip.t - strip.h}px ${strip.l}px round ${strip.r}px)`, opacity: interpolate(frame, [tCon - 5, tCon], [0, 1], easeOut) * (1 - zoomIn), transformOrigin: `${ROWS_X + BANDS[2].c * ROWS_W}px 650px`, transform: `scale(${1 + zoomIn * 7})` }}>
        <Impact hits={[tPat]}>
          <Scene from={tCon - 5} to={tEn2 + 6} cut>
            <AbsoluteFill style={{ backgroundColor: C.black, color: '#fff' }}>
              <AbsoluteFill style={{ backgroundImage: DOTS_DARK, backgroundSize: '56px 56px', backgroundPosition: `${frame * 0.35}px ${frame * 0.22}px` }} />
              <div style={{ position: 'absolute', left: GRID.marginX, top: 66 }}>
                <Say words={range(words, 'con', 'auditorias')} align="left" style={{ ...bold(TYPE.title), lineHeight: 1.12, flexWrap: 'nowrap' }} />
                <Say words={range(words, 'juntas', 'patrones')} clean align="left" mark={['patrones']} style={{ ...bold(TYPE.title), lineHeight: 1.12, flexWrap: 'nowrap' }} />
              </div>
              <div style={{ position: 'absolute', right: GRID.marginX, top: 52, textAlign: 'right', opacity: interpolate(frame, [tCon - 2, tCon + 3], [0, 1], easeOut) }}>
                <div style={{ ...bold(TYPE.display, '-0.05em'), lineHeight: 1.04, transform: `scale(${1 + Math.max(0, 1 - Math.abs(frame - tJuntas - 2) / 5) * 0.12})`, transformOrigin: 'right center' }}>
                  <Count from={tCon} to={96} frames={tJuntas - tCon - 3} />
                </div>
                <div style={{ ...bold(TYPE.label), color: PAPER.soft, marginTop: -8 }}>auditadas</div>
              </div>

              {/* Una fila por llamada; el punto rojo es donde se pudo hacer mejor */}
              <div style={{ position: 'absolute', left: ROWS_X, top: ROWS_Y, width: ROWS_W, height: N_ROWS * PITCH }}>
                {Array.from({ length: N_ROWS }, (_, i) => {
                  const t0 = tCon - 1 + ROW_RANK[i] * 0.33
                  if (frame < t0) return null
                  const e = interpolate(frame, [t0, t0 + 7], [0, 1], easeOut)
                  const off = (rnd(i, 2) - 0.5) * 300 * (1 - snap) + (1 - e) * (i % 2 ? 420 : -420)
                  const stray = STRAY.get(i)
                  return (
                    <div key={i} style={{ position: 'absolute', left: 0, top: i * PITCH, width: ROWS_W, height: PITCH, opacity: e, transform: `translateX(${off}px)` }}>
                      <div style={{ position: 'absolute', left: 0, right: 0, top: (PITCH - 3) / 2, height: 3, backgroundColor: '#2C2F32' }} />
                      {BANDS.map((b, k) => (BAND_ROWS[k].has(i) ? <div key={k} style={{ position: 'absolute', left: b.c * ROWS_W + (rnd(i, 50 + k) - 0.5) * 30 - 14, top: 0, width: 28, height: PITCH + 0.6, backgroundColor: C.red }} /> : null))}
                      {stray !== undefined && <div style={{ position: 'absolute', left: stray * ROWS_W - 14, top: 0, width: 28, height: PITCH + 0.6, backgroundColor: C.red, opacity: 1 - strayDim * 0.75 }} />}
                    </div>
                  )
                })}
              </div>

              {/* Las tres franjas y en cuántas llamadas aparece cada una */}
              {BANDS.map((b, k) => {
                const f0 = tPat - 1 + k * 4
                const draw = interpolate(frame, [f0, f0 + 9], [0, 1], easeOut)
                const p = pop(f0 + 2, 9)
                const x = ROWS_X + b.c * ROWS_W
                return (
                  <div key={k}>
                    <svg width={124} height={N_ROWS * PITCH + 36} style={{ position: 'absolute', left: x - 62, top: ROWS_Y - 18, overflow: 'visible', opacity: draw > 0 ? 1 : 0 }}>
                      <rect x={3} y={3} width={118} height={N_ROWS * PITCH + 30} rx={20} fill="rgba(236,60,50,0.12)" fillOpacity={draw} stroke="#fff" strokeWidth={5} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - draw} />
                    </svg>
                    <div style={{ position: 'absolute', left: x - 300, width: 600, top: ROWS_Y + N_ROWS * PITCH + 26, textAlign: 'center', ...bold(TYPE.label), whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums', opacity: Math.min(1, p * 1.6), transform: `translateY(${(1 - p) * 40}px) scale(${0.7 + p * 0.3})` }}>
                      <Count from={f0 + 2} to={b.n} frames={10} /> <span style={{ color: PAPER.soft }}>llamadas</span>
                    </div>
                  </div>
                )
              })}
            </AbsoluteFill>
          </Scene>
        </Impact>
      </AbsoluteFill>

      {/* ── 5 · Con eso armamos tu avatar real ── */}
      <Reveal at={tCon2}>
        <Impact punches={[tAvatar]} tone="ivory">
          <Scene from={tCon2 - 6} to={tF0 + 9} cut>
            <AbsoluteFill style={{ backgroundColor: C.ivory, color: C.ink }}>
              <AbsoluteFill style={{ backgroundImage: DOTS_LIGHT, backgroundSize: '56px 56px', backgroundPosition: `${frame * 0.35}px ${frame * 0.22}px` }} />
              <div style={{ position: 'absolute', left: GRID.marginX, top: 330 }}>
                <Say words={range(words, 'con', 'armamos', 1)} align="left" out={tF0 - 2} style={{ ...bold(TYPE.title), lineHeight: 1.14, flexWrap: 'nowrap' }} />
                {/* El marcador llega hasta «avatar» y se alarga cuando se dice «real»: nunca hay rojo vacío. */}
                <div style={{ display: 'flex', gap: '0 0.26em', ...bold(132, '-0.05em'), lineHeight: 1.16, opacity: 1 - line2Out, transform: `translateY(${-line2Out * 50}px)` }}>
                  <Say words={range(words, 'tu', 'tu', 1)} align="left" style={{ flexWrap: 'nowrap' }} />
                  <span style={{ position: 'relative', display: 'inline-flex', gap: '0 0.26em', padding: '0 0.16em', color: '#fff' }}>
                    <span style={{ position: 'absolute', inset: '0.06em 0 0.02em', backgroundColor: C.red, borderRadius: '0.14em', transformOrigin: 'left', transform: `scaleX(${markW}) rotate(-1.2deg)` }} />
                    <Say words={range(words, 'avatar', 'avatar')} align="left" style={{ flexWrap: 'nowrap' }} />
                    <Say words={range(words, 'real', 'real')} clean align="left" style={{ flexWrap: 'nowrap' }} />
                  </span>
                </div>
              </div>

              {/* La ficha que se arma */}
              <div style={{ position: 'absolute', left: CARD_E.left, top: CARD_E.top, width: CARD_E.w, height: CARD_E.h, boxSizing: 'border-box', padding: 44, borderRadius: 32, backgroundColor: '#fff', boxShadow: CARD_SHADOW, opacity: 1 - interpolate(frame, [tF0 + 2, tF0 + 9], [0, 1], easeIn) }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 30, height: 160 }}>
                  <div style={{ position: 'relative', width: 160, height: 160, flex: 'none', transform: `scale(${1 + Math.max(0, 1 - Math.abs(frame - tReal - 3) / 5) * 0.1})` }}>
                    <Person size={160} draw={personDraw} fill={personFill} />
                    <div style={{ position: 'absolute', right: -14, bottom: -10 }}><Check size={72} p={realTick} /></div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                    <div style={{ height: 30, borderRadius: 15, backgroundColor: frame >= tAvatar ? C.ink : C.line, width: interpolate(frame, [tCon2 + 2, tCon2 + 12], [0, 300], easeOut) }} />
                    <div style={{ height: 22, borderRadius: 11, backgroundColor: C.line, width: interpolate(frame, [tCon2 + 5, tCon2 + 15], [0, 200], easeOut) }} />
                  </div>
                </div>
                {TRAITS.map((t, k) => {
                  const p = pop(landAt[k], 9, 0.5)
                  const on = frame >= landAt[k]
                  const bar = interpolate(frame, [landAt[k] + 1, landAt[k] + 13], [0, t.fill], easeOut)
                  return (
                    <div key={t.label} style={{ position: 'absolute', left: 44, right: 44, top: 244 + k * 146, height: 124, display: 'flex', alignItems: 'center', gap: 24 }}>
                      <div style={{ width: 84, height: 84, borderRadius: 22, flex: 'none', backgroundColor: C.ivory, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <div style={{ opacity: on ? 1 : 0, transform: `scale(${0.4 + p * 0.6})` }}><BubbleGlyph size={56} /></div>
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', height: 66 }}>
                          {on ? (
                            <MaskUp from={landAt[k]} style={{ height: 66 }}><div style={{ ...bold(TYPE.label), lineHeight: '66px', whiteSpace: 'nowrap' }}>{t.label}</div></MaskUp>
                          ) : (
                            <div style={{ width: 220, height: 26, borderRadius: 13, backgroundColor: C.line }} />
                          )}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 20, height: 50 }}>
                          <div style={{ flex: 1, height: 14, borderRadius: 7, backgroundColor: C.line, overflow: 'hidden' }}>
                            <div style={{ width: `${bar * 100}%`, height: '100%', borderRadius: 7, backgroundColor: C.ink }} />
                          </div>
                          <div style={{ ...bold(TYPE.micro), color: INK.mid, whiteSpace: 'nowrap', width: 190, textAlign: 'right', opacity: interpolate(frame, [landAt[k] + 4, landAt[k] + 9], [0, 1], easeOut) }}>{t.value}</div>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>

              {/* Lo que dijo el lead en las llamadas vuela a la ficha */}
              {[0, 1].map(k => {
                const born = pop(tCon2 - 1 + k * 3, 10, 0.5)
                const fly = interpolate(frame, [landAt[k] - 11, landAt[k]], [0, 1], ease)
                if (fly >= 1) return null
                const from = { x: 200 + k * 250, y: 760 + k * 90 }
                const to = { x: SLOT(k).x + 14, y: SLOT(k).y + 34 }
                return (
                  <div key={k} style={{ position: 'absolute', left: lerp(from.x, to.x, fly), top: lerp(from.y, to.y, fly) - Math.sin(fly * Math.PI) * 150, opacity: Math.min(1, born * 1.6), transform: `scale(${(0.4 + born * 0.6) * lerp(2.2, 1, fly)}) rotate(${(1 - fly) * (k ? 7 : -8)}deg)`, transformOrigin: 'top left' }}>
                    <BubbleGlyph size={56} />
                  </div>
                )
              })}
            </AbsoluteFill>
          </Scene>
        </Impact>
      </Reveal>

      {/* La objeción que repite el lead: nace sobre la vista de Patrones y vuela a la ficha del avatar */}
      {frame >= tObj - 3 && d2Fly < 1 && (
        <div style={{ position: 'absolute', left: lerp(700, SLOT(2).x + 14, d2Fly), top: lerp(690, SLOT(2).y + 34, d2Fly) - Math.sin(d2Fly * Math.PI) * 120, transformOrigin: 'top left', transform: `scale(${lerp(1, 0.08, d2Fly)})`, opacity: 1 - interpolate(d2Fly, [0.8, 1], [0, 1], easeIn), fontFamily: FONT }}>
          <div style={{ position: 'relative', transformOrigin: 'bottom left', transform: `scale(${0.3 + d2 * 0.7})`, opacity: Math.min(1, d2 * 1.6) }}>
            {[2, 1].map(k => {
              const e = pop(tRep + (k - 1) * 5, 10, 0.5)
              return <div key={k} style={{ position: 'absolute', inset: 0, borderRadius: 40, backgroundColor: '#fff', boxShadow: '0 2px 6px rgba(21,23,24,0.1), 0 16px 40px rgba(21,23,24,0.16)', opacity: Math.min(1, e * 1.5) * (k === 1 ? 0.92 : 0.8) * (1 - d2Small), transform: `translate(${k * 38 * e}px, ${k * 34 * e}px)` }} />
            })}
            <div style={{ position: 'relative', backgroundColor: '#fff', color: C.ink, borderRadius: 40, padding: '34px 50px 40px', boxShadow: CARD_SHADOW }}>
              <div style={{ ...bold(TYPE.body), lineHeight: 1.18, whiteSpace: 'nowrap' }}>«Tengo que consultarlo</div>
              <div style={{ ...bold(TYPE.body), lineHeight: 1.18, whiteSpace: 'nowrap' }}>con mi pareja»</div>
              <svg width={70} height={56} viewBox="0 0 70 56" style={{ position: 'absolute', left: 60, bottom: -44 }}><path d="M0 0 L62 0 L8 54 Z" fill="#fff" /></svg>
            </div>
            <div style={{ position: 'absolute', right: -46, top: -52, height: 92, padding: '0 34px', borderRadius: 46, backgroundColor: C.ink, color: '#fff', ...bold(TYPE.label), lineHeight: '92px', whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums', boxShadow: TAG_SHADOW, opacity: Math.min(1, pop(tRep - 1, 9) * 1.6) * (1 - d2Small), transform: `scale(${0.4 + pop(tRep - 1, 9) * 0.6}) rotate(3deg)` }}>
              <Count from={tRep - 1} to={22} frames={10} /> <span style={{ color: PAPER.soft }}>de 96</span>
            </div>
          </div>
        </div>
      )}

      {/* ── 7 · El cliente que de verdad te traen tus anuncios (va debajo de la 6, que se cierra sobre él) ── */}
      <Impact strong={[tAnun]}>
        <Scene from={tG0} to={dur + 60} cut>
          <AbsoluteFill style={{ backgroundColor: C.black, color: '#fff' }}>
            <AbsoluteFill style={{ backgroundImage: DOTS_DARK, backgroundSize: '56px 56px', backgroundPosition: `${frame * 0.35}px ${frame * 0.22}px` }} />
            <div style={{ position: 'absolute', left: GRID.marginX, top: 66 }}>
              <Say words={range(words, 'el', 'verdad', 1)} cap align="left" mark={['de', 'verdad']} style={{ ...bold(96, '-0.045em'), lineHeight: 1.16, flexWrap: 'nowrap' }} />
              <Say words={range(words, 'te', 'anuncios')} align="left" style={{ ...bold(96, '-0.045em'), lineHeight: 1.16, flexWrap: 'nowrap' }} />
            </div>

            {/* De cada anuncio a su cliente */}
            <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
              {[0, 1, 2].map(i => {
                const y = 370 + i * 205 + 90
                const p = interpolate(frame, [tEstan + i * 3, tAnun - 2 + i], [0, 1], ease)
                const d = `M${AD_X},${y} C${CURVE_C},${y} ${CURVE_C},${G_CENTER.y} ${CARD_G.left},${G_CENTER.y}`
                const u = ((frame - tAnun) / 26 + i * 0.33) % 1
                const bx = (1 - u) ** 3 * AD_X + 3 * (1 - u) ** 2 * u * CURVE_C + 3 * (1 - u) * u ** 2 * CURVE_C + u ** 3 * CARD_G.left
                const by = (1 - u) ** 3 * y + 3 * (1 - u) ** 2 * u * y + 3 * (1 - u) * u ** 2 * G_CENTER.y + u ** 3 * G_CENTER.y
                return (
                  <g key={i}>
                    <path d={d} fill="none" stroke="#3A3D3F" strokeWidth={6} strokeDasharray="4 18" strokeLinecap="round" />
                    <path d={d} fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} />
                    {frame >= tAnun && <circle cx={bx} cy={by} r={11} fill="#fff" />}
                  </g>
                )
              })}
            </svg>
            {[0, 1, 2].map(i => {
              const p = pop(tEl + 1 + i * 3, 12)
              const pulse = Math.max(0, 1 - Math.abs(frame - (tTus + i * 2)) / 4) * 0.08
              return (
                <div key={i} style={{ position: 'absolute', left: GRID.marginX, top: 370 + i * 205, opacity: Math.min(1, p * 1.5), transform: `translateX(${(1 - p) * -260}px) scale(${1 + pulse})` }}>
                  <AdChip lit={lit} />
                </div>
              )
            })}

            {/* El avatar real, con lo que dice la vista */}
            <div style={{ position: 'absolute', left: CARD_G.left, top: CARD_G.top, width: CARD_G.w, height: CARD_G.h, boxSizing: 'border-box', padding: 48, borderRadius: 32, backgroundColor: '#fff', color: C.ink, boxShadow: `0 0 0 ${arrive * 7}px ${C.sage}, 0 40px 100px rgba(0,0,0,0.5)`, transformOrigin: 'center', opacity: Math.min(1, cardG * 1.6), transform: `scale(${0.55 + cardG * 0.45})` }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 30 }}>
                <div style={{ position: 'relative', width: 124, height: 124, flex: 'none' }}>
                  <Person size={124} />
                  <div style={{ position: 'absolute', right: -14, bottom: -10 }}><Check size={60} p={arrive} /></div>
                </div>
                <div>
                  <div style={{ ...bold(TYPE.body), lineHeight: 1.1, whiteSpace: 'nowrap' }}>Tu avatar real</div>
                  <div style={{ ...bold(TYPE.micro), color: INK.mid, whiteSpace: 'nowrap' }}>312 llamadas auditadas</div>
                </div>
              </div>
              <div style={{ height: 3, backgroundColor: C.line, margin: '32px 0 24px', transformOrigin: 'left', transform: `scaleX(${interpolate(frame, [tEl + 3, tEl + 13], [0, 1], easeOut)})` }} />
              {['Tiene un negocio de servicios', 'o de formación, con un equipo', 'de 2 a 6 personas'].map((line, k) => (
                <MaskUp key={line} from={tCliente - 2 + k * 4} style={{ height: 76 }}>
                  <div style={{ ...bold(TYPE.label), lineHeight: '76px', whiteSpace: 'nowrap' }}>{line}</div>
                </MaskUp>
              ))}
            </div>
            {arriveRing > 0 && arriveRing < 1 && <div style={{ position: 'absolute', left: CARD_G.left - 20, top: CARD_G.top - 20, width: CARD_G.w + 40, height: CARD_G.h + 40, borderRadius: 50, border: `4px solid ${C.sage}`, boxSizing: 'border-box', opacity: 1 - arriveRing, transform: `scale(${1 + arriveRing * 0.16})` }} />}
          </AbsoluteFill>
        </Scene>
      </Impact>

      {/* ── 6 · Avatar real: la ficha se vuelve la vista; por oferta y por período ── */}
      <AbsoluteFill style={{ opacity: fIn, clipPath: close > 0 ? `circle(${(1 - close) * 2100}px at ${G_CENTER.x}px ${G_CENTER.y}px)` : undefined }}>
        <Scene from={tF0} to={tG0 + 12} cut>
          <AppShot
            id="avatar"
            hd
            until={tG0 + 14}
            segs={[
              { from: tF0, start: 3.3 - (tOferta - tF0) / fps },
              // La captura pasa por un cuadro en blanco al cambiar de oferta (3,37 s): se salta.
              { from: tOferta + 1, start: 3.44, rate: 2.6 },
              { from: tY3, start: 6 },
              // La captura pasa por un cuadro en blanco al cambiar de período (6,60 s): se salta.
              { from: tPeriodo, start: 6.7 },
            ]}
            keys={[
              { f: tF0, cx: -0.107, cy: 0.5, z: 0.52 },
              // Caben el título de la vista, los dos selectores, el rol y las cifras; los rótulos van debajo, sin tapar nada.
              { f: tF0 + 2, cx: 0.22, cy: 0.318, z: 2.1 },
              { f: tY3 + 2, cx: 0.25, cy: 0.31, z: 2.18 },
            ]}
            marks={[
              { from: tOferta - 2, to: tY3 - 3, x: 0.0125, y: 0.131, w: 0.181, h: 0.04 },
              { from: tPeriodo - 2, to: tG0 - 2, x: 0.196, y: 0.131, w: 0.146, h: 0.04 },
            ]}
            inside={
              <>
                <Cursor from={tF0 + 5} to={tOferta} x0={0.21} y0={0.27} x1={0.153} y1={0.153} />
                <Cursor from={tY3 + 1} to={tPeriodo} x0={0.2} y0={0.2} x1={0.302} y1={0.153} />
              </>
            }
          >
            <Tag style={{ left: GRID.marginX, top: 860, padding: '14px 44px 18px', opacity: Math.min(1, Math.max(0, f1) * 1.6), transform: `translateX(${(1 - f1) * -760}px)` }}>
              <div style={{ ...bold(TYPE.title), lineHeight: 1.18, whiteSpace: 'nowrap', opacity: 1 - f1Dim * 0.5 }}>Por oferta</div>
            </Tag>
            <Tag style={{ left: 770, top: 860, padding: '14px 44px 18px', transformOrigin: 'left center', opacity: Math.min(1, f2 * 1.6), transform: `scale(${0.5 + f2 * 0.5})` }}>
              <div style={{ ...bold(TYPE.title), lineHeight: 1.18, whiteSpace: 'nowrap' }}>y por período</div>
            </Tag>
          </AppShot>
        </Scene>
      </AbsoluteFill>

      {/* ── Sonido ── */}
      <Sfx at={20} name="whoosh" volume={0.1} />
      <Sfx at={tSola + 2} name="ding" volume={0.2} />
      <Sfx at={tJ + 1} name="pop" volume={0.25} />
      <Sfx at={tIris - 2} name="whoosh" volume={0.15} />
      <Sfx at={tClick} name="click" volume={0.5} />
      {steps.map((f, k) => <Sfx key={`s${k}`} at={f} name="click" volume={0.2} pitch={1 + k * 0.05} />)}
      <Sfx at={tPuntaje - 1} name="pop" volume={0.24} />
      <Sfx at={tMarca - 5} name="whoosh" volume={0.1} />
      <Sfx at={tExacto - 12} name="riser" volume={0.12} />
      <Sfx at={tExacto} name="click" volume={0.5} />
      <Sfx at={tPudo - 1} name="pop" volume={0.22} pitch={1.06} />
      <Sfx at={tCon - 6} name="whoosh" volume={0.15} />
      {Array.from({ length: Math.max(0, Math.floor((tJuntas - tCon - 3) / 4)) }, (_, k) => <Sfx key={`r${k}`} at={tCon + 2 + k * 4} name="click" volume={0.07} pitch={1 + k * 0.03} />)}
      <Sfx at={tJuntas - 1} name="pop" volume={0.25} />
      <Sfx at={tPat - 12} name="riser" volume={0.16} />
      {BANDS.map((_, k) => <Sfx key={`b${k}`} at={tPat + 1 + k * 4} name="pop" volume={0.22} pitch={1 + k * 0.06} />)}
      <Sfx at={tEn2 - 6} name="whoosh" volume={0.15} />
      <Sfx at={tFallan - 1} name="pop" volume={0.24} />
      {Array.from({ length: 9 }, (_, k) => <Sfx key={`t${k}`} at={Math.round(tUna + (k * (tallyEnd - tUna)) / 9)} name="click" volume={0.12} pitch={1 + k * 0.02} />)}
      <Sfx at={tY2 - 3} name="whoosh" volume={0.1} />
      <Sfx at={tObj - 1} name="pop" volume={0.24} pitch={1.06} />
      {[0, 5].map(k => <Sfx key={`e${k}`} at={tRep + k} name="click" volume={0.25} pitch={1 + k * 0.02} />)}
      {landAt.map((f, k) => <Sfx key={`l${k}`} at={f} name="pop" volume={0.22} pitch={1 + k * 0.06} />)}
      <Sfx at={tReal + 1} name="ding" volume={0.2} />
      <Sfx at={tF0 - 1} name="whoosh" volume={0.12} />
      <Sfx at={tOferta} name="click" volume={0.45} />
      <Sfx at={tPeriodo} name="click" volume={0.45} />
      <Sfx at={tG0 - 1} name="whoosh" volume={0.15} />
      <Sfx at={tEl} name="pop" volume={0.24} />
      <Sfx at={tAnun - 12} name="riser" volume={0.16} />
      <Sfx at={tAnun + 3} name="ding" volume={0.22} />
    </AbsoluteFill>
  )
}
