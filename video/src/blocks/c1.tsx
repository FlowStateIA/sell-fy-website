import type { CSSProperties, ReactNode } from 'react'
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from 'remotion'

import { AdArt } from '../adart'
import { Beam, Float, Glass, Kicker, Pointer, Roll, Sfx, Stage, Thread, Tilt, Title, Window, clamp, ease, useAt, type BlockProps, type PointerStop, type StageTone } from '../kit'
import { CalendlyLogo, ExcelLogo, GoHighLevelLogo, LineIcon, LogoTile, MetaLogo, StripeLogo, WhatsAppLogo } from '../logos'
import { C, FONT, GRID, H, INK, MONO, PAPER, W } from '../theme'

/**
 * C1 · Intro. «Tu negocio vive en seis herramientas. Y no se hablan entre sí.»
 *
 * Todo ocurre en un solo espacio: el escenario oscuro, seis ventanas de
 * interfaz (CRM, calendario, checkout, Excel, grupo de WhatsApp y anuncios) y
 * una cámara que viaja entre ellas. Tres planos de profundidad: el escenario
 * (se mueve un 5 % de la cámara), las ventanas (el «mundo») y las piezas que
 * flotan delante en coordenadas de pantalla (rótulos, tarjetas, fichas, cursor).
 *
 * El mundo: las ventanas miden 1100 × 760 y viven en una retícula de 3 × 2
 * centrada en (0, 0), en el orden de la voz y en el sentido del reloj:
 *   CRM · Calendario · Checkout
 *   Anuncios · WhatsApp · Excel
 * Al final pasan a un arco sobre el punto central (960, 600), que es el cursor:
 * de ahí sale el punto viajero hacia el bloque 2.
 *
 * Escenas (cuadros locales; la voz empieza en el 24):
 *   0. Portada: un muro curvo de seis ventanas apagadas; solo el calendario, donde descansa el cursor, da luz.
 *   1. «…seis herramientas»: se encienden una tras otra y el contador rueda a 6.
 *   2. «Y no se hablan entre sí»: hilos rotos entre vecinas; la luz vira a tensión.
 *   3-5. La cámara recorre las seis, una por palabra (con su rótulo numerado); el encuadre alterna
 *        y el detalle de cada una (el lead nuevo, la cita, el botón de pago…) se levanta por delante.
 *   6-7. «El anuncio no sabe qué vendió / la venta no sabe si se cobró»: dos
 *        tarjetas que se desprenden (del anuncio y de la fila de la hoja) y dos
 *        hilos que mueren en el hueco antes de llegar al CRM y al checkout. Las
 *        cuatro ventanas que no actúan desaparecen: la pareja y su dato, sobre negro.
 *   8-9. Qué vendes y cómo: tres fichas de texto que llegan con su palabra (la fila se recentra) y tres losetas con
 *        icono que entran a media luz y se encienden con la suya. Las ventanas quedan en penumbra, por debajo del vidrio.
 *   10. «Ninguna se hizo para cómo vendes tú»: cada ficha busca una ventana, la ventana amaga con
 *       encenderse y se apaga, y la ficha muere en su borde.
 *   11-12. El cursor «TÚ» copia y pega entre ventanas, cada vez más rápido.
 *   13. «Hoy, el sistema eres tú»: todos los trazos, tensos hacia el cursor. Plano sostenido.
 *
 * Los datos de las ventanas son los de demostración del sitio (src/content/**):
 * los anuncios y sus registros, Carla P. y su Mentoría de $4,000, los closers.
 */

/* ─────────────── Medidas del mundo ─────────────── */

const DW = 1100
const DH = 760
const BAR = 96
/** Perspectiva de las ventanas (px del mundo). */
const PERSP = 2800
/** Separación entre columnas y entre filas de la retícula. */
const CX = 1400
const RY = 1100
/** Zoom del plano general y del plano final. */
const Z_WIDE = 0.4
/** El punto central del final: el cursor y el nodo que late. */
const NODE: Pt = [960, 600]
/** Lado de la ficha de logo de cada ventana en los planos generales (px de pantalla). */
const TILE = 64
/** Escala de las ventanas en el arco final (300 px de ancho en pantalla). */
const S_ARC = 300 / DW / Z_WIDE

type Pt = [number, number]
type Cam = { x: number; y: number; z: number }

type Tool = { title: string; tag: string; logo: (s: number) => ReactNode; col: number; row: number; tilt: [number, number, number]; arc: Pt }
/** Las seis herramientas, en el orden en que la voz las nombra. `tilt` es [rx, ry, rz] en el abanico; `arc`, su sitio en pantalla al final. */
const TOOLS: Tool[] = [
  { title: 'GoHighLevel', tag: 'CRM', logo: s => <GoHighLevelLogo size={s} />, col: -1, row: -1, tilt: [-6, 20, -1.2], arc: [400, 366] },
  { title: 'Calendly', tag: 'Calendario', logo: s => <CalendlyLogo size={s} />, col: 0, row: -1, tilt: [-7, 2.5, 0.7], arc: [740, 212] },
  { title: 'Stripe', tag: 'Checkout', logo: s => <StripeLogo size={s} />, col: 1, row: -1, tilt: [-6, -20, 1.4], arc: [1180, 212] },
  { title: 'ventas.xlsx', tag: 'Excel', logo: s => <ExcelLogo size={s} />, col: 1, row: 1, tilt: [6, -21, -1.2], arc: [1520, 366] },
  { title: 'WhatsApp', tag: 'Grupo de WhatsApp', logo: s => <WhatsAppLogo size={s} />, col: 0, row: 1, tilt: [7, -2.5, 0.8], arc: [1626, 636] },
  { title: 'Administrador de anuncios', tag: 'Anuncios', logo: s => <MetaLogo size={s} />, col: -1, row: 1, tilt: [6, 21, -1], arc: [294, 636] },
]
/** Vecinas en el anillo: entre cada par, un hilo roto. */
const RING: [number, number][] = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0]]
/** Notas de la escala para la serie de toques. */
const NOTES = [1, 1.122, 1.26, 1.335, 1.498, 1.682]

const mix = (a: number, b: number, p: number) => a + (b - a) * p
const mixPt = (a: Pt, b: Pt, p: number): Pt => [mix(a[0], b[0], p), mix(a[1], b[1], p)]
/** Recorre una lista de pasos [cuadro, duración, valor]: cada uno lleva el valor hasta el suyo con EASE. */
const seq = (frame: number, init: number, steps: [number, number, number][]) => {
  let v = init
  for (const [f, d, to] of steps) {
    if (frame <= f) break
    v += (to - v) * ease(frame, f, d)
  }
  return v
}
/** Del mundo a la pantalla. */
const toScreen = (cam: Cam, x: number, y: number): Pt => [W / 2 + (x - cam.x) * cam.z, H / 2 + (y - cam.y) * cam.z]

const sans = (size: number, color: string = INK.strong): CSSProperties => ({ fontFamily: FONT, fontWeight: 700, fontSize: size, lineHeight: 1.1, letterSpacing: '-0.03em', color, whiteSpace: 'nowrap' })
const mono = (size: number, color: string = INK.mid): CSSProperties => ({ fontFamily: MONO, fontWeight: 700, fontSize: size, lineHeight: 1.1, color, whiteSpace: 'nowrap' })

/* ─────────────── La cámara ─────────────── */

/** Punto de cámara: desde el cuadro `f` y durante `d`, el punto `w` del mundo va al punto `s` de la pantalla con zoom `z`. `lin`: empuje lento, sin curva. */
type CamKey = { f: number; d: number; w: Pt; s: Pt; z: number; lin?: boolean }

function camAt(frame: number, keys: CamKey[]): Cam {
  let w = keys[0].w
  let s = keys[0].s
  let z = keys[0].z
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i]
    if (frame <= k.f) break
    const p = k.lin ? interpolate(frame, [k.f, k.f + Math.max(1, k.d)], [0, 1], clamp) : ease(frame, k.f, k.d)
    w = mixPt(w, k.w, p)
    s = mixPt(s, k.s, p)
    z = mix(z, k.z, p)
  }
  return { x: w[0] - (s[0] - W / 2) / z, y: w[1] - (s[1] - H / 2) / z, z }
}

/* ─────────────── El contenido de las ventanas ─────────────── */

/** Selección de copiar o destello de pegar sobre una zona de la ventana. */
type MarkT = { at: number; x: number; y: number; w: number; h: number; paste?: boolean }

function Marks({ marks, until }: { marks: MarkT[]; until: number }) {
  const frame = useCurrentFrame()
  return (
    <>
      {marks.map((m, i) => {
        if (frame < m.at) return null
        const p = ease(frame, m.at, 8)
        const flash = m.paste ? 1 - ease(frame, m.at, 18) : 0
        const gone = 1 - ease(frame, until, 14)
        return <div key={i} style={{ position: 'absolute', left: m.x, top: m.y, width: m.w, height: m.h, boxSizing: 'border-box', borderRadius: 16, border: `8px solid ${C.ink}`, backgroundColor: `rgba(21,23,24,${0.08 + 0.2 * flash})`, opacity: p * gone, transform: `scale(${1.05 - 0.05 * p})` }} />
      })}
    </>
  )
}

const LEADS: [string, string, string, string][] = [
  ['AQ', 'Andrea Q.', 'Nuevo', ''],
  ['CP', 'Carla P.', 'Ganada', '$4,000'],
  ['LH', 'Lucía H.', 'Agendó', ''],
  ['RP', 'Ricardo P.', 'Seguimiento', ''],
  ['JM', 'Julián M.', 'Llamada', ''],
]

/** CRM: la lista de oportunidades. En `t0` entra un lead nuevo por arriba. */
function Crm({ t0 }: { t0: number }) {
  const frame = useCurrentFrame()
  const ins = ease(frame, t0, 16)
  return (
    <>
      <div style={{ height: 104, boxSizing: 'border-box', display: 'flex', alignItems: 'center', padding: '0 40px', borderBottom: `1px solid ${C.line}` }}>
        <span style={sans(46)}>Oportunidades</span>
        <span style={{ marginLeft: 'auto', width: 300, height: 56, borderRadius: 28, backgroundColor: C.ivory, border: `1px solid ${C.line}` }} />
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 104, bottom: 0, overflow: 'hidden' }}>
        <div style={{ transform: `translateY(${(ins - 1) * 140}px)` }}>
          {LEADS.map(([ini, name, stage, value], i) => {
            const won = stage === 'Ganada'
            return (
              <div key={name} style={{ height: 140, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 28, padding: '0 40px', borderBottom: `1px solid ${C.line}`, opacity: i === 0 ? Math.min(1, ins * 1.6) : 1 }}>
                <span style={{ flex: 'none', width: 84, height: 84, borderRadius: '50%', backgroundColor: C.ivory, border: `1px solid ${C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', ...mono(30) }}>{ini}</span>
                <span style={sans(50)}>{name}</span>
                <span style={{ marginLeft: 'auto', ...mono(40, INK.strong) }}>{value}</span>
                <span style={{ ...mono(28, won ? '#fff' : INK.mid), letterSpacing: '0.08em', textTransform: 'uppercase', padding: '14px 24px', borderRadius: 999, backgroundColor: won ? C.ink : C.ivory, border: `1px solid ${won ? C.ink : C.line}` }}>{stage}</span>
              </div>
            )
          })}
        </div>
      </div>
    </>
  )
}

const DAYS = ['LUN 9', 'MAR 10', 'MIÉ 11', 'JUE 12', 'VIE 13']
const HOURS = ['10:00', '12:00', '16:00', '21:00']
const SLOTS: [number, number, string][] = [[1, 0, 'Elena V.'], [3, 1, 'Andrea Q.'], [2, 2, 'Ricardo P.'], [0, 3, 'Julián M.']]
/** La cita que entra: la de Lucía H., que en el CRM de al lado figura «Agendó» (Carla P. ya está ganada: no agenda ahora). */
const BOOKED = 'Lucía H.'
/** Letra de las fichas: «Andrea Q.», la más ancha, queda con 16 px de aire a cada lado en sus 170 px. */
const SLOT_FONT = 26
const CAL = { gutter: 130, col: 186, head: 70, row: 118, top: 104 }

/** Calendario: la semana con sus citas. En `t0` se agenda la llamada de Lucía H. */
function Calendar({ t0 }: { t0: number }) {
  const frame = useCurrentFrame()
  const booked = ease(frame, t0, 12)
  const slot = (day: number, hour: number, name: string, dark: boolean, p = 1) => (
    <div key={name} style={{ position: 'absolute', left: CAL.gutter + day * CAL.col + 8, top: CAL.top + CAL.head + hour * CAL.row + 8, width: CAL.col - 16, height: CAL.row - 16, boxSizing: 'border-box', borderRadius: 14, display: 'flex', alignItems: 'center', padding: '0 16px', backgroundColor: dark ? C.ink : C.line, ...sans(SLOT_FONT, dark ? '#fff' : INK.strong), opacity: Math.min(1, p * 1.6), transform: `scale(${0.86 + 0.14 * p})` }}>
      {name}
    </div>
  )
  return (
    <>
      <div style={{ height: CAL.top, boxSizing: 'border-box', display: 'flex', alignItems: 'center', padding: '0 40px', borderBottom: `1px solid ${C.line}` }}>
        <span style={sans(46)}>9 – 13 nov</span>
        <span style={{ marginLeft: 'auto', ...mono(28), letterSpacing: '0.08em', padding: '14px 24px', borderRadius: 999, backgroundColor: C.ivory, border: `1px solid ${C.line}` }}>SEMANA</span>
      </div>
      {DAYS.map((d, i) => (
        <div key={d} style={{ position: 'absolute', left: CAL.gutter + i * CAL.col, top: CAL.top, width: CAL.col, height: CAL.head, display: 'flex', alignItems: 'center', justifyContent: 'center', ...mono(27, i === 4 ? INK.strong : INK.soft) }}>
          {d}
        </div>
      ))}
      {HOURS.map((h, i) => (
        <div key={h} style={{ position: 'absolute', left: 0, right: 0, top: CAL.top + CAL.head + i * CAL.row, height: CAL.row, boxSizing: 'border-box', borderTop: `1px solid ${C.line}`, display: 'flex', alignItems: 'center', paddingLeft: 28, ...mono(27, INK.soft) }}>
          {h}
        </div>
      ))}
      {DAYS.map((d, i) => (
        <div key={d} style={{ position: 'absolute', left: CAL.gutter + i * CAL.col, top: CAL.top + CAL.head, width: 1, bottom: 0, backgroundColor: C.line }} />
      ))}
      {SLOTS.map(([day, hour, name]) => slot(day, hour, name, false))}
      {booked > 0 && slot(4, 3, BOOKED, true, booked)}
    </>
  )
}

const CARD_NUMBER = '4242 4242 4242 4242'

/** Checkout: el resumen de la compra y el formulario de la tarjeta, que se llena desde `t0`. */
function Checkout({ t0 }: { t0: number }) {
  const frame = useCurrentFrame()
  const typed = Math.max(0, Math.min(CARD_NUMBER.length, Math.floor((frame - t0) * 1.4)))
  const caret = Math.floor(frame / 8) % 2 === 0
  const field: CSSProperties = { boxSizing: 'border-box', height: 100, borderRadius: 16, border: `2px solid ${C.line}`, backgroundColor: '#fff', display: 'flex', alignItems: 'center', padding: '0 26px' }
  return (
    <div style={{ display: 'flex', height: '100%' }}>
      <div style={{ width: 440, boxSizing: 'border-box', padding: '48px 44px', backgroundColor: C.ivory, borderRight: `1px solid ${C.line}` }}>
        <div style={{ ...mono(30), letterSpacing: '0.1em' }}>MENTORÍA</div>
        <div style={{ ...mono(92, INK.strong), letterSpacing: '-0.04em', marginTop: 18 }}>$4,000</div>
        <div style={{ marginTop: 40, height: 1, backgroundColor: C.line }} />
        {[250, 190].map(wd => (
          <div key={wd} style={{ marginTop: 28, width: wd, height: 18, borderRadius: 9, backgroundColor: C.line }} />
        ))}
      </div>
      <div style={{ flex: 1, boxSizing: 'border-box', padding: '44px 44px 0', position: 'relative' }}>
        <div style={{ ...mono(28, INK.soft), letterSpacing: '0.1em', marginBottom: 16 }}>TARJETA</div>
        <div style={{ ...field, ...mono(38, INK.strong) }}>
          {CARD_NUMBER.slice(0, typed)}
          {(typed < CARD_NUMBER.length || caret) && <span style={{ width: 4, height: 46, marginLeft: 3, backgroundColor: C.ink, opacity: caret || typed < CARD_NUMBER.length ? 1 : 0 }} />}
        </div>
        <div style={{ display: 'flex', gap: 20, marginTop: 20 }}>
          {[150, 96].map(wd => (
            <div key={wd} style={{ ...field, flex: 1 }}>
              <span style={{ width: wd, height: 18, borderRadius: 9, backgroundColor: C.line }} />
            </div>
          ))}
        </div>
        <div style={{ position: 'absolute', left: 44, right: 44, bottom: 44, height: 116, borderRadius: 18, backgroundColor: C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', ...sans(46, '#fff') }}>Pagar $4,000</div>
      </div>
    </div>
  )
}

const SHEET: string[][] = [
  ['Cliente', 'Vendido', 'Cobrado'],
  ['Carla P.', '$4,000', ''],
  ['Diego F.', '$5,000', '$2,000'],
  ['Paula N.', '$3,600', ''],
  ['', '', ''],
  ['', '', ''],
]
const XLS = { gutter: 84, cols: [420, 290, 306], head: 60, row: 100 }

/** Al frente, alguien teclea lo vendido de la fila 4; después el cursor de texto salta a la celda vacía de «Cobrado». */
function sheetState(frame: number, t0: number) {
  const typing = '$3,600'
  const tDone = t0 + typing.length * 1.6 + 3
  return { caret: Math.floor(frame / 8) % 2 === 0, typing, typed: Math.max(0, Math.min(typing.length, Math.floor((frame - t0) / 1.6))), done: frame >= tDone, tDone }
}

/** Excel: la hoja de ventas a medio llenar. `hl` resalta la fila de Carla; en `pasteAt` cae el lead pegado. */
function Sheet({ hl, pasteAt, t0, up }: { hl: number; pasteAt: number; t0: number; up?: boolean }) {
  const frame = useCurrentFrame()
  const { caret, typing, typed, done } = sheetState(frame, t0)
  const cell: CSSProperties = { boxSizing: 'border-box', display: 'flex', alignItems: 'center', padding: '0 24px', borderRight: `1px solid ${C.line}`, borderBottom: `1px solid ${C.line}`, flex: 'none' }
  return (
    <>
      <div style={{ display: 'flex', height: XLS.head, backgroundColor: C.ivory }}>
        <div style={{ ...cell, width: XLS.gutter }} />
        {['A', 'B', 'C'].map((l, k) => (
          <div key={l} style={{ ...cell, width: XLS.cols[k], justifyContent: 'center', ...mono(28, INK.soft) }}>
            {l}
          </div>
        ))}
      </div>
      {SHEET.map((r, i) => (
        <div key={i} style={{ display: 'flex', height: XLS.row, backgroundColor: i === 1 ? `rgba(21,23,24,${0.07 * hl})` : 'transparent' }}>
          <div style={{ ...cell, width: XLS.gutter, justifyContent: 'center', backgroundColor: C.ivory, ...mono(28, INK.soft) }}>{i + 1}</div>
          {r.map((v, k) => {
            const active = done ? i === 1 && k === 2 : i === 3 && k === 1
            const pasted = i === 4 && k === 0 && frame >= pasteAt
            const text = pasted ? 'Lucía H.' : i === 3 && k === 1 ? typing.slice(0, typed) : v
            return (
              <div key={k} style={{ ...cell, width: XLS.cols[k], ...mono(40, i === 0 ? INK.soft : INK.strong), outline: active && !up ? `5px solid ${C.ink}` : undefined, outlineOffset: -5 }}>
                {text}
                {/* Con el cuadro de edición levantado, el cursor lo dibuja el `Lift`: aquí habría dos a la vez mientras vuela. */}
                {active && !up && (caret || (!done && typed > 0)) && <span style={{ width: 4, height: 48, marginLeft: text ? 3 : 0, backgroundColor: C.ink }} />}
              </div>
            )
          })}
        </div>
      ))}
    </>
  )
}

const CHAT: [string, string, string][] = [
  ['Laura M.', '¿Ya pagó Carla?', '9:38'],
  ['Andrés R.', '¿Quién tiene el Excel?', '9:38'],
  ['Sofía T.', '¿De qué anuncio vino?', '9:39'],
  ['Laura M.', 'Pásenme el link de pago', '9:40'],
  ['Andrés R.', '¿Alguien lo anotó?', '9:40'],
  ['Sofía T.', '¿Cuánto falta por cobrar?', '9:41'],
  ['Laura M.', '¿Quién le escribe?', '9:41'],
]
const CHAT_STEP = 126
const CHAT_AREA = DH - BAR - 116

/** Dónde va el chat en un cuadro: cuánto han empujado los mensajes nuevos, cuántos llegaron y el salto del globo. */
function chatState(frame: number, t0: number) {
  const arrive = (j: number) => t0 + (j - 3) * 6
  let e = 0
  let n = 0
  for (let j = 3; j < CHAT.length; j++) {
    e += ease(frame, arrive(j), 10)
    if (frame >= arrive(j)) n++
  }
  const last = n > 0 ? arrive(2 + n) : -99
  const pop = 1 + 0.16 * interpolate(frame, [last, last + 2, last + 8], [0, 1, 0], { ...clamp, easing: Easing.out(Easing.back(2)) })
  return { e, n, pop }
}
/** El globo de no leídos: en tinta, y en rojo (`hot`) solo cuando la ventana está al frente y es el único acento. */
const BADGE = { x: DW - 36 - 116, y: BAR + 24, w: 116, h: 68 }
function Badge({ n, pop, hot }: { n: number; pop: number; hot: number }) {
  return (
    <span style={{ position: 'relative', flex: 'none', width: BADGE.w, height: BADGE.h, borderRadius: 34, overflow: 'hidden', backgroundColor: C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop})` }}>
      <span style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, backgroundColor: C.red, opacity: hot }} />
      <span style={{ position: 'relative', ...mono(40, '#fff') }}>{338 + n}</span>
    </span>
  )
}

/** Grupo de WhatsApp: desde `t0` llegan mensajes que empujan a los de arriba y el contador de no leídos sube a 342. */
function Chat({ t0, hot }: { t0: number; hot: number }) {
  const frame = useCurrentFrame()
  const { e, n, pop } = chatState(frame, t0)
  const top0 = CHAT_AREA - (3 + e) * CHAT_STEP - 8
  return (
    <>
      <div style={{ height: 116, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 24, padding: '0 36px', backgroundColor: C.ivory, borderBottom: `1px solid ${C.line}` }}>
        <svg width={78} height={78} viewBox="0 0 78 78" style={{ flex: 'none' }}>
          <circle cx={39} cy={39} r={39} fill={C.line} />
          <circle cx={29} cy={32} r={9} fill={INK.soft} />
          <circle cx={50} cy={32} r={9} fill={INK.soft} />
          <path d="M12 60c2-12 9-17 17-17s12 3 10 3 2-3 11-3 15 5 17 17z" fill={INK.soft} />
        </svg>
        <div>
          <div style={sans(42)}>Equipo de ventas</div>
          <div style={{ ...mono(25, INK.soft), marginTop: 6 }}>Laura, Andrés, Sofía, tú</div>
        </div>
        <span style={{ marginLeft: 'auto', display: 'flex' }}>
          <Badge n={n} pop={pop} hot={hot} />
        </span>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 116, bottom: 0, overflow: 'hidden' }}>
        {top0 > -150 && (
          <div style={{ position: 'absolute', left: 0, right: 0, top: top0 - 84, display: 'flex', justifyContent: 'center' }}>
            <span style={{ ...mono(26, INK.mid), letterSpacing: '0.12em', padding: '10px 26px 8px', borderRadius: 999, backgroundColor: C.ivory, border: `1px solid ${C.line}` }}>HOY</span>
          </div>
        )}
        {CHAT.map(([who, text, hour], j) => {
          const top = top0 + j * CHAT_STEP
          if (top > CHAT_AREA || top < -CHAT_STEP) return null
          return (
            <div key={j} style={{ position: 'absolute', left: 36, right: 40, top, height: CHAT_STEP - 18, display: 'flex', alignItems: 'center', justifyContent: 'space-between', opacity: interpolate(top, [-88, -24], [0, 1], clamp) }}>
              <div style={{ height: CHAT_STEP - 18, boxSizing: 'border-box', padding: '12px 28px', borderRadius: '8px 26px 26px 26px', backgroundColor: '#fff', border: `1px solid ${C.line}` }}>
                <div style={mono(24, INK.soft)}>{who}</div>
                <div style={{ ...sans(38), marginTop: 6 }}>{text}</div>
              </div>
              <span style={mono(28, INK.soft)}>{hour}</span>
            </div>
          )
        })}
        {/* Los mensajes que suben se pierden bajo la cabecera con una franja, no con un corte. */}
        <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 34, background: `linear-gradient(180deg, ${C.card}, rgba(251,250,247,0))` }} />
      </div>
    </>
  )
}

const ADS: [string, string, string][] = [
  ['Escalar sin caos', '$1,840', '412'],
  ['Tu primer equipo', '$1,520', '298'],
  ['Del Excel al control', '$960', '241'],
]
const ADS_TOP = 88 + 56
const ADS_ROW = 170

/** Administrador de anuncios: tres anuncios con su gasto y sus registros; la columna de ventas, vacía. `hl` resalta el primero. */
function AdsManager({ hl, hover }: { hl: number; hover: number }) {
  const num: CSSProperties = { flex: 'none', textAlign: 'right' }
  return (
    <>
      <div style={{ height: 88, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 44, padding: '0 36px', borderBottom: `1px solid ${C.line}` }}>
        {['Campañas', 'Conjuntos', 'Anuncios'].map((tab, i) => (
          <span key={tab} style={{ ...mono(30, i === 2 ? INK.strong : INK.soft), padding: '24px 0', borderBottom: `5px solid ${i === 2 ? C.ink : 'transparent'}` }}>
            {tab}
          </span>
        ))}
      </div>
      <div style={{ height: 56, boxSizing: 'border-box', display: 'flex', alignItems: 'center', padding: '0 36px', backgroundColor: C.ivory, borderBottom: `1px solid ${C.line}`, ...mono(25, INK.soft) }}>
        <span style={{ width: 168 + 24 + 372 }}>Anuncio</span>
        <span style={{ ...num, width: 164 }}>Gasto</span>
        <span style={{ ...num, width: 172 }}>Registros</span>
        <span style={{ ...num, width: 128 }}>Ventas</span>
      </div>
      {ADS.map(([name, spend, leads], i) => (
        <div key={name} style={{ height: ADS_ROW, boxSizing: 'border-box', display: 'flex', alignItems: 'center', padding: '0 36px', borderBottom: `1px solid ${C.line}`, backgroundColor: `rgba(21,23,24,${i === 0 ? Math.max(0.07 * hl, i === hover ? 0.05 : 0) : i === hover ? 0.05 : 0})` }}>
          <div style={{ flex: 'none', width: 168, height: 124, borderRadius: 12, overflow: 'hidden' }}>
            <AdArt v={i} tone="light" text={false} />
          </div>
          <span style={{ ...sans(34), width: 372, marginLeft: 24 }}>{name}</span>
          <span style={{ ...num, ...mono(36, INK.strong), width: 164 }}>{spend}</span>
          <span style={{ ...num, ...mono(36, INK.strong), width: 172 }}>{leads}</span>
          <span style={{ ...num, ...mono(36, INK.soft), width: 128 }}>—</span>
        </div>
      ))}
    </>
  )
}

/* ─────────────── Piezas que flotan delante ─────────────── */

/** Rótulo de la ventana que está al frente: su número y la palabra que dice la voz. */
function Tag({ n, label, p, x, y }: { n: number; label: string; p: number; x: number; y: number }) {
  if (p <= 0.01) return null
  return (
    <Glass pad="18px 30px 16px" r={20} style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'baseline', gap: 22, opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - p) * 22}px)`, boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.16), 0 10px 24px rgba(0,0,0,0.4)', ...mono(46, '#fff'), letterSpacing: '0.12em', textTransform: 'uppercase' }}>
      <span style={{ color: PAPER.soft }}>0{n}</span>
      {label}
    </Glass>
  )
}

/**
 * Detalle de la ventana que está al frente, levantado `lift` px por delante de ella (hermano de la ventana dentro del
 * `Tilt`): repite la pieza que tiene debajo, así nace sin salto, y con el giro que le queda a la ventana da paralaje.
 * `grow`: cuánto crece al levantarse, para que su texto se lea también en un celular (`origin`: desde dónde crece).
 * `solid`: sigue opaca hasta posarse. Para las que crecen desde un borde: a media opacidad su texto se vería doble,
 * corrido respecto del de la pieza de debajo.
 */
function Lift({ x, y, w, h, p, lift = 84, r = 16, grow = 1, origin = '50% 50%', solid, style, children }: { x: number; y: number; w: number; h: number; p: number; lift?: number; r?: number; grow?: number; origin?: string; solid?: boolean; style?: CSSProperties; children?: ReactNode }) {
  if (p <= 0.01) return null
  // La perspectiva empuja hacia fuera lo que se acerca: se compensa para que la pieza quede justo encima de la que repite.
  const z = lift * p
  const dx = -((x + w / 2 - DW / 2) * z) / PERSP
  const dy = -((y + h / 2 - DH / 2) * z) / PERSP
  return (
    <Float lift={z} style={{ left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: r, opacity: Math.min(1, p * (solid ? 40 : 5)), boxShadow: `0 ${20 * p}px ${32 * p}px rgba(21,23,24,${0.3 * p})`, color: C.ink, fontFamily: FONT, transformOrigin: origin, transform: `translate3d(${dx}px, ${dy}px, ${z}px) scale(${mix(1, grow, p)})`, ...style }}>
      {children}
    </Float>
  )
}

const CARD = { w: 740, h: 396 }

/**
 * Tarjeta que se desprende de una ventana: un dato con su campo vacío. Nace en `src` (el rectángulo de la fila, en
 * pantalla), se posa en (x, y) y en `out` vuelve a su fila: la salida nace de lo que hay en pantalla.
 */
function DataCard({ x, y, src, from, out, logo, kind, field, flashAt, children }: { x: number; y: number; src: [number, number, number]; from: number; out: number; logo: ReactNode; kind: string; field: string; flashAt: number; children: ReactNode }) {
  const frame = useCurrentFrame()
  if (frame < from || frame > out + 9) return null
  // La salida: se apaga en su sitio mientras empieza a volver a la fila (no llega a pisar la ventana).
  const p = ease(frame, from, 20) * (1 - interpolate(frame, [out, out + 12], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) }))
  const gone = ease(frame, out, 8)
  const k = mix(src[2] / CARD.w, 1, p)
  const left = mix(src[0], x, p)
  const top = mix(src[1], y, p)
  const caret = Math.floor((frame - flashAt) / 7) % 2 === 0
  const flash = 1 - ease(frame, flashAt, 26)
  return (
    <Glass pad="34px 40px" style={{ position: 'absolute', left, top, width: CARD.w, height: CARD.h, backgroundColor: 'rgba(19,21,22,0.96)', transformOrigin: '0 0', transform: `scale(${k})`, opacity: Math.min(1, ease(frame, from, 20) * 3) * (1 - gone) }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
        <LogoTile size={64}>{logo}</LogoTile>
        <span style={{ ...mono(44, PAPER.soft), letterSpacing: '0.14em', textTransform: 'uppercase' }}>{kind}</span>
      </div>
      <div style={{ height: 150, marginTop: 24, display: 'flex', alignItems: 'center', gap: 30 }}>{children}</div>
      <div style={{ position: 'absolute', left: 40, right: 40, bottom: 30, height: 86, boxSizing: 'border-box', borderTop: '1px solid rgba(255,255,255,0.14)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ ...mono(44, PAPER.soft), letterSpacing: '0.14em', textTransform: 'uppercase' }}>{field}</span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '4px 20px', borderRadius: 14, backgroundColor: `rgba(243,241,236,${frame >= flashAt ? 0.06 + 0.16 * flash : 0})`, ...mono(60, '#fff') }}>
          —{frame >= flashAt && <span style={{ width: 5, height: 56, backgroundColor: C.ivory, opacity: caret ? 1 : 0 }} />}
        </span>
      </div>
    </Glass>
  )
}

/** Qué vendes: tres fichas de texto. Cómo vendes: tres losetas con icono de línea y rótulo mono. */
const SELL = ['Mentorías', 'Programas high ticket', 'Infoproductos']
const HOW: ['call' | 'webinar' | 'play', string][] = [['call', 'Llamada'], ['webinar', 'Webinars'], ['play', 'VSL']]
const CHIP_W = [[362, 706, 474], [300, 300, 300]]
const CHIP_H = [110, 184]
const CHIP_GAP = [28, 48]
const CHIP_Y = [425, 609]
/** Altura de la fila 1 mientras está sola en el centro. */
const CHIP_SOLO = 540
/** Centro de la ficha `k` de la fila `r`. */
const chipX = (r: number, k: number) => {
  const total = CHIP_W[r].reduce((a, b) => a + b, 0) + CHIP_GAP[r] * 2
  let x = (W - total) / 2
  for (let i = 0; i < k; i++) x += CHIP_W[r][i] + CHIP_GAP[r]
  return x + CHIP_W[r][k] / 2
}
/** A qué ventana va cada ficha cuando busca encajar: las de arriba a la fila de arriba, las de abajo a la de abajo. */
const CHIP_TO = [[0, 1, 2], [5, 4, 3]]
/** Cuánto se abren las filas de ventanas: en las fichas (dejan el centro libre) y en el acto del cursor (le dejan pasillo). */
const SPREAD_SELL = 2.2
const SPREAD_COPY = 1.1
/** El recorrido: cada ventana toma el frente con un encuadre algo distinto (desplazamiento en x, altura y zoom). */
const SHOT: { dx: number; y: number; z: number }[] = [0, 1, 2, 3, 4, 5].map(i => (i % 2 ? { dx: 80, y: 578, z: 1.08 } : { dx: -80, y: 562, z: 1 }))
/** La portada rompe la retícula como un muro curvo: la columna central más cerca, las laterales más lejos. */
const COVER = (col: number) => (col === 0 ? { k: 1, ky: 1.05, s: 1.07 } : { k: 0.94, ky: 0.9, s: 0.88 })

/** Punta del cursor de `Pointer` en un cuadro: la misma trayectoria que dibuja el kit (para colgarle el rótulo y los trazos). */
function pointerPos(stops: PointerStop[], frame: number, arc = 0.1): Pt {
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
    const side = (s.arc ?? arc) * (ux >= 0 ? 1 : -1)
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

/* ─────────────── El bloque ─────────────── */

export function C1({ words }: BlockProps) {
  const frame = useCurrentFrame()
  const at = useAt(words)

  /* Los tiempos de la voz */
  const t = {
    tu: at('tu'),
    seis: at('seis'),
    y: at('y'),
    no: at('no'),
    entre: at('entre'),
    crm: at('crm'),
    cal: at('calendario'),
    chk: at('checkout'),
    xls: at('excel'),
    wa: at('grupo'),
    whats: at('whatsapp'),
    ads: at('anuncios'),
    meta: at('meta'),
    anuncio: at('anuncio'),
    no2: at('no', 1),
    vendio: at('vendió'),
    venta: at('venta'),
    no3: at('no', 2),
    cobro: at('cobró'),
    vendes: at('vendes'),
    ment: at('mentorías'),
    prog: at('programas'),
    info: at('infoproductos'),
    llam: at('llamada'),
    web: at('webinars'),
    vsl: at('vsl'),
    ninguna: at('ninguna'),
    para: at('para'),
    eres: at('eres'),
    tuYo: at('tú', 2),
    copias: at('copias'),
    pegas: at('pegas'),
    hoy: at('hoy'),
    eres2: at('eres', 1),
    tuFin: at('tú', 3),
  }
  /** Cuadro en que la cámara sale hacia cada ventana (llega con su palabra) y en que la deja. */
  const GO = [t.crm - 6, t.cal - 8, t.chk - 8, t.xls - 8, t.wa - 8, t.ads - 8]
  const tOpen = t.meta - 6
  const LEAVE = [...GO.slice(1), tOpen]
  /** Cuadro en que se enciende cada ventana. */
  const LIT = TOOLS.map((_, i) => t.seis + i * 7)
  const tSell = t.vendes - 5
  /** Las tarjetas de las dos parejas vuelven a su fila. */
  const tOut1 = t.venta - 8
  const tOut2 = tSell - 1
  /** Las fichas salen hacia las ventanas. */
  const tDock = t.ninguna - 6
  /** Las ventanas vuelven a rodear al cursor. */
  const tBack = t.eres + 3
  const tCopy = t.copias + 2
  const tPaste = t.pegas

  /* Las ventanas en el mundo */
  /** Cuánto está al frente cada ventana durante el recorrido. */
  const hero = TOOLS.map((_, i) => ease(frame, GO[i] + 3, 14) * (1 - ease(frame, LEAVE[i], 10)))
  const spread = seq(frame, 1, [[tSell, 26, SPREAD_SELL], [tBack, 26, SPREAD_COPY]])
  /** El paso al arco final, por ventana: el Excel sube antes de que el WhatsApp cruce a su sitio (no se montan). */
  const arcs = TOOLS.map((_, i) => ease(frame, t.hoy + (i === 4 ? 5 : 0), i === 3 || i === 4 ? 22 : 24))
  /** Portada: cuánto le queda a cada ventana de su sitio en el muro curvo (vuelve a la retícula al encenderse). */
  const cover = TOOLS.map((_, i) => 1 - ease(frame, LIT[i], 20))
  const poseAt = (i: number, sp: number, ar: number, pull = 0) => {
    const tool = TOOLS[i]
    const g: Pt = [tool.col * CX + pull, tool.row * (RY / 2) * sp]
    const a: Pt = [(tool.arc[0] - W / 2) / Z_WIDE, (tool.arc[1] - H / 2) / Z_WIDE]
    return { x: mix(g[0], a[0], ar), y: mix(g[1], a[1], ar), s: mix(1, S_ARC, ar) }
  }
  // Las vecinas de la que está al frente se le arriman un poco: asoman por los bordes del cuadro.
  const poses = TOOLS.map((tool, i) => {
    let pull = 0
    TOOLS.forEach((other, j) => {
      if (j !== i && other.row === tool.row && Math.abs(other.col - tool.col) === 1) pull += hero[j] * (other.col - tool.col) * 120
    })
    const pose = poseAt(i, spread, arcs[i], pull)
    const cv = COVER(tool.col)
    return { x: pose.x * mix(1, cv.k, cover[i]), y: pose.y * mix(1, cv.ky, cover[i]), s: pose.s * mix(1, cv.s, cover[i]) }
  })
  const home = (i: number): Pt => [TOOLS[i].col * CX, TOOLS[i].row * (RY / 2)]

  /* La cámara */
  const wide: Pt = [W / 2, H / 2]
  const keys: CamKey[] = [
    { f: 0, d: 0, w: [0, 0], s: wide, z: 0.408 },
    { f: 0, d: t.tu - 4, w: [0, 0], s: wide, z: 0.42, lin: true },
    // El abanico se hace a un lado y baja: deja sitio al titular.
    { f: t.tu - 6, d: 28, w: [0, 0], s: [1262, 742], z: 0.27 },
    { f: t.tu + 22, d: GO[0] - (t.tu + 22), w: [0, 0], s: [1250, 736], z: 0.278, lin: true },
    // El recorrido: una ventana por palabra.
    ...GO.map((f, i): CamKey => ({ f, d: i === 0 ? 20 : 18, w: home(i), s: [W / 2 + SHOT[i].dx, SHOT[i].y], z: SHOT[i].z })),
    { f: tOpen, d: 20, w: [0, 0], s: wide, z: Z_WIDE },
    // Las dos parejas: la columna izquierda y luego la derecha.
    { f: t.anuncio - 4, d: 22, w: [-CX, 0], s: [440, 566], z: 0.44 },
    { f: t.anuncio + 18, d: 34, w: [-CX, 0], s: [440, 566], z: 0.45, lin: true },
    { f: t.venta - 4, d: 24, w: [CX, 0], s: [1480, 566], z: 0.44 },
    { f: t.venta + 20, d: 34, w: [CX, 0], s: [1480, 566], z: 0.45, lin: true },
    // Retroceden.
    { f: tSell, d: 26, w: [0, 0], s: [W / 2, 556], z: 0.262 },
    { f: tSell + 26, d: tBack - tSell - 26, w: [0, 0], s: [W / 2, 556], z: 0.28, lin: true },
    { f: tBack, d: 26, w: [0, 0], s: wide, z: Z_WIDE },
    // El plano final deriva hacia dentro, despacio.
    { f: t.hoy + 20, d: 90, w: [0, 0], s: wide, z: 0.406, lin: true },
  ]
  const cam = camAt(frame, keys)
  /** La cámara quieta del tramo de copiar y pegar: con ella se fijan las paradas del cursor. */
  const camStill: Cam = { x: 0, y: 0, z: Z_WIDE }
  const P = (x: number, y: number) => toScreen(cam, x, y)
  /** Un punto de la ventana `i` (en px de la ventana, barra incluida) en pantalla. */
  const onWin = (i: number, lx: number, ly: number, c: Cam = cam, pose = poses[i]): Pt => toScreen(c, pose.x + (lx - DW / 2) * pose.s, pose.y + (ly - DH / 2) * pose.s)
  /** Escala en pantalla de la ventana `i`. */
  const sc = (i: number) => cam.z * poses[i].s

  /* Luz */
  const dims = TOOLS.map((_, i) => {
    const order = [0, 1, 2, 5, 4, 3].indexOf(i)
    const steps: [number, number, number][] = [
      [LIT[i], 12, 0],
      [GO[0] - 2, 14, i === 0 ? 0 : 0.5],
      ...(i > 0 ? ([[GO[i] - 2, 12, 0]] as [number, number, number][]) : []),
      [LEAVE[i], 12, i === 5 ? 0 : 0.5],
      [tOpen + 1, 16, 0],
      [t.anuncio - 4, 16, i === 5 || i === 0 ? 0 : 0.84],
      [t.venta - 4, 18, i === 3 || i === 2 ? 0 : 0.84],
      // Casi apagadas mientras mandan las fichas; en «ninguna» cada una amaga con encenderse cuando le llega su ficha y se apaga.
      [tSell, 20, 0.85],
      [tDock + 2 + order * 2, 8, 0.5],
      [tDock + 11 + order * 2, 14, 0.9],
      // A media luz mientras el cursor se presenta; se encienden cuando empieza a trabajar.
      [tBack, 20, 0.45],
      [tCopy - 8, 10, 0.08],
      [t.hoy, 20, 0.2],
    ]
    // Portada: apagadas de verdad, salvo el calendario, donde descansa el cursor: es la fuente de luz.
    return seq(frame, i === 1 ? 0.1 : 0.9, steps)
  })
  /** En cada pareja, las cuatro que no actúan casi desaparecen: la tarjeta flota sobre negro limpio. */
  const pair1 = ease(frame, t.anuncio - 4, 16) * (1 - ease(frame, t.venta - 4, 18))
  const pair2 = ease(frame, t.venta - 4, 18) * (1 - ease(frame, tSell, 18))
  const off = TOOLS.map((_, i) => (i === 5 || i === 0 ? 0 : pair1) + (i === 3 || i === 2 ? 0 : pair2))
  /** Mientras mandan las fichas, los seis logos quedan a todo color sobre las ventanas apagadas. */
  const sellP = ease(frame, tSell, 20) * (1 - ease(frame, tBack, 16))
  /**
   * Opacidad de cada ventana (el `dim` del kit no baja de un gris medio): en la portada las apagadas quedan en penumbra,
   * en las parejas las que no actúan desaparecen del todo y, mientras mandan las fichas, retroceden por debajo del vidrio
   * de delante (en «ninguna» cada una amaga con volver).
   */
  const winOp = TOOLS.map((_, i) => {
    const order = [0, 1, 2, 5, 4, 3].indexOf(i)
    const coverK = i === 1 ? 1 : mix(0.55, 1, ease(frame, LIT[i], 12))
    const feint = ease(frame, tDock + 2 + order * 2, 8) * (1 - ease(frame, tDock + 11 + order * 2, 14))
    return coverK * (1 - Math.min(1, off[i])) * mix(1, mix(0.55, 0.8, feint), sellP)
  })
  /** Giro de cada ventana. Al frente se endereza; en las parejas y al final, a medias. */
  const tilts = TOOLS.map((tool, i) => {
    const actor = (i === 5 || i === 0 ? ease(frame, t.anuncio - 4, 18) * (1 - ease(frame, t.venta - 4, 14)) : 0) + (i === 3 || i === 2 ? ease(frame, t.venta - 4, 18) * (1 - ease(frame, tSell, 14)) : 0)
    // En el recorrido las laterales guardan unos 5° de giro: con su detalle levantado, dan paralaje.
    const flat = Math.max(0.75 * hero[i], 0.55 * actor, 0.3 * arcs[i], 0.35 * ease(frame, LIT[i], 20) * (1 - ease(frame, GO[0], 10)))
    const k = 1 - flat
    return { rx: tool.tilt[0] * k + Math.sin(frame / 50 + i) * 0.4, ry: tool.tilt[1] * k + Math.sin(frame / 43 + i * 1.7) * 0.7, rz: tool.tilt[2] * k }
  })
  /** Un punto de la ventana `i` (px de la ventana, `lz` px por delante) en pantalla, con su giro y su perspectiva: lo mismo que hace `Tilt`. */
  const proj = (i: number, lx: number, ly: number, lz = 0): Pt => {
    const rad = Math.PI / 180
    const { rx, ry, rz } = tilts[i]
    let x = lx - DW / 2
    let y = ly - DH / 2
    let z = lz
    ;[x, y] = [x * Math.cos(rz * rad) - y * Math.sin(rz * rad), x * Math.sin(rz * rad) + y * Math.cos(rz * rad)]
    ;[y, z] = [y * Math.cos(rx * rad) - z * Math.sin(rx * rad), y * Math.sin(rx * rad) + z * Math.cos(rx * rad)]
    ;[x, z] = [x * Math.cos(ry * rad) + z * Math.sin(ry * rad), -x * Math.sin(ry * rad) + z * Math.cos(ry * rad)]
    const k = PERSP / (PERSP - z)
    return toScreen(cam, poses[i].x + x * poses[i].s * k, poses[i].y + y * poses[i].s * k)
  }
  const stage: { tone: StageTone; prev: StageTone; mix: number; light: number } =
    frame < t.no
      ? { tone: 'neutral', prev: 'neutral', mix: 1, light: 1 }
      : frame < GO[0]
        ? { tone: 'tension', prev: 'neutral', mix: ease(frame, t.no + 4, 22), light: 1 }
        : frame < t.no2 - 4
          ? { tone: 'neutral', prev: 'tension', mix: ease(frame, GO[0], 18), light: 1 }
          : frame < tSell
            ? { tone: 'tension', prev: 'neutral', mix: ease(frame, t.no2 + 4, 20), light: 1 }
            : frame < t.ninguna
              ? { tone: 'neutral', prev: 'tension', mix: ease(frame, tSell, 22), light: 0.9 }
              : { tone: 'tension', prev: 'neutral', mix: ease(frame, t.ninguna, 24), light: 0.8 + 0.2 * (1 - ease(frame, t.tuFin, 40)) * (frame >= t.tuFin ? 1 : 0) + 0.06 * ease(frame, t.hoy, 30) }

  /* El cursor del acto final */
  const stillPose = (i: number) => poseAt(i, SPREAD_COPY, 0)
  const stop = (i: number, lx: number, ly: number): Pt => onWin(i, lx, ly, camStill, stillPose(i))
  /** Dónde copia y dónde pega en cada viaje: [ventana, x, y] en px de la ventana. */
  const TRIPS: { a: [number, number, number]; b: [number, number, number]; copy: number; paste: number; travel: number }[] = [
    { a: [0, 660, BAR + 104 + 350], b: [3, XLS.gutter + 350, BAR + XLS.head + 4 * XLS.row + 50], copy: tCopy, paste: tPaste, travel: 20 },
    { a: [1, CAL.gutter + 4 * CAL.col + 93, BAR + CAL.top + CAL.head + 3 * CAL.row + 59], b: [4, 420, DH - 74], copy: tPaste + 8, paste: tPaste + 15, travel: 7 },
    { a: [5, 560, BAR + ADS_TOP + ADS_ROW * 1.5], b: [2, 540, BAR + 141], copy: tPaste + 21, paste: tPaste + 26, travel: 5 },
  ]
  const tNode = t.hoy + 13
  const stops: PointerStop[] = [{ at: t.eres + 9, x: W / 2 - 110, y: 492 }]
  TRIPS.forEach((trip, k) => {
    const [ax, ay] = stop(...trip.a)
    const [bx, by] = stop(...trip.b)
    stops.push({ at: trip.copy, x: ax, y: ay, click: true, travel: k === 0 ? 16 : trip.copy - TRIPS[k - 1].paste - 1 })
    stops.push({ at: trip.paste, x: bx, y: by, click: k < 2, travel: trip.travel })
  })
  stops.push({ at: tNode, x: NODE[0], y: NODE[1], travel: 13 })
  const tip = pointerPos(stops, frame)
  const doing = (() => {
    // El rótulo cambia solo con el primer viaje; en los rápidos se queda en «PEGAR» (cuatro cambios en 18 cuadros se leían como parpadeo).
    let label = 'TÚ'
    if (frame >= TRIPS[0].copy) label = 'COPIAR'
    if (frame >= TRIPS[0].paste) label = 'PEGAR'
    return frame >= t.hoy + 4 ? 'TÚ' : label
  })()
  const labelIn = ease(frame, t.tuYo - 2, 10)

  /* Los trazos de copiar y pegar: cada uno es el camino del cursor; al final se tensan hacia el nodo. */
  const tense = ease(frame, t.hoy, 22)
  /** El borde de la ventana `i` que mira al nodo (8 px fuera del marco): ahí terminan los trazos al tensarse, sobre negro. */
  const rim = (i: number): Pt => {
    const c = P(poses[i].x, poses[i].y)
    const dx = NODE[0] - c[0]
    const dy = NODE[1] - c[1]
    const q = Math.min(((DW / 2) * sc(i)) / Math.max(1, Math.abs(dx)), ((DH / 2) * sc(i)) / Math.max(1, Math.abs(dy)))
    const len = Math.hypot(dx, dy) || 1
    return [c[0] + dx * q + (dx / len) * 8, c[1] + dy * q + (dy / len) * 8]
  }
  const traces = TRIPS.map((trip, k) => {
    if (frame < trip.copy) return null
    const A = mixPt(onWin(...trip.a), rim(trip.a[0]), tense)
    const B = mixPt(onWin(...trip.b), rim(trip.b[0]), tense)
    const dx = B[0] - A[0]
    const dy = B[1] - A[1]
    const side = 0.1 * (dx >= 0 ? 1 : -1)
    const ctrl: Pt = [(A[0] + B[0]) / 2 + dy * side, (A[1] + B[1]) / 2 - dx * side]
    const bez = (q: number): Pt => [(1 - q) ** 2 * A[0] + 2 * (1 - q) * q * ctrl[0] + q * q * B[0], (1 - q) ** 2 * A[1] + 2 * (1 - q) * q * ctrl[1] + q * q * B[1]]
    const t0 = trip.paste - trip.travel
    const q = interpolate(frame, [t0, trip.paste - 3], [0, 1], { ...clamp, easing: Easing.bezier(0.3, 0, 0.1, 1) })
    if (q < 1) {
      const c = mixPt(A, ctrl, q)
      const e = bez(q)
      return { k, d: `M${A[0]},${A[1]} Q${c[0]},${c[1]} ${e[0]},${e[1]}`, A, B: null as Pt | null, M: null as Pt | null }
    }
    // Entero: dos tramos que se parten en el punto medio; al tensarse, ese punto se va al nodo y los tramos se enderezan.
    const M = mixPt(bez(0.5), NODE, tense)
    const c1 = mixPt(mixPt(A, ctrl, 0.5), mixPt(A, NODE, 0.5), tense)
    const c2 = mixPt(mixPt(ctrl, B, 0.5), mixPt(NODE, B, 0.5), tense)
    return { k, d: `M${A[0]},${A[1]} Q${c1[0]},${c1[1]} ${M[0]},${M[1]} Q${c2[0]},${c2[1]} ${B[0]},${B[1]}`, A, B, M }
  })

  /* Tarjetas de las dos parejas */
  const adSrc = onWin(5, 36, BAR + ADS_TOP)
  const saleSrc = onWin(3, XLS.gutter, BAR + XLS.head + XLS.row)
  const CARD1 = { x: 1010, y: 368 }
  const CARD2 = { x: 170, y: 368 }
  const crmEdge = onWin(0, DW - 6, DH / 2)
  const payEdge = onWin(2, 6, DH / 2)

  /* Nodo final */
  const nodeIn = ease(frame, tNode - 2, 14)
  const beat = (frame - tNode) % 40
  const hit = frame >= t.tuFin ? 1 - ease(frame, t.tuFin, 30) : 0

  /** La cámara se lanza al CRM y se lleva por delante el titular, el rótulo y el contador. */
  const fly = ease(frame, GO[0], 18)
  const visible = (i: number) => {
    if (winOp[i] < 0.02) return false
    const [x, y] = P(poses[i].x, poses[i].y)
    const hw = (DW / 2) * sc(i) + 120
    const hh = (DH / 2) * sc(i) + 160
    return x + hw > 0 && x - hw < W && y + hh > 0 && y - hh < H
  }

  return (
    // Sin `overflow: hidden` aquí: con un recorte por encima de las ventanas 3D, Chromium deja trozos de ventana sin
    // pintar en algunos cuadros (se comprobó renderizando dos veces el mismo tramo y comparando).
    <AbsoluteFill style={{ backgroundColor: C.black, fontFamily: FONT }}>
      {/* Plano 1 · el escenario: se mueve un 5 % de lo que se mueve la cámara. */}
      <AbsoluteFill style={{ transform: `translate(${-cam.x * cam.z * 0.05}px, ${-cam.y * cam.z * 0.05}px) scale(${1.06 + 0.1 * (cam.z - 0.3)})` }}>
        <Stage tone={stage.tone} prev={stage.prev} mix={stage.mix} light={Math.min(1, stage.light)} />
      </AbsoluteFill>
      {/* Portada: la única ventana encendida derrama luz sobre el escenario. */}
      {frame < LIT[5] + 30 && (
        <div style={{ position: 'absolute', left: P(poses[1].x, poses[1].y)[0] - 620, top: P(poses[1].x, poses[1].y)[1] - 430, width: 1240, height: 860, background: 'radial-gradient(ellipse 50% 50% at 50% 50%, rgba(243,241,236,0.13) 0%, rgba(243,241,236,0.05) 44%, rgba(243,241,236,0) 72%)', opacity: 1 - ease(frame, LIT[0], LIT[5] + 30 - LIT[0]) }} />
      )}

      {/* Hilos rotos entre vecinas: por detrás de las ventanas. */}
      {frame >= t.no && frame < t.anuncio + 12 && (
        <AbsoluteFill style={{ opacity: 1 - ease(frame, t.anuncio - 4, 14) }}>
          {RING.map(([i, j], k) => {
            const horiz = TOOLS[i].row === TOOLS[j].row
            const dir = horiz ? Math.sign(TOOLS[j].col - TOOLS[i].col) : Math.sign(TOOLS[j].row - TOOLS[i].row)
            const a = horiz ? onWin(i, DW / 2 + dir * (DW / 2 - 40), DH / 2) : onWin(i, DW / 2, DH / 2 + dir * (DH / 2 - 40))
            const b = horiz ? onWin(j, DW / 2 - dir * (DW / 2 - 40), DH / 2) : onWin(j, DW / 2, DH / 2 - dir * (DH / 2 - 40))
            // En el recorrido solo quedan los laterales: el punto rojo de los que cruzan de fila caería en el borde del cuadro.
            const tour = horiz ? 1 : 1 - Math.max(...hero)
            if (tour < 0.01) return null
            return (
              <AbsoluteFill key={k} style={{ opacity: tour }}>
                <Thread a={a} b={b} from={t.no + k * 2} draw={10} bend={k % 2 ? -0.2 : 0.2} broken period={62} phase={k * 9} />
              </AbsoluteFill>
            )
          })}
        </AbsoluteFill>
      )}

      {/* Plano 2 · el mundo: las seis ventanas. */}
      <div style={{ position: 'absolute', left: 0, top: 0, transformOrigin: '0 0', transform: `translate(${W / 2 - cam.x * cam.z}px, ${H / 2 - cam.y * cam.z}px) scale(${cam.z})` }}>
        {TOOLS.map((tool, i) => {
          if (!visible(i)) return null
          const pose = poses[i]
          const s = sc(i)
          const h = hero[i]
          // Dónde cae la luz de la portada sobre esta ventana, en px de la ventana.
          const sheen = (interpolate(frame, [-12, 36], [-200, 2300]) - (P(pose.x, pose.y)[0] - (DW / 2) * s)) / s
          return (
            <Tilt key={tool.title} rx={tilts[i].rx} ry={tilts[i].ry} rz={tilts[i].rz} z={pose.s} perspective={PERSP} style={{ left: pose.x - DW / 2, top: pose.y - DH / 2, width: DW, height: DH }}>
              {/* Una placa negra detrás: la ventana en penumbra es una pantalla apagada, no un cristal que deja ver el suelo. */}
              {winOp[i] < 0.999 && <div style={{ position: 'absolute', left: 0, top: 0, width: DW, height: DH, borderRadius: 26, backgroundColor: C.black, opacity: 1 - Math.min(1, off[i]) }} />}
              <Window w={DW} h={DH} bar={BAR} r={26} title={tool.title} logo={tool.logo(52)} dim={dims[i]} style={winOp[i] < 0.999 ? { opacity: winOp[i] } : undefined}>
                {i === 0 && <Crm t0={t.crm + 6} />}
                {i === 1 && <Calendar t0={t.cal + 6} />}
                {i === 2 && <Checkout t0={t.chk + 4} />}
                {i === 3 && <Sheet hl={ease(frame, t.venta - 2, 12) * (1 - ease(frame, tOut2 + 2, 10))} pasteAt={tPaste} t0={t.xls - 3} up={h * ease(frame, t.xls - 3, 10) > 0.3} />}
                {i === 4 && <Chat t0={t.wa} hot={h} />}
                {i === 5 && <AdsManager hl={ease(frame, t.anuncio - 2, 12) * (1 - ease(frame, tOut1 + 2, 10))} hover={frame >= t.ads - 2 && frame < tOpen ? Math.min(2, Math.floor((frame - t.ads + 2) / 7)) : -1} />}
                <Marks
                  until={t.hoy + 2}
                  marks={TRIPS.flatMap((trip): MarkT[] => {
                    const m: MarkT[] = []
                    const box = (w: number, x: number, y: number): [number, number, number, number] =>
                      w === 0 ? [16, 104 + 288, DW - 32, 124] : w === 1 ? [CAL.gutter + 4 * CAL.col, CAL.top + CAL.head + 3 * CAL.row, CAL.col, CAL.row] : w === 2 ? [476, 83, 588, 116] : w === 3 ? [XLS.gutter, XLS.head + 4 * XLS.row, XLS.cols[0], XLS.row] : w === 4 ? [24, DH - BAR - 140, 760, 124] : [16, ADS_TOP + ADS_ROW + 6, DW - 32, ADS_ROW - 12]
                    if (trip.a[0] === i) {
                      const [x, y, w, h] = box(i, trip.a[1], trip.a[2])
                      m.push({ at: trip.copy, x, y, w, h })
                    }
                    if (trip.b[0] === i) {
                      const [x, y, w, h] = box(i, trip.b[1], trip.b[2])
                      m.push({ at: trip.paste, x, y, w, h, paste: true })
                    }
                    return m
                  })}
                />
              </Window>
              {/* Portada: una luz recorre el muro de ventanas apagadas, de izquierda a derecha. */}
              {sheen > -320 / s && sheen < DW + 320 / s && frame < t.seis && (
                <div style={{ position: 'absolute', left: 0, top: 0, width: DW, height: DH, borderRadius: 26, overflow: 'hidden' }}>
                  <div style={{ position: 'absolute', top: -60, bottom: -60, left: sheen - 330, width: 660, background: 'linear-gradient(102deg, rgba(255,255,255,0) 26%, rgba(255,255,255,0.08) 42%, rgba(255,255,255,0.22) 50%, rgba(255,255,255,0.08) 58%, rgba(255,255,255,0) 74%)' }} />
                </div>
              )}
              {/* El destello de encendido, a grosor de pantalla aunque la ventana esté lejos. */}
              {frame >= LIT[i] && frame <= LIT[i] + 36 && (
                <div style={{ position: 'absolute', left: 0, top: 0, width: (DW * s) / 0.6, height: (DH * s) / 0.6, transformOrigin: '0 0', transform: `scale(${0.6 / s})` }}>
                  <Beam w={(DW * s) / 0.6} h={(DH * s) / 0.6} r={(26 * s) / 0.6} grow={2} from={LIT[i]} frames={34} start={0.1 * i} />
                </div>
              )}
              {/* Al frente, el detalle de cada ventana se levanta con su microacción. */}
              {h > 0.01 && i === 0 && (
                <Lift x={30} y={BAR + 104 + 8} w={DW - 60} h={124} grow={1.14} p={h * ease(frame, t.crm + 14, 10)} style={{ backgroundColor: '#fff', display: 'flex', alignItems: 'center', gap: 28, padding: '0 10px' }}>
                  <span style={{ flex: 'none', width: 84, height: 84, borderRadius: '50%', backgroundColor: C.ivory, border: `1px solid ${C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', ...mono(30) }}>AQ</span>
                  <span style={sans(50)}>Andrea Q.</span>
                  <span style={{ marginLeft: 'auto', ...mono(28, INK.mid), letterSpacing: '0.08em', padding: '14px 24px', borderRadius: 999, backgroundColor: C.ivory, border: `1px solid ${C.line}` }}>NUEVO</span>
                </Lift>
              )}
              {h > 0.01 && i === 1 && (
                <Lift x={CAL.gutter + 4 * CAL.col + 8} y={BAR + CAL.top + CAL.head + 3 * CAL.row + 8} w={CAL.col - 16} h={CAL.row - 16} r={14} grow={1.9} origin="100% 100%" solid p={h * ease(frame, t.cal + 8, 10)} style={{ backgroundColor: C.ink, display: 'flex', alignItems: 'center', padding: '0 16px', ...sans(SLOT_FONT, '#fff') }}>
                  {BOOKED}
                </Lift>
              )}
              {h > 0.01 && i === 2 && (
                <Lift x={440 + 44} y={DH - 44 - 116} w={DW - 440 - 88} h={116} r={18} grow={1.22} origin="100% 50%" solid p={h * ease(frame, t.chk + 6, 12)} style={{ backgroundColor: C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', ...sans(46, '#fff') }}>
                  Pagar $4,000
                </Lift>
              )}
              {h > 0.01 && i === 3 && (() => {
                const st = sheetState(frame, t.xls - 3)
                const e = ease(frame, st.tDone, 8)
                const text = st.done ? '' : st.typing.slice(0, st.typed)
                return (
                  <Lift x={mix(XLS.gutter + XLS.cols[0], XLS.gutter + XLS.cols[0] + XLS.cols[1], e)} y={mix(BAR + XLS.head + 3 * XLS.row, BAR + XLS.head + XLS.row, e)} w={mix(XLS.cols[1], XLS.cols[2], e)} h={XLS.row} r={0} grow={mix(1.26, 1.2, e)} origin={`${mix(12, 125, e)}% 50%`} p={h * ease(frame, t.xls - 3, 10)} style={{ backgroundColor: '#fff', border: `5px solid ${C.ink}`, display: 'flex', alignItems: 'center', padding: '0 19px', ...mono(40, INK.strong) }}>
                    {text}
                    {(st.caret || (!st.done && st.typed > 0)) && <span style={{ width: 4, height: 48, marginLeft: text ? 3 : 0, backgroundColor: C.ink }} />}
                  </Lift>
                )
              })()}
              {h > 0.01 && i === 4 && (() => {
                const st = chatState(frame, t.wa)
                return (
                  <Lift x={BADGE.x} y={BADGE.y} w={BADGE.w} h={BADGE.h} r={34} lift={84} grow={1.5} origin="72% 50%" p={h * ease(frame, t.wa, 10)}>
                    <Badge n={st.n} pop={st.pop} hot={1} />
                  </Lift>
                )
              })()}
              {h > 0.01 && i === 5 && (() => {
                // La columna vacía se levanta, se ensancha hacia fuera de la ventana y su letra crece: es lo que hay que leer.
                const p = h * ease(frame, t.ads + 2, 10)
                return (
                  <Lift x={mix(942, 952, p)} y={BAR + 88 + 6} w={mix(128, 214, p)} h={56 + ADS_ROW * 3 - 12} r={14} lift={70} p={p} style={{ backgroundColor: '#fff', border: `1px solid ${C.line}` }}>
                    <div style={{ height: 50, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', paddingRight: mix(5, 22, p), ...mono(mix(25, 40, p), INK.strong) }}>Ventas</div>
                    {ADS.map(([name]) => (
                      <div key={name} style={{ height: ADS_ROW, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', paddingRight: mix(5, 22, p), borderTop: `1px solid ${C.line}`, ...mono(mix(36, 56, p), INK.soft) }}>—</div>
                    ))}
                  </Lift>
                )
              })()}
            </Tilt>
          )
        })}
      </div>
      {/* Las fichas de logo: en el plano de delante, todas del mismo tamaño, sobre la esquina de su ventana (con su giro). */}
      {TOOLS.map((tool, i) => {
        const s = sc(i)
        // No se transparentan sobre la ventana: se oscurecen con ella (y se van con ella en las parejas).
        const tile = interpolate(s, [0.5, 0.72], [1, 0], clamp) * (frame >= LIT[i] ? ease(frame, LIT[i] + 2, 12) : 0) * (1 - Math.min(1, off[i]))
        if (tile <= 0.01) return null
        const tileDark = 0.72 * dims[i] * (1 - sellP)
        const [x, y] = proj(i, -30, -34, 110)
        return (
          <div key={tool.title} style={{ position: 'absolute', left: x - TILE / 2, top: y - TILE / 2, width: TILE, height: TILE, display: 'flex', opacity: tile, transform: `scale(${0.8 + 0.2 * Math.min(1, tile * 1.4)})` }}>
            <LogoTile size={TILE}>{tool.logo(TILE * 0.62)}</LogoTile>
            {tileDark > 0.01 && <span style={{ position: 'absolute', left: 0, top: 0, width: TILE, height: TILE, borderRadius: TILE * 0.24, backgroundColor: C.black, opacity: tileDark }} />}
          </div>
        )
      })}

      {/* Hilos de las dos parejas: del dato que se desprendió a la ventana que debería saberlo. */}
      {frame >= t.no2 - 4 && frame < tOut1 + 8 && (
        <AbsoluteFill style={{ opacity: 1 - ease(frame, tOut1 - 2, 8) }}>
          <Thread a={[CARD1.x + 6, CARD1.y + 96]} b={crmEdge} from={t.no2 - 4} draw={14} bend={-0.14} broken period={46} />
        </AbsoluteFill>
      )}
      {frame >= t.no3 - 4 && frame < tOut2 + 8 && (
        <AbsoluteFill style={{ opacity: 1 - ease(frame, tOut2 - 2, 8) }}>
          <Thread a={[CARD2.x + CARD.w - 6, CARD2.y + 96]} b={payEdge} from={t.no3 - 4} draw={14} bend={0.14} broken period={46} />
        </AbsoluteFill>
      )}

      {/* Trazos de copiar y pegar, y el nodo donde se juntan. */}
      {frame >= tCopy && (
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }}>
          {traces.map(tr => {
            if (!tr) return null
            const flow = tense >= 1 && tr.B && tr.M
            return (
              <g key={tr.k}>
                <path d={tr.d} fill="none" stroke={C.ivory} strokeOpacity={0.14} strokeWidth={10} strokeLinecap="round" />
                <path d={tr.d} fill="none" stroke={C.ivory} strokeOpacity={0.62} strokeWidth={3} strokeLinecap="round" />
                {/* Ya tensos, un pulso baja de cada ventana al nodo. */}
                {flow &&
                  [tr.A, tr.B as Pt].map((from, n) => {
                    const head = (((frame - t.hoy - 22 + tr.k * 9 + n * 17) % 48) / 30) * 1.12
                    if (head > 1.12) return null
                    const d = `M${from[0]},${from[1]} L${(tr.M as Pt)[0]},${(tr.M as Pt)[1]}`
                    const s0 = Math.max(0, head - 0.12)
                    const s1 = Math.min(1, head)
                    return <path key={n} d={d} pathLength={1} fill="none" stroke={C.ivory} strokeWidth={4} strokeLinecap="round" strokeDasharray={`${Math.max(0, s1 - s0)} 3`} strokeDashoffset={-s0} />
                  })}
                <circle cx={tr.A[0]} cy={tr.A[1]} r={7} fill={C.ivory} />
                {tr.B && <circle cx={tr.B[0]} cy={tr.B[1]} r={7} fill={C.ivory} />}
              </g>
            )
          })}
        </svg>
      )}
      {nodeIn > 0 && (
        <div style={{ position: 'absolute', left: NODE[0], top: NODE[1], width: 0, height: 0 }}>
          <div style={{ position: 'absolute', left: -150, top: -150, width: 300, height: 300, borderRadius: '50%', background: `radial-gradient(circle, rgba(243,241,236,${(0.2 + 0.08 * Math.sin(frame / 6.4) + 0.2 * hit) * nodeIn}) 0%, rgba(243,241,236,0) 68%)` }} />
          {[0, 20].map(off => {
            const b = (((beat + off) % 40) + 40) % 40
            const r = 14 + 70 * Easing.out(Easing.cubic)(b / 40)
            return <div key={off} style={{ position: 'absolute', left: -r, top: -r, width: r * 2, height: r * 2, boxSizing: 'border-box', borderRadius: '50%', border: `2px solid ${C.ivory}`, opacity: 0.34 * (1 - b / 40) * nodeIn }} />
          })}
          {hit > 0 && <div style={{ position: 'absolute', left: -(20 + 150 * (1 - hit)), top: -(20 + 150 * (1 - hit)), width: (20 + 150 * (1 - hit)) * 2, height: (20 + 150 * (1 - hit)) * 2, boxSizing: 'border-box', borderRadius: '50%', border: `3px solid ${C.ivory}`, opacity: 0.5 * hit }} />}
          <div style={{ position: 'absolute', left: -12, top: -12, width: 24, height: 24, borderRadius: '50%', backgroundColor: C.ivory, transform: `scale(${nodeIn * (1 + 0.5 * hit)})` }} />
        </div>
      )}

      {/* Plano 3 · lo que flota delante. */}

      {/* Rótulo de la ventana que está al frente. */}
      {TOOLS.map((tool, i) => {
        // Alineado con el borde izquierdo de la ventana y 18 px por encima; mientras la cámara viaja, se adelanta un poco (paralaje).
        const [x, y] = onWin(i, 0, 0)
        const rest = W / 2 + SHOT[i].dx - (DW / 2) * SHOT[i].z
        return <Tag key={tool.tag} n={i + 1} label={tool.tag} p={hero[i]} x={x + (x - rest) * 0.1} y={y - 104} />
      })}

      {/* Portada y escenas 1 y 2: rótulo, titular y contador. */}
      {frame < GO[0] + 12 && (
        <div style={{ position: 'absolute', left: 0, top: 0, width: W, height: H, transformOrigin: '830px 610px', transform: `scale(${1 + 1.3 * fly})`, opacity: 1 - Math.min(1, fly * 1.7) }}>
          <Kicker from={-30} style={{ position: 'absolute', left: GRID.marginX, top: GRID.marginY }}>
            Tu negocio · hoy
          </Kicker>
          <Title lines={['Tu negocio vive en', 'seis herramientas.']} from={[t.tu - 1, t.seis - 2]} out={t.y - 6} size={96} style={{ position: 'absolute', left: GRID.marginX, top: 150 }} />
          <Title lines={['Y no se hablan', 'entre sí.']} from={[t.no + 1, t.entre - 3]} size={96} accent={['no', 'se', 'hablan']} style={{ position: 'absolute', left: GRID.marginX, top: 150 }} />
          {frame >= LIT[0] && (
            <div style={{ position: 'absolute', left: GRID.marginX, top: 640 }}>
              <div style={{ ...mono(190, C.ivory), lineHeight: 1 }}>
                {(() => {
                  const n = LIT.filter(f => frame >= f).length
                  if (n > 1) return <Roll key={n} text={String(n)} start={String(n - 1)} turns={0} from={LIT[n - 1]} frames={7} />
                  // El primero nace ya en «1»: sube por la ranura desde abajo, como los siguientes, pero sin rodar antes por el 9 y el 0.
                  const p = interpolate(frame, [LIT[0], LIT[0] + 8], [0, 1], { ...clamp, easing: Easing.out(Easing.exp) })
                  const mask = p < 1 ? 'linear-gradient(to bottom, transparent 0%, #000 14%, #000 86%, transparent 100%)' : undefined
                  return (
                    <span key="a" style={{ display: 'inline-flex', height: '1em', overflow: 'hidden', verticalAlign: 'top', maskImage: mask, WebkitMaskImage: mask }}>
                      <span style={{ display: 'inline-flex', transform: `translateY(${1 - p}em)` }}>
                        <Roll text="1" start="1" turns={0} from={LIT[0]} />
                      </span>
                    </span>
                  )
                })()}
              </div>
              <div style={{ ...mono(44, PAPER.soft), letterSpacing: '0.14em', marginTop: 20, opacity: ease(frame, LIT[0], 12) }}>HERRAMIENTAS</div>
            </div>
          )}
        </div>
      )}

      {/* Escena 6: el anuncio. */}
      <DataCard x={CARD1.x} y={CARD1.y} src={[adSrc[0], adSrc[1], (DW - 72) * sc(5)]} from={t.anuncio} out={tOut1} logo={<MetaLogo size={42} />} kind="Anuncio" field="Vendido" flashAt={t.vendio}>
        <div style={{ flex: 'none', width: 204, height: 150, borderRadius: 16, overflow: 'hidden' }}>
          <AdArt v={0} text={false} />
        </div>
        <div style={{ ...sans(60, '#fff'), lineHeight: 1.06, whiteSpace: 'normal' }}>
          Escalar
          <br />
          sin caos
        </div>
      </DataCard>
      {/* Escena 7: la venta. */}
      <DataCard x={CARD2.x} y={CARD2.y} src={[saleSrc[0], saleSrc[1], (DW - XLS.gutter) * sc(3)]} from={t.venta} out={tOut2} logo={<ExcelLogo size={42} />} kind="Venta" field="Cobrado" flashAt={t.cobro}>
        <div>
          <div style={sans(64, '#fff')}>Carla P.</div>
          <div style={{ ...mono(44, PAPER.mid), marginTop: 14 }}>Mentoría · $4,000</div>
        </div>
      </DataCard>

      {/* Escenas 8 a 10: qué vendes (tres fichas de texto) y cómo (tres losetas con icono). En «ninguna», cada una sale hacia su ventana y muere en su borde. */}
      {frame >= tSell && frame < tDock + 26 &&
        (() => {
          const tWord = [[t.ment, t.prog, t.info], [t.llam, t.web, t.vsl]]
          /** La fila 2 entra entera un poco antes de «llamada», con sus iconos a media luz; en ese momento la fila 1 sube a su sitio. */
          const tRow2 = t.llam - 10
          // Fila 1: cada ficha llega con su palabra y la fila se recentra (las que ya estaban se corren a la izquierda).
          const q = [0, 1, 2].map(k => ease(frame, tWord[0][k] - 4, 18))
          const total = q.reduce((sum, v, k) => sum + v * (CHIP_W[0][k] + (k > 0 ? CHIP_GAP[0] : 0)), 0)
          const left1 = [0, 1, 2].map(k => (W - total) / 2 + [0, 1, 2].slice(0, k).reduce((sum, j) => sum + q[j] * CHIP_W[0][j] + q[j + 1] * CHIP_GAP[0], 0))
          const y1 = mix(CHIP_SOLO, CHIP_Y[0], ease(frame, tRow2, 20))
          return (
            // El plano de delante crece un poco más que las ventanas: deriva con paralaje durante todo el tramo.
            <div style={{ position: 'absolute', left: 0, top: 0, width: W, height: H, transformOrigin: `${W / 2}px 556px`, transform: `scale(${interpolate(frame, [tSell, tDock], [0.97, 1], clamp)})` }}>
              {[0, 1].flatMap(r =>
                [0, 1, 2].map(k => {
                  const n = r * 3 + k
                  const tIn = r === 0 ? tWord[0][k] - 4 : tRow2 + k * 2
                  if (frame < tIn) return null
                  const tLit = r === 0 ? tIn : tWord[r][k] - 2
                  const p = ease(frame, tIn, 16)
                  const lit = ease(frame, tLit, 12)
                  const dock = ease(frame, tDock + n, 16)
                  const gone = ease(frame, tDock + n + 6, 10)
                  if (gone >= 1) return null
                  const w = CHIP_W[r][k]
                  const h = CHIP_H[r]
                  const win = CHIP_TO[r][k]
                  const [wx, wy] = P(poses[win].x, poses[win].y)
                  const k2 = mix(1, 0.46, dock)
                  const x = mix(r === 0 ? left1[k] + w / 2 : chipX(r, k), wx, dock)
                  const y = mix(r === 0 ? y1 : CHIP_Y[1], wy + (r === 0 ? 1 : -1) * ((DH / 2) * sc(win) + 30 + h * 0.23), dock) + (1 - p) * 26
                  return (
                    <Glass key={n} pad={0} r={30} style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.16), 0 10px 24px rgba(0,0,0,0.4)', opacity: Math.min(1, p * 1.5) * (1 - gone), transform: `scale(${k2})` }}>
                      {r === 0 ? (
                        // Fila 1: la palabra sube desde detrás de una máscara mientras la ficha llega.
                        <div style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, overflow: 'hidden', borderRadius: 30, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <span style={{ ...sans(56, '#fff'), opacity: Math.min(1, lit * 2), transform: `translateY(${(1 - lit) * 56}px)` }}>{SELL[k]}</span>
                        </div>
                      ) : (
                        // Fila 2: el icono ya está trazado a media luz; con su palabra se enciende, sube y deja sitio a su rótulo.
                        <>
                          <span style={{ position: 'absolute', left: (w - 88) / 2, top: mix((h - 88) / 2, 22, lit), display: 'flex', opacity: mix(0.3, 1, lit) }}>
                            <LineIcon name={HOW[k][0]} size={88} color={C.ivory} />
                          </span>
                          <span style={{ position: 'absolute', left: 0, right: 0, top: 22 + 88 + 14, textAlign: 'center', ...mono(44, '#fff'), letterSpacing: '0.1em', textTransform: 'uppercase', opacity: ease(frame, tLit + 3, 12), transform: `translateY(${(1 - ease(frame, tLit + 3, 12)) * 12}px)` }}>{HOW[k][1]}</span>
                        </>
                      )}
                      {/* Un solo destello por fila: en la primera pieza de la primera y en la última de la segunda. */}
                      {(r === 0 ? k === 0 : k === 2) && <Beam w={w} h={h} r={30} from={tLit} frames={30} start={0.02} />}
                    </Glass>
                  )
                }),
              )}
            </div>
          )
        })()}
      {frame >= t.ninguna - 4 && frame < t.eres + 14 && (
        <Title align="center" lines={['Ninguna se hizo', 'para cómo vendes tú.']} from={[t.ninguna + 1, t.para - 1]} out={t.eres - 8} size={100} accent={['ninguna']} style={{ position: 'absolute', left: 0, right: 0, top: 448 }} />
      )}

      {/* Escena 13: la tesis. */}
      {frame >= t.hoy - 2 && <Title align="center" lines={['Hoy, el sistema', 'eres tú.']} from={[t.hoy + 6, t.eres2 - 1]} size={104} accent={['tú']} style={{ position: 'absolute', left: 0, right: 0, top: 772 }} />}

      {/* El cursor. En la portada descansa sobre el calendario y viaja con él; al final es «tú». */}
      {frame < GO[0] + 8 && <Pointer from={-12} out={GO[0] - 4} stops={[{ at: -6, x: onWin(1, DW / 2 + 310, DH / 2 + 220)[0], y: onWin(1, DW / 2 + 310, DH / 2 + 220)[1] }]} />}
      {frame >= t.eres + 4 && (
        <>
          {/* Una luz lo sigue mientras se presenta y trabaja: el foco del plano es el cursor. */}
          {frame < t.hoy + 16 && (
            <div style={{ position: 'absolute', left: tip[0] - 340, top: tip[1] - 320, width: 720, height: 720, borderRadius: '50%', background: 'radial-gradient(circle, rgba(243,241,236,0.13) 0%, rgba(243,241,236,0.05) 40%, rgba(243,241,236,0) 70%)', opacity: ease(frame, t.eres + 4, 16) * (1 - ease(frame, t.hoy, 16)) }} />
          )}
          <Pointer from={t.eres + 4} size={2} stops={stops} />
          <div style={{ position: 'absolute', left: tip[0] + 56, top: tip[1] + 24, padding: '8px 20px 5px', borderRadius: '4px 16px 16px 16px', backgroundColor: C.ivory, ...mono(56, C.ink), letterSpacing: '0.1em', opacity: labelIn, transform: `translateX(${(1 - labelIn) * -12}px)` }}>{doing}</div>
        </>
      )}

      {/* Sonido: sobrio, un sonido por gesto. */}
      {LIT.map((f, i) => (
        <Sfx key={f} at={f} name="toque" volume={0.16} pitch={NOTES[i]} />
      ))}
      <Sfx at={t.no + 8} name="error" volume={0.3} />
      <Sfx at={t.no + 18} name="error" volume={0.2} pitch={0.89} />
      <Sfx at={GO[0] + 8} name="barrido-m" volume={0.3} />
      {GO.slice(1).map(f => (
        <Sfx key={f} at={f + 5} name="barrido-s" volume={0.2} />
      ))}
      <Sfx at={t.whats} name="notif" volume={0.18} />
      <Sfx at={tOpen + 7} name="barrido-m" volume={0.24} />
      <Sfx at={t.no2 + 9} name="error" volume={0.3} />
      <Sfx at={t.venta + 5} name="barrido-m" volume={0.24} />
      <Sfx at={t.no3 + 9} name="error" volume={0.3} pitch={0.89} />
      <Sfx at={tSell + 9} name="barrido-m" volume={0.24} />
      <Sfx at={tCopy} name="clic" volume={0.24} />
      <Sfx at={tPaste} name="clic" volume={0.24} pitch={1.122} />
      <Sfx at={tPaste + 3} name="tecleo" volume={0.14} />
      {TRIPS.slice(1).flatMap(trip => [<Sfx key={trip.copy} at={trip.copy} name="clic" volume={0.16} />, <Sfx key={trip.paste} at={trip.paste} name="clic" volume={0.16} pitch={1.122} />])}
      <Sfx at={t.hoy + 7} name="barrido-m" volume={0.3} />
      {/* El remate: un golpe y un grave sobre plano quieto, sin sacudida. */}
      <Sfx at={t.tuFin} name="golpe" volume={0.5} />
      <Sfx at={t.tuFin} name="subcaida" volume={0.7} />
    </AbsoluteFill>
  )
}
