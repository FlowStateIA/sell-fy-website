import type { CSSProperties, ReactNode } from 'react'
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion'

import { AppShot, Count, Cursor, Impact, Reveal, Say, Scene, Sfx, clamp, range, useAt, type BlockProps } from '../kit'
import { ExcelLogo, LineIcon, LogoTile, SomeoneLogo, WhatsAppLogo } from '../logos'
import { C, FONT, GRID, INK, PAPER, TYPE } from '../theme'

/**
 * C7 · Todas tus llamadas, centralizadas. Seis escenas, cada corte distinto:
 *  1. Las llamadas sueltas se ordenan en una lista; al lado, los chats y las
 *     hojas donde antes se reportaba, que se tachan y caen.
 *  2. La lista dibujada se abre y es la vista de Llamadas: los tres pasos con la
 *     cámara en cada uno, el funnel atribuido y la venta creada con sus comisiones.
 *  3. Los resultados del modelo: reserva, seguimiento, no show (se destapa).
 *  4. Las métricas semana a semana, columna por columna, y por persona (sube).
 *  5. Las horas de análisis, a oscuras (se cierra como una persiana).
 *  6. El reloj se abre y todo queda a la vista: cada persona con su cierre.
 * Las cifras son las de las vistas: $4,000, $400 y $120 (Llamadas); 79 %, 32 %,
 * $22,000 y $14,000 (Equipo, semana actual); 29 %, 24 % y 18 % de cierre por
 * persona (Equipo, por persona).
 */

const ease = { ...clamp, easing: Easing.inOut(Easing.cubic) }
const easeOut = { ...clamp, easing: Easing.out(Easing.cubic) }
const easeIn = { ...clamp, easing: Easing.in(Easing.cubic) }
const back = { ...clamp, easing: Easing.out(Easing.back(1.4)) }
const bold = (size: number, tracking = size >= 104 ? '-0.045em' : '-0.03em'): CSSProperties => ({ fontSize: size, fontWeight: 700, letterSpacing: tracking })
const DOTS_DARK = 'radial-gradient(rgba(255,255,255,0.07) 2px, transparent 2.5px)'
const CARD_SHADOW = '0 2px 6px rgba(21,23,24,0.06), 0 36px 80px rgba(21,23,24,0.14)'
const lerp = (a: number, b: number, p: number) => a + (b - a) * p
const grey = (w: number | string, h = 18, color: string = C.line): ReactNode => <div style={{ width: w, height: h, borderRadius: h / 2, backgroundColor: color, flex: 'none' }} />

/* ─────────────── Piezas ─────────────── */

/** Anillo que se llena y dibuja su marca: lo resuelto. */
function Check({ from, size = 76, color = C.sage }: { from: number; size?: number; color?: string }) {
  const frame = useCurrentFrame()
  const fill = interpolate(frame, [from, from + 4], [0, 1], easeOut)
  const draw = interpolate(frame, [from + 1, from + 8], [0, 1], easeOut)
  const pulse = Math.max(0, 1 - Math.abs(frame - from - 4) / 4) * 0.16
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" style={{ flex: 'none', transform: `scale(${1 + pulse})` }}>
      <circle cx="20" cy="20" r="17.5" fill={color} fillOpacity={fill} stroke={color} strokeWidth="2.5" />
      <path d="M11.5 20.5 L17.5 26.5 L29 14.5" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - draw} />
    </svg>
  )
}

/** Las cinco llamadas de la vista: quién y con qué closer. */
const CALLS = [
  { name: 'Carla P.', closer: 'Laura M.', x: 130, y: 430, rot: -6 },
  { name: 'Julián R.', closer: 'Andrés R.', x: 1090, y: 410, rot: 5 },
  { name: 'Marcela D.', closer: 'Laura M.', x: 600, y: 615, rot: -3 },
  { name: 'Tomás E.', closer: 'Sofía T.', x: 170, y: 835, rot: 6 },
  { name: 'Paula N.', closer: 'Andrés R.', x: 1110, y: 850, rot: -5 },
]
/** La lista donde quedan: es el mismo sitio desde el que se abre la vista. */
const BOX = { x: 1080, y: 396, w: 720, h: 624 }
const CARD_W = 680
const CARD_H = 92

function CallCard({ name, closer, ping }: { name: string; closer: string; ping: number }) {
  return (
    <div style={{ width: CARD_W, height: CARD_H, borderRadius: 24, backgroundColor: '#fff', color: C.ink, display: 'flex', alignItems: 'center', gap: 18, padding: '0 24px 0 12px', boxSizing: 'border-box', boxShadow: '0 16px 40px rgba(0,0,0,0.35)' }}>
      <span style={{ position: 'relative', display: 'inline-flex' }}>
        <LogoTile size={68} flat><LineIcon name="call" size={48} /></LogoTile>
        <span style={{ position: 'absolute', top: -8, right: -8, width: 30, height: 30, borderRadius: '50%', backgroundColor: C.red, border: '4px solid #fff', boxSizing: 'border-box', opacity: ping, transform: `scale(${0.4 + ping * 0.6})` }} />
      </span>
      <span style={{ ...bold(TYPE.label), whiteSpace: 'nowrap' }}>{name}</span>
      <span style={{ marginLeft: 'auto', ...bold(TYPE.micro), color: INK.mid, whiteSpace: 'nowrap' }}>{closer}</span>
    </div>
  )
}

/** Ficha de una herramienta vieja: logo, nombre y lo que hay adentro; se tacha en `strike`. */
const TOOL_W = 450
const TOOL_H = 476
function OldTool({ logo, title, strike, children }: { logo: ReactNode; title: ReactNode; strike: number; children: ReactNode }) {
  return (
    <div style={{ position: 'relative', width: TOOL_W, height: TOOL_H, borderRadius: 32, backgroundColor: '#fff', color: C.ink, padding: 26, boxSizing: 'border-box' }}>
      <div style={{ filter: `grayscale(${strike})`, opacity: 1 - strike * 0.5 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 22, height: 104 }}>
          <LogoTile size={92} flat>{logo}</LogoTile>
          <div style={{ ...bold(TYPE.label), lineHeight: 1.02 }}>{title}</div>
        </div>
        <div style={{ marginTop: 18 }}>{children}</div>
      </div>
      <svg width={TOOL_W} height={TOOL_H} viewBox={`0 0 ${TOOL_W} ${TOOL_H}`} style={{ position: 'absolute', inset: 0 }}>
        <path d={`M30 ${TOOL_H - 34} L${TOOL_W - 30} 34`} fill="none" stroke={C.red} strokeWidth={16} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - strike} opacity={strike > 0 ? 1 : 0} />
      </svg>
    </div>
  )
}

/** Quién reportaba: el equipo, con los nombres de la vista. */
const TEAM = ['Laura', 'Andrés', 'Sofía']

/** Un paso del registro: número, y su nombre cuando la voz lo dice; al pasar, queda hecho. */
function Step({ n, label, slotAt, onAt, doneAt }: { n: number; label: string; slotAt: number; onAt: number; doneAt: number }) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const slot = spring({ frame: frame - slotAt, fps, config: { damping: 10, mass: 0.5 } })
  const on = interpolate(frame, [onAt, onAt + 8], [0, 1], { ...clamp, easing: Easing.out(Easing.exp) })
  const done = frame >= doneAt
  const hit = Math.max(0, 1 - Math.abs(frame - onAt - 3) / 5) * 0.1
  return (
    <div style={{ display: 'flex', alignItems: 'center', height: 112, borderRadius: 56, padding: '0 22px', backgroundColor: C.ink, color: '#fff', boxShadow: '0 20px 50px rgba(0,0,0,0.3)', opacity: Math.min(1, slot * 1.5), transform: `translateY(${(1 - slot) * 90}px) scale(${1 + hit})` }}>
      {done ? (
        <Check from={doneAt} size={68} />
      ) : (
        <span style={{ width: 68, height: 68, borderRadius: '50%', boxSizing: 'border-box', border: `4px solid ${on > 0.5 ? '#fff' : '#5C605F'}`, backgroundColor: on > 0.5 ? '#fff' : 'transparent', color: on > 0.5 ? C.ink : PAPER.soft, ...bold(44, '0'), display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>{n}</span>
      )}
      <span style={{ overflow: 'hidden', whiteSpace: 'nowrap', maxWidth: on * 520, paddingLeft: on * 20, paddingRight: on * 14, ...bold(TYPE.label), lineHeight: '112px', color: done ? PAPER.mid : '#fff' }}>
        <span style={{ display: 'inline-block', transform: `translateY(${(1 - on) * 100}%)` }}>{label}</span>
      </span>
    </div>
  )
}

/** Comisión que nace de la venta: de quién, cuánto y con qué porcentaje. */
function CommissionCard({ role, pct, amount, from }: { role: string; pct: string; amount: number; from: number }) {
  return (
    <div style={{ width: 640, height: 180, borderRadius: 32, backgroundColor: '#fff', color: C.ink, boxShadow: CARD_SHADOW, display: 'flex', alignItems: 'center', gap: 26, padding: '0 34px 0 30px', boxSizing: 'border-box' }}>
      <SomeoneLogo size={104} />
      <div>
        <div style={{ ...bold(TYPE.micro), color: INK.mid, whiteSpace: 'nowrap' }}>{role}</div>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 20, whiteSpace: 'nowrap' }}>
          <span style={{ ...bold(TYPE.title), lineHeight: 1 }}><Count from={from + 3} to={amount} prefix="$" frames={12} /></span>
          <span style={{ ...bold(TYPE.micro), color: INK.soft }}>{pct}</span>
        </div>
      </div>
    </div>
  )
}

/** Dibujos de los tres resultados: se trazan solos (`p` de 0 a 1). */
function OutcomeIcon({ kind, p, t }: { kind: 'reserva' | 'seguimiento' | 'noshow'; p: number; t: number }) {
  const dash = { pathLength: 1, strokeDasharray: '1', strokeDashoffset: 1 - p, fill: 'none', strokeWidth: 6, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
  return (
    <svg width={280} height={280} viewBox="0 0 100 100" style={{ flex: 'none' }}>
      {kind === 'reserva' && (
        <>
          <path d="M24 12 H76 V88 L50 70 L24 88 Z" stroke={C.sage} {...dash} />
          <text x="50" y="54" textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={38} fill={C.sage} opacity={Math.max(0, p * 2 - 1)}>$</text>
        </>
      )}
      {kind === 'seguimiento' && (
        <>
          <circle cx="50" cy="50" r="38" stroke={C.ink} {...dash} />
          <path d="M50 50 V26" stroke={C.ink} {...dash} transform={`rotate(${t * 9} 50 50)`} />
          <path d="M50 50 H68" stroke={C.ink} {...dash} transform={`rotate(${t * 0.75} 50 50)`} />
        </>
      )}
      {kind === 'noshow' && (
        <>
          <circle cx="50" cy="34" r="15" stroke={INK.soft} {...dash} />
          <path d="M20 88 C22 66 36 58 50 58 S78 66 80 88" stroke={INK.soft} {...dash} />
          <path d="M14 14 L86 90" stroke={C.red} {...dash} strokeWidth={9} strokeDashoffset={1 - Math.max(0, p * 2 - 1)} />
        </>
      )}
    </svg>
  )
}

const OUTCOMES: { kind: 'reserva' | 'seguimiento' | 'noshow'; label: string }[] = [
  { kind: 'reserva', label: 'Reserva' },
  { kind: 'seguimiento', label: 'Seguimiento' },
  { kind: 'noshow', label: 'No show' },
]

/** Las cuatro métricas de la semana actual, con la columna de la tabla donde se leen semana a semana. */
const METRICS = [
  { label: 'Show up', value: 79, suffix: ' %', prefix: '', col: { x: 0.468, w: 0.058 }, cx: 0.6 },
  { label: 'Cierre', value: 32, suffix: ' %', prefix: '', col: { x: 0.698, w: 0.081 }, cx: 0.66 },
  { label: 'Vendido', value: 22000, suffix: '', prefix: '$', col: { x: 0.833, w: 0.047 }, cx: 0.7 },
  { label: 'Cobrado', value: 14000, suffix: '', prefix: '$', col: { x: 0.9365, w: 0.048 }, cx: 0.72 },
]

/** Cada closer con su cierre por llamada, como en la tabla de Equipo. */
const PEOPLE = [
  { name: 'Laura M.', cierre: 29 },
  { name: 'Andrés R.', cierre: 24 },
  { name: 'Sofía T.', cierre: 18 },
]

/** Empuje de `Scene` en un cuadro: para calzar un recorte con lo que hay dentro de la escena. */
const scenePush = (frame: number, from: number, to: number) => 1 + (0.05 * Math.max(0, frame - from)) / Math.max(1, Math.min(to - from, 600))

export function C7({ words, dur }: BlockProps) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const at = useAt(words)

  /* ── Tiempos, todos tomados de la voz ── */
  const tC = at('centralizadas')
  const tTeam = at('tu') - 2
  const tEquipo = at('equipo') - 2
  const tReport = at('reportar') - 2
  const tChats = at('chats') - 2
  const tHojas = at('hojas') - 2
  const tStrike = at('sueltas')
  const tExp = at('y', 1) - 3
  const tTres = at('tres') - 2
  const tRes = at('resultado') - 2
  const tClick = tRes + 15
  const tMonto = at('monto') - 2
  const tForma = at('forma') - 2
  const tPago = at('pago') - 2
  const tEl = at('el') - 2
  const tSolo = at('solo')
  const tLa = at('la') - 2
  const tCreada = at('creada')
  const tCut = tCreada + 1
  const tCom = at('comision') - 2
  const tSet = at('del', 1) - 2
  const tLos = at('los') - 3
  const outAt = [at('reserva') - 2, at('seguimiento') - 2, at('no') - 2]
  const tPush = at('y', 4) - 5
  const tMet = at('metricas')
  const tSem = at('semana') - 3
  const metAt = [at('show', 1) - 3, at('cierre') - 3, at('vendido') - 3, at('cobrado') - 3]
  const tCada = at('cada') - 3
  const tLo = at('lo', 2)
  const tAna = at('analisis')
  const tAhora = at('ahora')
  const tVista = at('vista')
  const tDir = at('dirigir')

  /* ── Escena 1 ── */
  const A_TO = tExp + 14
  const hop = Math.floor(Math.max(0, frame) / 7) % CALLS.length
  const box = spring({ frame: frame - tC + 2, fps, config: { damping: 14, mass: 0.6 } })
  const chat = interpolate(frame, [tChats, tChats + 10], [0, 1], back)
  const sheet = spring({ frame: frame - tHojas, fps, config: { damping: 11, mass: 0.7 } })
  const strike = (k: number) => interpolate(frame, [tStrike + k * 4, tStrike + 7 + k * 4], [0, 1], { ...clamp, easing: Easing.out(Easing.exp) })
  const fall = interpolate(frame, [tExp, tExp + 10], [0, 1], easeIn)

  /* ── La lista se abre y es la vista ── */
  const grow = interpolate(frame, [tExp, tExp + 12], [0, 1], ease)
  const sA = scenePush(frame, 0, A_TO)
  const edge = (v: number, mid: number) => mid + (v - mid) * sA
  const inset = [edge(BOX.y, 540), 1920 - edge(BOX.x + BOX.w, 960), 1080 - edge(BOX.y + BOX.h, 540), edge(BOX.x, 960)].map(v => Math.max(0, v * (1 - grow)))

  /* ── Escena 2 ── */
  const trackOut = interpolate(frame, [tEl - 6, tEl + 2], [0, 1], easeIn)
  const tagIn = interpolate(frame, [tEl - 3, tEl + 8], [0, 1], back)
  const tagOut = interpolate(frame, [tLa - 6, tLa + 1], [0, 1], easeIn)
  const sale = spring({ frame: frame - tCreada - 3, fps, config: { damping: 9, mass: 0.6 } })
  const com1 = interpolate(frame, [tCom, tCom + 10], [0, 1], back)
  const com2 = interpolate(frame, [tSet, tSet + 10], [0, 1], back)

  /* ── Cortes ── */
  const push = interpolate(frame, [tPush, tPush + 10], [0, 1], ease)
  const shut = interpolate(frame, [tLo - 7, tLo], [0, 1], easeIn)
  const blade = shut * 541
  const iris = interpolate(frame, [tAhora - 3, tAhora + 9], [150, 2300], { ...clamp, easing: Easing.in(Easing.quad) })
  const CLOCK = { x: 1630, y: 286 }

  /* ── Escena 6 ── */
  const rows = interpolate(frame, [tDir, tDir + 7], [0, 1], { ...clamp, easing: Easing.out(Easing.exp) })

  /* ── Escena 5 ── */
  const ring = interpolate(frame, [tLo - 3, tLo + 9], [0, 1], easeOut)
  const cut = interpolate(frame, [tAna + 12, tAna + 18], [0, 1], { ...clamp, easing: Easing.out(Easing.exp) })
  const spin = Math.min(frame, tAna + 10) - tLo

  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      {/* ── 1 · Las llamadas sueltas quedan en una lista; los chats y las hojas, tachados ── */}
      <Scene from={0} to={A_TO} cut>
        <Impact soft={[tC + 5]}>
          <AbsoluteFill style={{ backgroundColor: C.black, color: '#fff' }}>
            <AbsoluteFill style={{ backgroundImage: DOTS_DARK, backgroundSize: '56px 56px', backgroundPosition: `${frame * 0.35}px ${frame * 0.22}px` }} />

            {/* El titular: puesto desde el primer cuadro, se enciende con la voz */}
            <div style={{ position: 'absolute', left: GRID.marginX, top: GRID.marginY }}>
              <Say words={range(words, 'todas', 'llamadas')} ghost align="left" out={tTeam - 4} style={{ ...bold(TYPE.headline), lineHeight: 1.1, flexWrap: 'nowrap' }} />
              <Say words={range(words, 'quedan', 'centralizadas')} ghost clean align="left" mark={['centralizadas']} out={tTeam - 3} style={{ ...bold(TYPE.headline), lineHeight: 1.1, flexWrap: 'nowrap' }} />
            </div>
            <div style={{ position: 'absolute', left: GRID.marginX, top: GRID.marginY }}>
              <Say words={range(words, 'tu', 'de')} cap align="left" out={tExp - 2} style={{ ...bold(TYPE.headline), lineHeight: 1.1, flexWrap: 'nowrap' }} />
              <Say words={range(words, 'reportar', 'ventas')} align="left" out={tExp - 1} style={{ ...bold(TYPE.headline), lineHeight: 1.1, flexWrap: 'nowrap' }} />
            </div>

            {/* La lista: el marco aparece cuando las llamadas se ordenan */}
            <div style={{ position: 'absolute', left: BOX.x, top: BOX.y, width: BOX.w, height: BOX.h, borderRadius: 36, backgroundColor: '#17191B', border: '2px solid #34383B', boxSizing: 'border-box', opacity: Math.min(1, box * 1.4), transform: `scale(${0.92 + Math.min(1.06, box) * 0.08})` }}>
              <div style={{ position: 'absolute', left: 28, right: 22, top: 10, height: 76, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={bold(TYPE.label)}>Llamadas</span>
                <Check from={tC + 14} size={60} />
              </div>
            </div>
            {CALLS.map((c, i) => {
              const land = spring({ frame: frame + 16 - i * 2, fps, config: { damping: 13, mass: 0.7 } })
              const p = spring({ frame: frame - tC - i * 2, fps, config: { damping: 13, mass: 0.7 } })
              const drift = 1 - Math.min(1, p)
              const x = lerp(c.x + Math.sin(frame / 19 + i * 1.7) * 14, BOX.x + 20, p)
              const y = lerp(c.y + Math.cos(frame / 23 + i) * 10, BOX.y + 96 + i * (CARD_H + 12), p)
              const ping = frame < tC && hop === i ? Math.min(1, (Math.max(0, frame) % 7) / 2) : 0
              return (
                <div key={c.name} style={{ position: 'absolute', left: x, top: y, transformOrigin: 'center', transform: `translateY(${(1 - land) * 240}px) rotate(${(c.rot + Math.sin(frame / 15 + i) * 1.2) * drift}deg) scale(${0.94 + Math.min(1, p) * 0.06 + ping * 0.04})`, opacity: Math.min(1, land * 1.4) }}>
                  <CallCard name={c.name} closer={c.closer} ping={ping} />
                </div>
              )
            })}

            {/* El equipo y las ventas que reportaba */}
            {TEAM.map((name, i) => {
              const t0 = tEquipo + i * 3
              if (frame < t0 - 1) return null
              const p = spring({ frame: frame - t0, fps, config: { damping: 11, mass: 0.5 } })
              const say = spring({ frame: frame - tReport - i * 4, fps, config: { damping: 9, mass: 0.45 } })
              const gone = interpolate(frame, [(i < 2 ? tChats : tHojas) + 2, (i < 2 ? tChats : tHojas) + 9], [0, 1], easeIn)
              return (
                <div key={name} style={{ position: 'absolute', left: GRID.marginX + i * 310, top: BOX.y, opacity: 1 - fall, transform: `translateY(${fall * -160}px)` }}>
                  <div style={{ position: 'absolute', left: 60, top: 96, height: 74, borderRadius: '8px 26px 26px 26px', padding: '0 26px', backgroundColor: C.ivory, color: C.ink, ...bold(TYPE.micro), lineHeight: '74px', whiteSpace: 'nowrap', transformOrigin: 'top left', opacity: Math.min(1, say * 1.6) * (1 - gone), transform: `translateY(${gone * 90}px) scale(${Math.max(0, say) * (1 - gone * 0.6)})` }}>Venta</div>
                  <div style={{ position: 'relative', width: 290, height: 104, borderRadius: 52, backgroundColor: '#fff', color: C.ink, display: 'flex', alignItems: 'center', gap: 18, padding: '0 14px', boxSizing: 'border-box', opacity: Math.min(1, p * 1.6), transform: `scale(${0.6 + p * 0.4})` }}>
                    <SomeoneLogo size={76} />
                    <span style={{ ...bold(48), whiteSpace: 'nowrap' }}>{name}</span>
                  </div>
                </div>
              )
            })}

            {/* Donde se reportaba antes: chats y hojas sueltas */}
            {frame >= tChats - 1 && (
              <div style={{ position: 'absolute', left: GRID.marginX, top: 538, opacity: Math.min(1, Math.max(0, chat) * 1.6) * (1 - fall), transform: `translate(${(1 - chat) * -700}px, ${fall * 420}px) rotate(${-1.5 - fall * 12}deg)` }}>
                <OldTool logo={<WhatsAppLogo size={60} />} title="Chats" strike={strike(0)}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {[250, 320, 210, 300].map((w, k) => {
                      const b = spring({ frame: frame - tChats - 4 - k * 3, fps, config: { damping: 12, mass: 0.4 } })
                      const mine = k % 2 === 1
                      return (
                        <div key={k} style={{ alignSelf: mine ? 'flex-end' : 'flex-start', width: w, height: 60, borderRadius: 22, backgroundColor: mine ? C.line : C.ivory, display: 'flex', alignItems: 'center', padding: '0 22px', boxSizing: 'border-box', opacity: Math.min(1, b * 1.5), transform: `translateY(${(1 - b) * 36}px) scale(${0.8 + b * 0.2})` }}>{grey('72%', 14, mine ? '#C9C6BE' : C.line)}</div>
                      )
                    })}
                  </div>
                </OldTool>
              </div>
            )}
            {frame >= tHojas - 1 && (
              <div style={{ position: 'absolute', left: 590, top: 538, opacity: Math.min(1, sheet * 1.6) * (1 - fall), transform: `translate(0px, ${(1 - Math.min(1, sheet)) * 560 + fall * 520}px) rotate(${3 + (1 - sheet) * 14 + fall * 14}deg)` }}>
                <OldTool logo={<ExcelLogo size={60} />} title={<>Hojas<br />sueltas</>} strike={strike(1)}>
                  <div style={{ border: `3px solid ${C.line}`, borderRadius: 14, overflow: 'hidden' }}>
                    {[0, 1, 2, 3, 4].map(r => {
                      const rp = interpolate(frame, [tHojas + 4 + r * 2, tHojas + 10 + r * 2], [0, 1], easeOut)
                      return (
                        <div key={r} style={{ display: 'flex', height: 56, borderTop: r ? `3px solid ${C.line}` : 'none', backgroundColor: r === 0 ? C.ivory : '#fff', opacity: rp }}>
                          {[0, 1, 2].map(k => (
                            <div key={k} style={{ flex: k === 0 ? 1.4 : 1, borderLeft: k ? `3px solid ${C.line}` : 'none', display: 'flex', alignItems: 'center', padding: '0 14px' }}>
                              {(r * 3 + k) % 4 !== 3 && grey(`${46 + ((r * 5 + k * 3) % 4) * 14}%`, 14, r === 0 ? '#C9C6BE' : C.line)}
                            </div>
                          ))}
                        </div>
                      )
                    })}
                  </div>
                </OldTool>
              </div>
            )}
          </AbsoluteFill>
        </Impact>
      </Scene>

      {/* ── 2 · La vista de Llamadas: tres pasos, el funnel y la venta creada ── */}
      <AbsoluteFill style={{ clipPath: `inset(${inset[0]}px ${inset[1]}px ${inset[2]}px ${inset[3]}px round ${36 * (1 - grow)}px)`, opacity: interpolate(frame, [tExp, tExp + 3], [0, 1], easeOut) }}>
        <Scene from={tExp} to={tLos + 8} cut>
          {frame < tCut ? (
            <AppShot
              id="llamadas"
              hd
              until={tCut}
              segs={[
                { from: tExp, start: 1.5, rate: 0.25 },
                { from: tClick, start: 2.58, rate: 0.7 },
              ]}
              keys={[
                { f: tExp - 30, cx: -0.026, cy: 0.264, z: 2.0 },
                { f: tExp + 2, cx: 0.5, cy: 0.37, z: 1.12 },
                { f: tTres + 8, cx: 0.5, cy: 0.355, z: 1.16 },
                { f: tRes - 3, cx: 0.78, cy: 0.31, z: 2.3 },
                { f: tMonto - 1, cx: 0.555, cy: 0.31, z: 2.5 },
                { f: tForma - 2, cx: 0.5, cy: 0.475, z: 2.1 },
                { f: tEl - 2, cx: 0.44, cy: 0.32, z: 2.5 },
                { f: tLa - 2, cx: 0.56, cy: 0.7, z: 1.9 },
              ]}
              marks={[
                { from: tRes, to: tClick + 3, x: 0.822, y: 0.273, w: 0.161, h: 0.04 },
                { from: tMonto, to: tForma - 3, x: 0.501, y: 0.259, w: 0.141, h: 0.065 },
                { from: tForma, to: tPago - 2, x: 0.358, y: 0.357, w: 0.284, h: 0.217 },
                { from: tPago, to: tEl - 5, x: 0.358, y: 0.582, w: 0.284, h: 0.066 },
                { from: tEl + 6, to: tLa - 5, x: 0.357, y: 0.259, w: 0.143, h: 0.089 },
              ]}
              inside={
                <>
                  <Cursor from={tRes - 2} to={tClick} x0={0.72} y0={0.41} x1={0.846} y1={0.296} />
                  <Cursor from={tLa} to={tCut - 5} x0={0.5} y0={0.62} x1={0.6} y1={0.828} />
                </>
              }
            />
          ) : (
            /* El clic corta a la venta ya creada: otra toma, que se asienta hacia atrás */
            <AppShot
              id="llamadas"
              hd
              until={tLos + 10}
              segs={[{ from: tCut, start: 7.7, rate: 0.25 }]}
              keys={[
                { f: tCut - 14, cx: 0.325, cy: 0.47, z: 1.7 },
                { f: tCut + 6, cx: 0.34, cy: 0.475, z: 1.55 },
              ]}
              marks={[{ from: tCut + 7, to: tCom - 2, x: 0.0125, y: 0.235, w: 0.975, h: 0.043 }]}
            />
          )}
          <AbsoluteFill>
            {/* «Las registra en tres pasos», sobre el espacio libre de la vista */}
            <div style={{ position: 'absolute', left: 0, right: 0, top: 770, color: C.ink }}>
              <Say words={range(words, 'las', 'pasos')} cap clean mark={['tres', 'pasos']} out={tRes - 5} style={{ ...bold(TYPE.title), lineHeight: 1.1, flexWrap: 'nowrap' }} />
            </div>

            {/* Los tres pasos: los números entran con «tres» y cada nombre con su palabra */}
            <div style={{ position: 'absolute', left: 0, right: 0, bottom: 62, display: 'flex', justifyContent: 'center', gap: 20, transform: `translateY(${trackOut * 220}px)`, opacity: 1 - trackOut }}>
              <Step n={1} label="Resultado" slotAt={tTres} onAt={tRes} doneAt={tMonto} />
              <Step n={2} label="Monto" slotAt={tTres + 3} onAt={tMonto} doneAt={tForma} />
              <Step n={3} label="Forma de pago" slotAt={tTres + 6} onAt={tForma} doneAt={tPago + 7} />
            </div>

            {/* «El funnel se atribuye solo» */}
            {frame >= tEl - 4 && tagOut < 1 && (
              <div style={{ position: 'absolute', left: 0, right: 0, bottom: 62, display: 'flex', justifyContent: 'center', opacity: Math.min(1, Math.max(0, tagIn) * 1.6) * (1 - tagOut), transform: `translate(${(1 - tagIn) * 900}px, ${tagOut * 200}px)` }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 24, height: 124, borderRadius: 62, padding: '0 46px 0 24px', backgroundColor: C.ink, color: '#fff', boxShadow: '0 20px 50px rgba(0,0,0,0.3)' }}>
                  <Check from={tSolo} size={78} />
                  <Say words={range(words, 'el', 'solo')} ghost cap clean align="left" style={{ ...bold(TYPE.body), flexWrap: 'nowrap' }} />
                </div>
              </div>
            )}

            {/* La venta creada y las dos comisiones que nacen de ella */}
            {frame >= tCreada + 2 && (
              <div style={{ position: 'absolute', left: 0, right: 0, top: 652, display: 'flex', justifyContent: 'center', opacity: Math.min(1, sale * 1.6), transform: `scale(${1.5 - Math.min(1.05, sale) * 0.5})` }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 22, height: 112, borderRadius: 56, padding: '0 46px 0 20px', backgroundColor: C.sage, color: '#fff', boxShadow: '0 24px 60px rgba(79,122,94,0.45)' }}>
                  <svg width={78} height={78} viewBox="0 0 40 40" style={{ flex: 'none' }}>
                    <circle cx="20" cy="20" r="17.5" fill="#fff" />
                    <path d="M11.5 20.5 L17.5 26.5 L29 14.5" fill="none" stroke={C.sage} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - interpolate(frame, [tCreada + 5, tCreada + 12], [0, 1], easeOut)} />
                  </svg>
                  <span style={{ ...bold(TYPE.body), whiteSpace: 'nowrap' }}>Venta creada</span>
                  <span style={{ ...bold(TYPE.body), whiteSpace: 'nowrap', color: '#DCE7DF' }}>$4,000</span>
                </div>
              </div>
            )}
            <div style={{ position: 'absolute', left: 300, top: 784, opacity: Math.min(1, Math.max(0, com1) * 1.6), transform: `translateX(${(1 - com1) * -760}px)` }}>
              <CommissionCard role="Comisión closer" pct="10 %" amount={400} from={tCom} />
            </div>
            <div style={{ position: 'absolute', left: 980, top: 784, opacity: Math.min(1, Math.max(0, com2) * 1.6), transform: `translateX(${(1 - Math.min(1.03, com2)) * 760}px)` }}>
              <CommissionCard role="Comisión setter" pct="3 %" amount={120} from={tSet} />
            </div>
          </AbsoluteFill>
        </Scene>
      </AbsoluteFill>

      {/* ── 3 · Los resultados de tu modelo ── */}
      <Reveal at={tLos + 1}>
        <AbsoluteFill style={{ transform: `translateY(${-push * 1080}px)` }}>
          <Scene from={tLos - 6} to={tPush + 11} cut>
            <Impact soft={[outAt[2] + 3]}>
              <AbsoluteFill style={{ backgroundColor: C.black, color: '#fff' }}>
                <AbsoluteFill style={{ backgroundImage: DOTS_DARK, backgroundSize: '56px 56px', backgroundPosition: `${frame * 0.35}px ${frame * 0.22}px` }} />
                <div style={{ position: 'absolute', left: GRID.marginX, top: GRID.marginY }}>
                  <Say words={range(words, 'los', 'estan')} align="left" style={{ ...bold(TYPE.headline), lineHeight: 1.1, flexWrap: 'nowrap' }} />
                  <Say words={range(words, 'hechos', 'modelo')} clean align="left" mark={['modelo']} style={{ ...bold(TYPE.headline), lineHeight: 1.1, flexWrap: 'nowrap' }} />
                </div>
                {OUTCOMES.map((o, i) => {
                  const t0 = outAt[i]
                  const slot = spring({ frame: frame - (tLos - 8) - i * 3, fps, config: { damping: 14, mass: 0.6 } })
                  const p = spring({ frame: frame - t0, fps, config: { damping: i === 2 ? 9 : 12, mass: 0.6 } })
                  const draw = interpolate(frame, [t0 + 3, t0 + 15], [0, 1], easeOut)
                  const move = i === 0 ? `translateY(${(1 - p) * 220}px)` : i === 1 ? `perspective(1400px) rotateX(${(1 - Math.min(1, p)) * -88}deg)` : `scale(${1.5 - p * 0.5})`
                  const colour = i === 0 ? C.sage : i === 2 ? C.red : C.ink
                  const open = [0, 1, 2].filter(k => frame < outAt[k])
                  const lit = open.length > 0 && open[Math.floor(Math.max(0, frame - tLos) / 7) % open.length] === i
                  return (
                    <div key={o.kind} style={{ position: 'absolute', left: GRID.marginX + i * 570, top: 412, width: 540, height: 556 }}>
                      <div style={{ position: 'absolute', inset: 0, borderRadius: 32, border: `4px dashed ${lit ? PAPER.mid : '#4A4E50'}`, backgroundColor: lit ? 'rgba(255,255,255,0.05)' : 'transparent', boxSizing: 'border-box', opacity: Math.min(1, slot * 1.4) * (frame >= t0 + 4 ? 0 : 1), transform: `scale(${0.9 + slot * 0.1 + (lit ? 0.015 : 0)})`, display: 'flex', alignItems: 'center', justifyContent: 'center', ...bold(TYPE.display), color: lit ? PAPER.soft : '#3A3D3F' }}>{i + 1}</div>
                      {frame >= t0 && (
                        <div style={{ position: 'absolute', inset: 0, borderRadius: 32, backgroundColor: '#fff', color: C.ink, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 26, transformOrigin: i === 1 ? 'top center' : 'center', opacity: Math.min(1, p * 1.6), transform: move }}>
                          <OutcomeIcon kind={o.kind} p={draw} t={frame - t0} />
                          <div style={{ ...bold(TYPE.body), whiteSpace: 'nowrap' }}>{o.label}</div>
                          <div style={{ width: interpolate(frame, [t0 + 6, t0 + 16], [0, 150], easeOut), height: 10, borderRadius: 5, backgroundColor: colour }} />
                        </div>
                      )}
                    </div>
                  )
                })}
              </AbsoluteFill>
            </Impact>
          </Scene>
        </AbsoluteFill>
      </Reveal>

      {/* ── 4 · Las métricas, semana a semana y por persona ── */}
      <AbsoluteFill style={{ transform: `translateY(${(1 - push) * 1080}px)` }}>
        <Scene from={tPush} to={tLo + 2} cut>
          {frame < tCada ? (
            <AppShot
              id="equipo-semanal"
              hd
              until={tCada + 2}
              segs={[
                { from: tPush, start: 0, rate: 1.8 },
                { from: tPush + 30, start: 1.8, rate: 0.1 },
                { from: metAt[0], start: 0, rate: 2 },
                { from: metAt[1], start: 2.58, rate: 2 },
                { from: metAt[2], start: 5.02, rate: 2 },
                { from: metAt[3], start: 7.52, rate: 2 },
              ]}
              keys={[
                { f: tPush, cx: 0.5, cy: 0.46, z: 1.1 },
                { f: tMet + 2, cx: 0.6, cy: 0.33, z: 1.4 },
                { f: tSem, cx: 0.3, cy: 0.76, z: 1.8 },
                ...METRICS.map((m, i) => ({ f: metAt[i], cx: m.cx, cy: 0.74, z: 1.75 })),
              ]}
              marks={[
                { from: tMet + 6, to: tSem + 5, x: 0.207, y: 0.213, w: 0.7805, h: 0.126 },
                { from: tSem + 1, to: metAt[0] + 5, x: 0.0125, y: 0.694, w: 0.108, h: 0.236 },
                ...METRICS.map((m, i) => ({ from: metAt[i], to: i < 3 ? metAt[i + 1] + 5 : tCada, x: m.col.x, y: 0.662, w: m.col.w, h: 0.268 })),
              ]}
            />
          ) : (
            <AppShot
              id="equipo"
              hd
              until={tLo + 4}
              segs={[{ from: tCada, start: 1.3, rate: 0.5 }]}
              keys={[
                { f: tCada - 20, cx: 0.7, cy: 0.42, z: 1.7 },
                { f: tCada + 7, cx: 0.33, cy: 0.42, z: 1.7 },
              ]}
              marks={[{ from: tCada + 2, to: tLo - 6, x: 0.0125, y: 0.343, w: 0.975, h: 0.118 }]}
            />
          )}
          {/* Las cuatro medidas se van sumando abajo, cada una con su palabra */}
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: 54, display: 'flex', justifyContent: 'center', gap: 20, fontFamily: FONT }}>
            {METRICS.map((m, i) => {
              const t0 = metAt[i] + 2
              const p = spring({ frame: frame - t0, fps, config: { damping: i === 3 ? 9 : 12, mass: 0.5 } })
              const move = i < 2 ? `translateY(${(1 - p) * 150}px)` : i === 2 ? `translateY(${(1 - p) * -90}px) rotate(${(1 - p) * -5}deg)` : `scale(${1.45 - p * 0.45})`
              const dim = i < 3 ? interpolate(frame, [metAt[i + 1], metAt[i + 1] + 6], [0, 1], easeOut) : 0
              return (
                <div key={m.label} style={{ width: 384, boxSizing: 'border-box', borderRadius: 28, padding: '14px 30px 18px', backgroundColor: i === 3 ? C.sage : C.ink, color: '#fff', boxShadow: '0 20px 50px rgba(0,0,0,0.3)', opacity: Math.min(1, p * 1.6), transform: move }}>
                  <div style={{ ...bold(TYPE.micro), color: i === 3 ? '#DCE7DF' : PAPER.soft, whiteSpace: 'nowrap' }}>{m.label}</div>
                  <div style={{ ...bold(68), lineHeight: 1.08, whiteSpace: 'nowrap', opacity: 1 - dim * 0.25 }}><Count from={t0 + 1} to={m.value} prefix={m.prefix} suffix={m.suffix} frames={12} /></div>
                </div>
              )
            })}
          </div>
        </Scene>
      </AbsoluteFill>

      {/* ── 5 · Las horas de análisis, a oscuras ── */}
      <AbsoluteFill style={{ clipPath: frame < tLo ? `polygon(0 0, 100% 0, 100% ${blade}px, 0 ${blade}px, 0 ${1080 - blade}px, 100% ${1080 - blade}px, 100% 100%, 0 100%)` : undefined }}>
      <Scene from={tLo - 7} to={tAhora + 12} cut>
        <AbsoluteFill style={{ backgroundColor: C.black, color: '#fff' }}>
          <AbsoluteFill style={{ backgroundImage: DOTS_DARK, backgroundSize: '56px 56px', backgroundPosition: `${frame * 0.35}px ${frame * 0.22}px` }} />
          {/* Filas y filas que alguien revisaba a mano */}
          {[0, 1, 2].map(r => (
            <div key={r} style={{ position: 'absolute', left: -200, top: 690 + r * 104, display: 'flex', gap: 22, opacity: interpolate(frame, [tLo - 7 + r * 2, tLo - 1 + r * 2], [0, 0.9], easeOut) * (1 - cut * 0.6), transform: `translateX(${-((Math.min(frame, tAna + 10) - tLo) * (5 + r * 3)) % 260}px)` }}>
              {Array.from({ length: 12 }, (_, k) => (
                <div key={k} style={{ width: [300, 180, 240, 130][(k + r) % 4], height: 76, borderRadius: 16, border: '3px solid #3A3D3F', boxSizing: 'border-box', flex: 'none', display: 'flex', alignItems: 'center', padding: '0 20px' }}>{grey('70%', 16, '#3A3D3F')}</div>
              ))}
            </div>
          ))}
          <div style={{ position: 'absolute', left: GRID.marginX, top: 270 }}>
            <Say words={range(words, 'lo', 'eran', 2)} ghost cap align="left" style={{ ...bold(TYPE.title), lineHeight: 1.14, color: PAPER.mid, flexWrap: 'nowrap' }} />
            <div style={{ position: 'relative', display: 'inline-block' }}>
              <Say words={range(words, 'horas', 'analisis')} ghost clean align="left" style={{ ...bold(TYPE.display, '-0.05em'), lineHeight: 1.14, flexWrap: 'nowrap', opacity: 1 - cut * 0.45 }} />
              <span style={{ position: 'absolute', left: -10, right: -10, top: '52%', height: 16, borderRadius: 8, backgroundColor: C.red, transformOrigin: 'left', transform: `scaleX(${cut})` }} />
            </div>
          </div>
          {/* El reloj que no para */}
          <svg width={340} height={340} viewBox="-170 -170 340 340" style={{ position: 'absolute', left: CLOCK.x - 170, top: CLOCK.y - 170 }}>
            <circle r={150} fill="none" stroke="#fff" strokeWidth={10} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - ring} transform="rotate(-90)" />
            {Array.from({ length: 12 }, (_, k) => (
              <line key={k} x1={0} y1={-128} x2={0} y2={k % 3 === 0 ? -104 : -116} stroke={PAPER.soft} strokeWidth={k % 3 === 0 ? 8 : 5} strokeLinecap="round" transform={`rotate(${k * 30})`} opacity={interpolate(frame, [tLo + k, tLo + 4 + k], [0, 1], easeOut)} />
            ))}
            <line x1={0} y1={0} x2={0} y2={-66} stroke="#fff" strokeWidth={12} strokeLinecap="round" transform={`rotate(${spin * 3.5})`} opacity={ring} />
            <line x1={0} y1={0} x2={0} y2={-104} stroke={C.red} strokeWidth={8} strokeLinecap="round" transform={`rotate(${spin * 42})`} opacity={ring} />
            <circle r={12} fill="#fff" opacity={ring} />
          </svg>
        </AbsoluteFill>
      </Scene>
      </AbsoluteFill>

      {/* ── 6 · El reloj se abre: ahora está a la vista ── */}
      <AbsoluteFill style={{ clipPath: `circle(${iris}px at ${CLOCK.x}px ${CLOCK.y}px)` }}>
        <Scene from={tAhora - 3} to={dur + 60} cut>
          <Impact strong={[tVista + 2]} tone="ivory">
            <AppShot
              id="equipo"
              hd
              until={dur + 60}
              segs={[{ from: tAhora - 3, start: 0, rate: 0.6 }]}
              keys={[
                { f: tAhora - 30, cx: 0.06, cy: 0.705, z: 0.6 },
                { f: tAhora + 4, cx: 0.068, cy: 0.665, z: 0.7 },
                { f: tDir, cx: 0.08, cy: 0.651, z: 0.74 },
              ]}
              inside={<div style={{ position: 'absolute', left: '1.25%', top: '34.3%', width: '97.5%', height: '11.8%', boxSizing: 'border-box', borderRadius: 10, border: `6px solid ${C.red}`, opacity: rows, transform: `scale(${1.06 - rows * 0.06})` }} />}
            >
              <div style={{ position: 'absolute', left: GRID.marginX, top: 232, color: C.ink, fontFamily: FONT }}>
                <Say words={range(words, 'ahora', 'esta')} cap align="left" style={{ ...bold(TYPE.title), lineHeight: 1.12, flexWrap: 'nowrap' }} />
                <Say words={range(words, 'a', 'vista', 1)} align="left" mark={['a', 'la', 'vista']} style={{ ...bold(TYPE.title), lineHeight: 1.12, flexWrap: 'nowrap' }} />
                <div style={{ height: 34 }} />
                <Say words={range(words, 'para', 'dirigir', 1)} align="left" style={{ ...bold(TYPE.body), lineHeight: 1.16, flexWrap: 'nowrap' }} />
                <Say words={range(words, 'tu', 'comercial', 2)} align="left" style={{ ...bold(TYPE.body), lineHeight: 1.16, flexWrap: 'nowrap' }} />
              </div>
              {/* A la vista: cada persona con su cierre (los de la tabla) */}
              <div style={{ position: 'absolute', left: GRID.marginX, top: 812, display: 'flex', gap: 30, fontFamily: FONT }}>
                {PEOPLE.map((person, i) => {
                  const t0 = tVista + i * 4
                  const p = spring({ frame: frame - t0, fps, config: { damping: 12, mass: 0.55 } })
                  const move = i === 0 ? `translateX(${(1 - p) * -260}px)` : i === 1 ? `translateY(${(1 - p) * 200}px)` : `translateX(${(1 - p) * 260}px)`
                  return (
                    <div key={person.name} style={{ width: 540, height: 190, boxSizing: 'border-box', borderRadius: 32, backgroundColor: '#fff', color: C.ink, boxShadow: CARD_SHADOW, display: 'flex', alignItems: 'center', gap: 24, padding: '0 28px', opacity: Math.min(1, Math.max(0, p) * 1.6), transform: move }}>
                      <SomeoneLogo size={108} />
                      <div>
                        <div style={{ ...bold(TYPE.label), lineHeight: 1.12, whiteSpace: 'nowrap' }}>{person.name}</div>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: 16, whiteSpace: 'nowrap' }}>
                          <span style={{ ...bold(TYPE.body), lineHeight: 1.1 }}><Count from={t0 + 2} to={person.cierre} suffix=" %" frames={12} /></span>
                          <span style={{ ...bold(TYPE.micro), color: INK.mid }}>cierre</span>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </AppShot>
          </Impact>
        </Scene>
      </AbsoluteFill>

      {/* ── Sonido ── */}
      {[7, 21, 35, 49].map(f => <Sfx key={f} at={f} name="click" volume={0.18} />)}
      <Sfx at={tC - 3} name="whoosh" volume={0.12} />
      {[0, 2, 4].map(i => <Sfx key={`c${i}`} at={tC + 6 + i * 2} name="pop" volume={0.2} pitch={1 + i * 0.03} />)}
      <Sfx at={tC + 14} name="ding" volume={0.16} />
      <Sfx at={tChats + 2} name="pop" volume={0.22} />
      <Sfx at={tHojas + 4} name="pop" volume={0.22} pitch={1.06} />
      {[0, 1].map(k => <Sfx key={`s${k}`} at={tStrike + k * 4} name="click" volume={0.4} />)}
      <Sfx at={tExp - 2} name="whoosh" volume={0.15} />
      {[0, 1, 2].map(k => <Sfx key={`n${k}`} at={tTres + 1 + k * 3} name="pop" volume={0.2} pitch={1 + k * 0.06} />)}
      <Sfx at={tRes + 1} name="pop" volume={0.22} />
      <Sfx at={tClick} name="click" volume={0.5} />
      <Sfx at={tMonto + 1} name="pop" volume={0.22} pitch={1.06} />
      <Sfx at={tForma + 1} name="pop" volume={0.22} pitch={1.12} />
      <Sfx at={tEl - 3} name="whoosh" volume={0.1} />
      <Sfx at={tSolo} name="ding" volume={0.18} />
      <Sfx at={tCut - 5} name="click" volume={0.5} />
      <Sfx at={tCreada + 3} name="ding" volume={0.22} />
      <Sfx at={tCom + 3} name="pop" volume={0.24} />
      <Sfx at={tSet + 3} name="pop" volume={0.24} pitch={1.06} />
      <Sfx at={outAt[0] + 2} name="pop" volume={0.24} />
      <Sfx at={outAt[1] + 2} name="pop" volume={0.24} pitch={1.06} />
      <Sfx at={tPush - 2} name="whoosh" volume={0.15} />
      <Sfx at={tMet + 6} name="click" volume={0.25} />
      <Sfx at={tSem + 1} name="click" volume={0.25} />
      {metAt.slice(0, 3).map((f, i) => <Sfx key={`m${i}`} at={f + 2} name="click" volume={0.28} pitch={1 + i * 0.06} />)}
      <Sfx at={metAt[3] + 3} name="ding" volume={0.2} />
      <Sfx at={tCada - 2} name="whoosh" volume={0.1} />
      <Sfx at={tLo - 1} name="click" volume={0.45} />
      <Sfx at={tAna + 12} name="click" volume={0.4} />
      <Sfx at={tAhora - 4} name="whoosh" volume={0.15} />
      <Sfx at={tVista - 12} name="riser" volume={0.16} />
      {PEOPLE.map((person, i) => <Sfx key={person.name} at={tVista + 2 + i * 4} name="pop" volume={0.22} pitch={1 + i * 0.06} />)}
      <Sfx at={tDir} name="click" volume={0.25} />
    </AbsoluteFill>
  )
}
