import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { animate, motion, useReducedMotion } from 'framer-motion'
import { CalendarDays, CalendarPlus, Check, ChevronDown, Info, Link2, Play, Search, Timer, UserRound, Users } from 'lucide-react'

import type { HeroModuleId } from '../content/home'
import { agendaScene, commandScene, creativosScene, financeScene, webinarScene } from '../content/modulePanels'
import { color, motion as mo, onDark, radius, tok, type } from '../lib/theme'
import { StripeLogo } from './BrandLogos'
import { BRAND_IMAGES } from './brandLogoMaps'
import { WindowChrome } from './demoKit'

/**
 * Las escenas animadas del hero: una por módulo. Son recreaciones de las
 * pantallas de la app (mismo orden, mismos rótulos, misma forma) con datos
 * inventados, no capturas: las capturas reales traen datos de clientes y este
 * sitio es público. Datos y notas de consistencia: content/modulePanels.ts.
 *
 *   Agendas  → Calend-Fy: editor del evento, disponibilidad y «Así lo ve tu lead»
 *   CRM alto ticket → Command Center
 *   Webinars → la ficha del lanzamiento, navegable: Tablero (por secciones) y Seguimiento
 *   Anuncios → Creativos (medidos por registros y, después, por ventas)
 *   Finanzas → Resumen (Entradas y, después, Salidas)
 *
 * La ventana es siempre de la app clara (data-tone="light"), sobre el marfil de
 * la app con tarjetas blancas. Al entrar, las cifras suben, las curvas se
 * dibujan y llega un aviso. Con «reducir movimiento» todo sale ya en su valor.
 */

/* ─────────────────────────── Formatos y utilidades ─────────────────────────── */

const fmtMoney = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`
const fmtInt = (n: number) => Math.round(n).toLocaleString('en-US')
const fmtUsd2 = (n: number) => `$${n.toFixed(2)}`
const fmtPct = (n: number) => `${Math.round(n)}%`
const FORMATS = { usd: fmtMoney, int: fmtInt, usd2: fmtUsd2, pct: fmtPct } as const

const small: CSSProperties = { fontSize: 11.5, color: onDark.tertiary }
const strong: CSSProperties = { fontWeight: 700, letterSpacing: '-0.03em', color: onDark.primary }

const cumulative = (values: readonly number[]) => {
  let acc = 0
  return values.map(v => (acc += v))
}

/** Curva suave que pasa por los puntos (Catmull-Rom convertida a Bézier). */
function smoothPath(pts: readonly (readonly [number, number])[]) {
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i]
    const p1 = pts[i]
    const p2 = pts[i + 1]
    const p3 = pts[i + 2] ?? p2
    const c1x = p1[0] + (p2[0] - p0[0]) / 6
    const c1y = p1[1] + (p2[1] - p0[1]) / 6
    const c2x = p2[0] - (p3[0] - p1[0]) / 6
    const c2y = p2[1] - (p3[1] - p1[1]) / 6
    d += ` C${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`
  }
  return d
}

/** Pasa a la fase 1 a los `ms` milisegundos. Con menos movimiento se queda en la 0. */
function usePhase(ms: number) {
  const reduce = useReducedMotion()
  const [phase, setPhase] = useState(0)
  useEffect(() => {
    if (reduce) return
    const id = setTimeout(() => setPhase(1), ms)
    return () => clearTimeout(id)
  }, [ms, reduce])
  return phase
}

/* ─────────────────────────── Piezas de animación ─────────────────────────── */

/** Cifra que sube de `from` a `to`. Con menos movimiento sale ya en su valor. */
function Count({
  to,
  from = 0,
  format = fmtInt,
  delay = 0,
  duration = 1.1,
}: {
  to: number
  from?: number
  format?: (n: number) => string
  delay?: number
  duration?: number
}) {
  const ref = useRef<HTMLSpanElement>(null)
  const reduce = useReducedMotion()

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (reduce) {
      el.textContent = format(to)
      return
    }
    const controls = animate(from, to, {
      duration,
      delay,
      ease: mo.ease,
      onUpdate: v => {
        el.textContent = format(v)
      },
    })
    return () => controls.stop()
  }, [to, from, format, delay, duration, reduce])

  return <span ref={ref}>{format(reduce ? to : from)}</span>
}

/** Aparece desde abajo, con retraso. Con menos movimiento, sale ya puesto. */
function Reveal({
  delay = 0,
  children,
  className,
  style,
}: {
  delay?: number
  children: ReactNode
  className?: string
  style?: CSSProperties
}) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      className={className}
      style={style}
      initial={{ opacity: reduce ? 1 : 0, y: reduce ? 0 : 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay, ease: mo.ease }}
    >
      {children}
    </motion.div>
  )
}

/** Barra que crece hasta `pct` (0–100). Con menos movimiento sale ya llena. */
function Meter({ pct, delay = 0, tone = 'neutral', height = 6 }: { pct: number; delay?: number; tone?: 'neutral' | 'good' | 'red'; height?: number }) {
  const reduce = useReducedMotion()
  const bg = tone === 'good' ? tok.good : tone === 'red' ? color.red : tok.bar
  return (
    <div style={{ height, borderRadius: radius.pill, backgroundColor: tok.tint2, overflow: 'hidden' }}>
      <motion.div
        initial={{ width: reduce ? `${pct}%` : 0 }}
        animate={{ width: `${pct}%` }}
        transition={{ duration: 0.9, delay, ease: mo.ease }}
        style={{ height: '100%', borderRadius: radius.pill, backgroundColor: bg }}
      />
    </div>
  )
}

/** Curva de área que se dibuja de izquierda a derecha, con rejilla y ejes. */
function AreaChart({
  values,
  yMax,
  yTicks,
  fmtTick,
  xLabels,
  stroke,
  gradientId,
  delay = 0.3,
  height = 130,
  width = 640,
}: {
  values: readonly number[]
  yMax: number
  yTicks: readonly number[]
  fmtTick: (n: number) => string
  xLabels: readonly string[]
  stroke: string
  gradientId: string
  delay?: number
  height?: number
  /** Ancho del lienzo del SVG: se acerca al ancho real en pantalla para que las letras no crezcan. */
  width?: number
}) {
  const reduce = useReducedMotion()
  const W = width
  const L = 36
  const R = 6
  const T = 8
  const B = 20
  const iw = W - L - R
  const ih = height - T - B
  const y = (v: number) => T + ih - (v / yMax) * ih
  const pts = values.map((v, i) => [L + (i / (values.length - 1)) * iw, y(v)] as const)
  const line = smoothPath(pts)
  const area = `${line} L${pts[pts.length - 1][0].toFixed(1)} ${T + ih} L${pts[0][0].toFixed(1)} ${T + ih} Z`

  return (
    <svg viewBox={`0 0 ${W} ${height}`} width="100%" role="img" aria-label="Gráfica de ejemplo" style={{ display: 'block' }}>
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={stroke} stopOpacity="0.2" />
          <stop offset="1" stopColor={stroke} stopOpacity="0" />
        </linearGradient>
      </defs>
      {yTicks.map(t => (
        <g key={t}>
          <line x1={L} x2={W - R} y1={y(t)} y2={y(t)} stroke={tok.tint3} strokeDasharray="3 4" strokeWidth={1} />
          <text x={L - 6} y={y(t) + 3} textAnchor="end" fontSize={9.5} fill={onDark.faint} className="hidden sm:inline">
            {fmtTick(t)}
          </text>
        </g>
      ))}
      {xLabels.map((label, i) => (
        <text
          key={label}
          x={L + (i / (xLabels.length - 1)) * iw}
          y={height - 4}
          textAnchor="middle"
          fontSize={9.5}
          fill={onDark.faint}
          className="hidden sm:inline"
        >
          {label}
        </text>
      ))}
      <motion.path
        d={area}
        fill={`url(#${gradientId})`}
        initial={{ opacity: reduce ? 1 : 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.7, delay: delay + 0.7 }}
      />
      <motion.path
        d={line}
        fill="none"
        stroke={stroke}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: reduce ? 1 : 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.3, delay, ease: mo.ease }}
      />
    </svg>
  )
}

/* ─────────────────────────── Piezas de la interfaz de la app ─────────────────────────── */

/** Encabezado de página: título, subtítulo y acciones a la derecha. */
function AppHeader({ title, sub, right, badge }: { title: string; sub?: ReactNode; right?: ReactNode; badge?: ReactNode }) {
  return (
    <div className="flex items-start justify-between" style={{ gap: 12, marginBottom: 12 }}>
      <div className="min-w-0">
        <div className="flex items-center" style={{ gap: 10 }}>
          <span style={{ ...strong, fontSize: 18 }}>{title}</span>
          {badge}
        </div>
        {sub && <div style={{ ...small, marginTop: 2 }}>{sub}</div>}
      </div>
      {right}
    </div>
  )
}

/** Botón de contorno, como los de la app. */
function OutlineButton({ children, icon: Icon }: { children: ReactNode; icon?: typeof CalendarPlus }) {
  return (
    <span
      className="inline-flex items-center"
      style={{ gap: 7, padding: '7px 12px', borderRadius: radius.sm, fontSize: 12, color: onDark.secondary, whiteSpace: 'nowrap' }}
    >
      {Icon && <Icon size={14} strokeWidth={1.8} />}
      {children}
    </span>
  )
}

/** Selector desplegable (solo su cara). */
function SelectFace({ children, icon: Icon }: { children: ReactNode; icon?: typeof CalendarDays }) {
  return (
    <span
      className="glass inline-flex items-center"
      style={{ gap: 8, padding: '6px 11px', borderRadius: radius.sm, fontSize: 12, color: onDark.primary, whiteSpace: 'nowrap' }}
    >
      {Icon && <Icon size={13} strokeWidth={1.8} />}
      {children}
      <ChevronDown size={13} strokeWidth={1.8} color={onDark.tertiary} />
    </span>
  )
}

/** Pestañas de página: texto con raya debajo de la elegida. */
function UnderlineTabs({ tabs, active, onSelect }: { tabs: readonly string[]; active: string; /** Con esto, las pestañas se pueden tocar. */ onSelect?: (tab: string) => void }) {
  return (
    <div
      className="flex overflow-x-auto no-scrollbar fade-r flex-shrink-0"
      role={onSelect ? 'tablist' : undefined}
      style={{ gap: 18, borderBottom: `1px solid ${onDark.line}`, marginBottom: 12 }}
    >
      {tabs.map(t => {
        const look: CSSProperties = {
          padding: '2px 0 9px',
          fontSize: 12.5,
          fontWeight: t === active ? 700 : 400,
          color: t === active ? onDark.primary : onDark.tertiary,
          borderBottom: `2px solid ${t === active ? onDark.primary : 'transparent'}`,
          marginBottom: -1,
          whiteSpace: 'nowrap',
        }
        return onSelect ? (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={t === active}
            onClick={() => onSelect(t)}
            className="flex-shrink-0 cursor-pointer hover:!text-[color:var(--fg-1)]"
            style={{ ...look, borderTop: 'none', borderLeft: 'none', borderRight: 'none', background: 'none', transition: 'color .2s' }}
          >
            {t}
          </button>
        ) : (
          <span key={t} className="flex-shrink-0" style={look}>
            {t}
          </span>
        )
      })}
    </div>
  )
}

/** Selector en cápsulas con una opción elegida (la elegida va en blanco sobre gris). */
function Segmented({ options, active, dark = false, onSelect }: { options: readonly string[]; active: string; dark?: boolean; /** Con esto, las opciones se pueden tocar. */ onSelect?: (option: string) => void }) {
  return (
    <div className="inline-flex" style={{ padding: 3, borderRadius: radius.sm, gap: 2, backgroundColor: tok.tint2 }}>
      {options.map(o => {
        const on = o === active
        return (
          <span
            key={o}
            role={onSelect ? 'button' : undefined}
            tabIndex={onSelect ? 0 : undefined}
            onClick={onSelect ? () => onSelect(o) : undefined}
            onKeyDown={onSelect ? e => (e.key === 'Enter' || e.key === ' ') && onSelect(o) : undefined}
            className={onSelect ? 'cursor-pointer' : undefined}
            style={{
              padding: '5px 11px',
              borderRadius: 7,
              fontSize: 11.5,
              whiteSpace: 'nowrap',
              transition: 'background-color .25s, color .25s',
              fontWeight: on ? 700 : 400,
              color: on ? (dark ? '#F6F5F0' : onDark.primary) : onDark.tertiary,
              backgroundColor: on ? (dark ? color.surface : tok.surface) : 'transparent',
              boxShadow: on && !dark ? '0 1px 2px rgba(18,20,21,0.12)' : undefined,
            }}
          >
            {o}
          </span>
        )
      })}
    </div>
  )
}

/** La flecha verde y la variación de una cifra. */
function Delta({ children, note }: { children: ReactNode; note?: string }) {
  return (
    <span className="inline-flex items-center" style={{ gap: 6, fontSize: 11, color: onDark.tertiary }}>
      <span
        className="inline-flex items-center justify-center"
        style={{ width: 16, height: 16, borderRadius: '50%', backgroundColor: tok.good, color: '#fff', fontSize: 9, fontWeight: 700 }}
      >
        ↑
      </span>
      <b style={{ color: onDark.primary }}>{children}</b>
      {note && <span className="hidden sm:inline">{note}</span>}
    </span>
  )
}

/** Cuadrícula de cifras en una sola tarjeta, con divisiones, como el tablero del lanzamiento. */
function KpiGrid({
  cells,
  cols,
  baseDelay = 0,
}: {
  cells: readonly { label: string; value: string | number; fmt?: keyof typeof FORMATS; extra?: string; note?: string; good?: boolean; bad?: boolean; info?: boolean }[]
  cols: string
  baseDelay?: number
}) {
  return (
    <div className={`glass grid ${cols}`} style={{ borderRadius: 14, overflow: 'hidden' }}>
      {cells.map((c, i) => (
        <Reveal
          key={c.label}
          delay={baseDelay + i * 0.06}
          className={i >= 4 ? 'hidden sm:block' : undefined}
          style={{ padding: '13px 14px 12px', borderRight: `1px solid ${onDark.lineSoft}`, borderBottom: `1px solid ${onDark.lineSoft}` }}
        >
          <div className="flex items-center justify-between" style={{ gap: 6 }}>
            <span style={small}>{c.label}</span>
            {c.info && <Info size={12} strokeWidth={1.8} color={onDark.faint} />}
          </div>
          <div style={{ ...strong, fontSize: 22, marginTop: 4, color: c.good ? tok.good : c.bad ? tok.bad : onDark.primary }}>
            {typeof c.value === 'number' && c.fmt ? <Count to={c.value} format={FORMATS[c.fmt]} delay={baseDelay + 0.1 + i * 0.06} duration={0.9} /> : c.value}
            {c.extra && <span style={{ fontSize: 13, fontWeight: 400, color: onDark.tertiary, marginLeft: 6 }}>{c.extra}</span>}
          </div>
          {c.note && <div style={{ ...small, fontSize: 11, marginTop: 3 }}>{c.note}</div>}
        </Reveal>
      ))}
    </div>
  )
}

/* ─────────────────────────── CRM alto ticket · Command Center ─────────────────────────── */

function ProcessorLogo({ id }: { id: 'whop' | 'skool' | 'hotmart' | 'stripe' | 'otros' }) {
  const shell: CSSProperties = {
    width: 28,
    height: 28,
    borderRadius: '50%',
    border: `1px solid ${onDark.line}`,
    backgroundColor: tok.surface,
    flexShrink: 0,
  }
  if (id === 'stripe') {
    return (
      <span className="flex items-center justify-center" style={shell}>
        <StripeLogo size={18} />
      </span>
    )
  }
  if (id === 'otros') {
    return (
      <span className="flex items-center justify-center" style={{ ...shell, borderStyle: 'dashed', color: onDark.tertiary, fontSize: 14 }}>
        +
      </span>
    )
  }
  const src = id === 'whop' ? BRAND_IMAGES.Whop : id === 'skool' ? BRAND_IMAGES.Skool : BRAND_IMAGES.Hotmart
  return (
    <span className="flex items-center justify-center" style={shell}>
      <img src={src} alt="" width={18} height={18} style={{ width: 18, height: 18, objectFit: 'contain', borderRadius: 4 }} />
    </span>
  )
}

function CommandScene() {
  const d = commandScene
  const cum = cumulative(d.daily)
  return (
    <>
      <AppHeader
        title={d.title}
        sub={d.org}
        right={
          <div className="hidden md:flex items-center" style={{ gap: 4 }}>
            <SelectFace icon={CalendarDays}>{d.period}</SelectFace>
            <OutlineButton icon={CalendarPlus}>{d.actions[0]}</OutlineButton>
            <OutlineButton icon={Users}>{d.actions[1]}</OutlineButton>
          </div>
        }
      />
      <div className="grid grid-cols-1 md:grid-cols-[1.75fr_1fr]" style={{ gap: 14 }}>
        {/* El período: cifras, caja acumulada y cuotas por cobrar */}
        <div className="glass" style={{ borderRadius: 14, overflow: 'hidden' }}>
          <div className="grid grid-cols-2 sm:grid-cols-4">
            {d.stats.map((s, i) => (
              <Reveal
                key={s.label}
                delay={0.05 + i * 0.07}
                style={{ padding: '12px 14px 11px', borderRight: i < 3 ? `1px solid ${onDark.lineSoft}` : undefined, borderBottom: `1px solid ${onDark.lineSoft}` }}
              >
                <div style={small}>{s.label}</div>
                <div style={{ ...strong, fontSize: 22, margin: '3px 0 5px' }}>
                  <Count to={s.value} format={'money' in s && s.money ? fmtMoney : 'pct' in s && s.pct ? fmtPct : fmtInt} delay={0.15 + i * 0.07} duration={1} />
                </div>
                <Delta note={i === 0 ? d.deltaNote : undefined}>{s.delta}</Delta>
              </Reveal>
            ))}
          </div>

          <div style={{ padding: '12px 14px 4px' }}>
            <div className="flex items-start justify-between" style={{ gap: 10 }}>
              <div>
                <div style={{ ...strong, fontSize: 28, lineHeight: '30px' }}>
                  <Count to={d.cash} format={fmtMoney} delay={0.35} duration={1.4} />
                </div>
                <div style={{ ...small, marginTop: 2 }}>{d.cashLabel}</div>
              </div>
              <Delta note={d.deltaNote}>{d.cashDelta}</Delta>
            </div>
            <div style={{ marginTop: 6 }}>
              <AreaChart
                values={cum}
                yMax={60000}
                yTicks={[0, 15000, 30000, 45000, 60000]}
                fmtTick={n => (n === 0 ? '0' : `${n / 1000}k`)}
                xLabels={d.xLabels}
                stroke={onDark.primary}
                gradientId="cc-cash"
                delay={0.45}
                height={118}
              />
            </div>
          </div>

          <div className="flex items-center" style={{ gap: 18, padding: '10px 14px 12px', borderTop: `1px solid ${onDark.lineSoft}` }}>
            <div className="flex-shrink-0">
              <div style={small}>{d.receivableLabel}</div>
              <div style={{ ...strong, fontSize: 20 }}>
                <Count to={d.receivable} format={fmtMoney} delay={0.9} duration={0.9} />
              </div>
            </div>
            <div className="flex-1 min-w-0">
              <Meter pct={d.collectedPct} tone="good" delay={1.0} height={7} />
              <div className="flex" style={{ gap: 14, ...small, fontSize: 11, marginTop: 5 }}>
                <span>
                  <Dot color={tok.good} /> Cobrado <b style={{ color: onDark.primary }}>{d.collectedPct}%</b>
                </span>
                <span>
                  <Dot color={onDark.faint} /> Por cobrar <b style={{ color: onDark.primary }}>{100 - d.collectedPct}%</b>
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Procesadores y ranking */}
        <div className="hidden md:flex flex-col" style={{ gap: 12 }}>
          <div className="glass" style={{ borderRadius: 14, overflow: 'hidden' }}>
            <div className="flex items-baseline justify-between" style={{ padding: '11px 14px', borderBottom: `1px solid ${onDark.lineSoft}` }}>
              <span style={{ ...strong, fontSize: 13 }}>{d.processorsTitle}</span>
              <span style={{ ...small, fontSize: 11 }}>{d.processorsNote}</span>
            </div>
            {d.processors.map((p, i) => (
              <Reveal
                key={p.id}
                delay={0.3 + i * 0.09}
                className="flex items-center"
                style={{ gap: 10, padding: '7px 14px', borderBottom: `1px solid ${onDark.lineSoft}` }}
              >
                <ProcessorLogo id={p.id} />
                <span className="flex-1 min-w-0">
                  <span className="block" style={{ fontSize: 12.5, color: onDark.primary }}>{p.name}</span>
                  <span className="block" style={{ ...small, fontSize: 10.5 }}>
                    <Dot color={p.value > 0 ? tok.good : onDark.faint} /> {p.sub}
                  </span>
                </span>
                <span style={{ ...strong, fontSize: 13, color: p.value > 0 ? onDark.primary : onDark.tertiary }}>
                  <Count to={p.value} format={fmtMoney} delay={0.4 + i * 0.09} duration={0.8} />
                </span>
              </Reveal>
            ))}
            <div style={{ padding: '8px 14px 9px' }}>
              {[d.byProcessors, d.totalCollected].map(r => (
                <div key={r.label} className="flex justify-between" style={{ ...small, fontSize: 11.5, padding: '1px 0' }}>
                  <span>{r.label}</span>
                  <span style={{ color: onDark.primary }}>{fmtMoney(r.value)}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="glass" style={{ borderRadius: 14, overflow: 'hidden' }}>
            <div className="flex items-baseline justify-between" style={{ padding: '10px 14px' }}>
              <span style={{ ...strong, fontSize: 13 }}>{d.rankingTitle}</span>
              <span style={{ ...small, fontSize: 10.5 }}>{d.rankingNote}</span>
            </div>
            {d.ranking.slice(0, 1).map((r, i) => (
              <Reveal key={r.name} delay={1.0 + i * 0.1} className="flex items-center" style={{ gap: 10, padding: '7px 14px 11px', borderTop: `1px solid ${onDark.lineSoft}` }}>
                <span style={{ ...small, width: 10 }}>{i + 1}</span>
                <span
                  className="flex items-center justify-center"
                  style={{ width: 30, height: 30, borderRadius: '50%', backgroundColor: tok.tint2, fontSize: 11, fontWeight: 700, color: onDark.secondary }}
                >
                  {r.initials}
                </span>
                <span className="flex-1">
                  <span className="block" style={{ fontSize: 12.5, color: onDark.primary }}>{r.name}</span>
                  <span className="block" style={{ ...small, fontSize: 10.5 }}>{r.sub}</span>
                </span>
                <span className="text-right">
                  <span className="block" style={{ ...strong, fontSize: 13 }}>{fmtMoney(r.value)}</span>
                  <span className="block" style={{ ...small, fontSize: 10 }}>de {fmtMoney(r.of)}</span>
                </span>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}

function Dot({ color: c }: { color: string }) {
  return <span style={{ display: 'inline-block', width: 6, height: 6, borderRadius: '50%', backgroundColor: c, marginRight: 3, verticalAlign: 'middle' }} />
}

/* ─────────────────────────── Webinars · ficha navegable ─────────────────────────── */

/**
 * Lo que recibe una escena navegable. `guided`: el recorrido avanza solo.
 * `onInteract`: el visitante tocó algo; quien la monta deja de avanzar y pasa a
 * «Navega tú».
 */
type SceneProps = { guided?: boolean; onInteract?: () => void }

// Los encabezados pueden partirse en dos renglones: en teléfono, «De los registrados» no cabe en uno.
const th: CSSProperties = { ...small, fontSize: 10.5, lineHeight: '13px', fontWeight: 400, padding: '8px 8px', textAlign: 'right', verticalAlign: 'bottom' }
const td: CSSProperties = { padding: '8px 8px', textAlign: 'right', whiteSpace: 'nowrap', fontSize: 12, fontVariantNumeric: 'tabular-nums', color: onDark.primary }
const fmtTimes = (n: number) => `${n.toFixed(1)}×`

type Col = { label: string; left?: boolean; /** false: no sale en teléfono. */ mobile?: boolean }

/** Tabla de cifras como las de la app. En teléfono muestra solo las columnas marcadas. */
function DataTable({ cols, rows, foot, groups }: { cols: Col[]; rows: ReactNode[][]; foot?: ReactNode[]; groups?: { label: string; span: number }[] }) {
  const cell = (c: Col): string | undefined => (c.mobile === false ? 'hidden sm:table-cell' : undefined)
  const side = (i: number): CSSProperties => (i === 0 ? { textAlign: 'left', paddingLeft: 14 } : i === cols.length - 1 ? { paddingRight: 14 } : {})
  return (
    // Si en un teléfono muy angosto no cabe, la tabla se desliza de lado en vez de cortarse.
    <Reveal className="glass no-scrollbar" style={{ borderRadius: 14, overflowX: 'auto', overflowY: 'hidden' }}>
      <table className="scene-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          {groups && (
            <tr className="hidden sm:table-row" style={{ borderBottom: `1px solid ${onDark.lineSoft}` }}>
              <th />
              {groups.map(g => (
                <th key={g.label} colSpan={g.span} style={{ ...th, textAlign: 'center', color: onDark.primary, borderLeft: `1px solid ${onDark.lineSoft}` }}>
                  {g.label}
                </th>
              ))}
            </tr>
          )}
          <tr style={{ borderBottom: `1px solid ${onDark.line}` }}>
            {cols.map((c, i) => (
              <th key={i} scope="col" className={cell(c)} style={{ ...th, ...side(i) }}>
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, ri) => (
            <tr key={ri} style={{ borderBottom: ri < rows.length - 1 || foot ? `1px solid ${onDark.lineSoft}` : undefined }}>
              {r.map((v, i) => (
                <td key={i} className={cell(cols[i])} style={{ ...td, ...side(i) }}>
                  {v}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
        {foot && (
          <tfoot>
            <tr style={{ backgroundColor: tok.tint1 }}>
              {foot.map((v, i) => (
                <td key={i} className={cell(cols[i])} style={{ ...td, ...side(i), fontWeight: 700 }}>
                  {v}
                </td>
              ))}
            </tr>
          </tfoot>
        )}
      </table>
    </Reveal>
  )
}

/** Primera celda de una fila: nombre y, debajo, una línea chica. */
function RowName({ name, sub, badge }: { name: string; sub?: string; badge?: string }) {
  return (
    <span className="block" style={{ whiteSpace: 'normal' }}>
      <span style={{ fontSize: 12.5, color: onDark.primary }}>{name}</span>
      {badge && (
        <span style={{ marginLeft: 7, padding: '1px 7px', borderRadius: radius.pill, fontSize: 10, color: onDark.secondary, backgroundColor: tok.tint2 }}>{badge}</span>
      )}
      {sub && (
        <span className="block truncate max-w-[132px] sm:max-w-[300px]" style={{ ...small, fontSize: 10.5 }}>
          {sub}
        </span>
      )}
    </span>
  )
}

/** Embudo en barras: cada paso con su cifra y qué parte es del primero. */
function StepBars({ steps }: { steps: readonly { label: string; value: number }[] }) {
  const top = steps[0].value
  return (
    <div className="glass" style={{ borderRadius: 14, padding: '4px 14px' }}>
      {steps.map((s, i) => {
        const pct = (s.value / top) * 100
        return (
          <Reveal key={s.label} delay={0.07 * i} style={{ padding: '10px 0', borderBottom: i < steps.length - 1 ? `1px solid ${onDark.lineSoft}` : undefined }}>
            <div className="flex items-baseline justify-between" style={{ gap: 10, marginBottom: 6 }}>
              <span style={{ fontSize: 12.5, color: onDark.primary }}>{s.label}</span>
              <span style={{ ...strong, fontSize: 14 }}>
                <Count to={s.value} delay={0.1 + 0.07 * i} duration={0.8} />
                <span style={{ ...small, fontWeight: 400, marginLeft: 7 }}>{Math.round(pct)} %</span>
              </span>
            </div>
            <Meter pct={pct} delay={0.12 + 0.07 * i} tone={i === steps.length - 1 ? 'good' : 'neutral'} />
          </Reveal>
        )
      })}
    </div>
  )
}

function BlockTitle({ title, sub }: { title: string; sub: string }) {
  return (
    <Reveal style={{ marginBottom: 8 }}>
      <div style={{ ...strong, fontSize: 14 }}>{title}</div>
      <div style={{ ...small, fontSize: 11 }}>{sub}</div>
    </Reveal>
  )
}

const FootNote = ({ children }: { children: ReactNode }) => <p style={{ ...small, fontSize: 10.5, lineHeight: '15px', marginTop: 8 }}>{children}</p>

/** El recorrido guiado: qué se ve en cada paso. Dura lo que una pestaña del hero. */
const WEBINAR_GUIDE = [
  { tab: 'Tablero', section: 'Captación' },
  { tab: 'Tablero', section: 'Ángulos' },
  { tab: 'Tablero', section: 'Clases' },
  { tab: 'Tablero', section: 'Ventas' },
  { tab: 'Seguimiento', section: 'Captación' },
] as const
const WEBINAR_STEP_MS = 2200

function WebinarScene({ guided = false, onInteract }: SceneProps) {
  const d = webinarScene
  const [step, setStep] = useState(0)
  const [free, setFree] = useState<{ tab: string; section: string }>({ tab: 'Tablero', section: 'Captación' })
  const [scope, setScope] = useState(0)
  const [allDays, setAllDays] = useState(false)

  useEffect(() => {
    if (!guided) return
    const id = setInterval(() => setStep(s => (s + 1) % WEBINAR_GUIDE.length), WEBINAR_STEP_MS)
    return () => clearInterval(id)
  }, [guided])

  const view = guided ? WEBINAR_GUIDE[step] : free
  const go = (next: Partial<{ tab: string; section: string }>) => {
    onInteract?.()
    setFree({ tab: view.tab, section: view.section, ...next })
  }

  const body = () => {
    if (view.tab === 'Seguimiento') return <WebinarSeguimiento />
    if (view.tab !== 'Tablero') {
      return (
        <Reveal className="glass flex flex-col items-center justify-center text-center" style={{ borderRadius: 14, padding: '34px 20px', gap: 6 }}>
          <span style={{ ...strong, fontSize: 15 }}>{view.tab}</span>
          <span style={{ fontSize: 12.5, color: onDark.secondary }}>{d.tabNotes[view.tab]}</span>
          <span style={{ ...small, fontSize: 11, marginTop: 6, maxWidth: 320 }}>{d.tabNoteFoot}</span>
        </Reveal>
      )
    }
    switch (view.section) {
      case 'Ángulos': {
        const a = d.angulos
        const total = a.rows.reduce((t, r) => ({ spend: t.spend + (r.spend ?? 0), leads: t.leads + r.leads, qualified: t.qualified + r.qualified }), { spend: 0, leads: 0, qualified: 0 })
        const cpl = (spend: number | null, leads: number) =>
          spend === null ? '—' : <span style={{ color: spend / leads > a.cplTarget ? tok.bad : undefined }}>{fmtUsd2(spend / leads)}</span>
        return (
          <>
            <BlockTitle title={a.title} sub={a.sub} />
            <DataTable
              cols={[{ label: a.headers[0], left: true }, { label: a.headers[1], mobile: false }, { label: a.headers[2] }, { label: a.headers[3] }, { label: a.headers[4], mobile: false }, { label: a.headers[5], mobile: false }]}
              rows={a.rows.map(r => [
                <RowName name={r.name} sub={r.site} />,
                r.spend === null ? '—' : fmtMoney(r.spend),
                <>
                  {fmtInt(r.leads)} <span style={{ ...small, fontSize: 10.5 }}>{Math.round((r.leads / total.leads) * 100)} %</span>
                </>,
                cpl(r.spend, r.leads),
                fmtInt(r.qualified),
                r.spend === null ? '—' : fmtUsd2(r.spend / r.qualified),
              ])}
              foot={[a.total, fmtMoney(total.spend), fmtInt(total.leads), fmtUsd2(total.spend / total.leads), fmtInt(total.qualified), fmtUsd2(total.spend / total.qualified)]}
            />
          </>
        )
      }
      case 'Encuesta':
        return (
          <>
            <BlockTitle title={d.encuesta.title} sub={d.encuesta.sub} />
            <StepBars steps={d.encuesta.steps} />
          </>
        )
      case 'WhatsApp':
        return (
          <>
            <BlockTitle title={d.whatsapp.title} sub={d.whatsapp.sub} />
            <StepBars steps={d.whatsapp.steps} />
            <FootNote>{d.whatsapp.foot}</FootNote>
          </>
        )
      case 'Correo':
        return (
          <>
            <BlockTitle title={d.correo.title} sub={d.correo.sub} />
            <KpiGrid cells={d.correo.cells.map(c => ({ ...c, fmt: c.fmt as keyof typeof FORMATS }))} cols="grid-cols-2 sm:grid-cols-4" baseDelay={0.08} />
          </>
        )
      case 'Clases': {
        const c = d.clases
        const registered = d.captacion.cells[0][2].value
        return (
          <>
            <BlockTitle title={c.title} sub={c.sub} />
            <DataTable
              cols={[{ label: c.headers[0], left: true }, { label: c.headers[1] }, { label: c.headers[2] }, { label: c.headers[3], mobile: false }]}
              rows={c.rows.map(r => [
                <RowName name={r.name} sub={r.when} badge={r.offer ? c.offerLabel : undefined} />,
                fmtInt(r.attendees),
                <b>{Math.round((r.attendees / registered) * 100)} %</b>,
                <span style={{ color: onDark.tertiary }}>{fmtInt(r.peak)}</span>,
              ])}
            />
            <FootNote>{c.foot}</FootNote>
          </>
        )
      }
      case 'Ventas': {
        const v = d.ventas
        const spendDays = d.seguimiento.days.filter(x => x.spend > 0)
        const invested = spendDays.reduce((t, x) => t + x.spend, 0)
        const days = [
          ...(allDays ? spendDays.map(x => ({ day: x.day, sales: 0, sold: 0, collected: 0, spend: x.spend as number | null })) : []),
          ...v.days.map(x => ({ ...x, spend: null as number | null })),
        ]
        // Acumulados hasta cada día. Sin los días de pauta a la vista, la inversión ya está toda hecha.
        const soldCum = cumulative(days.map(x => x.sold))
        const spendCum = allDays ? cumulative(days.map(x => x.spend ?? 0)) : days.map(() => invested)
        const sum = v.days.reduce((t, x) => ({ sales: t.sales + x.sales, sold: t.sold + x.sold, collected: t.collected + x.collected }), { sales: 0, sold: 0, collected: 0 })
        return (
          <>
            <BlockTitle title={v.title} sub={v.sub} />
            <KpiGrid
              cells={[...v.cells.map(c => ({ ...c, fmt: c.fmt as keyof typeof FORMATS })), { label: v.roas.label, value: v.roas.value, note: v.roas.note }]}
              cols="grid-cols-2 sm:grid-cols-5"
              baseDelay={0.08}
            />
            <div style={{ height: 8 }} />
            <DataTable
              cols={[{ label: v.headers[0], left: true }, { label: v.headers[1] }, { label: v.headers[2] }, { label: v.headers[3] }, { label: v.headers[4], mobile: false }, { label: v.headers[5], mobile: false }]}
              rows={days.map((x, i) => {
                const dim = x.sales === 0 ? { color: onDark.tertiary } : undefined
                return [
                  x.day,
                  <span style={dim}>{fmtInt(x.sales)}</span>,
                  <span style={dim}>{x.sales === 0 ? '—' : fmtMoney(x.sold)}</span>,
                  <span style={{ color: onDark.tertiary }}>{x.sales === 0 ? '—' : fmtMoney(x.collected)}</span>,
                  <span style={{ color: onDark.tertiary }}>{x.spend === null ? '—' : fmtMoney(x.spend)}</span>,
                  <b>{fmtTimes(soldCum[i] / spendCum[i])}</b>,
                ]
              })}
              foot={[v.total, fmtInt(sum.sales), fmtMoney(sum.sold), fmtMoney(sum.collected), fmtMoney(invested), fmtTimes(sum.sold / invested)]}
            />
            <button
              type="button"
              onClick={() => {
                onInteract?.()
                setFree({ tab: 'Tablero', section: 'Ventas' })
                setAllDays(x => !x)
              }}
              className="cursor-pointer"
              style={{ ...small, fontSize: 11, marginTop: 8, textDecoration: 'underline', textUnderlineOffset: 2, background: 'none', border: 'none', padding: 0 }}
            >
              {allDays ? v.showSales : v.showAll}
            </button>
            <FootNote>{v.foot}</FootNote>
          </>
        )
      }
      default: {
        const c = d.captacion
        return (
          <>
            <BlockTitle title={c.title} sub={c.sub} />
            <KpiGrid cells={c.cells[scope].map((x, i) => ({ ...x, fmt: x.fmt as keyof typeof FORMATS, info: i % 2 === 0 }))} cols="grid-cols-2 sm:grid-cols-3" baseDelay={0.08} />
          </>
        )
      }
    }
  }

  return (
    <div className="flex flex-col h-full">
      <AppHeader
        title={d.title}
        badge={
          <span style={{ fontSize: 11, padding: '2px 9px', borderRadius: 6, whiteSpace: 'nowrap', flexShrink: 0, color: tok.good, backgroundColor: 'rgba(79,114,86,0.1)', border: '1px solid rgba(79,114,86,0.3)' }}>
            {d.status}
          </span>
        }
        sub={
          <span className="inline-flex items-center" style={{ gap: 6 }}>
            <CalendarDays size={12} strokeWidth={1.8} /> {d.date}
          </span>
        }
        right={
          <span className="glass hidden md:inline-flex" style={{ padding: '7px 13px', borderRadius: radius.sm, fontSize: 12, color: onDark.primary }}>
            {d.cancel}
          </span>
        }
      />
      <UnderlineTabs tabs={d.tabs} active={view.tab} onSelect={t => go({ tab: t })} />

      {view.tab === 'Tablero' && (
        <>
          <div className="hidden sm:flex items-center justify-between" style={{ gap: 12, marginBottom: 8 }}>
            <div className="min-w-0">
              <div style={{ ...strong, fontSize: 13 }}>{d.subtitle}</div>
              <div className="truncate" style={{ ...small, fontSize: 11 }}>{d.source}</div>
            </div>
            <Segmented
              options={d.scope}
              active={d.scope[scope]}
              onSelect={o => {
                go({ tab: 'Tablero', section: 'Captación' })
                setScope(d.scope.indexOf(o))
              }}
            />
          </div>

          <div className="flex overflow-x-auto no-scrollbar fade-r flex-shrink-0" role="tablist" style={{ gap: 18, borderBottom: `1px solid ${onDark.lineSoft}`, marginBottom: 10 }}>
            {d.sections.map(s => {
              const on = s === view.section
              return (
                <button
                  key={s}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  onClick={() => go({ section: s })}
                  className="flex-shrink-0 cursor-pointer hover:!text-[color:var(--fg-1)]"
                  style={{
                    padding: '0 0 8px',
                    fontSize: 12,
                    color: on ? onDark.primary : onDark.tertiary,
                    fontWeight: on ? 700 : 400,
                    border: 'none',
                    borderBottom: `2px solid ${on ? color.red : 'transparent'}`,
                    background: 'none',
                    marginBottom: -1,
                    transition: 'color .25s',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {s}
                </button>
              )
            })}
          </div>
        </>
      )}

      {/* Lo que cambia. Navegando, rueda por dentro; en el recorrido guiado no,
          para que al deslizar la página en teléfono no se quede atrapada acá. */}
      <div
        key={`${view.tab}-${view.section}-${scope}-${allDays}`}
        className="flex-1 min-h-0 scene-scroll"
        style={{ overflowY: guided ? 'hidden' : 'auto', paddingBottom: 8 }}
      >
        {body()}
      </div>
    </div>
  )
}

/** La pestaña «Seguimiento»: la captación día a día, del día y acumulada. */
function WebinarSeguimiento() {
  const d = webinarScene
  const s = d.seguimiento
  const spendCum = cumulative(s.days.map(x => x.spend))
  const leadsCum = cumulative(s.days.map(x => x.leads))
  const dash = <span style={{ color: onDark.tertiary }}>—</span>
  const rows = s.days.map((x, i) => {
    const spendAcc = spendCum[i]
    const leadsAcc = leadsCum[i]
    return [
      x.day,
      x.plan === null ? dash : fmtMoney(x.plan),
      fmtMoney(x.spend),
      fmtInt(x.leads),
      x.spend === 0 ? fmtUsd2(0) : fmtUsd2(x.spend / x.leads),
      fmtMoney(spendAcc),
      fmtInt(leadsAcc),
      fmtUsd2(spendAcc / leadsAcc),
      `${((spendAcc / d.budget) * 100).toFixed(1)} %`,
      `${((leadsAcc / d.leadGoal) * 100).toFixed(1)} %`,
    ]
  })
  const plan = s.days.reduce((t, x) => t + (x.plan ?? 0), 0)
  const spendAcc = spendCum[spendCum.length - 1]
  const leadsAcc = leadsCum[leadsCum.length - 1]
  return (
    <>
      <Reveal className="glass" style={{ borderRadius: 12, padding: '10px 14px', marginBottom: 10, backgroundColor: tok.tint1 }}>
        <div style={{ ...strong, fontSize: 12.5 }}>{s.bannerTitle}</div>
        <div style={{ ...small, fontSize: 11, lineHeight: '16px', marginTop: 2 }}>{s.banner}</div>
      </Reveal>
      <BlockTitle title={s.title} sub={s.sub} />
      <DataTable
        groups={[{ label: s.groups[0], span: 4 }, { label: s.groups[1], span: 5 }]}
        cols={s.headers.map((label, i) => ({ label, left: i === 0, mobile: i <= 4 && i !== 1 }))}
        rows={rows}
        foot={[s.total, fmtMoney(plan), '', '', '', fmtMoney(spendAcc), fmtInt(leadsAcc), fmtUsd2(spendAcc / leadsAcc), `${((spendAcc / d.budget) * 100).toFixed(1)} %`, `${((leadsAcc / d.leadGoal) * 100).toFixed(1)} %`]}
      />
    </>
  )
}

/* ─────────────────────────── Anuncios · Creativos ─────────────────────────── */

function CreativeCard({ card, phase, delay }: { card: (typeof creativosScene.cards)[number]; phase: number; delay: number }) {
  const roi = card.collected / card.spend
  const cells =
    phase === 0
      ? [
          { label: 'Inversión', value: fmtMoney(card.spend), note: `${fmtInt(card.impressions)} impresiones` },
          { label: 'CPL', value: fmtUsd2(card.cpl), note: `${fmtInt(card.leads)} registros` },
        ]
      : [
          { label: 'Cobrado', value: fmtMoney(card.collected), note: `${card.sales} ${card.sales === 1 ? 'venta' : 'ventas'}`, good: true },
          { label: 'Por cada $1 invertido', value: fmtUsd2(roi), note: `de ${fmtMoney(card.spend)} invertidos`, good: roi >= 3 },
        ]
  return (
    <Reveal delay={delay} className="glass" style={{ borderRadius: 14, overflow: 'hidden' }}>
      <div
        className="relative"
        style={{
          height: 104,
          background: `radial-gradient(70% 90% at 30% 20%, hsl(${card.hue} 38% 34%), transparent 70%), linear-gradient(135deg, hsl(${card.hue} 18% 14%), hsl(${card.hue} 22% 26%))`,
        }}
      >
        <span
          className="absolute flex items-center justify-center"
          style={{ left: '50%', top: '50%', width: 36, height: 36, marginLeft: -18, marginTop: -18, borderRadius: '50%', border: '1.5px solid rgba(255,255,255,0.85)', backgroundColor: 'rgba(0,0,0,0.3)' }}
        >
          <Play size={14} fill="#fff" color="#fff" />
        </span>
        <span className="absolute" style={{ right: 8, top: 8, fontSize: 10, padding: '2px 7px', borderRadius: 5, color: '#fff', backgroundColor: 'rgba(0,0,0,0.5)' }}>Video</span>
        <span className="absolute" style={{ left: 10, bottom: 7, fontSize: 10.5, color: '#fff', fontWeight: 700 }}>{card.tag}</span>
      </div>
      <div style={{ padding: '9px 12px 11px' }}>
        <div className="truncate" style={{ fontSize: 10.5, fontFamily: type.label.fontFamily, padding: '3px 7px', borderRadius: 5, backgroundColor: tok.tint1, border: `1px solid ${onDark.line}`, color: onDark.secondary }}>
          {card.name}
        </div>
        <div className="grid grid-cols-2" style={{ gap: 10, marginTop: 9 }}>
          {cells.map(c => (
            <div key={c.label}>
              <div style={{ ...small, fontSize: 10.5 }}>{c.label}</div>
              <div style={{ ...strong, fontSize: 16, color: 'good' in c && c.good ? tok.good : onDark.primary }}>{c.value}</div>
              <div style={{ ...small, fontSize: 10 }}>{c.note}</div>
            </div>
          ))}
        </div>
      </div>
    </Reveal>
  )
}

function CreativosScene() {
  const d = creativosScene
  const phase = usePhase(3300)
  const measure = phase === 0 ? 'Registros' : 'Ventas'
  const kpis = phase === 0 ? d.kpis.registros : d.kpis.ventas
  return (
    <>
      <AppHeader title={d.title} sub={d.org} />
      <div className="flex flex-wrap items-center" style={{ gap: '8px 14px', marginBottom: 10 }}>
        <span className="flex items-center" style={{ gap: 8, ...small }}>
          Lanzamiento <SelectFace>{d.launch}</SelectFace>
        </span>
        <span className="flex items-center" style={{ gap: 8, ...small }}>
          {d.measureLabel} <Segmented options={d.measures} active={measure} />
        </span>
        <span className="hidden lg:flex items-center" style={{ gap: 8, ...small }}>
          {d.periodLabel} <SelectFace>{d.period}</SelectFace>
        </span>
      </div>

      <div key={phase} className="glass" style={{ borderRadius: 14, overflow: 'hidden', marginBottom: 10 }}>
        <div className="grid grid-cols-2 sm:grid-cols-4">
          {kpis.map((k, i) => (
            <Reveal
              key={k.label}
              delay={0.05 + i * 0.06}
              style={{ padding: '10px 14px 9px', borderRight: i < 3 ? `1px solid ${onDark.lineSoft}` : undefined, borderBottom: `1px solid ${onDark.lineSoft}` }}
            >
              <div style={small}>{k.label}</div>
              <div style={{ ...strong, fontSize: 20, margin: '2px 0', color: 'good' in k && k.good ? tok.good : 'bad' in k && k.bad ? tok.bad : onDark.primary }}>{k.value}</div>
              <div style={{ ...small, fontSize: 10.5 }}>{k.note}</div>
            </Reveal>
          ))}
        </div>
        <div className="hidden sm:flex items-center" style={{ gap: 6, padding: '7px 14px', ...small, fontSize: 11 }}>
          <b style={{ color: onDark.primary }}>1,005 de 1,042</b> {d.note.replace('1,005 de 1,042 ', '')}
          <Info size={12} strokeWidth={1.8} color={onDark.faint} />
        </div>
      </div>

      <div className="hidden sm:flex items-center justify-between" style={{ gap: 12, marginBottom: 8 }}>
        <Segmented options={d.tabs} active={d.tabs[0]} />
        <span className="glass hidden lg:inline-flex items-center" style={{ gap: 7, padding: '6px 12px', borderRadius: radius.sm, fontSize: 11.5, color: onDark.tertiary, minWidth: 220 }}>
          <Search size={13} strokeWidth={1.8} /> Buscar pieza, anuncio, campaña
        </span>
      </div>

      <div key={`c${phase}`} className="grid grid-cols-1 sm:grid-cols-3" style={{ gap: 10 }}>
        {d.cards.map((card, i) => (
          <div key={card.tag} className={i > 0 ? 'hidden sm:block' : undefined}>
            <CreativeCard card={card} phase={phase} delay={0.1 + i * 0.1} />
          </div>
        ))}
      </div>
    </>
  )
}

/* ─────────────────────────── Finanzas · Resumen ─────────────────────────── */

function FinanceScene() {
  const d = financeScene
  const phase = usePhase(3300)
  const series = phase === 0 ? 'Entradas' : 'Salidas'
  const values = phase === 0 ? d.entradas : d.salidas
  const total = values.reduce((s, v) => s + v, 0)
  const stroke = phase === 0 ? tok.good : tok.bad
  const barColor = { good: tok.good, out: '#B5604E', red: color.red, ref: onDark.faint }
  return (
    <>
      <AppHeader title={d.title} sub={<span className="hidden sm:inline">{d.subtitle}</span>} right={<SelectFace>{d.period}</SelectFace>} />
      <UnderlineTabs tabs={d.tabs} active={d.activeTab} />

      <div className="glass" style={{ borderRadius: 14, padding: '12px 14px 6px', backgroundColor: tok.tint1 }}>
        <div className="flex flex-wrap items-start justify-between" style={{ gap: 10 }}>
          <div>
            <div style={small}>
              {d.flowLabel} · {series}
            </div>
            <div key={phase} style={{ ...strong, fontSize: 30, lineHeight: '34px', marginTop: 2 }}>
              <Count to={total} format={fmtMoney} delay={0.2} duration={1.2} />
            </div>
            <div className="hidden sm:block" style={{ ...small, fontSize: 10.5, marginTop: 1 }}>{d.flowCaption}</div>
          </div>
          <Segmented options={d.series} active={series} dark />
        </div>
        <div key={`g${phase}`} style={{ marginTop: 4 }}>
          <AreaChart
            values={values}
            yMax={phase === 0 ? 8000 : 4000}
            yTicks={phase === 0 ? [0, 2000, 4000, 6000, 8000] : [0, 1000, 2000, 3000, 4000]}
            fmtTick={n => (n === 0 ? '$0' : `$${n / 1000}K`)}
            xLabels={d.xLabels}
            stroke={stroke}
            gradientId="fin-flow"
            delay={0.25}
            height={104}
            width={1040}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4" style={{ gap: 8, marginTop: 10 }}>
        {d.tiles.map((t, i) => (
          <Reveal
            key={t.label}
            delay={0.15 + i * 0.07}
            className="glass relative"
            style={{ borderRadius: 12, padding: '9px 12px 9px 15px', overflow: 'hidden' }}
          >
            <span className="absolute left-0 top-2 bottom-2" style={{ width: 3, borderRadius: 3, backgroundColor: barColor[t.bar] }} />
            <div style={{ ...small, fontSize: 10.5 }}>{t.label}</div>
            <div style={{ ...strong, fontSize: 18, margin: '1px 0' }}>
              <Count to={t.value} format={fmtMoney} delay={0.3 + i * 0.07} duration={0.9} />
            </div>
            <div className="hidden sm:block truncate" style={{ ...small, fontSize: 9.5 }}>{t.note}</div>
          </Reveal>
        ))}
      </div>
    </>
  )
}

/* ─────────────────────────── Agendas · Calend-Fy ─────────────────────────── */

function AgendasScene() {
  const d = agendaScene
  const p = d.phone
  const reduce = useReducedMotion()
  const done = usePhase(2300) === 1
  const picked = done || !!reduce
  const t = (s: number) => (reduce ? 0 : s)

  return (
    <>
      <AppHeader
        title={d.eventName}
        badge={
          <span className="inline-flex items-center" style={{ gap: 6, fontSize: 11, padding: '2px 9px', borderRadius: 6, color: tok.good, backgroundColor: 'rgba(79,114,86,0.1)', border: '1px solid rgba(79,114,86,0.3)' }}>
            <Dot color={tok.good} /> {d.status}
          </span>
        }
        sub={
          <span className="inline-flex items-center flex-wrap" style={{ gap: 12 }}>
            <span className="inline-flex items-center" style={{ gap: 5 }}><Timer size={12} strokeWidth={1.8} /> {d.meta[0]}</span>
            <span className="hidden sm:inline-flex items-center" style={{ gap: 5 }}><UserRound size={12} strokeWidth={1.8} /> {d.meta[1]}</span>
            <span className="hidden md:inline-flex items-center" style={{ gap: 5, fontFamily: type.label.fontFamily }}><Link2 size={12} strokeWidth={1.8} /> {d.meta[2]}</span>
          </span>
        }
        right={
          <div className="hidden lg:flex items-center" style={{ gap: 6 }}>
            <OutlineButton>Copiar link</OutlineButton>
            <OutlineButton>Ver página</OutlineButton>
            <span style={{ padding: '7px 13px', borderRadius: radius.sm, fontSize: 12, fontWeight: 700, color: color.surface, backgroundColor: color.red }}>Guardar cambios</span>
          </div>
        }
      />
      <UnderlineTabs tabs={d.tabs} active={d.activeTab} />

      <div className="grid grid-cols-1 md:grid-cols-[1.4fr_minmax(0,270px)]" style={{ gap: 14 }}>
        {/* Disponibilidad de la semana */}
        <div className="hidden md:block">
          <div className="glass flex items-center justify-between" style={{ borderRadius: 14, padding: '10px 14px', gap: 12 }}>
            <span style={{ fontSize: 12, lineHeight: '18px', color: onDark.secondary }}>{d.summary}</span>
            <span className="flex-shrink-0 text-right">
              <span className="block" style={{ ...strong, fontSize: 26, lineHeight: '26px' }}>
                <Count to={d.slotsCount} delay={0.2} duration={0.8} />
              </span>
              <span className="block" style={{ ...(type.label as CSSProperties), fontSize: 8.5, color: onDark.tertiary, marginTop: 3 }}>{d.slotsLabel}</span>
            </span>
          </div>

          <div className="glass" style={{ borderRadius: 14, padding: '10px 12px 12px', marginTop: 10 }}>
            <div className="flex items-baseline justify-between" style={{ marginBottom: 8 }}>
              <span style={{ ...strong, fontSize: 13 }}>{d.availabilityTitle}</span>
              <span style={{ ...small, fontSize: 10.5 }}>{d.availabilityNote}</span>
            </div>
            <div className="grid grid-cols-5" style={{ gap: 6 }}>
              {d.week.map((day, di) => {
                const count = day.slots.length - (picked && di === d.pick.day ? 1 : 0)
                return (
                  <div key={day.n}>
                    <div className="text-center" style={{ marginBottom: 6 }}>
                      <div style={{ ...small, fontSize: 10.5 }}>{day.dow}</div>
                      <div style={{ ...strong, fontSize: 14 }}>{day.n}</div>
                      <div style={{ ...small, fontSize: 9.5 }}>{day.slots.length === 0 ? 'Sin horario' : `${count} horarios`}</div>
                    </div>
                    <div className="flex flex-col" style={{ gap: 4 }}>
                      {day.slots.length === 0 && (
                        <div style={{ borderRadius: 6, border: `1px dashed ${onDark.line}`, height: 66 }} />
                      )}
                      {day.slots.map((s, si) => {
                        const isPick = di === d.pick.day && si === d.pick.slot
                        return (
                          <span
                            key={s}
                            className="relative text-center overflow-hidden"
                            style={{
                              padding: '4px 0',
                              borderRadius: 6,
                              fontSize: 10.5,
                              color: '#2F5A3C',
                              backgroundColor: 'rgba(79,114,86,0.12)',
                              border: '1px solid rgba(79,114,86,0.3)',
                            }}
                          >
                            {isPick && (
                              <motion.span
                                aria-hidden="true"
                                className="absolute inset-0 flex items-center justify-center"
                                initial={{ opacity: picked && reduce ? 1 : 0 }}
                                animate={{ opacity: picked ? 1 : 0 }}
                                transition={{ duration: 0.35, delay: picked ? t(0.1) : 0 }}
                                style={{ backgroundColor: color.red, color: color.surface, fontWeight: 700 }}
                              >
                                {d.taken}
                              </motion.span>
                            )}
                            {s}
                          </span>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* Así lo ve tu lead */}
        <div>
          <div className="flex items-center justify-between" style={{ marginBottom: 8 }}>
            <span style={{ ...(type.label as CSSProperties), fontSize: 9.5, color: onDark.tertiary }}>{d.leadLabel}</span>
            <Segmented options={['Celular', 'Computador']} active="Celular" />
          </div>
          <div
            className="relative mx-auto"
            style={{ maxWidth: 270, borderRadius: 30, border: `6px solid ${color.surface}`, backgroundColor: tok.surface, padding: '14px 14px 10px', overflow: 'hidden', boxShadow: '0 22px 44px -26px rgba(18,20,21,0.5)' }}
          >
            <span className="absolute" style={{ left: '50%', top: 6, width: 70, height: 12, marginLeft: -35, borderRadius: 8, backgroundColor: color.surface }} />
            <div className="flex items-center" style={{ gap: 9, marginTop: 8 }}>
              <span className="flex items-center justify-center" style={{ width: 30, height: 30, borderRadius: 8, backgroundColor: color.red, color: color.surface, fontSize: 11, fontWeight: 700 }}>{p.initials}</span>
              <span>
                <span className="block" style={{ ...small, fontSize: 10 }}>{p.org}</span>
                <span className="block" style={{ ...strong, fontSize: 13 }}>{p.event}</span>
              </span>
            </div>
            <div style={{ ...small, fontSize: 10.5, margin: '6px 0 8px' }}>{p.meta} · {p.tz}</div>

            <div className="flex" style={{ gap: 5 }}>
              {p.days.map((day, i) => {
                const on = i === p.selectedDay
                return (
                  <span key={day.n} className="flex-1 text-center" style={{ padding: '5px 0', borderRadius: 8, fontSize: 10.5, border: `1px solid ${on ? 'transparent' : onDark.line}`, backgroundColor: on ? color.red : 'transparent', color: on ? color.surface : onDark.secondary }}>
                    <span className="block" style={{ fontSize: 9.5 }}>{day.dow}</span>
                    <b>{day.n}</b>
                  </span>
                )
              })}
            </div>
            <div style={{ ...strong, fontSize: 11.5, margin: '10px 0 6px' }}>{p.dayLabel}</div>

            <div className="relative" style={{ minHeight: 122 }}>
              <div className="grid grid-cols-2" style={{ gap: 5 }}>
                {p.slots.map((s, i) => {
                  const sel = i === p.selectedSlot
                  return (
                    <span key={s} className="relative text-center overflow-hidden" style={{ padding: '6px 0', borderRadius: 8, fontSize: 11, border: `1px solid ${onDark.line}`, color: onDark.primary }}>
                      {sel && (
                        <motion.span
                          aria-hidden="true"
                          className="absolute inset-0 flex items-center justify-center"
                          initial={{ opacity: reduce ? 1 : 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ duration: 0.3, delay: t(0.9) }}
                          style={{ gap: 4, backgroundColor: color.red, color: color.surface, fontWeight: 700 }}
                        >
                          <Check size={11} strokeWidth={3} /> {s}
                        </motion.span>
                      )}
                      {s}
                    </span>
                  )
                })}
              </div>
              {/* Confirmación: toma el lugar de los horarios */}
              <motion.div
                className="absolute inset-0 flex flex-col items-center justify-center text-center"
                initial={{ opacity: 0 }}
                animate={{ opacity: picked ? 1 : 0 }}
                transition={{ duration: 0.4 }}
                style={{ backgroundColor: tok.surface }}
                aria-hidden={!picked}
              >
                <span className="flex items-center justify-center" style={{ width: 34, height: 34, borderRadius: '50%', backgroundColor: 'rgba(79,114,86,0.14)', marginBottom: 8 }}>
                  <Check size={18} strokeWidth={2.6} color={tok.good} />
                </span>
                <span style={{ ...strong, fontSize: 14 }}>{p.done}</span>
                <span style={{ ...small, marginTop: 3 }}>{p.dayLabel}</span>
                <span style={{ ...small, color: onDark.primary }}>{p.slots[p.selectedSlot]}</span>
                <span style={{ ...small, marginTop: 6 }}>{p.closer}</span>
              </motion.div>
            </div>
            <div className="text-center" style={{ ...small, fontSize: 9.5, marginTop: 8 }}>{p.footer}</div>
          </div>
        </div>
      </div>
    </>
  )
}

/* ─────────────────────────── La ventana ─────────────────────────── */

const SCENES: Record<HeroModuleId, (props: SceneProps) => ReactNode> = {
  agendas: AgendasScene,
  crm: CommandScene,
  webinars: WebinarScene,
  anuncios: CreativosScene,
  finanzas: FinanceScene,
}

/** La escena de un módulo. Se vuelve a armar cada vez que se monta con otra `id`. */
export function ModuleScene({ id, guided, onInteract }: { id: HeroModuleId } & SceneProps) {
  const Scene = SCENES[id]
  return <Scene guided={guided} onInteract={onInteract} />
}

/**
 * La ventana de la marca con barra de navegador. Alto fijo (.scene-h);
 * `children` es la escena y `overlay` va encima (el aviso de «lo que acaba de
 * pasar»). La clase shot-cuadro coloca ese aviso abajo a la derecha en escritorio
 * y abajo en teléfono (ver index.css). El fondo es el marfil de la app.
 */
export function ModuleWindow({
  url,
  badge,
  children,
  overlay,
  tall = false,
}: {
  url: string
  badge: string
  children: ReactNode
  overlay?: ReactNode
  /** Más alta: para una vista navegable que está sola en su página y tiene tablas largas. */
  tall?: boolean
}) {
  return (
    <div className="bezel" style={{ borderRadius: radius.xl }}>
      <div
        className="relative overflow-hidden text-left"
        data-tone="light"
        style={{ borderRadius: 16, backgroundColor: tok.page, color: onDark.primary }}
      >
        <WindowChrome url={url} badge={badge} />
        <div
          className={`relative shot-cuadro ${tall ? 'scene-h-tall' : 'scene-h'}`}
          style={{ aspectRatio: 'auto', padding: 'clamp(12px, 1.8vw, 18px)', overflow: 'hidden', backgroundColor: tok.page }}
        >
          {children}
          {overlay}
        </div>
      </div>
    </div>
  )
}
