import type { CSSProperties, ReactNode } from 'react'
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion'

import { AppShot, Count, Impact, MaskUp, Reveal, Say, Scene, Sfx, clamp, indexOf, type BlockProps, type Word } from '../kit'
import { LineIcon } from '../logos'
import { C, FONT, GRID, INK, PAPER, TYPE } from '../theme'

/**
 * C5 · Webinars y lanzamientos. Seis escenas, cada corte nacido de lo que hay
 * en pantalla:
 *  1. El lanzamiento como una línea (Captación, las cuatro clases, Ventas) que
 *     se enciende con la voz y se recoge en «aquí». De «aquí» sale un iris.
 *  2. Las cuatro piezas nativas en la app: a la izquierda la lista que se va
 *     marcando en verde, a la derecha la cámara en la pestaña que se nombra.
 *  3. La lista crece hasta tapar todo: «Lo analizas en minutos», con cronómetro.
 *  4. Tres tarjetas, una por cifra: invertido contra el plan, asistencia por
 *     clase, vendido por día (las cifras son las de las vistas del producto).
 *  5. De vuelta en la app (se destapa): cada lead con su calificación y el
 *     rescate en marcha, hasta las ventas que se rescataron.
 *  6. Se cierra el obturador: de la A a la Z, la misma línea del principio
 *     convertida en regla. Todo medido.
 * Rojo solo para la palabra que carga la escena y lo que se iba a perder.
 * Verde salvia para lo resuelto y el dinero que sí entró.
 */

const ease = { ...clamp, easing: Easing.inOut(Easing.cubic) }
const easeOut = { ...clamp, easing: Easing.out(Easing.cubic) }
const easeIn = { ...clamp, easing: Easing.in(Easing.cubic) }
const back = { ...clamp, easing: Easing.out(Easing.back(1.5)) }
const bold = (size: number, tracking = size >= 104 ? '-0.045em' : '-0.03em'): CSSProperties => ({ fontSize: size, fontWeight: 700, letterSpacing: tracking })
const DOTS_DARK = 'radial-gradient(rgba(255,255,255,0.07) 2px, transparent 2.5px)'
const CARD_SHADOW = '0 2px 6px rgba(21,23,24,0.06), 0 36px 80px rgba(21,23,24,0.14)'
const GHOST = '#2E3133'

/* ─────────────── Piezas ─────────────── */

/** Anillo que espera en gris y, en `on`, se llena de verde y dibuja su marca: pieza resuelta. Con `pop` no espera: aparece de golpe. */
function Ring({ on, size = 64, pop }: { on: number; size?: number; pop?: boolean }) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const land = pop ? spring({ frame: frame - on + 2, fps, config: { damping: 9, mass: 0.5 } }) : 1
  const fill = interpolate(frame, [on, on + 4], [0, 1], easeOut)
  const draw = interpolate(frame, [on + 1, on + 8], [0, 1], easeOut)
  const pulse = Math.max(0, 1 - Math.abs(frame - on - 3) / 4) * 0.22
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" style={{ flex: 'none', transform: `scale(${(1 + pulse) * land})`, opacity: Math.min(1, land * 2) }}>
      <circle cx="20" cy="20" r="17.5" fill={C.sage} fillOpacity={fill} stroke={fill > 0 ? C.sage : '#4A4E50'} strokeWidth="2.5" />
      <path d="M11.5 20.5 L17.5 26.5 L29 14.5" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - draw} />
    </svg>
  )
}

/** Palabras que suben por una ranura, cada una cuando la voz la dice. */
function Rise({ words, labels, style }: { words: Word[]; labels?: string[]; style?: CSSProperties }) {
  const { fps } = useVideoConfig()
  return (
    <div style={{ display: 'flex', gap: '0 0.26em', whiteSpace: 'nowrap', ...style }}>
      {words.map((w, i) => (
        <MaskUp key={i} from={Math.round(w.start * fps) - 2} style={{ paddingBottom: '0.1em', marginBottom: '-0.1em' }}>{labels?.[i] ?? w.text.replace(/[,:.]+$/, '')}</MaskUp>
      ))}
    </div>
  )
}

/** Palabras que llegan desde la derecha con rebote, cada una cuando la voz la dice. */
function Glide({ words, labels, style }: { words: Word[]; labels?: string[]; style?: CSSProperties }) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  return (
    <div style={{ display: 'flex', gap: '0 0.26em', whiteSpace: 'nowrap', ...style }}>
      {words.map((w, i) => {
        const t0 = Math.round(w.start * fps) - 2
        const p = interpolate(frame, [t0, t0 + 9], [0, 1], back)
        return (
          <span key={i} style={{ display: 'inline-block', opacity: Math.min(1, Math.max(0, p) * 2), transform: `translateX(${(1 - p) * 90}px)` }}>
            {labels?.[i] ?? w.text.replace(/[,:.]+$/, '')}
          </span>
        )
      })}
    </div>
  )
}

/** Cronómetro: el aro se dibuja, la aguja da una vuelta completa hasta `lap` y sigue corriendo. */
function Stopwatch({ from, lap, size }: { from: number; lap: number; size: number }) {
  const frame = useCurrentFrame()
  const ring = interpolate(frame, [from, from + 10], [0, 1], easeOut)
  const turn = interpolate(frame, [from + 4, lap], [0, 360], { ...clamp, easing: Easing.inOut(Easing.quad) })
  const angle = frame < lap ? turn : 360 + (frame - lap) * 2.4
  const arc = frame < lap ? turn / 360 : 1
  const pulse = interpolate(frame, [lap, lap + 12], [0, 1], easeOut)
  const hand = ((angle - 90) * Math.PI) / 180
  return (
    <svg width={size} height={size} viewBox="-300 -330 600 630" style={{ overflow: 'visible' }}>
      <rect x={-26} y={-296} width={52} height={50} rx={10} fill={PAPER.strong} opacity={ring} />
      <rect x={-64} y={-322} width={128} height={30} rx={15} fill={PAPER.strong} opacity={ring} />
      <circle r={236} fill="none" stroke={GHOST} strokeWidth={14} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - ring} transform="rotate(-90)" />
      <circle r={236} fill="none" stroke={PAPER.strong} strokeWidth={14} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - arc} transform="rotate(-90)" />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i * 30 * Math.PI) / 180
        const on = interpolate(frame, [from + 3 + i, from + 6 + i], [0, 1], easeOut)
        const r0 = i % 3 === 0 ? 176 : 190
        return <line key={i} x1={Math.sin(a) * r0} y1={-Math.cos(a) * r0} x2={Math.sin(a) * 208} y2={-Math.cos(a) * 208} stroke={PAPER.soft} strokeWidth={i % 3 === 0 ? 10 : 6} strokeLinecap="round" opacity={on} />
      })}
      <line x1={0} y1={0} x2={Math.cos(hand) * 168} y2={Math.sin(hand) * 168} stroke={PAPER.strong} strokeWidth={14} strokeLinecap="round" opacity={ring} />
      <circle r={22} fill={PAPER.strong} opacity={ring} />
      {pulse > 0 && pulse < 1 && <circle r={236 + pulse * 90} fill="none" stroke={PAPER.strong} strokeWidth={6} opacity={1 - pulse} />}
    </svg>
  )
}

/** Tarjeta blanca de una cifra. Cada una entra distinto: sube, golpea o llega desde la derecha. */
function StatCard({ x, from, kind, children }: { x: number; from: number; kind: 'up' | 'pop' | 'right'; children: ReactNode }) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  if (frame < from - 1) return null
  const s = spring({ frame: frame - from, fps, config: { damping: 12, mass: 0.7 } })
  const move = kind === 'up' ? `translateY(${(1 - s) * 300}px)` : kind === 'pop' ? `scale(${0.5 + s * 0.5})` : `translateX(${(1 - s) * 460}px) rotate(${(1 - s) * 5}deg)`
  return (
    <div style={{ position: 'absolute', left: x, top: 306, width: 533, height: 634, boxSizing: 'border-box', padding: '40px 44px 44px', borderRadius: 32, backgroundColor: '#fff', color: C.ink, boxShadow: CARD_SHADOW, display: 'flex', flexDirection: 'column', opacity: Math.min(1, s * 1.6), transform: move }}>
      {children}
    </div>
  )
}

/** Rótulo oscuro sobre una vista: etiqueta y dato. Entra desde donde diga `enter`. */
function Rotulo({ from, to, left, top, enter, light, children }: { from: number; to: number; left: number; top: number; enter: 'left' | 'up' | 'pop'; light?: boolean; children: ReactNode }) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  if (frame < from - 1 || frame > to + 7) return null
  const s = spring({ frame: frame - from, fps, config: { damping: 12, mass: 0.6 } })
  const out = interpolate(frame, [to, to + 6], [0, 1], easeIn)
  const move = enter === 'left' ? `translateX(${(1 - s) * -360}px)` : enter === 'up' ? `translateY(${(1 - s) * 220}px)` : `scale(${0.55 + s * 0.45})`
  return (
    <div style={{ position: 'absolute', left, top, backgroundColor: light ? '#fff' : C.ink, color: light ? C.ink : '#fff', borderRadius: 32, padding: '26px 44px 32px', boxShadow: '0 30px 70px rgba(0,0,0,0.35)', fontFamily: FONT, opacity: Math.min(1, s * 1.6) * (1 - out), transform: `${move} translateY(${out * 40}px)`, transformOrigin: 'left center' }}>
      {children}
    </div>
  )
}

const STAGES = ['Captación', 'Clase 1', 'Clase 2', 'Clase 3', 'Clase 4', 'Ventas']
const STAGE_X = [250, 540, 830, 1120, 1410, 1700]
const LINE_Y = 800
/** Dónde queda «aquí» en el titular: de ahí nace el iris. */
const HERE = { x: 585, y: 436 }

const PANEL = 760
/** Asistentes por clase (pestaña «Asistencia por clase») y vendido por día («Ventas por día»). */
const CLASSES = [388, 341, 297, 352]
const DAYS = [
  { day: 'vie 13 nov', sold: 18000 },
  { day: 'sáb 14 nov', sold: 15000 },
]

export function C5({ words, dur }: BlockProps) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const ix = (word: string, nth = 0) => indexOf(words, word, nth)
  const f = (i: number) => (i < 0 ? 0 : Math.round(words[i].start * fps))
  const fEnd = (i: number) => (i < 0 ? 0 : Math.round(words[i].end * fps))
  const at = (word: string, nth = 0) => f(ix(word, nth))
  const cut = (a: number, b: number): Word[] => (a < 0 || b < 0 ? [] : words.slice(a, b + 1))

  /* ── Tiempos, todos tomados de la voz ── */
  // 1 · El lanzamiento vive aquí
  const tAqui = at('aqui')
  const tIris = tAqui + 6
  // 2 · Las cuatro piezas
  const iForm = ix('formularios')
  const iPag = ix('paginas')
  const iAsis = ix('asistencia')
  const iLinks = ix('links')
  const iAgenda = ix('agenda')
  const tForm = f(iForm)
  const tPag = f(iPag)
  const tAsis = f(iAsis)
  const tLinks = f(iLinks)
  const tAtr = at('atribuidos')
  const tGrow = fEnd(ix('atribuidos')) - 3
  // 3 · Lo analizas en minutos
  const iLo = ix('lo')
  const tMin = at('minutos')
  const iInv = ix('lo', 1)
  const tPark = f(iInv) - 8
  // 4 · Las tres cifras
  const tInv = at('invertido')
  const tContra = at('contra')
  const tPlan = at('plan')
  const iLa = ix('la')
  const tCardB = f(iLa) - 2
  const iVend = ix('lo', 2)
  const tCardC = at('y', 2) - 2
  const tVend = at('vendido')
  const tCada = at('cada', 1)
  // 5 · Cada lead con su calificación, y el rescate
  const tRev = at('y', 3) + 1
  const tLead = at('lead')
  const tSu = at('su')
  const tCal = at('calificacion')
  const tResc = at('para')
  const tSet = at('setters')
  const tRes = at('rescaten')
  const tVentas = at('ventas')
  // La captura corre a 3,5× desde que se abre «Rescate» (6,0 s): el estado pasa a «Agendó» (11,1 s) en este cuadro.
  const tFlip = tResc + 5 + 44
  const iQue = ix('que', 1)
  const iCamino = ix('camino')
  // El tachón cae mientras se dice «camino», para que se vea tachado antes de que cierre el obturador.
  const tStrike = f(iCamino) + 3
  // 6 · De la A a la Z
  const iDe = ix('de', 3)
  // El obturador empieza a cerrarse cuando «camino» ya casi termina y queda cerrado justo cuando empieza «De».
  const tShut = f(iDe) - 6
  const tA = at('a', 2)
  const tZ = at('z')
  const tMed = at('medido')

  /* ── Escena 1 ── */
  const head = interpolate(frame, [2, 8, 25, 42, 59, 76, 93, 100], [GRID.marginX, ...STAGE_X, 1800], { ...clamp, easing: Easing.inOut(Easing.quad) })
  const suck = interpolate(frame, [tAqui - 2, tAqui + 7], [0, 1], easeIn)
  const iris = interpolate(frame, [tIris, tIris + 10], [0, 1], easeIn)

  /* ── Escena 2 ── */
  const panelIn = interpolate(frame, [tIris + 4, tIris + 12], [0, 1], easeOut)
  const grow = interpolate(frame, [tGrow, tGrow + 8], [0, 1], ease)
  const rowsOut = interpolate(frame, [tGrow - 3, tGrow + 3], [0, 1], easeIn)
  const slide3 = interpolate(frame, [tAsis - 2, tAsis + 8], [0, 1], { ...clamp, easing: Easing.out(Easing.exp) })
  const stamp = spring({ frame: frame - tAtr + 1, fps, config: { damping: 9, mass: 0.6 } })
  /** Centro de cámara para que el punto (fx, fy) de la ventana quede en medio de la zona libre, a la derecha de la lista. */
  const aim = (fAt: number, fx: number, fy: number, z: number) => ({ f: fAt, cx: fx - PANEL / 2 / (1680 * z), cy: fy, z })
  const rowAt = [fEnd(ix('captura')) - 5, fEnd(iPag) - 5, fEnd(ix('clase')) - 3, fEnd(iAgenda) - 2]

  /* ── Escenas 3 y 4 ── */
  const park = spring({ frame: frame - tPark, fps, config: { damping: 14, mass: 0.6 } })
  const parked = Math.min(1, Math.max(0, park))
  const fillPlan = interpolate(frame, [tContra, tContra + 18], [0, 0.83], easeOut)
  const planIn = spring({ frame: frame - tPlan, fps, config: { damping: 10, mass: 0.5 } })
  const invIn = spring({ frame: frame - tInv + 2, fps, config: { damping: 11, mass: 0.5 } })

  /* ── Escena 6 ── */
  const shut = interpolate(frame, [tShut, tShut + 7], [0, 1], ease)
  const rule = interpolate(frame, [tA + 3, tZ - 1], [0, 1], ease)
  const sweep = interpolate(frame, [tMed, tMed + 8], [0, 1], easeOut)
  const medP = spring({ frame: frame - tMed + 2, fps, config: { damping: 11, mass: 0.5 } })
  const big = (t: number): CSSProperties => {
    const p = spring({ frame: frame - t + 1, fps, config: { damping: 9, mass: 0.7 } })
    const lit = frame >= t - 1
    return { display: 'inline-block', ...bold(330, '-0.04em'), lineHeight: 1, opacity: lit ? Math.min(1, 0.16 + p * 1.6) : 0.16, transform: lit ? `scale(${1.75 - Math.min(1.08, p) * 0.75}) rotate(${(1 - Math.min(1, p)) * -7}deg)` : undefined }
  }
  const TICKS = 21

  return (
    <AbsoluteFill style={{ fontFamily: FONT, backgroundColor: C.black }}>
      {/* ── 1 · Todo el lanzamiento vive aquí ── */}
      <Scene from={-99} to={tIris + 12} cut>
        <Impact soft={[tAqui]}>
          <AbsoluteFill style={{ backgroundColor: C.black, color: '#fff' }}>
            <AbsoluteFill style={{ backgroundImage: DOTS_DARK, backgroundSize: '56px 56px', backgroundPosition: `${frame * 0.35}px ${frame * 0.22}px` }} />

            {/* El titular está entero desde el primer cuadro y se enciende con la voz */}
            <div style={{ position: 'absolute', left: GRID.marginX, top: GRID.marginY + 22 }}>
              {[cut(ix('si'), ix('webinars')), cut(ix('todo'), ix('lanzamiento')), cut(ix('vive'), ix('aqui'))].map((row, k) => (
                <Say key={k} words={row} ghost align="left" mark={['aqui']} style={{ ...bold(TYPE.headline), lineHeight: 1.1, flexWrap: 'nowrap' }} />
              ))}
            </div>

            {/* El lanzamiento, de punta a punta: una línea que se enciende y al final se recoge en «aquí» */}
            <div style={{ position: 'absolute', inset: 0, transformOrigin: `${HERE.x}px ${HERE.y}px`, transform: `scale(${1 - suck})`, opacity: 1 - suck * suck }}>
              <div style={{ position: 'absolute', left: GRID.marginX, top: LINE_Y - 5, width: 1680, height: 10, borderRadius: 5, backgroundColor: GHOST }} />
              <div style={{ position: 'absolute', left: GRID.marginX, top: LINE_Y - 5, width: Math.max(0, head - GRID.marginX), height: 10, borderRadius: 5, backgroundColor: PAPER.strong }} />
              <div style={{ position: 'absolute', left: head - 14, top: LINE_Y - 14, width: 28, height: 28, borderRadius: '50%', backgroundColor: PAPER.strong, boxShadow: '0 0 30px rgba(255,255,255,0.7)', opacity: frame >= 2 && head < 1799 ? 1 : 0 }} />
              {STAGES.map((s, i) => {
                const t0 = 8 + i * 17
                const p = spring({ frame: frame - t0, fps, config: { damping: 9, mass: 0.5 } })
                const lit = frame >= t0
                return (
                  <div key={s}>
                    <div style={{ position: 'absolute', left: STAGE_X[i] - 29, top: LINE_Y - 29, width: 58, height: 58, borderRadius: '50%', boxSizing: 'border-box', backgroundColor: lit ? PAPER.strong : C.black, border: `6px solid ${lit ? PAPER.strong : '#4A4E50'}`, transform: `scale(${lit ? 1.6 - Math.min(1.1, p) * 0.6 : 1})` }} />
                    <div style={{ position: 'absolute', left: STAGE_X[i] - 200, width: 400, top: LINE_Y + 50, textAlign: 'center', ...bold(TYPE.label), whiteSpace: 'nowrap', color: PAPER.strong, opacity: lit ? Math.min(1, 0.2 + p) : 0.2, transform: `translateY(${lit ? (1 - Math.min(1, p)) * 18 : 0}px)` }}>{s}</div>
                  </div>
                )
              })}
            </div>
          </AbsoluteFill>
        </Impact>
      </Scene>

      {/* ── 2 · Las cuatro piezas, cada una en su palabra ── */}
      {frame >= tIris && frame < tGrow + 8 && (
        <AbsoluteFill style={{ clipPath: iris < 1 ? `circle(${iris * 2300}px at ${HERE.x}px ${HERE.y}px)` : undefined }}>
          <Scene from={tIris} to={tGrow + 8} cut>
            <AppShot
              id="webinar-piezas"
              hd
              until={tGrow + 8}
              segs={[
                { from: tIris, start: 0.15 },
                { from: tPag + 2, start: 4.0 },
                { from: tAsis + 2, start: 7.25 },
                { from: tLinks + 2, start: 10.75 },
              ]}
              keys={[
                { f: tIris, cx: 0.5, cy: 0.5, z: 1.0 },
                aim(tForm + 2, 0.234, 0.43, 1.45),
                aim(tForm + 22, 0.245, 0.45, 1.56),
                aim(tPag, 0.778, 0.425, 1.6),
                aim(tAsis, 0.222, 0.4, 1.6),
                aim(tLinks, 0.769, 0.515, 1.55),
                aim(tAtr, 0.71, 0.585, 1.78),
              ]}
              marks={[
                { from: at('cada') + 2, to: tLinks - 6, x: 0.228, y: 0.372, w: 0.064, h: 0.256 },
                { from: tAtr, to: tGrow - 2, x: 0.552, y: 0.372, w: 0.13, h: 0.43 },
              ]}
              inside={
                <>
                  {/* Restos de la marca de ejemplo: se tapan con el color de su fondo */}
                  {frame < tPag + 2 && <div style={{ position: 'absolute', left: '4.7%', top: '23.0%', width: '6%', height: '1.9%', backgroundColor: '#fff' }} />}
                  {/* La ficha roja con sus siglas (64 px en 76, 422 de la captura de 3200 × 1800): en su sitio va una ficha neutra, 4 px más grande por lado para que no asome el filo rojo */}
                  {frame < tPag + 2 && (
                    <div style={{ position: 'absolute', left: '2.25%', top: '23.222%', width: '2.25%', height: '4%', borderRadius: '22%', backgroundColor: C.ivory, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <LineIcon name="webinar" size={22} />
                    </div>
                  )}
                  {frame >= tPag + 2 && frame < tAsis + 2 && (
                    <>
                      <div style={{ position: 'absolute', left: '71.6%', top: '22.0%', width: '14.6%', height: '2.1%', backgroundColor: 'rgb(246,246,246)' }} />
                      <div style={{ position: 'absolute', left: '57.6%', top: '27.0%', width: '16.4%', height: '2.1%', backgroundColor: 'rgb(17,18,21)' }} />
                    </>
                  )}
                </>
              }
            >
              {/* La lista: crece al final hasta volverse la escena siguiente */}
              <div style={{ position: 'absolute', left: -60, top: -60, bottom: -60, width: PANEL + 60 + grow * (1980 - PANEL), backgroundColor: C.black, boxShadow: '30px 0 80px rgba(0,0,0,0.28)', transform: `translateX(${(1 - panelIn) * -(PANEL + 80)}px)` }}>
                <div style={{ position: 'absolute', inset: 0, backgroundImage: DOTS_DARK, backgroundSize: '56px 56px' }} />
                <div style={{ position: 'absolute', left: 60 + GRID.marginX, top: 60, color: '#fff', opacity: 1 - rowsOut, transform: `translateX(${-rowsOut * 320}px)` }}>
                  {/* 01 · Formularios de captura: palabra con golpe */}
                  <div style={{ position: 'absolute', left: 0, top: 142, display: 'flex', gap: 26 }}>
                    <div style={{ marginTop: 8 }}><Ring on={rowAt[0]} /></div>
                    <div>
                      <Say words={cut(iForm, iForm)} cap align="left" style={{ ...bold(TYPE.body), lineHeight: 1.15 }} />
                      <Say words={cut(iForm + 1, iForm + 2)} clean align="left" style={{ ...bold(TYPE.body), lineHeight: 1.15, flexWrap: 'nowrap' }} />
                    </div>
                  </div>
                  {/* 02 · Páginas: sube por una ranura */}
                  <div style={{ position: 'absolute', left: 0, top: 334, display: 'flex', gap: 26 }}>
                    <div style={{ marginTop: 8 }}><Ring on={rowAt[1]} /></div>
                    <MaskUp from={tPag - 2} style={{ ...bold(TYPE.body), lineHeight: 1.15, whiteSpace: 'nowrap' }}>Páginas</MaskUp>
                  </div>
                  {/* 03 · Asistencia a cada clase: sale de lado por una ranura, desde su anillo */}
                  <div style={{ position: 'absolute', left: 0, top: 448, display: 'flex', gap: 26 }}>
                    <div style={{ marginTop: 8 }}><Ring on={rowAt[2]} /></div>
                    <div>
                      <div style={{ overflow: 'hidden' }}>
                        <div style={{ ...bold(TYPE.body), lineHeight: 1.15, whiteSpace: 'nowrap', transform: `translateX(${(1 - slide3) * -104}%)` }}>Asistencia</div>
                      </div>
                      <Rise words={cut(iAsis + 1, iAsis + 3)} style={{ ...bold(TYPE.body), lineHeight: 1.15 }} />
                    </div>
                  </div>
                  {/* 04 · Links de pago y de agenda, y el sello: atribuidos */}
                  <div style={{ position: 'absolute', left: 0, top: 640, display: 'flex', gap: 26 }}>
                    <div style={{ marginTop: 8 }}><Ring on={rowAt[3]} /></div>
                    <div>
                      <Say words={cut(iLinks, iLinks + 2)} cap align="left" style={{ ...bold(TYPE.body), lineHeight: 1.15, flexWrap: 'nowrap' }} />
                      <Say words={cut(iLinks + 3, iAgenda)} align="left" style={{ ...bold(TYPE.body), lineHeight: 1.15, flexWrap: 'nowrap' }} />
                    </div>
                  </div>
                  <div style={{ position: 'absolute', left: 88, top: 818, backgroundColor: C.sage, color: '#fff', borderRadius: 22, padding: '4px 34px 10px', ...bold(TYPE.body), whiteSpace: 'nowrap', transformOrigin: 'left center', opacity: Math.min(1, stamp * 1.6), transform: `rotate(-2.5deg) scale(${1.5 - Math.min(1.08, stamp) * 0.5})` }}>atribuidos</div>
                </div>
              </div>
            </AppShot>
          </Scene>
        </AbsoluteFill>
      )}

      {/* ── 3 y 4 · Lo analizas en minutos: tres cifras ── */}
      <Scene from={tGrow + 2} to={tRev + 7} cut>
        <Impact hits={[tMin]}>
          <AbsoluteFill style={{ backgroundColor: frame >= tGrow + 8 ? C.black : 'transparent', color: '#fff' }}>
            {frame >= tGrow + 8 && <AbsoluteFill style={{ backgroundImage: DOTS_DARK, backgroundSize: '56px 56px', backgroundPosition: `${frame * 0.35}px ${frame * 0.22}px` }} />}

            <div style={{ position: 'absolute', left: GRID.marginX, top: 330 + (GRID.marginY - 6 - 330) * parked, transformOrigin: 'top left', transform: `scale(${1 - park * 0.5})` }}>
              <Say words={cut(iLo, iLo + 1)} cap align="left" style={{ ...bold(TYPE.display, '-0.05em'), lineHeight: 1.1, flexWrap: 'nowrap' }} />
              <Say words={cut(iLo + 2, iLo + 3)} align="left" mark={['minutos']} style={{ ...bold(TYPE.display, '-0.05em'), lineHeight: 1.1, flexWrap: 'nowrap' }} />
            </div>

            {frame >= tGrow + 6 && (
              <div style={{ position: 'absolute', left: 1440 + 260 * parked, top: 560 - 388 * parked, width: 0, height: 0, transform: `scale(${1 - park * 0.66})` }}>
                <div style={{ position: 'absolute', left: -260, top: -273 }}>
                  <Stopwatch from={tGrow + 6} lap={tMin} size={520} />
                </div>
              </div>
            )}

            {/* Los tres huecos esperan a sus tarjetas: el cuadro está compuesto desde que el titular se aparca */}
            {[f(iInv) - 2, tCardB, tCardC].map((t, i) => {
              const p = interpolate(frame, [tPark + 6 + i * 3, tPark + 15 + i * 3], [0, 1], easeOut)
              const gone = interpolate(frame, [t + 4, t + 9], [0, 1], easeOut)
              if (p <= 0 || gone >= 1) return null
              return <div key={i} style={{ position: 'absolute', left: GRID.marginX + i * 573, top: 306, width: 533, height: 634, boxSizing: 'border-box', borderRadius: 32, border: `4px solid ${GHOST}`, backgroundColor: 'rgba(255,255,255,0.025)', opacity: p * (1 - gone), transform: `scale(${0.94 + p * 0.06})` }} />
            })}

            {/* Lo invertido contra el plan */}
            <StatCard x={GRID.marginX} from={f(iInv) - 2} kind="up">
              <Rise words={cut(iInv, iInv + 1)} labels={['Lo', 'invertido']} style={{ ...bold(TYPE.label), lineHeight: 1.14 }} />
              <Rise words={cut(iInv + 2, iInv + 4)} style={{ ...bold(TYPE.label), lineHeight: 1.14, color: INK.mid }} />
              <div style={{ marginTop: 'auto' }}>
                <div style={{ ...bold(120), lineHeight: 1.1, transformOrigin: 'left bottom', opacity: Math.min(1, invIn * 1.6), transform: `scale(${0.7 + invIn * 0.3})` }}>
                  <Count from={tInv} to={5000} prefix="$" frames={16} />
                </div>
                <div style={{ position: 'relative', height: 44, borderRadius: 22, backgroundColor: C.line, marginTop: 22 }}>
                  <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${fillPlan * 100}%`, borderRadius: 22, backgroundColor: C.ink }} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 14 }}>
                  <span style={{ ...bold(TYPE.body), opacity: frame >= tContra ? 1 : 0 }}><Count from={tContra} to={83} suffix=" %" frames={18} /></span>
                  <span style={{ ...bold(TYPE.micro), color: INK.mid, whiteSpace: 'nowrap', transformOrigin: 'right center', opacity: Math.min(1, planIn * 1.6), transform: `scale(${0.5 + planIn * 0.5})` }}>de $6,000</span>
                </div>
              </div>
            </StatCard>

            {/* La asistencia por clase */}
            <StatCard x={GRID.marginX + 573} from={tCardB} kind="pop">
              <Say words={cut(iLa, iLa + 1)} cap align="left" style={{ ...bold(TYPE.label), lineHeight: 1.14, flexWrap: 'nowrap' }} />
              <Say words={cut(iLa + 2, iLa + 3)} align="left" style={{ ...bold(TYPE.label), lineHeight: 1.14, flexWrap: 'nowrap', color: INK.mid }} />
              <div style={{ marginTop: 'auto', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
                {CLASSES.map((n, i) => {
                  const t0 = tCardB + 8 + i * 5
                  const g = interpolate(frame, [t0, t0 + 12], [0, 1], back)
                  return (
                    <div key={i} style={{ width: 88, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                      <div style={{ ...bold(TYPE.micro, '-0.04em'), fontVariantNumeric: 'tabular-nums', opacity: frame >= t0 ? 1 : 0 }}>{Math.round(n * Math.min(1, Math.max(0, g)))}</div>
                      <div style={{ width: 88, height: Math.max(0, (250 * n * g) / 388), borderRadius: 16, backgroundColor: C.ink, marginTop: 8 }} />
                      <div style={{ ...bold(TYPE.micro), color: INK.soft, marginTop: 8 }}>{i + 1}</div>
                    </div>
                  )
                })}
              </div>
            </StatCard>

            {/* Lo vendido cada día */}
            <StatCard x={GRID.marginX + 1146} from={tCardC} kind="right">
              <Glide words={cut(iVend, iVend + 1)} labels={['Lo', 'vendido']} style={{ ...bold(TYPE.label), lineHeight: 1.14 }} />
              <Glide words={cut(iVend + 2, iVend + 3)} style={{ ...bold(TYPE.label), lineHeight: 1.14, color: INK.mid }} />
              <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 26 }}>
                {DAYS.map((d, i) => {
                  const t0 = i === 0 ? tVend : tCada
                  const p = spring({ frame: frame - t0, fps, config: { damping: 12, mass: 0.5 } })
                  const g = interpolate(frame, [t0 + 2, t0 + 16], [0, 1], easeOut)
                  return (
                    <div key={d.day} style={{ opacity: Math.min(1, p * 1.6), transform: `translateX(${(1 - p) * 120}px)` }}>
                      <div style={{ ...bold(TYPE.micro), color: INK.mid, whiteSpace: 'nowrap' }}>{d.day}</div>
                      <div style={{ ...bold(88, '-0.045em'), lineHeight: 1.08 }}><Count from={t0} to={d.sold} prefix="$" frames={14} /></div>
                      <div style={{ height: 22, borderRadius: 11, backgroundColor: C.ink, marginTop: 8, width: `${(g * d.sold * 100) / 18000}%` }} />
                    </div>
                  )
                })}
              </div>
            </StatCard>
          </AbsoluteFill>
        </Impact>
      </Scene>

      {/* ── 5 · Cada lead con su calificación, y el rescate ── */}
      <Reveal at={tRev}>
        <Scene from={tRev - 6} to={tShut + 8} cut>
          <AppShot
            id="webinar-leads"
            hd
            until={tShut + 8}
            segs={[
              { from: tRev - 6, start: 0.1 },
              // El cuadro 180 de la captura (6,0 s) trae «Rescate» abierta con la tabla aún sin pintar: se entra en el 181.
              // Dos cuadros después se retoma la cuenta de antes (180 + 3,5 × 2 = 187), para que el estado siga cambiando en tFlip.
              { from: tResc + 5, start: 181 / fps, rate: 3.5 },
              { from: tResc + 7, start: 187 / fps, rate: 3.5 },
              { from: tFlip + 1, start: 11.15, rate: 0.25 },
            ]}
            keys={[
              { f: tRev - 6, cx: 0.5, cy: 0.5, z: 1.0 },
              { f: tLead - 4, cx: 0.37, cy: 0.62, z: 1.6 },
              { f: tResc + 10, cx: 0.58, cy: 0.62, z: 1.5 },
              { f: tRes - 4, cx: 0.715, cy: 0.7, z: 1.9 },
              { f: tVentas + 4, cx: 0.74, cy: 0.37, z: 2.1 },
            ]}
            marks={[
              { from: tSu - 1, to: tResc - 2, x: 0.288, y: 0.4, w: 0.078, h: 0.408 },
              { from: tSet + 2, to: tRes - 10, x: 0.645, y: 0.49, w: 0.052, h: 0.5 },
              { from: tRes - 2, to: tVentas - 4, x: 0.925, y: 0.756, w: 0.062, h: 0.046 },
              { from: tVentas + 6, to: tShut, x: 0.795, y: 0.19, w: 0.191, h: 0.106 },
            ]}
          >
            <Rotulo from={tCal - 2} to={tResc - 1} left={1080} top={620} enter="up">
              <div style={{ ...bold(TYPE.micro, '0.08em'), textTransform: 'uppercase', color: PAPER.soft }}>Calificados</div>
              <div style={{ ...bold(TYPE.title), lineHeight: 1.08, whiteSpace: 'nowrap' }}>316 <span style={{ ...bold(TYPE.body), color: PAPER.mid }}>de 1,042</span></div>
            </Rotulo>
            {/* Se queda mientras el estado cambia a «Agendó» y sale antes de que la cámara suba a las ventas */}
            <Rotulo from={tSet + 4} to={tVentas - 9} left={GRID.marginX} top={150} enter="left">
              <div style={{ ...bold(TYPE.micro, '0.08em'), textTransform: 'uppercase', color: PAPER.soft, whiteSpace: 'nowrap' }}>Asistieron y no compraron</div>
              <div style={{ ...bold(TYPE.title), lineHeight: 1.08, whiteSpace: 'nowrap' }}>64 <span style={{ ...bold(TYPE.body), color: PAPER.mid }}>en rescate</span></div>
            </Rotulo>
            <Rotulo from={tVentas + 6} to={tShut + 20} left={GRID.marginX} top={590} enter="pop" light>
              <div style={{ display: 'flex', alignItems: 'center', gap: 40 }}>
                <div style={{ ...bold(170, '-0.05em'), lineHeight: 1.05, color: C.sage }}><Count from={tVentas + 6} to={9000} prefix="$" frames={14} /></div>
                <div style={{ ...bold(TYPE.body), lineHeight: 1.1, whiteSpace: 'nowrap' }}>3 ventas<br />de rescate</div>
              </div>
              <div style={{ position: 'relative', width: 'fit-content', marginTop: 4 }}>
                <Say words={cut(iQue, iCamino)} clean align="left" style={{ ...bold(TYPE.label), color: INK.mid, flexWrap: 'nowrap' }} />
                <span style={{ position: 'absolute', left: -8, right: -8, top: '56%', height: 8, borderRadius: 4, backgroundColor: C.red, transformOrigin: 'left', transform: `scaleX(${interpolate(frame, [tStrike, tStrike + 8], [0, 1], { ...clamp, easing: Easing.out(Easing.exp) })})` }} />
              </div>
            </Rotulo>
          </AppShot>
        </Scene>
      </Reveal>

      {/* ── 6 · De la A a la Z, todo tu webinar medido ── */}
      <Scene from={tShut + 6} to={dur + 60} cut>
        <Impact hits={[tZ]} strong={[tMed]}>
          <AbsoluteFill style={{ backgroundColor: C.black, color: '#fff' }}>
            <AbsoluteFill style={{ backgroundImage: DOTS_DARK, backgroundSize: '56px 56px', backgroundPosition: `${frame * 0.35}px ${frame * 0.22}px` }} />

            <div style={{ position: 'absolute', left: GRID.marginX, top: 240, width: 1680, display: 'flex', alignItems: 'baseline', gap: 36 }}>
              <Say words={cut(iDe, iDe + 1)} cap align="left" style={{ ...bold(TYPE.title), flexWrap: 'nowrap' }} />
              <span style={{ ...big(tA), transformOrigin: 'left 70%' }}>A</span>
              <div style={{ flex: 1, alignSelf: 'stretch', position: 'relative' }}>
                <div style={{ position: 'absolute', left: 0, right: 0, top: 36 }}>
                  <Say words={cut(iDe + 3, iDe + 4)} style={{ ...bold(TYPE.title), flexWrap: 'nowrap' }} />
                </div>
                {/* La regla: la misma línea del principio, ahora con medidas */}
                <div style={{ position: 'absolute', left: 0, right: 0, top: 226, height: 10, borderRadius: 5, backgroundColor: GHOST }} />
                <div style={{ position: 'absolute', left: 0, top: 226, height: 10, borderRadius: 5, backgroundColor: PAPER.strong, width: `${rule * 100}%` }} />
                {Array.from({ length: TICKS }, (_, i) => {
                  const x = i / (TICKS - 1)
                  const on = rule > 0 && rule >= x - 0.001
                  const major = i % 5 === 0
                  const wave = Math.max(0, 1 - Math.abs(frame - (tMed + 3 + i)) / 4)
                  return <div key={i} style={{ position: 'absolute', left: `${x * 100}%`, top: 232, width: 10, marginLeft: -5, height: (major ? 70 : 38) * (1 + wave * 0.45), borderRadius: 5, backgroundColor: on ? PAPER.strong : GHOST }} />
                })}
                {/* Medido: cada tramo de la regla queda marcado en verde */}
                {[0, 1, 2, 3, 4].map(k => (
                  <div key={k} style={{ position: 'absolute', left: `${k * 25}%`, top: 322, marginLeft: -30 }}>
                    <Ring on={tMed + 4 + k * 5} size={60} pop />
                  </div>
                ))}
              </div>
              <span style={{ ...big(tZ), transformOrigin: 'right 70%' }}>Z</span>
            </div>

            <div style={{ position: 'absolute', left: GRID.marginX, top: 764, display: 'flex', alignItems: 'baseline', gap: '0 0.26em', ...bold(114), lineHeight: 1.2 }}>
              <Say words={cut(ix('todo', 1), ix('webinar'))} cap align="left" style={{ flexWrap: 'nowrap' }} />
              <span style={{ position: 'relative', display: 'inline-block', padding: '0 0.16em' }}>
                <span style={{ position: 'absolute', inset: '0.06em 0 0.02em', backgroundColor: C.sage, borderRadius: '0.14em', transformOrigin: 'left', transform: `scaleX(${sweep}) rotate(-1.2deg)` }} />
                <span style={{ position: 'relative', display: 'inline-block', opacity: Math.min(1, medP * 1.6), transform: `translateY(${(1 - medP) * 0.4}em) scale(${1.32 - medP * 0.32})` }}>medido.</span>
              </span>
            </div>
          </AbsoluteFill>
        </Impact>
      </Scene>

      {/* El obturador: dos hojas negras que se cierran sobre la vista */}
      {shut > 0 && frame < tShut + 7 && (
        <>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 541 * shut, backgroundColor: C.black }} />
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 541 * shut, backgroundColor: C.black }} />
        </>
      )}

      {/* ── Sonido ── */}
      {STAGES.map((s, i) => <Sfx key={s} at={8 + i * 17} name="pop" volume={0.2} pitch={1 + i * 0.05} />)}
      <Sfx at={tIris - 2} name="whoosh" volume={0.14} />
      {rowAt.map((t, i) => <Sfx key={`r${i}`} at={t} name="click" volume={0.24} pitch={1 + i * 0.06} />)}
      {[tPag, tAsis, tLinks].map(t => <Sfx key={`p${t}`} at={t - 5} name="whoosh" volume={0.1} />)}
      <Sfx at={tAtr} name="pop" volume={0.25} />
      <Sfx at={tGrow - 2} name="whoosh" volume={0.12} />
      <Sfx at={tMin - 12} name="riser" volume={0.16} />
      {[f(iInv) - 1, tCardB + 1, tCardC + 1].map((t, i) => <Sfx key={`c${i}`} at={t} name="pop" volume={0.22} pitch={1 + i * 0.06} />)}
      <Sfx at={tSu - 1} name="click" volume={0.24} />
      <Sfx at={tSet + 2} name="click" volume={0.24} pitch={1.06} />
      <Sfx at={tFlip} name="click" volume={0.3} pitch={1.12} />
      <Sfx at={tVentas + 7} name="ding" volume={0.22} />
      <Sfx at={tStrike} name="click" volume={0.3} />
      <Sfx at={tShut - 2} name="whoosh" volume={0.14} />
      <Sfx at={tA} name="pop" volume={0.24} />
      <Sfx at={tMed - 12} name="riser" volume={0.16} />
      {[0, 1, 2, 3, 4].map(k => <Sfx key={`t${k}`} at={tMed + 4 + k * 5} name="click" volume={0.14} pitch={1 + k * 0.06} />)}
    </AbsoluteFill>
  )
}
