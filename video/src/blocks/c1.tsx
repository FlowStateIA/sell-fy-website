import type { CSSProperties, ReactNode } from 'react'
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion'

import { Count, Impact, MaskUp, Reveal, Say, Scene, Sfx, clamp, indexOf, range, useAt, type BlockProps, type Word } from '../kit'
import { CrmGlyph, LineIcon, LogoTile, MetaLogo, ThoughtGlyph, WhatsAppLogo } from '../logos'
import { C, FONT, GRID, INK, PAPER, TYPE } from '../theme'

/**
 * C1 · Gancho. Es la vara de calidad del video. Cuatro escenas y cuatro
 * transiciones distintas, cada una nacida de lo que hay en pantalla:
 *  1. Los anuncios y la pregunta (abre ya dibujada: el primer cuadro es portada).
 *  2. A quién le habla: qué vende y cómo. La respuesta, «NO.», tapa el corte.
 *  3. Las herramientas sueltas: cada una es protagonista mientras se nombra y
 *     luego queda como ficha en su esquina; al final te aprietan a ti.
 *  4. Se apaga la luz: decidir a ciegas, y las tres dudas bajo una linterna.
 * Rojo solo para dolor y dinero. Sin verde: se guarda para los bloques de la solución.
 */

const ease = { ...clamp, easing: Easing.inOut(Easing.cubic) }
const easeOut = { ...clamp, easing: Easing.out(Easing.cubic) }
const easeIn = { ...clamp, easing: Easing.in(Easing.cubic) }
const bold = (size: number, tracking = size >= 104 ? '-0.045em' : '-0.03em'): CSSProperties => ({ fontSize: size, fontWeight: 700, letterSpacing: tracking })
const DOTS_DARK = 'radial-gradient(rgba(255,255,255,0.07) 2px, transparent 2.5px)'
const DOTS_LIGHT = 'radial-gradient(rgba(21,23,24,0.07) 2px, transparent 2.5px)'
const CARD_SHADOW = '0 2px 6px rgba(21,23,24,0.06), 0 36px 80px rgba(21,23,24,0.14)'

/* ─────────────── Piezas ─────────────── */

/** Tarjeta de una herramienta: logo, etiqueta y nombre. La usan también otros bloques. */
export function ToolCard({ tag, title, logo, extra }: { tag: string; title: string; logo: ReactNode; extra?: ReactNode }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 30, backgroundColor: '#fff', borderRadius: 32, padding: '30px 44px 30px 32px', boxShadow: CARD_SHADOW }}>
      <LogoTile size={120} flat>{logo}</LogoTile>
      <div>
        <div style={{ ...bold(TYPE.micro, '0.1em'), textTransform: 'uppercase', color: INK.mid, whiteSpace: 'nowrap' }}>{tag}</div>
        <div style={{ ...bold(TYPE.body), marginTop: 2, whiteSpace: 'nowrap' }}>{title}</div>
        {extra}
      </div>
    </div>
  )
}

const REGS = [412, 298, 241, 54, 187]
/** El orden en que el aro visita los anuncios. */
const HOP_ORDER = [1, 3, 0, 4, 2]
const TILE_W = 300
const TILE_GAP = 45

/** Un anuncio, en gris: su creativo, el logo de Meta y sus registros. */
function AdTile({ i, scale = 1, regFrom, strike = 0, money = 0, pulse = 0, hot = 0 }: { i: number; scale?: number; regFrom?: number; strike?: number; money?: number; pulse?: number; hot?: number }) {
  const frame = useCurrentFrame()
  return (
    <div style={{ width: TILE_W, height: 340, borderRadius: 26, backgroundColor: '#1B1D1F', border: '2px solid #34383B', boxSizing: 'border-box', position: 'relative', transform: `scale(${scale})`, transformOrigin: 'top left', fontFamily: FONT }}>
      <div style={{ height: 186, borderRadius: '24px 24px 0 0', backgroundColor: '#26292C', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, backgroundColor: '#fff', opacity: hot * 0.2 }} />
        <div style={{ width: 64, height: 64, borderRadius: '50%', border: `3px solid ${hot > 0.5 ? '#fff' : '#5C605F'}`, color: hot > 0.5 ? '#fff' : '#5C605F', fontSize: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${1 + hot * 0.3})` }}>▶</div>
        {/* Cada anuncio «se está reproduciendo», a su propio ritmo */}
        <div style={{ position: 'absolute', left: 0, bottom: 0, height: 7, width: `${(frame * (0.9 + i * 0.23) + i * 37) % 100}%`, backgroundColor: hot > 0.5 ? '#fff' : '#5C605F' }} />
      </div>
      <div style={{ padding: '14px 20px', color: '#fff' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, ...bold(38), whiteSpace: 'nowrap' }}>
          <MetaLogo size={34} /> Anuncio {i + 1}
        </div>
        {regFrom !== undefined && (
          <div style={{ position: 'relative', display: 'inline-block', marginTop: 6, ...bold(33), whiteSpace: 'nowrap', color: PAPER.soft, opacity: frame >= regFrom ? 1 : 0 }}>
            <Count from={regFrom} to={REGS[i]} frames={20} /> registros
            <span style={{ position: 'absolute', left: -4, right: -4, top: '54%', height: 5, backgroundColor: C.red, transformOrigin: 'left', transform: `scaleX(${strike})` }} />
          </div>
        )}
      </div>
      <div style={{ position: 'absolute', top: -30, right: -20, ...bold(TYPE.label), color: '#fff', backgroundColor: C.red, borderRadius: 18, padding: '2px 20px', opacity: Math.min(1, money * 1.6), transform: `scale(${(0.3 + money * 0.7) * (1 + pulse * 0.25)}) rotate(${6 - money * 6}deg)`, boxShadow: '0 10px 30px rgba(236,60,50,0.5)', whiteSpace: 'nowrap' }}>$ ?</div>
    </div>
  )
}

/** Anillo que se llena de tinta y dibuja su marca: «esto es lo tuyo». */
function Tick({ from, size = 76, pulseAt }: { from: number; size?: number; pulseAt?: number }) {
  const frame = useCurrentFrame()
  const fill = interpolate(frame, [from, from + 4], [0, 1], clamp)
  const draw = interpolate(frame, [from + 1, from + 7], [0, 1], easeOut)
  const pulse = pulseAt === undefined ? 0 : Math.max(0, 1 - Math.abs(frame - pulseAt) / 3) * 0.12
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" style={{ flex: 'none', transform: `scale(${1 + pulse})` }}>
      <circle cx="20" cy="20" r="17.5" fill={C.ink} fillOpacity={fill} stroke={C.ink} strokeWidth="2" />
      <path d="M11.5 20.5 L17.5 26.5 L29 14.5" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - draw} />
    </svg>
  )
}

const grey = (w: number | string, h = 18, color: string = C.line): ReactNode => <div style={{ width: w, height: h, borderRadius: h / 2, backgroundColor: color, flex: 'none' }} />

const OFFERS = [
  { text: 'Mentorías', word: 'mentorias' },
  { text: 'Programas high ticket', word: 'programas' },
  { text: 'Infoproductos', word: 'infoproductos' },
]
const CHANNELS: { text: string; word: string; nth: number; icon: 'call' | 'webinar' | 'play' }[] = [
  { text: 'Por llamada', word: 'por', nth: 0, icon: 'call' },
  { text: 'Con webinars', word: 'con', nth: 0, icon: 'webinar' },
  { text: 'Con un VSL', word: 'con', nth: 1, icon: 'play' },
]

/** Las cuatro herramientas: la palabra que trae su etiqueta, la que trae su nombre y su esquina. */
const TOOLS = [
  { tag: 'Tus leads', chip: 'Leads', title: 'CRM genérico', sub: 'leads', tool: 'crm', x: -560, y: -390, rot: -3, edge: -1 },
  { tag: 'Tus anuncios', chip: 'Anuncios', title: 'Otra plataforma', sub: 'anuncios', tool: 'otra', x: 560, y: -390, rot: 2.5, edge: 1 },
  { tag: 'Tu operación', chip: 'Operación', title: 'Grupos de WhatsApp', sub: 'operacion', tool: 'grupos', x: -560, y: 390, rot: 2, edge: -1 },
  { tag: 'Tus comisiones', chip: 'Comisiones', title: 'La memoria de alguien', sub: 'comisiones', tool: 'memoria', x: 560, y: 390, rot: -2, edge: 1 },
]

export function C1({ words, dur }: BlockProps) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const at = useAt(words)
  const endOf = (word: string, nth = 0) => {
    const i = indexOf(words, word, nth)
    return i < 0 ? 0 : Math.round(words[i].end * fps)
  }
  const slice = (from: string, nthFrom: number, to: string): Word[] => {
    const a = indexOf(words, from, nthFrom)
    const b = indexOf(words, to, 0, Math.max(a, 0))
    return a < 0 || b < 0 ? [] : words.slice(a, b + 1)
  }
  const logoOf = (i: number, size: number): ReactNode => [<CrmGlyph key="c" size={size} />, <MetaLogo key="m" size={size} />, <WhatsAppLogo key="w" size={size} />, <ThoughtGlyph key="t" size={size} beat={frame / 24} />][i]

  /* ── Tiempos, todos tomados de la voz ── */
  const tAd = at('anuncio')
  const tDin = at('dinero')
  const tCash = at('cobraste')
  const tMes = at('mes') + 6
  const tNoW = at('no')
  const tStrike = endOf('registros')
  const tEl = at('el', 1)
  const tMoney = at('dinero', 1)
  const tWho = at('si') - 2
  const tLo = at('lo') - 3
  const tNoHit = at('no', 1) - 2
  const tOpen = at('leads') - 6
  const tagAt = TOOLS.map(t => at(t.sub) - 2)
  const bodyAt = TOOLS.map(t => at(t.tool) - 2)
  const tNone = at('ninguna') - 2
  const dockAt = TOOLS.map((_, i) => (i < TOOLS.length - 1 ? tagAt[i + 1] - 4 : tNone - 2))
  const tYou = at('eres') - 2
  const tAdapt = at('adapta')
  const tThem = at('ellas')
  const tOff = at('y', 1) - 3
  const tBlind = at('ciegas')
  const dWords = [slice('que', 4, 'escalar'), slice('a', 2, 'llamadas'), slice('cuanto', 0, 'verdad')]
  const dAt = dWords.map(w => Math.round((w[0]?.start ?? 0) * fps) - 2)
  const tSure = at('verdad')

  /* ── Escena 1 ── */
  // El aro salta en desorden y desliza entre saltos: busca y no se decide.
  const hopAt = (f: number) => HOP_ORDER[(f < tAd ? Math.floor(Math.max(0, f - 2) / 5) : Math.floor(Math.max(0, tAd - 2) / 5) + Math.floor((f - tAd) / 3)) % 5]
  const ringPos = (hopAt(frame) * 2 + hopAt(frame - 1)) / 3
  const speed = Math.abs(hopAt(frame) - hopAt(frame - 1))
  // En «mes» el aro deja de buscar y se abre hasta abrazar los cinco: «¿cuál?».
  const all = spring({ frame: frame - tMes, fps, config: { damping: 11, mass: 0.6 } })
  const asking = Math.max(0, Math.min(1, all))
  const ringLeft = interpolate(all, [0, 1], [ringPos * (TILE_W + TILE_GAP) - 11 - speed * 14, -24])
  const ringTop = interpolate(all, [0, 1], [-37, -84])
  const ringW = interpolate(all, [0, 1], [TILE_W + 22 + speed * 28, 5 * TILE_W + 4 * TILE_GAP + 48])
  const ringH = interpolate(all, [0, 1], [388, 448])
  const shrink = interpolate(frame, [tNoW - 2, tNoW + 8], [0, 1], ease)
  const strike = interpolate(frame, [tStrike, tStrike + 8], [0, 1], { ...clamp, easing: Easing.out(Easing.exp) })
  const elIn = interpolate(frame, [tEl - 2, tEl + 4], [0, 1], easeOut)
  const money = spring({ frame: frame - tMoney, fps, config: { damping: 9, mass: 0.7 } })
  const drop = interpolate(frame, [tMoney, tMoney + 8], [0, 1], easeOut)
  const moneyPulse = Math.max(0, 1 - Math.abs(frame - tMoney - 3) / 6)
  const ring = interpolate(frame, [tMoney, tMoney + 12], [0, 1], easeOut)

  /* ── El «NO.» ── */
  const irisIn = interpolate(frame, [tNoHit, tNoHit + 6], [0, 1], easeIn)
  const irisOut = interpolate(frame, [tOpen, tOpen + 10], [0, 1], easeOut)
  const noPop = spring({ frame: frame - tNoHit - 1, fps, config: { damping: 8, mass: 0.7 } })

  /* ── Escena 3 ── */
  const hero = tagAt.filter(f => frame >= f).length - 1
  const dim = interpolate(frame, [tNone, tNone + 8], [0, 1], easeOut) * (1 - interpolate(frame, [tYou, tYou + 4], [0, 1], clamp))
  const rush = spring({ frame: frame - tYou, fps, config: { damping: 8, mass: 0.7 } })
  const squash = interpolate(frame, [tAdapt, tAdapt + 6, tAdapt + 14], [0, 1, 0.5], ease)
  const chipPulse = Math.max(0, 1 - Math.abs(frame - tThem - 3) / 6) * 0.08

  /* ── Escena 4 ── */
  const off = interpolate(frame, [tOff, tOff + 4], [0, 1], clamp)
  const park = spring({ frame: frame - dAt[0] + 2, fps, config: { damping: 14, mass: 0.6 } })
  const cur = dAt.filter(f => frame >= f).length - 1
  const close = interpolate(frame, [tBlind, tBlind + 6], [0, 1], easeOut)
  const end = interpolate(frame, [dur - 4, dur + 8], [0, 1], easeIn)
  const who = Math.floor(Math.max(0, frame - dAt[1]) / 6) % 3
  const prev = (who + 2) % 3
  const jump = spring({ frame: Math.max(0, frame - dAt[1]) % 6, fps, config: { damping: 14, mass: 0.4 } })
  const torchX = cur <= -1 ? 960 + Math.sin(frame / 17) * 260 : cur === 0 ? 960 + Math.sin((frame - dAt[0]) / 9) * 520 : cur === 1 ? 960 + (prev - 1 + (who - prev) * jump) * 440 : 960
  const torchY = interpolate(park, [0, 1], [520 + Math.cos(frame / 23) * 110, 815])
  const torchR = Math.max(1, (900 - close * 480) * (1 - end))
  const torch = `radial-gradient(circle ${torchR}px at ${torchX}px ${torchY}px, #000 0%, #000 45%, transparent 100%)`
  const locked = frame >= tSure + 6

  const doubt = (i: number, rows: { from: number; to: number; labels: string[] }[], mark: string[]) => {
    const f0 = dAt[i]
    const next = i < 2 ? dAt[i + 1] : 1e7
    if (frame < f0 - 1 || frame > next) return null
    const p = spring({ frame: frame - f0, fps, config: { damping: i === 2 ? 9 : 13, mass: 0.6 } })
    const out = interpolate(frame, [next - 7, next - 2], [0, 1], easeIn)
    const move = i === 0 ? `translateY(${(1 - p) * 120}px)` : i === 1 ? `translateX(${(1 - p) * 420}px)` : `scale(${1.15 - p * 0.15})`
    const leave = i === 0 ? `translateX(${-out * 520}px)` : `translateY(${-out * 180}px)`
    return (
      <div key={i} style={{ position: 'absolute', left: 0, right: 0, top: 300, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: (1 - out) * (1 - end), transform: `${leave} ${move}` }}>
        {rows.map((r, k) => (
          <Say key={k} words={dWords[i].slice(r.from, r.to)} labels={r.labels} mark={mark} style={{ ...bold(132, '-0.05em'), lineHeight: 1.14 }} />
        ))}
      </div>
    )
  }

  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      {/* ── 1 · Los anuncios y la pregunta ── */}
      <Scene from={-99} to={tWho + 7} cut>
        <Impact hits={[tMoney]} punches={[tAd, tDin, tMes]}>
          <AbsoluteFill style={{ backgroundColor: C.black, color: '#fff' }}>
            <AbsoluteFill style={{ backgroundImage: DOTS_DARK, backgroundSize: '56px 56px', backgroundPosition: `${frame * 0.35}px ${frame * 0.22}px` }} />

            {/* La pregunta: está entera desde el primer cuadro y se enciende con la voz */}
            <div style={{ position: 'absolute', left: GRID.marginX, top: GRID.marginY, transformOrigin: 'top left', transform: `scale(${1 - shrink * 0.48})`, opacity: 1 - shrink * 0.7 }}>
              {[range(words, 'sabes', 'anuncio'), range(words, 'te', 'dinero'), slice('que', 1, 'mes')].map((row, k) => (
                <Say key={k} words={row} ghost align="left" mark={['dinero']} style={{ ...bold(TYPE.headline), lineHeight: 1.08, flexWrap: 'nowrap' }} />
              ))}
            </div>

            {/* «No los registros: el dinero.» */}
            <div style={{ position: 'absolute', left: GRID.marginX, top: 318, display: 'flex', gap: '0.26em', ...bold(88), color: PAPER.mid, opacity: 1 - drop * 0.55 }}>
              <Say words={range(words, 'no', 'no')} align="left" />
              <span style={{ position: 'relative' }}>
                <Say words={range(words, 'los', 'registros')} clean align="left" />
                <span style={{ position: 'absolute', left: -6, right: -6, top: '54%', height: 10, backgroundColor: C.red, transformOrigin: 'left', transform: `scaleX(${strike})` }} />
              </span>
            </div>
            <div style={{ position: 'absolute', left: 112, top: 408, display: 'flex', alignItems: 'baseline', gap: 44, ...bold(TYPE.slam, '-0.05em'), color: C.red, lineHeight: 1.1 }}>
              <span style={{ opacity: elIn, transform: `translateX(${(1 - elIn) * -80}px)` }}>el</span>
              <span style={{ transformOrigin: 'left center', opacity: Math.min(1, money * 1.5), transform: `scale(${1.9 - money * 0.9}) rotate(${(1 - money) * -6}deg)` }}>dinero.</span>
            </div>
            {ring > 0 && ring < 1 && <div style={{ position: 'absolute', left: 520, top: 520, width: 200, height: 200, marginLeft: -100, marginTop: -100, borderRadius: '50%', border: `3px solid ${C.red}`, opacity: 1 - ring, transform: `scale(${0.2 + ring * 5})` }} />}

            {/* Los cinco anuncios y el aro que no se decide */}
            <div style={{ position: 'absolute', left: GRID.marginX, top: 610, opacity: 1 - drop * 0.7, transform: `translateY(${drop * 40}px)` }}>
              {REGS.map((_, i) => {
                const land = spring({ frame: frame + 16 - i * 2, fps, config: { damping: 13, mass: 0.7 } })
                const tag = spring({ frame: frame - tDin - i * 2, fps, config: { damping: 9, mass: 0.5 } })
                const hot = frame >= 2 ? Math.max(0, 1 - Math.abs(ringPos - i)) * (1 - asking) : 0
                // Al preguntar «¿cuál?», los cinco saltan en ola.
                const wave = Math.max(0, 1 - Math.abs(frame - tMes - 6 - i * 3) / 7)
                const coin = interpolate(frame, [tCash + i * 2, tCash + i * 2 + 22], [0, 1], easeOut)
                return (
                  <div key={i} style={{ position: 'absolute', left: i * (TILE_W + TILE_GAP), top: 0, transform: `translateY(${(1 - land) * 240 - hot * 26 - wave * 30}px)`, opacity: Math.min(1, land * 1.4) }}>
                    <div style={{ transform: `scale(${1 + hot * 0.05})` }}>
                      <AdTile i={i} regFrom={tNoW + 2 + i * 2} strike={strike} money={tag} pulse={moneyPulse} hot={hot} />
                    </div>
                    {/* «cobraste»: la plata sale de todos y no se sabe de cuál */}
                    {coin > 0 && coin < 1 && <div style={{ position: 'absolute', left: 60 + (i % 2) * 110, top: 90 - coin * 190, ...bold(92), color: C.red, opacity: Math.min(1, (1 - coin) * 2), transform: `rotate(${(i % 2 ? 1 : -1) * coin * 16}deg)` }}>$</div>}
                  </div>
                )
              })}
              <div style={{ position: 'absolute', left: ringLeft, top: ringTop, width: ringW, height: ringH, borderRadius: 34, border: `7px solid ${C.red}`, boxSizing: 'border-box', boxShadow: '0 0 34px rgba(236,60,50,0.7)', opacity: frame >= 2 ? 1 : 0 }} />
              <div style={{ position: 'absolute', left: 0, width: 5 * TILE_W + 4 * TILE_GAP, top: -127, display: 'flex', justifyContent: 'center', opacity: Math.min(1, asking * 1.4) * (1 - drop) }}>
                <div style={{ ...bold(64), color: '#fff', backgroundColor: C.red, borderRadius: 24, padding: '2px 40px', boxShadow: '0 12px 34px rgba(236,60,50,0.55)', transform: `scale(${0.4 + all * 0.6}) rotate(${Math.sin(frame / 5) * 2}deg)` }}>¿Cuál?</div>
              </div>
            </div>
          </AbsoluteFill>
        </Impact>
      </Scene>

      {/* ── 2 · A quién le habla: qué vende y cómo ── */}
      <Reveal at={tWho}>
        <Scene from={tWho - 6} to={tNoHit + 8} cut>
          <AbsoluteFill style={{ backgroundColor: C.ivory, color: C.ink }}>
            <AbsoluteFill style={{ backgroundImage: DOTS_LIGHT, backgroundSize: '56px 56px', backgroundPosition: `${frame * 0.35}px ${frame * 0.22}px` }} />
            {(() => {
              const exit = (k: number): CSSProperties => {
                const e = interpolate(frame, [tLo + k, tLo + k + 8], [0, 1], easeIn)
                return { opacity: 1 - e, transform: `translateY(${-e * 160}px)` }
              }
              const wave = at('vsl') + 14
              return (
                <>
                  <div style={{ position: 'absolute', left: GRID.marginX, top: 122, ...exit(0) }}>
                    <Say words={range(words, 'si', 'vendes')} align="left" style={bold(120, '-0.05em')} />
                  </div>
                  {OFFERS.map((o, i) => (
                    <div key={o.word} style={{ position: 'absolute', left: GRID.marginX, top: 286 + i * 140, display: 'flex', alignItems: 'center', gap: 30, ...exit(1 + i) }}>
                      <div style={{ opacity: frame >= at(o.word) - 2 ? 1 : 0 }}>
                        <Tick from={at(o.word) + 5} size={88} pulseAt={wave + i * 2} />
                      </div>
                      <MaskUp from={at(o.word) - 2} style={{ ...bold(TYPE.headline), lineHeight: 1.16, whiteSpace: 'nowrap' }}>{o.text}</MaskUp>
                    </div>
                  ))}
                  <div style={{ position: 'absolute', left: GRID.marginX, top: 722, height: 3, backgroundColor: C.ink, width: interpolate(frame, [at('por') - 2, at('por') + 8], [0, 1680], easeOut), ...exit(4) }} />
                  <div style={{ position: 'absolute', left: GRID.marginX, top: 766, width: 1680, display: 'flex', justifyContent: 'space-between', ...exit(5) }}>
                    {CHANNELS.map((c, i) => {
                      const t0 = at(c.word, c.nth) - 2
                      const s = interpolate(frame, [t0, t0 + 9], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.4)) })
                      const draw = interpolate(frame, [t0 + 3, t0 + 11], [0, 1], easeOut)
                      const pulse = Math.max(0, 1 - Math.abs(frame - (wave + 6 + i * 2)) / 3) * 0.06
                      return (
                        <div key={c.text} style={{ display: 'flex', alignItems: 'center', gap: 16, border: `3px solid ${C.ink}`, borderRadius: 999, padding: '20px 34px 20px 26px', ...bold(60), whiteSpace: 'nowrap', opacity: Math.min(1, Math.max(0, s) * 1.5), transform: `translateX(${(1 - s) * -200}px) scale(${1 + pulse})` }}>
                          <LineIcon name={c.icon} size={60} p={draw} />
                          {c.text}
                        </div>
                      )
                    })}
                  </div>
                </>
              )
            })()}
            <div style={{ position: 'absolute', left: GRID.marginX, top: 330 }}>
              <Say words={range(words, 'lo', 'probable')} cap align="left" style={{ ...bold(TYPE.display, '-0.05em'), lineHeight: 1.1 }} />
              <Say words={range(words, 'es', 'que')} align="left" style={{ ...bold(TYPE.display, '-0.05em'), lineHeight: 1.1 }} />
            </div>
          </AbsoluteFill>
        </Scene>
      </Reveal>

      {/* ── 3 · Las herramientas sueltas ── */}
      <Scene from={tNoHit + 8} to={tOff + 5} cut>
        <Impact hits={[tThem]} punches={[at('generico'), at('alguien'), at('tu', 1)]} tone="ivory">
          <AbsoluteFill style={{ backgroundColor: C.ivory, color: C.ink }}>
            <AbsoluteFill style={{ backgroundImage: DOTS_LIGHT, backgroundSize: '56px 56px', backgroundPosition: `${frame * 0.35}px ${frame * 0.22}px` }} />

            {TOOLS.map((t, i) => {
              if (frame < tagAt[i] - 1) return null
              const leave = spring({ frame: frame - dockAt[i], fps, config: { damping: 13, mass: 0.7 } })
              const gone = interpolate(frame, [dockAt[i], dockAt[i] + 6], [0, 1], easeIn)
              const tagIn = interpolate(frame, [tagAt[i], tagAt[i] + 8], [0, 1], { ...clamp, easing: Easing.out(Easing.exp) })
              const body = spring({ frame: frame - bodyAt[i], fps, config: { damping: 10, mass: 0.7 } })
              const shine = interpolate(frame, [bodyAt[i] + 2, bodyAt[i] + 14], [-40, 140], clamp)
              // Al cerrarse sobre el texto, cada ficha va a su propio sitio.
              const cx = frame >= tYou ? t.x + (Math.sign(t.x) * 330 - t.x) * rush : t.x
              const cy = frame >= tYou ? t.y + (Math.sign(t.y) * 258 - t.y) * rush : t.y
              const stamp = spring({ frame: frame - tNone - 2 - i * 3, fps, config: { damping: 9, mass: 0.5 } })
              return (
                <div key={t.sub}>
                  {/* Protagonista: etiqueta, logo grande y nombre */}
                  {gone < 1 && (
                    <div style={{ position: 'absolute', left: 0, right: 0, top: 150, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22, opacity: 1 - gone, transform: `translate(${t.x * leave * 0.9}px, ${(t.y + 250) * leave * 0.9}px) scale(${1 - leave * 0.55})` }}>
                      <div style={{ ...bold(TYPE.label, '0.1em'), textTransform: 'uppercase', color: INK.mid, opacity: tagIn, transform: `translateX(${(1 - tagIn) * t.edge * 700}px)` }}>{t.tag}</div>
                      <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 36, backgroundColor: '#fff', borderRadius: 36, padding: '26px 52px 26px 30px', boxShadow: CARD_SHADOW, overflow: 'hidden', opacity: Math.min(1, body * 1.6), transform: `scale(${0.5 + body * 0.5})` }}>
                        <LogoTile size={170} flat>{logoOf(i, 108)}</LogoTile>
                        <div style={{ ...bold(TYPE.title), whiteSpace: 'nowrap' }}>{t.title}</div>
                        <div style={{ position: 'absolute', top: 0, bottom: 0, left: `${shine}%`, width: '22%', background: 'linear-gradient(100deg, transparent, rgba(255,255,255,0.85), transparent)', transform: 'skewX(-18deg)' }} />
                      </div>
                    </div>
                  )}
                  {/* Ficha en su esquina */}
                  {leave > 0.02 && (
                    <div style={{ position: 'absolute', left: '50%', top: '50%', transform: `translate(-50%, -50%) translate(${cx}px, ${cy}px) rotate(${t.rot + (frame >= tYou ? rush * (t.x > 0 ? -1 : 1) * (t.y > 0 ? -5 : 5) : 0)}deg) scale(${(0.5 + Math.min(1, leave) * 0.5) * (1 + chipPulse)})`, opacity: Math.min(1, leave * 1.6), filter: `grayscale(${dim})` }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 22, backgroundColor: '#fff', borderRadius: 30, padding: '16px 34px 16px 18px', boxShadow: '0 2px 6px rgba(21,23,24,0.06), 0 24px 60px rgba(21,23,24,0.14)', opacity: 1 - dim * 0.55 }}>
                        <span style={{ position: 'relative', display: 'inline-flex' }}>
                          <LogoTile size={110} flat>{logoOf(i, 70)}</LogoTile>
                          {i === 2 && <span style={{ position: 'absolute', top: -18, right: -22, height: 60, minWidth: 60, borderRadius: 30, padding: '0 14px', boxSizing: 'border-box', backgroundColor: C.red, color: '#fff', ...bold(40), display: 'flex', alignItems: 'center', justifyContent: 'center' }}>342</span>}
                        </span>
                        <span style={{ ...bold(TYPE.label, '0.08em'), textTransform: 'uppercase' }}>{t.chip}</span>
                      </div>
                      <div style={{ position: 'absolute', top: -30, right: -30, width: 76, height: 76, borderRadius: '50%', backgroundColor: C.red, color: '#fff', ...bold(46), display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: Math.min(1, stamp * 1.5) * (1 - interpolate(frame, [tYou, tYou + 4], [0, 1], clamp)), transform: `scale(${0.3 + stamp * 0.7}) rotate(${(1 - stamp) * 40}deg)` }}>✕</div>
                    </div>
                  )}
                  {/* Lo que pasa adentro mientras es protagonista */}
                  {i === hero && frame < dockAt[i] + 7 && (
                    <div style={{ position: 'absolute', left: 510, top: 500, width: 900, height: 380, opacity: 1 - gone, transform: `translate(${t.x * gone * 0.5}px, ${t.y * gone * 0.4}px) scale(${1 - gone * 0.4})` }}>
                      {i === 0 && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                          <div style={{ alignSelf: 'flex-end', ...bold(48), color: INK.mid, opacity: interpolate(frame, [at('estan'), at('estan') + 6], [0, 1], clamp) }}>¿Qué anuncio?</div>
                          {[0, 1, 2].map(k => {
                            const p = spring({ frame: frame - at('estan') - k * 4, fps, config: { damping: 14, mass: 0.5 } })
                            const q = spring({ frame: frame - at('generico') - k * 2, fps, config: { damping: 9, mass: 0.5 } })
                            return (
                              <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 24, backgroundColor: '#fff', borderRadius: 20, padding: '16px 24px', boxShadow: '0 12px 30px rgba(21,23,24,0.08)', opacity: Math.min(1, p * 1.5), transform: `translateX(${(1 - p) * 140}px)` }}>
                                <div style={{ width: 52, height: 52, borderRadius: '50%', backgroundColor: C.line, flex: 'none' }} />
                                {grey(260 - k * 40, 20)}
                                {grey(150, 20)}
                                <div style={{ marginLeft: 'auto', position: 'relative', width: 170, height: 64 }}>
                                  <div style={{ position: 'absolute', right: 0, top: 22, opacity: 1 - Math.min(1, q) }}>{grey(170, 20)}</div>
                                  <div style={{ position: 'absolute', right: 0, top: 0, width: 64, height: 64, borderRadius: 16, backgroundColor: C.red, color: '#fff', ...bold(46), display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: Math.min(1, q * 1.5), transform: `rotateX(${(1 - Math.min(1, q)) * 90}deg)` }}>?</div>
                                </div>
                              </div>
                            )
                          })}
                        </div>
                      )}
                      {i === 1 && (
                        <div style={{ height: 360, marginLeft: -60, width: 1020, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 36 }}>
                          {[0.55, 0.95, 0.72].map((h, k) => {
                            const g = interpolate(frame, [at('anuncios') + k * 3, at('anuncios') + 14 + k * 3], [0, h], easeOut)
                            return <div key={k} style={{ width: 120, flex: 'none', height: 300 * g, borderRadius: 16, backgroundColor: C.ink }} />
                          })}
                          <div style={{ alignSelf: 'flex-end', flex: 'none', ...bold(TYPE.micro), color: INK.mid, marginLeft: -12, opacity: interpolate(frame, [at('anuncios') + 6, at('anuncios') + 12], [0, 1], clamp) }}>registros</div>
                          {(() => {
                            const q = spring({ frame: frame - at('plataforma') - 4, fps, config: { damping: 9, mass: 0.6 } })
                            return <div style={{ alignSelf: 'center', flex: 'none', marginLeft: 10, ...bold(64), color: '#fff', backgroundColor: C.red, borderRadius: 22, padding: '10px 30px', whiteSpace: 'nowrap', opacity: Math.min(1, q * 1.5), transform: `scale(${0.4 + q * 0.6}) rotate(${-4 - (1 - q) * 10}deg)` }}>¿y el dinero?</div>
                          })()}
                        </div>
                      )}
                      {i === 2 && (
                        <div style={{ position: 'relative', height: 380, overflow: 'hidden' }}>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, transform: `translateY(${-interpolate(frame, [at('nadie'), at('relee') + 10], [0, 520], { ...clamp, easing: Easing.in(Easing.quad) })}px)`, filter: `blur(${interpolate(frame, [at('nadie'), at('nadie') + 6], [0, 9], easeOut)}px)`, opacity: interpolate(frame, [at('nadie'), at('relee') + 6], [1, 0.3], easeOut) }}>
                            {Array.from({ length: 12 }, (_, k) => {
                              const p = spring({ frame: frame - at('grupos') - k * 2, fps, config: { damping: 14, mass: 0.4 } })
                              const mine = k % 3 === 1
                              return (
                                <div key={k} style={{ alignSelf: mine ? 'flex-end' : 'flex-start', width: 300 + ((k * 97) % 260), height: 58, borderRadius: 22, backgroundColor: mine ? C.line : '#fff', boxShadow: '0 6px 16px rgba(21,23,24,0.06)', opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - p) * 40}px)`, display: 'flex', alignItems: 'center', padding: '0 22px', boxSizing: 'border-box' }}>{grey('70%', 14, mine ? '#C9C6BE' : C.line)}</div>
                              )
                            })}
                          </div>
                          <div style={{ position: 'absolute', right: 10, top: 6, minWidth: 150, height: 150, borderRadius: 75, backgroundColor: C.red, color: '#fff', ...bold(76), display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 28px', boxSizing: 'border-box', boxShadow: '0 16px 40px rgba(236,60,50,0.45)', opacity: frame >= at('whatsapp') ? 1 : 0, transform: `scale(${frame >= at('relee') ? 1 + Math.max(0, 1 - (frame - at('relee')) / 6) * 0.25 : 1 + (frame % 3 === 0 ? 0.04 : 0)})` }}>
                            <Count from={at('whatsapp')} to={342} frames={Math.max(8, at('relee') - at('whatsapp'))} />
                          </div>
                        </div>
                      )}
                      {i === 3 && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                          {['Closer A', 'Closer B', 'Setter'].map((n, k) => {
                            const p = spring({ frame: frame - at('comisiones') - k * 4, fps, config: { damping: 14, mass: 0.5 } })
                            const span = Math.max(6, at('alguien') - at('memoria'))
                            const fog = interpolate(frame, [at('memoria') + (k * span) / 3, at('memoria') + ((k + 1) * span) / 3 + 4], [0, 1], easeOut)
                            return (
                              <div key={n} style={{ display: 'flex', alignItems: 'center', gap: 26, backgroundColor: '#fff', borderRadius: 20, padding: '18px 26px', boxShadow: '0 12px 30px rgba(21,23,24,0.08)', opacity: Math.min(1, p * 1.5), transform: `translateX(${(1 - p) * -140}px)` }}>
                                <div style={{ width: 56, height: 56, borderRadius: '50%', backgroundColor: C.line, flex: 'none' }} />
                                <div style={bold(48)}>{n}</div>
                                <div style={{ marginLeft: 'auto', position: 'relative', width: 250, height: 64 }}>
                                  <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 12, ...bold(48), color: INK.mid, filter: `blur(${fog * 14}px)`, opacity: 1 - fog }}>$ {grey(150, 22, '#C9C6BE')}</div>
                                  <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', ...bold(60), color: C.red, opacity: fog, transform: `scale(${0.5 + fog * 0.5})` }}>$ ?</div>
                                </div>
                              </div>
                            )
                          })}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )
            })}

            {/* Lo que te queda a ti, en el centro */}
            {frame >= tNone && (
              <div style={{ position: 'absolute', left: 0, right: 0, top: 398, height: 284 }}>
                <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  {[range(words, 'ninguna', 'hizo'), range(words, 'para', 'tu')].map((row, k) => (
                    <MaskUp key={k} from={-99} out={tYou - 6} style={{ height: 142 }}>
                      <Say words={row} clean mark={['tu']} style={{ ...bold(TYPE.title), lineHeight: 1.36 }} />
                    </MaskUp>
                  ))}
                </div>
                <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', transform: `scaleX(${1 - squash * 0.2}) scaleY(${1 + squash * 0.1})` }}>
                  {[range(words, 'eres', 'quien'), slice('se', 1, 'ellas')].map((row, k) => (
                    <MaskUp key={k} from={tYou - 4 + k * 2} style={{ height: 142 }}>
                      <Say words={row} cap={k === 0} mark={['tu']} style={{ ...bold(118, '-0.045em'), lineHeight: 1.2 }} />
                    </MaskUp>
                  ))}
                </div>
              </div>
            )}
          </AbsoluteFill>
        </Impact>
      </Scene>

      {/* ── 4 · Se apaga la luz: decidir a ciegas ── */}
      <Scene from={tOff + 4} to={dur + 40} cut>
        <Impact hits={[tBlind]} soft={[at('anuncio', 1), at('closer')]} strong={[tSure]}>
          <AbsoluteFill style={{ backgroundColor: '#000', color: '#fff' }}>
            {/* Lo que la linterna deja ver: la retícula y, abajo, aquello sobre lo que dudas */}
            {[0.14, 1].map(level => (
              <AbsoluteFill key={level} style={level === 1 ? { maskImage: torch, WebkitMaskImage: torch } : { opacity: level * (1 - end) }}>
                {level === 1 && <AbsoluteFill style={{ backgroundColor: '#0E0F10' }} />}
                {level === 1 && <AbsoluteFill style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,0.16) 2px, transparent 2.5px)', backgroundSize: '56px 56px', backgroundPosition: `${frame * 0.35}px ${frame * 0.22}px` }} />}
                {cur === 0 && (
                  <div style={{ position: 'absolute', left: 960 - (5 * 180 + 4 * 40) / 2, top: 716 }}>
                    {REGS.map((_, i) => {
                      const p = spring({ frame: frame - dAt[0] - 3 - i * 2, fps, config: { damping: 12, mass: 0.5 } })
                      return (
                        <div key={i} style={{ position: 'absolute', left: i * 220, top: 0, opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - p) * 90}px)` }}>
                          <AdTile i={i} scale={0.6} />
                        </div>
                      )
                    })}
                  </div>
                )}
                {cur === 1 && (
                  <div style={{ position: 'absolute', left: 0, right: 0, top: 760, display: 'flex', justifyContent: 'center', gap: 60 }}>
                    {['Closer A', 'Closer B', 'Closer C'].map((n, i) => {
                      const p = spring({ frame: frame - dAt[1] - 3 - i * 3, fps, config: { damping: 12, mass: 0.5 } })
                      return (
                        <div key={n} style={{ width: 380, display: 'flex', alignItems: 'center', gap: 20, borderRadius: 999, border: '3px solid #3A3D3F', backgroundColor: '#17191B', padding: '18px 26px', boxSizing: 'border-box', ...bold(52), opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - p) * 90}px)` }}>
                          <span style={{ width: 66, height: 66, borderRadius: '50%', backgroundColor: '#3A3D3F', flex: 'none' }} />
                          {n}
                        </div>
                      )
                    })}
                  </div>
                )}
                {cur === 2 && (
                  <div style={{ position: 'absolute', left: 0, right: 0, top: 700, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 18, ...bold(170, '-0.02em'), fontVariantNumeric: 'tabular-nums', color: locked ? C.red : PAPER.soft, transform: `scale(${locked ? 1 + Math.max(0, 1 - (frame - tSure - 6) / 6) * 0.2 : 1})` }}>
                    <span>$</span>
                    {locked ? <span>?</span> : [0, 1, 2, 3, 4].map(j => <span key={j} style={{ filter: 'blur(3px)' }}>{j === 2 ? ',' : ''}{(Math.floor(frame / (1 + (j % 3))) * (7 + j * 2) + j * 13) % 10}</span>)}
                  </div>
                )}
                {level === 1 && <AbsoluteFill style={{ background: `radial-gradient(circle ${torchR}px at ${torchX}px ${torchY}px, rgba(255,255,255,0.07), transparent 70%)` }} />}
              </AbsoluteFill>
            ))}

            {/* Los titulares van por encima de la oscuridad */}
            <div style={{ position: 'absolute', left: 0, right: 0, top: interpolate(park, [0, 1], [330, 80]), display: 'flex', flexDirection: 'column', alignItems: 'center', transformOrigin: 'top center', transform: `scale(${1 - park * 0.5})`, opacity: 1 - end }}>
              <Say words={range(words, 'y', 'decides', 1)} style={{ ...bold(120, '-0.05em'), lineHeight: 1.16 }} />
              <Say words={range(words, 'a', 'ciegas', 1)} clean mark={['a', 'ciegas']} style={{ ...bold(TYPE.slam, '-0.05em'), lineHeight: 1.12 }} />
            </div>
            {doubt(0, [{ from: 0, to: 3, labels: ['¿Qué', 'anuncio', 'escalar?'] }], ['anuncio'])}
            {doubt(1, [{ from: 0, to: 3, labels: ['¿A', 'qué', 'closer'] }, { from: 3, to: 5, labels: ['darle', 'llamadas?'] }], ['closer'])}
            {doubt(2, [{ from: 0, to: 2, labels: ['¿Cuánto', 'entró'] }, { from: 2, to: 4, labels: ['de', 'verdad?'] }], ['de', 'verdad'])}
          </AbsoluteFill>
        </Impact>
      </Scene>

      {/* El apagón: tapa el paso de la escena 3 a la 4 */}
      {off > 0 && frame < tOff + 5 && <AbsoluteFill style={{ backgroundColor: '#000', opacity: off }} />}

      {/* El «NO.» a pantalla completa: nace donde iría la palabra y se cierra sobre las herramientas */}
      {irisIn > 0 && irisOut < 1 && (
        <AbsoluteFill style={{ backgroundColor: C.red, clipPath: `circle(${irisIn * 2100 * (1 - irisOut)}px at ${700 + irisOut * 260}px ${580 - irisOut * 40}px)`, alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ fontFamily: FONT, ...bold(440, '-0.06em'), color: '#fff', lineHeight: 1, transform: `scale(${1.8 - Math.min(1.1, noPop) * 0.8}) rotate(${(1 - Math.min(1, noPop)) * -8}deg)`, opacity: 1 - interpolate(frame, [tOpen, tOpen + 6], [0, 1], clamp) }}>NO.</div>
        </AbsoluteFill>
      )}

      {/* ── Sonido ── */}
      {[2, 7, 12].map(f => <Sfx key={f} at={f} name="click" volume={0.25} />)}
      <Sfx at={tDin + 1} name="pop" volume={0.22} />
      <Sfx at={tCash} name="ding" volume={0.14} />
      <Sfx at={tMes - 4} name="whoosh" volume={0.1} />
      <Sfx at={tMes + 2} name="pop" volume={0.26} pitch={0.85} />
      <Sfx at={tStrike} name="click" volume={0.4} />
      <Sfx at={tMoney - 12} name="riser" volume={0.16} />
      {OFFERS.map((o, i) => <Sfx key={o.word} at={at(o.word) + 5} name="click" volume={0.22} pitch={1 + i * 0.06} />)}
      {CHANNELS.map((c, i) => <Sfx key={c.text} at={at(c.word, c.nth) + 1} name="pop" volume={0.22} pitch={1.19 + i * 0.07} />)}
      <Sfx at={tNoHit - 12} name="riser" volume={0.16} />
      <Sfx at={tNoHit - 1} name="impact" volume={0.34} />
      {bodyAt.map((f, i) => <Sfx key={f} at={f + 1} name="pop" volume={0.24} pitch={0.9 + i * 0.06} />)}
      {dockAt.slice(0, 3).map(f => <Sfx key={`w${f}`} at={f - 2} name="whoosh" volume={0.08} />)}
      {Array.from({ length: Math.max(0, Math.floor((at('relee') - at('whatsapp')) / 3)) }, (_, k) => <Sfx key={`t${k}`} at={at('whatsapp') + k * 3} name="click" volume={0.07} />)}
      {TOOLS.map((_, i) => <Sfx key={`x${i}`} at={tNone + 2 + i * 3} name="click" volume={0.22} pitch={1 + i * 0.07} />)}
      <Sfx at={tOff} name="click" volume={0.5} />
      <Sfx at={tSure + 6} name="pop" volume={0.24} />
    </AbsoluteFill>
  )
}
