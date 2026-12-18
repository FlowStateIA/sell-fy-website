import { useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'

import { equipoSemanal as d, weeks, type WeekRow, type WeeklyMetric } from '../../content/vsl/equipo-semanal'
import { motion as mo, onDark, radius, tok } from '../../lib/theme'
import { fmtInt, fmtMoney, small, smoothPath, strong, useGuide, type SceneProps } from '../sceneBase'
import { AppHeader, BlockTitle, Count, DataTable, FootNote, Reveal, Segmented, UnderlineTabs } from '../SceneKit'

/**
 * Equipo, semana a semana: las mismas métricas de Equipo, partidas por semana
 * para ver cómo se mueve cada una. Datos: content/vsl/equipo-semanal.ts.
 */

type View = { role: 0 | 1; metric: WeeklyMetric }

const STEPS = [2600, 2400, 2400, 2400, 3000] as const
const GUIDE: readonly View[] = [
  { role: 0, metric: 'showUp' },
  { role: 0, metric: 'close' },
  { role: 0, metric: 'revenue' },
  { role: 0, metric: 'collected' },
  { role: 1, metric: 'booked' },
]

const rate = (a: number, b: number) => Math.round((a / b) * 100)

/** El valor de una métrica en una semana (o en la suma de varias). */
const valueOf = (w: Pick<WeekRow, 'booked' | 'attended' | 'sales' | 'revenue' | 'collected'>, m: WeeklyMetric): number => {
  switch (m) {
    case 'showUp':
      return rate(w.attended, w.booked)
    case 'close':
      return rate(w.sales, w.attended)
    case 'conversion':
      return rate(w.sales, w.booked)
    case 'booked':
      return w.booked
    case 'sales':
      return w.sales
    case 'revenue':
      return w.revenue
    case 'collected':
      return w.collected
  }
}

const isPct = (m: WeeklyMetric) => m === 'showUp' || m === 'close' || m === 'conversion'
const isMoney = (m: WeeklyMetric) => m === 'revenue' || m === 'collected'
const pctFmt = (n: number) => `${Math.round(n)} %`
const fmtFor = (m: WeeklyMetric) => (isPct(m) ? pctFmt : isMoney(m) ? fmtMoney : fmtInt)

/**
 * Escala del eje. El show up y las agendas no arrancan en cero: entre 68 % y 79 % la curva se
 * vería plana. Cada punto lleva su cifra, así que la escala no engaña.
 */
const SCALES: Record<WeeklyMetric, { min: number; max: number; ticks: number[] }> = {
  showUp: { min: 50, max: 90, ticks: [50, 70, 90] },
  close: { min: 0, max: 40, ticks: [0, 20, 40] },
  conversion: { min: 0, max: 30, ticks: [0, 15, 30] },
  booked: { min: 10, max: 30, ticks: [10, 20, 30] },
  sales: { min: 0, max: 8, ticks: [0, 4, 8] },
  revenue: { min: 0, max: 25000, ticks: [0, 10000, 20000] },
  collected: { min: 0, max: 16000, ticks: [0, 8000, 16000] },
}
const tickFmt = (m: WeeklyMetric) => (n: number) => (isMoney(m) ? (n === 0 ? '$0' : `$${n / 1000}K`) : isPct(m) ? `${n}%` : String(n))

/** La curva de las seis semanas: rejilla, una línea con su punto en cada semana y la cifra encima. */
function WeekChart({ metric, stroke }: { metric: WeeklyMetric; stroke: string }) {
  const reduce = useReducedMotion()
  const { min, max, ticks } = SCALES[metric]
  const W = 1500
  const H = 128
  const L = 44
  const R = 34
  const T = 22
  const B = 22
  const iw = W - L - R
  const ih = H - T - B
  const y = (v: number) => T + ih - ((v - min) / (max - min)) * ih
  const pts = weeks.map((w, i) => [L + (i / (weeks.length - 1)) * iw, y(valueOf(w, metric))] as const)
  const line = smoothPath(pts)
  const area = `${line} L${pts[pts.length - 1][0].toFixed(1)} ${T + ih} L${pts[0][0].toFixed(1)} ${T + ih} Z`
  const fmt = fmtFor(metric)
  const label = (n: number) => (isMoney(metric) ? `$${(n / 1000).toFixed(1).replace('.0', '')}K` : fmt(n))
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={`${d.metricLabels[metric]} por semana`} style={{ display: 'block' }}>
      <defs>
        <linearGradient id="equipo-semanal-area" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={stroke} stopOpacity="0.14" />
          <stop offset="1" stopColor={stroke} stopOpacity="0" />
        </linearGradient>
      </defs>
      {ticks.map(t => (
        <g key={t}>
          <line x1={L} x2={W - R} y1={y(t)} y2={y(t)} stroke={tok.tint3} strokeDasharray="3 4" strokeWidth={1} />
          <text x={L - 8} y={y(t) + 3} textAnchor="end" fontSize={10} fill={onDark.faint} className="hidden sm:inline">
            {tickFmt(metric)(t)}
          </text>
        </g>
      ))}
      {weeks.map((w, i) => (
        <text key={w.short} className="hidden sm:inline" x={pts[i][0]} y={H - 4} textAnchor="middle" fontSize={10} fill={i === weeks.length - 1 ? onDark.primary : onDark.faint} fontWeight={i === weeks.length - 1 ? 700 : 400}>
          {w.short}
        </text>
      ))}
      <motion.path d={area} fill="url(#equipo-semanal-area)" initial={{ opacity: reduce ? 1 : 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6, delay: 0.9 }} />
      <motion.path
        d={line}
        fill="none"
        stroke={stroke}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: reduce ? 1 : 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.1, delay: 0.2, ease: mo.ease }}
      />
      {pts.map(([px, py], i) => {
        const last = i === pts.length - 1
        return (
          <motion.g key={i} initial={{ opacity: reduce ? 1 : 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3, delay: 0.3 + i * 0.16 }}>
            <circle cx={px} cy={py} r={last ? 4.5 : 3.5} fill={last ? stroke : tok.surface} stroke={stroke} strokeWidth={1.8} />
            <text className="hidden sm:inline" x={px} y={py - 10} textAnchor="middle" fontSize={11} fontWeight={last ? 700 : 400} fill={last ? onDark.primary : onDark.secondary}>
              {label(valueOf(weeks[i], metric))}
            </text>
          </motion.g>
        )
      })}
    </svg>
  )
}

const total = weeks.reduce(
  (t, w) => ({ booked: t.booked + w.booked, attended: t.attended + w.attended, sales: t.sales + w.sales, revenue: t.revenue + w.revenue, collected: t.collected + w.collected }),
  { booked: 0, attended: 0, sales: 0, revenue: 0, collected: 0 },
)
const now = weeks[weeks.length - 1]
const prev = weeks[weeks.length - 2]

/** La variación contra la semana anterior: puntos en las tasas, % en lo demás. */
function Change({ m }: { m: WeeklyMetric }) {
  const a = valueOf(now, m)
  const b = valueOf(prev, m)
  const diff = isPct(m) ? a - b : isMoney(m) ? Math.round(((a - b) / b) * 100) : a - b
  const unit = isPct(m) ? ' pts' : isMoney(m) ? ' %' : ''
  const up = diff > 0
  const flat = diff === 0
  const tone = flat ? onDark.tertiary : up ? tok.good : tok.bad
  return (
    <span className="inline-flex items-center" style={{ gap: 6, fontSize: 11, color: onDark.tertiary }}>
      <span
        className="inline-flex items-center justify-center"
        style={{ width: 16, height: 16, borderRadius: '50%', backgroundColor: flat ? tok.tint2 : tone, color: flat ? onDark.secondary : tok.surface, fontSize: 9, fontWeight: 700 }}
      >
        {flat ? '=' : up ? '↑' : '↓'}
      </span>
      <b style={{ color: onDark.primary }}>
        {up ? '+' : ''}
        {diff}
        {unit}
      </b>
      <span className="hidden sm:inline">{d.vsPrev}</span>
    </span>
  )
}

function WeekKpis({ metrics }: { metrics: readonly WeeklyMetric[] }) {
  return (
    <div className={`glass grid grid-cols-2 ${metrics.length === 5 ? 'sm:grid-cols-5' : 'sm:grid-cols-4'}`} style={{ borderRadius: 14, overflow: 'hidden' }}>
      {metrics.map((m, i) => (
        <Reveal key={m} delay={i * 0.06} style={{ padding: '11px 14px 10px', borderRight: `1px solid ${onDark.lineSoft}`, borderBottom: `1px solid ${onDark.lineSoft}` }}>
          <span style={small}>{d.metricLabels[m]}</span>
          <div style={{ ...strong, fontSize: 22, margin: '3px 0 4px' }}>
            <Count to={valueOf(now, m)} format={fmtFor(m)} delay={0.1 + i * 0.06} duration={0.9} />
          </div>
          <Change m={m} />
        </Reveal>
      ))}
    </div>
  )
}

export function EquipoSemanalScene({ guided = false, onInteract }: SceneProps) {
  const step = useGuide(STEPS, guided)
  const [free, setFree] = useState<View>(GUIDE[0])
  const view = guided ? GUIDE[step] : free
  const roleKey = view.role === 0 ? 'closers' : 'setters'
  const metrics = d.metrics[roleKey]
  const metric = metrics.includes(view.metric) ? view.metric : metrics[0]
  const act = (next: View) => {
    onInteract?.()
    setFree(next)
  }

  const newestFirst = [...weeks].reverse()
  const kpis = d.kpis[roleKey]

  const weekCell = (w: WeekRow, i: number) => (
    <span className="inline-flex items-center" style={{ gap: 7 }}>
      <b>{w.label}</b>
      {i === 0 && <span style={{ padding: '1px 7px', borderRadius: radius.pill, fontSize: 10, fontWeight: 400, color: onDark.secondary, backgroundColor: tok.tint2 }}>{d.currentBadge}</span>}
    </span>
  )

  return (
    <div className="flex flex-col h-full">
      <AppHeader
        title={d.title}
        sub={d.sub}
        right={<Segmented options={d.roles} active={d.roles[view.role]} onSelect={o => act({ role: d.roles.indexOf(o) as 0 | 1, metric: d.metrics[o === d.roles[0] ? 'closers' : 'setters'][0] })} />}
      />
      <UnderlineTabs tabs={d.tabs} active={d.activeTab} />
      <div key={view.role} className="flex-1 min-h-0 scene-scroll" style={{ overflowY: guided ? 'hidden' : 'auto', paddingBottom: 8 }}>
        <div className="flex items-baseline justify-between flex-wrap" style={{ gap: 6, marginBottom: 8 }}>
          <span style={{ ...strong, fontSize: 14 }}>{d.current} · {now.label}</span>
          <span style={{ ...small, fontSize: 11 }}>{d.period}</span>
        </div>
        <WeekKpis metrics={kpis} />

        <Reveal delay={0.15} className="glass" style={{ borderRadius: 14, padding: '12px 14px 6px', marginTop: 12 }}>
          <div className="flex flex-wrap items-start justify-between" style={{ gap: 10 }}>
            <div>
              <div style={small}>
                {d.chartLabel} · {d.metricLabels[metric]}
              </div>
              <div key={metric} style={{ ...strong, fontSize: 26, lineHeight: '30px', marginTop: 1 }}>
                <Count to={valueOf(total, metric)} format={fmtFor(metric)} delay={0.1} duration={1} />
              </div>
              <div style={{ ...small, fontSize: 10.5, marginTop: 1 }}>{d.metricNotes[metric]}</div>
            </div>
            <div className="max-w-full overflow-x-auto no-scrollbar">
              <Segmented options={metrics.map(m => d.chipLabels[m])} active={d.chipLabels[metric]} dark onSelect={o => act({ role: view.role, metric: metrics.find(m => d.chipLabels[m] === o) ?? metrics[0] })} />
            </div>
          </div>
          <div key={`g${metric}`} style={{ marginTop: 6 }}>
            <WeekChart metric={metric} stroke={metric === 'collected' ? tok.good : onDark.primary} />
          </div>
        </Reveal>

        <div style={{ height: 12 }} />
        <BlockTitle title={d.tableTitle} sub={d.tableSub} />
        {view.role === 0 ? (
          <DataTable
            cols={d.closerHeaders.map((label, i) => ({ label, left: i === 0, mobile: [0, 3, 5, 6].includes(i) }))}
            rows={newestFirst.map((w, i) => [
              weekCell(w, i),
              fmtInt(w.booked),
              fmtInt(w.attended),
              pctFmt(rate(w.attended, w.booked)),
              fmtInt(w.sales),
              <b>{pctFmt(rate(w.sales, w.attended))}</b>,
              fmtMoney(w.revenue),
              <span style={{ color: tok.good }}>{fmtMoney(w.collected)}</span>,
            ])}
            foot={[d.total, fmtInt(total.booked), fmtInt(total.attended), pctFmt(rate(total.attended, total.booked)), fmtInt(total.sales), pctFmt(rate(total.sales, total.attended)), fmtMoney(total.revenue), fmtMoney(total.collected)]}
          />
        ) : (
          <DataTable
            cols={d.setterHeaders.map((label, i) => ({ label, left: i === 0, mobile: [0, 1, 5, 7].includes(i) }))}
            rows={newestFirst.map((w, i) => [
              weekCell(w, i),
              <b>{fmtInt(w.booked)}</b>,
              <span style={{ color: onDark.secondary }}>{fmtInt(w.bySetter[0])}</span>,
              <span style={{ color: onDark.secondary }}>{fmtInt(w.bySetter[1])}</span>,
              fmtInt(w.attended),
              pctFmt(rate(w.attended, w.booked)),
              fmtInt(w.sales),
              <b>{pctFmt(rate(w.sales, w.booked))}</b>,
            ])}
            foot={[
              d.total,
              fmtInt(total.booked),
              fmtInt(weeks.reduce((t, w) => t + w.bySetter[0], 0)),
              fmtInt(weeks.reduce((t, w) => t + w.bySetter[1], 0)),
              fmtInt(total.attended),
              pctFmt(rate(total.attended, total.booked)),
              fmtInt(total.sales),
              pctFmt(rate(total.sales, total.booked)),
            ]}
          />
        )}
        <FootNote>{d.foot}</FootNote>
      </div>
    </div>
  )
}
