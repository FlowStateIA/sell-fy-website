import { useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { CalendarDays } from 'lucide-react'

import { adsScene } from '../../content/adsPanels'
import { cobrosScene } from '../../content/financePanels'
import { analiticaView } from '../../content/vsl/analitica'
import { color, motion as mo, onDark, radius, tok } from '../../lib/theme'
import { FORMATS, fmtInt, fmtMoney, fmtTimes, small, smoothPath, strong, useGuide, type SceneProps } from '../sceneBase'
import { AppHeader, BlockTitle, Count, DataTable, Delta, FootNote, KpiGrid, Meter, Reveal, Segmented, SelectFace, StepBars, UnderlineTabs } from '../SceneKit'

/**
 * Analítica · la vista del dueño (estudio del VSL). Cada pestaña responde una
 * pregunta del dueño: cuánto genera, de dónde viene, si crece, en qué canal
 * invertir y qué riesgos tiene. Datos de ejemplo: content/vsl/analitica.ts.
 */

const d = analiticaView
type Tone = 'good' | 'bad' | 'neutral' | 'muted'

const soft = (v: string, pct: number) => `color-mix(in srgb, ${v} ${pct}%, transparent)`
const scrollArea = (guided: boolean): CSSProperties => ({ overflowY: guided ? 'hidden' : 'auto', paddingBottom: 8 })
const dim = (v: ReactNode) => <span style={{ color: onDark.tertiary }}>{v}</span>

function Tag({ tone, children }: { tone: Tone; children: ReactNode }) {
  const look: Record<Tone, CSSProperties> = {
    good: { color: tok.good, backgroundColor: soft(tok.good, 12), border: `1px solid ${soft(tok.good, 32)}` },
    bad: { color: tok.bad, backgroundColor: soft(tok.bad, 8), border: `1px solid ${soft(tok.bad, 30)}` },
    neutral: { color: onDark.primary, backgroundColor: tok.tint2, border: `1px solid ${onDark.line}` },
    muted: { color: onDark.tertiary, border: `1px dashed ${onDark.line}` },
  }
  return <span style={{ display: 'inline-block', padding: '2px 9px', borderRadius: radius.pill, fontSize: 11, whiteSpace: 'nowrap', ...look[tone] }}>{children}</span>
}

/** La pregunta del dueño que responde la pestaña. */
function Question({ q, lead }: { q: string; lead: string }) {
  return (
    <Reveal style={{ marginBottom: 12 }}>
      <div style={{ ...small, fontSize: 10.5, letterSpacing: '0.08em', textTransform: 'uppercase' }}>{d.questionLabel}</div>
      <div style={{ ...strong, fontSize: 19, lineHeight: '24px', marginTop: 2 }}>{q}</div>
      <div style={{ ...small, fontSize: 12, marginTop: 1 }}>{lead}</div>
    </Reveal>
  )
}

/** Barra que crece de lado, con un tramo desplazado (para la cascada). */
function GrowBar({ from, to, bg, delay }: { from: number; to: number; bg: string; delay: number }) {
  const reduce = useReducedMotion()
  return (
    <div className="relative" style={{ height: 14, borderRadius: 4, backgroundColor: tok.tint1 }}>
      <motion.div
        className="absolute top-0 bottom-0"
        style={{ left: `${from}%`, borderRadius: 4, backgroundColor: bg }}
        initial={{ width: reduce ? `${to - from}%` : 0 }}
        animate={{ width: `${to - from}%` }}
        transition={{ duration: 0.8, delay, ease: mo.ease }}
      />
    </div>
  )
}

/** Barra apilada: cada tramo con su color, que crece en orden. */
function StackBar({ parts, height = 12 }: { parts: readonly { key: string; value: number; bg: string; faded?: boolean }[]; height?: number }) {
  const reduce = useReducedMotion()
  const total = parts.reduce((t, p) => t + p.value, 0)
  return (
    <div className="flex" style={{ height, borderRadius: radius.pill, overflow: 'hidden', backgroundColor: tok.tint2, gap: 2 }}>
      {parts.map((p, i) => (
        <motion.span
          key={p.key}
          style={{ height: '100%', backgroundColor: p.bg, opacity: p.faded ? 0.25 : 1, transition: 'opacity .25s' }}
          initial={{ width: reduce ? `${(p.value / total) * 100}%` : 0 }}
          animate={{ width: `${(p.value / total) * 100}%` }}
          transition={{ duration: 0.7, delay: 0.15 + i * 0.12, ease: mo.ease }}
        />
      ))}
    </div>
  )
}

const Dot = ({ bg }: { bg: string }) => <span style={{ width: 9, height: 9, borderRadius: 3, backgroundColor: bg, flexShrink: 0, display: 'inline-block' }} />

/* ─────────────────────────── Resumen ejecutivo ─────────────────────────── */

function Resumen() {
  const r = d.resumen
  const top = r.flow[0].value
  // La cascada: cada tramo de salida cuelga del nivel que dejó el anterior.
  const bars = r.flow.reduce<{ label: string; value: number; kind: string; from: number; to: number; level: number }[]>((acc, f) => {
    const level = acc.length ? acc[acc.length - 1].level : 0
    if (f.kind === 'out') return [...acc, { ...f, from: level + f.value, to: level, level: level + f.value }]
    return [...acc, { ...f, from: 0, to: f.value, level: f.value }]
  }, [])
  const barBg = (kind: string) => (kind === 'out' ? soft(tok.bad, 55) : kind === 'good' ? tok.good : onDark.primary)

  return (
    <>
      <Question q={r.question} lead={r.lead} />
      <KpiGrid cells={r.kpis.map(k => ({ ...k, fmt: k.fmt as keyof typeof FORMATS }))} cols="grid-cols-2 sm:grid-cols-3 lg:grid-cols-5" />
      <div className="grid grid-cols-1 lg:grid-cols-3" style={{ gap: 12, marginTop: 14 }}>
        <div className="lg:col-span-2">
          <BlockTitle title={r.flowTitle} sub={r.flowSub} />
          <div className="glass" style={{ borderRadius: 14, padding: '6px 14px' }}>
            {bars.map((b, i) => (
              <Reveal key={b.label} delay={0.2 + i * 0.08} className="grid items-center" style={{ gridTemplateColumns: 'minmax(96px, 150px) 1fr minmax(78px, auto)', gap: 12, padding: '6px 0' }}>
                <span style={{ fontSize: 12, color: b.kind === 'out' ? onDark.tertiary : onDark.primary, fontWeight: b.kind === 'out' ? 400 : 700 }}>{b.label}</span>
                <GrowBar from={(b.from / top) * 100} to={(b.to / top) * 100} bg={barBg(b.kind)} delay={0.3 + i * 0.12} />
                <span style={{ ...strong, fontSize: 13, textAlign: 'right', color: b.kind === 'out' ? onDark.tertiary : b.kind === 'good' ? tok.good : onDark.primary }}>
                  {b.value < 0 ? '−' : ''}
                  {fmtMoney(Math.abs(b.value))}
                </span>
              </Reveal>
            ))}
          </div>
        </div>
        <div>
          <BlockTitle title={r.deltaTitle} sub={r.deltaSub} />
          <div className="glass" style={{ borderRadius: 14, padding: '2px 14px' }}>
            {r.deltas.map((x, i) => (
              <Reveal key={x.label} delay={0.3 + i * 0.08} className="flex items-center justify-between" style={{ gap: 10, padding: '9px 0', borderBottom: i < r.deltas.length - 1 ? `1px solid ${onDark.lineSoft}` : undefined }}>
                <span className="min-w-0">
                  <span className="block" style={{ fontSize: 12.5, color: onDark.primary }}>{x.label}</span>
                  <span className="block" style={{ ...small, fontSize: 10.5 }}>
                    {x.money ? fmtMoney(x.from) : fmtInt(x.from)} → <b style={{ color: onDark.primary }}>{x.money ? fmtMoney(x.to) : fmtInt(x.to)}</b>
                  </span>
                </span>
                <Delta>+{Math.round((x.to / x.from - 1) * 100)} %</Delta>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}

/* ─────────────────────────── De dónde viene tu dinero ─────────────────────────── */

const ORIGIN_BG: Record<string, string> = { webinar: onDark.primary, vsl: tok.good, organico: color.sage, referidos: color.mist }

function Origen({ touch }: { touch: () => void }) {
  const o = d.origen
  const [focus, setFocus] = useState<string | null>(null)
  const pick = (id: string) => {
    touch()
    setFocus(f => (f === id ? null : id))
  }
  const methodTop = o.methods[0].value
  return (
    <>
      <Question q={o.question} lead={o.lead} />
      <Reveal className="glass" style={{ borderRadius: 14, padding: '12px 14px 14px', backgroundColor: tok.tint1 }}>
        <div className="flex flex-wrap items-end justify-between" style={{ gap: 10, marginBottom: 10 }}>
          <div>
            <div style={small}>{o.totalLabel} · {d.period}</div>
            <div style={{ ...strong, fontSize: 30, lineHeight: '34px', marginTop: 2 }}>
              <Count to={o.total} format={fmtMoney} delay={0.15} duration={1.1} />
            </div>
          </div>
          <div className="flex flex-wrap" style={{ gap: '6px 16px' }}>
            {o.origins.map(x => (
              <button
                key={x.id}
                type="button"
                onClick={() => pick(x.id)}
                aria-pressed={focus === x.id}
                className="inline-flex items-center cursor-pointer"
                style={{ gap: 7, fontSize: 12, color: focus && focus !== x.id ? onDark.faint : onDark.primary, background: 'none', border: 'none', padding: 0 }}
              >
                <Dot bg={ORIGIN_BG[x.id]} />
                {x.label}
                <b style={{ fontVariantNumeric: 'tabular-nums' }}>{Math.round((x.collected / o.total) * 100)} %</b>
              </button>
            ))}
          </div>
        </div>
        <StackBar parts={o.origins.map(x => ({ key: x.id, value: x.collected, bg: ORIGIN_BG[x.id], faded: Boolean(focus && focus !== x.id) }))} height={14} />
      </Reveal>

      <div className="grid grid-cols-1 lg:grid-cols-5" style={{ gap: 12, marginTop: 14 }}>
        <div className="lg:col-span-3 min-w-0">
          <BlockTitle title={o.byOriginTitle} sub={o.byOriginSub} />
          <DataTable
            cols={o.originHeaders.map((label, i) => ({ label, left: i === 0, mobile: i !== 2 }))}
            rows={o.origins.map(x => [
              <button
                type="button"
                onClick={() => pick(x.id)}
                className="flex items-center text-left cursor-pointer"
                style={{ gap: 9, background: 'none', border: 'none', padding: 0, opacity: focus && focus !== x.id ? 0.4 : 1, color: onDark.primary }}
              >
                <Dot bg={ORIGIN_BG[x.id]} />
                <span>
                  <b className="block" style={{ fontSize: 12.5 }}>{x.label}</b>
                  <span className="hidden sm:block" style={{ ...small, fontSize: 10.5 }}>{x.sub}</span>
                </span>
              </button>,
              fmtInt(x.sales),
              dim(fmtMoney(x.sold)),
              <b style={{ color: tok.good }}>{fmtMoney(x.collected)}</b>,
              <span className="inline-flex items-center justify-end" style={{ gap: 8 }}>
                <span className="hidden sm:block" style={{ width: 56 }}>
                  <Meter pct={(x.collected / x.sold) * 100} tone="good" height={5} />
                </span>
                {Math.round((x.collected / x.sold) * 100)} %
              </span>,
            ])}
            foot={['Total', fmtInt(o.origins.reduce((t, x) => t + x.sales, 0)), fmtMoney(o.origins.reduce((t, x) => t + x.sold, 0)), fmtMoney(o.total), `${Math.round((o.total / o.origins.reduce((t, x) => t + x.sold, 0)) * 100)} %`]}
          />
        </div>
        <div className="lg:col-span-2 min-w-0">
          <BlockTitle title={o.byMethodTitle} sub={o.byMethodSub} />
          <div className="glass" style={{ borderRadius: 14, padding: '4px 14px' }}>
            {o.methods.map((m, i) => (
              <Reveal key={m.label} delay={0.06 * i} style={{ padding: '9px 0', borderBottom: i < o.methods.length - 1 ? `1px solid ${onDark.lineSoft}` : undefined }}>
                <div className="flex items-baseline justify-between" style={{ gap: 10, marginBottom: 6 }}>
                  <span style={{ fontSize: 12.5, color: onDark.primary }}>
                    {m.label} <span style={{ ...small, fontSize: 10.5 }}>{m.sub}</span>
                  </span>
                  <span style={{ ...strong, fontSize: 13.5 }}>
                    {fmtMoney(m.value)}
                    <span style={{ ...small, fontWeight: 400, marginLeft: 7 }}>{Math.round((m.value / o.total) * 100)} %</span>
                  </span>
                </div>
                <Meter pct={(m.value / methodTop) * 100} delay={0.1 + 0.06 * i} height={5} />
              </Reveal>
            ))}
          </div>
        </div>
      </div>
      <FootNote>{o.foot}</FootNote>
    </>
  )
}

/* ─────────────────────────── Tendencias ─────────────────────────── */

const kTick = (n: number) => (n === 0 ? '$0' : `$${n / 1000}K`)

/** Dos curvas sobre la misma escala: vendido (línea) y cobrado (área). */
function TrendChart({ width = 1480, height = 210 }: { width?: number; height?: number }) {
  const t = d.tendencias
  const reduce = useReducedMotion()
  const L = 44
  const R = 96
  const T = 14
  const B = 24
  const yMax = 100000
  const ticks = [0, 25000, 50000, 75000, 100000]
  const iw = width - L - R
  const ih = height - T - B
  const x = (i: number) => L + (i / (t.months.length - 1)) * iw
  const y = (v: number) => T + ih - (v / yMax) * ih
  const ptsOf = (vals: readonly number[]) => vals.map((v, i) => [x(i), y(v)] as const)
  const sold = ptsOf(t.sold)
  const coll = ptsOf(t.collected)
  const area = `${smoothPath(coll)} L${x(t.months.length - 1).toFixed(1)} ${T + ih} L${L} ${T + ih} Z`
  const last = t.months.length - 1
  const ends = [
    { pts: sold, v: t.sold[last], stroke: onDark.primary },
    { pts: coll, v: t.collected[last], stroke: tok.good },
  ]
  return (
    <svg viewBox={`0 0 ${width} ${height}`} width="100%" role="img" aria-label="Vendido contra cobrado, últimos 6 meses" style={{ display: 'block' }}>
      <defs>
        <linearGradient id="vsl-trend" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={tok.good} stopOpacity="0.22" />
          <stop offset="1" stopColor={tok.good} stopOpacity="0" />
        </linearGradient>
      </defs>
      {ticks.map(v => (
        <g key={v}>
          <line x1={L} x2={width - R} y1={y(v)} y2={y(v)} stroke={tok.tint3} strokeDasharray="3 4" strokeWidth={1} />
          <text x={L - 8} y={y(v) + 4} textAnchor="end" fontSize={11} fill={onDark.faint} className="hidden sm:inline">
            {kTick(v)}
          </text>
        </g>
      ))}
      {t.months.map((m, i) => (
        <text key={m} x={x(i)} y={height - 5} textAnchor="middle" fontSize={11} fill={onDark.faint} className="hidden sm:inline">
          {m}
        </text>
      ))}
      <motion.path d={area} fill="url(#vsl-trend)" initial={{ opacity: reduce ? 1 : 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.7, delay: 1 }} />
      {ends.map((e, k) => (
        <motion.path
          key={k}
          d={smoothPath(e.pts)}
          fill="none"
          stroke={e.stroke}
          strokeWidth={2.2}
          strokeLinecap="round"
          initial={{ pathLength: reduce ? 1 : 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.3, delay: 0.25 + k * 0.2, ease: mo.ease }}
        />
      ))}
      {ends.map((e, k) => (
        <motion.g key={`e${k}`} initial={{ opacity: reduce ? 1 : 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4, delay: 1.5 + k * 0.1 }}>
          <circle cx={e.pts[last][0]} cy={e.pts[last][1]} r={4.5} fill={tok.surface} stroke={e.stroke} strokeWidth={2} />
          <text x={e.pts[last][0] + 10} y={e.pts[last][1] + 4.5} fontSize={13} fontWeight={700} fill={e.stroke} className="hidden sm:inline">
            {fmtMoney(e.v)}
          </text>
        </motion.g>
      ))}
    </svg>
  )
}

/** Cobrado e inversión por mes, en barras lado a lado, con cuánto entra por dólar. */
function SpendBars() {
  const t = d.tendencias
  const reduce = useReducedMotion()
  const max = Math.max(...t.collected)
  const H = 150
  const bar = (v: number, bg: string, delay: number) => (
    <motion.span
      style={{ width: '42%', maxWidth: 30, backgroundColor: bg, borderRadius: '4px 4px 0 0', display: 'block' }}
      initial={{ height: reduce ? (v / max) * H : 0 }}
      animate={{ height: (v / max) * H }}
      transition={{ duration: 0.7, delay, ease: mo.ease }}
    />
  )
  return (
    <div className="glass" style={{ borderRadius: 14, padding: '12px 14px 10px' }}>
      <div className="flex flex-wrap" style={{ gap: '4px 14px', ...small, fontSize: 11, marginBottom: 8 }}>
        <span className="inline-flex items-center" style={{ gap: 6 }}>
          <Dot bg={tok.good} /> {t.collectedLabel}
        </span>
        <span className="inline-flex items-center" style={{ gap: 6 }}>
          <Dot bg={onDark.primary} /> {t.spendLabel}
        </span>
      </div>
      <div className="grid" style={{ gridTemplateColumns: `repeat(${t.months.length}, 1fr)`, gap: 8 }}>
        {t.months.map((m, i) => (
          <div key={m} className="flex flex-col items-center" style={{ gap: 5 }}>
            <Reveal delay={0.5 + i * 0.07} style={{ fontSize: 11.5, fontWeight: 700, color: onDark.primary, fontVariantNumeric: 'tabular-nums' }}>
              ${(t.collected[i] / t.spend[i]).toFixed(1)}
            </Reveal>
            <div className="flex items-end justify-center w-full" style={{ height: H, gap: 3, borderBottom: `1px solid ${onDark.line}` }}>
              {bar(t.collected[i], tok.good, 0.15 + i * 0.07)}
              {bar(t.spend[i], onDark.primary, 0.25 + i * 0.07)}
            </div>
            <span style={{ ...small, fontSize: 10.5 }}>{m}</span>
          </div>
        ))}
      </div>
      <div style={{ ...small, fontSize: 10.5, marginTop: 6 }}>Arriba de cada mes: cobrado {t.perDollar} invertido.</div>
    </div>
  )
}

function Tendencias() {
  const t = d.tendencias
  const growth = (a: readonly number[]) => Math.round((a[a.length - 1] / a[0] - 1) * 100)
  return (
    <>
      <Question q={t.question} lead={t.lead} />
      <Reveal className="glass" style={{ borderRadius: 14, padding: '12px 14px 6px', backgroundColor: tok.tint1 }}>
        <div className="flex flex-wrap items-start justify-between" style={{ gap: 10, marginBottom: 4 }}>
          <div>
            <div style={{ ...strong, fontSize: 14 }}>{t.chartTitle}</div>
            <div style={{ ...small, fontSize: 11 }}>{t.chartSub}</div>
          </div>
          <div className="flex flex-wrap" style={{ gap: '6px 18px' }}>
            {[
              { label: t.soldLabel, bg: onDark.primary, g: growth(t.sold) },
              { label: t.collectedLabel, bg: tok.good, g: growth(t.collected) },
            ].map(s => (
              <span key={s.label} className="inline-flex items-center" style={{ gap: 8, fontSize: 12, color: onDark.primary }}>
                <span style={{ width: 16, height: 3, borderRadius: 2, backgroundColor: s.bg }} />
                {s.label}
                <Delta>+{s.g} %</Delta>
              </span>
            ))}
          </div>
        </div>
        <TrendChart />
      </Reveal>
      <div className="grid grid-cols-1 lg:grid-cols-3" style={{ gap: 12, marginTop: 14 }}>
        <div className="lg:col-span-2 min-w-0">
          <BlockTitle title={t.spendTitle} sub={t.spendSub} />
          <SpendBars />
        </div>
        <div className="min-w-0">
          <BlockTitle title={t.verdictTitle} sub={d.period} />
          <div className="flex flex-col" style={{ gap: 8 }}>
            {t.verdict.map((v, i) => (
              <Reveal
                key={v.title}
                delay={0.6 + i * 0.12}
                className="glass relative"
                style={{ borderRadius: 12, padding: '9px 12px 10px 16px', overflow: 'hidden' }}
              >
                <span className="absolute left-0 top-2 bottom-2" style={{ width: 3, borderRadius: 3, backgroundColor: v.tone === 'good' ? tok.good : v.tone === 'bad' ? tok.bad : onDark.faint }} />
                <div style={{ fontSize: 12.5, fontWeight: 700, color: onDark.primary }}>{v.title}</div>
                <div style={{ ...small, fontSize: 11.5, lineHeight: '16px', marginTop: 2 }}>{v.text}</div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}

/* ─────────────────────────── Canales ─────────────────────────── */

function Canales() {
  const c = d.canales
  const ch = c.channels
  const sum = (k: 'spend' | 'sales' | 'sold' | 'collected') => ch.reduce((t, x) => t + x[k], 0)
  const callBg: Record<string, string> = { good: tok.good, bad: tok.bad, neutral: onDark.primary }
  return (
    <>
      <Question q={c.question} lead={c.lead} />
      <div className="grid grid-cols-1 sm:grid-cols-3" style={{ gap: 10, marginBottom: 14 }}>
        {c.calls.map((x, i) => (
          <Reveal key={x.label} delay={0.1 + i * 0.1} className="glass" style={{ borderRadius: 12, padding: '10px 13px 11px', borderTop: `3px solid ${callBg[x.tone]}` }}>
            <div style={{ ...small, fontSize: 10.5, letterSpacing: '0.08em', textTransform: 'uppercase', color: x.tone === 'neutral' ? onDark.tertiary : callBg[x.tone] }}>{x.label}</div>
            <div style={{ fontSize: 13.5, fontWeight: 700, color: onDark.primary, marginTop: 2 }}>{x.title}</div>
            <div style={{ ...small, fontSize: 11.5, marginTop: 1 }}>{x.text}</div>
          </Reveal>
        ))}
      </div>
      <DataTable
        cols={c.headers.map((label, i) => ({ label, left: i === 0, mobile: [0, 1, 5, 7].includes(i) }))}
        rows={ch.map(x => [
          <span className="block text-left">
            <b className="block" style={{ fontSize: 12.5 }}>{x.label}</b>
            <span className="block" style={{ ...small, fontSize: 10.5 }}>{x.sub}</span>
          </span>,
          x.spend ? fmtMoney(x.spend) : dim('$0'),
          fmtInt(x.sales),
          fmtMoney(x.sold),
          <span style={{ color: tok.good }}>{fmtMoney(x.collected)}</span>,
          x.spend ? <b>{fmtTimes(x.sold / x.spend)}</b> : dim('—'),
          x.spend ? fmtMoney(x.spend / x.sales) : dim('$0'),
          <Tag tone={x.tone}>{x.action}</Tag>,
        ])}
        foot={[c.total, fmtMoney(sum('spend')), fmtInt(sum('sales')), fmtMoney(sum('sold')), fmtMoney(sum('collected')), '', fmtMoney(sum('spend') / sum('sales')), '']}
      />
      <div style={{ height: 14 }} />
      <BlockTitle title={c.adsTitle} sub={c.adsSub} />
      <DataTable
        cols={c.adHeaders.map((label, i) => ({ label, left: i === 0, mobile: [0, 5, 6].includes(i) }))}
        rows={adsScene.ads.map(ad => {
          const act = c.adActions[ad.id]
          return [
            <span className="block text-left truncate max-w-[104px] sm:max-w-none" style={{ fontSize: 12.5 }}>{ad.name}</span>,
            fmtMoney(ad.spend),
            fmtInt(ad.sales),
            ad.sales ? fmtMoney(ad.sold) : dim('$0'),
            ad.sales ? <span style={{ color: tok.good }}>{fmtMoney(ad.collected)}</span> : dim('$0'),
            <b style={{ color: act.tone === 'bad' ? tok.bad : act.tone === 'good' ? tok.good : onDark.primary }}>{fmtTimes(ad.sold / ad.spend)}</b>,
            <Tag tone={act.tone}>{act.action}</Tag>,
          ]
        })}
      />
      <FootNote>{c.foot}</FootNote>
    </>
  )
}

/* ─────────────────────────── Salud del negocio ─────────────────────────── */

const toneBg = (tone: string) => (tone === 'good' ? tok.good : tone === 'bad' ? tok.bad : tone === 'muted' ? tok.tint3 : tok.bar)

function SaludCartera() {
  const c = d.salud.cartera
  const late = cobrosScene.debts.filter(x => x.late > 0)
  const total = c.aging.reduce((t, a) => t + a.value, 0)
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2" style={{ gap: 12 }}>
      <div className="min-w-0">
        <BlockTitle title={c.agingTitle} sub={c.agingSub} />
        <div className="glass" style={{ borderRadius: 14, padding: '12px 14px 6px' }}>
          <StackBar parts={c.aging.map(a => ({ key: a.label, value: a.value, bg: toneBg(a.tone) }))} />
          <div style={{ marginTop: 6 }}>
            {c.aging.map((a, i) => (
              <Reveal key={a.label} delay={0.15 + i * 0.06} className="flex items-center justify-between" style={{ gap: 10, padding: '8px 0', borderBottom: i < c.aging.length - 1 ? `1px solid ${onDark.lineSoft}` : undefined }}>
                <span className="inline-flex items-center" style={{ gap: 8, fontSize: 12.5, color: onDark.primary }}>
                  <Dot bg={toneBg(a.tone)} /> {a.label}
                </span>
                <span style={{ ...strong, fontSize: 13.5, color: a.tone === 'bad' ? tok.bad : onDark.primary }}>
                  {fmtMoney(a.value)}
                  <span style={{ ...small, fontWeight: 400, marginLeft: 7 }}>{Math.round((a.value / total) * 100)} %</span>
                </span>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
      <div className="min-w-0">
        <BlockTitle title={c.lateTitle} sub={c.lateSub} />
        <DataTable
          cols={c.lateHeaders.map((label, i) => ({ label, left: i === 0, mobile: i !== 1 }))}
          rows={late.map(x => [
            <span className="block text-left">
              <b className="block" style={{ fontSize: 12.5 }}>{x.client}</b>
              <span className="hidden sm:block" style={{ ...small, fontSize: 10.5 }}>
                cuota {x.paid + 1} de {x.installments} · vencía el {x.due}
              </span>
            </span>,
            dim(x.closer),
            <b>{fmtMoney(x.next)}</b>,
            <b style={{ color: tok.bad }}>{x.late}</b>,
            <Tag tone="bad">{x.late >= cobrosScene.criticalDays ? c.critical : c.late}</Tag>,
          ])}
          foot={['Total', '', fmtMoney(late.reduce((t, x) => t + x.next, 0)), '', '']}
        />
      </div>
    </div>
  )
}

function SaludPerdidas() {
  const p = d.salud.perdidas
  const top = p.reasons[0].value
  const total = p.reasons.reduce((t, r) => t + r.value, 0)
  return (
    <>
      <KpiGrid cells={p.kpis.map(k => ({ ...k, fmt: k.fmt as keyof typeof FORMATS }))} cols="grid-cols-2 sm:grid-cols-4" />
      <div className="grid grid-cols-1 lg:grid-cols-2" style={{ gap: 12, marginTop: 12 }}>
        <div className="min-w-0">
          <BlockTitle title={p.funnelTitle} sub={d.period} />
          <StepBars steps={p.funnel} />
        </div>
        <div className="min-w-0">
          <BlockTitle title={p.reasonsTitle} sub={p.reasonsSub} />
          <div className="glass" style={{ borderRadius: 14, padding: '4px 14px' }}>
            {p.reasons.map((r, i) => (
              <Reveal key={r.label} delay={0.07 * i} style={{ padding: '10px 0', borderBottom: i < p.reasons.length - 1 ? `1px solid ${onDark.lineSoft}` : undefined }}>
                <div className="flex items-baseline justify-between" style={{ gap: 10, marginBottom: 6 }}>
                  <span style={{ fontSize: 12.5, color: onDark.primary }}>{r.label}</span>
                  <span style={{ ...strong, fontSize: 14 }}>
                    {r.value}
                    <span style={{ ...small, fontWeight: 400, marginLeft: 7 }}>{Math.round((r.value / total) * 100)} %</span>
                  </span>
                </div>
                <Meter pct={(r.value / top) * 100} delay={0.12 + 0.07 * i} tone={i === 0 ? 'red' : 'neutral'} />
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}

function SaludCloser() {
  const c = d.salud.closers
  const sum = (k: 'sold' | 'collected' | 'late' | 'sales') => c.rows.reduce((t, r) => t + r[k], 0)
  return (
    <>
      <DataTable
        cols={c.headers.map((label, i) => ({ label, left: i === 0, mobile: [0, 2, 3, 5].includes(i) }))}
        rows={c.rows.map(r => {
          const pct = (r.collected / r.sold) * 100
          return [
            <span className="block text-left">
              <b className="block" style={{ fontSize: 12.5 }}>{r.name}</b>
              <span className="block" style={{ ...small, fontSize: 10.5 }}>{r.sales} ventas</span>
            </span>,
            fmtMoney(r.sold),
            <span style={{ color: tok.good }}>{fmtMoney(r.collected)}</span>,
            <span className="inline-flex items-center justify-end" style={{ gap: 8 }}>
              <span className="hidden sm:block" style={{ width: 90 }}>
                <Meter pct={pct} tone="good" height={5} />
              </span>
              <b>{Math.round(pct)} %</b>
            </span>,
            <b>{fmtMoney(r.sold - r.collected)}</b>,
            <b style={{ color: tok.bad }}>{fmtMoney(r.late)}</b>,
          ]
        })}
        foot={[c.total, fmtMoney(sum('sold')), fmtMoney(sum('collected')), `${Math.round((sum('collected') / sum('sold')) * 100)} %`, fmtMoney(sum('sold') - sum('collected')), fmtMoney(sum('late'))]}
      />
      <FootNote>{c.foot}</FootNote>
    </>
  )
}

function Salud({ sub, onSub }: { sub: string; onSub: (s: string) => void }) {
  const s = d.salud
  return (
    <>
      <Question q={s.question} lead={s.lead} />
      <BlockTitle title={s.quotaTitle} sub={d.period} />
      <KpiGrid cells={s.quotas.map(k => ({ ...k, fmt: k.fmt as keyof typeof FORMATS }))} cols="grid-cols-2 sm:grid-cols-4" />
      <Reveal delay={0.2} className="flex items-center" style={{ gap: 12, marginTop: 8 }}>
        <div className="flex-1">
          <StackBar parts={s.quotaBar.map(q => ({ key: q.label, value: q.value, bg: toneBg(q.tone) }))} height={8} />
        </div>
        <div className="hidden sm:flex" style={{ gap: 12, ...small, fontSize: 11 }}>
          {s.quotaBar.map(q => (
            <span key={q.label} className="inline-flex items-center" style={{ gap: 6 }}>
              <Dot bg={toneBg(q.tone)} /> {q.label} {q.value}
            </span>
          ))}
        </div>
      </Reveal>
      <div className="max-w-full overflow-x-auto no-scrollbar" style={{ margin: '16px 0 12px' }}>
        <Segmented options={s.tabs} active={sub} onSelect={onSub} />
      </div>
      <div key={sub}>{sub === s.tabs[1] ? <SaludPerdidas /> : sub === s.tabs[2] ? <SaludCloser /> : <SaludCartera />}</div>
    </>
  )
}

/* ─────────────────────────── La escena ─────────────────────────── */

type View = { tab: string; sub: string }

const STEPS = [4200, 3800, 3800, 4000, 3200, 3200, 3200] as const
const GUIDE: readonly View[] = [
  { tab: d.tabs[0], sub: d.salud.tabs[0] },
  { tab: d.tabs[1], sub: d.salud.tabs[0] },
  { tab: d.tabs[2], sub: d.salud.tabs[0] },
  { tab: d.tabs[3], sub: d.salud.tabs[0] },
  { tab: d.tabs[4], sub: d.salud.tabs[0] },
  { tab: d.tabs[4], sub: d.salud.tabs[1] },
  { tab: d.tabs[4], sub: d.salud.tabs[2] },
]

export function AnaliticaScene({ guided = false, onInteract }: SceneProps) {
  const step = useGuide(STEPS, guided)
  const [free, setFree] = useState<View>(GUIDE[0])
  const view = guided ? GUIDE[step] : free
  const go = (next: Partial<View>) => {
    onInteract?.()
    setFree({ ...view, ...next })
  }

  return (
    <div className="flex flex-col h-full">
      <AppHeader
        title={d.title}
        sub={<span className="hidden sm:inline">{d.sub}</span>}
        right={
          <span className="flex items-center" style={{ gap: 10 }}>
            <span className="hidden md:inline" style={{ ...small }}>{d.compare}</span>
            <SelectFace icon={CalendarDays}>{d.period}</SelectFace>
          </span>
        }
      />
      <UnderlineTabs tabs={d.tabs} active={view.tab} onSelect={tab => go({ tab })} />
      <div key={view.tab} className="flex-1 min-h-0 scene-scroll" style={scrollArea(guided)}>
        {view.tab === d.tabs[1] ? (
          <Origen touch={() => go({})} />
        ) : view.tab === d.tabs[2] ? (
          <Tendencias />
        ) : view.tab === d.tabs[3] ? (
          <Canales />
        ) : view.tab === d.tabs[4] ? (
          <Salud sub={view.sub} onSub={sub => go({ sub })} />
        ) : (
          <Resumen />
        )}
      </div>
    </div>
  )
}
