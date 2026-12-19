import type { CSSProperties, ReactNode } from 'react'
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion'

import { Backdrop, Impact, Say, Scene, Sfx, clamp, range, useAt, type BlockProps, type Word } from '../kit'
import { AirtableLogo, CalendlyLogo, ExcelLogo, GoHighLevelLogo, LineIcon, LogoTile, MetaLogo, NotionLogo } from '../logos'
import { C, FONT, GRID, NODES, PAPER, TYPE } from '../theme'

/**
 * C2 · La marca. Cuatro escenas y tres transiciones nacidas de lo que hay en pantalla:
 *  1. Seis herramientas sueltas (ya en el primer cuadro) se ordenan y se unen
 *     con curvas rojas en una sola tarjeta de SellNode; cada módulo se marca en
 *     verde mientras la voz dice «todo tu negocio… en un solo lugar».
 *     La tarjeta se abre en iris y deja ver la escena siguiente.
 *  2. «Hecho por infoproductores, para infoproductores»: dos casillas vacías
 *     se llenan con «por» y «para», y la segunda palabra se desprende de la
 *     primera, como un reflejo. La cámara baja a la escena 3.
 *  3. «El sistema se adapta»: una ficha oscura con el símbolo cambia de forma
 *     para abrazar cada manera de vender y, en «tú», las tres a la vez.
 *     Esa ficha crece hasta llenar el cuadro: entramos «por dentro».
 *  4. «Te lo muestro por dentro» y, en relevo, el camino de una venta: se
 *     dibuja con sus siete paradas; se enciende «Anuncio» y un trazo corre
 *     hasta «Cobro», que llega en verde.
 * La misma animación de unión del sitio (src/converge.tsx) está rehecha aquí
 * con letra de 56 px y para poder mover cada pieza con la voz.
 */

const ease = { ...clamp, easing: Easing.inOut(Easing.cubic) }
const easeOut = { ...clamp, easing: Easing.out(Easing.cubic) }
const easeIn = { ...clamp, easing: Easing.in(Easing.cubic) }
const bold = (size: number, tracking = size >= 104 ? '-0.045em' : '-0.03em'): CSSProperties => ({ fontSize: size, fontWeight: 700, letterSpacing: tracking })
const DOTS_LIGHT = 'radial-gradient(rgba(21,23,24,0.07) 2px, transparent 2.5px)'
const bez = (a: number, b: number, c: number, d: number, t: number) => (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t * t * c + t ** 3 * d

/* ─────────────── Escena 1: medidas ─────────────── */

/** Cada herramienta con el módulo de SellNode que la cubre (el mismo orden del sitio) y dónde flota al abrir. */
const TOOLS: { label: string; module: string; logo: (s: number) => ReactNode; x: number; y: number; rot: number }[] = [
  { label: 'Meta', module: 'Anuncios y tracking', logo: s => <MetaLogo size={s} />, x: 150, y: 404, rot: -5 },
  { label: 'GoHighLevel', module: 'CRM de llamadas', logo: s => <GoHighLevelLogo size={s} />, x: 1210, y: 392, rot: 4 },
  { label: 'Airtable', module: 'Analítica', logo: s => <AirtableLogo size={s} />, x: 680, y: 556, rot: -3 },
  { label: 'Notion', module: 'Entrega de servicio', logo: s => <NotionLogo size={s} />, x: 210, y: 742, rot: 3.5 },
  { label: 'Excel', module: 'Finanzas y comisiones', logo: s => <ExcelLogo size={s} />, x: 1250, y: 700, rot: -4 },
  { label: 'Calendly', module: 'Calend-Fy', logo: s => <CalendlyLogo size={s} />, x: 730, y: 868, rot: 5 },
]
const CHIP = { x: GRID.marginX, w: 520, h: 92, gap: 10, y0: 392 }
const CARD = { x: 1080, w: 720, yc: 693 }
const chipY = (i: number) => CHIP.y0 + i * (CHIP.h + CHIP.gap)
const curveAt = (i: number, t: number) => {
  const xa = CHIP.x + CHIP.w
  const y = chipY(i) + CHIP.h / 2
  return { x: bez(xa, xa + 230, CARD.x - 230, CARD.x, t), y: bez(y, y, CARD.yc, CARD.yc, t) }
}

/* ─────────────── Escena 3: medidas ─────────────── */

const MODELS: { text: string; icon: 'call' | 'webinar' | 'play'; x: number; w: number }[] = [
  { text: 'Por llamada', icon: 'call', x: 120, w: 520 },
  { text: 'Con webinars', icon: 'webinar', x: 685, w: 570 },
  { text: 'Con un VSL', icon: 'play', x: 1300, w: 500 },
]
const PILL = { y: 744, h: 132 }
const HUG = 16
type Box = { l: number; r: number; t: number; h: number; rad: number }
const TILE: Box = { l: 1500, r: 1800, t: 148, h: 300, rad: 60 }
const hug = (a: number, b = a): Box => ({ l: MODELS[a].x - HUG, r: MODELS[b].x + MODELS[b].w + HUG, t: PILL.y - HUG, h: PILL.h + HUG * 2, rad: 80 })
/** La ficha del sistema: nace como ficha del símbolo y luego abraza VSL, webinars, llamada y, al final, las tres. */
const SHAPES: Box[] = [TILE, hug(2), hug(1), hug(0), hug(0, 2)]

/* ─────────────── Escena 4: el camino ─────────────── */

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

/* ─────────────── Entradas palabra por palabra (además de `Say`) ─────────────── */

const label = (w: Word, i: number, cap?: boolean) => (cap && i === 0 ? w.text.charAt(0).toUpperCase() + w.text.slice(1) : w.text)

/** Cada palabra sube por una ranura cuando la voz la dice. */
function Rise({ words, style, cap, lead = 2 }: { words: Word[]; style?: CSSProperties; cap?: boolean; lead?: number }) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  return (
    <div style={{ display: 'flex', flexWrap: 'nowrap', gap: '0 0.26em', whiteSpace: 'nowrap', ...style }}>
      {words.map((w, i) => {
        const t0 = Math.round(w.start * fps) - lead
        const p = interpolate(frame, [t0, t0 + 8], [0, 1], { ...clamp, easing: Easing.out(Easing.exp) })
        return (
          <span key={i} style={{ display: 'inline-block', overflow: 'hidden', padding: '0.06em 0.05em 0.2em', margin: '-0.06em -0.05em -0.2em' }}>
            <span style={{ display: 'inline-block', transform: `translateY(${(1 - p) * 125}%)` }}>{label(w, i, cap)}</span>
          </span>
        )
      })}
    </div>
  )
}

/** Cada palabra entra deslizando desde la derecha (así no pisa a la anterior) y se pasa un poco; `punch` es la que remata y solo crece. */
function Slide({ words, style, punch }: { words: Word[]; style?: CSSProperties; punch?: number }) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  return (
    <div style={{ display: 'flex', flexWrap: 'nowrap', gap: '0 0.26em', whiteSpace: 'nowrap', ...style }}>
      {words.map((w, i) => {
        const t0 = Math.round(w.start * fps) - 2
        const p = interpolate(frame, [t0, t0 + 9], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.8)) })
        const hit = i === punch ? spring({ frame: frame - t0, fps, config: { damping: 8, mass: 0.6 } }) : 1
        return (
          <span key={i} style={{ display: 'inline-block', transformOrigin: 'left 70%', opacity: Math.min(1, Math.max(0, p) * 2.2), transform: `translateX(${(1 - p) * (i === punch ? 0 : 90)}px) scale(${i === punch ? 1.4 - hit * 0.4 : 1})` }}>
            {w.text}
          </span>
        )
      })}
    </div>
  )
}

/**
 * Titular fantasma: las palabras ya están en su sitio, tenues, y se encienden
 * cuando la voz las dice. Como `Say ghost`, pero cada palabra crece poco y desde
 * su izquierda, para no montarse sobre la palabra de al lado.
 */
function Ghost({ words, style, cap, out }: { words: Word[]; style?: CSSProperties; cap?: boolean; out?: number }) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const gone = out === undefined ? 0 : interpolate(frame, [out, out + 5], [0, 1], easeIn)
  return (
    <div style={{ display: 'flex', flexWrap: 'nowrap', gap: '0 0.26em', whiteSpace: 'nowrap', ...style, opacity: 1 - gone, transform: gone > 0 ? `translateY(${-gone * 50}px)` : undefined }}>
      {words.map((w, i) => {
        const t0 = Math.round(w.start * fps) - 2
        const p = spring({ frame: frame - t0, fps, config: { damping: 13, mass: 0.45 } })
        return (
          <span key={i} style={{ display: 'inline-block', transformOrigin: 'left 70%', opacity: 0.16 + 0.84 * Math.min(1, p * 1.6), transform: `scale(${frame < t0 ? 1 : 1.06 - Math.min(1, p) * 0.06})` }}>
            {label(w, i, cap)}
          </span>
        )
      })}
    </div>
  )
}

/** Marca dibujada: el círculo se llena de verde y el trazo se dibuja. */
function Check({ from, size }: { from: number; size: number }) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const p = spring({ frame: frame - from, fps, config: { damping: 9, mass: 0.5 } })
  const draw = interpolate(frame, [from + 1, from + 7], [0, 1], easeOut)
  const on = frame >= from
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" style={{ flex: 'none', transform: `scale(${on ? 0.6 + p * 0.4 : 1})` }}>
      <circle cx="20" cy="20" r="17" fill={on ? C.sage : 'none'} stroke={on ? C.sage : '#4A4E51'} strokeWidth="3" />
      <path d="M11.5 20.5 L17.5 26.5 L29 14.5" fill="none" stroke="#fff" strokeWidth="4.4" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - draw} />
    </svg>
  )
}

export function C2({ words, dur }: BlockProps) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const at = useAt(words)
  const sp = (from: number, damping = 13, mass = 0.6) => spring({ frame: frame - from, fps, config: { damping, mass } })

  /* ── Tiempos, todos tomados de la voz ── */
  const tSnap = at('construimos') - 2
  const tLogo = at('sellnode') - 2
  const tAll = at('todo')
  const tPlace = at('lugar')
  const tickAt = TOOLS.map((_, i) => Math.round(tAll + (i / TOOLS.length) * (tPlace - tAll)))
  const tIris = tPlace + 14
  const tPor = at('por', 1)
  const tInfo = at('infoproductores') - 2
  const tPara = at('para')
  const tEcho = at('infoproductores', 1) - 2
  const tDown = at('y') - 3
  const tSys = at('sistema') - 2
  const hops = [at('adapta') - 2, at('como') - 2, at('vendes') - 2, at('tu', 1) - 2]
  const tDive = at('te') - 3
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
  // Cuándo pasa el trazo rojo por cada parada intermedia.
  const passAt = (i: number) => {
    const p = i / PAID
    return Math.round(tRun + (p < 0.5 ? Math.cbrt(p / 4) : 1 - Math.cbrt((1 - p) / 4)) * (tPaid - tRun))
  }

  /* ── Escena 1 ── */
  const land = sp(tLogo, 11, 0.7)
  const shine = interpolate(frame, [tLogo + 6, tLogo + 22], [-30, 130], easeOut)
  const ringP = interpolate(frame, [tPlace, tPlace + 16], [0, 1], easeOut)
  const iris = interpolate(frame, [tIris, tIris + 12], [0, 1], ease)

  /* ── Escenas 2 y 3 ── */
  const down = interpolate(frame, [tDown - 3, tDown + 9], [0, 1], ease)
  const porIn = interpolate(frame, [tPor - 1, tPor + 6], [0, 1], easeOut)
  const paraIn = interpolate(frame, [tPara - 1, tPara + 6], [0, 1], easeOut)
  const infoIn = interpolate(frame, [tInfo, tInfo + 11], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.1)) })
  const echo = sp(tEcho, 11, 0.6)
  const loop = interpolate(frame, [tEcho + 3, tEcho + 15], [0, 1], ease)

  // La ficha del sistema: cada borde llega con su propio resorte, para que se estire y se encoja.
  const box = { ...SHAPES[0] }
  hops.forEach((t, k) => {
    const a = SHAPES[k]
    const b = SHAPES[k + 1]
    const lead = sp(t, 13, 0.35)
    const trail = k === 0 ? sp(t, 11, 0.5) : k === 3 ? sp(t, 12, 0.5) : sp(t, 13, 0.5)
    box.l += (b.l - a.l) * lead
    box.r += (b.r - a.r) * trail
    box.t += (b.t - a.t) * (k === 0 ? trail : lead)
    box.h += (b.h - a.h) * lead
    box.rad += (b.rad - a.rad) * lead
  })
  const tile = sp(tSys, 9, 0.6)
  const morph = sp(hops[0], 13, 0.5)
  const dive = interpolate(frame, [tDive, tDive + 10], [0, 1], ease)
  const door = { l: box.l + (-12 - box.l) * dive, r: box.r + (1932 - box.r) * dive, t: box.t + (-12 - box.t) * dive, b: box.t + box.h + (1092 - box.t - box.h) * dive, rad: box.rad * (1 - dive) }

  /* ── Escena 4 ── */
  const road = interpolate(frame, [tRoad, tRoadEnd], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) })
  const run = interpolate(frame, [tRun, tPaid], [0, PAID / (NODES.length - 1)], ease)
  const head = roadAt(run)
  // Relevo de titulares: la promesa sale hacia arriba por su ranura cuando la voz termina «dentro»,
  // y en el cuadro en que acaba de salir empieza a subir «Siguiendo» por la suya.
  const roll = interpolate(frame, [tRoad - 6, tRoad], [0, 1], easeIn)
  const push = interpolate(frame, [dur - 6, dur + 18], [0, 1], easeIn)

  const chip = (m: (typeof MODELS)[number], i: number, light: boolean) => {
    const draw = interpolate(frame, [tDown + 4 + i * 3, tDown + 16 + i * 3], [0, 1], easeOut)
    const ink = light ? '#fff' : C.ink
    return (
      <div key={m.text} style={{ position: 'absolute', left: m.x, top: PILL.y, width: m.w, height: PILL.h, boxSizing: 'border-box', borderRadius: 999, border: `3px solid ${light ? 'transparent' : C.ink}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20, ...bold(TYPE.label), color: ink, whiteSpace: 'nowrap' }}>
        <LineIcon name={m.icon} size={64} p={draw} color={ink} />
        {m.text}
      </div>
    )
  }

  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      {/* ── 1 · Seis herramientas, una sola base ── */}
      <Scene from={-99} to={tIris + 13} cut>
        <Impact strong={[tLogo + 2]}>
          <AbsoluteFill style={{ transformOrigin: `${CARD.x + CARD.w / 2}px ${CARD.yc}px`, transform: `scale(${1 + iris * 0.14})` }}>
            <Backdrop tone="black" style={{ alignItems: 'stretch', justifyContent: 'flex-start' }}>
              {/* Titular: está puesto desde el primer cuadro y se enciende con la voz */}
              <div style={{ position: 'absolute', left: GRID.marginX, top: GRID.marginY }}>
                <Ghost words={range(words, 'por', 'construimos')} out={tAll - 6} style={{ ...bold(TYPE.headline), lineHeight: 1.1 }} />
              </div>
              <div style={{ position: 'absolute', left: GRID.marginX, top: GRID.marginY }}>
                <Rise words={range(words, 'todo', 'negocio')} cap style={{ ...bold(TYPE.headline), lineHeight: 1.1 }} />
                <Say words={range(words, 'en', 'lugar')} align="left" mark={['un', 'solo', 'lugar']} style={{ ...bold(TYPE.headline), lineHeight: 1.1, flexWrap: 'nowrap' }} />
              </div>

              {/* Las curvas: de cada herramienta a la tarjeta */}
              <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
                <defs>
                  <filter id="c2glow" x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur stdDeviation="9" />
                  </filter>
                </defs>
                {TOOLS.map((_, i) => {
                  const a = curveAt(i, 0)
                  const d = `M${a.x},${a.y} C${a.x + 230},${a.y} ${CARD.x - 230},${CARD.yc} ${CARD.x},${CARD.yc}`
                  const p = interpolate(frame, [tSnap + 9 + i, tLogo + i * 0.6], [0, 1], ease)
                  const beat = frame > tLogo ? 1 + Math.sin((frame - tLogo) / 6 + i) * 0.12 : 1
                  // Un punto recorre la curva todo el tiempo; otro, más grande, lleva cada módulo a su casilla.
                  const flow = curveAt(i, ((frame - tLogo) / 30 + i * 0.37) % 1)
                  const carry = interpolate(frame, [tickAt[i] - 10, tickAt[i]], [0, 1], easeIn)
                  const load = curveAt(i, carry)
                  return (
                    <g key={i} opacity={p > 0 ? 1 : 0}>
                      <path d={d} fill="none" stroke={C.red} strokeWidth={14} filter="url(#c2glow)" opacity={0.45} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} />
                      <path d={d} fill="none" stroke={C.red} strokeWidth={5 * beat} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} />
                      {frame > tLogo + 4 && <circle cx={flow.x} cy={flow.y} r={5} fill="#fff" opacity={0.75} />}
                      {carry > 0 && carry < 1 && (
                        <>
                          <circle cx={load.x} cy={load.y} r={26} fill={C.red} filter="url(#c2glow)" />
                          <circle cx={load.x} cy={load.y} r={11} fill="#fff" />
                        </>
                      )}
                    </g>
                  )
                })}
              </svg>

              {/* Las seis herramientas: sueltas al abrir, en fila cuando «construimos» */}
              {TOOLS.map((t, i) => {
                const snap = sp(tSnap + i, 13, 0.7)
                const float = (1 - Math.min(1, snap)) * Math.sin((frame + i * 40) / 14) * 7
                const ping = Math.max(0, 1 - Math.abs(frame - (tickAt[i] - 9)) / 5)
                return (
                  <div key={t.label} style={{ position: 'absolute', left: t.x + (CHIP.x - t.x) * snap, top: t.y + (chipY(i) - t.y) * snap + float, width: CHIP.w, height: CHIP.h, boxSizing: 'border-box', borderRadius: 26, display: 'flex', alignItems: 'center', gap: 22, padding: '0 24px 0 16px', backgroundColor: '#1B1D1F', border: `2px solid ${ping > 0.05 ? PAPER.soft : '#34383B'}`, color: '#fff', ...bold(TYPE.label), whiteSpace: 'nowrap', transform: `rotate(${t.rot * (1 - snap)}deg) scale(${1 + ping * 0.05})`, boxShadow: '0 14px 34px rgba(0,0,0,0.35)' }}>
                    <LogoTile size={66}>{t.logo(42)}</LogoTile>
                    {t.label}
                  </div>
                )
              })}

              {/* La tarjeta de SellNode: cae cuando la voz la nombra */}
              <div style={{ position: 'absolute', left: CARD.x, top: CARD.yc, width: CARD.w, transformOrigin: 'left center', transform: `translateY(-50%) scale(${0.55 + land * 0.45})`, opacity: Math.min(1, land * 1.6) }}>
                {ringP > 0 && ringP < 1 && <div style={{ position: 'absolute', inset: -4, borderRadius: 38, border: `6px solid ${C.sage}`, opacity: 1 - ringP, transform: `scale(${1 + ringP * 0.14})` }} />}
                <div style={{ position: 'relative', overflow: 'hidden', boxSizing: 'border-box', borderRadius: 34, border: '3px solid rgba(236,60,50,0.6)', backgroundColor: '#181415', padding: '32px 34px 34px', boxShadow: '0 0 90px rgba(236,60,50,0.3)' }}>
                  <Img src={staticFile('brand/sellnode-logo-inversa.svg')} style={{ height: 62, display: 'block' }} />
                  <div style={{ height: 2, backgroundColor: 'rgba(255,255,255,0.14)', margin: '26px 0 20px' }} />
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
                    {TOOLS.map((t, i) => {
                      const on = interpolate(frame, [tickAt[i], tickAt[i] + 5], [0, 1], easeOut)
                      const bump = Math.max(0, 1 - Math.abs(frame - tickAt[i] - 2) / 4)
                      return (
                        <div key={t.module} style={{ display: 'flex', alignItems: 'center', gap: 18, height: 66, borderRadius: 18, padding: '0 16px', backgroundColor: `rgba(255,255,255,${0.04 + on * 0.05})`, ...bold(TYPE.micro), color: '#fff', whiteSpace: 'nowrap', transform: `translateX(${bump * 10}px)` }}>
                          <Check from={tickAt[i]} size={46} />
                          <span style={{ opacity: 0.34 + on * 0.66 }}>{t.module}</span>
                        </div>
                      )
                    })}
                  </div>
                  <div style={{ position: 'absolute', top: 0, bottom: 0, left: `${shine}%`, width: '20%', background: 'linear-gradient(100deg, transparent, rgba(255,255,255,0.16), transparent)', transform: 'skewX(-18deg)' }} />
                </div>
              </div>
            </Backdrop>
          </AbsoluteFill>
        </Impact>
      </Scene>

      {/* ── 2 y 3 · Sobre marfil: la tarjeta se abre en iris; entre una y otra baja la cámara ── */}
      {frame >= tIris && frame < tDive + 13 && (
        <AbsoluteFill style={{ clipPath: iris < 1 ? `circle(${iris * 2300}px at ${CARD.x + CARD.w / 2}px ${CARD.yc}px)` : undefined }}>
          <Impact soft={[tEcho + 2]} sound={false} tone="ivory">
            <Impact hits={[hops[3] + 2]} sound={false} tone="ivory">
              <AbsoluteFill style={{ backgroundColor: C.ivory, color: C.ink }}>
                <AbsoluteFill style={{ backgroundImage: DOTS_LIGHT, backgroundSize: '56px 56px', backgroundPosition: `${frame * 0.35}px ${frame * 0.22 - down * 1064}px` }} />

                {/* 2 · Hecho por infoproductores, para infoproductores */}
                {down < 1 && (
                  <AbsoluteFill style={{ transform: `translateY(${-down * 1080}px)` }}>
                    <div style={{ position: 'absolute', left: GRID.marginX, top: 327 }}>
                      <Ghost words={range(words, 'esta', 'hecho')} style={{ ...bold(TYPE.headline), lineHeight: 1.1 }} />
                    </div>
                    {[
                      { y: 469, word: 'por', color: C.ink, p: porIn },
                      { y: 611, word: 'para', color: C.red, p: paraIn },
                    ].map((row, k) => (
                      <div key={row.word} style={{ position: 'absolute', left: GRID.marginX, top: row.y, ...bold(TYPE.headline), lineHeight: 1.1, whiteSpace: 'nowrap' }}>
                        <span style={{ position: 'relative', display: 'inline-block', width: 334, boxSizing: 'border-box', textAlign: 'center', color: '#fff' }}>
                          {/* La casilla vacía está puesta desde que abre la escena; la etiqueta la llena cuando la voz la dice */}
                          <span style={{ position: 'absolute', inset: '0.06em 0 0.02em', boxSizing: 'border-box', border: `4px solid ${C.ink}`, opacity: 0.16, borderRadius: '0.14em', transform: 'rotate(-1.2deg)' }} />
                          <span style={{ position: 'absolute', inset: '0.06em 0 0.02em', backgroundColor: row.color, borderRadius: '0.14em', transformOrigin: 'left', transform: `scaleX(${row.p}) rotate(-1.2deg)` }} />
                          <span style={{ position: 'relative', display: 'block', clipPath: `inset(-20% ${(1 - row.p) * 100}% -20% 0)` }}>
                            <span style={{ display: 'inline-block', transform: `scale(${1.25 - row.p * 0.25})` }}>{row.word}</span>
                          </span>
                        </span>
                        {/* La palabra va siempre en la misma columna: la segunda se desprende de la primera y cae a su renglón */}
                        <span style={{ position: 'absolute', left: 372, top: 0, ...(k === 0 ? { opacity: Math.min(1, Math.max(0, infoIn) * 2), transform: `translateX(${(1 - infoIn) * 280}px)` } : { opacity: frame >= tEcho ? Math.min(1, 0.4 + echo) : 0, transform: `translateY(${(1 - echo) * -142}px)` }) }}>
                          infoproductores{k === 0 ? ',' : '.'}
                        </span>
                      </div>
                    ))}
                    {/* El lazo: de quien lo hizo a quien lo usa */}
                    <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
                      <path d="M1596,540 C1780,540 1780,682 1616,682" fill="none" stroke={C.ink} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - loop} opacity={loop > 0 ? 1 : 0} />
                      <path d="M1658,646 L1612,682 L1658,718" fill="none" stroke={C.ink} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - interpolate(frame, [tEcho + 13, tEcho + 18], [0, 1], easeOut)} opacity={frame > tEcho + 13 ? 1 : 0} />
                    </svg>
                  </AbsoluteFill>
                )}

                {/* 3 · El sistema se adapta a cómo vendes tú */}
                {down > 0 && (
                  <AbsoluteFill style={{ transform: `translateY(${(1 - down) * 1080}px)` }}>
                    <div style={{ position: 'absolute', left: GRID.marginX, top: 140, ...bold(TYPE.headline), lineHeight: 1.1 }}>
                      <Ghost words={range(words, 'aqui', 'sistema')} cap />
                      <Say words={range(words, 'el', 'adapta', 1)} align="left" mark={['adapta']} style={{ flexWrap: 'nowrap' }} />
                      <Slide words={range(words, 'a', 'tu')} punch={3} />
                    </div>

                    {MODELS.map((m, i) => chip(m, i, false))}

                    {/* La ficha del sistema y, dentro de ella, las mismas fichas en blanco */}
                    <div style={{ position: 'absolute', left: box.l, top: box.t, width: box.r - box.l, height: box.h, borderRadius: box.rad, backgroundColor: C.black, boxShadow: '0 2px 6px rgba(21,23,24,0.06), 0 36px 80px rgba(21,23,24,0.2)', opacity: frame >= tSys ? 1 : 0, transform: `scale(${0.3 + tile * 0.7}) rotate(${(1 - Math.min(1, tile)) * -10}deg)` }} />
                    <AbsoluteFill style={{ clipPath: `inset(${box.t}px ${1920 - box.r}px ${1080 - box.t - box.h}px ${box.l}px round ${box.rad}px)` }}>{MODELS.map((m, i) => chip(m, i, true))}</AbsoluteFill>
                    {(() => {
                      // El símbolo: grande en el centro de la ficha; luego, insignia en su esquina.
                      const size = 300 + (92 - 300) * morph
                      const cx = (box.l + box.r) / 2 + (box.r - 34 - (box.l + box.r) / 2) * morph
                      const cy = box.t + box.h / 2 + (-box.h / 2 - 6) * morph
                      return (
                        <div style={{ position: 'absolute', left: cx - size / 2, top: cy - size / 2, width: size, height: size, borderRadius: '50%', boxSizing: 'border-box', backgroundColor: C.black, border: `${morph * 6}px solid ${C.ivory}`, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: frame >= tSys ? 1 - dive : 0, transform: `scale(${0.3 + tile * 0.7})` }}>
                          <Img src={staticFile('brand/sellnode-simbolo.svg')} style={{ width: size * 0.56 }} />
                        </div>
                      )
                    })()}
                  </AbsoluteFill>
                )}
              </AbsoluteFill>
            </Impact>
          </Impact>
        </AbsoluteFill>
      )}

      {/* ── 4 · Por dentro: la ficha del sistema crece hasta ser la escena ── */}
      {frame >= tDive && (
        <AbsoluteFill style={{ clipPath: dive < 1 ? `inset(${door.t}px ${1920 - door.r}px ${1080 - door.b}px ${door.l}px round ${door.rad}px)` : undefined, opacity: interpolate(frame, [tDive, tDive + 3], [0, 1], easeOut) }}>
          <AbsoluteFill>
            <AbsoluteFill style={{ transformOrigin: '50% 60%', transform: `scale(${1 + push * 0.06})` }}>
              <Backdrop tone="black" style={{ alignItems: 'stretch', justifyContent: 'flex-start' }}>
                {/* La promesa, grande; cuando empieza el camino deja su sitio al titular */}
                <div style={{ position: 'absolute', left: GRID.marginX, top: GRID.marginY, ...bold(TYPE.display, '-0.05em'), lineHeight: 1.1 }}>
                  {[range(words, 'te', 'muestro'), range(words, 'por', 'dentro', 3)].map((line, k) => (
                    <div key={k} style={{ overflow: roll > 0 ? 'hidden' : 'visible', padding: '0 0.3em 0.12em 0', margin: '0 -0.3em -0.12em 0' }}>
                      <div style={{ transform: `translateY(${-roll * 112}%)` }}>
                        <Say words={line} cap={k === 0} align="left" style={{ flexWrap: 'nowrap' }} />
                      </div>
                    </div>
                  ))}
                </div>
                <div style={{ position: 'absolute', left: GRID.marginX, top: GRID.marginY, ...bold(TYPE.headline), lineHeight: 1.1 }}>
                  <Rise words={range(words, 'siguiendo', 'camino')} cap lead={1} />
                  <Say words={range(words, 'de', 'venta', 1)} align="left" mark={['venta']} style={{ flexWrap: 'nowrap' }} />
                </div>

                <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
                  <defs>
                    <filter id="c2road" x="-20%" y="-60%" width="140%" height="220%">
                      <feGaussianBlur stdDeviation="10" />
                    </filter>
                  </defs>
                  {/* El camino ya se adivina al entrar: punteado, con sus paradas vacías */}
                  <path d={ROAD.d} fill="none" stroke="#5C605F" strokeWidth={7} strokeLinecap="round" strokeDasharray="1 24" opacity={interpolate(frame, [tDive + 5, tDive + 14], [0, 1], easeOut)} />
                  {NODES.map((n, i) => {
                    const g = sp(tDive + 9 + i * 4, 9, 0.4)
                    return <circle key={n} cx={nodeX(i)} cy={nodeY(i)} r={17 * g} fill={C.black} stroke="#8A8D8C" strokeWidth={5} opacity={frame >= stopAt[i] ? 0 : Math.min(1, g * 1.5)} />
                  })}
                  <path d={ROAD.d} fill="none" stroke="#4A4E51" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - road} opacity={road > 0 ? 1 : 0} />
                  {run > 0 && (
                    <>
                      <path d={ROAD.d} fill="none" stroke={C.red} strokeWidth={18} filter="url(#c2road)" opacity={0.55} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - run} />
                      <path d={ROAD.d} fill="none" stroke={C.red} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - run} />
                    </>
                  )}
                  {frame >= tRun && frame < tPaid + 2 && (
                    <>
                      <circle cx={head.x} cy={head.y} r={30} fill={C.red} filter="url(#c2road)" />
                      <circle cx={head.x} cy={head.y} r={12} fill="#fff" />
                    </>
                  )}
                </svg>

                {NODES.map((n, i) => {
                  const pop = sp(stopAt[i], 10, 0.5)
                  const first = i === 0
                  const paid = i === PAID
                  // Cuándo se enciende cada parada: «anuncio», el trazo que pasa, «cobro».
                  const tOn = first ? tAd : paid ? tPaid : i < PAID ? passAt(i) : 1e7
                  const lit = frame >= tOn
                  const hit = sp(tOn, 8, 0.5)
                  const ring = interpolate(frame, [tOn, tOn + 14], [0, 1], easeOut)
                  const key = first || paid
                  const up = i % 2 === 1
                  const size = key ? 86 : 58
                  const rest = key ? 58 / 86 : 1
                  const tone = paid ? C.sage : C.red
                  return (
                    <div key={n}>
                      {key && ring > 0 && ring < 1 && <div style={{ position: 'absolute', left: nodeX(i) - 60, top: nodeY(i) - 60, width: 120, height: 120, borderRadius: '50%', border: `5px solid ${tone}`, boxSizing: 'border-box', opacity: 1 - ring, transform: `scale(${0.5 + ring * 1.6})` }} />}
                      <div style={{ position: 'absolute', left: nodeX(i) - size / 2, top: nodeY(i) - size / 2, width: size, height: size, borderRadius: '50%', boxSizing: 'border-box', backgroundColor: lit ? tone : '#17191B', border: `5px solid ${lit ? tone : PAPER.soft}`, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: Math.min(1, pop * 1.6), transform: `scale(${(0.3 + pop * 0.7) * (lit ? 1.5 - hit * 0.5 : rest)})`, boxShadow: lit && key ? `0 0 44px ${paid ? 'rgba(79,122,94,0.9)' : 'rgba(236,60,50,0.7)'}` : 'none' }}>
                        {paid && lit && (
                          <svg width={62} height={62} viewBox="0 0 40 40">
                            <path d="M11.5 20.5 L17.5 26.5 L29 14.5" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - interpolate(frame, [tPaid + 1, tPaid + 8], [0, 1], easeOut)} />
                          </svg>
                        )}
                      </div>
                      <div style={{ position: 'absolute', left: nodeX(i) - 240, width: 480, top: up ? nodeY(i) - 138 : nodeY(i) + 58, display: 'flex', justifyContent: 'center', overflow: 'hidden', padding: '4px 0 10px' }}>
                        <span style={{ ...bold(TYPE.label), lineHeight: 1.1, whiteSpace: 'nowrap', color: lit ? '#fff' : '#8A8D8C', transformOrigin: up ? 'center bottom' : 'center top', transform: `translateY(${(1 - interpolate(frame, [stopAt[i], stopAt[i] + 8], [0, 1], { ...clamp, easing: Easing.out(Easing.exp) })) * (up ? 120 : -120)}%) scale(${key && lit ? 1.22 - Math.min(1, hit) * 0.1 : 1})` }}>{n}</span>
                      </div>
                    </div>
                  )
                })}
              </Backdrop>
            </AbsoluteFill>
          </AbsoluteFill>
        </AbsoluteFill>
      )}

      {/* ── Sonido ── */}
      <Sfx at={tSnap} name="whoosh" volume={0.12} />
      <Sfx at={tLogo - 12} name="riser" volume={0.16} />
      {tickAt.map((f, i) => <Sfx key={`m${f}`} at={f - 1} name="pop" volume={0.22} pitch={1 + i * 0.06} />)}
      <Sfx at={tPlace} name="ding" volume={0.22} />
      <Sfx at={tIris} name="whoosh" volume={0.14} />
      <Sfx at={tPor} name="click" volume={0.3} />
      <Sfx at={tInfo + 6} name="pop" volume={0.2} />
      <Sfx at={tPara} name="click" volume={0.3} pitch={1.1} />
      <Sfx at={tEcho + 2} name="pop" volume={0.25} pitch={1.12} />
      <Sfx at={tDown - 3} name="whoosh" volume={0.12} />
      <Sfx at={tSys + 1} name="pop" volume={0.24} pitch={0.9} />
      {hops.slice(0, 3).map((f, i) => <Sfx key={`h${f}`} at={f + 2} name="pop" volume={0.22} pitch={1 + i * 0.06} />)}
      <Sfx at={hops[3] - 10} name="riser" volume={0.14} />
      {/* El golpe de «tú» va aquí y no dentro de la escena, que se desmonta antes de que termine de sonar */}
      <Sfx at={hops[3] + 1} name="impact" volume={0.28} />
      <Sfx at={tDive} name="whoosh" volume={0.16} />
      {stopAt.map((f, i) => <Sfx key={`s${f}`} at={f} name="click" volume={0.14} pitch={1 + i * 0.05} />)}
      <Sfx at={tAd} name="pop" volume={0.25} />
      {[1, 2, 3, 4].map(i => <Sfx key={`r${i}`} at={passAt(i)} name="click" volume={0.2} pitch={1 + i * 0.07} />)}
      <Sfx at={tPaid} name="ding" volume={0.28} />
    </AbsoluteFill>
  )
}
