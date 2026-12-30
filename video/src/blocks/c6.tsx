import type { CSSProperties, ReactNode } from 'react'
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion'

import { AdArt } from '../adart'
import { AppShot, Impact, MaskUp, Reveal, Say, Scene, Sfx, clamp, indexOf, type BlockProps, type Mark, type Word } from '../kit'
import { GoogleMeetLogo, LineIcon, LogoTile, MetaLogo, SomeoneLogo, WhatsAppLogo } from '../logos'
import { C, FONT, GRID, INK, PAPER, TYPE } from '../theme'

/**
 * C6 · Calend-Fy. Cinco escenas y cuatro cortes, cada uno nacido de lo que hay
 * en pantalla:
 *  1. Sobre negro, un calendario dibujado que se va llenando de leads: «Cada
 *     lead agenda por Calend-Fy». La tarjeta del calendario crece hasta volverse…
 *  2. …el calendario de verdad: la app, con la cámara en el horario que toma
 *     Carla P. y en el closer que la atiende. Del visto de «Agendada» sale un iris.
 *  3. Su trabajo, en una línea: de la agenda a la llamada llega más gente, y
 *     llega calificada (verde: resuelto).
 *  4. Se destapa la app otra vez: reparte, pide el formulario, recuerda por
 *     WhatsApp y crea el Google Meet, cada cosa con su rótulo cuando se nombra.
 *     La vista se cierra hasta quedar del tamaño de una ficha…
 *  5. …la agenda de Carla P., que recorre Agenda, Llamada y Venta con la
 *     etiqueta de su anuncio puesta. Un hilo la devuelve a su origen.
 * Los datos son los de la vista de Calend-Fy (content/modulePanels.ts): Carla P.,
 * viernes 18 a las 10:15, la atiende Laura M., llegó del anuncio «Escalar sin caos».
 */

const ease = { ...clamp, easing: Easing.inOut(Easing.cubic) }
const easeOut = { ...clamp, easing: Easing.out(Easing.cubic) }
const easeIn = { ...clamp, easing: Easing.in(Easing.cubic) }
const back = { ...clamp, easing: Easing.out(Easing.back(1.5)) }
const bold = (size: number, tracking = size >= 104 ? '-0.045em' : '-0.03em'): CSSProperties => ({ fontSize: size, fontWeight: 700, letterSpacing: tracking })
const DOTS_DARK = 'radial-gradient(rgba(255,255,255,0.07) 2px, transparent 2.5px)'
const DOTS_LIGHT = 'radial-gradient(rgba(21,23,24,0.07) 2px, transparent 2.5px)'
const CARD_SHADOW = '0 2px 6px rgba(21,23,24,0.06), 0 36px 80px rgba(21,23,24,0.14)'
const GHOST = '#2E3133'

/* ─────────────── Piezas ─────────────── */

/** Círculo que se llena y dibuja su marca. */
function Tick({ from, size = 64, color = C.sage }: { from: number; size?: number; color?: string }) {
  const frame = useCurrentFrame()
  const fill = interpolate(frame, [from, from + 4], [0, 1], easeOut)
  const draw = interpolate(frame, [from + 1, from + 8], [0, 1], easeOut)
  const pulse = Math.max(0, 1 - Math.abs(frame - from - 3) / 4) * 0.22
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" style={{ flex: 'none', transform: `scale(${1 + pulse})`, opacity: frame >= from - 1 ? 1 : 0 }}>
      <circle cx="20" cy="20" r="18" fill={color} fillOpacity={fill} stroke={color} strokeWidth="2" />
      <path d="M11.5 20.5 L17.5 26.5 L29 14.5" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - draw} />
    </svg>
  )
}

/** Una persona: al calificar (`done` de 0 a 1) pasa de tinta a verde y la figura se vuelve una marca. */
function Token({ size, done = 0 }: { size: number; done?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" style={{ display: 'block' }}>
      <circle cx="12" cy="12" r="12" fill={done > 0.5 ? C.sage : C.ink} />
      <g opacity={1 - done}>
        <circle cx="12" cy="9.2" r="3.9" fill="#fff" />
        <path d="M4.6 19.6c1.3-3.3 4.1-5 7.4-5s6.1 1.7 7.4 5a11.9 11.9 0 0 1-14.8 0z" fill="#fff" />
      </g>
      <path d="M6.6 12.4 L10.4 16.2 L17.6 8.6" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - done} opacity={done > 0 ? 1 : 0} />
    </svg>
  )
}

/** Palabra con marcador del color que se pida (el de `Say` solo es rojo): entra con golpe y el marcador la barre. */
function Marked({ w, color }: { w: Word; color: string }) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const t0 = Math.round(w.start * fps) - 2
  const p = spring({ frame: frame - t0, fps, config: { damping: 13, mass: 0.45 } })
  const sweep = interpolate(frame, [t0 + 2, t0 + 9], [0, 1], easeOut)
  const lit = Math.min(1, p * 1.6)
  return (
    <span style={{ position: 'relative', display: 'inline-block', padding: '0 0.16em' }}>
      <span style={{ position: 'absolute', inset: '0.06em 0 0.02em', backgroundColor: color, borderRadius: '0.14em', transformOrigin: 'left', transform: `scaleX(${sweep}) rotate(-1.2deg)` }} />
      <span style={{ position: 'relative', display: 'inline-block', transformOrigin: 'left center', color: sweep > 0.4 ? '#fff' : undefined, opacity: lit, transform: `translateY(${(1 - p) * 0.4}em) scale(${1.32 - p * 0.32})` }}>{w.text}</span>
    </span>
  )
}

/**
 * Palabra fantasma suelta: como las de `Say` con `ghost`, pero crece desde la
 * izquierda, para que una palabra grande no se monte sobre la que tiene antes.
 */
function GhostWord({ w, text }: { w: Word; text: string }) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const t0 = Math.round(w.start * fps) - 2
  const p = spring({ frame: frame - t0, fps, config: { damping: 13, mass: 0.45 } })
  const lit = Math.min(1, p * 1.6)
  return <span style={{ display: 'inline-block', transformOrigin: 'left center', opacity: 0.16 + 0.84 * lit, transform: `scale(${frame < t0 ? 1 : 1.12 - Math.min(1, p) * 0.12})` }}>{text}</span>
}

/** Palabras que suben por una ranura, cada una cuando la voz la dice. */
function Rise({ words, cap }: { words: Word[]; cap?: boolean }) {
  const { fps } = useVideoConfig()
  return (
    <div style={{ display: 'flex', gap: '0 0.26em', whiteSpace: 'nowrap' }}>
      {words.map((w, i) => (
        <MaskUp key={i} from={Math.round(w.start * fps) - 2} style={{ paddingBottom: '0.06em' }}>{cap && i === 0 ? w.text.charAt(0).toUpperCase() + w.text.slice(1) : w.text}</MaskUp>
      ))}
    </div>
  )
}

/** Palabras que entran con golpe y van ensanchando su renglón: el rótulo crece con la frase. */
function Grow({ words, cap, clean, style }: { words: Word[]; cap?: boolean; clean?: boolean; style?: CSSProperties }) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  return (
    <div style={{ display: 'flex', whiteSpace: 'nowrap', ...style }}>
      {words.map((w, i) => {
        const t0 = Math.round(w.start * fps) - 2
        const p = spring({ frame: frame - t0, fps, config: { damping: 13, mass: 0.45 } })
        const g = interpolate(frame, [t0 - 2, t0 + 2], [0, 1], easeOut) // el renglón se abre antes de que entre la palabra: nunca se sale del rótulo
        const raw = clean && i === words.length - 1 ? w.text.replace(/[,:.]+$/, '') : w.text
        const text = cap && i === 0 ? raw.charAt(0).toUpperCase() + raw.slice(1) : raw
        return (
          <span key={i} style={{ display: 'inline-block', maxWidth: `${g * (text.length * 0.75 + 0.5)}em`, marginLeft: i === 0 ? 0 : `${g * 0.26}em` }}>
            <span style={{ display: 'inline-block', transformOrigin: 'left center', opacity: Math.min(1, p * 1.6), transform: `translateY(${(1 - p) * 0.4}em) scale(${1.12 - p * 0.12})` }}>{text}</span>
          </span>
        )
      })}
    </div>
  )
}

/** Rótulo oscuro sobre una vista: logo o glifo, etiqueta con el dato de la vista y lo que dice la voz. Cada uno entra distinto. */
function Rotulo({ from, to, enter, tile, label, children }: { from: number; to: number; enter: 'left' | 'up' | 'pop' | 'flip'; tile?: ReactNode; label?: string; children: ReactNode }) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  if (frame < from - 1 || frame > to + 7) return null
  const s = spring({ frame: frame - from, fps, config: { damping: 12, mass: 0.6 } })
  const out = interpolate(frame, [to, to + 6], [0, 1], easeIn)
  const move = enter === 'left' ? `translateX(${(1 - s) * -460}px)` : enter === 'up' ? `translateY(${(1 - s) * 280}px)` : enter === 'pop' ? `scale(${0.5 + s * 0.5})` : `perspective(1400px) rotateX(${(1 - Math.min(1, s)) * -85}deg)`
  return (
    <div style={{ position: 'absolute', left: 90, bottom: 64, display: 'flex', alignItems: 'center', gap: 32, backgroundColor: C.ink, color: '#fff', borderRadius: 32, padding: tile ? '26px 46px 30px 30px' : '24px 46px 32px 44px', boxShadow: '0 30px 70px rgba(0,0,0,0.35)', fontFamily: FONT, opacity: Math.min(1, s * 1.6) * (1 - out), transform: `${move} translateY(${out * 40}px)`, transformOrigin: 'left bottom' }}>
      {tile}
      <div>
        {label && <div style={{ ...bold(TYPE.micro, '0.08em'), textTransform: 'uppercase', color: PAPER.soft, whiteSpace: 'nowrap' }}>{label}</div>}
        {children}
      </div>
    </div>
  )
}

/**
 * Tapa un resto de la cuenta de prueba dentro de la vista, con el color del
 * fondo. Se oscurece igual que el resto cuando un recuadro resalta otra zona.
 */
function Tapa({ marks, color, style, children }: { marks: Mark[]; color: string; style: CSSProperties; children?: ReactNode }) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  let clear = 1
  for (const m of marks) {
    if (frame < m.from - 2 || frame > m.to + 6) continue
    const p = spring({ frame: frame - m.from, fps, config: { damping: 16, mass: 0.5 } })
    const out = interpolate(frame, [m.to, m.to + 6], [1, 0], clamp) // lineal, igual que el recuadro del kit
    clear *= 1 - 0.34 * Math.min(1, p) * out * Math.min(1, p * 1.5) * out
  }
  return (
    <div style={{ position: 'absolute', backgroundColor: color, ...style }}>
      {children}
      <div style={{ position: 'absolute', inset: 0, backgroundColor: `rgba(21,23,24,${1 - clear})` }} />
    </div>
  )
}
const LINK = { left: '10.5%', top: '9.6%', width: '26%', height: '2.7%' }
const ORG = { left: '85.2%', top: '25.9%', width: '6.6%', height: '2%' }
/**
 * La ficha roja con las siglas de la cuenta de prueba, en el celular (60 px en
 * 2662, 474 de la captura de 3200 × 1800): en su sitio va una ficha neutra,
 * 4 px más grande por lado para que no asome el filo rojo.
 */
const SIGLAS: CSSProperties = { left: '83.0625%', top: '26.111%', width: '2.125%', height: '3.778%', borderRadius: '22%', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }

/** Glifos dibujados para lo que no es una marca: el reparto y el formulario. */
function SplitGlyph({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      {[5, 12, 19].map(y => <path key={y} d={`M5 12 C11 12 11 ${y} 17 ${y}`} fill="none" stroke={C.ink} strokeWidth={1.7} strokeLinecap="round" />)}
      <circle cx="4.6" cy="12" r="2.6" fill={C.ink} />
      {[5, 12, 19].map(y => <circle key={y} cx="19" cy={y} r="2.4" fill={y === 5 ? C.ink : '#fff'} stroke={C.ink} strokeWidth={1.5} />)}
    </svg>
  )
}
function FormGlyph({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <rect x="4.5" y="3.5" width="15" height="17.5" rx="2.6" fill="none" stroke={C.ink} strokeWidth={1.7} />
      <rect x="8.6" y="1.8" width="6.8" height="3.6" rx="1.4" fill={C.ink} />
      {[9.6, 13.2, 16.8].map(y => <path key={y} d={`M8 ${y} H16`} stroke={C.ink} strokeWidth={1.7} strokeLinecap="round" />)}
    </svg>
  )
}

/* ── El calendario dibujado de la escena 1 ── */
const CAL = { x: 120, y: 470, w: 1680, h: 530 }
const COLS = ['vie 18', 'lun 21', 'mar 22', 'mié 23']
const TIMES = ['8:45', '9:30', '10:15']
const COL_W = 377
const PILL_H = 108
const pillX = (c: number) => 44 + c * (COL_W + 28)
const pillY = (r: number) => 126 + r * (PILL_H + 18)

/* ── La línea de la escena 3: de la agenda a la llamada ── */
const TRACK_Y = 820
const QUEUE = 9
const queueX = (k: number) => 1500 - k * 112

/* ── El recorrido de la escena 5 ── */
const STOPS = ['Anuncio', 'Agenda', 'Llamada', 'Venta']
const STOP_X = [270, 700, 1130, 1540]
const LINE_Y = 905
const FICHA = { w: 520, h: 300, y: 500 }
const AD = { x: 120, y: 470, w: 300, h: 330 }
/** El hilo de vuelta: de la venta al anuncio. */
const THREAD = [[1280, 650], [1010, 730], [690, 730], [420, 640]]
const bezier = (t: number) => [0, 1].map(k => (1 - t) ** 3 * THREAD[0][k] + 3 * (1 - t) ** 2 * t * THREAD[1][k] + 3 * (1 - t) * t ** 2 * THREAD[2][k] + t ** 3 * THREAD[3][k])

export function C6({ words, dur }: BlockProps) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const ix = (word: string, nth = 0) => Math.max(0, indexOf(words, word, nth))
  const at = (word: string, nth = 0) => Math.round((words[ix(word, nth)]?.start ?? 0) * fps)
  const cut = (a: number, b: number): Word[] => words.slice(a, b + 1)

  /* ── Tiempos, todos tomados de la voz ── */
  const tCada = at('cada')
  const tAgenda = at('agenda')
  const tName = at('calendfy')
  const tSwap = tName + 20
  const tNuestro = at('nuestro')
  const tCalendario = at('calendario')
  const tEquipos = at('equipos')
  const tClosers = at('closers')
  const tSu = at('su')
  const tQue = at('que')
  const tLlamada = at('llamada')
  const tCal = at('calificada')
  const tRep = at('reparte')
  const tPide = at('pide')
  const tPrevio = at('previo')
  const tRec = at('recuerda')
  const tWa = at('whatsapp')
  const tCrea = at('crea')
  const tMeet = at('meet')
  const tY = at('y', 3)
  const tAnuncio = at('anuncio')
  const tVino = at('vino')
  const tPara = at('para', 1)
  const tVenta = at('venta')
  const tPierda = at('pierda')
  const tOrigen = at('origen')

  /* ── 1 · El calendario dibujado ── */
  // Cada reserva: columna, fila y el cuadro en que el lead cae en su horario.
  const BOOK = [
    { c: 2, r: 0, land: -6 },
    { c: 1, r: 1, land: 7 },
    { c: 3, r: 2, land: 17 },
    { c: 0, r: 2, land: tAgenda + 2, hero: true },
    { c: 3, r: 0, land: tName + 1 },
    { c: 1, r: 0, land: tName + 5 },
    { c: 2, r: 2, land: tName + 9 },
    { c: 0, r: 0, land: tName + 13 },
  ]
  const under = interpolate(frame, [tName + 1, tName + 11], [0, 1], { ...clamp, easing: Easing.out(Easing.exp) })
  const grow = interpolate(frame, [tSwap, tSwap + 10], [0, 1], ease)
  const drawnOut = interpolate(frame, [tSwap - 2, tSwap + 5], [0, 1], easeIn)
  const gridOut = interpolate(frame, [tSwap + 3, tSwap + 10], [0, 1], easeIn)
  const coverOut = interpolate(frame, [tSwap + 9, tSwap + 16], [0, 1], easeOut)
  const heroIn = spring({ frame: frame - tCada + 8, fps, config: { damping: 11, mass: 0.6 } })

  /* ── 2 · La app: el calendario de verdad ── */
  const s2From = tSwap + 8
  const bookAt = tEquipos + 6 // la captura muestra la reserva en su segundo 2,32
  const IRIS = { x: 1418, y: 438 } // el visto de «Agendada» con la cámara en el celular
  const iris = interpolate(frame, [tSu - 5, tSu + 8], [0, 1], ease)

  /* ── 3 · Su trabajo ── */
  const suUp = interpolate(frame, [tQue - 11, tQue - 2], [0, 1], ease)
  const depart = (k: number) => tQue - 2 + k * 5
  const qualify = (k: number) => tCal - 1 + (QUEUE - 1 - k) * 2

  /* ── 4 · La app: las cuatro cosas que hace ── */
  const s4From = tRep - 7
  const formIn = interpolate(frame, [tPide - 3, tPide + 9], [0, 1], back)
  const formOut = interpolate(frame, [tRec - 7, tRec - 1], [0, 1], easeIn)
  const stamp = spring({ frame: frame - tPrevio - 7, fps, config: { damping: 9, mass: 0.5 } })
  const shrink = interpolate(frame, [tY - 6, tY + 5], [0, 1], ease)
  const whiten = interpolate(frame, [tY - 4, tY + 4], [0, 1], easeOut) * (1 - interpolate(frame, [tY + 5, tY + 10], [0, 1], easeOut))

  /* ── 5 · El recorrido con su origen ── */
  const lineP = interpolate(frame, [tAnuncio, tVino + 1], [0, 1], ease) + interpolate(frame, [tPara - 2, tPara + 10], [0, 1], ease) + interpolate(frame, [tPara + 11, tVenta + 3], [0, 1], ease)
  const fichaX = STOP_X[1] + (STOP_X[3] - STOP_X[1]) * (Math.max(0, lineP - 1) / 2)
  const tSold = tVenta + 3
  const sold = spring({ frame: frame - tSold, fps, config: { damping: 9, mass: 0.6 } })
  const step = Math.min(1, spring({ frame: frame - tPara - 8, fps, config: { damping: 14, mass: 0.5 } })) + Math.min(1, sold)
  const tagFly = interpolate(frame, [tAnuncio, tVino + 1], [0, 1], ease)
  const tagLand = Math.max(0, 1 - Math.abs(frame - tVino - 3) / 4)
  const thread = interpolate(frame, [tPierda - 2, tOrigen + 2], [0, 1], ease)
  const home = interpolate(frame, [tOrigen + 2, tOrigen + 16], [0, 1], easeOut)
  const adIn = spring({ frame: frame - tY + 3, fps, config: { damping: 12, mass: 0.6 } })
  const slot = interpolate(frame, [tY + 2, tY + 10], [0, 1], easeOut) * (1 - interpolate(frame, [tVenta - 5, tVenta + 2], [0, 1], easeIn))

  const FICHA_X0 = STOP_X[1] - FICHA.w / 2
  const marks2: Mark[] = [
    { from: bookAt + 2, to: tClosers - 4, x: 0.016, y: 0.468, w: 0.162, h: 0.038 },
    { from: tClosers + 6, to: tSu - 4, x: 0.842, y: 0.5445, w: 0.124, h: 0.032 },
  ]
  const marks4: Mark[] = [
    { from: tRep + 8, to: tPide - 4, x: 0.0125, y: 0.397, w: 0.5375, h: 0.04 },
    { from: tRec + 6, to: tCrea - 4, x: 0.016, y: 0.336, w: 0.476, h: 0.052 },
    { from: tCrea + 5, to: tY - 8, x: 0.016, y: 0.396, w: 0.476, h: 0.052 },
  ]

  return (
    <AbsoluteFill style={{ fontFamily: FONT, backgroundColor: C.black }}>
      {/* ── 2 · La app: nuestro calendario, hecho para equipos ── */}
      <Scene from={s2From} to={tSu + 10} cut>
        <AppShot
          id="agendas"
          hd
          until={tSu + 12}
          segs={[{ from: s2From, start: Math.max(0, 2.32 - (bookAt - s2From) / fps) }]}
          keys={[
            { f: s2From, cx: 0.5, cy: 0.42, z: 1.1 },
            { f: tCalendario + 3, cx: 0.395, cy: 0.46, z: 1.42 },
            { f: tEquipos + 2, cx: 0.27, cy: 0.5, z: 1.9 },
            { f: tClosers + 1, cx: 0.78, cy: 0.5, z: 2.2 },
          ]}
          marks={marks2}
          inside={
            <>
              <Tapa marks={marks2} color="#F6F5EE" style={LINK} />
              <Tapa marks={marks2} color="#fff" style={ORG} />
              <Tapa marks={marks2} color={C.ivory} style={SIGLAS}><LineIcon name="call" size={21} /></Tapa>
            </>
          }
        >
          <Rotulo from={tNuestro - 1} to={tSu - 5} enter="left">
            <Say words={cut(ix('nuestro'), ix('calendario'))} cap ghost align="left" style={{ ...bold(TYPE.label), color: PAPER.mid, lineHeight: 1.2, flexWrap: 'nowrap' }} />
            <Say words={cut(ix('hecho'), ix('equipos'))} ghost align="left" style={{ ...bold(84), lineHeight: 1.12, flexWrap: 'nowrap' }} />
            <Say words={cut(ix('de'), ix('closers'))} clean ghost align="left" style={{ ...bold(84), lineHeight: 1.12, flexWrap: 'nowrap' }} />
          </Rotulo>
        </AppShot>
      </Scene>

      {/* ── 1 · Cada lead agenda por Calend-Fy ── */}
      <Scene from={-99} to={tSwap + 16} cut>
        <AbsoluteFill style={{ opacity: 1 - coverOut }}>
          <Impact punches={[tAgenda + 2]} soft={[tName + 1]} sound={false}>
            <AbsoluteFill style={{ backgroundColor: C.black, color: '#fff' }}>
              <AbsoluteFill style={{ backgroundImage: DOTS_DARK, backgroundSize: '56px 56px', backgroundPosition: `${frame * 0.35}px ${frame * 0.22}px` }} />

              {/* El titular: entero desde el primer cuadro, se enciende con la voz */}
              <div style={{ position: 'absolute', left: GRID.marginX, top: GRID.marginY, opacity: 1 - drawnOut, transform: `translateY(${-drawnOut * 120}px)` }}>
                <Say words={cut(ix('cada'), ix('agenda'))} ghost align="left" style={{ ...bold(TYPE.headline), lineHeight: 1.08, flexWrap: 'nowrap' }} />
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 40, marginTop: -8 }}>
                  <Say words={cut(ix('por'), ix('por'))} ghost align="left" style={{ ...bold(TYPE.headline), color: PAPER.mid }} />
                  <span style={{ position: 'relative', display: 'inline-block' }}>
                    <span style={{ display: 'block', ...bold(190, '-0.05em'), lineHeight: 1.12, whiteSpace: 'nowrap' }}><GhostWord w={words[ix('calendfy')]} text="Calend-Fy" /></span>
                    <span style={{ position: 'absolute', left: 4, right: 0, bottom: 6, height: 14, borderRadius: 7, backgroundColor: C.sage, transformOrigin: 'left', transform: `scaleX(${under})` }} />
                  </span>
                </div>
              </div>

              {/* El calendario: al final crece hasta tapar todo y se vuelve la app */}
              <div style={{ position: 'absolute', left: CAL.x - grow * 160, top: CAL.y - grow * 510, width: CAL.w + grow * 320, height: CAL.h + grow * 630, borderRadius: 32, backgroundColor: '#fff', color: C.ink }}>
                <div style={{ position: 'absolute', left: grow * 160, top: grow * 510, width: CAL.w, height: CAL.h, opacity: 1 - gridOut, transform: `scale(${1 + grow * 0.55})` }}>
                  {COLS.map((d, c) => (
                    <div key={d} style={{ position: 'absolute', left: pillX(c), top: 44, width: COL_W, textAlign: 'center', ...bold(TYPE.micro), color: INK.mid, whiteSpace: 'nowrap' }}>
                      {d.split(' ')[0]} <span style={{ color: C.ink }}>{d.split(' ')[1]}</span>
                    </div>
                  ))}
                  {COLS.map((_, c) =>
                    TIMES.map((time, r) => {
                      const b = BOOK.find(k => k.c === c && k.r === r)
                      const on = b ? spring({ frame: frame - b.land, fps, config: { damping: 9, mass: 0.5 } }) : 0
                      const booked = !!b && frame >= b.land
                      return (
                        <div key={`${c}-${r}`} style={{ position: 'absolute', left: pillX(c), top: pillY(r), width: COL_W, height: PILL_H, borderRadius: 24, boxSizing: 'border-box', backgroundColor: booked ? C.ink : C.ivory, color: booked ? '#fff' : INK.soft, display: 'flex', alignItems: 'center', justifyContent: booked ? 'flex-start' : 'center', gap: 16, padding: '0 22px', ...bold(48), fontVariantNumeric: 'tabular-nums', transform: `scale(${booked ? 1.12 - Math.min(1.06, on) * 0.12 : 1})` }}>
                          {booked ? (
                            <>
                              <SomeoneLogo size={56} />
                              {b?.hero ? <span style={{ whiteSpace: 'nowrap' }}>Carla P.</span> : <span style={{ width: 150, height: 18, borderRadius: 9, backgroundColor: INK.mid }} />}
                              <span style={{ marginLeft: 'auto', display: 'inline-flex' }}><Tick from={(b?.land ?? 0) + 2} size={50} /></span>
                            </>
                          ) : time}
                        </div>
                      )
                    }),
                  )}
                </div>
              </div>

              {/* Los leads que llegan a su horario */}
              {BOOK.map((b, k) => {
                const tx = CAL.x + pillX(b.c) + 50
                const ty = CAL.y + pillY(b.r) + PILL_H / 2
                const sx = b.hero ? 1540 : 1990
                const sy = b.hero ? 270 : 340 + ((k * 83) % 100)
                const p = interpolate(frame, [b.land - (b.hero ? 11 : 14), b.land], [0, 1], ease)
                if (frame >= b.land + 1 || (!b.hero && p <= 0)) return null
                const size = b.hero ? 124 - p * 62 : 70
                const show = b.hero ? Math.min(1, heroIn * 1.5) : 1
                return (
                  <div key={k} style={{ position: 'absolute', left: sx + (tx - sx) * p - size / 2, top: sy + (ty - sy) * p - Math.sin(p * Math.PI) * (b.hero ? 110 : 50) - size / 2, borderRadius: '50%', border: b.hero ? '5px solid #fff' : 'none', boxShadow: b.hero ? '0 0 0 12px rgba(255,255,255,0.12)' : 'none', opacity: show, transform: `scale(${b.hero ? 0.4 + Math.min(1.1, heroIn) * 0.6 : 1})` }}>
                    <SomeoneLogo size={size} />
                  </div>
                )
              })}
            </AbsoluteFill>
          </Impact>
        </AbsoluteFill>
      </Scene>

      {/* ── 3 · Su trabajo: que más gente llegue, y llegue calificada ── */}
      {iris > 0 && (
        <AbsoluteFill style={{ clipPath: `circle(${iris * 2300}px at ${IRIS.x}px ${IRIS.y}px)` }}>
          <Scene from={tSu - 5} to={tRep + 8} cut>
            <Impact soft={[tCal + 1]} tone="ivory" sound={false}>
              <AbsoluteFill style={{ backgroundColor: C.ivory, color: C.ink }}>
                <AbsoluteFill style={{ backgroundImage: DOTS_LIGHT, backgroundSize: '56px 56px', backgroundPosition: `${frame * 0.35}px ${frame * 0.22}px` }} />

                {/* «Su trabajo:» manda primero y luego se recoge como etiqueta de lo que sigue */}
                <div style={{ position: 'absolute', left: GRID.marginX - 6 + suUp * 6, top: 250 - suUp * 182, transformOrigin: 'top left', transform: `scale(${1 - suUp * 0.72})`, opacity: 1 - suUp * 0.38 }}>
                  <Say words={cut(ix('su'), ix('trabajo'))} cap align="left" style={{ ...bold(200, '-0.05em'), lineHeight: 1.12, flexWrap: 'nowrap' }} />
                </div>
                <div style={{ position: 'absolute', left: GRID.marginX, top: 152, ...bold(132, '-0.05em'), lineHeight: 1.12 }}>
                  <Rise words={cut(ix('que'), ix('llegue'))} cap />
                  <Rise words={cut(ix('a'), ix('llamada'))} />
                  <div style={{ display: 'flex', gap: '0 0.1em' }}>
                    <Rise words={cut(ix('y', 1), ix('llegue', 1))} />
                    <Marked w={words[ix('calificada')]} color={C.sage} />
                  </div>
                </div>

                {/* La línea: de la agenda a la llamada */}
                <div style={{ position: 'absolute', left: 300, top: TRACK_Y - 3, width: 1320, height: 6, backgroundImage: `repeating-linear-gradient(90deg, ${C.line} 0 26px, transparent 26px 44px)`, backgroundPosition: `${frame * 3}px 0` }} />
                <div style={{ position: 'absolute', left: 120, top: TRACK_Y - 85, width: 170, height: 170, borderRadius: 32, backgroundColor: '#fff', boxShadow: CARD_SHADOW, display: 'grid', gridTemplateColumns: 'repeat(3, 36px)', gap: 9, alignContent: 'center', justifyContent: 'center' }}>
                  {Array.from({ length: QUEUE }, (_, k) => {
                    const fill = interpolate(frame, [tSu + k * 2, tSu + 3 + k * 2], [0, 1], easeOut) * (1 - interpolate(frame, [depart(k), depart(k) + 3], [0, 1], easeIn))
                    return <div key={k} style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: fill > 0.5 ? C.ink : C.line, transform: `scale(${0.8 + fill * 0.2})` }} />
                  })}
                </div>
                {(() => {
                  const on = spring({ frame: frame - tLlamada + 1, fps, config: { damping: 9, mass: 0.6 } })
                  const lit = frame >= tLlamada - 1
                  const done = interpolate(frame, [qualify(0) + 2, qualify(0) + 8], [0, 1], easeOut)
                  const ring = interpolate(frame, [tCal + 14, tCal + 28], [0, 1], easeOut)
                  return (
                    <>
                      {ring > 0 && ring < 1 && <div style={{ position: 'absolute', left: 1630, top: TRACK_Y - 85, width: 170, height: 170, borderRadius: '50%', border: `5px solid ${C.sage}`, boxSizing: 'border-box', opacity: 1 - ring, transform: `scale(${1 + ring * 0.7})` }} />}
                      <div style={{ position: 'absolute', left: 1630, top: TRACK_Y - 85, width: 170, height: 170, borderRadius: '50%', boxSizing: 'border-box', border: `6px solid ${lit ? (done > 0.5 ? C.sage : C.ink) : C.line}`, backgroundColor: lit ? (done > 0.5 ? C.sage : C.ink) : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${lit ? 1.25 - Math.min(1.1, on) * 0.25 : 1})` }}>
                        <LineIcon name="call" size={96} color={lit ? '#fff' : '#C9C6BE'} p={lit ? interpolate(frame, [tLlamada, tLlamada + 10], [0, 1], easeOut) : 1} />
                      </div>
                    </>
                  )
                })()}
                {['Agenda', 'Llamada'].map((n, i) => (
                  <div key={n} style={{ position: 'absolute', left: i === 0 ? 120 : 1560, width: i === 0 ? 170 : 240, top: TRACK_Y + 100, textAlign: i === 0 ? 'center' : 'right', ...bold(TYPE.label), color: i === 0 || frame >= tLlamada ? C.ink : INK.soft, whiteSpace: 'nowrap' }}>{n}</div>
                ))}
                {Array.from({ length: QUEUE }, (_, k) => {
                  if (frame < depart(k)) return null
                  const p = interpolate(frame, [depart(k), depart(k) + 16], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) })
                  const done = interpolate(frame, [qualify(k), qualify(k) + 6], [0, 1], easeOut)
                  const pulse = Math.max(0, 1 - Math.abs(frame - qualify(k) - 3) / 4) * 0.28
                  const bob = frame > qualify(0) + 10 ? Math.sin((frame - k * 3) / 5) * 4 : 0
                  const x = 205 + (queueX(k) - 205) * p
                  return (
                    <div key={k} style={{ position: 'absolute', left: x - 48, top: TRACK_Y - 48 - Math.sin(p * Math.PI) * 46 + bob, opacity: Math.min(1, p * 5), transform: `scale(${1 + pulse})` }}>
                      <Token size={96} done={done} />
                    </div>
                  )
                })}
              </AbsoluteFill>
            </Impact>
          </Scene>
        </AbsoluteFill>
      )}
      {iris > 0 && iris < 1 && <div style={{ position: 'absolute', left: IRIS.x - iris * 2300, top: IRIS.y - iris * 2300, width: iris * 4600, height: iris * 4600, borderRadius: '50%', border: `18px solid ${C.sage}`, boxSizing: 'border-box' }} />}

      {/* ── 5 · Guarda de qué anuncio vino (queda debajo de la vista, que se cierra sobre la ficha) ── */}
      <Scene from={tY - 6} to={dur + 60} cut>
        <Impact hits={[tOrigen + 1]} punches={[tVino + 1, tSold]}>
          <AbsoluteFill style={{ backgroundColor: C.black, color: '#fff' }}>
            <AbsoluteFill style={{ backgroundImage: DOTS_DARK, backgroundSize: '56px 56px', backgroundPosition: `${frame * 0.35}px ${frame * 0.22}px` }} />

            <div style={{ position: 'absolute', left: GRID.marginX, top: GRID.marginY, ...bold(TYPE.headline), lineHeight: 1.08 }}>
              <Say words={cut(ix('y', 3), ix('que', 1))} align="left" out={tPara - 9} style={{ flexWrap: 'nowrap' }} />
              <Say words={cut(ix('anuncio'), ix('vino'))} clean align="left" out={tPara - 8} style={{ flexWrap: 'nowrap' }} />
            </div>
            <div style={{ position: 'absolute', left: GRID.marginX, top: GRID.marginY, ...bold(TYPE.headline), lineHeight: 1.08 }}>
              <Say words={cut(ix('para', 1), ix('venta'))} cap align="left" style={{ flexWrap: 'nowrap' }} />
              <div style={{ display: 'flex', gap: '0 0.1em' }}>
                <Say words={cut(ix('nunca'), ix('su', 1))} align="left" style={{ flexWrap: 'nowrap' }} />
                <Marked w={words[ix('origen')]} color={C.sage} />
              </div>
            </div>

            {/* La línea del recorrido y el hilo que vuelve al origen */}
            <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
              <line x1={STOP_X[0]} y1={LINE_Y} x2={STOP_X[3]} y2={LINE_Y} stroke={GHOST} strokeWidth={8} strokeLinecap="round" />
              <line x1={STOP_X[0]} y1={LINE_Y} x2={STOP_X[0] + ((STOP_X[3] - STOP_X[0]) * lineP) / 3} y2={LINE_Y} stroke={C.sage} strokeWidth={8} strokeLinecap="round" opacity={lineP > 0 ? 1 : 0} />
              {/* El hueco donde va a caer la venta: compone el lado derecho desde el primer cuadro */}
              <g opacity={slot}>
                <line x1={STOP_X[3]} y1={FICHA.y + FICHA.h} x2={STOP_X[3]} y2={LINE_Y} stroke={GHOST} strokeWidth={6} strokeDasharray="14 12" />
                <rect x={STOP_X[3] - FICHA.w / 2 + 4} y={FICHA.y + 4} width={FICHA.w - 8} height={FICHA.h - 8} rx={30} fill="none" stroke="#3A3D3F" strokeWidth={6} strokeLinecap="round" strokeDasharray="26 20" strokeDashoffset={-frame * 0.9} />
              </g>
              <line x1={fichaX} y1={FICHA.y + FICHA.h} x2={fichaX} y2={LINE_Y} stroke={lineP >= 0.98 ? C.sage : GHOST} strokeWidth={6} />
              <path d={`M${THREAD[0]} C${THREAD[1]} ${THREAD[2]} ${THREAD[3]}`} fill="none" stroke={C.sage} strokeWidth={10} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - thread} opacity={thread > 0 ? 1 : 0} />
              {thread >= 1 && [0, 1].map(k => {
                const t = (((frame - tOrigen) / 34 + k * 0.5) % 1 + 1) % 1
                const [x, y] = bezier(t)
                return <circle key={k} cx={x} cy={y} r={13} fill="#fff" opacity={Math.sin(t * Math.PI) * interpolate(frame, [tOrigen + 2, tOrigen + 10], [0, 1], easeOut)} />
              })}
            </svg>
            {STOPS.map((n, i) => {
              const lit = lineP >= i - 0.02 && (i > 0 || frame >= tAnuncio)
              const hit = i === 0 ? tAnuncio : i === 1 ? tVino + 1 : i === 2 ? tPara + 10 : tSold
              const pulse = Math.max(0, 1 - Math.abs(frame - hit - 2) / 5) * 0.6
              return (
                <div key={n}>
                  <div style={{ position: 'absolute', left: STOP_X[i] - 17, top: LINE_Y - 17, width: 34, height: 34, borderRadius: '50%', backgroundColor: lit ? C.sage : GHOST, border: `5px solid ${C.black}`, boxSizing: 'content-box', marginLeft: -5, marginTop: -5, transform: `scale(${1 + pulse})` }} />
                  <div style={{ position: 'absolute', left: STOP_X[i] - 200, width: 400, top: LINE_Y + 30, textAlign: 'center', ...bold(TYPE.label), color: lit ? '#fff' : '#6B6F6E', whiteSpace: 'nowrap' }}>{n}</div>
                </div>
              )
            })}

            {/* Lo que la ficha deja anotado en cada parada */}
            {[{ i: 1, text: 'vie 18 · 10:15', t: tPara + 1 }, { i: 2, text: 'Con Laura M.', t: tPara + 13 }].map(c => {
              const p = spring({ frame: frame - c.t, fps, config: { damping: 11, mass: 0.5 } })
              return (
                <div key={c.i} style={{ position: 'absolute', left: STOP_X[c.i] - 200, width: 400, top: 800, display: 'flex', justifyContent: 'center', opacity: Math.min(1, p * 1.6), transform: `translateY(${(1 - p) * -50}px) scale(${0.7 + p * 0.3})` }}>
                  <div style={{ backgroundColor: '#1B1D1F', border: `3px solid ${C.sage}`, borderRadius: 999, padding: '8px 28px 10px', ...bold(TYPE.micro), color: PAPER.mid, whiteSpace: 'nowrap' }}>{c.text}</div>
                </div>
              )
            })}

            {/* El anuncio, en gris, con el logo de Meta: al volver el hilo, se enciende */}
            <div style={{ position: 'absolute', left: AD.x, top: AD.y, width: AD.w, height: AD.h, borderRadius: 30, backgroundColor: '#1B1D1F', border: `${home > 0 ? 6 : 3}px solid ${home > 0 ? C.sage : '#34383B'}`, boxSizing: 'border-box', overflow: 'hidden', opacity: Math.min(1, adIn * 1.5), transform: `translateY(${(1 - adIn) * 120}px) scale(${1 + Math.max(0, 1 - Math.abs(frame - tAnuncio - 2) / 5) * 0.08 + Math.sin(home * Math.PI) * 0.1})` }}>
              <div style={{ height: 214, overflow: 'hidden', filter: home > 0 ? 'brightness(1.25)' : undefined }}>
                <AdArt v={0} />
              </div>
              <div style={{ height: 104, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, ...bold(50), whiteSpace: 'nowrap' }}>
                <MetaLogo size={50} /> Anuncio
              </div>
            </div>
            {home > 0 && home < 1 && <div style={{ position: 'absolute', left: AD.x, top: AD.y, width: AD.w, height: AD.h, borderRadius: 30, border: `6px solid ${C.sage}`, boxSizing: 'border-box', opacity: 1 - home, transform: `scale(${1 + home * 0.5})` }} />}

            {/* La ficha de la agenda: viaja por la línea sin soltar su etiqueta */}
            <div style={{ position: 'absolute', left: fichaX - FICHA.w / 2, top: FICHA.y, width: FICHA.w, height: FICHA.h, borderRadius: 32, backgroundColor: '#fff', color: C.ink, boxSizing: 'border-box', padding: '78px 36px 0', boxShadow: frame >= tSold ? `0 0 0 7px ${C.sage}` : 'none', transform: `scale(${1 + Math.sin(Math.min(1, sold) * Math.PI) * 0.06}) rotate(${(lineP > 1 && lineP < 3 ? Math.sin(lineP * Math.PI) : 0) * -2.5}deg)` }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
                <SomeoneLogo size={92} />
                <span style={{ ...bold(TYPE.body), whiteSpace: 'nowrap' }}>Carla P.</span>
              </div>
              <div style={{ position: 'relative', height: 66, marginTop: 16, overflow: 'hidden', ...bold(50), whiteSpace: 'nowrap' }}>
                <div style={{ position: 'absolute', left: 0, top: 0, color: INK.mid, transform: `translateY(${-step * 70}px)` }}>vie 18 · 10:15</div>
                <div style={{ position: 'absolute', left: 0, top: 0, color: INK.mid, transform: `translateY(${(1 - step) * 70}px)` }}>Con Laura M.</div>
                <div style={{ position: 'absolute', left: 0, top: 0, display: 'flex', alignItems: 'center', gap: 14, color: C.sage, transform: `translateY(${(2 - step) * 70}px)` }}>
                  <Tick from={tSold + 2} size={56} /> Venta
                </div>
              </div>
            </div>

            {/* La etiqueta del anuncio: sale del anuncio y se queda en la ficha */}
            {frame >= tAnuncio - 1 && (() => {
              const x0 = STOP_X[0]
              const y0 = AD.y + 150
              const x = x0 + (fichaX - x0) * tagFly
              const y = y0 + (FICHA.y - y0) * tagFly - Math.sin(tagFly * Math.PI) * 130
              return (
                <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) rotate(${-2 + (1 - tagFly) * -8}deg) scale(${(0.3 + Math.min(1, tagFly * 1.6) * 0.7) * (1 + tagLand * 0.14)})`, display: 'flex', alignItems: 'center', gap: 14, backgroundColor: C.ivory, color: C.ink, border: `5px solid ${C.sage}`, borderRadius: 999, padding: '8px 28px 10px 12px', ...bold(TYPE.micro), whiteSpace: 'nowrap', boxShadow: '0 14px 34px rgba(0,0,0,0.35)' }}>
                  <LogoTile size={56}><MetaLogo size={38} /></LogoTile>
                  Escalar sin caos
                </div>
              )
            })()}
          </AbsoluteFill>
        </Impact>
      </Scene>

      {/* ── 4 · La app: reparte, pide el formulario, recuerda y crea el Meet ── */}
      {frame < tY + 10 && (
        <AbsoluteFill style={shrink > 0 ? { clipPath: `inset(${shrink * FICHA.y}px ${shrink * (1920 - FICHA_X0 - FICHA.w)}px ${shrink * (1080 - FICHA.y - FICHA.h)}px ${shrink * FICHA_X0}px round ${shrink * 32}px)` } : undefined}>
          {frame < tY + 5 && <Reveal at={tRep - 2}>
            <Scene from={s4From} to={tY + 6} cut>
              <AppShot
                id="agendas"
                hd
                until={tY + 8}
                segs={[
                  { from: s4From, start: 4.7, rate: 0.3 },
                  { from: tRec - 5, start: 7.0, rate: 0.25 },
                ]}
                keys={[
                  { f: s4From, cx: 0.4, cy: 0.38, z: 1.2 },
                  { f: tRep + 3, cx: 0.29, cy: 0.38, z: 1.6 },
                  { f: tPide + 1, cx: 0.33, cy: 0.4, z: 1.4 },
                  { f: tRec + 1, cx: 0.27, cy: 0.34, z: 1.9 },
                  { f: tCrea + 1, cx: 0.27, cy: 0.38, z: 2.05 },
                ]}
                marks={marks4}
                inside={<Tapa marks={marks4} color="#F6F5EE" style={LINK} />}
              >
                {/* El formulario previo: la vista no lo muestra, así que se dibuja */}
                {frame >= tPide - 4 && formOut < 1 && (
                  <div style={{ position: 'absolute', left: 1150, top: 84, width: 660, boxSizing: 'border-box', padding: '36px 40px 40px', borderRadius: 32, backgroundColor: '#fff', color: C.ink, boxShadow: CARD_SHADOW, fontFamily: FONT, opacity: Math.min(1, formIn * 1.6) * (1 - formOut), transform: `translateX(${(1 - formIn) * 760 + formOut * 300}px) rotate(${(1 - formIn) * 5}deg)` }}>
                    <div style={{ ...bold(TYPE.micro, '0.08em'), textTransform: 'uppercase', color: INK.mid, whiteSpace: 'nowrap' }}>Formulario</div>
                    {[340, 260, 400].map((w, k) => {
                      const t0 = tPide + 5 + k * 7
                      const row = interpolate(frame, [t0 - 3, t0 + 3], [0, 1], easeOut)
                      const typed = interpolate(frame, [t0, t0 + 6], [0, 1], easeOut)
                      return (
                        <div key={k} style={{ marginTop: k === 0 ? 22 : 24, opacity: row, transform: `translateY(${(1 - row) * 30}px)` }}>
                          <div style={{ width: w, height: 18, borderRadius: 9, backgroundColor: C.line }} />
                          <div style={{ marginTop: 14, height: 92, borderRadius: 22, backgroundColor: C.ivory, display: 'flex', alignItems: 'center', padding: '0 20px 0 26px' }}>
                            <div style={{ width: (300 - k * 50) * typed, height: 22, borderRadius: 11, backgroundColor: C.ink }} />
                            <span style={{ marginLeft: 'auto', display: 'inline-flex' }}><Tick from={t0 + 6} size={54} color={C.ink} /></span>
                          </div>
                        </div>
                      )
                    })}
                    <div style={{ position: 'absolute', right: -24, bottom: -34, backgroundColor: C.sage, color: '#fff', borderRadius: 22, padding: '6px 34px 12px', ...bold(TYPE.body), whiteSpace: 'nowrap', opacity: Math.min(1, stamp * 1.6), transform: `rotate(-4deg) scale(${1.6 - Math.min(1.08, stamp) * 0.6})`, boxShadow: '0 16px 40px rgba(79,122,94,0.4)' }}>Calificada</div>
                  </div>
                )}

                <Rotulo from={tRep - 1} to={tPide - 5} enter="flip" label="Le tocó a Laura M." tile={<LogoTile size={124} flat><SplitGlyph size={84} /></LogoTile>}>
                  <Grow words={cut(ix('reparte'), ix('llamadas'))} clean style={{ ...bold(80), lineHeight: 1.14 }} />
                </Rotulo>
                <Rotulo from={tPide - 1} to={tRec - 6} enter="up" label="Con tus propias preguntas" tile={<LogoTile size={124} flat><FormGlyph size={84} /></LogoTile>}>
                  <Grow words={cut(ix('pide'), ix('previo'))} cap clean style={{ ...bold(80), lineHeight: 1.14 }} />
                </Rotulo>
                <Rotulo from={tRec - 1} to={tCrea - 7} enter="pop" label="Recordatorio 24 h antes" tile={<LogoTile size={124} flat><span style={{ display: 'inline-flex', transform: `scale(${1 + Math.max(0, 1 - Math.abs(frame - tWa - 2) / 5) * 0.25})` }}><WhatsAppLogo size={84} /></span></LogoTile>}>
                  <Grow words={cut(ix('recuerda'), ix('whatsapp'))} cap style={{ ...bold(80), lineHeight: 1.14 }} />
                </Rotulo>
                <Rotulo from={tCrea - 1} to={tY - 7} enter="left" label="Con su propio link" tile={<LogoTile size={124} flat><span style={{ display: 'inline-flex', transform: `scale(${1 + Math.max(0, 1 - Math.abs(frame - at('google') - 2) / 5) * 0.25})` }}><GoogleMeetLogo size={96} /></span></LogoTile>}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 26 }}>
                    <Grow words={cut(ix('crea'), ix('meet'))} cap clean style={{ ...bold(80), lineHeight: 1.14 }} />
                    <Tick from={tMeet + 6} size={72} />
                  </div>
                </Rotulo>
              </AppShot>
            </Scene>
          </Reveal>}
          {whiten > 0 && <AbsoluteFill style={{ backgroundColor: '#fff', opacity: whiten }} />}
        </AbsoluteFill>
      )}

      {/* ── Sonido ── */}
      {BOOK.filter(b => b.land > 0 && !b.hero).map((b, i) => <Sfx key={`b${i}`} at={b.land} name={b.land < tAgenda ? 'click' : 'pop'} volume={0.2} pitch={b.land < tAgenda ? 1 : 1 + (i - 1) * 0.06} />)}
      <Sfx at={tAgenda + 2} name="pop" volume={0.25} pitch={0.94} />
      <Sfx at={tSwap - 2} name="whoosh" volume={0.14} />
      <Sfx at={bookAt} name="click" volume={0.4} />
      <Sfx at={tClosers + 6} name="pop" volume={0.22} pitch={1.06} />
      <Sfx at={tSu - 6} name="whoosh" volume={0.14} />
      {[0, 2, 4, 6, 8].map((k, i) => <Sfx key={`q${k}`} at={depart(k) + 14} name="pop" volume={0.2} pitch={1 + i * 0.06} />)}
      {[8, 5, 2].map((k, i) => <Sfx key={`c${k}`} at={qualify(k)} name="click" volume={0.22} pitch={1 + i * 0.07} />)}
      <Sfx at={tCal + 12} name="ding" volume={0.2} />
      {[tRep, tPide, tRec, tCrea].map((t, i) => <Sfx key={`r${t}`} at={t} name="pop" volume={0.23} pitch={1 + i * 0.06} />)}
      <Sfx at={tRep + 8} name="click" volume={0.24} />
      {[0, 1, 2].map(k => <Sfx key={`f${k}`} at={tPide + 11 + k * 7} name="click" volume={0.2} pitch={1 + k * 0.07} />)}
      <Sfx at={tMeet + 6} name="ding" volume={0.2} />
      <Sfx at={tY - 7} name="whoosh" volume={0.14} />
      <Sfx at={tVino + 1} name="click" volume={0.4} />
      <Sfx at={tPara + 10} name="pop" volume={0.22} />
      <Sfx at={tSold} name="ding" volume={0.22} />
      <Sfx at={tOrigen - 11} name="riser" volume={0.16} />
    </AbsoluteFill>
  )
}
