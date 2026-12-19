import type { CSSProperties, ReactNode } from 'react'
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion'

import { AppShot, Backdrop, Count, Cursor, Impact, MaskUp, Say, Scene, Sfx, clamp, indexOf, type BlockProps, type Word } from '../kit'
import { SomeoneLogo } from '../logos'
import { C, FONT, GRID, INK, PAPER, TYPE } from '../theme'

/**
 * C10 · Entrega de servicio: el éxito de tu cliente. Seis escenas y cinco
 * cortes, cada uno nacido de lo que hay en pantalla:
 *  1. Sobre negro, el recorrido de la venta parece acabar en «Cobro»: hay un
 *     tope. Con «termina cuando…» el tope se cae y la línea sigue, con tu
 *     cliente encima, hasta un nodo nuevo y verde: «Resultado».
 *  2. Ese nodo se abre en iris: el módulo, con su nombre en grande y la vista
 *     asomando por abajo. La ventana sube y la cámara baja por ella: los
 *     indicadores, la salud de los alumnos, cada fila. Clic en Diego F.…
 *  3. …y su ficha (corte en el clic, con la cámara sobre la misma fila):
 *     sesiones vendidas contra entregadas, tareas, encuestas.
 *  4. La cámara se aleja hasta que la ficha es un punto entre 46: los alumnos,
 *     que se ordenan en al día, en riesgo y crítico.
 *  5. De ese tablero queda solo la ficha de Diego F., al borde: se tiende un
 *     puente verde antes de que caiga (la caída que no pasó se ve en rojo).
 *  6. Todo se corre a la izquierda y entra la pestaña de Testimonios.
 * Las cifras son las de la vista (content/vsl/servicio.ts): 46 alumnos, 40 al
 * día, 4 en riesgo, 2 críticos; Diego F. con 4 sesiones de 12, una tarea
 * vencida el 10 nov y la última encuesta en 6 / 10; 9 testimonios autorizados.
 */

const ease = { ...clamp, easing: Easing.inOut(Easing.cubic) }
const easeOut = { ...clamp, easing: Easing.out(Easing.cubic) }
const easeIn = { ...clamp, easing: Easing.in(Easing.cubic) }
const back = { ...clamp, easing: Easing.out(Easing.back(1.4)) }
const bold = (size: number, tracking = size >= 104 ? '-0.045em' : '-0.03em'): CSSProperties => ({ fontSize: size, fontWeight: 700, letterSpacing: tracking })
const DOTS_DARK = 'radial-gradient(rgba(255,255,255,0.07) 2px, transparent 2.5px)'
const CARD_SHADOW = '0 2px 6px rgba(21,23,24,0.06), 0 36px 80px rgba(21,23,24,0.14)'
const CHIP_SHADOW = '0 2px 6px rgba(21,23,24,0.06), 0 18px 44px rgba(21,23,24,0.12)'
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const NEUTRAL = '#B9B6AE'

/* ─────────────── Piezas ─────────────── */

/** Círculo que se llena y dibuja su marca. */
function Tick({ from, size = 56, color = C.sage }: { from: number; size?: number; color?: string }) {
  const frame = useCurrentFrame()
  const fill = interpolate(frame, [from, from + 4], [0, 1], easeOut)
  const draw = interpolate(frame, [from + 1, from + 8], [0, 1], easeOut)
  const pulse = Math.max(0, 1 - Math.abs(frame - from - 3) / 4) * 0.22
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" style={{ flex: 'none', display: 'block', transform: `scale(${1 + pulse})` }}>
      <circle cx="20" cy="20" r="18" fill={color} fillOpacity={fill} stroke={color} strokeWidth="2" />
      <path d="M11.5 20.5 L17.5 26.5 L29 14.5" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - draw} />
    </svg>
  )
}

/** Banderín de llegada: el asta y el paño se dibujan con `p` (0 a 1). */
function Flag({ size, p = 1 }: { size: number; p?: number }) {
  const pole = Math.min(1, p * 2)
  const cloth = Math.max(0, Math.min(1, p * 2 - 0.7))
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" style={{ display: 'block', overflow: 'visible' }}>
      <path d="M8 20.500V4" fill="none" stroke="#fff" strokeWidth="2.200" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - pole} />
      <path d="M8 4.600h9.800l-2.700 3.500 2.700 3.500H8z" fill="#fff" stroke="#fff" strokeWidth="1.400" strokeLinejoin="round" opacity={cloth} transform={`translate(${(1 - cloth) * -4} 0)`} />
    </svg>
  )
}

/** Contrato firmado: el nodo de la venta. */
function Deal({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" style={{ display: 'block' }}>
      <path d="M6.500 3.500h8l3.500 3.500v13.500h-11.500z" fill="none" stroke="#fff" strokeWidth="1.800" strokeLinejoin="round" />
      <path d="M9.300 13.400l2.100 2.100 3.600-4.200" fill="none" stroke="#fff" strokeWidth="1.900" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/** Una palabra (o varias) sobre un marcador verde que se despliega cuando se dice: lo resuelto. */
function SageSay({ words, style, cap, clean }: { words: Word[]; style?: CSSProperties; cap?: boolean; clean?: boolean }) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const t0 = Math.round((words[0]?.start ?? 0) * fps)
  const sweep = interpolate(frame, [t0, t0 + 7], [0, 1], easeOut)
  return (
    <span style={{ position: 'relative', display: 'inline-flex', padding: '0 0.16em' }}>
      <span style={{ position: 'absolute', inset: '0.06em 0 0.02em', backgroundColor: C.sage, borderRadius: '0.14em', transformOrigin: 'left', transform: `scaleX(${sweep}) rotate(-1.2deg)` }} />
      <Say words={words} cap={cap} clean={clean} align="left" style={{ ...style, color: '#fff', position: 'relative', flexWrap: 'nowrap' }} />
    </span>
  )
}

/** Rótulo oscuro sobre una vista: lo que la voz dice y el dato, en grande. Cada uno entra distinto. */
function Rotulo({ from, to, enter, style, children }: { from: number; to: number; enter: 'left' | 'up' | 'pop' | 'flip'; style?: CSSProperties; children: ReactNode }) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  if (frame < from - 1 || frame > to + 7) return null
  const s = spring({ frame: frame - from, fps, config: { damping: 12, mass: 0.6 } })
  const out = interpolate(frame, [to, to + 6], [0, 1], easeIn)
  const move = enter === 'left' ? `translateX(${(1 - s) * -520}px)` : enter === 'up' ? `translateY(${(1 - s) * 300}px)` : enter === 'pop' ? `scale(${0.5 + s * 0.5})` : `perspective(1400px) rotateX(${(1 - Math.min(1, s)) * -85}deg)`
  return (
    <div style={{ position: 'absolute', left: 70, bottom: 64, backgroundColor: C.ink, color: '#fff', borderRadius: 32, padding: '24px 46px 30px 44px', boxShadow: '0 30px 70px rgba(0,0,0,0.35)', fontFamily: FONT, transformOrigin: 'left bottom', ...style, opacity: Math.min(1, s * 1.6) * (1 - out), transform: `${move} translateY(${out * 40}px)` }}>
      {children}
    </div>
  )
}

/** El punto de un alumno: gris, al día (verde), en riesgo (borde rojo punteado) o crítico (rojo). */
function StudentDot({ kind, size = 48, lit = 1 }: { kind: 'ok' | 'risk' | 'crit'; size?: number; lit?: number }) {
  const on = lit > 0.5
  const fill = !on ? NEUTRAL : kind === 'ok' ? C.sage : kind === 'crit' ? C.red : '#fff'
  return <span style={{ display: 'block', width: size, height: size, borderRadius: '50%', boxSizing: 'border-box', backgroundColor: fill, border: on && kind === 'risk' ? `5px dashed ${C.red}` : 'none', flex: 'none' }} />
}

/** Ficha de un alumno: su punto y su nombre. */
function StudentChip({ kind, name, width, children }: { kind: 'risk' | 'crit'; name: string; width?: number; children?: ReactNode }) {
  return (
    <div style={{ position: 'relative', height: CHIP_H, width, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 16, padding: '0 32px 0 22px', backgroundColor: '#fff', borderRadius: 28, boxShadow: CHIP_SHADOW, ...bold(52), color: C.ink, whiteSpace: 'nowrap' }}>
      <StudentDot kind={kind} />
      {name}
      {children}
    </div>
  )
}

/* ── El recorrido de la escena 1 (px del cuadro) ── */
const JY = 730
const VENTA_X = 470
const COBRO_X = 800
const CAP_X = 934
const RES = { x: 1640, r: 84 }
const PIPS = [1040, 1150, 1260, 1370, 1470]

/* ── Los 46 alumnos: un punto cada uno ── */
const PITCH = 76
const DOT = 56
const CHIP_H = 92
const CHIP_PITCH = 104
/** El montón queda de modo que el punto de Diego F. cae en el centro del cuadro: ahí se encoge la ventana. */
const CLUSTER = { cx: 960 - PITCH / 2, cy: 540 }
const slotXY = (c: number, r: number) => ({ x: CLUSTER.cx + (c - 4.5) * PITCH, y: CLUSTER.cy + (r - 2) * PITCH })
/** Dónde queda la ficha de Diego F. al alejarse la cámara: su punto en el montón. */
const DIEGO_SLOT = slotXY(5, 2)
const COL = { ok: 120, risk: 820, crit: 1360, top: 224, chips: 580 }
const RISK = ['Diego F.', 'Lucía B.', 'Renata O.', 'Joaquín H.']
const CRIT = ['Ramiro S.', 'Martín E.']
const RISK_SLOTS: [number, number][] = [[5, 2], [4, 2], [4, 3], [5, 1]]
const CRIT_SLOTS: [number, number][] = [[6, 2], [3, 2]]
const OK_SLOTS: [number, number][] = []
for (let r = 0; r < 5; r++) {
  for (let c = 0; c < 10; c++) {
    const corner = (r === 0 || r === 4) && (c === 0 || c === 9)
    const special = [...RISK_SLOTS, ...CRIT_SLOTS].some(([a, b]) => a === c && b === r)
    if (!corner && !special) OK_SLOTS.push([c, r])
  }
}
const okTarget = (k: number) => ({ x: COL.ok + DOT / 2 + (k % 8) * PITCH, y: COL.chips + DOT / 2 + Math.floor(k / 8) * PITCH })
const chipTarget = (x: number, i: number) => ({ x: x + 22 + 24, y: COL.chips + CHIP_H / 2 + i * CHIP_PITCH })

/* ── La cornisa de la escena 5 ── */
const FLOOR = 730
const EDGE = 1000
const HERO = { w: 336, scale: 1.6 }

/* ── La vista: zonas en fracciones de la ventana ── */
const PANEL = { x: 0.6625, w: 0.314 }
const CAM_PANEL = { cx: 0.713, z: 2.1 }
const TEST_CARDS: [number, number][] = [[0.0125, 0.364], [0.34, 0.364], [0.6677, 0.364], [0.0125, 0.5324], [0.34, 0.5324], [0.6677, 0.5324]]

export function C10({ words, dur }: BlockProps) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const ix = (word: string, nth = 0) => indexOf(words, word, nth)
  const cut = (a: number, b: number) => (a < 0 || b < 0 ? [] : words.slice(a, b + 1))
  const at = (word: string, nth = 0) => {
    const i = ix(word, nth)
    return i < 0 ? 0 : Math.round(words[i].start * fps)
  }
  const sp = (from: number, damping = 13, mass = 0.6) => spring({ frame: frame - from, fps, config: { damping, mass } })

  /* ── Tiempos, todos tomados de la voz ── */
  const tNo = at('no')
  const tCobro = at('cobro')
  const tTerm2 = at('termina', 1)
  const tTu = at('tu')
  const tLogra = at('logra')
  const tRes = at('resultado')
  const tIris = at('con') - 5
  const tEntrega = at('entrega')
  const tServ = at('servicio')
  const tMides = at('mides')
  const tControlas = at('controlas')
  const tExito = at('exito')
  const tFilter = tExito - 2
  const tCada = at('cada')
  const tAlumno = at('alumno')
  const tClick = at('sus') - 3
  const tSes = at('sesiones')
  const tVend = at('vendidas')
  const tEntregadas = at('entregadas')
  const tSus2 = at('sus', 1)
  const tTareas = at('tareas')
  const tLo = at('lo')
  const tResp = at('responde')
  const tEnc = at('encuestas')
  const tPull = tEnc + 18
  const tLand = tPull + 14
  const tAl = at('al')
  const tRisk = at('en', 2) - 2
  const tEstado = at('estado')
  const tCrit = at('critico')
  const tAsi = at('asi')
  const tActuas = at('actuas')
  const tAntes = at('antes')
  const tAlguien = at('alguien')
  const tSe = at('se')
  const tCaiga = at('caiga')
  const tSafe = tCaiga + 6
  const tPush = at('y', 3) - 3
  const tTab = tPush + 13
  const tAut = at('autorizados')
  const tQuedan = at('quedan')
  const tGuard = at('guardados')
  const tMismo = at('mismo')

  /* ── Escena 1 ── */
  const push1 = 1 + 0.035 * Math.min(1, frame / Math.max(1, tIris))
  const shrink = interpolate(frame, [tTerm2 - 10, tTerm2 - 1], [0, 1], ease)
  const pan = 380 * (1 - interpolate(frame, [tTerm2 - 3, tTerm2 + 16], [0, 1], ease))
  const paid = interpolate(frame, [11, 17], [0, 1], easeOut)
  const coin = interpolate(frame, [0, 13], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) })
  const cobroPulse = Math.max(0, 1 - Math.abs(frame - 16) / 5) * 0.14 + Math.max(0, 1 - Math.abs(frame - tCobro - 3) / 5) * 0.16
  const capRed = interpolate(frame, [tNo - 1, tNo + 3], [0, 1], clamp)
  const capShake = frame >= tNo && frame < tNo + 12 ? Math.sin((frame - tNo) * 2.4) * 9 * (1 - (frame - tNo) / 12) : 0
  const capFall = interpolate(frame, [tTerm2 - 2, tTerm2 + 11], [0, 1], easeIn)
  const headX = interpolate(frame, [tTerm2, tTu, tLogra, tRes - 1], [CAP_X, 1090, 1360, RES.x - RES.r], { ...clamp, easing: Easing.inOut(Easing.quad) })
  const rider = sp(tTu - 2, 11, 0.5)
  const riderGone = interpolate(frame, [tRes - 2, tRes + 3], [0, 1], easeIn)
  const target = interpolate(frame, [tLogra - 2, tLogra + 6], [0, 1], easeOut)
  const win = sp(tRes - 1, 9, 0.7)
  const burst = interpolate(frame, [tRes, tRes + 14], [0, 1], easeOut)

  /* ── El iris y el emblema que queda del nodo «Resultado» ── */
  const irisP = interpolate(frame, [tIris, tIris + 15], [0, 1], ease)
  const irisX = 960 + (RES.x - 960) * push1
  const irisY = 540 + (JY - 540) * push1
  const irisR = RES.r * push1 + irisP * 2300
  const dock = sp(tIris + 3, 14, 0.8)
  const emblemOut = interpolate(frame, [tMides - 7, tMides + 1], [0, 1], easeIn)

  /* ── Escena 4: los puntos ── */
  const camEase = Easing.inOut(Easing.cubic)
  const diegoCam = { cx: 0.5 - (DIEGO_SLOT.x - 960) / (1680 * 0.04 * 1.05), cy: 0.5 - (DIEGO_SLOT.y - 540) / (945 * 0.04 * 1.05) }
  /** Cuadro en que la ventana, al encogerse, deja libre el sitio de un punto. */
  const freeAt = (x: number, y: number) => {
    for (let f = tPull - 7; f <= tLand; f++) {
      const p = camEase(Math.min(1, Math.max(0, (f - (tPull - 7)) / 20)))
      const z = lerp(CAM_PANEL.z, 0.04, p) * 1.05
      const wx = 960 + (0.5 - lerp(CAM_PANEL.cx, diegoCam.cx, p)) * 1680 * z
      const wy = 540 + (0.5 - lerp(0.52, diegoCam.cy, p)) * 945 * z
      if (Math.abs(x - wx) > 840 * z + 40 || Math.abs(y - wy) > 472 * z + 40) return f
    }
    return tLand
  }
  const out5 = tAsi - 6
  const leave = (k: number) => interpolate(frame, [out5 + k, out5 + k + 7], [0, 1], easeIn)
  const critPulse = Math.max(0, 1 - Math.abs(frame - tCrit - 3) / 6)

  /* ── Escena 5: la cornisa ── */
  const heroIn = sp(tAsi - 3, 13, 0.8)
  const floorIn = interpolate(frame, [tAsi + 2, tAsi + 11], [0, 1], easeOut)
  const bridge = interpolate(frame, [tActuas, tAntes + 2], [0, 1], easeOut)
  const slide = interpolate(frame, [tAlguien - 2, tCaiga + 8], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.1)) })
  const slideRaw = interpolate(frame, [tAlguien - 2, tCaiga + 8], [0, 1], clamp)
  const wobble = frame < tAlguien - 2 ? 3 + Math.sin((frame - tAsi) / 2.6) * 2.4 + interpolate(frame, [tAsi, tAlguien], [0, 3], clamp) : 0
  const heroRot = (wobble + Math.sin(Math.PI * slideRaw) * 9 + (1 - slideRaw) * (frame >= tAlguien - 2 ? 8 : 0)) * heroIn
  const heroAx = lerp(COL.risk + HERO.w / 2, lerp(EDGE - 135, 1350, slide), heroIn)
  const heroAy = lerp(COL.chips + CHIP_H, FLOOR - 4, heroIn)
  const heroScale = lerp(1, HERO.scale, heroIn)
  const ghost = interpolate(frame, [tSe - 2, tSe + 22], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) })
  const goal = sp(tAntes + 2, 10, 0.6)
  const pushOut = interpolate(frame, [tPush, tPush + 18], [0, 1], ease)
  /** La misma atenuación que pone la marca de `AppShot` sobre «Autorizados para usar». */
  const markIn = Math.min(1, sp(tAut - 2, 16, 0.5))
  const markOut = interpolate(frame, [tQuedan - 6, tQuedan], [1, 0], clamp) // lineal, como la salida de la marca en el kit
  const coverDim = frame < tAut - 4 ? 0 : 0.34 * markIn * markOut * Math.min(1, markIn * 1.5) * markOut

  return (
    <AbsoluteFill style={{ fontFamily: FONT, backgroundColor: C.black }}>
      {/* ── 1 · La venta no termina en el cobro ── */}
      {frame < tIris + 17 && (
        <Impact hits={[tRes]} punches={[tCobro]}>
          <AbsoluteFill style={{ backgroundColor: C.black, color: '#fff', transform: `scale(${push1})` }}>
            <AbsoluteFill style={{ backgroundImage: DOTS_DARK, backgroundSize: '56px 56px', backgroundPosition: `${frame * 0.35}px ${frame * 0.22}px` }} />

            {/* El titular: está entero desde el primer cuadro; luego se encoge y deja sitio */}
            <div style={{ position: 'absolute', left: GRID.marginX, top: GRID.marginY, transformOrigin: 'top left', transform: `scale(${1 - shrink * 0.52})`, opacity: 1 - shrink * 0.45 }}>
              <Say words={cut(0, 4)} ghost align="left" mark={['no']} style={{ ...bold(TYPE.headline), lineHeight: 1.08, flexWrap: 'nowrap' }} />
              <Say words={cut(5, 7)} ghost align="left" style={{ ...bold(TYPE.headline), lineHeight: 1.08, flexWrap: 'nowrap' }} />
            </div>
            <div style={{ position: 'absolute', left: GRID.marginX, top: 226 }}>
              <Say words={cut(8, 11)} cap align="left" style={{ ...bold(112), lineHeight: 1.14, flexWrap: 'nowrap' }} />
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.2em', ...bold(112), lineHeight: 1.14 }}>
                <Say words={cut(12, 13)} align="left" style={{ flexWrap: 'nowrap' }} />
                <SageSay words={cut(14, 14)} />
              </div>
            </div>

            {/* El recorrido: la cámara lo sigue cuando la línea continúa */}
            <div style={{ position: 'absolute', inset: 0, transform: `translateX(${pan}px)` }}>
            {/* El recorrido: lo ya andado, la venta y el cobro */}
              <div style={{ position: 'absolute', left: -500, top: JY - 3, width: CAP_X + 500, height: 6, backgroundColor: PAPER.soft }} />
              {[-300, -150, 0, 150, 300].map(x => <div key={x} style={{ position: 'absolute', left: x - 11, top: JY - 11, width: 22, height: 22, borderRadius: '50%', backgroundColor: PAPER.soft }} />)}
              {coin < 1 && <div style={{ position: 'absolute', left: lerp(-420, COBRO_X, coin) - 12, top: JY - 12, width: 24, height: 24, borderRadius: '50%', backgroundColor: '#fff', boxShadow: '0 0 24px rgba(255,255,255,0.8)' }} />}
              <div style={{ position: 'absolute', left: VENTA_X - 64, top: JY - 64, width: 128, height: 128, borderRadius: '50%', boxSizing: 'border-box', backgroundColor: '#1B1D1F', border: '5px solid #fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Deal size={74} />
              </div>
              <div style={{ position: 'absolute', left: COBRO_X - 64, top: JY - 64, width: 128, height: 128, borderRadius: '50%', boxSizing: 'border-box', backgroundColor: paid > 0.5 ? C.sage : '#1B1D1F', border: `5px solid ${paid > 0.5 ? C.sage : '#fff'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', ...bold(76), transform: `scale(${1 + cobroPulse})` }}>$</div>
              {[tCobro].map(f => {
                const r = interpolate(frame, [f, f + 12], [0, 1], easeOut)
                return r > 0 && r < 1 ? <div key={f} style={{ position: 'absolute', left: COBRO_X - 64, top: JY - 64, width: 128, height: 128, borderRadius: '50%', border: `4px solid ${C.sage}`, boxSizing: 'border-box', opacity: 1 - r, transform: `scale(${1 + r * 1.3})` }} /> : null
              })}
              {[['Venta', VENTA_X], ['Cobro', COBRO_X]].map(([label, x]) => (
                <div key={label} style={{ position: 'absolute', left: (x as number) - 150, width: 300, top: JY + 76, textAlign: 'center', ...bold(64) }}>{label}</div>
              ))}

              {/* El tope: aquí parecía acabar. Se pone rojo con el «no» y se cae con «termina cuando» */}
              {capFall < 1 && (
                <div style={{ position: 'absolute', left: CAP_X - 7, top: JY - 64, width: 14, height: 128, borderRadius: 7, backgroundColor: capRed > 0.5 ? C.red : PAPER.soft, transformOrigin: '50% 100%', opacity: 1 - capFall, transform: `translate(${capShake + capFall * 60}px, ${capFall * 240}px) rotate(${capFall * 80}deg)` }} />
              )}

              {/* La línea sigue: las sesiones que faltan y tu cliente encima */}
              <div style={{ position: 'absolute', left: CAP_X, top: JY - 3, width: Math.max(0, headX - CAP_X), height: 6, backgroundColor: '#fff' }} />
              {PIPS.map(x => {
                const p = spring({ frame: frame - Math.round(interpolate(x, [CAP_X, 1090, 1360, RES.x - RES.r], [tTerm2, tTu, tLogra, tRes - 1], clamp)), fps, config: { damping: 9, mass: 0.4 } })
                return <div key={x} style={{ position: 'absolute', left: x - 13, top: JY - 13, width: 26, height: 26, borderRadius: '50%', backgroundColor: '#fff', opacity: Math.min(1, p * 1.6), transform: `scale(${p})` }} />
              })}
              {target > 0 && (
                <svg width={220} height={220} viewBox="0 0 220 220" style={{ position: 'absolute', left: RES.x - 110, top: JY - 110, opacity: target * (1 - Math.min(1, win * 1.4)), transform: `rotate(${frame * 1.6}deg) scale(${1.25 - target * 0.25})` }}>
                  <circle cx="110" cy="110" r={RES.r} fill="none" stroke={PAPER.soft} strokeWidth="5" strokeDasharray="16 14" strokeLinecap="round" />
                </svg>
              )}
              {frame >= tTu - 3 && riderGone < 1 && (
                <div style={{ position: 'absolute', left: headX - 46, top: JY - 46, width: 92, height: 92, borderRadius: '50%', boxSizing: 'border-box', border: '5px solid #fff', backgroundColor: '#fff', opacity: Math.min(1, rider * 1.6) * (1 - riderGone), transform: `scale(${(0.3 + rider * 0.7) * (1 - riderGone * 0.6)}) translateY(${Math.sin(frame / 2.2) * 3}px)` }}>
                  <SomeoneLogo size={82} />
                </div>
              )}
              {burst > 0 && burst < 1 && <div style={{ position: 'absolute', left: RES.x - RES.r, top: JY - RES.r, width: RES.r * 2, height: RES.r * 2, borderRadius: '50%', border: `5px solid ${C.sage}`, boxSizing: 'border-box', opacity: 1 - burst, transform: `scale(${1 + burst * 2.4})` }} />}
              <div style={{ position: 'absolute', left: RES.x - 260, width: 520, top: JY + 100, display: 'flex', justifyContent: 'center' }}>
                <MaskUp from={tRes + 1} style={{ ...bold(TYPE.body), lineHeight: 1.2 }}>Resultado</MaskUp>
              </div>
            </div>
          </AbsoluteFill>
        </Impact>
      )}

      {/* ── 2 · El módulo: su nombre, y la vista que sube ── */}
      <AbsoluteFill style={{ clipPath: irisP < 1 ? `circle(${irisR}px at ${irisX}px ${irisY}px)` : undefined }}>
        <Scene from={tIris} to={tLand + 1} cut>
          <AppShot
            id="servicio"
            hd
            until={tLand + 3}
            segs={[
              { from: tIris, start: 0 },
              { from: tFilter - 4, start: 3.05 },
              { from: tClick, start: 5.77, rate: 0.5 },
              { from: tClick + 8, start: 5.9, rate: 0.03 },
              { from: tVend + 2, start: 5.9, rate: 0.22 },
              { from: tEntregadas, start: 6.04, rate: 0.02 },
              { from: tEnc - 8, start: 6.09, rate: 0.8 },
            ]}
            keys={[
              { f: 0, cx: 0.5, cy: -0.2, z: 0.92 },
              { f: tMides - 1, cx: 0.5, cy: 0.4, z: 1.12 },
              { f: tControlas + 3, cx: 0.66, cy: 0.37, z: 1.7 },
              { f: tCada + 2, cx: 0.278, cy: 0.42, z: 2.0 },
              { f: tClick + 8, cx: CAM_PANEL.cx, cy: 0.3, z: CAM_PANEL.z },
              { f: tSus2, cx: CAM_PANEL.cx, cy: 0.74, z: CAM_PANEL.z },
              { f: tLo + 2, cx: CAM_PANEL.cx, cy: 0.52, z: CAM_PANEL.z },
              { f: tPull, cx: diegoCam.cx, cy: diegoCam.cy, z: 0.04 },
            ]}
            marks={[
              { from: tFilter + 3, to: tCada - 3, x: 0.008, y: 0.303, w: 0.984, h: 0.074 },
              { from: tAlumno, to: tClick + 3, x: 0.0125, y: 0.414, w: 0.975, h: 0.044 },
              { from: tSes + 6, to: tSus2 - 6, x: PANEL.x, y: 0.239, w: PANEL.w, h: 0.125 },
              { from: tTareas - 2, to: tLo - 4, x: PANEL.x, y: 0.694, w: PANEL.w, h: 0.161 },
              { from: tLo + 5, to: tEnc - 6, x: 0.824, y: 0.378, w: 0.1527, h: 0.146 },
              { from: tEnc - 2, to: tPull - 9, x: PANEL.x, y: 0.537, w: PANEL.w, h: 0.145 },
            ]}
            inside={
              <>
                <Cursor from={tControlas} to={tFilter} x0={0.62} y0={0.52} x1={0.907} y1={0.334} />
                <Cursor from={tCada + 5} to={tClick} x0={0.42} y0={0.56} x1={0.062} y1={0.44} />
              </>
            }
          >
            <div style={{ position: 'absolute', left: GRID.marginX, top: 92 }}>
              <Say words={cut(15, 18)} cap align="left" out={tMides - 5} style={{ ...bold(TYPE.label), color: INK.mid, flexWrap: 'nowrap' }} />
            </div>
            {/* El nombre del módulo ya está en su sitio, apenas visible, desde que abre el iris */}
            {[['Entrega de', 158, tEntrega], ['servicio', 362, tServ]].map(([text, top, t]) => (
              <div key={text} style={{ position: 'absolute', left: GRID.marginX, top: top as number, ...bold(190, '-0.05em'), lineHeight: '206px', whiteSpace: 'nowrap', color: C.ink, opacity: 0.09 * interpolate(frame, [tIris + 4, tIris + 12], [0, 1], easeOut) * interpolate(frame, [(t as number) - 4, (t as number) - 1], [1, 0], easeIn) }}>{text}</div>
            ))}
            <MaskUp from={tEntrega - 2} out={tMides - 5} style={{ position: 'absolute', left: GRID.marginX - 8, top: 158, height: 232, paddingLeft: 8, ...bold(190, '-0.05em'), lineHeight: '206px', whiteSpace: 'nowrap' }}>Entrega de</MaskUp>
            <MaskUp from={tServ - 2} out={tMides - 3} style={{ position: 'absolute', left: GRID.marginX - 8, top: 362, height: 232, paddingLeft: 8, ...bold(190, '-0.05em'), lineHeight: '206px', whiteSpace: 'nowrap' }}>servicio</MaskUp>

            <Rotulo from={tMides} to={tClick - 2} enter="left">
              <Say words={cut(22, 24)} cap ghost align="left" style={{ ...bold(TYPE.label), color: PAPER.mid, lineHeight: 1.2, flexWrap: 'nowrap' }} />
              <Say words={cut(25, 29)} clean ghost align="left" style={{ ...bold(88), lineHeight: 1.12, flexWrap: 'nowrap' }} />
            </Rotulo>

            {/* La ficha de Diego F.: sesiones, tareas y encuestas */}
          <Rotulo from={tSes - 3} to={tSus2 - 6} enter="left" style={{ bottom: 90 }}>
            <Say words={cut(31, 32)} cap ghost align="left" style={{ ...bold(TYPE.label), color: PAPER.mid, lineHeight: 1.2, flexWrap: 'nowrap' }} />
            <Say words={cut(33, 34)} clean ghost align="left" style={{ ...bold(TYPE.label), color: PAPER.mid, lineHeight: 1.2, flexWrap: 'nowrap' }} />
            {(() => {
              // «de 12» se enciende con «vendidas» y el «4» cae con «entregadas»; antes están apenas visibles, como las palabras.
              const sold = sp(tVend - 1, 12, 0.5)
              const done = sp(tEntregadas - 1, 9, 0.6)
              return (
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.22em', ...bold(TYPE.display, '-0.05em'), lineHeight: 1.08, whiteSpace: 'nowrap' }}>
                  <span style={{ display: 'inline-block', transformOrigin: 'center bottom', opacity: 0.16 + 0.84 * Math.min(1, done * 1.6), transform: `scale(${frame < tEntregadas - 1 ? 1 : 1.3 - Math.min(1.06, done) * 0.3})` }}>4</span>
                  <span style={{ display: 'inline-block', color: PAPER.soft, opacity: 0.2 + 0.8 * Math.min(1, sold * 1.6), transform: `translateY(${frame < tVend - 1 ? 0 : (1 - Math.min(1, sold)) * 18}px)` }}>de 12</span>
                </div>
              )
            })()}
          </Rotulo>

          <Rotulo from={tSus2 - 2} to={tLo - 3} enter="flip" style={{ bottom: 'auto', top: 150, transformOrigin: 'left top' }}>
            <Say words={cut(35, 36)} cap clean align="left" style={{ ...bold(104), lineHeight: 1.12, flexWrap: 'nowrap' }} />
            {(() => {
              const s = interpolate(frame, [tTareas + 1, tTareas + 10], [0, 1], back)
              return <div style={{ display: 'inline-block', marginTop: 10, backgroundColor: C.red, borderRadius: 18, padding: '4px 24px 8px', ...bold(TYPE.label), whiteSpace: 'nowrap', transformOrigin: 'left center', opacity: Math.min(1, Math.max(0, s) * 1.6), transform: `scale(${0.5 + s * 0.5}) rotate(${(1 - s) * -6}deg)` }}>Vencida 10 nov</div>
            })()}
          </Rotulo>

          <Rotulo from={tLo - 1} to={tPull - 6} enter="up" style={{ bottom: 90 }}>
            <Say words={cut(37, 39)} cap ghost align="left" style={{ ...bold(TYPE.label), color: PAPER.mid, lineHeight: 1.2, flexWrap: 'nowrap' }} />
            <Say words={cut(40, 42)} clean ghost align="left" style={{ ...bold(TYPE.label), color: PAPER.mid, lineHeight: 1.2, flexWrap: 'nowrap' }} />
            {(() => {
              // Lo que responde: el dato cae con «responde», cuando la cámara está sobre la tarjeta de la última encuesta.
              const s = sp(tResp + 1, 9, 0.6)
              return (
                <div style={{ ...bold(TYPE.display, '-0.05em'), lineHeight: 1.08, whiteSpace: 'nowrap', transformOrigin: 'left bottom', opacity: 0.16 + 0.84 * Math.min(1, s * 1.6), transform: `scale(${frame < tResp + 1 ? 1 : 1.4 - Math.min(1.05, s) * 0.4})` }}>
                  6 <span style={{ color: PAPER.soft }}>/ 10</span>
                </div>
              )
            })()}
          </Rotulo>
          </AppShot>
        </Scene>
      </AbsoluteFill>
      {irisP > 0 && irisP < 1 && <div style={{ position: 'absolute', left: irisX - irisR, top: irisY - irisR, width: irisR * 2, height: irisR * 2, borderRadius: '50%', boxSizing: 'border-box', border: `14px solid ${C.sage}`, opacity: 1 - irisP * 0.6 }} />}

      {/* El nodo «Resultado»: nace en la línea y queda de emblema del módulo */}
      {frame >= tRes - 2 && emblemOut < 1 && (
        <Impact hits={[tRes]} sound={false}>
          <AbsoluteFill style={{ transform: `scale(${push1})` }}>
            <div style={{ position: 'absolute', left: lerp(RES.x, 1500, dock) - RES.r, top: lerp(JY, 400, dock) - RES.r, width: RES.r * 2, height: RES.r * 2, borderRadius: '50%', backgroundColor: C.sage, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: dock > 0.1 ? '0 30px 70px rgba(79,122,94,0.35)' : undefined, opacity: Math.min(1, win * 1.8) * (1 - emblemOut), transform: `scale(${(0.4 + Math.min(1.12, win) * 0.6) * (1 + dock * 0.9) * (1 - emblemOut * 0.6)}) rotate(${emblemOut * 30}deg)` }}>
              <Flag size={104} p={interpolate(frame, [tRes + 1, tRes + 11], [0, 1], easeOut)} />
            </div>
          </AbsoluteFill>
        </Impact>
      )}

      {/* ── 4 y 5 · Los 46 alumnos, y el que está al borde ── */}
      {frame > tLand && frame < tPush && <Backdrop tone="ivory" />}

      {/* ── 6 · Los testimonios autorizados, ahí mismo ── */}
        <Scene from={tPush} to={dur + 60} cut>
          <AppShot
            id="servicio"
            hd
            until={dur + 60}
            segs={[
              { from: tPush, start: 14.0 },
              // Los contadores corren más rápido para que el 9 esté cuando la voz dice «autorizados»; después la captura casi se detiene (a los 18,2 s vuelve sola a Alumnos).
              { from: tTab, start: 14.43, rate: 1.7 },
              { from: tTab + 16, start: 15.34, rate: 0.12 },
            ]}
            keys={[
              { f: tPush - 30, cx: -0.75, cy: 0.33, z: 1.5 },
              { f: tPush + 7, cx: 0.35, cy: 0.33, z: 1.65 },
              { f: tAut, cx: 0.46, cy: 0.29, z: 2.0 },
              { f: tQuedan, cx: 0.5, cy: 0.46, z: 1.01 },
              { f: tMismo + 16, cx: 0.5, cy: 0.455, z: 1.05 },
            ]}
            marks={[{ from: tAut - 2, to: tQuedan - 6, x: 0.337, y: 0.182, w: 0.325, h: 0.111 }]}
            inside={
              <>
                <Cursor from={tPush + 4} to={tPush + 11} x0={0.3} y0={0.3} x1={0.129} y1={0.146} />
                {/* Las citas de la vista son de ejemplo: se dejan en gris, como los creativos de los anuncios */}
                {frame >= tTab && TEST_CARDS.map(([x, y], i) => (
                  <div key={`q${i}`} style={{ position: 'absolute', left: `${(x + 0.004) * 100}%`, top: `${(y + 0.046) * 100}%`, width: '31.2%', height: '5.2%', backgroundColor: '#FCFBF8' }}>
                    <div style={{ position: 'absolute', left: '1.6%', top: '16%', width: `${88 - (i % 3) * 9}%`, height: '24%', borderRadius: 99, backgroundColor: C.line }} />
                    <div style={{ position: 'absolute', left: '1.6%', top: '60%', width: `${46 + ((i * 2) % 3) * 12}%`, height: '24%', borderRadius: 99, backgroundColor: C.line }} />
                    {/* Mientras la marca atenúa la vista, la tapa se atenúa igual */}
                    {coverDim > 0 && <div style={{ position: 'absolute', inset: 0, backgroundColor: `rgba(21,23,24,${coverDim})` }} />}
                  </div>
                ))}
                {TEST_CARDS.map(([x, y], i) => {
                  const t0 = tGuard + i * 4
                  if (frame < t0) return null
                  const s = spring({ frame: frame - t0, fps, config: { damping: 10, mass: 0.5 } })
                  return (
                    <div key={i}>
                      <div style={{ position: 'absolute', left: `${(x + 0.0075) * 100}%`, top: `${(y + 0.0105) * 100}%`, width: '9.7%', height: '3%', borderRadius: 999, boxSizing: 'border-box', border: `3px solid ${C.sage}`, backgroundColor: 'rgba(79,122,94,0.14)', opacity: Math.min(1, s * 1.6), transform: `scale(${1.5 - Math.min(1.05, s) * 0.5})` }} />
                      <div style={{ position: 'absolute', left: `${(x + 0.268) * 100}%`, top: `${(y + 0.038) * 100}%`, opacity: Math.min(1, s * 1.6), transform: `scale(${0.3 + Math.min(1.1, s) * 0.7})` }}>
                        <Tick from={t0 + 1} size={68} />
                      </div>
                    </div>
                  )
                })}
              </>
            }
          >
            <Rotulo from={tPush + 8} to={tQuedan - 5} enter="pop">
              <Say words={cut(63, 64)} cap ghost align="left" style={{ ...bold(72), color: PAPER.mid, lineHeight: 1.2, flexWrap: 'nowrap' }} />
              <div style={{ display: 'flex', alignItems: 'center', gap: 30, marginTop: 8, ...bold(104), lineHeight: 1.2 }}>
                <SageSay words={cut(65, 65)} />
                {(() => {
                  const s = sp(tAut + 1, 9, 0.5)
                  return <span style={{ fontVariantNumeric: 'tabular-nums', opacity: Math.min(1, s * 1.6), transform: `scale(${0.4 + s * 0.6})`, transformOrigin: 'left center' }}>9</span>
                })()}
              </div>
            </Rotulo>
            <Rotulo from={tQuedan - 1} to={dur + 90} enter="up" style={{ padding: '22px 44px 28px 42px' }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.2em', ...bold(84), lineHeight: 1.2 }}>
                <Say words={cut(66, 67)} cap ghost align="left" style={{ flexWrap: 'nowrap' }} />
                <SageSay words={cut(68, 69)} />
              </div>
            </Rotulo>
          </AppShot>
        </Scene>

      {frame >= tPull - 8 && pushOut < 1 && (
        <Impact soft={[tCrit]} tone="ivory">
          <AbsoluteFill style={{ color: C.ink, transform: `translateX(${-pushOut * 2100}px)` }}>
            {/* El suelo, el vacío y el puente */}
            {frame >= tAsi - 5 && (
              <>
                <div style={{ position: 'absolute', left: 0, top: FLOOR, width: EDGE * floorIn, height: 1080 - FLOOR, backgroundColor: C.line }} />
                <div style={{ position: 'absolute', left: 0, top: FLOOR - 4, width: EDGE * floorIn, height: 8, backgroundColor: C.ink }} />
                {floorIn >= 1 && <div style={{ position: 'absolute', left: EDGE - 8, top: FLOOR - 4, width: 8, height: 1080 - FLOOR + 4, backgroundColor: C.ink }} />}
                <div style={{ position: 'absolute', left: EDGE, top: FLOOR - 5, width: (1760 - EDGE) * bridge, height: 10, borderRadius: 5, backgroundColor: C.sage }} />
                <div style={{ position: 'absolute', left: 1760 - 62, top: FLOOR - 62, width: 124, height: 124, borderRadius: '50%', backgroundColor: C.sage, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 20px 50px rgba(79,122,94,0.3)', opacity: Math.min(1, goal * 1.6), transform: `scale(${0.3 + Math.min(1.1, goal) * 0.7})` }}>
                  <Flag size={76} p={interpolate(frame, [tAntes + 4, tAntes + 13], [0, 1], easeOut)} />
                </div>
                {/* La caída que no pasó */}
                {ghost > 0 && ghost < 1 && (
                  <div style={{ position: 'absolute', left: EDGE + 150 - (HERO.w * HERO.scale) / 2 + ghost * 70, top: FLOOR - 4 - CHIP_H * HERO.scale + ghost * 360, width: HERO.w * HERO.scale, height: CHIP_H * HERO.scale, boxSizing: 'border-box', borderRadius: 28 * HERO.scale, border: `6px dashed ${C.red}`, opacity: 0.8 * (1 - ghost), transformOrigin: '30% 100%', transform: `rotate(${12 + ghost * 62}deg)` }} />
                )}
              </>
            )}

            {/* Titulares */}
            {/* Espera a que la ventana, al encogerse, deje libre la esquina */}
            <div style={{ position: 'absolute', left: GRID.marginX, top: GRID.marginY, opacity: interpolate(frame, [tPull + 5, tPull + 8], [0, 1], easeOut) }}>
              <Say words={cut(43, 45)} cap align="left" out={out5 - 2} style={{ ...bold(TYPE.headline), lineHeight: 1.08, flexWrap: 'nowrap' }} />
            </div>
            <div style={{ position: 'absolute', left: GRID.marginX, top: GRID.marginY }}>
              <Say words={cut(54, 56)} align="left" mark={['antes']} style={{ ...bold(TYPE.headline), lineHeight: 1.1, flexWrap: 'nowrap' }} />
              <Say words={cut(57, 61)} clean align="left" style={{ ...bold(TYPE.headline), lineHeight: 1.1, flexWrap: 'nowrap' }} />
            </div>

            {/* Al día */}
            <div style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - leave(0), transform: `translateX(${-leave(0) * 700}px)` }}>
              <MaskUp from={tAl - 2} style={{ position: 'absolute', left: COL.ok - 8, top: COL.top, width: 560, height: 214, paddingLeft: 8, ...bold(TYPE.slam, '-0.05em'), lineHeight: '214px', color: C.sage }}>
                <Count from={tAl - 1} to={40} frames={16} />
              </MaskUp>
              <div style={{ position: 'absolute', left: COL.ok, top: COL.top + 206 }}>
                <Say words={cut(46, 47)} clean cap align="left" style={{ ...bold(88), lineHeight: 1.2, flexWrap: 'nowrap' }} />
              </div>
            </div>
            {/* En riesgo */}
            <div style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - leave(1), transformOrigin: `${COL.risk + 200}px ${COL.top + 160}px`, transform: `scale(${1 - leave(1) * 0.12})` }}>
              {(() => {
                const s = interpolate(frame, [tRisk, tRisk + 10], [0, 1], back)
                return <div style={{ position: 'absolute', left: COL.risk, top: COL.top, height: 214, ...bold(TYPE.slam, '-0.05em'), lineHeight: '214px', opacity: Math.min(1, Math.max(0, s) * 1.6), transform: `translateX(${(1 - s) * 260}px)` }}>4</div>
              })()}
              <div style={{ position: 'absolute', left: COL.risk, top: COL.top + 206 }}>
                <Say words={cut(48, 49)} cap align="left" style={{ ...bold(88), lineHeight: 1.2, flexWrap: 'nowrap' }} />
              </div>
            </div>
            {/* Crítico */}
            <div style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - leave(2), transform: `translateX(${leave(2) * 700}px)` }}>
              {(() => {
                const s = sp(tCrit - 2, 9, 0.6)
                return <div style={{ position: 'absolute', left: COL.crit, top: COL.top, height: 214, ...bold(TYPE.slam, '-0.05em'), lineHeight: '214px', color: C.red, transformOrigin: 'left center', opacity: Math.min(1, s * 1.8), transform: `scale(${2.1 - Math.min(1.05, s) * 1.1})` }}>2</div>
              })()}
              <div style={{ position: 'absolute', left: COL.crit, top: COL.top + 206 }}>
                <Say words={cut(53, 53)} clean cap align="left" style={{ ...bold(88), lineHeight: 1.2, flexWrap: 'nowrap' }} />
              </div>
            </div>

            {/* Los 40 que van al día */}
            {OK_SLOTS.map(([c, r], k) => {
              const a = slotXY(c, r)
              const b = okTarget(k)
              const show = spring({ frame: frame - freeAt(a.x, a.y), fps, config: { damping: 11, mass: 0.4 } })
              const fly = spring({ frame: frame - (tAl - 2) - k * 0.35, fps, config: { damping: 15, mass: 0.7 } })
              const e = leave(0)
              return (
                <div key={k} style={{ position: 'absolute', left: lerp(a.x, b.x, fly) - DOT / 2 - e * 700, top: lerp(a.y, b.y, fly) - DOT / 2 - Math.sin(Math.min(1, fly) * Math.PI) * 60, opacity: Math.min(1, show * 1.6) * (1 - e), transform: `scale(${show})` }}>
                  <StudentDot kind="ok" size={DOT} lit={fly * 1.4} />
                </div>
              )
            })}

            {/* Los 4 en riesgo y los 2 críticos: su punto sale del montón hacia su columna (antes de que caigan el número y el rótulo, para no quedar debajo), se enciende con la palabra y se vuelve ficha con nombre */}
            {[
              ...RISK.map((name, i) => ({ name, i, kind: 'risk' as const, slot: RISK_SLOTS[i], x: COL.risk, fly0: tRisk - [6, 5, 4, 7][i], lit0: tRisk + i, chip0: tRisk + 5 + i * 3 })),
              ...CRIT.map((name, i) => ({ name, i, kind: 'crit' as const, slot: CRIT_SLOTS[i], x: COL.crit, fly0: tRisk - 5 + i * 2, lit0: tEstado + 2 + i * 4, chip0: tEstado + 7 + i * 4 })),
            ].map(n => {
              const a = slotXY(n.slot[0], n.slot[1])
              const b = chipTarget(n.x, n.i)
              const isDiego = n.kind === 'risk' && n.i === 0
              const show = isDiego ? interpolate(frame, [tLand - 4, tLand + 1], [0, 1], easeOut) : spring({ frame: frame - freeAt(a.x, a.y), fps, config: { damping: 11, mass: 0.4 } })
              const fly = spring({ frame: frame - n.fly0, fps, config: { damping: 15, mass: 0.6 } })
              const chip = interpolate(frame, [n.chip0, n.chip0 + 8], [0, 1], easeOut)
              const e = n.kind === 'crit' ? leave(2) : leave(1 + n.i)
              const pulse = n.kind === 'crit' ? critPulse * 0.1 : 0
              const litPop = Math.max(0, 1 - Math.abs(frame - n.lit0 - 2) / 4) * 0.35
              if (isDiego && frame >= tAsi - 3) return null
              return (
                <div key={n.name}>
                  {chip < 1 && (
                    <div style={{ position: 'absolute', left: lerp(a.x, b.x, fly) - DOT / 2, top: lerp(a.y, b.y, fly) - DOT / 2, opacity: Math.min(1, show * 1.6) * (1 - e), transform: `scale(${show * lerp(1, 48 / DOT, Math.min(1, fly)) * (1 + litPop)})` }}>
                      <StudentDot kind={n.kind} size={DOT} lit={frame >= n.lit0 ? 1 : 0} />
                    </div>
                  )}
                  {chip > 0 && (
                    <div style={{ position: 'absolute', left: n.x, top: COL.chips + n.i * CHIP_PITCH, clipPath: chip < 1 ? `inset(-40px ${(1 - chip) * 100}% -60px -40px round 28px)` : undefined, opacity: 1 - e, transform: n.kind === 'crit' ? `translateX(${e * 700}px) scale(${1 + pulse})` : `translateY(${e * 260}px)` }}>
                      <StudentChip kind={n.kind} name={n.name} width={isDiego ? HERO.w : undefined} />
                    </div>
                  )}
                </div>
              )
            })}
            {critPulse > 0 && frame >= tCrit && [0, 1].map(i => <div key={i} style={{ position: 'absolute', left: COL.crit + 22, top: COL.chips + 22 + i * CHIP_PITCH, width: 48, height: 48, borderRadius: '50%', border: `4px solid ${C.red}`, boxSizing: 'border-box', opacity: critPulse, transform: `scale(${1 + (1 - critPulse) * 2.4})` }} />)}

            {/* Diego F., al borde */}
            {frame >= tAsi - 3 && (
              <div style={{ position: 'absolute', left: heroAx - HERO.w / 2, top: heroAy - CHIP_H, transformOrigin: '50% 100%', transform: `scale(${heroScale}) rotate(${heroRot}deg)` }}>
                <StudentChip kind="risk" name="Diego F." width={HERO.w}>
                  {(() => {
                    const s = sp(tAsi + 3, 9, 0.5)
                    const safe = frame >= tSafe
                    return (
                      <span style={{ position: 'absolute', right: -16, top: -18, width: 46, height: 46, opacity: Math.min(1, s * 1.6), transform: `scale(${0.3 + s * 0.7 + (safe ? 0 : Math.max(0, Math.sin(frame / 2.4)) * 0.14)})` }}>
                        {safe ? <Tick from={tSafe} size={46} /> : <span style={{ width: 46, height: 46, borderRadius: '50%', backgroundColor: C.red, color: '#fff', ...bold(34), display: 'flex', alignItems: 'center', justifyContent: 'center' }}>!</span>}
                      </span>
                    )
                  })()}
                </StudentChip>
              </div>
            )}
          </AbsoluteFill>
        </Impact>
      )}

      {/* ── Sonido ── */}
      <Sfx at={13} name="ding" volume={0.12} />
      <Sfx at={tNo} name="click" volume={0.35} />
      <Sfx at={tTerm2 - 3} name="whoosh" volume={0.12} />
      {PIPS.slice(0, 4).map((x, i) => <Sfx key={x} at={Math.round(interpolate(x, [CAP_X, 1090, 1360, RES.x - RES.r], [tTerm2, tTu, tLogra, tRes - 1], clamp))} name="click" volume={0.14} pitch={1 + i * 0.07} />)}
      <Sfx at={tRes - 13} name="riser" volume={0.16} />
      <Sfx at={tRes + 2} name="ding" volume={0.2} />
      <Sfx at={tIris - 2} name="whoosh" volume={0.15} />
      <Sfx at={tEntrega - 1} name="pop" volume={0.22} />
      <Sfx at={tServ - 1} name="pop" volume={0.22} pitch={1.06} />
      <Sfx at={tMides - 5} name="whoosh" volume={0.1} />
      <Sfx at={tFilter} name="click" volume={0.4} />
      <Sfx at={tClick} name="click" volume={0.5} />
      <Sfx at={tEntregadas} name="pop" volume={0.24} />
      <Sfx at={tTareas + 1} name="pop" volume={0.22} pitch={1.06} />
      <Sfx at={tResp + 1} name="pop" volume={0.22} pitch={1.12} />
      <Sfx at={tEnc - 2} name="click" volume={0.3} />
      <Sfx at={tPull - 8} name="whoosh" volume={0.14} />
      <Sfx at={tAl - 1} name="pop" volume={0.24} />
      <Sfx at={tAl + 14} name="ding" volume={0.14} />
      <Sfx at={tRisk + 1} name="pop" volume={0.24} pitch={1.06} />
      <Sfx at={out5} name="whoosh" volume={0.1} />
      <Sfx at={tActuas} name="click" volume={0.3} />
      <Sfx at={tAntes + 3} name="pop" volume={0.2} />
      <Sfx at={tSafe} name="ding" volume={0.2} />
      <Sfx at={tPush - 1} name="whoosh" volume={0.14} />
      <Sfx at={tTab - 1} name="click" volume={0.4} />
      {TEST_CARDS.map((_, i) => <Sfx key={i} at={tGuard + i * 4} name="pop" volume={0.2} pitch={1 + i * 0.06} />)}
      <Sfx at={tMismo + 2} name="ding" volume={0.16} />
    </AbsoluteFill>
  )
}
