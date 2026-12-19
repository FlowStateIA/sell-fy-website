import type { CSSProperties, ReactNode } from 'react'
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion'

import { Impact, Say, Sfx, clamp, norm, range, useAt, type BlockProps, type Word } from '../kit'
import { C, FONT, GRID, INK, TYPE } from '../theme'

/**
 * C13 · Marcas que ya trabajan con SellNode.
 *
 * ┌──────────────────────────────────────────────────────────────────────────┐
 * │ CÓMO PONER LOS LOGOS REALES (faltan los archivos y el permiso de cada     │
 * │ marca; hasta entonces el muro muestra fichas «Logo pendiente»):           │
 * │                                                                          │
 * │ 1. Copia cada logo a  video/public/brand/clientes/  (SVG, o PNG con fondo │
 * │    transparente de al menos 800 px de ancho; versión para fondo blanco).  │
 * │ 2. En la lista LOGOS de abajo cambia una línea por cada marca:            │
 * │        { file: PENDIENTE }   →   { file: 'marca.svg', name: 'Marca' }     │
 * │    `name` es solo para saber cuál es; no se escribe en pantalla.          │
 * │    `scale` (opcional, 1 por defecto) agranda o achica un logo que se vea  │
 * │    desparejo junto a los demás: { file: 'marca.svg', scale: 1.2 }.        │
 * │ 3. Agrega o quita líneas si son más o menos marcas: el muro se acomoda    │
 * │    solo (hasta 8 en dos columnas, de 9 a 12 en tres) y los tiempos de     │
 * │    entrada, las marcas verdes y los hilos se reparten solos.              │
 * │                                                                          │
 * │ Nada más cambia. No pongas una marca sin su permiso (ESTANDAR.md, § 6).   │
 * └──────────────────────────────────────────────────────────────────────────┘
 *
 * Dos escenas y una transición:
 *  1. Negro. «No tienes que creernos a nosotros.»: SellNode habla (el globo se
 *     escribe solo), se queda sin palabras y el globo se mete en su ficha.
 *  2. La ficha de SellNode abre un iris marfil y se queda a la derecha. Las
 *     marcas arman el muro (la primera columna llega desde la izquierda, las
 *     demás suben desde abajo); un hilo rojo las recorre, cada una queda
 *     marcada en verde, y los hilos entran a la ficha de SellNode como en su
 *     propio símbolo: tres líneas que entran a un nodo. Ahí la ficha se vuelve
 *     la tarjeta con el logo.
 */

const PENDIENTE = null
type Brand = { file: string | null; name?: string; scale?: number }

const LOGOS: Brand[] = [
  { file: PENDIENTE },
  { file: PENDIENTE },
  { file: PENDIENTE },
  { file: PENDIENTE },
  { file: PENDIENTE },
  { file: PENDIENTE },
]

/* ─────────────── Medidas ─────────────── */

const ease = { ...clamp, easing: Easing.inOut(Easing.cubic) }
const easeOut = { ...clamp, easing: Easing.out(Easing.cubic) }
const easeIn = { ...clamp, easing: Easing.in(Easing.cubic) }
const bold = (size: number, tracking = size >= 104 ? '-0.045em' : '-0.03em'): CSSProperties => ({ fontSize: size, fontWeight: 700, letterSpacing: tracking })
const DOTS_DARK = 'radial-gradient(rgba(255,255,255,0.07) 2px, transparent 2.5px)'
const DOTS_LIGHT = 'radial-gradient(rgba(21,23,24,0.07) 2px, transparent 2.5px)'
const CARD_SHADOW = '0 2px 6px rgba(21,23,24,0.06), 0 36px 80px rgba(21,23,24,0.14)'

/** El muro: a la izquierda, en la retícula. */
const WALL = { x: GRID.marginX, y: 320, w: 980, h: 670 }
const GAP = 40
/** SellNode: a la derecha, a la altura del centro del muro. Primero es una ficha; al final, la tarjeta con el logo. */
const HUB = { cx: 1560, cy: WALL.y + WALL.h / 2, tile: 220, w: 480, h: 210 }
/**
 * Los hilos se juntan en un punto (donde quedará el borde izquierdo de la tarjeta) y siguen como un solo
 * trazo hasta entrar por el borde de la ficha, unos píxeles adentro: nunca queda una punta en el aire.
 */
const MERGE_X = HUB.cx - HUB.w / 2 + 6
const HUB_IN = HUB.cx - HUB.tile / 2 + 8

const COLS = LOGOS.length <= 8 ? Math.min(2, LOGOS.length) : 3
const ROWS = Math.ceil(LOGOS.length / COLS)
const TILE_W = (WALL.w - (COLS - 1) * GAP) / COLS
const TILE_H = Math.min(240, (WALL.h - (ROWS - 1) * GAP) / ROWS)
const WALL_TOP = WALL.y + (WALL.h - (ROWS * TILE_H + (ROWS - 1) * GAP)) / 2
const cell = (i: number) => {
  const r = Math.floor(i / COLS)
  const c = i % COLS
  return { r, c, x: WALL.x + c * (TILE_W + GAP), y: WALL_TOP + r * (TILE_H + GAP) }
}
const rowY = (r: number) => WALL_TOP + r * (TILE_H + GAP) + TILE_H / 2

/** El hilo de una fila: recto por detrás de sus fichas, en curva hasta el punto de unión y recto hasta SellNode. */
function thread(r: number) {
  const xs = WALL.x + TILE_W / 2
  const x0 = WALL.x + WALL.w
  const y = rowY(r)
  const k = (MERGE_X - x0) * 0.55
  const p = [[x0, y], [x0 + k, y], [MERGE_X - k, HUB.cy], [MERGE_X, HUB.cy]]
  const bez = (t: number) => {
    const u = 1 - t
    return [0, 1].map(a => u * u * u * p[0][a] + 3 * u * u * t * p[1][a] + 3 * u * t * t * p[2][a] + t * t * t * p[3][a])
  }
  const N = 40
  const pts = Array.from({ length: N + 1 }, (_, j) => bez(j / N))
  const acc = [0]
  for (let j = 1; j <= N; j++) acc.push(acc[j - 1] + Math.hypot(pts[j][0] - pts[j - 1][0], pts[j][1] - pts[j - 1][1]))
  const straight = x0 - xs
  const total = straight + acc[N] + (HUB_IN - MERGE_X)
  /** Punto del hilo a una fracción (0 a 1) de su largo. */
  const at = (f: number) => {
    const d = Math.max(0, Math.min(1, f)) * total
    if (d <= straight) return [xs + d, y]
    const s = d - straight
    if (s >= acc[N]) return [MERGE_X + (s - acc[N]), HUB.cy]
    let j = 1
    while (j < N && acc[j] < s) j++
    const m = (s - acc[j - 1]) / Math.max(1e-6, acc[j] - acc[j - 1])
    return [pts[j - 1][0] + (pts[j][0] - pts[j - 1][0]) * m, pts[j - 1][1] + (pts[j][1] - pts[j - 1][1]) * m]
  }
  const d = `M${xs},${y} L${x0},${y} C${p[1][0]},${p[1][1]} ${p[2][0]},${p[2][1]} ${p[3][0]},${p[3][1]} L${HUB_IN},${HUB.cy}`
  /** Fracción del largo a la que el hilo pasa por el centro de la columna `c`. */
  const fracAt = (c: number) => (c * (TILE_W + GAP)) / total
  /** Fracción a la que el hilo llega al punto de unión. */
  const mergeAt = (straight + acc[N]) / total
  return { d, at, fracAt, mergeAt }
}
const THREADS = Array.from({ length: ROWS }, (_, r) => thread(r))

/* ─────────────── Piezas ─────────────── */

/** El símbolo de SellNode: tres líneas que entran a un nodo. */
function Symbol({ width }: { width: number }) {
  return <Img src={staticFile('brand/sellnode-simbolo.svg')} style={{ width, display: 'block' }} />
}

/** Marca verde: el círculo se llena y el visto se dibuja. */
function Check({ from, size = 68 }: { from: number; size?: number }) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const p = spring({ frame: frame - from, fps, config: { damping: 9, mass: 0.5 } })
  const draw = interpolate(frame, [from + 2, from + 8], [0, 1], easeOut)
  if (frame < from) return null
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" style={{ position: 'absolute', top: -size * 0.3, right: -size * 0.3, transform: `scale(${0.3 + p * 0.7}) rotate(${(1 - Math.min(1, p)) * -40}deg)`, filter: 'drop-shadow(0 8px 14px rgba(79,122,94,0.4))' }}>
      <circle cx="20" cy="20" r="19" fill={C.sage} />
      <path d="M11.5 20.5 L17.5 26.5 L29 14.5" fill="none" stroke="#fff" strokeWidth="4.4" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - draw} />
    </svg>
  )
}

/** La ficha de una marca. Sin archivo, es un hueco diseñado que dice «Logo pendiente». */
function BrandTile({ brand }: { brand: Brand }) {
  const frame = useCurrentFrame()
  const narrow = TILE_W < 440
  return (
    <div style={{ width: TILE_W, height: TILE_H, borderRadius: 32, backgroundColor: '#fff', boxShadow: CARD_SHADOW, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      {brand.file ? (
        <Img src={staticFile(`brand/clientes/${brand.file}`)} style={{ maxWidth: '68%', maxHeight: '56%', objectFit: 'contain', transform: `scale(${brand.scale ?? 1})` }} />
      ) : (
        <>
          {/* Borde punteado que camina: se nota que el hueco espera algo */}
          <svg width={TILE_W} height={TILE_H} style={{ position: 'absolute', inset: 0 }}>
            <rect x={13} y={13} width={TILE_W - 26} height={TILE_H - 26} rx={21} fill="none" stroke={C.line} strokeWidth={3.5} strokeDasharray="16 13" strokeDashoffset={-frame * 0.7} strokeLinecap="round" />
          </svg>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, color: INK.mid, ...bold(TYPE.micro), lineHeight: 1.08, textAlign: 'center', whiteSpace: 'nowrap' }}>
            <svg width={narrow || TILE_H < 170 ? 0 : 64} height={narrow || TILE_H < 170 ? 0 : 64} viewBox="0 0 24 24" style={{ flex: 'none' }}>
              <rect x="2.5" y="4" width="19" height="16" rx="3.6" fill="none" stroke={INK.soft} strokeWidth="2" />
              <circle cx="8.3" cy="9.6" r="1.9" fill={INK.soft} />
              <path d="M4.5 17.5 L10 12.4 L13.4 15.4 L16 13.2 L19.6 17.5" fill="none" stroke={INK.soft} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {narrow ? <span>Logo<br />pendiente</span> : 'Logo pendiente'}
          </div>
        </>
      )}
    </div>
  )
}

/**
 * Renglón del titular que ya está puesto, apenas visible, y se enciende palabra
 * por palabra con la voz: lo mismo que `Say` con `ghost`, pero el golpe de
 * escala de cada palabra se mide con su largo, para que a este tamaño una
 * palabra larga no se monte sobre la de al lado.
 */
function Lit({ words, mark = [], style }: { words: Word[]; mark?: string[]; style?: CSSProperties }) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const marks = mark.map(norm)
  const word = (w: Word, i: number, marked: boolean) => {
    const t0 = Math.round(w.start * fps) - 2
    const p = spring({ frame: frame - t0, fps, config: { damping: 13, mass: 0.45 } })
    const lit = Math.min(1, p * 1.6)
    // Una letra mide ~0,58 em: así cada lado crece como mucho ~0,17 em, menos que el espacio entre palabras (0,26 em).
    const grow = Math.min(0.18, 0.6 / Math.max(1, w.text.length))
    return (
      <span key={i} style={{ position: 'relative', display: 'inline-block', opacity: 0.16 + 0.84 * lit, transform: `scale(${frame < t0 ? 1 : 1 + grow * (1 - Math.min(1, p))})`, color: marked ? '#fff' : undefined }}>
        {w.text}
      </span>
    )
  }
  return (
    <div style={{ display: 'flex', flexWrap: 'nowrap', justifyContent: 'flex-start', gap: '0 0.26em', ...style }}>
      {words.map((w, i) => {
        if (!marks.includes(norm(w.text))) return word(w, i, false)
        const t0 = Math.round(w.start * fps)
        const sweep = interpolate(frame, [t0, t0 + 7], [0, 1], easeOut)
        return (
          <span key={`m${i}`} style={{ position: 'relative', display: 'inline-flex', padding: '0 0.16em' }}>
            <span style={{ position: 'absolute', inset: '0.06em 0 0.02em', backgroundColor: C.red, borderRadius: '0.14em', transformOrigin: 'left', transform: `scaleX(${sweep}) rotate(-1.2deg)` }} />
            {word(w, i, true)}
          </span>
        )
      })}
    </div>
  )
}

/** Renglón cuyas palabras suben por una ranura, cada una cuando se dice. */
function Rise({ words, strong = [], style }: { words: Word[]; strong?: string[]; style?: CSSProperties }) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  return (
    <div style={{ display: 'flex', flexWrap: 'nowrap', gap: '0 0.27em', ...style }}>
      {words.map((w, i) => {
        const t0 = Math.round(w.start * fps) - 2
        const p = interpolate(frame, [t0, t0 + 8], [0, 1], { ...clamp, easing: Easing.out(Easing.exp) })
        const clean = w.text.replace(/[.,:]+$/, '')
        return (
          <span key={i} style={{ display: 'inline-block', overflow: 'hidden', padding: '0 0.04em 0.12em', margin: '0 -0.04em' }}>
            <span style={{ display: 'inline-block', transform: `translateY(${(1 - p) * 112}%)`, color: strong.includes(clean.toLowerCase()) ? INK.strong : undefined }}>{clean}</span>
          </span>
        )
      })}
    </div>
  )
}

const BARS = [820, 700, 440]

export function C13({ words, dur }: BlockProps) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const at = useAt(words)
  const n = LOGOS.length

  /* ── Tiempos, todos tomados de la voz ── */
  const tBel = at('creernos')
  const tNos = at('nosotros')
  const tIris = at('estas') - 9
  // El globo se mete en la ficha justo antes del iris: la ficha se lo traga, late y se abre.
  const tGulp = Math.max(tNos + 3, tIris - 10)
  const tWall = at('estas') - 3
  const tBrands = at('marcas')
  const dealStep = n > 1 ? Math.max(2, Math.min(6, Math.floor((tBrands - tWall) / (n - 1)))) : 0
  const dealAt = (i: number) => tWall + i * dealStep
  const tRun = at('manejan')
  const tSell = at('sellnode')
  const tHub = tSell - 2
  const checkStep = n > 1 ? Math.max(2, Math.min(6, Math.floor((tHub - 12 - tRun) / (n - 1)))) : 0
  /** El hilo recorre el muro por columnas: primero la de la izquierda, de arriba abajo. */
  const checkAt = (i: number) => tRun + (cell(i).c * ROWS + cell(i).r) * checkStep

  /* ── Cámara: un empuje lento y continuo en todo el bloque (no salta en el corte) ── */
  const push = 1 + (0.045 * frame) / (dur + 18)

  /* ── Escena 1 ── */
  const typed = BARS.map((_, k) => interpolate(frame, [-16 + k * 17, 2 + k * 17], [0, 1], easeOut))
  const erased = BARS.map((_, k) => interpolate(frame, [tBel + (2 - k) * 3, tBel + 6 + (2 - k) * 3], [0, 1], easeIn))
  // Sin tomar impulso: el globo ocupa casi todo el ancho y, si creciera antes de encogerse, se saldría del cuadro.
  const gulp = interpolate(frame, [tGulp, tGulp + 9], [0, 1], easeIn)
  const bump = Math.max(0, 1 - Math.abs(frame - (tGulp + 10)) / 5) * 0.16

  /* ── El iris ── */
  const iris = interpolate(frame, [tIris, tIris + 12], [0, 1], easeOut)
  const R = 1760

  /* ── Escena 2 ── */
  const land = spring({ frame: frame - tHub, fps, config: { damping: 10, mass: 0.7 } })
  const landed = Math.min(1, land)
  const swap = interpolate(frame, [tHub, tHub + 4], [0, 1], easeOut)
  // La ficha (cuadrada) se pone negra y se estira hasta ser la tarjeta: nace del mismo tamaño, así la tapa desde su primer cuadro.
  const cardW = HUB.tile + (HUB.w - HUB.tile) * land
  const cardH = HUB.tile + (HUB.h - HUB.tile) * landed
  const shine = interpolate(frame, [tHub + 8, tHub + 24], [-40, 140], ease)
  const breathe = 1 + Math.sin(frame / 9) * 0.012

  /** La ficha de SellNode: la misma en las dos escenas, para que el corte no la mueva. */
  const hubTile = (extra = 0, shadow = false): ReactNode => (
    <div style={{ position: 'absolute', left: HUB.cx - HUB.tile / 2, top: HUB.cy - HUB.tile / 2, width: HUB.tile, height: HUB.tile, borderRadius: 52, backgroundColor: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: shadow ? CARD_SHADOW : undefined, transform: `scale(${breathe + extra})` }}>
      <Symbol width={132} />
    </div>
  )

  return (
    <AbsoluteFill style={{ fontFamily: FONT, backgroundColor: C.black }}>
      <Impact punches={[tNos]} soft={[dealAt(n - 1) + 11]} strong={[tSell]} tone="ivory">
        <AbsoluteFill style={{ transform: `scale(${push})` }}>
          {/* ── 1 · «No tienes que creernos a nosotros.» ── */}
          {frame < tIris + 13 && (
            <AbsoluteFill style={{ backgroundColor: C.black, color: '#fff' }}>
              <AbsoluteFill style={{ backgroundImage: DOTS_DARK, backgroundSize: '56px 56px', backgroundPosition: `${frame * 0.35}px ${frame * 0.22}px` }} />

              {/* El titular: está entero desde el primer cuadro y se enciende con la voz */}
              <div style={{ position: 'absolute', left: GRID.marginX, top: GRID.marginY }}>
                <Lit words={range(words, 'no', 'que')} style={{ ...bold(140), lineHeight: 1.1 }} />
                <Lit words={range(words, 'creernos', 'nosotros')} mark={['nosotros']} style={{ ...bold(140), lineHeight: 1.1 }} />
              </div>

              {/* Lo que decimos nosotros: se escribe, se borra y se mete en la ficha */}
              {gulp < 1 && (
                <div style={{ position: 'absolute', left: GRID.marginX, top: HUB.cy - 160, width: 1236, height: 320, transformOrigin: `${HUB.cx - GRID.marginX}px 160px`, transform: `scale(${1 - gulp})`, opacity: 1 - gulp * gulp }}>
                  <div style={{ position: 'absolute', right: -21, top: 139, width: 42, height: 42, backgroundColor: '#1E2022', borderTop: '3px solid #3F4447', borderRight: '3px solid #3F4447', transform: 'rotate(45deg)', borderRadius: 7 }} />
                  <div style={{ position: 'absolute', inset: 0, borderRadius: 48, backgroundColor: '#1E2022', border: '3px solid #3F4447', boxSizing: 'border-box' }} />
                  <div style={{ position: 'absolute', left: 50, top: 22, ...bold(380, '0'), lineHeight: 1, color: '#3F4447' }}>“</div>
                  <div style={{ position: 'absolute', left: 330, top: 72, display: 'flex', flexDirection: 'column', gap: 34 }}>
                    {BARS.map((w, k) => {
                      const len = w * typed[k] * (1 - erased[k])
                      const writing = (typed[k] > 0 && typed[k] < 1) || (k === 2 && typed[2] === 1 && erased[2] === 0)
                      return (
                        <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 12, height: 36 }}>
                          <div style={{ width: len, height: 36, borderRadius: 18, backgroundColor: '#6A6F6E' }} />
                          {writing && <div style={{ width: 8, height: 56, borderRadius: 4, backgroundColor: '#fff', opacity: Math.floor(frame / 5) % 2 ? 0.35 : 1 }} />}
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}
              {hubTile(bump)}
            </AbsoluteFill>
          )}

          {/* ── 2 · El muro de marcas, y todas en SellNode ── */}
          {frame >= tIris && (
            <AbsoluteFill style={{ clipPath: iris < 1 ? `circle(${iris * R}px at ${HUB.cx}px ${HUB.cy}px)` : undefined }}>
              <AbsoluteFill style={{ backgroundColor: C.ivory, color: C.ink }}>
                <AbsoluteFill style={{ backgroundImage: DOTS_LIGHT, backgroundSize: '56px 56px', backgroundPosition: `${frame * 0.35}px ${frame * 0.22}px` }} />

                {/* El titular y, debajo, la frase que lo completa */}
                <div style={{ position: 'absolute', left: GRID.marginX, top: GRID.marginY }}>
                  <Say words={range(words, 'estas', 'marcas')} align="left" style={{ ...bold(92, '-0.045em'), lineHeight: 1.1, flexWrap: 'nowrap' }} />
                </div>
                <div style={{ position: 'absolute', left: GRID.marginX, top: 192 }}>
                  <Rise words={range(words, 'que', 'comercial', 1)} strong={['operación', 'comercial']} style={{ ...bold(TYPE.body), lineHeight: 1.16, color: INK.mid }} />
                </div>

                {/* Los hilos: por detrás de las fichas y luego en curva hasta SellNode */}
                <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
                  {THREADS.map((th, r) => {
                    const mine = LOGOS.map((_, i) => i).filter(i => cell(i).r === r)
                    if (!mine.length) return null
                    // Sale del centro de la primera ficha cuando esta se marca y pasa por el centro de cada una al marcarla.
                    const t0 = checkAt(mine[0])
                    // Llega a la ficha de SellNode justo cuando esta se vuelve la tarjeta (nunca antes de su última marca).
                    const tIn = Math.max(tHub, checkAt(mine[mine.length - 1]) + 2)
                    const f = interpolate(frame, [...mine.map(i => checkAt(i)), tIn], [...mine.map(i => th.fracAt(cell(i).c)), 1], { ...clamp, easing: Easing.inOut(Easing.quad) })
                    if (frame < t0) return null
                    const head = th.at(f)
                    // Después del remate, una cuenta recorre cada hilo hacia SellNode (sale por detrás de las fichas).
                    const beads = [0, 0.5].map(o => th.at(((frame - tHub) * 0.028 + r * 0.31 + o) % 1))
                    return (
                      <g key={r}>
                        <path d={th.d} fill="none" stroke={C.red} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - f} />
                        {/* La punta: una sola por el tramo común (la de la primera fila) */}
                        {f > 0 && f < 1 && (r === 0 || f < th.mergeAt) && <circle cx={head[0]} cy={head[1]} r={13} fill={C.red} />}
                        {frame > tHub + 4 && beads.map((b, k) => <circle key={k} cx={b[0]} cy={b[1]} r={10} fill="#fff" stroke={C.red} strokeWidth={5} />)}
                      </g>
                    )
                  })}
                </svg>

                {/* Las fichas: una por una, alternando por dónde llegan */}
                {LOGOS.map((b, i) => {
                  const { x, y } = cell(i)
                  const f0 = dealAt(i)
                  if (frame < f0) return null
                  // La primera columna se desliza desde la izquierda; las demás suben desde abajo, por donde aún no hay fichas.
                  const side = cell(i).c === 0
                  const p = interpolate(frame, [f0, f0 + 13], [0, 1], { ...clamp, easing: Easing.out(Easing.back(side ? 1.25 : 1)) })
                  const enter = side ? `translateX(${(1 - p) * -(x + TILE_W + 80)}px)` : `translateY(${(1 - p) * (1080 - y + 60)}px)`
                  const touch = Math.max(0, 1 - Math.abs(frame - checkAt(i) - 2) / 5) * 0.06
                  const wave = Math.max(0, 1 - Math.abs(frame - (tHub + 12 + i * 2)) / 5) * 0.05
                  return (
                    <div key={i} style={{ position: 'absolute', left: x, top: y, transform: `${enter} rotate(${(1 - p) * (side ? -7 : 5)}deg) scale(${1 + touch + wave})` }}>
                      <BrandTile brand={b} />
                      <Check from={checkAt(i)} />
                    </div>
                  )
                })}

                {/* SellNode: la ficha que abrió el iris; al nombrarlo se vuelve la tarjeta con el logo */}
                {swap < 1 && <div style={{ opacity: 1 - swap }}>{hubTile(bump, true)}</div>}
                {frame >= tHub && (
                  <div style={{ position: 'absolute', left: HUB.cx - cardW / 2, top: HUB.cy - cardH / 2, width: cardW, height: cardH, borderRadius: 52 - landed * 12, overflow: 'hidden', backgroundColor: C.black, boxShadow: '0 2px 6px rgba(21,23,24,0.1), 0 40px 90px rgba(21,23,24,0.34)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: Math.min(1, swap * 2) }}>
                    <Img src={staticFile('brand/sellnode-logo-inversa.svg')} style={{ width: 384, flex: 'none', opacity: landed, transform: `scale(${cardW / HUB.w})` }} />
                    <div style={{ position: 'absolute', top: 0, bottom: 0, left: `${shine}%`, width: '22%', background: 'linear-gradient(100deg, transparent, rgba(255,255,255,0.3), transparent)', transform: 'skewX(-18deg)' }} />
                  </div>
                )}
              </AbsoluteFill>
            </AbsoluteFill>
          )}

          {/* El borde del iris: un aro rojo que nace en la ficha */}
          {iris > 0 && iris < 1 && (
            <div style={{ position: 'absolute', left: HUB.cx - iris * R, top: HUB.cy - iris * R, width: iris * R * 2, height: iris * R * 2, borderRadius: '50%', border: `14px solid ${C.red}`, boxSizing: 'border-box', opacity: 1 - iris * iris }} />
          )}
        </AbsoluteFill>
      </Impact>

      {/* ── Sonido ── */}
      {BARS.map((_, k) => <Sfx key={`b${k}`} at={2 + k * 17} name="click" volume={0.14} pitch={1 + k * 0.05} />)}
      <Sfx at={tBel} name="click" volume={0.3} />
      <Sfx at={tGulp} name="whoosh" volume={0.12} />
      <Sfx at={tGulp + 9} name="pop" volume={0.24} />
      <Sfx at={tIris - 1} name="whoosh" volume={0.18} />
      {LOGOS.map((_, i) => <Sfx key={`d${i}`} at={dealAt(i) + 8} name="pop" volume={0.2} pitch={1 + i * 0.06} />)}
      {LOGOS.map((_, i) => <Sfx key={`c${i}`} at={checkAt(i)} name="click" volume={0.22} pitch={1 + (cell(i).c * ROWS + cell(i).r) * 0.06} />)}
      <Sfx at={tSell - 12} name="riser" volume={0.16} />
      <Sfx at={tHub + 6} name="ding" volume={0.2} />
    </AbsoluteFill>
  )
}
