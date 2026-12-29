import type { CSSProperties, ReactNode } from 'react'
import { AbsoluteFill, Easing, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion'

import { Beam, Float, Glass, Kicker, Pointer, Sfx, Stage, Thread, Tilt, Title, clamp, ease as glide, norm, range, useAt, usePress, type BlockProps, type Word } from '../kit'
import { AirtableLogo, CalendlyLogo, ExcelLogo, GoHighLevelLogo, LineIcon, LogoTile, MetaLogo, NotionLogo } from '../logos'
import { C, FONT, GRID, NODES, PAPER, TYPE } from '../theme'

/**
 * C2 · La marca. Un escenario negro, una hoja de papel en medio y otra vez el escenario:
 *  1. Seis herramientas sueltas (ya en el primer cuadro, con hilos que se
 *     intentan y se rompen y un nodo de luz en el centro) se ordenan en
 *     «construimos»; sus curvas convergen en el nodo, que se carga y estalla, y
 *     de ahí se abre el logotipo, grande: el momento de marca. Se sostiene
 *     mientras la voz dice «SellNode» con su luz (halo, barrido sobre las letras,
 *     reflejo en el suelo y un destello que le da una vuelta) y luego se recoge a
 *     la cabecera de su tarjeta. Cada módulo se marca en verde mientras la voz
 *     dice «todo tu negocio… en un solo lugar». La tarjeta se enciende y se abre.
 *  2. Sobre papel: «Hecho por infoproductores, para infoproductores». El símbolo
 *     viaja con la cámara a la escena 3.
 *  3. «El sistema se adapta»: la ficha del símbolo (con su rótulo «El sistema»)
 *     cambia de forma para abrazar cada manera de vender y, en «tú», las tres.
 *     En pantalla solo va la tesis, «El que se adapta a cómo vendes tú». Esa
 *     ficha crece hasta llenar el cuadro: entramos «por dentro».
 *  4. «Te lo muestro por dentro»: la ventana real de la app, inclinada y a marfil
 *     pleno, con el nombre de la vista flotando delante. En «siguiendo» pasa a
 *     telón (un charco de luz arriba a la derecha) y sobre el escenario se dibuja
 *     el camino de una venta con sus siete paradas; el cursor pulsa «Anuncio» y
 *     el trazo corre hasta «Cobro», que llega en verde. De ese nodo (1440, 696)
 *     sale el punto viajero al bloque 3.
 * Sin sacudidas ni filtros de desenfoque: el énfasis es luz, escala y quietud.
 */

const inOut = { ...clamp, easing: Easing.inOut(Easing.cubic) }
const out3 = { ...clamp, easing: Easing.out(Easing.cubic) }
const in3 = { ...clamp, easing: Easing.in(Easing.cubic) }
/** Para lo que viaja de un sitio a otro (el logotipo que se recoge, la hoja que se abre): toma impulso y frena largo. */
const TRAVEL = Easing.bezier(0.45, 0, 0.12, 1)
const bold = (size: number, tracking = size >= 104 ? '-0.045em' : '-0.03em'): CSSProperties => ({ fontSize: size, fontWeight: 700, letterSpacing: tracking })
const DOTS_LIGHT = 'radial-gradient(rgba(21,23,24,0.07) 2px, transparent 2.5px)'
const bez = (a: number, b: number, c: number, d: number, t: number) => (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t * t * c + t ** 3 * d
const mix = (a: number, b: number, t: number) => a + (b - a) * t
/** Un tramo de un trazo con `pathLength={1}`: de la fracción `s` a la `e`. */
const seg = (s: number, e: number) => ({ strokeDasharray: `${Math.max(0, e - s)} 3`, strokeDashoffset: -s })
/** Contorno del color del fondo alrededor de las letras: el subrayado que pasa por detrás salta los descendentes en vez de cruzarlos. */
const skipInk = (bg: string) => [[5, 0], [-5, 0], [0, 5], [0, -5], [4, 4], [-4, 4], [4, -4], [-4, -4]].map(([x, y]) => `${x}px ${y}px 0 ${bg}`).join(', ')

/* ─────────────── Escena 1: medidas ─────────────── */

/**
 * Cada herramienta con el módulo de SellNode que la cubre (el mismo orden del sitio) y dónde flota al abrir:
 * posición, giro en el plano y, para la profundidad, giro en Y y X y distancia a la cámara.
 */
const TOOLS: { label: string; module: string; logo: (s: number) => ReactNode; x: number; y: number; rot: number; ry: number; rx: number; z: number }[] = [
  { label: 'Meta', module: 'Anuncios y tracking', logo: s => <MetaLogo size={s} />, x: 150, y: 404, rot: -5, ry: 16, rx: -4, z: 40 },
  { label: 'GoHighLevel', module: 'CRM de llamadas', logo: s => <GoHighLevelLogo size={s} />, x: 1210, y: 392, rot: 4, ry: -18, rx: 5, z: -60 },
  { label: 'Airtable', module: 'Analítica', logo: s => <AirtableLogo size={s} />, x: 680, y: 556, rot: -3, ry: 7, rx: 6, z: 90 },
  { label: 'Notion', module: 'Entrega de servicio', logo: s => <NotionLogo size={s} />, x: 210, y: 742, rot: 3.5, ry: 14, rx: -6, z: -30 },
  { label: 'Excel', module: 'Finanzas y comisiones', logo: s => <ExcelLogo size={s} />, x: 1250, y: 700, rot: -4, ry: -14, rx: -3, z: 60 },
  { label: 'Calendly', module: 'Calend-Fy', logo: s => <CalendlyLogo size={s} />, x: 730, y: 868, rot: 5, ry: -9, rx: 4, z: -80 },
]
const CHIP = { x: GRID.marginX, w: 520, h: 92, gap: 10, y0: 392 }
const CARD = { x: 1080, w: 720, yc: 693, h: 618, r: 34 }
const CARD_TOP = CARD.yc - CARD.h / 2
const chipY = (i: number) => CHIP.y0 + i * (CHIP.h + CHIP.gap)
const curveAt = (i: number, t: number) => {
  const xa = CHIP.x + CHIP.w
  const y = chipY(i) + CHIP.h / 2
  return { x: bez(xa, xa + 230, CARD.x - 230, CARD.x, t), y: bez(y, y, CARD.yc, CARD.yc, t) }
}
/** El nodo de luz: abre en el centro de la nube de fichas (ahí aterriza el punto viajero de la costura 1 → 2) y se va adonde convergen las curvas. */
const NODE0 = { x: 960, y: 752 }
const HUB = { x: CARD.x, y: CARD.yc }
/** Los hilos entre herramientas vecinas: se intentan y se rompen. `from` negativo: ya está roto al abrir. */
const LINKS: { a: [number, number]; b: [number, number]; from: number; bend: number; phase: number }[] = [
  { a: [640, 446], b: [1240, 440], from: -40, bend: -0.13, phase: 0 },
  { a: [392, 470], b: [436, 770], from: -16, bend: 0.2, phase: 14 },
  { a: [1486, 460], b: [1520, 726], from: 3, bend: -0.2, phase: 30 },
  { a: [1196, 606], b: [1262, 752], from: 12, bend: -0.2, phase: 8 },
]
/** El logotipo: proporción del SVG, tamaño en el momento de marca y tamaño en la cabecera de la tarjeta. */
const LOGO_RATIO = 809.3 / 134.04
const HERO = { w: 1100, x: HUB.x, y: HUB.y }
const HEAD = { h: 62, x: CARD.x + 34, y: CARD_TOP + 32 }
/** La tarjeta flota un poco por delante del plano de fichas y curvas (paralaje). `seen` da dónde cae en el cuadro un punto de ese plano con la cámara de frente. */
const PERSP = 2200
const CARD_Z = 46
const seen = (x: number, y: number) => ({ x: 960 + ((x - 960) * PERSP) / (PERSP - CARD_Z), y: 540 + ((y - 540) * PERSP) / (PERSP - CARD_Z) })

/* ─────────────── Escena 3: medidas ─────────────── */

const MODELS: { text: string; icon: 'call' | 'webinar' | 'play'; x: number; w: number }[] = [
  { text: 'Por llamada', icon: 'call', x: 136, w: 510 },
  { text: 'Con webinars', icon: 'webinar', x: 691, w: 558 },
  { text: 'Con un VSL', icon: 'play', x: 1294, w: 490 },
]
const PILL = { y: 744, h: 132 }
const HUG = 16
type Box = { l: number; r: number; t: number; h: number; rad: number }
/** La ficha del símbolo: pequeña arriba a la derecha mientras se lee «hecho por…» y, al bajar la cámara, más grande y con su rótulo. */
const TILE0: Box = { l: 1500, r: 1800, t: 148, h: 300, rad: 60 }
const TILE: Box = { l: 1460, r: 1800, t: 200, h: 340, rad: 68 }
const hug = (a: number, b = a): Box => ({ l: MODELS[a].x - HUG, r: MODELS[b].x + MODELS[b].w + HUG, t: PILL.y - HUG, h: PILL.h + HUG * 2, rad: 80 })
/** La ficha del sistema: nace como ficha del símbolo y luego abraza VSL, webinars, llamada y, al final, las tres. */
const SHAPES: Box[] = [TILE, hug(2), hug(1), hug(0), hug(0, 2)]

/* ─────────────── Escena 4: la ventana y el camino ─────────────── */

/** La ventana de la app (la captura mide 1680 × 945) y dónde cae su centro en el cuadro. */
const WIN = { w: 1680, h: 945, cx: 1236, cy: 742 }
/** El charco de luz que queda de la ventana cuando es telón: centro y radios (en % de la ventana), núcleo pleno y cuánto se apaga. */
const POOL = { x: 74, y: 0, rx: 60, ry: 25, core: 18, dim: 0.5 }
/** El rótulo de vidrio que flota delante de la ventana, montado sobre su canto de arriba (coordenadas de la ventana). */
const LABEL = { x: 840, y: -66 }
const nodeX = (i: number) => 240 + i * 240
const nodeY = (i: number) => (i % 2 === 0 ? 806 : 696)
const ROAD = (() => {
  const pts: { x: number; y: number; len: number }[] = []
  let len = 0
  for (let s = 0; s < NODES.length - 1; s++) {
    for (let k = s === 0 ? 0 : 1; k <= 32; k++) {
      const t = k / 32
      const x = bez(nodeX(s), nodeX(s) + 120, nodeX(s + 1) - 120, nodeX(s + 1), t)
      const y = bez(nodeY(s), nodeY(s), nodeY(s + 1), nodeY(s + 1), t)
      const last = pts[pts.length - 1]
      if (last) len += Math.hypot(x - last.x, y - last.y)
      pts.push({ x, y, len })
    }
  }
  return { pts, len, d: 'M' + pts.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' L') }
})()
const roadAt = (frac: number) => {
  const target = Math.max(0, Math.min(1, frac)) * ROAD.len
  const k = ROAD.pts.findIndex(p => p.len >= target)
  return ROAD.pts[Math.max(0, k)]
}

/* ─────────────── Texto amarrado a la voz ─────────────── */

const label = (w: Word, i: number, cap?: boolean, clean?: boolean) => {
  const raw = clean ? w.text.replace(/[,:.]+$/, '') : w.text
  return cap && i === 0 ? raw.charAt(0).toUpperCase() + raw.slice(1) : raw
}

/** Cada palabra sube por una ranura cuando la voz la dice. `accent`: las que llevan el color de acento. */
function Rise({ words, style, cap, clean, lead = 2, accent = [], accentColor = C.red }: { words: Word[]; style?: CSSProperties; cap?: boolean; clean?: boolean; lead?: number; accent?: string[]; accentColor?: string }) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const accents = accent.map(norm)
  return (
    <div style={{ display: 'flex', flexWrap: 'nowrap', gap: '0 0.26em', whiteSpace: 'nowrap', ...style }}>
      {words.map((w, i) => {
        const p = glide(frame, Math.round(w.start * fps) - lead, 12)
        return (
          <span key={i} style={{ display: 'inline-block', overflow: 'hidden', padding: '0.06em 0.05em 0.2em', margin: '-0.06em -0.05em -0.2em' }}>
            <span style={{ display: 'inline-block', transform: `translateY(${(1 - p) * 125}%)`, color: accents.includes(norm(w.text)) ? accentColor : undefined }}>{label(w, i, cap, clean)}</span>
          </span>
        )
      })}
    </div>
  )
}

/**
 * Titular fantasma: las palabras ya están en su sitio, tenues, y se encienden
 * cuando la voz las dice. Así el cuadro está compuesto desde el principio.
 */
function Ghost({ words, style, cap, out, accent = [] }: { words: Word[]; style?: CSSProperties; cap?: boolean; out?: number; accent?: string[] }) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const accents = accent.map(norm)
  const gone = out === undefined ? 0 : interpolate(frame, [out, out + 6], [0, 1], in3)
  return (
    <div style={{ display: 'flex', flexWrap: 'nowrap', gap: '0 0.26em', whiteSpace: 'nowrap', ...style, opacity: 1 - gone, transform: gone > 0 ? `translateY(${-gone * 50}px)` : undefined }}>
      {words.map((w, i) => (
        <span key={i} style={{ display: 'inline-block', color: accents.includes(norm(w.text)) ? C.red : undefined, opacity: 0.16 + 0.84 * glide(frame, Math.round(w.start * fps) - 2, 9) }}>
          {label(w, i, cap)}
        </span>
      ))}
    </div>
  )
}

/** Marca dibujada: el círculo se llena de verde y el trazo se dibuja. */
function Check({ from, size }: { from: number; size: number }) {
  const frame = useCurrentFrame()
  const p = glide(frame, from, 10)
  const draw = interpolate(frame, [from + 1, from + 7], [0, 1], out3)
  const on = frame >= from
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" style={{ flex: 'none', transform: `scale(${on ? 0.7 + p * 0.3 : 1})` }}>
      <circle cx="20" cy="20" r="17" fill={on ? C.sage : 'none'} stroke={on ? C.sage : '#4A4E51'} strokeWidth="3" />
      <path d="M11.5 20.5 L17.5 26.5 L29 14.5" fill="none" stroke="#fff" strokeWidth="4.4" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - draw} />
    </svg>
  )
}

/**
 * La ventana real de la app: la captura del recorrido de un lead, con su atenuación por dentro (a un `Tilt` no se le pone opacidad).
 * `back` (0 a 1): de protagonista a telón. De protagonista va a marfil pleno, como fuente de luz; de telón se apaga
 * a medias, pierde el canto izquierdo y se funde a negro por debajo: queda encendida solo la franja de arriba.
 */
function AppWindow({ segs, until, back }: { segs: { from: number; start: number; rate: number }[]; until: number; back: number }) {
  const { fps } = useVideoConfig()
  // El charco de luz: de protagonista cubre toda la ventana; de telón se cierra sobre la franja de arriba a la derecha y lo demás
  // se vuelve transparente (no negro: detrás sigue viéndose el suelo del escenario y no queda una losa con canto).
  const pool = `radial-gradient(ellipse ${mix(320, POOL.rx, back)}% ${mix(320, POOL.ry, back)}% at ${POOL.x}% ${POOL.y}%, #000 ${POOL.core}%, rgba(0,0,0,0) 100%)`
  return (
    <div style={{ position: 'relative', width: WIN.w, height: WIN.h }}>
      {/* Sombra de contacto: una elipse de degradado, no un box-shadow grande. */}
      <div style={{ position: 'absolute', left: -WIN.w * 0.04, right: -WIN.w * 0.04, top: WIN.h - 60, height: 190, background: 'radial-gradient(ellipse 50% 50% at 50% 50%, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0.28) 42%, rgba(0,0,0,0) 72%)', opacity: 1 - back }} />
      <div style={{ position: 'absolute', inset: 0, borderRadius: 22, overflow: 'hidden', backgroundColor: C.card, WebkitMaskImage: pool, maskImage: pool }}>
        {segs.map((sg, i) => {
          const end = i < segs.length - 1 ? segs[i + 1].from : until
          return (
            <Sequence key={i} from={sg.from} durationInFrames={Math.max(1, end - sg.from)} layout="none">
              <OffthreadVideo src={staticFile('clips/hd/recorrido.mp4')} muted startFrom={Math.round(sg.start * fps)} playbackRate={sg.rate} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />
            </Sequence>
          )
        })}
        {/* En el paso «Registro» de la captura queda un enlace de la cuenta de demostración anterior: se tapa con el color de su fila */}
        <div style={{ position: 'absolute', left: '5%', top: '42.7%', width: '23.2%', height: '2.1%', backgroundColor: '#F5F5F2' }} />
        {/* De protagonista, casi marfil pleno (la luz cae apenas hacia el lado lejano); de telón se apaga a medias */}
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right, rgba(11,12,13,0.12) 0%, rgba(11,12,13,0) 46%)', opacity: 1 - back }} />
        <div style={{ position: 'absolute', inset: 0, backgroundColor: C.black, opacity: mix(0.02, POOL.dim, back) }} />
        {/* Y cae un poco hacia abajo: lo que se mira es la parte alta de la vista */}
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, rgba(11,12,13,0) 52%, rgba(11,12,13,0.3) 100%)', opacity: 1 - back }} />
        {/* El filo de luz de arriba y, de protagonista, el contorno */}
        <div style={{ position: 'absolute', inset: 0, borderRadius: 22, boxShadow: `inset 0 1.5px 0 rgba(255,255,255,0.4), inset 0 0 0 1px rgba(255,255,255,${0.2 * (1 - back)})` }} />
      </div>
    </div>
  )
}

export function C2({ words, dur }: BlockProps) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const at = useAt(words)
  const sp = (from: number, damping = 15, mass = 0.6) => spring({ frame: frame - from, fps, config: { damping, mass } })
  const E = (from: number, frames = 14, a = 0, b = 1) => glide(frame, from, frames, a, b)
  const word = (text: string, nth = 0) => words.filter(w => norm(w.text) === norm(text))[nth]

  /* ── Tiempos, todos tomados de la voz ── */
  const tSnap = at('construimos') - 2
  const tLogo = at('sellnode') - 2
  const tCard = tLogo + 27 // el logotipo se sostiene mientras la voz dice «SellNode» y se recoge a su tarjeta cuando termina
  const tAll = at('todo')
  const tPlace = at('lugar')
  // Las seis casillas se reparten entre «tu negocio» y «lugar»: la primera cae cuando la tarjeta ya está armada.
  const tickAt = TOOLS.map((_, i) => Math.round(tAll + 16 + (i / TOOLS.length) * (tPlace - tAll - 16)))
  const tOpen = tPlace + 16
  const tPor = at('por', 1)
  const tInfo = at('infoproductores') - 2
  const tPara = at('para')
  const tEcho = at('infoproductores', 1) - 2
  const tDown = at('y') - 3
  const tSys = at('sistema') - 2
  const hops = [at('adapta') - 2, at('como') - 2, at('vendes') - 2, at('tu', 1) - 2]
  const tDive = at('te') + 1
  const tRoad = at('siguiendo')
  const tRoadEnd = at('del') - 2
  // El trazo va con aceleración suave: cada parada aparece justo cuando el trazo llega a ella.
  const stopAt = NODES.map((_, i) => {
    const p = i / (NODES.length - 1)
    return Math.round(tRoad + (p < 0.5 ? Math.sqrt(p / 2) : 1 - Math.sqrt((1 - p) / 2)) * (tRoadEnd - tRoad))
  })
  const tAd = at('anuncio')
  const tRun = at('hasta') - 2
  const tPaid = at('cobro')
  const PAID = NODES.indexOf('Cobro')
  const RUN_MAX = PAID / (NODES.length - 1)
  // Cuándo pasa el trazo rojo por cada parada intermedia.
  const passAt = (i: number) => {
    const p = i / PAID
    return Math.round(tRun + (p < 0.5 ? Math.cbrt(p / 4) : 1 - Math.cbrt((1 - p) / 4)) * (tPaid - tRun))
  }

  /* ── Escena 1 ── */
  const nodeGo = E(tSnap, 14)
  const node = { x: mix(NODE0.x, HUB.x, nodeGo), y: mix(NODE0.y, HUB.y, nodeGo) }
  const charge = interpolate(frame, [tLogo - 12, tLogo], [0, 1], in3)
  const bloom = E(tLogo, 12) // nace el logotipo
  const unveil = interpolate(frame, [tLogo, tLogo + 9], [0, 1], { ...clamp, easing: TRAVEL }) // se abre desde el nodo, poco a poco
  const settle = interpolate(frame, [tCard, tCard + 14], [0, 1], { ...clamp, easing: TRAVEL }) // se recoge a la cabecera de la tarjeta: es un viaje, no una entrada
  const hero = bloom * (1 - settle)
  const flash = interpolate(frame, [tLogo, tLogo + 2, tLogo + 14], [0, 1, 0], out3)
  const sweep = interpolate(frame, [tLogo + 7, tLogo + 23], [0, 1], inOut) // un barrido de luz cruza las letras
  const lift = mix(130, CARD_Z + 2, settle) // el logotipo flota delante del plano y baja al de la tarjeta al recogerse
  const logoW = mix(HERO.w, HEAD.h * LOGO_RATIO, settle)
  const logoX = mix(HERO.x, HEAD.x + (HEAD.h * LOGO_RATIO) / 2, settle)
  const logoY = mix(HERO.y, HEAD.y + HEAD.h / 2, settle)
  const logoH = logoW / LOGO_RATIO
  const cardIn = E(tCard, 14)
  const open = interpolate(frame, [tOpen, tOpen + 12], [0, 1], { ...clamp, easing: TRAVEL })
  const lit = interpolate(frame, [tOpen - 4, tOpen], [0, 1], out3)
  // La cámara rodea la escena mientras todo converge y queda de frente para leer la tarjeta; luego no se detiene:
  // una deriva de ida y vuelta separa los planos (fichas y curvas, tarjeta, titular) y termina de frente para abrir la hoja.
  const orbit = 1 - interpolate(frame, [0, tCard + 16], [0, 1], inOut)
  const drift = Math.sin(Math.PI * interpolate(frame, [tCard + 8, tOpen - 2], [0, 1], clamp))
  // Dónde cae la tarjeta en el cuadro al abrirse (flota por delante y la escena lleva su empuje): de ahí sale la hoja.
  const pushAt = (x: number, y: number) => {
    const q = seen(x, y)
    return { x: CARD.x + CARD.w / 2 + (q.x - CARD.x - CARD.w / 2) * 1.018, y: CARD.yc + (q.y - CARD.yc) * 1.018 }
  }
  const sheet = { a: pushAt(CARD.x, CARD_TOP), b: pushAt(CARD.x + CARD.w, CARD_TOP + CARD.h) }

  /* ── Escenas 2 y 3 ── */
  const down = interpolate(frame, [tDown - 3, tDown + 9], [0, 1], inOut)
  const porIn = E(tPor - 1, 9)
  const paraIn = E(tPara - 1, 9)
  const infoIn = E(tInfo, 14)
  const echo = E(tEcho, 14)
  const loop = interpolate(frame, [tEcho + 4, tEcho + 18], [0, 1], inOut)
  const info = [word('infoproductores', 0), word('infoproductores', 1)]
  const said = (w: Word | undefined) => (w ? interpolate(frame, [Math.round(w.start * fps), Math.round(w.end * fps)], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) }) : 0)

  // La ficha del sistema: cada borde llega con su propio resorte, para que se estire y se encoja.
  const tileGo = interpolate(down, [0.3, 1], [0, 1], clamp) // la ficha crece cuando el renglón de arriba ya salió
  const box: Box = { l: mix(TILE0.l, TILE.l, tileGo), r: mix(TILE0.r, TILE.r, tileGo), t: mix(TILE0.t, TILE.t, tileGo), h: mix(TILE0.h, TILE.h, tileGo), rad: mix(TILE0.rad, TILE.rad, tileGo) }
  const tileSize = box.h
  hops.forEach((t, k) => {
    const a = SHAPES[k]
    const b = SHAPES[k + 1]
    const lead = sp(t, 16, 0.32)
    const trail = k === 3 ? sp(t, 16, 0.36) : sp(t, 15, 0.55)
    box.l += (b.l - a.l) * lead
    box.r += (b.r - a.r) * trail
    box.t += (b.t - a.t) * (k === 0 ? trail : lead)
    box.h += (b.h - a.h) * lead
    box.rad += (b.rad - a.rad) * lead
  })
  const tileIn = E(tOpen + 3, 16)
  const tileTap = interpolate(frame, [tSys, tSys + 4, tSys + 13], [0, 1, 0], out3)
  const morph = sp(hops[0], 15, 0.5)
  const hold = E(hops[3], 16) // en «tú» la cámara se acerca y se queda quieta
  const dive = interpolate(frame, [tDive, tDive + 9], [0, 1], inOut)
  const diveIn = interpolate(frame, [tDive, tDive + 9], [0, 1], in3)
  // La hoja se acerca desde (960, 810); la puerta sale de la ficha tal como se ve, ya agrandada.
  const paperZoom = 1 + 0.02 * hold + 0.5 * diveIn
  const zx = (x: number) => 960 + (x - 960) * paperZoom
  const zy = (y: number) => 810 + (y - 810) * paperZoom
  const door = { l: mix(zx(box.l), -12, dive), r: mix(zx(box.r), 1932, dive), t: mix(zy(box.t), -12, dive), b: mix(zy(box.t + box.h), 1092, dive), rad: box.rad * paperZoom * (1 - dive) }

  /* ── Escena 4 ── */
  const winIn = E(tDive + 1, 22)
  const winBack = E(tRoad - 4, 26) // la ventana pasa a telón de fondo cuando empieza el camino
  const creep = interpolate(frame, [tDive, tRoad], [0, 1], clamp) // mientras se enseña, la cámara sigue acercándose despacio
  const road = interpolate(frame, [tRoad, tRoadEnd], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) })
  const run = interpolate(frame, [tRun, tPaid], [0, RUN_MAX], inOut)
  const head = roadAt(run)
  const paid = E(tPaid, 22)
  const press = usePress(tAd, 0.12)
  const track = interpolate(frame, [tRoad, tPaid + 10], [0, 1], inOut) // la cámara acompaña al camino: la ventana gira y se desliza detrás
  const follow = 1 - interpolate(frame, [tRoad, tPaid], [0, 1], inOut) // y el camino también se mueve: llega a su sitio justo en «cobro»

  const chip = (m: (typeof MODELS)[number], i: number, light: boolean) => {
    const p = E(tDown + 2 + i * 4, 16)
    const draw = interpolate(frame, [tDown + 8 + i * 4, tDown + 22 + i * 4], [0, 1], out3)
    const ink = light ? '#fff' : C.ink
    return (
      <div key={m.text} style={{ position: 'absolute', left: m.x, top: PILL.y, width: m.w, height: PILL.h, boxSizing: 'border-box', borderRadius: 999, border: `3px solid ${light ? 'transparent' : C.ink}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20, ...bold(TYPE.label), color: ink, whiteSpace: 'nowrap', opacity: Math.min(1, p * 2), transform: `translateY(${(1 - p) * 150}px)` }}>
        <LineIcon name={m.icon} size={76} p={draw} color={ink} />
        {m.text}
      </div>
    )
  }

  return (
    <AbsoluteFill style={{ fontFamily: FONT, backgroundColor: C.black }}>
      {/* ── 1 · Seis herramientas, un nodo, una sola base ── */}
      {frame < tOpen + 13 && (
        <Stage light={0.55 + 0.45 * E(tLogo, 10)}>
          {/* Empuje lento de toda la escena (titular y fichas siguen alineados) y, al final, la cámara entra en la tarjeta */}
          <AbsoluteFill style={{ transformOrigin: `${CARD.x + CARD.w / 2}px ${CARD.yc}px`, transform: `scale(${1 + 0.018 * interpolate(frame, [0, tOpen], [0, 1], clamp) + open * 0.14})` }}>
            <Tilt ry={-7 * orbit + 2.5 * drift} rx={2.5 * orbit - 0.8 * drift} perspective={PERSP} style={{ left: 0, top: 0, width: 1920, height: 1080 }}>
              {/* Antes de SellNode: los hilos entre herramientas se intentan y se rompen. Van detrás de todas las fichas (más lejos, y agrandados lo mismo que la perspectiva los encoge) */}
              {frame < tSnap + 5 && (
                <div style={{ position: 'absolute', inset: 0, transform: `translateZ(-160px) scale(${2360 / 2200})`, opacity: interpolate(frame, [tSnap - 3, tSnap + 4], [1, 0], out3) }}>
                  {LINKS.map((l, i) => (
                    <Thread key={i} a={l.a} b={l.b} from={l.from} draw={11} bend={l.bend} broken phase={l.phase} period={40} />
                  ))}
                </div>
              )}

              <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
                {/* Las curvas: de cada herramienta al nodo. Convergen, el nodo se las bebe y, ya con la tarjeta, vuelven a tenderse. */}
                {TOOLS.map((_, i) => {
                  const a = curveAt(i, 0)
                  const d = `M${a.x},${a.y} C${a.x + 230},${a.y} ${CARD.x - 230},${CARD.yc} ${CARD.x},${CARD.yc}`
                  const again = frame >= tCard + 1
                  const e = again ? E(tCard + 1 + i, 14) : interpolate(frame, [tSnap + 9 + i * 0.6, tLogo], [0, 1], inOut)
                  const s = again ? 0 : interpolate(frame, [tLogo - 1, tLogo + 4], [0, 1], in3)
                  if (e <= s) return null
                  const beat = again ? 1 + Math.sin((frame - tCard) / 6 + i) * 0.12 : 1
                  // Un punto recorre la curva todo el tiempo; otro, más grande, lleva cada módulo a su casilla.
                  const flowT = ((frame - tCard) / 30 + i * 0.37) % 1
                  const flow = curveAt(i, flowT)
                  const carry = interpolate(frame, [tickAt[i] - 10, tickAt[i]], [0, 1], in3)
                  const line = { d, fill: 'none' as const, stroke: C.red, pathLength: 1, ...seg(s, e) }
                  return (
                    <g key={i}>
                      <path {...line} strokeWidth={18} strokeOpacity={0.1} />
                      <path {...line} strokeWidth={11} strokeOpacity={0.18} />
                      <path {...line} strokeWidth={4.5 * beat} strokeLinecap="round" />
                      {again && frame > tCard + 14 && <circle cx={flow.x} cy={flow.y} r={4.5} fill="#fff" opacity={0.75 * Math.min(1, flowT * 8, (1 - flowT) * 8)} />}
                      {carry > 0 && carry < 1 &&
                        [0.1, 0.05, 0].map((lag, k) => {
                          const q = curveAt(i, Math.max(0, carry - lag))
                          return k < 2 ? <circle key={k} cx={q.x} cy={q.y} r={k === 0 ? 5 : 8} fill="#fff" opacity={k === 0 ? 0.25 : 0.5} /> : (
                            <g key={k}>
                              <circle cx={q.x} cy={q.y} r={30} fill={C.red} opacity={0.16} />
                              <circle cx={q.x} cy={q.y} r={20} fill={C.red} opacity={0.3} />
                              <circle cx={q.x} cy={q.y} r={11} fill="#fff" />
                            </g>
                          )
                        })}
                    </g>
                  )
                })}
                {/* El nodo de luz: late en el centro, viaja adonde convergen las curvas, se carga y estalla en el logotipo */}
                {frame < tLogo + 14 && (() => {
                  const breath = 1 + Math.sin(frame / 5) * 0.14 + charge * 0.9
                  const ripple = interpolate(frame, [10, 26], [0, 1], out3)
                  const burst = interpolate(frame, [tLogo, tLogo + 13], [0, 1], out3)
                  const core = 1 - interpolate(frame, [tLogo, tLogo + 5], [0, 1], clamp)
                  return (
                    <g>
                      {ripple > 0 && ripple < 1 && <circle cx={node.x} cy={node.y} r={14 + ripple * 84} fill="none" stroke={C.ivory} strokeWidth={4 * (1 - ripple * 0.6)} opacity={0.7 * (1 - ripple)} />}
                      {burst > 0 && burst < 1 && <circle cx={node.x} cy={node.y} r={20 + burst * 330} fill="none" stroke={C.ivory} strokeWidth={6 * (1 - burst)} opacity={0.6 * (1 - burst)} />}
                      <g opacity={core}>
                        <circle cx={node.x} cy={node.y} r={54 * breath} fill={C.ivory} opacity={0.05 + 0.03 * charge} />
                        <circle cx={node.x} cy={node.y} r={30 * breath} fill={C.ivory} opacity={0.1 + 0.06 * charge} />
                        <circle cx={node.x} cy={node.y} r={17 * breath} fill={C.ivory} opacity={0.22 + 0.14 * charge} />
                        <circle cx={node.x} cy={node.y} r={8 + charge * 14} fill="#fff" />
                      </g>
                      {/* El estallido: un disco de luz de tres cuadros en el punto donde se abre el logotipo */}
                      {frame >= tLogo && frame < tLogo + 3 && <circle cx={node.x} cy={node.y} r={30 + (frame - tLogo) * 45} fill="#fff" opacity={0.5 - (frame - tLogo) * 0.17} />}
                    </g>
                  )
                })()}
              </svg>

              {/* Las seis herramientas: sueltas y a distintas distancias al abrir, en fila cuando «construimos» */}
              {TOOLS.map((t, i) => {
                const snap = E(tSnap + i, 18)
                const loose = 1 - snap
                const float = loose * Math.sin((frame + i * 40) / 13) * 15
                const sway = loose * Math.sin((frame + i * 23) / 17)
                const ping = Math.max(0, 1 - Math.abs(frame - (tickAt[i] - 9)) / 5)
                return (
                  <div key={t.label} style={{ position: 'absolute', left: mix(t.x, CHIP.x, snap) + sway * 6, top: mix(t.y, chipY(i), snap) + float, width: CHIP.w, height: CHIP.h, boxSizing: 'border-box', borderRadius: 26, display: 'flex', alignItems: 'center', gap: 22, padding: '0 24px 0 16px', backgroundColor: '#17191B', backgroundImage: 'linear-gradient(180deg, rgba(255,255,255,0.09), rgba(255,255,255,0) 46%)', border: `1px solid rgba(255,255,255,${0.12 + ping * 0.5})`, boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.16), 0 12px 26px rgba(0,0,0,0.4)', color: '#fff', ...bold(TYPE.label), whiteSpace: 'nowrap', opacity: 1 - 0.94 * hero, transform: `translateZ(${t.z * loose}px) rotateY(${(t.ry + sway * 3) * loose}deg) rotateX(${t.rx * loose}deg) rotate(${(t.rot + sway * 1.5) * loose}deg) scale(${1 + ping * 0.04})` }}>
                    <LogoTile size={66}>{t.logo(42)}</LogoTile>
                    {t.label}
                  </div>
                )
              })}

              {/* La tarjeta de SellNode: de vidrio; se arma alrededor del logotipo cuando este se recoge */}
              {frame >= tCard && (
                <div style={{ position: 'absolute', left: CARD.x, top: CARD_TOP, width: CARD.w, height: CARD.h, boxSizing: 'border-box', borderRadius: CARD.r, backgroundColor: 'rgba(21,23,24,0.78)', backgroundImage: 'linear-gradient(180deg, rgba(255,255,255,0.09), rgba(255,255,255,0) 42%)', border: '1px solid rgba(255,255,255,0.12)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.16), 0 24px 48px rgba(0,0,0,0.45)', padding: '32px 34px 34px', opacity: cardIn, transform: `translateZ(${CARD_Z}px) translateY(${(1 - cardIn) * 30}px)` }}>
                  <div style={{ height: HEAD.h }} />
                  <div style={{ height: 2, backgroundColor: 'rgba(255,255,255,0.14)', margin: '26px 0 20px', transformOrigin: 'left', transform: `scaleX(${E(tCard + 4, 16)})` }} />
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
                    {TOOLS.map((t, i) => {
                      const rowIn = E(tCard + 10 + i * 1.5, 14) // entran cuando el logotipo ya pasó por encima
                      const on = interpolate(frame, [tickAt[i], tickAt[i] + 5], [0, 1], out3)
                      const bump = Math.max(0, 1 - Math.abs(frame - tickAt[i] - 2) / 4)
                      return (
                        <div key={t.module} style={{ display: 'flex', alignItems: 'center', gap: 18, height: 66, borderRadius: 18, padding: '0 16px', backgroundColor: `rgba(255,255,255,${0.04 + on * 0.05})`, ...bold(TYPE.micro), color: '#fff', whiteSpace: 'nowrap', opacity: rowIn, transform: `translate(${bump * 10}px, ${(1 - rowIn) * 34}px)` }}>
                          <Check from={tickAt[i]} size={46} />
                          <span style={{ opacity: 0.4 + on * 0.6 }}>{t.module}</span>
                        </div>
                      )
                    })}
                  </div>
                  {/* La tarjeta se enciende antes de abrirse: la interfaz es la luz */}
                  {lit > 0 && <div style={{ position: 'absolute', inset: 0, borderRadius: CARD.r, backgroundColor: C.ivory, opacity: lit }} />}
                  <Beam w={CARD.w} h={CARD.h} r={CARD.r} from={tCard + 3} frames={38} start={0.04} />
                  <Beam w={CARD.w} h={CARD.h} r={CARD.r} from={tPlace - 5} frames={22} color={C.sage} start={0.54} />
                </div>
              )}

              {/* El momento de marca: de donde convergen las curvas nace el logotipo, grande, con su luz */}
              {frame >= tLogo && (() => {
                const logoSrc = staticFile('brand/sellnode-logo-inversa.svg')
                const heroH = HERO.w / LOGO_RATIO
                const glow = Math.max(flash, 0.9 * hero)
                const grown = 0.82 + 0.18 * bloom
                const veil = bloom < 1 ? `inset(-30% ${(1 - unveil) * 50}% -30% ${(1 - unveil) * 50}%)` : undefined
                const ground = E(tLogo + 6, 14) * hero
                const FRAME = { w: HERO.w + 180, h: heroH + 150 }
                return (
                  <>
                    {hero > 0.01 && (
                      <>
                        <div style={{ position: 'absolute', left: HERO.x - 900, top: HERO.y - 300, width: 1800, height: 600, transform: `translateZ(${lift - 30}px)`, background: `radial-gradient(ellipse 50% 50% at 50% 50%, rgba(11,12,13,${0.9 * hero}) 0%, rgba(11,12,13,${0.78 * hero}) 44%, rgba(11,12,13,0) 100%)` }} />
                        {/* La luz del logotipo: marfil, amplia, al tope del estándar mientras se sostiene */}
                        <div style={{ position: 'absolute', left: HERO.x - 1000, top: HERO.y - 520, width: 2000, height: 1040, transform: `translateZ(${lift - 20}px)`, background: `radial-gradient(ellipse 50% 50% at 50% 50%, rgba(243,241,236,${0.1 * glow}) 0%, rgba(243,241,236,${0.05 * glow}) 40%, rgba(243,241,236,0) 72%)` }} />
                        {/* Un filo de luz horizontal que se abre desde el nodo y se apaga */}
                        <div style={{ position: 'absolute', left: HERO.x - 800, top: HERO.y - 2, width: 1600, height: 3, transform: `translateZ(${lift - 10}px) scaleX(${E(tLogo, 11)})`, background: 'linear-gradient(90deg, rgba(243,241,236,0), rgba(255,255,255,0.95) 50%, rgba(243,241,236,0))', opacity: 1 - interpolate(frame, [tLogo + 3, tLogo + 15], [0, 1], out3) }} />
                        {/* El suelo: un filo tenue bajo las letras y su reflejo, que se va con la altura */}
                        <div style={{ position: 'absolute', left: HERO.x - 780, top: HERO.y + heroH / 2 + 13, width: 1560, height: 2, transform: `translateZ(${lift}px) scaleX(${0.4 + 0.6 * E(tLogo + 6, 16)})`, background: 'linear-gradient(90deg, rgba(243,241,236,0), rgba(243,241,236,0.9) 30%, rgba(243,241,236,0.9) 70%, rgba(243,241,236,0))', opacity: 0.3 * ground }} />
                        <div style={{ position: 'absolute', left: logoX - logoW / 2, top: logoY + logoH / 2 + 28, width: logoW, transform: `translateZ(${lift}px) scaleY(-1)`, opacity: 0.16 * ground, WebkitMaskImage: 'linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,0) 82%)', maskImage: 'linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,0) 82%)' }}>
                          <Img src={logoSrc} style={{ width: '100%', display: 'block' }} />
                        </div>
                      </>
                    )}
                    <div style={{ position: 'absolute', left: logoX - logoW / 2, top: logoY - logoH / 2, width: logoW, height: logoH, transform: `translateZ(${lift}px) scale(${grown})`, opacity: Math.min(1, bloom * 4) * (1 - lit), clipPath: veil }}>
                      <Img src={logoSrc} style={{ width: '100%', display: 'block', opacity: mix(0.86, 1, Math.max(settle, interpolate(sweep, [0.55, 1], [0, 1], clamp))) }} />
                      {/* El barrido de luz: recortado con la silueta del propio logotipo */}
                      {sweep > 0 && sweep < 1 && (
                        <div style={{ position: 'absolute', inset: 0, WebkitMaskImage: `url(${logoSrc})`, maskImage: `url(${logoSrc})`, WebkitMaskSize: '100% 100%', maskSize: '100% 100%', WebkitMaskRepeat: 'no-repeat', maskRepeat: 'no-repeat', backgroundImage: 'linear-gradient(105deg, rgba(255,255,255,0) 45.5%, #fff 50%, rgba(255,255,255,0) 54.5%)', backgroundSize: '300% 100%', backgroundPosition: `${mix(100, 0, sweep)}% 0` }} />
                      )}
                    </div>
                    {/* Y un destello que da una vuelta alrededor del logotipo mientras se sostiene */}
                    {hero > 0.01 && (
                      <div style={{ position: 'absolute', left: HERO.x - FRAME.w / 2, top: HERO.y - FRAME.h / 2, width: FRAME.w, height: FRAME.h, transform: `translateZ(${lift}px)`, opacity: hero }}>
                        <Beam w={FRAME.w} h={FRAME.h} r={FRAME.h / 2} from={tLogo + 3} frames={25} start={0.93} len={0.12} />
                      </div>
                    )}
                  </>
                )
              })()}
            </Tilt>

            {/* Titular: está puesto desde el primer cuadro y se enciende con la voz; el logotipo termina la frase */}
            <div style={{ position: 'absolute', left: GRID.marginX, top: GRID.marginY, color: C.ivory, opacity: 1 - 0.45 * hero }}>
              <Ghost words={range(words, 'por', 'construimos')} out={tAll - 7} style={{ ...bold(TYPE.headline), lineHeight: 1.1 }} />
            </div>
            <div style={{ position: 'absolute', left: GRID.marginX, top: GRID.marginY, color: C.ivory, ...bold(TYPE.headline), lineHeight: 1.1 }}>
              <Rise words={range(words, 'todo', 'negocio')} cap />
              <div style={{ display: 'flex', gap: '0 0.26em' }}>
                <Rise words={range(words, 'en', 'en')} />
                <div style={{ position: 'relative' }}>
                  {/* El acento: un subrayado que avanza con «un solo lugar»; va detrás del texto y salta la «g» */}
                  <div style={{ position: 'absolute', left: '0.02em', right: '0.3em', bottom: '-0.02em', height: 9, backgroundColor: C.red, transformOrigin: 'left center', transform: `scaleX(${interpolate(frame, [at('un'), tPlace + 7], [0, 1], inOut)})` }} />
                  <Rise words={range(words, 'un', 'lugar')} style={{ position: 'relative', textShadow: skipInk(C.black) }} />
                </div>
              </div>
            </div>
          </AbsoluteFill>
        </Stage>
      )}

      {/* ── 2 y 3 · Sobre papel: la tarjeta encendida se abre hasta llenar el cuadro; entre una y otra baja la cámara ── */}
      {frame >= tOpen && frame < tDive + 10 && (
        <AbsoluteFill style={{ clipPath: open < 1 ? `inset(${mix(sheet.a.y - 2, -2, open)}px ${mix(1920 - sheet.b.x - 2, -2, open)}px ${mix(1080 - sheet.b.y - 2, -2, open)}px ${mix(sheet.a.x - 2, -2, open)}px round ${(CARD.r + 3) * (1 - open)}px)` : undefined }}>
          <AbsoluteFill style={{ backgroundColor: C.ivory, color: C.ink, transformOrigin: '960px 810px', transform: `scale(${paperZoom})` }}>
            <AbsoluteFill style={{ backgroundImage: DOTS_LIGHT, backgroundSize: '56px 56px', backgroundPosition: `${frame * 0.35}px ${frame * 0.22 - down * 1064}px` }} />
            <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 45%, transparent 45%, rgba(222,219,211,0.75) 100%)' }} />

            {/* 2 · Hecho por infoproductores, para infoproductores */}
            {down < 1 && (
              <AbsoluteFill style={{ transform: `translateY(${-down * 1080}px)`, opacity: 1 - interpolate(down, [0, 0.1], [0, 1], clamp) }}>
                <AbsoluteFill style={{ transformOrigin: '620px 540px', transform: `scale(${1.05 - 0.05 * E(tOpen, 16) + 0.045 * interpolate(frame, [tOpen, tDown], [0, 1], clamp)})` }}>
                  <div style={{ position: 'absolute', left: GRID.marginX, top: 327 }}>
                    <Ghost words={range(words, 'esta', 'hecho')} style={{ ...bold(TYPE.headline), lineHeight: 1.1 }} />
                  </div>
                  {[
                    { y: 469, word: 'por', color: C.ink, p: porIn },
                    { y: 611, word: 'para', color: C.red, p: paraIn },
                  ].map((row, k) => (
                    <div key={row.word} style={{ position: 'absolute', left: GRID.marginX, top: row.y, ...bold(TYPE.headline), lineHeight: 1.1, whiteSpace: 'nowrap' }}>
                      <span style={{ position: 'relative', display: 'inline-block', width: 334, boxSizing: 'border-box', textAlign: 'center', color: '#fff' }}>
                        {/* La casilla vacía llega con la escena; la etiqueta la llena cuando la voz la dice */}
                        <span style={{ position: 'absolute', inset: '0.14em 0 -0.1em', boxSizing: 'border-box', border: `4px solid ${C.ink}`, opacity: 0.16 * E(tOpen + 4 + k * 3, 12), borderRadius: '0.14em' }} />
                        <span style={{ position: 'absolute', inset: '0.14em 0 -0.1em', backgroundColor: row.color, borderRadius: '0.14em', transformOrigin: 'left', transform: `scaleX(${row.p})` }} />
                        <span style={{ position: 'relative', display: 'block', clipPath: `inset(-20% ${(1 - row.p) * 100}% -20% 0)` }}>{row.word}</span>
                      </span>
                      {/* La palabra va siempre en la misma columna: la segunda se desprende de la primera y cae a su renglón */}
                      <span style={{ position: 'absolute', left: 372, top: 0, ...(k === 0 ? { opacity: Math.min(1, infoIn * 3), transform: `translateX(${(1 - infoIn) * 220}px)` } : { opacity: frame >= tEcho ? Math.min(1, 0.4 + echo) : 0, transform: `translateY(${(1 - echo) * -142}px)` }) }}>
                        {/* Un subrayado avanza mientras la voz dice la palabra: el cuadro no se queda quieto. Va detrás del texto y salta las «p» */}
                        <span style={{ position: 'absolute', left: '0.03em', right: '0.34em', bottom: '-0.01em', height: 9, backgroundColor: row.color, transformOrigin: 'left center', transform: `scaleX(${said(info[k])})` }} />
                        <span style={{ position: 'relative', textShadow: skipInk(C.ivory) }}>infoproductores{k === 0 ? ',' : '.'}</span>
                      </span>
                    </div>
                  ))}
                  {/* El lazo: de quien lo hizo a quien lo usa */}
                  <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
                    <path d="M1596,540 C1780,540 1780,682 1616,682" fill="none" stroke={C.ink} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - loop} opacity={loop > 0 ? 1 : 0} />
                    <path d="M1658,646 L1612,682 L1658,718" fill="none" stroke={C.ink} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - interpolate(frame, [tEcho + 16, tEcho + 23], [0, 1], out3)} opacity={frame > tEcho + 16 ? 1 : 0} />
                  </svg>
                </AbsoluteFill>
              </AbsoluteFill>
            )}

            {/* 3 · El sistema se adapta a cómo vendes tú */}
            {down > 0 && (
              <AbsoluteFill style={{ transform: `translateY(${(1 - down) * 1080}px)` }}>
                {/* La tesis, ya puesta y tenue: se enciende con la voz. «Aquí es el sistema» no se escribe: lo dice la ficha del símbolo, con su rótulo */}
                <div style={{ position: 'absolute', left: GRID.marginX, top: TILE.t, ...bold(TYPE.headline), lineHeight: 1.1 }}>
                  <Ghost words={range(words, 'el', 'adapta', 1)} cap accent={['adapta']} />
                  <Ghost words={range(words, 'a', 'tu')} />
                </div>
                <Kicker on="ivory" from={at('aqui') - 2} out={hops[0] - 4} style={{ position: 'absolute', right: 1920 - TILE.r, top: TILE.t + TILE.h + 30 }}>El sistema</Kicker>
                {MODELS.map((m, i) => chip(m, i, false))}
              </AbsoluteFill>
            )}

            {/* La ficha del sistema: el símbolo llega con la hoja, baja con la cámara y en «se adapta» cambia de forma */}
            <div style={{ position: 'absolute', left: box.l, top: box.t, width: box.r - box.l, height: box.h, borderRadius: box.rad, backgroundColor: C.black, boxShadow: '0 2px 6px rgba(21,23,24,0.06), 0 30px 48px rgba(21,23,24,0.2)', opacity: Math.min(1, tileIn * 2), transform: `scale(${0.8 + tileIn * 0.2 + tileTap * 0.06})` }}>
              {/* «El sistema»: un destello recorre la ficha cuando la voz lo nombra */}
              {frame < hops[0] && <Beam w={TILE.r - TILE.l} h={TILE.h} r={TILE.rad} grow={-4} from={tSys - 3} frames={26} start={0.9} />}
            </div>
            {/* Dentro de la ficha, las mismas maneras de vender en blanco */}
            {down >= 1 && <AbsoluteFill style={{ clipPath: `inset(${box.t}px ${1920 - box.r}px ${1080 - box.t - box.h}px ${box.l}px round ${box.rad}px)` }}>{MODELS.map((m, i) => chip(m, i, true))}</AbsoluteFill>}
            {(() => {
              // El símbolo: grande en el centro de la ficha; luego, insignia en su esquina.
              const size = mix(tileSize, 92, morph)
              const cx = (box.l + box.r) / 2 + (box.r - 34 - (box.l + box.r) / 2) * morph
              const cy = box.t + box.h / 2 + (-box.h / 2 - 6) * morph
              return (
                <div style={{ position: 'absolute', left: cx - size / 2, top: cy - size / 2, width: size, height: size, borderRadius: '50%', boxSizing: 'border-box', backgroundColor: morph > 0.02 ? C.black : 'transparent', border: `${morph * 6}px solid ${C.ivory}`, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: Math.min(1, tileIn * 2) * (1 - dive), transform: `scale(${0.8 + tileIn * 0.2 + tileTap * 0.06})` }}>
                  <Img src={staticFile('brand/sellnode-simbolo.svg')} style={{ width: size * 0.56 }} />
                </div>
              )
            })()}
          </AbsoluteFill>
        </AbsoluteFill>
      )}

      {/* ── 4 · Por dentro: la ficha del sistema crece hasta ser la escena ── */}
      {frame >= tDive && (
        <AbsoluteFill style={{ clipPath: dive < 1 ? `inset(${door.t}px ${1920 - door.r}px ${1080 - door.b}px ${door.l}px round ${door.rad}px)` : undefined, opacity: interpolate(frame, [tDive + 1, tDive + 3], [0, 1], clamp) }}>
          <Stage tone="resuelto" prev="neutral" mix={paid} light={0.75 + 0.25 * paid}>
            <AbsoluteFill style={{ transformOrigin: '50% 60%', transform: `scale(${1.1 - 0.1 * E(tDive, 20)})` }}>
              {/* El producto, por primera vez: la ventana real de la app en perspectiva, que es la luz del plano. No se lee: es el telón sobre el que se dibuja el camino */}
              <div style={{ position: 'absolute', left: WIN.cx - 1100, top: WIN.cy - 720, width: 2200, height: 1300, background: `radial-gradient(ellipse 50% 50% at 50% 50%, rgba(243,241,236,${0.1 * winIn * (1 - 0.6 * winBack)}) 0%, rgba(243,241,236,${0.055 * winIn * (1 - 0.6 * winBack)}) 45%, rgba(243,241,236,0) 72%)` }} />
              <Tilt rx={mix(30, 20, winIn) - 4 * winBack + Math.sin(frame / 50) * 0.4} ry={mix(-34, -20, winIn) + 2.5 * creep + 6 * track + Math.sin(frame / 41) * 0.5} z={mix(0.6, 0.78, winIn) + 0.035 * creep + 0.03 * winBack + 0.02 * track} x={mix(300, 0, winIn) - 80 * track} y={mix(60, 0, winIn) + 24 * winBack} perspective={1700} style={{ left: WIN.cx - WIN.w / 2, top: WIN.cy - WIN.h / 2, width: WIN.w, height: WIN.h }}>
                <AppWindow
                  until={dur + 40}
                  back={winBack}
                  segs={[
                    // La captura arranca con sus contadores ya asentados (1,7 s) y casi quieta; el recorrido del lead corre con el trazo y su cobro se enciende con «cobro».
                    { from: tDive, start: 1.7, rate: 0.08 },
                    { from: tAd, start: 1.95, rate: 5.17 },
                    { from: tPaid, start: 6.95, rate: 0.4 },
                  ]}
                />
                <Beam w={WIN.w} h={WIN.h} r={22} grow={2} from={tDive + 7} frames={34} start={0.3} />
                {/* El plano de detalle: el nombre de la vista, en vidrio, flota por delante de la ventana y se mueve más que ella */}
                <Float lift={130} style={{ left: LABEL.x, top: LABEL.y }}>
                  <Glass pad="24px 34px 24px 30px" r={26} style={{ opacity: E(tDive + 9, 10), transform: `translateY(${(1 - E(tDive + 9, 14)) * 46}px)` }}>
                    <Kicker from={tDive + 11}>Recorrido del lead</Kicker>
                  </Glass>
                </Float>
              </Tilt>

              {/* La promesa; cuando empieza el camino deja su sitio al titular */}
              <Title style={{ position: 'absolute', left: GRID.marginX, top: GRID.marginY }} size={TYPE.headline} lines={['Te lo muestro', 'por dentro']} from={[tDive + 2, at('por', 3) - 2]} out={tRoad - 8} />
              <Title style={{ position: 'absolute', left: GRID.marginX, top: GRID.marginY }} size={TYPE.headline} lines={['Siguiendo el camino', 'de una venta']} from={[tRoad + 3, at('una') - 2]} accent={['venta']} />

              {/* El camino, sus paradas y el cursor van en una misma capa que la cámara acompaña: queda en su sitio (identidad) en «cobro» */}
              <AbsoluteFill style={{ transformOrigin: `${nodeX(0)}px ${nodeY(0)}px`, transform: `translateX(${48 * follow}px) scale(${1 + 0.04 * follow})` }}>
              <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
                {/* El camino se dibuja con la voz; delante va una cabeza de luz */}
                {road > 0 && (
                  <>
                    <path d={ROAD.d} fill="none" stroke={C.ivory} strokeOpacity={0.1} strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" pathLength={1} {...seg(0, road)} />
                    <path d={ROAD.d} fill="none" stroke={PAPER.soft} strokeOpacity={0.6} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" pathLength={1} {...seg(0, road)} />
                    {road < 1 && <path d={ROAD.d} fill="none" stroke={C.ivory} strokeWidth={8} strokeLinecap="round" pathLength={1} {...seg(Math.max(0, road - 0.05), road)} />}
                  </>
                )}
                {run > 0 && (() => {
                  // El trazo de la venta: halo en dos capas (sin filtro) y, al cobrar, un pulso de brillo en todo el trazo.
                  const flare = interpolate(frame, [tPaid, tPaid + 3, tPaid + 14], [0, 1, 0], out3)
                  const line = { d: ROAD.d, fill: 'none' as const, stroke: C.red, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, pathLength: 1, ...seg(0, run) }
                  // Después del cobro, un pulso de luz sigue recorriendo el camino hecho: el dato pasa.
                  const L = 0.06
                  const tt = (frame - tPaid - 16) % 52
                  const beat = frame >= tPaid + 16 ? (tt / 30) * (RUN_MAX + L) : -1
                  return (
                    <>
                      <path {...line} strokeWidth={30} strokeOpacity={0.1 + 0.14 * flare} />
                      <path {...line} strokeWidth={19} strokeOpacity={0.2 + 0.2 * flare} />
                      <path {...line} strokeWidth={10} />
                      {beat >= 0 && beat <= RUN_MAX + L && (
                        <>
                          <path d={ROAD.d} fill="none" stroke={C.ivory} strokeOpacity={0.2} strokeWidth={14} strokeLinecap="round" pathLength={1} {...seg(Math.max(0, beat - L), Math.min(beat, RUN_MAX))} />
                          <path d={ROAD.d} fill="none" stroke="#fff" strokeOpacity={0.9} strokeWidth={4} strokeLinecap="round" pathLength={1} {...seg(Math.max(0, beat - L), Math.min(beat, RUN_MAX))} />
                        </>
                      )}
                    </>
                  )
                })()}
                {frame >= tRun && frame < tPaid + 2 && (
                  <>
                    <circle cx={head.x} cy={head.y} r={40} fill={C.red} opacity={0.16} />
                    <circle cx={head.x} cy={head.y} r={26} fill={C.red} opacity={0.3} />
                    <circle cx={head.x} cy={head.y} r={12} fill="#fff" />
                  </>
                )}
              </svg>

              {NODES.map((n, i) => {
                const pop = E(stopAt[i], 12)
                const first = i === 0
                const isPaid = i === PAID
                // Cuándo se enciende cada parada: el clic en «Anuncio», el trazo que pasa, «cobro».
                const tOn = first ? tAd : isPaid ? tPaid : i < PAID ? passAt(i) : 1e7
                const on = frame >= tOn
                const hit = E(tOn, 14)
                const ring = interpolate(frame, [tOn, tOn + 16], [0, 1], out3)
                const ring2 = interpolate(frame, [tOn + 5, tOn + 24], [0, 1], out3)
                const key = first || isPaid
                const up = i % 2 === 1
                const size = key ? 86 : 58
                const rest = key ? 58 / 86 : 1
                const tone = isPaid ? C.sage : C.red
                const rgb = isPaid ? '79,122,94' : '236,60,50'
                // Solo «Anuncio», que es un botón pulsado, salta de tamaño; «Cobro» crece sin rebasar y las demás apenas laten al pasar el trazo.
                const grow = first ? (on ? 1.3 - hit * 0.3 : rest) * press : isPaid ? mix(rest, 1, E(tPaid, 10)) : on ? 1 + 0.1 * (1 - hit) : 1
                const big = first ? (on ? 1.2 - hit * 0.08 : 1) : isPaid ? mix(1, 1.12, E(tPaid, 10)) : 1
                return (
                  <div key={n}>
                    {/* Luz amplia y tenue bajo las dos paradas que cuentan, en vez de un contorno brillante */}
                    {key && on && <div style={{ position: 'absolute', left: nodeX(i) - 150, top: nodeY(i) - 150, width: 300, height: 300, borderRadius: '50%', background: `radial-gradient(circle, rgba(${rgb},${0.34 * hit}) 0%, rgba(${rgb},${0.12 * hit}) 45%, rgba(${rgb},0) 70%)`, transform: `scale(${1 + Math.sin((frame - tOn) / 9) * 0.06})` }} />}
                    {key && ring > 0 && ring < 1 && <div style={{ position: 'absolute', left: nodeX(i) - 60, top: nodeY(i) - 60, width: 120, height: 120, borderRadius: '50%', border: `5px solid ${tone}`, boxSizing: 'border-box', opacity: 1 - ring, transform: `scale(${0.5 + ring * 1.6})` }} />}
                    {isPaid && ring2 > 0 && ring2 < 1 && <div style={{ position: 'absolute', left: nodeX(i) - 60, top: nodeY(i) - 60, width: 120, height: 120, borderRadius: '50%', border: `3px solid ${C.ivory}`, boxSizing: 'border-box', opacity: 0.6 * (1 - ring2), transform: `scale(${0.5 + ring2 * 2.6})` }} />}
                    <div style={{ position: 'absolute', left: nodeX(i) - size / 2, top: nodeY(i) - size / 2, width: size, height: size, borderRadius: '50%', boxSizing: 'border-box', backgroundColor: on ? tone : '#17191B', border: `5px solid ${on ? tone : PAPER.soft}`, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: Math.min(1, pop * 2), transform: `scale(${(0.4 + pop * 0.6) * grow})` }}>
                      {isPaid && on && (
                        <svg width={62} height={62} viewBox="0 0 40 40">
                          <path d="M11.5 20.5 L17.5 26.5 L29 14.5" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - interpolate(frame, [tPaid + 1, tPaid + 8], [0, 1], out3)} />
                        </svg>
                      )}
                    </div>
                    <div style={{ position: 'absolute', left: nodeX(i) - 240, width: 480, top: up ? nodeY(i) - 138 : nodeY(i) + 58, display: 'flex', justifyContent: 'center', overflow: 'hidden', padding: '4px 0 10px' }}>
                      <span style={{ ...bold(TYPE.label), lineHeight: 1.1, whiteSpace: 'nowrap', color: on ? '#fff' : PAPER.soft, transformOrigin: up ? 'center bottom' : 'center top', transform: `translateY(${(1 - E(stopAt[i], 12)) * (up ? 120 : -120)}%) scale(${big})` }}>{n}</span>
                    </div>
                  </div>
                )
              })}

              {/* El cursor pulsa «Anuncio»: de ese clic sale la venta */}
              <Pointer from={tAd - 22} out={tAd + 12} stops={[{ at: tAd - 15, x: 392, y: 640 }, { at: tAd, x: nodeX(0) + 6, y: nodeY(0) + 6, click: true, travel: 13 }]} />
              </AbsoluteFill>
            </AbsoluteFill>
          </Stage>
        </AbsoluteFill>
      )}

      {/* ── Sonido: uno por gesto. El grave de «SellNode» lo pone el video completo (src/music.ts); aquí solo su brillo ── */}
      <Sfx at={17} name="error" volume={0.2} />
      <Sfx at={tSnap + 4} name="barrido-s" volume={0.26} />
      <Sfx at={tLogo + 1} name="brillo" volume={0.38} />
      {tickAt.map((f, i) => <Sfx key={`m${f}`} at={f} name="toque" volume={0.2} pitch={[1, 1.122, 1.26, 1.335, 1.498, 1.682][i]} />)}
      <Sfx at={tPlace + 2} name="campana" volume={0.28} />
      <Sfx at={tOpen + 5} name="barrido-m" volume={0.32} />
      <Sfx at={tPor} name="pop" volume={0.22} />
      <Sfx at={tPara} name="pop" volume={0.22} pitch={1.122} />
      <Sfx at={tDown + 3} name="barrido-m" volume={0.28} />
      {hops.slice(0, 3).map((f, i) => <Sfx key={`h${f}`} at={f + 2} name="barrido-s" volume={0.22} pitch={1 + i * 0.08} />)}
      {/* El golpe de «tú» va aquí y no dentro de la escena, que se desmonta antes de que termine de sonar */}
      <Sfx at={hops[3] + 3} name="golpe" volume={0.46} />
      <Sfx at={tDive + 5} name="barrido-m" volume={0.36} />
      <Sfx at={tRoad + 4} name="barrido-s" volume={0.22} />
      <Sfx at={tAd} name="clic" volume={0.26} />
      <Sfx at={tPaid} name="subida-corta" volume={0.3} />
      <Sfx at={tPaid} name="dinero" volume={0.42} />
    </AbsoluteFill>
  )
}
