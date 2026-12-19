import type { CSSProperties, ReactNode } from 'react'
import { AbsoluteFill, Easing, Img, interpolate, interpolateColors, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion'

import { Impact, MaskUp, Say, Scene, Sfx, clamp, range, useAt, type BlockProps } from '../kit'
import { GoogleMeetLogo, LineIcon, LogoTile, MetaLogo, StripeLogo, WhatsAppLogo } from '../logos'
import { C, FONT, GRID, INK, PAPER, TYPE } from '../theme'

/**
 * C12 · Implementación con tu equipo. Sin vistas de la app: es un servicio
 * guiado, no una lista de funciones. Tres escenas y dos transiciones nacidas
 * de lo que hay en pantalla:
 *  1. El plan en tres columnas (diagnóstico, implementación, acompañamiento).
 *     El equipo de SellNode es una ficha que viaja de una a otra: estudia tu
 *     embudo con una lupa, enciende la configuración y se suma a tus closers
 *     y setters. Abajo, la barra del plan avanza.
 *  2. La cámara entra en la tarjeta de SellNode: tu ecosistema gira alrededor,
 *     corre hacia adentro y el aro que lo encierra se vuelve el contador de
 *     los ocho días.
 *  3. La escena sube como un chat: soporte directo por WhatsApp, en español.
 * Verde salvia para lo que queda resuelto; el rojo solo está en la marca.
 */

const ease = { ...clamp, easing: Easing.inOut(Easing.cubic) }
const easeOut = { ...clamp, easing: Easing.out(Easing.cubic) }
const easeIn = { ...clamp, easing: Easing.in(Easing.cubic) }
const back = { ...clamp, easing: Easing.out(Easing.back(1.4)) }
const bold = (size: number, tracking = size >= 104 ? '-0.045em' : '-0.03em'): CSSProperties => ({ fontSize: size, fontWeight: 700, letterSpacing: tracking })
const DOTS_DARK = 'radial-gradient(rgba(255,255,255,0.07) 2px, transparent 2.5px)'
const DOTS_LIGHT = 'radial-gradient(rgba(21,23,24,0.07) 2px, transparent 2.5px)'
const CARD_SHADOW = '0 2px 6px rgba(21,23,24,0.06), 0 36px 80px rgba(21,23,24,0.14)'
const GREY = '#C9C6BE'

/* ─────────────── Piezas ─────────────── */

/** Una persona sin nombre. `team`: en tinta (el equipo de SellNode); si no, en gris (tu gente). */
function Person({ size, team, ring = '#fff' }: { size: number; team?: boolean; ring?: string }) {
  const bg = team ? C.ink : C.line
  const fg = team ? C.ivory : C.faint
  return (
    <span style={{ width: size, height: size, borderRadius: '50%', border: `${Math.round(size * 0.06)}px solid ${ring}`, boxSizing: 'border-box', display: 'inline-flex', flex: 'none', overflow: 'hidden', backgroundColor: bg }}>
      <svg width="100%" height="100%" viewBox="0 0 24 24">
        <circle cx="12" cy="9.4" r="4.1" fill={fg} />
        <path d="M3.600 21.500c1.300-4.300 4.600-6.300 8.400-6.300s7.100 2 8.400 6.300a12 12 0 0 1-16.800 0z" fill={fg} />
      </svg>
    </span>
  )
}

function People({ n, size, team, ring }: { n: number; size: number; team?: boolean; ring?: string }) {
  return (
    <span style={{ display: 'inline-flex', flex: 'none' }}>
      {Array.from({ length: n }, (_, i) => (
        <span key={i} style={{ marginLeft: i === 0 ? 0 : -size * 0.28, display: 'inline-flex' }}>
          <Person size={size} team={team} ring={ring} />
        </span>
      ))}
    </span>
  )
}

/** La ficha del equipo de SellNode: el símbolo y tres personas. Es la que viaja por el plan. */
function TeamToken() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, backgroundColor: '#fff', borderRadius: 999, padding: '10px 14px 10px 10px', boxShadow: '0 2px 6px rgba(21,23,24,0.08), 0 22px 50px rgba(21,23,24,0.2)' }}>
      <span style={{ width: 76, height: 76, borderRadius: '50%', backgroundColor: C.ivory, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>
        <Img src={staticFile('brand/sellnode-simbolo.svg')} style={{ width: 46 }} />
      </span>
      <People n={3} size={76} team />
    </div>
  )
}

/** Aro que se llena y dibuja su marca. */
function Tick({ from, size, color = C.ink }: { from: number; size: number; color?: string }) {
  const frame = useCurrentFrame()
  const fill = interpolate(frame, [from, from + 4], [0, 1], easeOut)
  const draw = interpolate(frame, [from + 1, from + 7], [0, 1], easeOut)
  const pop = Math.max(0, 1 - Math.abs(frame - from - 3) / 4) * 0.18
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" style={{ flex: 'none', transform: `scale(${1 + pop})`, opacity: frame >= from - 1 ? 1 : 0 }}>
      <circle cx="20" cy="20" r="18" fill={color} fillOpacity={fill} stroke={color} strokeWidth="2" />
      <path d="M11.5 20.5 L17.5 26.5 L29 14.5" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - draw} />
    </svg>
  )
}

/** Doble marca de «leído»: gris al enviarse, salvia al leerse. */
function Read({ from, readAt, size = 46 }: { from: number; readAt: number; size?: number }) {
  const frame = useCurrentFrame()
  const d = interpolate(frame, [from, from + 6], [0, 1], easeOut)
  const color = frame >= readAt ? C.sage : C.faint
  const pop = Math.max(0, 1 - Math.abs(frame - readAt - 2) / 4) * 0.3
  return (
    <svg width={size} height={size * 0.62} viewBox="0 0 34 21" style={{ flex: 'none', transform: `scale(${1 + pop})` }}>
      {['M2 11 L8.5 17.5 L21 4', 'M13 11 L19.5 17.5 L32 4'].map((p, i) => (
        <path key={i} d={p} fill="none" stroke={color} strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - d} />
      ))}
    </svg>
  )
}

const bar = (w: number | string, h: number, color: string): ReactNode => <div style={{ width: w, height: h, borderRadius: h / 2, backgroundColor: color, flex: 'none' }} />

/* ── Escena 1: medidas de las tres columnas ── */
const COL = [120, 660, 1220]
const COL_W = [500, 520, 580]
const VT = 472 // borde superior de lo que hay en cada columna
const VH = 356
const TRACK_Y = 866
const STEPS = ['Diagnóstico', 'Implementación', 'Acompañamiento']

const FUNNEL = ['Anuncio', 'Agenda', 'Llamada', 'Venta']
const FW = [420, 344, 268, 192, 128]
const FX = 330
const FH = 76
const FSTEP = 86
const TICK_X = 594
const SETTINGS = ['Tu embudo', 'Tu equipo', 'Tus cobros']
// La tarjeta de SellNode en pantalla cuando la cámara entra en ella (la escena ya creció un 4,8 %).
const CARD = { cx: COL[1] + COL_W[1] / 2, cy: VT + VH / 2 }

/* ── Escena 2: el ecosistema y el contador ── */
const HUB_R = 290
const HUB_X = 1450 // centro del ecosistema mientras el titular ocupa la izquierda
const RING_R = 388
const DAYS = 8

const arc = (r: number, a0: number, a1: number) => {
  const p = (a: number) => `${(Math.cos((a * Math.PI) / 180) * r).toFixed(2)},${(Math.sin((a * Math.PI) / 180) * r).toFixed(2)}`
  return `M${p(a0)} A${r},${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${p(a1)}`
}

function FunnelGlyph({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24">
      {[[3, 21, 4.5, 19.5, 3.5], [6, 18, 8, 16, 10], [9.300, 14.700, 10.600, 13.400, 16.500]].map(([a, b, c, d, y], i) => (
        <path key={i} d={`M${a},${y} L${b},${y} L${d},${y + 4.5} L${c},${y + 4.5} Z`} fill={C.ink} stroke={C.ink} strokeWidth={1.2} strokeLinejoin="round" />
      ))}
    </svg>
  )
}

export function C12({ words, dur }: BlockProps) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const at = useAt(words)

  /* ── Tiempos, todos tomados de la voz ── */
  const tTeam = at('equipo')
  const tStudy = at('estudia') - 2
  const tFunnel = at('embudo')
  const tConf = at('configura') - 2
  const tLogo = at('sellnode') - 2
  const togAt = [at('sellnode') + 7, at('para'), at('operacion')]
  const tOp = at('operacion')
  const tJoin = at('y') - 2
  const tClosers = at('closers') - 2
  const tSetters = at('setters') - 2
  const tIn = at('hasta') - 3
  const tRun = at('corriendo') - 2
  const tInside = at('adentro')
  const tDays = at('en') - 1
  const tEight = at('ocho')
  const tDias = at('dias')
  const tPush = at('despues') - 2
  const tYou = at('despues') + 3
  const tTyping = at('soporte') - 2
  const tReply = at('directo') - 2
  const tWa = at('whatsapp') - 2
  const tEs = at('espanol') - 2

  /* ── Escena 1 ── */
  const stage = frame < tStudy ? -1 : frame < tConf ? 0 : frame < tJoin ? 1 : 2
  const doneAt = [tConf - 3, tJoin - 3, tIn - 4]
  const sp = (t: number, damping = 15, mass = 0.7) => spring({ frame: frame - t, fps, config: { damping, mass } })
  const hops = [sp(tStudy), sp(tConf - 1), sp(tJoin)]
  const P = [{ x: 1322, y: 146 }, { x: FX, y: VT - 52 }, { x: CARD.cx, y: VT - 52 }, { x: COL[2] + COL_W[2] / 2, y: VT - 52 }]
  const lift = (h: number) => Math.sin(Math.min(1, Math.max(0, h)) * Math.PI) * 44
  const tokX = P[0].x + (P[1].x - P[0].x) * hops[0] + (P[2].x - P[1].x) * hops[1] + (P[3].x - P[2].x) * hops[2]
  const tokY = P[0].y + (P[1].y - P[0].y) * hops[0] - lift(hops[1]) - lift(hops[2])
  const tokPulse = Math.max(0, 1 - Math.abs(frame - tTeam - 3) / 5) * 0.14
  const tokIn = spring({ frame: frame + 14, fps, config: { damping: 13, mass: 0.6 } })
  // La barra del plan: avanza mientras dura cada etapa y llega a su marca al cerrarla.
  const plan = frame < tStudy ? 0 : interpolate(frame, [tStudy, doneAt[0], doneAt[1], doneAt[2]], [32, COL[1] - 88, COL[2] - 88, 1680], { ...clamp, easing: Easing.inOut(Easing.quad) })
  // La lupa recorre las cuatro capas del embudo.
  const studyAt = FUNNEL.map((_, k) => tStudy + 5 + Math.round((k * (tConf - 12 - tStudy)) / 3))
  const edge = (k: number) => FX + (FW[k] + FW[k + 1]) / 4
  const lensF = [tStudy, ...studyAt, tConf - 2]
  const lensX = interpolate(frame, lensF, [P[1].x + 70, ...FUNNEL.map((_, k) => edge(k) - 14), edge(3) + 150], ease)
  const lensY = interpolate(frame, lensF, [P[1].y, ...FUNNEL.map((_, k) => VT + k * FSTEP + FH / 2), VT + 3 * FSTEP - 10], ease)
  const lensOn = interpolate(frame, [tStudy, tStudy + 4], [0, 1], easeOut) * (1 - interpolate(frame, [tConf - 6, tConf - 1], [0, 1], easeIn))
  const funnelPulse = Math.max(0, 1 - Math.abs(frame - tFunnel - 3) / 6) * 0.05
  const card = sp(tConf, 11, 0.6)
  const cardGlow = interpolate(frame, [tOp + 4, tOp + 20], [0, 1], easeOut)
  // La cámara se mete en la tarjeta de SellNode.
  const dive = interpolate(frame, [tIn, tIn + 11], [0, 1], ease)

  /* ── Escena 2 ── */
  // El centro nace donde estaba la tarjeta, se va a la derecha y, para el contador, al medio.
  const settle = sp(tIn + 3, 16, 0.8)
  const toCenter = sp(tInside + 13, 16, 0.8)
  const hubX = CARD.cx + (HUB_X - CARD.cx) * settle + (960 - HUB_X) * toCenter
  const hubY = CARD.cy + (540 - CARD.cy) * settle
  const satAt = (i: number) => tIn + 5 + i * 4
  const suck = interpolate(frame, [tInside, tInside + 11], [0, 1], easeIn)
  const spin = (frame - tIn) * 0.22 + Math.max(0, frame - tRun) * 0.9
  const ringDraw = interpolate(frame, [tInside, tInside + 10], [0, 1], easeOut)
  const split = interpolate(frame, [tInside + 10, tDays], [0, 1], ease)
  const fillAt = Array.from({ length: DAYS }, (_, k) => Math.round(tDays + 1 + (k * (tEight - tDays - 1)) / (DAYS - 1)))
  const day = Math.max(1, fillAt.filter(f => frame >= f).length)
  const lastFill = fillAt[day - 1]
  const numIn = sp(tDays, 11, 0.5)
  const numBump = Math.max(0, 1 - (frame - lastFill) / 3) * (day === DAYS ? 0.16 : 0.07)
  const coreOut = interpolate(frame, [tDays - 6, tDays], [0, 1], easeIn)
  const coreIn = sp(tIn + 2, 12, 0.7)
  const throb = frame >= tRun ? Math.sin((frame - tRun) / 2.4) * 0.035 : 0
  const push = interpolate(frame, [tPush - 3, tPush + 7], [0, 1], ease)
  // «Hasta» se dice mientras el negro todavía crece desde la tarjeta: entra cuando ya llegó a su sitio.
  const hastaRow = range(words, 'hasta', 'todo').map((w, i) => (i === 0 ? { ...w, start: Math.max(w.start, (tIn + 8) / fps) } : w))

  /** Lo tuyo: anuncios, embudo, llamadas, tu gente y los cobros. */
  const SATS: ReactNode[] = [
    <MetaLogo key="m" size={72} />,
    <FunnelGlyph key="f" size={76} />,
    <GoogleMeetLogo key="g" size={80} />,
    <People key="c" n={2} size={56} ring={C.card} />,
    <StripeLogo key="s" size={68} />,
    <LineIcon key="l" name="call" size={70} />,
  ]
  const typing = (from: number, color: string) => (
    <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
      {[0, 1, 2].map(k => (
        <span key={k} style={{ width: 18, height: 18, borderRadius: '50%', backgroundColor: color, transform: `translateY(${Math.sin((frame - from) / 2.2 - k * 1.1) * 7}px)`, opacity: 0.55 + 0.45 * Math.max(0, Math.sin((frame - from) / 2.2 - k * 1.1)) }} />
      ))}
    </div>
  )

  /** Un mensaje del chat: desde el cuadro `from` abre su hueco (la tarjeta crece con él) y aparece. */
  const slot = (from: number, height: number, child: ReactNode) => {
    if (frame < from - 1) return null
    const open = interpolate(frame, [from, from + 8], [0, 1], easeOut)
    return (
      <div style={{ height: height * open, flex: 'none', display: 'flex', flexDirection: 'column', paddingTop: 24, boxSizing: 'border-box', opacity: interpolate(frame, [from, from + 4], [0, 1], easeOut) }}>{child}</div>
    )
  }

  return (
    <AbsoluteFill style={{ fontFamily: FONT, backgroundColor: C.black }}>
      {/* ── 1 · El plan: diagnóstico, implementación, acompañamiento ── */}
      <Scene from={-99} to={tIn + 13} cut>
        <Impact punches={[tFunnel, tOp]} tone="ivory">
          <AbsoluteFill style={{ backgroundColor: C.ivory, color: C.ink, transformOrigin: `${CARD.cx}px ${CARD.cy}px`, transform: `scale(${1 + dive * 0.3})` }}>
            <AbsoluteFill style={{ backgroundImage: DOTS_LIGHT, backgroundSize: '56px 56px', backgroundPosition: `${frame * 0.35}px ${frame * 0.22}px` }} />

            {/* Los tres titulares, uno por etapa, en el mismo sitio */}
            <div style={{ position: 'absolute', left: GRID.marginX, top: GRID.marginY }}>
              {[range(words, 'nuestro', 'equipo'), range(words, 'estudia', 'embudo')].map((row, k) => (
                <Say key={k} words={row} ghost clean align="left" out={tConf - 5} style={{ ...bold(TYPE.headline), lineHeight: 1.1, flexWrap: 'nowrap' }} />
              ))}
            </div>
            <div style={{ position: 'absolute', left: GRID.marginX, top: GRID.marginY }}>
              {[range(words, 'configura', 'sellnode'), range(words, 'para', 'operacion')].map((row, k) => (
                <Say key={k} words={row} cap={k === 0} align="left" out={tJoin - 4} style={{ ...bold(TYPE.headline), lineHeight: 1.1, flexWrap: 'nowrap' }} />
              ))}
            </div>
            <div style={{ position: 'absolute', left: GRID.marginX, top: GRID.marginY }}>
              {[range(words, 'y', 'tus'), range(words, 'closers', 'setters')].map((row, k) => (
                <MaskUp key={k} from={k === 0 ? tJoin - 1 : tClosers - 3} style={{ height: 137 }}>
                  <Say words={row} cap={k === 0} align="left" style={{ ...bold(TYPE.headline), lineHeight: 1.1, flexWrap: 'nowrap' }} />
                </MaskUp>
              ))}
            </div>

            {/* Columna 1 · tu embudo, capa por capa */}
            <div style={{ position: 'absolute', left: 0, top: 0, transformOrigin: `${FX}px ${VT + VH / 2}px`, transform: `scale(${1 + funnelPulse})` }}>
              {FUNNEL.map((name, k) => {
                const land = spring({ frame: frame + 22 - k * 3, fps, config: { damping: 13, mass: 0.7 } })
                const seen = interpolate(frame, [studyAt[k], studyAt[k] + 5], [0, 1], easeOut)
                const nudge = Math.max(0, 1 - Math.abs(frame - studyAt[k] - 2) / 4) * 0.06
                const line = interpolate(frame, [studyAt[k] + 1, studyAt[k] + 6], [0, 1], easeOut)
                const y = VT + k * FSTEP
                const x0 = edge(k) + 12
                return (
                  <div key={name}>
                    <div style={{ position: 'absolute', left: FX - 210, top: y, width: 420, height: FH, opacity: Math.min(1, land * 1.4), transform: `translateY(${(1 - land) * -150}px) scale(${1 + nudge})`, filter: 'drop-shadow(0 2px 3px rgba(21,23,24,0.06)) drop-shadow(0 16px 26px rgba(21,23,24,0.12))' }}>
                      <svg width={420} height={FH} style={{ position: 'absolute', overflow: 'visible' }}>
                        <polygon points={`${210 - FW[k] / 2},3 ${210 + FW[k] / 2},3 ${210 + FW[k + 1] / 2},${FH - 3} ${210 - FW[k + 1] / 2},${FH - 3}`} fill="#fff" stroke="#fff" strokeWidth={12} strokeLinejoin="round" />
                      </svg>
                      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', ...bold(TYPE.micro), color: interpolateColors(seen, [0, 1], [INK.soft, C.ink]) }}>{name}</div>
                    </div>
                    <div style={{ position: 'absolute', left: x0, top: y + FH / 2 - 2, width: TICK_X - 30 - x0, height: 4, borderRadius: 2, backgroundColor: C.ink, transformOrigin: 'left', transform: `scaleX(${line})` }} />
                    <div style={{ position: 'absolute', left: TICK_X - 26, top: y + FH / 2 - 26 }}>
                      <Tick from={studyAt[k] + 5} size={52} />
                    </div>
                  </div>
                )
              })}
              {/* La lupa */}
              <svg width={170} height={170} viewBox="0 0 170 170" style={{ position: 'absolute', left: lensX - 62, top: lensY - 62, opacity: lensOn, transform: `scale(${0.7 + lensOn * 0.3})`, filter: 'drop-shadow(0 10px 16px rgba(21,23,24,0.25))' }}>
                <circle cx="62" cy="62" r="50" fill="rgba(255,255,255,0.45)" stroke={C.ink} strokeWidth="10" />
                <path d="M100 100 L148 148" stroke={C.ink} strokeWidth="16" strokeLinecap="round" />
                <path d="M34 54 A30 30 0 0 1 56 33" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
              </svg>
            </div>

            {/* Columnas 2 y 3 · antes de su turno, el hueco que van a ocupar */}
            {[1, 2].map(i => {
              const gone = interpolate(frame, i === 1 ? [tConf - 2, tConf + 4] : [tClosers - 4, tClosers + 2], [0, 1], easeIn)
              return gone >= 1 ? null : (
                <div key={i} style={{ position: 'absolute', left: COL[i], top: VT, width: COL_W[i], height: VH, borderRadius: 32, border: `4px dashed ${GREY}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', ...bold(TYPE.slam), color: C.line, opacity: 1 - gone, transform: `scale(${1 - gone * 0.08})` }}>{i + 1}</div>
              )
            })}

            {/* Columna 2 · SellNode, configurado para tu operación */}
            {frame >= tConf - 1 && (
              <div style={{ position: 'absolute', left: COL[1], top: VT, width: COL_W[1], height: VH, borderRadius: 32, backgroundColor: '#fff', boxShadow: CARD_SHADOW, boxSizing: 'border-box', padding: '26px 32px', opacity: Math.min(1, card * 1.6), transform: `scale(${0.6 + card * 0.4})` }}>
                <MaskUp from={tLogo} style={{ height: 56 }}>
                  <Img src={staticFile('brand/sellnode-logo.svg')} style={{ height: 50, display: 'block', marginTop: 3 }} />
                </MaskUp>
                <div style={{ height: 3, backgroundColor: C.line, marginTop: 14, borderRadius: 2 }} />
                {SETTINGS.map((s, k) => {
                  const on = sp(togAt[k], 12, 0.5)
                  const lit = Math.min(1, Math.max(0, on))
                  return (
                    <div key={s} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 78, marginTop: k === 0 ? 8 : 0 }}>
                      <span style={{ ...bold(TYPE.micro), whiteSpace: 'nowrap', color: interpolateColors(lit, [0, 1], [INK.soft, C.ink]) }}>{s}</span>
                      <span style={{ position: 'relative', width: 104, height: 56, borderRadius: 28, backgroundColor: interpolateColors(lit, [0, 1], [C.line, C.sage]), flex: 'none', transform: `scale(${1 + Math.max(0, 1 - Math.abs(frame - togAt[k] - 3) / 4) * 0.12})` }}>
                        <span style={{ position: 'absolute', top: 6, left: 6 + on * 48, width: 44, height: 44, borderRadius: '50%', backgroundColor: '#fff', boxShadow: '0 2px 6px rgba(21,23,24,0.25)' }} />
                      </span>
                    </div>
                  )
                })}
                {cardGlow > 0 && cardGlow < 1 && <div style={{ position: 'absolute', inset: -8, borderRadius: 40, border: `6px solid ${C.sage}`, opacity: 1 - cardGlow, transform: `scale(${1 + cardGlow * 0.12})` }} />}
              </div>
            )}

            {/* Columna 3 · tus closers y tus setters, con el equipo al lado */}
            {[{ name: 'Closers', t: tClosers }, { name: 'Setters', t: tSetters }].map((c, k) => {
              if (frame < c.t - 1) return null
              const s = interpolate(frame, [c.t, c.t + 10], [0, 1], back)
              const mate = sp(c.t + 6, 9, 0.5)
              return (
                <div key={c.name} style={{ position: 'absolute', left: COL[2], top: VT + k * 186, width: COL_W[2], height: 170, borderRadius: 32, backgroundColor: '#fff', boxShadow: CARD_SHADOW, boxSizing: 'border-box', padding: '0 34px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', opacity: Math.min(1, Math.max(0, s) * 1.6), transform: `translateX(${(1 - s) * 560}px)` }}>
                  <span style={{ ...bold(TYPE.body), whiteSpace: 'nowrap' }}>{c.name}</span>
                  <span style={{ display: 'inline-flex', alignItems: 'center' }}>
                    <People n={2} size={84} />
                    <span style={{ marginLeft: -20, display: 'inline-flex', opacity: Math.min(1, mate * 1.6), transform: `scale(${0.2 + mate * 0.8})` }}>
                      <Person size={100} team ring={C.sage} />
                    </span>
                  </span>
                </div>
              )
            })}

            {/* La barra del plan y sus tres etapas */}
            <div style={{ position: 'absolute', left: GRID.marginX, top: TRACK_Y, width: 1680, height: 6, borderRadius: 3, backgroundColor: C.line }} />
            <div style={{ position: 'absolute', left: GRID.marginX, top: TRACK_Y, width: plan, height: 6, borderRadius: 3, backgroundColor: C.sage }} />
            {plan > 0 && plan < 1680 && <div style={{ position: 'absolute', left: GRID.marginX + plan - 11, top: TRACK_Y - 8, width: 22, height: 22, borderRadius: '50%', backgroundColor: C.sage, boxShadow: '0 0 0 6px rgba(79,122,94,0.22)' }} />}
            {STEPS.map((s, i) => {
              const on = stage >= i
              const done = frame >= doneAt[i]
              const pop = Math.max(0, 1 - Math.abs(frame - [tStudy, tConf, tJoin][i] - 3) / 5)
              return (
                <div key={s}>
                  <span style={{ position: 'absolute', left: COL[i], top: TRACK_Y - 29, width: 64, height: 64, transform: `scale(${1 + pop * 0.22})` }}>
                    <span style={{ position: 'absolute', inset: 0, borderRadius: '50%', border: `4px solid ${on ? C.ink : GREY}`, backgroundColor: on ? C.ink : C.ivory, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', ...bold(TYPE.micro), lineHeight: 1, color: on ? '#fff' : INK.soft }}>{i + 1}</span>
                    {done && <span style={{ position: 'absolute', inset: 0, borderRadius: '50%', backgroundColor: C.ivory }}><Tick from={doneAt[i]} size={64} color={C.sage} /></span>}
                  </span>
                  <span style={{ position: 'absolute', left: COL[i], top: TRACK_Y + 44, ...bold(TYPE.label), lineHeight: 1.1, whiteSpace: 'nowrap', color: on ? C.ink : INK.soft, transformOrigin: 'left center', transform: `scale(${1 + pop * 0.06})` }}>{s}</span>
                </div>
              )
            })}

            {/* El equipo: la ficha que viaja de etapa en etapa */}
            <div style={{ position: 'absolute', left: tokX, top: tokY, transform: `translate(-50%, -50%) scale(${(0.6 + tokIn * 0.4) * (1 + tokPulse)}) rotate(${(hops[1] * (1 - hops[1]) + hops[2] * (1 - hops[2])) * 14}deg)`, opacity: Math.min(1, tokIn * 1.5) }}>
              <TeamToken />
            </div>
          </AbsoluteFill>
        </Impact>
      </Scene>

      {/* ── 2 · Adentro de SellNode: tu ecosistema corriendo, en menos de ocho días ── */}
      {frame >= tIn && frame < tPush + 8 && (
        <AbsoluteFill style={{ transform: `translateY(${-push * 1080}px)`, clipPath: dive < 0.99 ? `inset(${469 * (1 - dive)}px ${729 * (1 - dive)}px ${238 * (1 - dive)}px ${646 * (1 - dive)}px round ${34 * (1 - dive)}px)` : undefined, opacity: interpolate(frame, [tIn, tIn + 2], [0, 1], easeOut) }}>
          <Scene from={tIn} to={tPush + 8} cut>
            <Impact soft={[tInside]} strong={[tEight]}>
              <AbsoluteFill style={{ backgroundColor: C.black, color: '#fff' }}>
                <AbsoluteFill style={{ backgroundImage: DOTS_DARK, backgroundSize: '56px 56px', backgroundPosition: `${frame * 0.35}px ${frame * 0.22}px` }} />

                {/* «hasta que todo tu ecosistema queda corriendo adentro» */}
                <div style={{ position: 'absolute', left: GRID.marginX, top: 304 }}>
                  {[hastaRow, range(words, 'tu', 'ecosistema', 2), range(words, 'queda', 'corriendo'), range(words, 'adentro', 'adentro')].map((row, k) => {
                    const e = interpolate(frame, [tInside + 9 + k, tInside + 16 + k], [0, 1], easeIn)
                    const line = <Say words={row} cap={k === 0} clean align="left" style={{ ...bold(TYPE.title), lineHeight: 1.13, flexWrap: 'nowrap' }} />
                    return (
                      <div key={k} style={{ opacity: 1 - e, transform: `translateX(${-e * 700}px)` }}>
                        {k < 2 ? line : <MaskUp from={k === 2 ? at('queda') - 3 : tInside - 3} style={{ height: 118 }}>{line}</MaskUp>}
                      </div>
                    )
                  })}
                </div>

                {/* El ecosistema y el aro */}
                <div style={{ position: 'absolute', left: hubX, top: hubY, transformOrigin: '0 0', transform: `scale(${1 + Math.min(1, Math.max(0, toCenter)) * 0.12})` }}>
                  <svg width={900} height={900} viewBox="-450 -450 900 900" style={{ position: 'absolute', left: -450, top: -450, overflow: 'visible' }}>
                    {/* La órbita, apenas dibujada */}
                    {suck < 1 && <circle r={HUB_R} fill="none" stroke="#34383B" strokeWidth={5} strokeLinecap="round" strokeDasharray="2 22" transform={`rotate(${spin})`} opacity={Math.min(1, Math.max(0, settle)) * (1 - suck)} />}
                    {/* Radios y lo que corre por ellos hacia adentro */}
                    {SATS.map((_, i) => {
                      const land = sp(satAt(i), 13, 0.7)
                      const a = ((-90 + i * 60 + spin) * Math.PI) / 180
                      const r = (HUB_R + (1 - land) * 900) * (1 - suck)
                      if (land < 0.5 || suck >= 1) return null
                      return (
                        <g key={i} opacity={1 - suck}>
                          <line x1={Math.cos(a) * 100} y1={Math.sin(a) * 100} x2={Math.cos(a) * (r - 64)} y2={Math.sin(a) * (r - 64)} stroke="#34383B" strokeWidth={4} strokeLinecap="round" />
                          {frame >= tRun && [0, 0.5].map(o => {
                            const t = ((frame - tRun) / 13 + o + i * 0.17) % 1
                            const rr = (r - 64) + (100 - (r - 64)) * t
                            return <circle key={o} cx={Math.cos(a) * rr} cy={Math.sin(a) * rr} r={9 - t * 3} fill="#fff" opacity={Math.min(1, t * 5) * (1 - t * 0.4)} />
                          })}
                        </g>
                      )
                    })}
                    {/* El aro: primero encierra, luego se parte en ocho días */}
                    {split <= 0 ? (
                      <circle r={RING_R} fill="none" stroke={PAPER.soft} strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - ringDraw} transform="rotate(-90)" opacity={ringDraw > 0 ? 1 : 0} />
                    ) : (
                      Array.from({ length: DAYS }, (_, k) => {
                        const gap = split * 4.5
                        const a0 = -90 + k * 45 + gap
                        const a1 = -90 + (k + 1) * 45 - gap
                        const f = interpolate(frame, [fillAt[k] - 2, fillAt[k] + 1], [0, 1], easeOut)
                        const kick = Math.max(0, 1 - Math.abs(frame - fillAt[k]) / 4)
                        const chase = frame >= tDias ? Math.max(0, 1 - Math.abs((((frame - tDias) / 2.2 - k) % DAYS + DAYS) % DAYS - 0.5) / 1.4) : 0
                        return (
                          <g key={k}>
                            <path d={arc(RING_R, a0, a1)} fill="none" stroke={interpolateColors(split, [0, 1], [PAPER.soft, '#34383B'])} strokeWidth={6 + split * 16} strokeLinecap="round" />
                            {f > 0 && <path d={arc(RING_R, a0, a1)} fill="none" stroke={C.sage} strokeWidth={22 + kick * 12} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - f} />}
                            {f > 0 && <path d={arc(RING_R, a0, a1)} fill="none" stroke="#fff" strokeWidth={22} strokeLinecap="round" opacity={Math.max(kick * 0.8, chase * 0.55)} />}
                          </g>
                        )
                      })
                    )}
                  </svg>

                  {/* Lo tuyo, girando alrededor */}
                  {SATS.map((logo, i) => {
                    const land = sp(satAt(i), 13, 0.7)
                    const a = ((-90 + i * 60 + spin) * Math.PI) / 180
                    const r = (HUB_R + (1 - land) * 900) * (1 - suck)
                    if (frame < satAt(i) || suck >= 1) return null
                    return (
                      <div key={i} style={{ position: 'absolute', left: Math.cos(a) * r, top: Math.sin(a) * r, transform: `translate(-50%, -50%) scale(${(0.5 + Math.min(1, land) * 0.5) * (1 - suck * 0.8)})`, opacity: 1 - suck ** 3 }}>
                        <LogoTile size={124}>{logo}</LogoTile>
                      </div>
                    )
                  })}

                  {/* SellNode en el centro */}
                  {coreOut < 1 && (
                    <div style={{ position: 'absolute', left: 0, top: 0, width: 200, height: 200, marginLeft: -100, marginTop: -100, borderRadius: 48, backgroundColor: '#17191B', border: '3px solid #34383B', boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 ${70 + throb * 600}px rgba(236,60,50,${0.26 + suck * 0.3})`, transform: `scale(${(1.5 - Math.min(1.05, coreIn) * 0.5) * (1 + throb + suck * 0.18) * (1 - coreOut)})`, opacity: 1 - coreOut }}>
                      <Img src={staticFile('brand/sellnode-simbolo.svg')} style={{ width: 116 }} />
                    </div>
                  )}

                  {/* El contador: en menos de 8 días */}
                  {frame >= tDays - 1 && (
                    <>
                      <div style={{ position: 'absolute', left: -400, width: 800, top: -306 }}>
                        <Say words={range(words, 'en', 'de')} style={{ ...bold(TYPE.body), color: PAPER.mid, flexWrap: 'nowrap' }} />
                      </div>
                      <div style={{ position: 'absolute', left: -400, width: 800, top: -216, height: 400, textAlign: 'center', ...bold(400, '-0.04em'), lineHeight: '400px', fontVariantNumeric: 'tabular-nums', opacity: Math.min(1, numIn * 1.6), transform: `scale(${(0.5 + numIn * 0.5) * (1 + numBump)})` }}>{day}</div>
                      <div style={{ position: 'absolute', left: -400, width: 800, top: 176 }}>
                        <Say words={range(words, 'dias', 'dias')} clean style={{ ...bold(TYPE.headline), flexWrap: 'nowrap' }} />
                      </div>
                    </>
                  )}
                </div>
              </AbsoluteFill>
            </Impact>
          </Scene>
        </AbsoluteFill>
      )}

      {/* ── 3 · Después: soporte directo por WhatsApp, en español ── */}
      {frame >= tPush - 7 && (
        <AbsoluteFill style={{ transform: `translateY(${(1 - push) * 1080}px)` }}>
          <Scene from={tPush - 7} to={dur + 60} cut>
            <Impact soft={[tWa + 2]} tone="ivory" sound={false}>
              <AbsoluteFill style={{ backgroundColor: C.ivory, color: C.ink }}>
                <AbsoluteFill style={{ backgroundImage: DOTS_LIGHT, backgroundSize: '56px 56px', backgroundPosition: `${frame * 0.35}px ${frame * 0.22}px` }} />

                <div style={{ position: 'absolute', left: GRID.marginX, top: 286 }}>
                  <Say words={range(words, 'despues', 'tienes')} align="left" style={{ ...bold(88), color: INK.mid, lineHeight: 1.2, flexWrap: 'nowrap' }} />
                  <Say words={range(words, 'soporte', 'directo')} ghost align="left" style={{ ...bold(TYPE.title), lineHeight: 1.2, flexWrap: 'nowrap' }} />
                  <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
                    <Say words={range(words, 'por', 'whatsapp')} ghost align="left" style={{ ...bold(TYPE.title), lineHeight: 1.2, flexWrap: 'nowrap' }} />
                    {(() => {
                      const s = sp(tWa, 9, 0.6)
                      const burst = interpolate(frame, [tWa + 2, tWa + 14], [0, 1], easeOut)
                      return (
                        <span style={{ position: 'relative', display: 'inline-flex', marginTop: 8 }}>
                          {burst > 0 && burst < 1 && <span style={{ position: 'absolute', inset: 0, borderRadius: 34, border: `5px solid ${C.sage}`, opacity: 1 - burst, transform: `scale(${1 + burst * 0.9})` }} />}
                          <span style={{ display: 'inline-flex', opacity: Math.min(1, s * 1.6), transform: `scale(${2.2 - Math.min(1.1, s) * 1.2}) rotate(${(1 - Math.min(1, s)) * -16}deg)` }}>
                            <LogoTile size={132}><WhatsAppLogo size={90} /></LogoTile>
                          </span>
                        </span>
                      )
                    })()}
                  </div>
                  <Say words={range(words, 'en', 'espanol', 1)} ghost align="left" style={{ ...bold(TYPE.title), lineHeight: 1.2, flexWrap: 'nowrap' }} />
                </div>

                {/* El chat con el equipo: llega un poco después que la escena y crece con cada mensaje */}
                <div style={{ position: 'absolute', left: 1160, top: 540, width: 640, borderRadius: 32, backgroundColor: '#fff', boxShadow: CARD_SHADOW, boxSizing: 'border-box', padding: '28px 32px', display: 'flex', flexDirection: 'column', overflow: 'hidden', transform: `translateY(-50%) translateY(${(1 - sp(tPush + 1, 14, 0.8)) * 300}px)` }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
                    <span style={{ width: 96, height: 96, borderRadius: '50%', backgroundColor: C.ivory, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>
                      <Img src={staticFile('brand/sellnode-simbolo.svg')} style={{ width: 58 }} />
                    </span>
                    <div>
                      <div style={{ ...bold(48), whiteSpace: 'nowrap', lineHeight: 1.15 }}>Equipo SellNode</div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 14, ...bold(TYPE.micro), color: C.sage, lineHeight: 1.1, whiteSpace: 'nowrap' }}>
                        <span style={{ width: 20, height: 20, borderRadius: '50%', backgroundColor: C.sage, boxShadow: `0 0 0 ${5 + Math.sin(frame / 5) * 4}px rgba(79,122,94,0.22)` }} />
                        en línea
                      </div>
                    </div>
                  </div>
                  <div style={{ height: 3, backgroundColor: C.line, marginTop: 22, borderRadius: 2 }} />

                  {/* Cada mensaje abre su hueco y la tarjeta crece con él */}
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    {/* Tú preguntas */}
                    {slot(tYou, 140, (
                      <div style={{ alignSelf: 'flex-end', width: 450, height: 114, borderRadius: '32px 32px 8px 32px', backgroundColor: C.ivory, padding: '26px 30px 0', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: 14, transform: `translateX(${(1 - interpolate(frame, [tYou, tYou + 9], [0, 1], back)) * 240}px)` }}>
                        {bar('100%', 22, GREY)}
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          {bar('52%', 22, GREY)}
                          <Read from={tYou + 8} readAt={tReply + 3} />
                        </div>
                      </div>
                    ))}

                    {/* El equipo escribe y responde */}
                    {slot(tTyping, 112 + sp(tReply, 12, 0.6) * 82, (() => {
                      const grow = sp(tReply, 12, 0.6)
                      return (
                        <div style={{ alignSelf: 'flex-start', width: 150 + grow * 350, height: 88 + grow * 82, borderRadius: '32px 32px 32px 8px', backgroundColor: C.ink, boxSizing: 'border-box', padding: '0 30px', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 16, overflow: 'hidden', transform: `scale(${0.5 + Math.min(1.04, sp(tTyping, 10, 0.5)) * 0.5})`, transformOrigin: 'left bottom' }}>
                          {frame < tReply ? typing(tTyping, '#fff') : ['100%', '100%', '60%'].map((w, k) => (
                            <div key={k} style={{ opacity: interpolate(frame, [tReply + 2 + k * 2, tReply + 7 + k * 2], [0, 1], easeOut), transformOrigin: 'left', transform: `scaleX(${interpolate(frame, [tReply + 2 + k * 2, tReply + 9 + k * 2], [0.2, 1], easeOut)})` }}>{bar(w, 22, 'rgba(255,255,255,0.42)')}</div>
                          ))}
                        </div>
                      )
                    })())}

                    {/* Y tú, en tu idioma */}
                    {slot(tEs, 134, (
                      <div style={{ alignSelf: 'flex-end', height: 110, borderRadius: '32px 32px 8px 32px', backgroundColor: C.ivory, padding: '0 26px 0 34px', boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 20, transform: `scale(${0.4 + Math.min(1.05, sp(tEs, 10, 0.55)) * 0.6})`, transformOrigin: 'right bottom' }}>
                        {bar(190, 22, GREY)}
                        <Tick from={tEs + 6} size={62} color={C.sage} />
                      </div>
                    ))}

                    {/* El equipo sigue ahí */}
                    {slot(tEs + 18, 112, (
                      <div style={{ alignSelf: 'flex-start', width: 150, height: 88, borderRadius: '32px 32px 32px 8px', backgroundColor: C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${0.5 + Math.min(1.04, sp(tEs + 18, 10, 0.5)) * 0.5})`, transformOrigin: 'left bottom' }}>
                        {typing(tEs + 18, '#fff')}
                      </div>
                    ))}
                  </div>
                </div>
              </AbsoluteFill>
            </Impact>
          </Scene>
        </AbsoluteFill>
      )}

      {/* ── Sonido ── */}
      <Sfx at={tTeam + 1} name="pop" volume={0.2} />
      <Sfx at={tStudy - 1} name="whoosh" volume={0.1} />
      {studyAt.map((f, k) => <Sfx key={`s${k}`} at={f + 5} name="click" volume={0.22} pitch={1 + k * 0.06} />)}
      {doneAt.map((f, i) => <Sfx key={`d${i}`} at={f + 1} name="pop" volume={0.22} pitch={1 + i * 0.06} />)}
      <Sfx at={tConf - 3} name="whoosh" volume={0.1} />
      {togAt.map((f, k) => <Sfx key={`t${k}`} at={f + 1} name="click" volume={0.24} pitch={1.12 + k * 0.06} />)}
      <Sfx at={tJoin - 2} name="whoosh" volume={0.1} />
      <Sfx at={tClosers + 3} name="pop" volume={0.22} pitch={1.12} />
      <Sfx at={tSetters + 3} name="pop" volume={0.22} pitch={1.18} />
      <Sfx at={tIn - 2} name="whoosh" volume={0.18} />
      {SATS.map((_, i) => <Sfx key={`e${i}`} at={satAt(i) + 3} name="click" volume={0.18} pitch={0.94 + i * 0.05} />)}
      <Sfx at={tInside + 10} name="whoosh" volume={0.12} />
      <Sfx at={tEight - 12} name="riser" volume={0.16} />
      {fillAt.slice(0, DAYS - 1).map((f, k) => (k % 2 === 0 ? <Sfx key={`f${k}`} at={f} name="pop" volume={0.18} pitch={1 + k * 0.05} /> : null))}
      <Sfx at={tDias + 1} name="ding" volume={0.3} />
      <Sfx at={tPush - 4} name="whoosh" volume={0.16} />
      <Sfx at={tYou + 3} name="pop" volume={0.2} />
      <Sfx at={tReply + 1} name="pop" volume={0.2} pitch={1.06} />
      <Sfx at={tWa + 1} name="pop" volume={0.24} pitch={1.12} />
      <Sfx at={tEs + 1} name="pop" volume={0.2} pitch={1.18} />
      <Sfx at={tEs + 8} name="ding" volume={0.26} />
    </AbsoluteFill>
  )
}
