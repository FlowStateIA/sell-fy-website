import type { CSSProperties, ReactNode } from 'react'
import { AbsoluteFill, Easing, Img, interpolate, interpolateColors, staticFile, useCurrentFrame } from 'remotion'

import { Beam, Glass, Kicker, Pointer, Roll, Sfx, Stage, Thread, Tilt, Title, Window, clamp, ease, useAt, usePress, type BlockProps, type PointerStop } from '../kit'
import { GoogleMeetLogo, LineIcon, LogoTile, MetaLogo, StripeLogo } from '../logos'
import { C, FONT, INK, MONO, PAPER } from '../theme'

/**
 * C12 · Implementación con tu equipo. Sin vistas de la app: es un servicio
 * guiado, no una lista de funciones. Un solo lienzo sobre el escenario negro y
 * una cámara que viaja por tres lugares; abajo, fijo, el riel del plan con sus
 * tres etapas (Diagnóstico, Implementación, Acompañamiento).
 *  A. «Nuestro equipo estudia tu embudo»: la ventana de tu embudo y el cursor
 *     del equipo de SellNode, que lo recorre capa por capa.
 *  B. «configura SellNode para tu operación»: la cámara viaja a la tarjeta de
 *     SellNode y el mismo cursor enciende sus tres interruptores. «y deja todo
 *     tu ecosistema corriendo adentro»: la tarjeta se pliega en el nodo, lo
 *     tuyo llega en órbita, los hilos corren hacia adentro y el nodo se lo
 *     traga. El aro que lo encierra se parte en ocho tramos: «en menos de 8 días».
 *  C. «Después, seguimos contigo…»: la cámara sigue el hilo hasta tu gente. El
 *     equipo de SellNode queda unido por un hilo directo a tus setters, a tus
 *     closers y a todo tu equipo, con una persona nuestra al lado de cada grupo.
 * Salvia para lo que queda resuelto; el rojo solo vive en el símbolo de la marca.
 * Las personas son siluetas con su rol: sin nombres, sin caras.
 */

const SYMBOL = 'brand/sellnode-simbolo.svg'
const LOGO = 'brand/sellnode-logo-inversa.svg'

const bold = (size: number): CSSProperties => ({ fontFamily: FONT, fontSize: size, fontWeight: 700, letterSpacing: size >= 96 ? '-0.045em' : '-0.03em' })
const mono = (size: number): CSSProperties => ({ fontFamily: MONO, fontSize: size, fontWeight: 700, lineHeight: 1.1, letterSpacing: '0.12em', textTransform: 'uppercase', whiteSpace: 'nowrap' })
const easeIn = { ...clamp, easing: Easing.in(Easing.cubic) }
const inOut = { ...clamp, easing: Easing.inOut(Easing.quad) }
/** La curva de los viajes de cámara: arranca despacio, corre y frena (la misma del bloque 2). `EASE` es solo de llegada. */
const TRAVEL = Easing.bezier(0.45, 0, 0.12, 1)
/** De 0 a 1 entre dos cuadros, con arranque y frenada suaves (para derivas y barras de avance). */
const glide = (frame: number, a: number, b: number) => interpolate(frame, [a, Math.max(a + 1, b)], [0, 1], inOut)
/** Un golpe corto: 1 en el cuadro `t`, 0 a `w` cuadros de distancia. */
const bump = (frame: number, t: number, w: number) => Math.max(0, 1 - Math.abs(frame - t) / w)

/* ─────────────── Lienzo: tres lugares y una cámara ─────────────── */

const PLACE_B = 1800
const PLACE_C = 3600

/* A · tu embudo */
const NODE = { x: 120, y: 500, w: 390, h: 140 }
const WIN = { x: 1000, y: 200, w: 830, h: 700 }
const FUNNEL = ['Anuncio', 'Agenda', 'Llamada', 'Venta']
const FW = [670, 548, 426, 304, 214]
const FCX = 355
const FH = 132
const FSTEP = 148
const FTOP = 32
const TICK_X = 765

/* B · SellNode: la tarjeta, el nodo, la órbita y el aro (coordenadas del lugar B) */
const CX = 960
const CY = 500
const CARD = { w: 900, h: 528 }
const CORE = 240
const SETTINGS = ['Tu embudo', 'Tu equipo', 'Tus cobros']
const ORB_X = 620
const ORB_Y = 280
const TILE = 150
const RING_R = 330
const DAYS = 8

/* C · tu gente (coordenadas del lugar C) */
const HUB = { x: 120, y: 494, s: 1.15, w: 390 * 1.15, h: 140 * 1.15 }
const ROW = { x: 816, h: 170 }
const ROW_Y = [300, 490, 680]
const BEND = [0.1, 0, -0.1]
const SLOT = 36 // de la orilla de la ficha a la persona de SellNode que se queda con el grupo

/* El riel del plan (fijo en pantalla) */
const RAIL_X = [120, 680, 1240]
const RAIL_END = 1800
const RAIL_Y = 940
const STEPS = ['Diagnóstico', 'Implementación', 'Acompañamiento']

/* ─────────────── Piezas ─────────────── */

type Who = 'team' | 'client' | 'paper'

/** Una persona sin nombre ni cara. `team`: del equipo de SellNode (clara); `client`: tu gente (apagada sobre vidrio oscuro; con `lit` pasa a la ficha clara); `paper`: sobre ficha blanca. `veil` la atenúa (0 a 1). */
function Person({ size, who = 'client', lit = 1, ring, veil = 0 }: { size: number; who?: Who; lit?: number; ring?: string; veil?: number }) {
  const bg = who === 'team' ? C.ivory : who === 'paper' ? '#E7E4DC' : interpolateColors(lit, [0, 1], ['#2B2F32', '#E7E4DC'])
  const fg = who === 'team' ? C.ink : who === 'paper' ? INK.mid : interpolateColors(lit, [0, 1], ['#7C8180', '#3A3E3F'])
  const edge = ring ?? (who === 'team' ? C.ink : who === 'paper' ? C.card : interpolateColors(lit, [0, 1], ['#141617', '#FFFFFF']))
  return (
    <span style={{ position: 'relative', width: size, height: size, borderRadius: '50%', border: `${Math.max(3, Math.round(size * 0.055))}px solid ${edge}`, boxSizing: 'border-box', display: 'inline-flex', flex: 'none', overflow: 'hidden', backgroundColor: bg }}>
      <svg width="100%" height="100%" viewBox="0 0 24 24">
        <circle cx="12" cy="9.4" r="4.1" fill={fg} />
        <path d="M3.6 21.5c1.3-4.3 4.6-6.3 8.4-6.3s7.1 2 8.4 6.3a12 12 0 0 1-16.8 0z" fill={fg} />
      </svg>
      {veil > 0 && <span style={{ position: 'absolute', inset: 0, backgroundColor: C.black, opacity: 0.32 * veil }} />}
    </span>
  )
}

function People({ n, size, who, lit, veil }: { n: number; size: number; who?: Who; lit?: number; veil?: number[] }) {
  return (
    <span style={{ display: 'inline-flex', flex: 'none' }}>
      {Array.from({ length: n }, (_, i) => (
        <span key={i} style={{ marginLeft: i === 0 ? 0 : -size * 0.28, display: 'inline-flex' }}>
          <Person size={size} who={who} lit={lit} veil={veil?.[i]} />
        </span>
      ))}
    </span>
  )
}

/** El equipo de SellNode: el símbolo y tres personas, en una píldora de vidrio. `solid` la hace opaca (tapa lo que sale de debajo); `away` atenúa a quien salió a acompañar a un grupo. */
function TeamNode({ solid, away }: { solid?: boolean; away?: number[] }) {
  return (
    <Glass pad="18px 26px 18px 18px" r={70} style={{ width: NODE.w, height: NODE.h, display: 'flex', alignItems: 'center', gap: 18, ...(solid ? { backgroundColor: '#17191A' } : null) }}>
      <span style={{ width: 104, height: 104, borderRadius: '50%', backgroundColor: C.ivory, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>
        <Img src={staticFile(SYMBOL)} style={{ width: 64 }} />
      </span>
      <People n={3} size={92} who="team" veil={away} />
    </Glass>
  )
}

/** Casilla que se llena de salvia y dibuja su marca. Antes de `from` es un aro vacío. */
function Tick({ from, size, idle = C.line }: { from: number; size: number; idle?: string }) {
  const frame = useCurrentFrame()
  const fill = ease(frame, from, 6)
  const draw = ease(frame, from + 2, 8)
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" style={{ display: 'block', flex: 'none', transform: `scale(${1 + bump(frame, from + 3, 4) * 0.14})` }}>
      <circle cx="20" cy="20" r="17" fill={C.sage} fillOpacity={fill} stroke={fill > 0 ? C.sage : idle} strokeWidth="3" />
      <path d="M11.5 20.5 L17.5 26.5 L29 14.5" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - draw} opacity={draw > 0 ? 1 : 0} />
    </svg>
  )
}

/** Tu embudo, capa por capa: gris hasta que el equipo la estudia; entonces en tinta y con su marca. */
function FunnelBody({ studyAt, scanFrom, scanTo }: { studyAt: number[]; scanFrom: number; scanTo: number }) {
  const frame = useCurrentFrame()
  const scan = glide(frame, scanFrom, scanTo)
  const scanOn = ease(frame, scanFrom, 5) * (1 - ease(frame, scanTo - 2, 6))
  const scanY = FTOP - 6 + scan * (3 * FSTEP + FH + 12)
  return (
    <div style={{ position: 'relative', width: WIN.w, height: WIN.h - 60 }}>
      {FUNNEL.map((name, k) => {
        const seen = ease(frame, studyAt[k], 8)
        const y = FTOP + k * FSTEP
        const tone = interpolateColors(seen, [0, 1], ['#E7E4DC', C.ink])
        return (
          <div key={name}>
            <svg width={FW[0] + 20} height={FH} style={{ position: 'absolute', left: FCX - FW[0] / 2 - 10, top: y, overflow: 'visible', transformOrigin: 'center', transform: `scale(${1 + bump(frame, studyAt[k] + 2, 5) * 0.03})` }}>
              <polygon points={`${FW[0] / 2 + 10 - FW[k] / 2 + 6},6 ${FW[0] / 2 + 10 + FW[k] / 2 - 6},6 ${FW[0] / 2 + 10 + FW[k + 1] / 2 - 6},${FH - 6} ${FW[0] / 2 + 10 - FW[k + 1] / 2 + 6},${FH - 6}`} fill={tone} stroke={tone} strokeWidth={12} strokeLinejoin="round" />
            </svg>
            <div style={{ position: 'absolute', left: FCX - FW[0] / 2, top: y, width: FW[0], height: FH, display: 'flex', alignItems: 'center', justifyContent: 'center', ...bold(60), color: interpolateColors(seen, [0, 1], [INK.mid, '#FFFFFF']) }}>{name}</div>
            <div style={{ position: 'absolute', left: TICK_X - 30, top: y + FH / 2 - 30 }}>
              <Tick from={studyAt[k] + 1} size={60} />
            </div>
          </div>
        )
      })}
      {/* El barrido de lectura que baja con el cursor */}
      {scanOn > 0 && (
        <div style={{ position: 'absolute', left: 14, width: FCX * 2 - 28, top: scanY - 54, height: 56, opacity: scanOn, background: 'linear-gradient(180deg, rgba(79,122,94,0) 0%, rgba(79,122,94,0.22) 100%)', borderBottom: `3px solid ${C.sage}` }} />
      )}
    </div>
  )
}

/** Un interruptor de la tarjeta de SellNode: se hunde con el clic del cuadro `at` y queda en salvia. */
function Toggle({ label, at }: { label: string; at: number }) {
  const frame = useCurrentFrame()
  const on = ease(frame, at + 1, 9)
  const press = usePress(at, 0.06)
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 124 }}>
      <span style={{ ...bold(56), whiteSpace: 'nowrap', color: interpolateColors(on, [0, 1], ['rgba(255,255,255,0.42)', 'rgba(255,255,255,1)']) }}>{label}</span>
      <span style={{ position: 'relative', width: 136, height: 74, borderRadius: 37, backgroundColor: interpolateColors(on, [0, 1], ['#33373A', C.sage]), boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.12)', flex: 'none', transform: `scale(${press})` }}>
        <span style={{ position: 'absolute', top: 8, left: 8 + on * 62, width: 58, height: 58, borderRadius: '50%', backgroundColor: '#fff' }} />
      </span>
    </div>
  )
}

function FunnelGlyph({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24">
      {[[3, 21, 4.5, 19.5, 3.5], [6, 18, 8, 16, 10], [9.3, 14.7, 10.6, 13.4, 16.5]].map(([a, b, c, d, y], i) => (
        <path key={i} d={`M${a},${y} L${b},${y} L${d},${y + 4.5} L${c},${y + 4.5} Z`} fill={C.ink} stroke={C.ink} strokeWidth={1.2} strokeLinejoin="round" />
      ))}
    </svg>
  )
}

const arc = (r: number, a0: number, a1: number) => {
  const p = (a: number) => `${(Math.cos((a * Math.PI) / 180) * r).toFixed(2)},${(Math.sin((a * Math.PI) / 180) * r).toFixed(2)}`
  return `M${p(a0)} A${r},${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${p(a1)}`
}

/**
 * Dónde está la punta del `Pointer` del kit en un cuadro (la misma cuenta que
 * hace él por dentro), para colgarle la insignia del equipo. Pendiente: que
 * `Pointer` acepte una etiqueta y esto sobre.
 */
function pointerAt(frame: number, stops: PointerStop[], arcBy = 0.1): [number, number] {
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
    const side = (s.arc ?? arcBy) * (ux >= 0 ? 1 : -1)
    const cx = (prev.x + s.x) / 2 + dy * side
    const cy = (prev.y + s.y) / 2 - dx * side
    const back = interpolate(frame, [t0 - 3, t0 - 1, t0 + 2], [0, 1, 0], clamp) * 5
    const over = interpolate(frame, [s.at - 3, s.at], [3, 0], { ...clamp, easing: Easing.out(Easing.cubic) })
    const q = interpolate(frame, [t0, s.at - 3], [0, 1], { ...clamp, easing: Easing.bezier(0.3, 0, 0.1, 1) })
    const ex = s.x + ux * 3
    const ey = s.y + uy * 3
    x = (1 - q) ** 2 * prev.x + 2 * (1 - q) * q * cx + q * q * ex - ux * back - (q >= 1 ? ux * (3 - over) : 0)
    y = (1 - q) ** 2 * prev.y + 2 * (1 - q) * q * cy + q * q * ey - uy * back - (q >= 1 ? uy * (3 - over) : 0)
  }
  return [x, y]
}

/** Una ficha de tu ecosistema en su órbita: lejos, más pequeña y más apagada. */
function Sat({ s }: { s: { x: number; y: number; scale: number; opacity: number; depth: number; logo: ReactNode } }) {
  return (
    <div style={{ position: 'absolute', left: s.x, top: s.y, display: 'flex', transform: `translate(-50%, -50%) scale(${s.scale})`, opacity: s.opacity }}>
      <LogoTile size={TILE}>{s.logo}</LogoTile>
      <span style={{ position: 'absolute', inset: 0, borderRadius: TILE * 0.24, backgroundColor: C.black, opacity: 0.4 * (1 - (s.depth + 1) / 2) }} />
    </div>
  )
}

/** Un lugar del lienzo: 1920 × 1080 con su esquina en `x`. */
function Place({ x, children }: { x: number; children: ReactNode }) {
  return <div style={{ position: 'absolute', left: x, top: 0, width: 1920, height: 1080 }}>{children}</div>
}

export function C12({ words, dur }: BlockProps) {
  const frame = useCurrentFrame()
  const at = useAt(words)

  /* ── Tiempos, todos tomados de la voz ── */
  const tOur = at('nuestro')
  const tTeam = at('equipo')
  const tStudy = at('estudia')
  const tFunnel = at('embudo')
  const tConf = at('configura')
  const tLogo = at('sellnode')
  const togAt = [at('sellnode') + 7, at('para'), at('operacion')]
  const tOp = at('operacion')
  const tJoin = at('y')
  const tAll = at('todo')
  const tEco = at('ecosistema')
  const tRun = at('corriendo')
  const tInside = at('adentro')
  const tDays = at('en')
  const tLess = at('menos')
  const tEight = at('ocho')
  const tDias = at('dias')
  const tAfter = at('despues')
  const tStay = at('seguimos')
  const tWith = at('contigo')
  const tCon = at('con')
  const tAcc = at('acompanamiento')
  const tDirect = at('directo')
  const tSet = at('setters')
  const tClo = at('closers')
  const tAllTeam = at('todo', 1)
  const tTeam2 = at('equipo', 1)
  const end = dur + 18

  /* ── Cámara: un viaje por lugar, y entre viajes solo deriva ── */
  const panAB = interpolate(frame, [tConf - 6, tConf + 18], [0, 1], { ...clamp, easing: TRAVEL })
  const panBC = interpolate(frame, [tAfter - 4, tAfter + 20], [0, 1], { ...clamp, easing: TRAVEL })
  const pull = ease(frame, tJoin, 24)
  const camX = 960 + 10 * glide(frame, tStudy, tConf - 4) * (1 - panAB) + (PLACE_B + CX - 960) * panAB + (PLACE_C - PLACE_B) * panBC
  const camZ =
    1 +
    0.02 * glide(frame, 0, tConf - 4) * (1 - panAB) +
    (0.24 + 0.02 * glide(frame, tConf + 20, tJoin)) * panAB * (1 - pull) +
    0.03 * glide(frame, tJoin + 10, tDays) * (1 - panBC) +
    0.05 * glide(frame, tDays, tAfter - 2) * (1 - panBC) +
    0.03 * glide(frame, tAfter + 22, end)

  /* ── A · el equipo estudia tu embudo ── */
  const studyAt = FUNNEL.map((_, k) => tStudy + 7 + k * 6)
  const landA = ease(frame, -4, 30)
  const drift = Math.sin(frame / 44)
  const tickY = (k: number) => WIN.y + 60 + FTOP + k * FSTEP + FH / 2 + 8

  /* ── B · SellNode: tarjeta, nodo, órbita, aro y contador ── */
  const landB = ease(frame, tConf - 2, 22)
  const fold = ease(frame, tJoin, 22)
  const cardW = CARD.w + (CORE - CARD.w) * fold
  const cardH = CARD.h + (CORE - CARD.h) * fold
  const satAt = (i: number) => tJoin + 4 + i * 4
  const suck = interpolate(frame, [tInside, tInside + 12], [0, 1], easeIn)
  const spin = (frame - tAll) * 0.32 + Math.max(0, frame - tRun) * 0.5
  const tRing = tInside + 10 // el aro espera a que las fichas hayan entrado
  const ringDraw = ease(frame, tRing, 7)
  const split = ease(frame, tDays - 4, 8)
  const coreOut = glide(frame, tDays - 5, tDays - 1)
  const fillAt = Array.from({ length: DAYS }, (_, k) => Math.round(tDays + 2 + (tEight - tDays - 2) * (k / (DAYS - 1)) ** 0.75))
  const rollFrom = tLess
  const rollFrames = Math.max(8, tEight + 4 - rollFrom)
  const flash = frame < tEight ? 0 : Math.max(0, 1 - (frame - tEight) / 9)
  const wave = interpolate(frame, [tEight, tEight + 18], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) })

  /** Lo tuyo: anuncios, embudo, llamadas, tu gente, los cobros y el teléfono. */
  const SATS: ReactNode[] = [
    <MetaLogo key="m" size={90} />,
    <FunnelGlyph key="f" size={92} />,
    <GoogleMeetLogo key="g" size={96} />,
    <People key="c" n={2} size={68} who="paper" />,
    <StripeLogo key="s" size={82} />,
    <LineIcon key="l" name="call" size={84} />,
  ]
  const sats = SATS.map((logo, i) => {
    const land = ease(frame, satAt(i), 18)
    const a = ((-90 + i * 60 + spin) * Math.PI) / 180
    const far = (1 + (1 - land) * 1.7) * (1 - suck)
    const depth = Math.sin(a)
    return {
      logo,
      i,
      on: frame >= satAt(i) && suck < 1,
      x: CX + Math.cos(a) * ORB_X * far,
      y: CY + Math.sin(a) * ORB_Y * far,
      depth,
      scale: (0.7 + 0.45 * ((depth + 1) / 2)) * (0.6 + 0.4 * land) * (1 - 0.78 * suck),
      opacity: Math.min(1, land * 3) * (1 - suck ** 2),
    }
  })

  /* La órbita dibujada: la mitad de atrás pasa por detrás del nodo y la de delante por encima */
  const orbitOn = ease(frame, tJoin + 8, 16) * (1 - suck) * (suck < 1 ? 1 : 0)
  const orbRx = ORB_X * (1 - suck)
  const orbRy = ORB_Y * (1 - suck)

  /* ── C · seguimos contigo ── */
  const lead = frame >= tEight ? 'resuelto' : 'neutral'
  const arrive = ease(frame, tAfter, 30)
  const ROLES = [
    { label: 'Setters', n: 3, w: 660, lit: tSet - 2 },
    { label: 'Closers', n: 2, w: 600, lit: tClo - 2 },
    { label: 'Todo tu equipo', n: 4, w: 960, lit: tAllTeam - 2 },
  ]
  const goAt = (i: number) => tAcc + i * 5 // cuándo sale del equipo la persona que acompaña a cada grupo
  const tFin = tTeam2 + 2 // el cierre: un solo pulso del equipo de SellNode a los tres grupos
  const PULSE = [26, 30, 28]
  const hubOut: [number, number] = [HUB.x + HUB.w, HUB.y + HUB.h / 2]
  const rowIn = (i: number): [number, number] => [ROW.x, ROW_Y[i] + ROW.h / 2]
  const slot = (i: number): [number, number] => [ROW.x + SLOT + 46, ROW_Y[i] + ROW.h / 2]

  /* ── El cursor del equipo (coordenadas del lienzo) ── */
  const toggleXY = (k: number): [number, number] => [PLACE_B + CX + CARD.w / 2 - 52 - 60, CY - CARD.h / 2 + 44 + 58 + 28 + 62 + k * 124 + 10]
  const stops: PointerStop[] = [
    { at: tStudy - 1, x: NODE.x + NODE.w - 40, y: NODE.y + NODE.h - 36 },
    ...studyAt.map((f, k) => ({ at: f, x: WIN.x + TICK_X + 6, y: tickY(k), click: true, travel: k === 0 ? 8 : 6 })),
    { at: togAt[0], x: toggleXY(0)[0], y: toggleXY(0)[1], click: true, travel: Math.max(8, togAt[0] - (tConf - 4)) },
    { at: togAt[1], x: toggleXY(1)[0], y: toggleXY(1)[1], click: true, travel: Math.max(5, Math.min(8, togAt[1] - togAt[0] - 1)) },
    { at: togAt[2], x: toggleXY(2)[0], y: toggleXY(2)[1], click: true, travel: Math.max(5, Math.min(8, togAt[2] - togAt[1] - 1)) },
  ]
  const curFrom = tStudy - 6
  const curOut = togAt[2] + 12
  const [curX, curY] = pointerAt(frame, stops)
  const curShow = interpolate(frame, [curFrom, curFrom + 5], [0, 1], clamp) * interpolate(frame, [curOut, curOut + 6], [1, 0], clamp)

  /* ── El riel del plan ── */
  const startAt = [tStudy, tConf, tAcc]
  const doneAt = [tConf - 2, tDias]
  const railTo = RAIL_X[0] + (RAIL_X[1] - RAIL_X[0]) * glide(frame, tStudy, tConf - 2) + (RAIL_X[2] - RAIL_X[1]) * glide(frame, tConf, tDias) + (RAIL_END - RAIL_X[2]) * glide(frame, tAcc, tTeam2)
  const railRun = railTo - RAIL_X[2] - 90 // el pulso solo corre por el tramo ya avanzado
  const railPulse = frame >= tAcc && railRun > 60 ? ((frame - tAcc) % 46) / 46 : -1

  return (
    <Stage tone={lead} prev="neutral" mix={ease(frame, tEight, 22)}>
      {/* ── El lienzo ── */}
      <AbsoluteFill style={{ transformOrigin: '0 0', transform: `translate(${960 - camX * camZ}px, ${540 - 540 * camZ}px) scale(${camZ})` }}>
        {/* A · «Nuestro equipo estudia tu embudo» */}
        {frame < tConf + 18 && (
          <Place x={0}>
            <Thread a={[NODE.x + NODE.w - 6, NODE.y + NODE.h / 2]} b={[WIN.x + 8, WIN.y + 420]} from={tStudy - 2} draw={14} bend={-0.12} period={30} dots />
            <Kicker from={-14} color={C.sage} style={{ position: 'absolute', left: 120, top: 84 }}>
              Puesta en marcha
            </Kicker>
            <Title style={{ position: 'absolute', left: 120, top: 146 }} lines={['Nuestro equipo', 'estudia', 'tu embudo.']} from={[tOur - 6, tStudy, at('tu') - 2]} size={96} accent={['embudo']} accentColor={C.sage} mark="underline" markAt={tFunnel + 2} />

            <div style={{ position: 'absolute', left: NODE.x, top: NODE.y, width: NODE.w, height: NODE.h, transform: `scale(${1 + bump(frame, tTeam + 3, 6) * 0.05})` }}>
              <TeamNode />
              <Beam w={NODE.w} h={NODE.h} r={70} from={tTeam} frames={24} />
            </div>

            <Tilt rx={5 - 3 * landA + drift * 0.3} ry={-14 + 10 * landA - drift * 0.6} z={0.93 + 0.07 * landA} style={{ left: WIN.x, top: WIN.y, width: WIN.w, height: WIN.h }}>
              <Window w={WIN.w} h={WIN.h} title="tu embudo">
                <FunnelBody studyAt={studyAt} scanFrom={tStudy + 3} scanTo={studyAt[3] + 3} />
              </Window>
              <Beam w={WIN.w} h={WIN.h} r={22} grow={2} from={tFunnel} frames={30} start={0.1} />
            </Tilt>
          </Place>
        )}

        {/* B · «configura SellNode… todo tu ecosistema corriendo adentro, en menos de ocho días» */}
        {frame >= tConf - 6 && frame < tAfter + 24 && (
          <Place x={PLACE_B}>
            {/* El diagnóstico entra a la tarjeta por un hilo */}
            {frame < tJoin + 12 && (
              <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(frame, tJoin, 10) }}>
                <Thread a={[WIN.x + WIN.w - PLACE_B - 4, WIN.y + 360]} b={[CX - CARD.w / 2 + 4, CY + 20]} from={tConf - 3} draw={14} bend={0.1} tone="resuelto" period={32} dots />
              </div>
            )}
            {/* Los hilos de tu ecosistema: primero tendidos, con «corriendo» en salvia y con pulso hacia adentro. Terminan debajo del nodo, que es opaco. */}
            {sats.map(s =>
              s.on && frame >= satAt(s.i) + 6 ? (
                frame < tRun + s.i ? (
                  <Thread key={s.i} a={[s.x, s.y]} b={[CX, CY]} from={satAt(s.i) + 6} draw={12} bend={0.06} pulse={false} />
                ) : (
                  <Thread key={s.i} a={[s.x, s.y]} b={[CX, CY]} from={tRun + s.i - 1} draw={1} bend={0.06} tone="resuelto" period={22} phase={s.i * 7} />
                )
              ) : null,
            )}
            {/* Las fichas que pasan por detrás del nodo */}
            {orbitOn > 0 && (
              <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
                <path d={`M${CX - orbRx},${CY} A${orbRx},${orbRy} 0 0 1 ${CX + orbRx},${CY}`} fill="none" stroke="#fff" strokeOpacity={0.09 * orbitOn} strokeWidth={2} />
              </svg>
            )}
            {sats.map(s => (s.on && s.depth < 0 ? <Sat key={s.i} s={s} /> : null))}

            {/* La tarjeta de SellNode, que se pliega en el nodo */}
            {coreOut < 1 && (
              <Tilt rx={(3 - 2 * landB) * (1 - fold)} ry={(14 - 12 * landB) * (1 - fold)} z={0.92 + 0.08 * landB} style={{ left: CX - CARD.w / 2, top: CY - CARD.h / 2, width: CARD.w, height: CARD.h }}>
                <Glass pad={0} r={28 + 28 * fold} style={{ position: 'absolute', left: (CARD.w - cardW) / 2, top: (CARD.h - cardH) / 2, width: cardW, height: cardH, overflow: 'hidden', backgroundColor: '#191B1D', transform: `scale(${(1 + bump(frame, tInside + 12, 7) * 0.12) * (1 - coreOut)})`, opacity: 1 - coreOut }}>
                  {fold < 1 && (
                    <div style={{ position: 'absolute', left: -(CARD.w - cardW) / 2, top: -(CARD.h - cardH) / 2, width: CARD.w, height: CARD.h, boxSizing: 'border-box', padding: '44px 52px', opacity: 1 - glide(frame, tJoin, tJoin + 5), transform: `scale(${cardW / CARD.w})` }}>
                      <div style={{ height: 58, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <Img src={staticFile(LOGO)} style={{ height: 54, display: 'block', transform: `translateY(${(1 - ease(frame, tLogo - 2, 12)) * 64}px)` }} />
                        <Kicker from={at('tu', 1) - 2} color={C.sage}>
                          Tu operación
                        </Kicker>
                      </div>
                      <div style={{ height: 2, backgroundColor: 'rgba(255,255,255,0.14)', marginTop: 26 }} />
                      {SETTINGS.map((s, k) => (
                        <Toggle key={s} label={s} at={togAt[k]} />
                      ))}
                    </div>
                  )}
                  {fold > 0 && (
                    <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(frame, tJoin + 4, 8) }}>
                      <Img src={staticFile(SYMBOL)} style={{ width: 132 }} />
                    </div>
                  )}
                </Glass>
                {fold <= 0 && frame < tOp && <Beam w={CARD.w} h={CARD.h} from={tConf + 4} frames={Math.max(8, tOp - tConf - 6)} start={0.05} />}
                {fold <= 0 && <Beam w={CARD.w} h={CARD.h} from={tOp + 2} frames={Math.max(8, tJoin - tOp - 3)} color={C.sage} start={0.3} />}
              </Tilt>
            )}

            {/* Las fichas que pasan por delante */}
            {orbitOn > 0 && (
              <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
                <path d={`M${CX + orbRx},${CY} A${orbRx},${orbRy} 0 0 1 ${CX - orbRx},${CY}`} fill="none" stroke="#fff" strokeOpacity={0.2 * orbitOn} strokeWidth={2.5} />
              </svg>
            )}
            {sats.map(s => (s.on && s.depth >= 0 ? <Sat key={s.i} s={s} /> : null))}
            <Kicker from={tEco - 2} out={tInside + 6} color={C.sage} style={{ position: 'absolute', left: 120, top: 84 }}>
              Tu ecosistema
            </Kicker>

            {/* El aro: encierra, se parte en ocho días y se llena */}
            {frame >= tRing && (
              <svg width={900} height={900} viewBox="-450 -450 900 900" style={{ position: 'absolute', left: CX - 450, top: CY - 450, overflow: 'visible', transform: `scale(${1 + bump(frame, tEight + 2, 8) * 0.03})` }}>
                {split <= 0 ? (
                  <circle r={RING_R} fill="none" stroke={PAPER.soft} strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - ringDraw} transform="rotate(-90)" />
                ) : (
                  Array.from({ length: DAYS }, (_, k) => {
                    const gap = split * 4.5
                    const a0 = -90 + k * 45 + gap
                    const a1 = -90 + (k + 1) * 45 - gap
                    const f = ease(frame, fillAt[k] - 1, 5)
                    const kick = bump(frame, fillAt[k] + 1, 4)
                    return (
                      <g key={k}>
                        <path d={arc(RING_R, a0, a1)} fill="none" stroke={interpolateColors(split, [0, 1], [PAPER.soft, '#3A3F42'])} strokeWidth={5 + split * 17} strokeLinecap="round" />
                        {f > 0 && <path d={arc(RING_R, a0, a1)} fill="none" stroke={C.sage} strokeWidth={22 + kick * 8} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - f} />}
                        {f > 0 && Math.max(kick * 0.7, flash * 0.75) > 0 && <path d={arc(RING_R, a0, a1)} fill="none" stroke={C.ivory} strokeWidth={22} strokeLinecap="round" opacity={Math.max(kick * 0.7, flash * 0.75)} />}
                      </g>
                    )
                  })
                )}
                {/* La onda del remate */}
                {frame >= tEight && wave < 1 && <circle r={RING_R * (1 + wave * 0.32)} fill="none" stroke={C.sage} strokeWidth={8} opacity={0.8 * (1 - wave)} />}
              </svg>
            )}

            {/* El contador: «en menos de» va siempre pegado al número */}
            {frame >= tDays - 4 && (
              <div style={{ position: 'absolute', left: CX - 400, top: CY - RING_R, width: 800, height: RING_R * 2, color: PAPER.strong }}>
                {/* Rótulo mono sin cuadradito: centrado de verdad sobre la cifra y con aire hasta los tramos del aro */}
                <div style={{ position: 'absolute', left: 0, right: 0, top: 104, display: 'flex', justifyContent: 'center' }}>
                  <span style={{ ...mono(52), letterSpacing: '0.14em', paddingLeft: '0.14em', color: C.ivory, clipPath: `inset(-10% ${(1 - ease(frame, tDays - 4, 14)) * 100}% -10% 0)` }}>En menos de</span>
                </div>
                <div style={{ position: 'absolute', left: 0, right: 0, top: 160, display: 'flex', justifyContent: 'center', fontFamily: MONO, fontWeight: 700, fontSize: 330, opacity: glide(frame, tDays - 1, tDays + 2), transformOrigin: '50% 55%', transform: `scale(${1 + bump(frame, tEight + 2, 7) * 0.05})` }}>
                  <Roll text="8" start="1" turns={0} from={rollFrom} frames={rollFrames} />
                </div>
                <div style={{ position: 'absolute', left: 0, right: 0, top: 462, height: 124, overflow: 'hidden', display: 'flex', justifyContent: 'center' }}>
                  <div style={{ ...bold(104), lineHeight: '124px', color: C.ivory, transform: `translateY(${(1 - ease(frame, tDias - 2, 12)) * 130}px)` }}>días</div>
                </div>
              </div>
            )}
          </Place>
        )}

        {/* C · «Después, seguimos contigo, con acompañamiento directo a tus setters, a tus closers y a todo tu equipo» */}
        {frame >= tAfter - 6 && (
          <Place x={PLACE_C}>
            <Title style={{ position: 'absolute', left: 120, top: 120 }} lines={['Seguimos contigo.']} from={tStay} size={112} accent={['contigo']} accentColor={C.sage} mark="underline" markAt={tWith + 4} />

            {/* El esquema entero va en un mismo plano inclinado: llega girado con la cámara y se endereza para leer */}
            <Tilt rx={1 + 2 * (1 - arrive)} ry={-2.5 - 9 * (1 - arrive) + drift * 0.5} style={{ left: 0, top: 0, width: 1920, height: 1080 }} origin="50% 55%">
              {/* El hilo que sale del aro y no se corta: por él llega la cámara */}
              <Thread a={[PLACE_B + CX + RING_R + 14 - PLACE_C, CY]} b={[HUB.x + 6, HUB.y + HUB.h / 2]} from={tAfter - 2} draw={16} bend={-0.08} tone="resuelto" period={44} phase={10} />
              {/* Los hilos directos a cada grupo: tendidos con «con acompañamiento», en salvia cuando se nombra a cada uno. En el cierre sale un pulso por los tres a la vez. */}
              {ROLES.map((r, i) => (
                <Thread key={`n${i}`} a={hubOut} b={rowIn(i)} from={tCon + i * 4} draw={16} bend={BEND[i]} pulse={frame < r.lit} period={30} phase={(((tCon + i * 4 + 16 - tDirect - i * 2) % 30) + 30) % 30} dots />
              ))}
              {ROLES.map((r, i) => (frame >= r.lit - 2 ? <Thread key={`s${i}`} a={hubOut} b={rowIn(i)} from={r.lit - 2} draw={12} bend={BEND[i]} tone="resuelto" period={PULSE[i]} phase={(((r.lit + 10 - tFin) % PULSE[i]) + PULSE[i]) % PULSE[i]} dots /> : null))}

              {/* Tu gente, por rol: una pastilla de vidrio ajustada a sus siluetas, con el sitio de la persona de SellNode reservado. Cuando la voz la nombra, se abre en ficha clara con su rótulo. */}
              {ROLES.map((r, i) => {
                const dimW = SLOT + 92 + 12 + 88 + (r.n - 1) * 88 * 0.72 + 40
                const open = ease(frame, r.lit, 12)
                const wipe = ease(frame, r.lit, 9)
                const w = dimW + (r.w - dimW) * open
                const seat = 1 - ease(frame, goAt(i) + 13, 6)
                return (
                  <div key={r.label} style={{ position: 'absolute', left: ROW.x, top: ROW_Y[i], width: r.w, height: ROW.h, transformOrigin: 'left center', transform: `translateX(${(1 - arrive) * (140 + i * 90)}px) scale(${1 + bump(frame, r.lit + 4, 6) * 0.02})` }}>
                    {wipe < 1 && <Glass pad={0} style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: w, boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.16)' }} />}
                    {wipe > 0 && (
                      <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: w * wipe, borderRadius: 28, overflow: 'hidden' }}>
                        <Glass light pad={0} style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: w, backgroundColor: C.card, boxShadow: 'inset 0 1px 0 #fff' }} />
                      </div>
                    )}
                    {seat > 0 && <span style={{ position: 'absolute', left: SLOT, top: (ROW.h - 92) / 2, width: 92, height: 92, borderRadius: '50%', boxSizing: 'border-box', border: '3px dashed rgba(255,255,255,0.3)', opacity: seat }} />}
                    <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: w, overflow: 'hidden', boxSizing: 'border-box', padding: `0 40px 0 ${SLOT + 92 + 12}px`, display: 'flex', alignItems: 'center', gap: 30 }}>
                      <People n={r.n} size={88} lit={ease(frame, r.lit, 6)} />
                      <div style={{ height: 84, overflow: 'hidden', flex: 'none' }}>
                        <div style={{ ...bold(60), lineHeight: '84px', whiteSpace: 'nowrap', color: C.ink, transform: `translateY(${(1 - ease(frame, r.lit + 1, 12)) * 90}px)` }}>{r.label}</div>
                      </div>
                    </div>
                    {i < 2 && <Beam w={r.w} h={ROW.h} grow={2} from={r.lit + 10} frames={18} color={C.sage} start={0.95} />}
                  </div>
                )
              })}

              {/* «acompañamiento directo»: una persona nuestra sale de debajo de la píldora, viaja por su hilo y se queda al lado de cada grupo */}
              {ROLES.map((r, i) => {
                const go = goAt(i)
                if (frame < go) return null
                const p = interpolate(frame, [go, go + 18], [0, 1], { ...clamp, easing: Easing.bezier(0.3, 0, 0.1, 1) })
                const a = hubOut
                const b = rowIn(i)
                const c: [number, number] = [(a[0] + b[0]) / 2 - (b[1] - a[1]) * BEND[i], (a[1] + b[1]) / 2 + (b[0] - a[0]) * BEND[i]]
                const x = (1 - p) ** 2 * a[0] + 2 * (1 - p) * p * c[0] + p * p * b[0] - 44 * (1 - p) ** 2 + (slot(i)[0] - b[0]) * p ** 3
                const y = (1 - p) ** 2 * a[1] + 2 * (1 - p) * p * c[1] + p * p * b[1]
                return (
                  <div key={r.label} style={{ position: 'absolute', left: x, top: y, display: 'flex', transform: `translate(-50%, -50%) scale(${0.72 + 0.28 * p + bump(frame, go + 18, 4) * 0.08 + bump(frame, r.lit + 4, 6) * 0.1 + bump(frame, tFin + 2, 6) * 0.1})` }}>
                    <Person size={92} who="team" ring={interpolateColors(ease(frame, r.lit, 8), [0, 1], ['#141617', C.sage])} />
                  </div>
                )
              })}

              {/* El equipo de SellNode: opaco, para tapar a quien sale de debajo. Quien sale queda atenuado en la píldora hasta el cierre, cuando el equipo entero vuelve a encenderse. */}
              <Kicker from={tAfter + 12} color={C.sage} style={{ position: 'absolute', left: HUB.x, top: HUB.y - 68 }}>
                Equipo SellNode
              </Kicker>
              <div style={{ position: 'absolute', left: HUB.x, top: HUB.y + (HUB.h - NODE.h) / 2, width: NODE.w, height: NODE.h, transformOrigin: 'left center', transform: `scale(${HUB.s * (1 + bump(frame, tDirect + 3, 6) * 0.04 + bump(frame, tFin + 2, 6) * 0.03)})` }}>
                <TeamNode solid away={ROLES.map((_, i) => ease(frame, goAt(i), 8) * (1 - ease(frame, tFin, 10)))} />
                {frame < tFin && <Beam w={NODE.w} h={NODE.h} r={70} from={tDirect - 2} frames={Math.max(8, tSet - tDirect)} />}
                <Beam w={NODE.w} h={NODE.h} r={70} from={tFin} frames={30} color={C.sage} />
              </div>
            </Tilt>
          </Place>
        )}

        {/* El cursor del equipo de SellNode y su insignia */}
        {frame >= curFrom && frame < curOut + 6 && (
          <>
            <Pointer from={curFrom} out={curOut} stops={stops} ripple={C.sage} />
            <div style={{ position: 'absolute', left: curX + 30, top: curY + 40, width: 62, height: 62, borderRadius: '50%', boxSizing: 'border-box', backgroundColor: C.ink, border: '2px solid rgba(255,255,255,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: curShow }}>
              <Img src={staticFile(SYMBOL)} style={{ width: 36 }} />
            </div>
          </>
        )}
      </AbsoluteFill>

      {/* ── El riel del plan: fijo, por encima del lienzo ── */}
      <div style={{ position: 'absolute', left: RAIL_X[0], top: RAIL_Y - 1, width: RAIL_END - RAIL_X[0], height: 2, background: 'linear-gradient(90deg, rgba(255,255,255,0.2) 0%, rgba(255,255,255,0.2) 82%, rgba(255,255,255,0) 100%)' }} />
      {railTo > RAIL_X[0] && (
        <>
          <div style={{ position: 'absolute', left: RAIL_X[0], top: RAIL_Y - 5, width: railTo - RAIL_X[0], height: 10, borderRadius: 5, backgroundColor: C.sage, opacity: 0.3 }} />
          <div style={{ position: 'absolute', left: RAIL_X[0], top: RAIL_Y - 2, width: railTo - RAIL_X[0], height: 4, borderRadius: 2, background: railTo > RAIL_END - 120 ? `linear-gradient(90deg, ${C.sage} 0%, ${C.sage} 86%, rgba(79,122,94,0) 100%)` : C.sage }} />
        </>
      )}
      {railPulse >= 0 && (
        <div style={{ position: 'absolute', left: RAIL_X[2] + railPulse * railRun, top: RAIL_Y - 2, width: 70, height: 4, borderRadius: 2, backgroundColor: C.ivory, opacity: Math.min(1, railPulse * 6) * Math.min(1, (1 - railPulse) * 3) * 0.9 }} />
      )}
      {STEPS.map((s, i) => {
        const on = ease(frame, startAt[i], 10)
        const done = i < 2 && frame >= doneAt[i]
        const halo = i === 2 && frame >= tAcc ? ((frame - tAcc) % 46) / 46 : -1
        return (
          <div key={s}>
            {halo >= 0 && <span style={{ position: 'absolute', left: RAIL_X[i] - 15 - halo * 16, top: RAIL_Y - 15 - halo * 16, width: 30 + halo * 32, height: 30 + halo * 32, borderRadius: '50%', border: `3px solid ${C.ivory}`, boxSizing: 'border-box', opacity: 0.5 * (1 - halo) }} />}
            <span style={{ position: 'absolute', left: RAIL_X[i] - 15, top: RAIL_Y - 15, width: 30, height: 30, borderRadius: '50%', boxSizing: 'border-box', backgroundColor: interpolateColors(on, [0, 1], [C.black, C.ivory]), border: `3px solid ${interpolateColors(on, [0, 1], ['#5A5F5F', C.ivory])}`, transform: `scale(${1 + bump(frame, startAt[i] + 3, 5) * 0.3})` }} />
            {done && (
              <span style={{ position: 'absolute', left: RAIL_X[i] - 20, top: RAIL_Y - 20, borderRadius: '50%', backgroundColor: C.black }}>
                <Tick from={doneAt[i]} size={40} idle={C.ivory} />
              </span>
            )}
            <span style={{ position: 'absolute', left: RAIL_X[i] - 15, top: RAIL_Y + 28, ...mono(44), color: interpolateColors(on, [0, 1], ['rgba(255,255,255,0.36)', 'rgba(255,255,255,1)']) }}>{s}</span>
          </div>
        )
      })}

      {/* ── Sonido: uno por gesto ── */}
      <Sfx at={tTeam + 2} name="pop" volume={0.22} />
      {studyAt.map((f, k) => (
        <Sfx key={`s${k}`} at={f} name="clic" volume={0.16} pitch={1 + k * 0.04} />
      ))}
      <Sfx at={tConf - 2} name="barrido-m" volume={0.3} />
      {togAt.map((f, k) => (
        <Sfx key={`t${k}`} at={f} name="clic" volume={0.22} />
      ))}
      <Sfx at={tOp + 8} name="campana" volume={0.2} />
      <Sfx at={tJoin + 8} name="barrido-m" volume={0.26} />
      <Sfx at={tInside + 8} name="barrido-m" volume={0.28} />
      <Sfx at={tEight} name="subida-corta" volume={0.3} />
      {[0, 2, 4, 6].map((k, n) => (
        <Sfx key={`d${k}`} at={fillAt[k]} name="toque" volume={0.16} pitch={[1, 1.122, 1.26, 1.335][n]} />
      ))}
      <Sfx at={tEight} name="boom" volume={0.5} />
      <Sfx at={tDias + 2} name="brillo" volume={0.28} />
      <Sfx at={tAfter + 4} name="barrido-m" volume={0.3} />
      <Sfx at={tAcc + 8} name="barrido-s" volume={0.24} />
      <Sfx at={tSet} name="pop" volume={0.22} />
      <Sfx at={tClo} name="pop" volume={0.22} pitch={1.122} />
      <Sfx at={tTeam2 + 2} name="campana" volume={0.26} />
    </Stage>
  )
}
