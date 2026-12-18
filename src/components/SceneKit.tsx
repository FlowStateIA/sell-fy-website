import { useEffect, useRef } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { animate, motion, useReducedMotion } from 'framer-motion'
import { CalendarDays, CalendarPlus, ChevronDown, Info } from 'lucide-react'

import { color, motion as mo, onDark, radius, tok } from '../lib/theme'
import { FORMATS, fmtInt, small, smoothPath, strong, td, th } from './sceneBase'

/**
 * Las piezas con las que se arman las escenas de la app (ModuleScenes.tsx,
 * SalesScenes.tsx): cifras que suben, barras, curvas, encabezados, pestañas,
 * tablas. Son recreaciones de los componentes de la app, no los de la app.
 * Formatos, estilos y utilidades sin JSX: sceneBase.ts.
 */

/* ─────────────────────────── Piezas de animación ─────────────────────────── */

/** Cifra que sube de `from` a `to`. Con menos movimiento sale ya en su valor. */
export function Count({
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
export function Reveal({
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
export function Meter({ pct, delay = 0, tone = 'neutral', height = 6 }: { pct: number; delay?: number; tone?: 'neutral' | 'good' | 'red'; height?: number }) {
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
export function AreaChart({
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
export function AppHeader({ title, sub, right, badge }: { title: string; sub?: ReactNode; right?: ReactNode; badge?: ReactNode }) {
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
export function OutlineButton({ children, icon: Icon }: { children: ReactNode; icon?: typeof CalendarPlus }) {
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
export function SelectFace({ children, icon: Icon }: { children: ReactNode; icon?: typeof CalendarDays }) {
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
export function UnderlineTabs({ tabs, active, onSelect }: { tabs: readonly string[]; active: string; /** Con esto, las pestañas se pueden tocar. */ onSelect?: (tab: string) => void }) {
  return (
    <div
      className="tabs-row flex overflow-x-auto no-scrollbar fade-r flex-shrink-0"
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
export function Segmented({ options, active, dark = false, onSelect }: { options: readonly string[]; active: string; dark?: boolean; /** Con esto, las opciones se pueden tocar. */ onSelect?: (option: string) => void }) {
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
export function Delta({ children, note }: { children: ReactNode; note?: string }) {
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
export function KpiGrid({
  cells,
  cols,
  baseDelay = 0,
  compact = false,
}: {
  cells: readonly { label: string; value: string | number; fmt?: keyof typeof FORMATS; extra?: string; note?: string; good?: boolean; bad?: boolean; info?: boolean }[]
  cols: string
  baseDelay?: number
  /** En teléfono, sin la nota de abajo: para tres cifras en una fila. */
  compact?: boolean
}) {
  return (
    <div className={`glass grid ${cols}`} style={{ borderRadius: 14, overflow: 'hidden' }}>
      {cells.map((c, i) => (
        <Reveal
          key={c.label}
          delay={baseDelay + i * 0.06}
          className={[i >= 4 ? 'hidden sm:block' : '', compact ? 'kpi-compact' : ''].join(' ').trim() || undefined}
          style={{ padding: '13px 14px 12px', borderRight: `1px solid ${onDark.lineSoft}`, borderBottom: `1px solid ${onDark.lineSoft}` }}
        >
          <div className="flex items-center justify-between" style={{ gap: 6 }}>
            <span style={small}>{c.label}</span>
            {c.info && <Info size={12} strokeWidth={1.8} color={onDark.faint} />}
          </div>
          <div style={{ ...strong, fontSize: 22, marginTop: 4, color: c.good ? tok.good : c.bad ? tok.bad : onDark.primary }}>
            {typeof c.value === 'number' && c.fmt ? <Count to={c.value} format={FORMATS[c.fmt]} delay={baseDelay + 0.1 + i * 0.06} duration={0.9} /> : c.value}
            {c.extra && <span style={{ fontSize: 13, fontWeight: 400, color: onDark.tertiary, marginLeft: 6, whiteSpace: 'nowrap' }}>{c.extra}</span>}
          </div>
          {c.note && <div className={compact ? 'hidden sm:block' : undefined} style={{ ...small, fontSize: 11, marginTop: 3 }}>{c.note}</div>}
        </Reveal>
      ))}
    </div>
  )
}

/* ─────────────────────────── Tablas y bloques de las vistas navegables ─────────────────────────── */

export type Col = { label: string; left?: boolean; /** false: no sale en teléfono. */ mobile?: boolean }

/** Tabla de cifras como las de la app. En teléfono muestra solo las columnas marcadas. */
export function DataTable({ cols, rows, foot, groups }: { cols: Col[]; rows: ReactNode[][]; foot?: ReactNode[]; groups?: { label: string; span: number }[] }) {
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
export function RowName({ name, sub, badge }: { name: string; sub?: string; badge?: string }) {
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
export function StepBars({ steps }: { steps: readonly { label: string; value: number }[] }) {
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

export function BlockTitle({ title, sub }: { title: string; sub?: string }) {
  return (
    <Reveal style={{ marginBottom: 8 }}>
      <div style={{ ...strong, fontSize: 14 }}>{title}</div>
      {sub && <div style={{ ...small, fontSize: 11 }}>{sub}</div>}
    </Reveal>
  )
}

export const FootNote = ({ children }: { children: ReactNode }) => <p style={{ ...small, fontSize: 10.5, lineHeight: '15px', marginTop: 8 }}>{children}</p>

