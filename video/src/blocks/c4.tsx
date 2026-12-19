import type { CSSProperties, ReactNode } from 'react'
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion'

import { AppShot, Count, Impact, MaskUp, Reveal, Say, Scene, Sfx, clamp, indexOf, range, useAt, type BlockProps } from '../kit'
import { LineIcon, LogoTile, MetaLogo } from '../logos'
import { C, FONT, GRID, INK, PAPER, TYPE } from '../theme'

/**
 * C4 · Qué anuncio escalar. Cuatro escenas y cuatro transiciones distintas:
 *  1. La pregunta, junto a cuatro anuncios en gris y el aro que no se decide.
 *     Ahí mismo se conecta la cuenta de Meta: el interruptor se enciende y de
 *     su perilla sale el iris que abre la app.
 *  2. La vista de Atribución: el cursor abre un anuncio y la cámara baja cifra
 *     por cifra; cada dato es protagonista y luego se apila a la derecha.
 *  3. «Atribución real, de punta a punta»: el recorrido del anuncio al cobro.
 *  4. La comparación: el anuncio que trae dinero contra el del mejor CPL.
 * Rojo: la duda, las marcas de la vista y lo que se tacha. Verde salvia: lo
 * conectado y el dinero que sí entró. Las cifras son las de la vista
 * (content/adsPanels.ts).
 */

const ease = { ...clamp, easing: Easing.inOut(Easing.cubic) }
const easeOut = { ...clamp, easing: Easing.out(Easing.cubic) }
const easeIn = { ...clamp, easing: Easing.in(Easing.cubic) }
const back = { ...clamp, easing: Easing.out(Easing.back(1.4)) }
const bold = (size: number, tracking = size >= 104 ? '-0.045em' : '-0.03em'): CSSProperties => ({ fontSize: size, fontWeight: 700, letterSpacing: tracking })
const DOTS_DARK = 'radial-gradient(rgba(255,255,255,0.07) 2px, transparent 2.5px)'
const DOTS_LIGHT = 'radial-gradient(rgba(21,23,24,0.07) 2px, transparent 2.5px)'
const CARD_SHADOW = '0 2px 6px rgba(21,23,24,0.06), 0 36px 80px rgba(21,23,24,0.14)'

/* ─────────────── Piezas ─────────────── */

/** Registros de los cuatro anuncios de la vista. */
const REGS = [412, 298, 241, 54]
const TW = 330
const TH = 440
const TX = (i: number) => 1100 + (i % 2) * (TW + 40)
const TY = (i: number) => 78 + Math.floor(i / 2) * (TH + 44)
/** El aro recorre los anuncios en círculo. */
const HOP = [0, 1, 3, 2]

function Check({ size, p, color = '#fff', width = 4 }: { size: number; p: number; color?: string; width?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" style={{ flex: 'none' }}>
      <path d="M10.5 20.500 L17.200 27.200 L30 13.500" fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} />
    </svg>
  )
}

/** Un anuncio, en gris: su creativo, el logo de Meta y sus registros. `ok` (0 a 1): ya entró a SellNode. */
function AdTile({ i, on, ok }: { i: number; on: boolean; ok: number }) {
  return (
    <div style={{ width: TW, height: TH, borderRadius: 28, backgroundColor: '#1B1D1F', border: `2px solid ${ok > 0.5 ? C.sage : '#34383B'}`, boxSizing: 'border-box', position: 'relative', transform: `scale(${on ? 1.04 : 1})`, fontFamily: FONT }}>
      <div style={{ height: 262, borderRadius: '26px 26px 0 0', backgroundColor: '#26292C', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ width: 76, height: 76, borderRadius: '50%', border: '3px solid #5C605F', color: '#5C605F', fontSize: 28, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>▶</div>
      </div>
      <div style={{ padding: '18px 20px', color: '#fff' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, ...bold(TYPE.micro), whiteSpace: 'nowrap' }}>
          <MetaLogo size={40} /> Anuncio {i + 1}
        </div>
        <div style={{ ...bold(40), color: PAPER.soft, marginTop: 4, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>{REGS[i]} registros</div>
      </div>
      <div style={{ position: 'absolute', top: -26, right: -22, width: 80, height: 80, borderRadius: '50%', backgroundColor: C.sage, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: Math.min(1, ok * 1.6), transform: `scale(${0.3 + ok * 0.7})`, boxShadow: '0 10px 30px rgba(0,0,0,0.45)' }}>
        <Check size={54} p={Math.min(1, ok * 1.3)} width={4.5} />
      </div>
    </div>
  )
}

/** Las cinco cifras de la ficha, en el orden en que la voz las nombra. */
const FIGS = [
  { label: 'Invirtió', pill: 'Invirtió', to: 1840, prefix: '$', suffix: '', decimals: 0 },
  { label: 'Costo por registro', pill: 'Por registro', to: 4.47, prefix: '$', suffix: '', decimals: 2 },
  { label: 'Vendió', pill: 'Vendió', to: 15000, prefix: '$', suffix: '', decimals: 0 },
  { label: 'Ya cobraste', pill: 'Cobrado', to: 11600, prefix: '$', suffix: '', decimals: 0 },
  { label: 'ROAS', pill: 'ROAS', to: 8.2, prefix: '', suffix: '×', decimals: 1 },
]
const money = (v: number, decimals = 0) => `$${v.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}`
/** Filas de la ficha, en fracciones de la ventana. */
const ROW = { x: 0.361, w: 0.278, h: 0.0344 }
const rowY = (center: number) => center - ROW.h / 2
const COL_X = 1180
const COL_W = 620
const HERO_Y = 548
const PILL_H = 88
const PILL_STEP = PILL_H + 14

/** Los pasos del recorrido de una venta que importan para atribuir. */
const STEPS = ['Anuncio', 'Registro', 'Llamada', 'Venta', 'Cobro']
const NX = (i: number) => 230 + i * 365
const NODE = 156

function StepIcon({ i, lit }: { i: number; lit: boolean }) {
  const color = i === 4 && lit ? '#fff' : lit ? C.ink : INK.soft
  if (i === 0) return <span style={{ display: 'inline-flex', filter: lit ? undefined : 'grayscale(1)', opacity: lit ? 1 : 0.45 }}><MetaLogo size={84} /></span>
  if (i === 2) return <LineIcon name="call" size={84} color={color} />
  if (i === 4) return <span style={{ ...bold(92, '0'), color, lineHeight: 1 }}>$</span>
  return (
    <svg width={84} height={84} viewBox="0 0 24 24" aria-hidden>
      {i === 1 ? (
        <>
          <rect x="5" y="3.500" width="14" height="17" rx="2.200" fill="none" stroke={color} strokeWidth={1.7} />
          <path d="M8.500 8.500h7M8.500 12h7M8.500 15.500h4" fill="none" stroke={color} strokeWidth={1.7} strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="12" cy="12" r="8.800" fill="none" stroke={color} strokeWidth={1.7} />
          <path d="M8 12.300l2.800 2.800L16.200 9.500" fill="none" stroke={color} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
    </svg>
  )
}

const grey = (w: number, h = 26, color: string = C.line): ReactNode => <div style={{ width: w, height: h, borderRadius: h / 2, backgroundColor: color, flex: 'none' }} />

/** Tarjeta de un anuncio en la comparación final: blanca, con el creativo en gris. */
function AdCard({ name, piece, regs, cpl, paid, roas, good, land, cplMark, moneyFrom, win, lose, sticker }: { name: string; piece: string; regs: string; cpl: string; paid: number; roas: string; good: boolean; land: number; cplMark: number; moneyFrom: number; win: number; lose: number; sticker: ReactNode }) {
  const frame = useCurrentFrame()
  const shown = frame >= moneyFrom
  const up = interpolate(frame, [moneyFrom, moneyFrom + 9], [0, 1], { ...clamp, easing: Easing.out(Easing.exp) })
  const stat = (label: string, value: ReactNode, style?: CSSProperties) => (
    <div style={{ width: 500, flex: 'none' }}>
      <div style={{ ...bold(TYPE.micro), color: INK.mid }}>{label}</div>
      <div style={{ ...bold(76), lineHeight: 1.12, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap', ...style }}>{value}</div>
    </div>
  )
  return (
    <div style={{ width: 810, position: 'relative', opacity: Math.min(1, land * 1.5), transform: `translateY(${(1 - land) * 220 - win * 16}px) scale(${1 + win * 0.03 - lose * 0.04})`, filter: lose > 0.01 ? `grayscale(${lose})` : undefined, fontFamily: FONT, color: C.ink }}>
      <div style={{ position: 'relative', backgroundColor: '#fff', borderRadius: 32, padding: 36, boxSizing: 'border-box', boxShadow: `${CARD_SHADOW}${win > 0.01 ? `, 0 0 0 ${win * 7}px ${C.sage}` : ''}` }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
          <div style={{ width: 116, height: 116, borderRadius: 24, backgroundColor: '#E6E3DC', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>
            <div style={{ width: 58, height: 58, borderRadius: '50%', border: `3px solid ${INK.soft}`, color: INK.soft, fontSize: 22, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>▶</div>
          </div>
          <div>
            <div style={{ ...bold(52), whiteSpace: 'nowrap', lineHeight: 1.12 }}>{name}</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, ...bold(TYPE.micro), color: INK.mid, marginTop: 4, whiteSpace: 'nowrap' }}>
              <MetaLogo size={40} /> {piece}
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', marginTop: 24 }}>
          {stat('Registros', regs)}
          {stat('CPL', <span style={{ position: 'relative', display: 'inline-block' }}><span style={{ position: 'absolute', left: -14, right: -14, top: 4, bottom: 4, borderRadius: 16, border: `4px solid ${C.ink}`, opacity: Math.min(1, cplMark * 1.5) * (1 - lose), transform: `scale(${1.25 - Math.min(1, cplMark) * 0.25})` }} />{cpl}</span>)}
        </div>
        <div style={{ height: 3, backgroundColor: C.line, margin: '18px 0 16px' }} />
        <div style={{ display: 'flex', alignItems: 'flex-end' }}>
          <div style={{ width: 500, flex: 'none' }}>
            <div style={{ ...bold(TYPE.micro), color: INK.mid }}>Cobrado</div>
            <div style={{ height: 146, overflow: 'hidden', position: 'relative' }}>
              <div style={{ position: 'absolute', left: 0, top: 58, opacity: 1 - up }}>{grey(330, 34)}</div>
              <div style={{ ...bold(112, '-0.045em'), lineHeight: '146px', color: good ? C.sage : C.ink, whiteSpace: 'nowrap', transform: `translateY(${(1 - up) * 105}%)` }}>
                {shown ? <Count from={moneyFrom} to={paid} prefix="$" frames={16} /> : null}
              </div>
            </div>
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ ...bold(TYPE.micro), color: INK.mid }}>ROAS</div>
            <div style={{ height: 146, overflow: 'hidden', position: 'relative' }}>
              <div style={{ position: 'absolute', left: 0, top: 58, opacity: 1 - up }}>{grey(150, 34)}</div>
              <div style={{ ...bold(76), lineHeight: '146px', whiteSpace: 'nowrap', paddingTop: 14, transform: `translateY(${(1 - up) * 105}%)` }}>{roas}</div>
            </div>
          </div>
        </div>
        {lose > 0.01 && <div style={{ position: 'absolute', inset: 0, borderRadius: 32, backgroundColor: C.ivory, opacity: lose * 0.6 }} />}
      </div>
      <div style={{ opacity: 1 - lose * 0.45 }}>{sticker}</div>
    </div>
  )
}

export function C4({ words, dur }: BlockProps) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const at = useAt(words)
  const endOf = (word: string, nth = 0) => {
    const i = indexOf(words, word, nth)
    return i < 0 ? 0 : Math.round(words[i].end * fps)
  }
  const from = (word: string, n: number, nth = 0) => {
    const i = indexOf(words, word, nth)
    return i < 0 ? [] : words.slice(i, i + n)
  }

  /* ── Tiempos, todos tomados de la voz ── */
  const tAsk = at('que', 1) - 2
  const tScale = at('escalar')
  const tConn = at('conectas') - 3
  const tTog = at('cuenta') - 4
  const tOn = at('meta')
  const tIris = endOf('meta') + 2
  const tClick = at('cualquier') + 6
  const markAt = [at('lo'), at('cuanto'), at('cuanto', 1), at('cuanto', 2), at('y', 1) + 2]
  const heroAt = [at('invirtio') - 6, at('costo') - 3, at('vendio') - 3, at('cobraste') - 6, at('roas') - 2]
  const tRegs = at('registro') - 2
  const tDiv = at('sobre') - 2
  const tSoldHl = at('vendido') - 2
  const tReal = at('atribucion') - 2
  const tRealHit = at('real')
  const tNodeA = at('punta') - 1
  const tNodeB = at('punta', 1) + 2
  const tScroll = at('ya', 1) - 9
  const tMetaLogo = at('meta', 1) - 1
  const tPick = at('escalas') - 4
  const tCpl = at('anuncio', 2) + 4
  const tMoney = at('dinero', 1)
  const tNot = at('no', 1) - 1
  const tStrike = at('registros') + 10

  /* ── Escena 1 ── */
  const hops = frame < tScale ? Math.floor(Math.max(0, frame - 2) / 6) : Math.floor(Math.max(0, tScale - 2) / 6) + 1 + Math.floor((frame - tScale) / 3)
  const ringAt = HOP[hops % 4]
  const ringGone = interpolate(frame, [tConn - 2, tConn + 3], [0, 1], easeOut)
  const kick = interpolate(frame, [tAsk, tAsk + 8], [0, 1], ease)
  const exit = (k: number, dimmed = 1): CSSProperties => {
    const e = interpolate(frame, [tConn - 2 + k, tConn + 2 + k], [0, 1], easeIn)
    return { opacity: (1 - e) * dimmed, transform: `translateY(${-e * 150}px)` }
  }
  const togIn = spring({ frame: frame - tTog, fps, config: { damping: 10, mass: 0.6 } })
  const knob = spring({ frame: frame - tOn, fps, config: { damping: 11, mass: 0.5 } })
  const deIn = interpolate(frame, [at('de') - 2, at('de') + 7], [0, 1], back)
  const metaPop = spring({ frame: frame - at('meta') + 3, fps, config: { damping: 9, mass: 0.6 } })
  const iris = interpolate(frame, [tIris, tIris + 13], [0, 1], ease)
  // Centro de la perilla encendida (273, 791) llevado a pantalla: la escena 1 ya creció con su empuje de cámara.
  const s1 = 1 + (0.05 * (tIris + 6 + 99)) / (tIris + 14 + 99)
  const IRIS_X = 960 + (273 - 960) * s1
  const IRIS_Y = 540 + (791 - 540) * s1

  /* ── Escena 2: el cursor y la columna de cifras ── */
  const pf = [tIris + 4, Math.max(tIris + 5, tClick - 8), Math.max(tIris + 6, tClick - 1)]
  const px = interpolate(frame, pf, [0.34, 0.15, 0.115], ease)
  const py = interpolate(frame, pf, [0.69, 0.535, 0.408], ease)
  const hoverRow = Math.floor((py - 0.369) / 0.0625)
  const hovering = hoverRow >= 0 && hoverRow <= 3
  const clickRing = interpolate(frame, [tClick, tClick + 10], [0, 1], easeOut)
  const hero = heroAt.filter(f => frame >= f).length - 1
  const hl = interpolate(frame, [tSoldHl, tSoldHl + 6], [0, 1], easeOut)

  /* ── Escena 3 ── */
  const run = interpolate(frame, [tNodeA + 2, tNodeB], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) })
  const litAt = STEPS.map((_, i) => {
    if (i === 0) return tNodeA
    for (let f = tNodeA + 2; f <= tNodeB; f++) {
      if (interpolate(f, [tNodeA + 2, tNodeB], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) }) >= i / 4 - 0.02) return f
    }
    return tNodeB
  })
  const scroll = interpolate(frame, [tScroll, tScroll + 12], [0, 1], ease)
  const lineY = 668 - scroll * 368
  const loop = frame > tNodeB + 8 ? ((frame - tNodeB - 8) % 34) / 34 : -1
  const loopX = loop < 0 ? 0 : interpolate(loop, [0, 1], [NX(0), NX(4)], { easing: Easing.inOut(Easing.quad) })
  const cashBeat = loop < 0 ? 0 : Math.max(0, 1 - Math.abs(loop - 1) * 8) + Math.max(0, 1 - loop * 8)
  const metaLogoPop = spring({ frame: frame - tMetaLogo, fps, config: { damping: 9, mass: 0.6 } })

  /* ── Escena 4 ── */
  const push = interpolate(frame, [tPick - 2, tPick + 9], [0, 1], ease)
  const landA = spring({ frame: frame - tPick - 1, fps, config: { damping: 14, mass: 0.7 } })
  const landB = spring({ frame: frame - tPick - 4, fps, config: { damping: 14, mass: 0.7 } })
  const cplMark = spring({ frame: frame - tCpl, fps, config: { damping: 10, mass: 0.5 } })
  const win = spring({ frame: frame - tMoney - 2, fps, config: { damping: 10, mass: 0.6 } })
  const lose = interpolate(frame, [tNot, tNot + 9], [0, 1], easeOut)
  const sweep = interpolate(frame, [tMoney, tMoney + 7], [0, 1], easeOut)
  const strike = interpolate(frame, [tStrike, tStrike + 8], [0, 1], { ...clamp, easing: Easing.out(Easing.exp) })
  const badge = spring({ frame: frame - tMoney - 7, fps, config: { damping: 9, mass: 0.5 } })
  const arrowBob = frame > tMoney + 20 ? Math.sin((frame - tMoney - 20) / 5) * 5 : 0
  const iEsc = indexOf(words, 'escalas')

  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      {/* ── 1 · La pregunta y la cuenta de Meta ── */}
      <Scene from={-99} to={tIris + 14} cut>
        <Impact soft={[tScale]} punches={[at('dinero')]}>
          <AbsoluteFill style={{ backgroundColor: C.black, color: '#fff' }}>
            <AbsoluteFill style={{ backgroundImage: DOTS_DARK, backgroundSize: '56px 56px', backgroundPosition: `${frame * 0.35}px ${frame * 0.22}px` }} />

            {/* La pregunta: está entera desde el primer cuadro y se enciende con la voz */}
            <div style={{ position: 'absolute', left: GRID.marginX, top: 186, ...exit(0, 1 - kick * 0.45) }}>
              {[range(words, 'ahora', 'decision'), range(words, 'que', 'mueve')].map((row, k) => (
                <Say key={k} words={row} ghost clean align="left" style={{ ...bold(76), color: PAPER.mid, lineHeight: 1.14, flexWrap: 'nowrap' }} />
              ))}
            </div>
            <div style={{ position: 'absolute', left: GRID.marginX, top: 392, ...exit(1) }}>
              <Say words={from('que', 2, 1)} labels={['¿Qué', 'anuncio']} ghost align="left" style={{ ...bold(132, '-0.05em'), lineHeight: 1.1, flexWrap: 'nowrap' }} />
            </div>
            <div style={{ position: 'absolute', left: GRID.marginX - 6, top: 536, ...exit(2) }}>
              <Say words={from('escalar', 1)} labels={['escalar?']} ghost mark={['escalar']} align="left" style={{ ...bold(200, '-0.05em'), lineHeight: 1.12, flexWrap: 'nowrap' }} />
            </div>

            {/* «Conectas tu cuenta de Meta» y el interruptor */}
            {frame >= tConn && (
              <>
                <div style={{ position: 'absolute', left: GRID.marginX, top: 150 }}>
                  <Say words={from('conectas', 1)} align="left" style={{ ...bold(TYPE.display, '-0.05em'), lineHeight: 1.1 }} />
                </div>
                <MaskUp from={at('tu') - 2} style={{ position: 'absolute', left: GRID.marginX, top: 315, height: 170 }}>
                  <div style={{ ...bold(TYPE.display, '-0.05em'), lineHeight: '170px', whiteSpace: 'nowrap' }}>tu cuenta</div>
                </MaskUp>
                <div style={{ position: 'absolute', left: GRID.marginX, top: 480, display: 'flex', alignItems: 'center', gap: 34, opacity: Math.min(1, Math.max(0, deIn) * 1.6), transform: `translateX(${(1 - deIn) * -260}px)` }}>
                  <div style={{ ...bold(TYPE.display, '-0.05em'), lineHeight: '170px', whiteSpace: 'nowrap' }}>de Meta</div>
                  <div style={{ opacity: Math.min(1, metaPop * 1.6), transform: `scale(${0.3 + metaPop * 0.7}) rotate(${(1 - metaPop) * -20}deg)` }}>
                    <LogoTile size={132}><MetaLogo size={88} /></LogoTile>
                  </div>
                </div>
                <div style={{ position: 'absolute', left: GRID.marginX, top: 740, display: 'flex', alignItems: 'center', gap: 34, opacity: Math.min(1, togIn * 1.6), transform: `scale(${0.5 + togIn * 0.5})`, transformOrigin: 'left center' }}>
                  <div style={{ width: 210, height: 108, borderRadius: 54, backgroundColor: knob > 0.5 ? C.sage : '#26292C', border: `3px solid ${knob > 0.5 ? C.sage : '#4A4E50'}`, boxSizing: 'border-box', position: 'relative', flex: 'none' }}>
                    <div style={{ position: 'absolute', top: 9, left: 9 + knob * 102, width: 84, height: 84, borderRadius: '50%', backgroundColor: '#fff', boxShadow: '0 6px 16px rgba(0,0,0,0.4)' }} />
                  </div>
                  <div style={{ ...bold(TYPE.body), whiteSpace: 'nowrap', color: '#fff', opacity: Math.min(1, Math.max(0, knob) * 1.6), transform: `translateX(${(1 - Math.min(1, Math.max(0, knob))) * 30}px) scale(${1 + Math.max(0, 1 - Math.abs(frame - tOn - 4) / 4) * 0.1})`, transformOrigin: 'left center' }}>Conectada</div>
                </div>
              </>
            )}

            {/* Los cuatro anuncios y el aro que no se decide */}
            {REGS.map((_, i) => {
              const land = spring({ frame: frame + 16 - i * 2, fps, config: { damping: 13, mass: 0.7 } })
              const ok = spring({ frame: frame - tOn - 3 - HOP.indexOf(i), fps, config: { damping: 9, mass: 0.5 } })
              return (
                <div key={i} style={{ position: 'absolute', left: TX(i), top: TY(i), transform: `translateY(${(1 - land) * 200}px)`, opacity: Math.min(1, land * 1.4) }}>
                  <AdTile i={i} on={ringAt === i && ringGone < 0.5} ok={ok} />
                </div>
              )
            })}
            <div style={{ position: 'absolute', left: TX(ringAt) - 14, top: TY(ringAt) - 14, width: TW + 28, height: TH + 28, borderRadius: 40, border: `7px solid ${C.red}`, boxSizing: 'border-box', boxShadow: '0 0 34px rgba(236,60,50,0.7)', opacity: frame >= 2 ? 1 - ringGone : 0 }} />
          </AbsoluteFill>
        </Impact>
      </Scene>

      {/* ── 2 · La vista: se abre un anuncio y la cámara baja cifra por cifra ── */}
      {frame >= tIris && (
        <AbsoluteFill style={iris < 1 ? { clipPath: `circle(${iris * 2150}px at ${IRIS_X}px ${IRIS_Y}px)` } : undefined}>
          <Scene from={tIris} to={tReal + 7} cut>
            <AppShot
              id="atribucion"
              hd
              until={tReal + 12}
              segs={[
                { from: tIris - 2, start: 4.62, rate: 1.6 },
                { from: tClick - 6, start: 6.04 },
                { from: tClick + 36, start: 7.46, rate: 0.1 },
              ]}
              keys={[
                { f: tIris, cx: 0.5, cy: 0.5, z: 1.02 },
                { f: tIris + 9, cx: 0.39, cy: 0.47, z: 1.45 },
                { f: tClick + 6, cx: 0.616, cy: 0.585, z: 1.9 },
                { f: markAt[0], cx: 0.602, cy: 0.62, z: 2.12 },
                { f: markAt[1], cx: 0.6, cy: 0.628, z: 2.15 },
                { f: markAt[2], cx: 0.597, cy: 0.64, z: 2.19 },
                { f: markAt[3], cx: 0.594, cy: 0.655, z: 2.22 },
                { f: markAt[4], cx: 0.591, cy: 0.668, z: 2.26 },
              ]}
              marks={[
                { from: markAt[0], to: markAt[1], ...ROW, y: rowY(0.575) },
                { from: markAt[1], to: markAt[2], ...ROW, y: rowY(0.609) },
                { from: markAt[2], to: markAt[3], ...ROW, y: rowY(0.644), h: ROW.h * 2 + 0.0005 },
                { from: markAt[3], to: markAt[4], ...ROW, y: rowY(0.713) },
                { from: markAt[4], to: tReal + 12, ...ROW, y: rowY(0.747) },
              ]}
              inside={
                <>
                  {/* La fila bajo el cursor */}
                  {hovering && frame >= pf[0] && frame < tClick + 2 && <div style={{ position: 'absolute', left: '1.200%', width: '97.600%', top: `${(0.369 + hoverRow * 0.0625) * 100}%`, height: '6.250%', backgroundColor: 'rgba(21,23,24,0.055)' }} />}
                  {/* Resto de un dominio viejo en la ficha: se tapa con el color de su fondo */}
                  {frame >= tClick + 1 && <div style={{ position: 'absolute', left: '41.200%', top: '23.600%', width: '14.300%', height: '2.800%', backgroundColor: '#F5F4ED' }} />}
                  {frame >= pf[0] - 3 && frame < tClick + 12 && (
                    <div style={{ position: 'absolute', left: `${px * 100}%`, top: `${py * 100}%`, opacity: interpolate(frame, [pf[0] - 3, pf[0]], [0, 1], easeOut) * interpolate(frame, [tClick + 6, tClick + 12], [1, 0], easeIn) }}>
                      <div style={{ position: 'absolute', left: -26, top: -26, width: 52, height: 52, borderRadius: '50%', border: `4px solid ${C.red}`, opacity: frame >= tClick ? 1 - clickRing : 0, transform: `scale(${0.4 + clickRing * 1.6})` }} />
                      <svg width="34" height="42" viewBox="0 0 26 32" style={{ position: 'absolute', left: -4, top: -3, filter: 'drop-shadow(0 3px 5px rgba(0,0,0,0.35))', transform: `scale(${frame >= tClick - 1 && frame < tClick + 3 ? 0.86 : 1})`, transformOrigin: '4px 3px' }}>
                        <path d="M2 2 L2 25 L8.500 19.500 L12.500 29 L16.500 27.300 L12.600 18 L21 18 Z" fill="#151718" stroke="#fff" strokeWidth="2" strokeLinejoin="round" />
                      </svg>
                    </div>
                  )}
                </>
              }
            >
              {/* Las cifras que ya se nombraron, apiladas */}
              {FIGS.slice(0, 4).map((f, k) => {
                const t0 = markAt[k + 1]
                if (frame < t0) return null
                const p = spring({ frame: frame - t0, fps, config: { damping: 14, mass: 0.6 } })
                let up = 0
                for (let j = k + 2; j < markAt.length; j++) up += spring({ frame: frame - markAt[j], fps, config: { damping: 14, mass: 0.6 } })
                const used = k === 0 || k === 2
                return (
                  <div key={f.pill} style={{ position: 'absolute', left: COL_X, top: HERO_Y - PILL_STEP * (p + up), width: COL_W, height: PILL_H, borderRadius: 26, boxSizing: 'border-box', padding: '0 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', backgroundColor: k === 3 ? C.sage : C.ink, color: '#fff', boxShadow: `0 16px 40px rgba(0,0,0,0.28)${used && hl > 0.01 ? `, 0 0 0 ${hl * 5}px #fff` : ''}`, opacity: Math.min(1, p * 2), transform: `scale(${0.9 + Math.min(1, p) * 0.1 + (used ? hl * 0.03 : 0)})`, fontFamily: FONT }}>
                    <span style={{ ...bold(TYPE.micro), color: k === 3 ? '#fff' : PAPER.soft, whiteSpace: 'nowrap', opacity: used ? 1 : 1 - hl * 0.55 }}>{f.pill}</span>
                    <span style={{ ...bold(52), fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap', opacity: used ? 1 : 1 - hl * 0.55 }}>{money(f.to, f.decimals)}</span>
                  </div>
                )
              })}

              {/* La cifra que se está nombrando: cada una entra distinto */}
              {FIGS.map((f, k) => {
                const t0 = heroAt[k]
                const t1 = k < 4 ? markAt[k + 1] : 1e7
                if (k !== hero && !(k === hero - 1 && frame < t1 + 6)) return null
                if (frame > t1 + 6) return null
                const s = spring({ frame: frame - t0, fps, config: { damping: k === 2 ? 8 : 12, mass: 0.6 } })
                const q = interpolate(frame, [t0, t0 + 9], [0, 1], { ...clamp, easing: Easing.out(Easing.exp) })
                const out = interpolate(frame, [t1, t1 + 5], [0, 1], easeIn)
                const enter = [
                  `translateX(${(1 - interpolate(frame, [t0, t0 + 10], [0, 1], back)) * 420}px)`,
                  `translateY(${(1 - q) * 130}px)`,
                  `scale(${0.45 + s * 0.55})`,
                  `perspective(1100px) rotateX(${(1 - Math.min(1, s)) * -88}deg)`,
                  `scale(${1.4 - Math.min(1.05, s) * 0.4})`,
                ][k]
                const sub = k === 1 ? { from: tRegs, text: '412 registros' } : k === 4 ? { from: tDiv, text: '$15,000 ÷ $1,840' } : null
                return (
                  <div key={f.label} style={{ position: 'absolute', left: COL_X, top: HERO_Y, width: COL_W, opacity: Math.min(1, (k === 1 ? q : s) * 1.8) * (1 - out), transform: `translateY(${-out * 70}px) scale(${1 - out * 0.14}) ${enter}`, transformOrigin: k === 3 ? 'center top' : k === 4 ? 'left top' : 'center', clipPath: k === 1 && q < 1 ? `inset(0 0 ${(1 - q) * 100}% 0 round 32px)` : undefined, fontFamily: FONT }}>
                    <div style={{ backgroundColor: k === 3 ? C.sage : C.ink, color: '#fff', borderRadius: 32, padding: '26px 36px 22px', boxShadow: '0 2px 6px rgba(0,0,0,0.2), 0 36px 80px rgba(0,0,0,0.34)' }}>
                      <div style={{ ...bold(TYPE.micro), color: k === 3 ? '#fff' : PAPER.soft, whiteSpace: 'nowrap' }}>{f.label}{k === 4 && <span style={{ opacity: interpolate(frame, [tDiv, tDiv + 6], [0, 1], easeOut) }}> sobre lo vendido</span>}</div>
                      <div style={{ ...bold(k === 4 ? TYPE.display : 124, '-0.045em'), lineHeight: 1.1, whiteSpace: 'nowrap' }}>
                        <Count from={t0 + 1} to={f.to} prefix={f.prefix} suffix={f.suffix} decimals={f.decimals} frames={13} />
                      </div>
                      {sub && (
                        <MaskUp from={sub.from} style={{ height: 66 }}>
                          <div style={{ ...bold(52), lineHeight: '66px', color: PAPER.mid, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>{sub.text}</div>
                        </MaskUp>
                      )}
                    </div>
                  </div>
                )
              })}
            </AppShot>
          </Scene>
          {/* El borde del iris, del color del interruptor */}
          {iris < 1 && <div style={{ position: 'absolute', left: IRIS_X, top: IRIS_Y, width: 0, height: 0 }}><div style={{ position: 'absolute', left: -iris * 2150, top: -iris * 2150, width: iris * 4300, height: iris * 4300, borderRadius: '50%', border: `${14 + iris * 20}px solid ${C.sage}`, boxSizing: 'border-box' }} /></div>}
        </AbsoluteFill>
      )}

      {/* ── 3 · Atribución real, de punta a punta ── */}
      <Reveal at={tReal}>
        <AbsoluteFill style={{ transform: `translateY(${-push * 1080}px)` }}>
          <Scene from={tReal - 6} to={tPick + 10} cut>
            <Impact soft={[tRealHit]} tone="ivory">
              <AbsoluteFill style={{ backgroundColor: C.ivory, color: C.ink }}>
                <AbsoluteFill style={{ backgroundImage: DOTS_LIGHT, backgroundSize: '56px 56px', backgroundPosition: `${frame * 0.35}px ${frame * 0.22}px` }} />

                <div style={{ position: 'absolute', left: GRID.marginX, top: GRID.marginY, opacity: 1 - interpolate(frame, [tScroll, tScroll + 7], [0, 1], easeIn), transform: `translateY(${-scroll * 300}px)` }}>
                  <Say words={from('atribucion', 2)} clean mark={['real']} align="left" style={{ ...bold(176, '-0.05em'), lineHeight: 1.1, flexWrap: 'nowrap' }} />
                </div>
                <div style={{ position: 'absolute', left: GRID.marginX, top: 296, opacity: 1 - interpolate(frame, [tScroll + 2, tScroll + 9], [0, 1], easeIn), transform: `translateY(${-scroll * 300}px)` }}>
                  <Say words={from('de', 4, 1)} clean align="left" style={{ ...bold(TYPE.title), color: INK.mid, lineHeight: 1.1, flexWrap: 'nowrap' }} />
                </div>

                {/* El recorrido: del anuncio al cobro */}
                <div style={{ position: 'absolute', left: NX(0), top: lineY - 4, width: NX(4) - NX(0), height: 8, borderRadius: 4, backgroundColor: C.line }} />
                <div style={{ position: 'absolute', left: NX(0), top: lineY - 4, width: (NX(4) - NX(0)) * run, height: 8, borderRadius: 4, backgroundColor: C.ink }} />
                {loop >= 0 && <div style={{ position: 'absolute', left: loopX - 17, top: lineY - 17, width: 34, height: 34, borderRadius: '50%', backgroundColor: C.sage, boxShadow: '0 0 0 9px rgba(79,122,94,0.22)' }} />}
                {STEPS.map((label, i) => {
                  const lit = frame >= litAt[i]
                  const pop = spring({ frame: frame - litAt[i], fps, config: { damping: 8, mass: 0.5 } })
                  const cash = i === 4 && lit
                  const beat = i === 4 ? cashBeat * 0.08 : 0
                  return (
                    <div key={label}>
                      <div style={{ position: 'absolute', left: NX(i) - NODE / 2, top: lineY - NODE / 2, width: NODE, height: NODE, borderRadius: '50%', boxSizing: 'border-box', backgroundColor: cash ? C.sage : lit ? '#fff' : C.ivory, border: lit ? 'none' : `5px solid ${C.line}`, boxShadow: lit ? CARD_SHADOW : 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${lit ? 0.72 + pop * 0.28 + beat : 1})` }}>
                        <StepIcon i={i} lit={lit} />
                      </div>
                      <div style={{ position: 'absolute', left: NX(i) - 200, width: 400, top: lineY + NODE / 2 + 22, textAlign: 'center', ...bold(TYPE.label), color: cash ? C.sage : lit ? C.ink : INK.soft, opacity: lit ? 1 : 0.6 }}>{label}</div>
                    </div>
                  )
                })}

                {/* «Ya no dependes de lo que dice Meta» */}
                <div style={{ position: 'absolute', left: GRID.marginX, top: 566 }}>
                  <Say words={from('ya', 3, 1)} cap mark={['no']} align="left" style={{ ...bold(132, '-0.05em'), lineHeight: 1.14, flexWrap: 'nowrap' }} />
                </div>
                <div style={{ position: 'absolute', left: GRID.marginX, top: 722, display: 'flex', alignItems: 'center', gap: 36 }}>
                  <Say words={from('de', 5, 2)} clean align="left" style={{ ...bold(132, '-0.05em'), lineHeight: 1.14, flexWrap: 'nowrap' }} />
                  <div style={{ opacity: Math.min(1, metaLogoPop * 1.6), transform: `scale(${0.3 + metaLogoPop * 0.7}) rotate(${(1 - metaLogoPop) * 24}deg)` }}>
                    <LogoTile size={136}><MetaLogo size={90} /></LogoTile>
                  </div>
                </div>
              </AbsoluteFill>
            </Impact>
          </Scene>
        </AbsoluteFill>
      </Reveal>

      {/* ── 4 · El que trae dinero contra el que trae registros ── */}
      {frame >= tPick - 3 && (
        <AbsoluteFill style={{ transform: `translateY(${(1 - push) * 1080}px)` }}>
          <Scene from={tPick - 3} to={dur + 40} cut>
            <Impact strong={[tMoney]} tone="ivory">
              <AbsoluteFill style={{ backgroundColor: C.ivory, color: C.ink }}>
                <AbsoluteFill style={{ backgroundImage: DOTS_LIGHT, backgroundSize: '56px 56px', backgroundPosition: `${frame * 0.35}px ${frame * 0.22}px` }} />

                <div style={{ position: 'absolute', left: GRID.marginX, top: GRID.marginY, display: 'flex', alignItems: 'baseline', gap: '0 22px', ...bold(84, '-0.04em'), lineHeight: 1.16 }}>
                  <Say words={words.slice(iEsc, iEsc + 5)} align="left" style={{ flexWrap: 'nowrap' }} />
                  <span style={{ position: 'relative', display: 'inline-flex', padding: '0 0.16em', color: sweep > 0.3 ? '#fff' : C.ink }}>
                    <span style={{ position: 'absolute', inset: '0.06em 0 0.02em', backgroundColor: C.sage, borderRadius: '0.14em', transformOrigin: 'left', transform: `scaleX(${sweep}) rotate(-1.2deg)` }} />
                    <span style={{ position: 'relative' }}><Say words={words.slice(iEsc + 5, iEsc + 6)} clean align="left" /></span>
                  </span>
                </div>
                <div style={{ position: 'absolute', left: GRID.marginX, top: GRID.marginY + 100, display: 'flex', alignItems: 'baseline', gap: '0 22px', ...bold(84, '-0.04em'), lineHeight: 1.16, color: INK.mid }}>
                  <Say words={words.slice(iEsc + 6, iEsc + 10)} align="left" style={{ flexWrap: 'nowrap' }} />
                  <span style={{ position: 'relative' }}>
                    <Say words={words.slice(iEsc + 10, iEsc + 11)} clean align="left" />
                    <span style={{ position: 'absolute', left: -8, right: -8, top: '54%', height: 10, backgroundColor: C.red, transformOrigin: 'left', transform: `scaleX(${strike})` }} />
                  </span>
                </div>

                <div style={{ position: 'absolute', left: GRID.marginX, top: 366 }}>
                  <AdCard name="Escalar sin caos" piece="Video 03" regs="412" cpl="$4.47" paid={11600} roas="8.2×" good land={landA} cplMark={0} moneyFrom={tMoney} win={Math.min(1.1, win)} lose={0}
                    sticker={
                      <div style={{ position: 'absolute', top: -38, right: 34, display: 'flex', alignItems: 'center', gap: 12, backgroundColor: C.sage, color: '#fff', borderRadius: 999, padding: '10px 30px 10px 22px', ...bold(TYPE.micro), whiteSpace: 'nowrap', boxShadow: '0 12px 30px rgba(79,122,94,0.4)', opacity: Math.min(1, badge * 1.6), transform: `scale(${0.4 + badge * 0.6}) rotate(${(1 - badge) * -8}deg)` }}>
                        <svg width={44} height={44} viewBox="0 0 24 24" style={{ transform: `translateY(${-arrowBob}px)` }}>
                          <path d="M12 20V5M5.500 11.500L12 5l6.500 6.500" fill="none" stroke="#fff" strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - interpolate(frame, [tMoney + 9, tMoney + 17], [0, 1], easeOut)} />
                        </svg>
                        Escalar
                      </div>
                    }
                  />
                </div>
                <div style={{ position: 'absolute', left: GRID.marginX + 870, top: 366 }}>
                  <AdCard name="Del Excel al control" piece="Imagen 02" regs="241" cpl="$3.98" paid={2000} roas="3.1×" good={false} land={landB} cplMark={cplMark} moneyFrom={tMoney + 3} win={0} lose={lose}
                    sticker={<div style={{ position: 'absolute', top: -38, right: 34, backgroundColor: '#fff', color: C.ink, border: `4px solid ${C.ink}`, borderRadius: 999, padding: '8px 28px', ...bold(TYPE.micro), whiteSpace: 'nowrap', opacity: Math.min(1, cplMark * 1.6), transform: `scale(${0.4 + cplMark * 0.6}) rotate(${(1 - cplMark) * 8}deg)` }}>Mejor CPL</div>}
                  />
                </div>
              </AbsoluteFill>
            </Impact>
          </Scene>
        </AbsoluteFill>
      )}

      {/* ── Sonido ── */}
      {[3, 9, 15].map(f => <Sfx key={f} at={f} name="click" volume={0.2} />)}
      <Sfx at={tAsk + 3} name="pop" volume={0.2} />
      <Sfx at={tConn - 2} name="whoosh" volume={0.1} />
      <Sfx at={tTog + 1} name="pop" volume={0.22} />
      <Sfx at={at('meta') - 3} name="pop" volume={0.22} pitch={1.12} />
      <Sfx at={tOn + 2} name="ding" volume={0.22} />
      {HOP.map((_, k) => <Sfx key={`ok${k}`} at={tOn + 4 + k} name="click" volume={0.16} pitch={1 + k * 0.07} />)}
      <Sfx at={tIris} name="whoosh" volume={0.16} />
      <Sfx at={tClick} name="click" volume={0.42} />
      {[0, 1, 2].map(k => <Sfx key={`h${k}`} at={heroAt[k] + 1} name="pop" volume={0.23} pitch={1 + k * 0.06} />)}
      <Sfx at={heroAt[3] + 2} name="ding" volume={0.22} />
      <Sfx at={heroAt[4] + 1} name="pop" volume={0.25} pitch={1.19} />
      <Sfx at={tSoldHl} name="click" volume={0.22} />
      <Sfx at={litAt[0]} name="pop" volume={0.22} />
      {[1, 2, 3].map(i => <Sfx key={`n${i}`} at={litAt[i]} name="click" volume={0.18} pitch={1 + i * 0.07} />)}
      <Sfx at={litAt[4]} name="ding" volume={0.22} />
      <Sfx at={tScroll} name="whoosh" volume={0.1} />
      <Sfx at={at('no')} name="click" volume={0.3} />
      <Sfx at={tMetaLogo + 1} name="pop" volume={0.2} />
      <Sfx at={tPick - 2} name="whoosh" volume={0.16} />
      <Sfx at={tCpl + 1} name="pop" volume={0.2} />
      <Sfx at={tMoney - 12} name="riser" volume={0.16} />
      <Sfx at={tMoney + 3} name="ding" volume={0.22} />
      <Sfx at={tMoney + 8} name="pop" volume={0.2} pitch={1.12} />
      <Sfx at={tStrike} name="click" volume={0.4} />
    </AbsoluteFill>
  )
}
