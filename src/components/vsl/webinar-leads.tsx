import { useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { CalendarDays } from 'lucide-react'

import { leadsView, type LeadLevel, type RescueLead, type RescueStatus } from '../../content/vsl/webinar-leads'
import { onDark, radius, tok } from '../../lib/theme'
import { fmtMoney, small, strong, useGuide, type SceneProps } from '../sceneBase'
import { AppHeader, BlockTitle, DataTable, FootNote, KpiGrid, Meter, Reveal, Segmented, UnderlineTabs } from '../SceneKit'

/**
 * Webinars → Leads (estudio del VSL): todos los leads del lanzamiento con su
 * calificación, las clases que vieron en vivo, si agendaron y de qué anuncio
 * vinieron; y «Rescate»: los que asistieron y no compraron, por prioridad,
 * repartidos entre los setters y con su estado. Tocar el estado lo avanza y las
 * cifras de arriba se mueven con él. En el recorrido guiado, un lead pasa de
 * «Por contactar» a «Agendó». Datos: content/vsl/webinar-leads.ts.
 */

const d = leadsView
const r = d.rescue

const goodSoft = `color-mix(in srgb, ${tok.good} 12%, transparent)`
const goodLine = `color-mix(in srgb, ${tok.good} 32%, transparent)`

type Tone = 'good' | 'neutral' | 'ink' | 'faint'
const PILL: Record<Tone, CSSProperties> = {
  good: { color: tok.good, backgroundColor: goodSoft, border: `1px solid ${goodLine}` },
  neutral: { color: onDark.secondary, backgroundColor: tok.tint2, border: '1px solid transparent' },
  ink: { color: tok.page, backgroundColor: onDark.primary, border: '1px solid transparent' },
  faint: { color: onDark.tertiary, backgroundColor: 'transparent', border: `1px dashed ${onDark.line}` },
}

function Pill({ children, tone }: { children: ReactNode; tone: Tone }) {
  return <span style={{ display: 'inline-block', padding: '1px 8px', borderRadius: radius.pill, fontSize: 11, whiteSpace: 'nowrap', ...PILL[tone] }}>{children}</span>
}

const LEVEL_TONE: Record<LeadLevel, Tone> = { Calificado: 'good', 'Por madurar': 'neutral', Descartado: 'faint' }
const STATUS_TONE: Record<RescueStatus, Tone> = { 'Por contactar': 'faint', Contactado: 'neutral', 'Agendó': 'ink', 'Compró': 'good' }

/** Las cuatro clases: llena la que vio en vivo. */
function ClassDots({ seen }: { seen: readonly number[] }) {
  return (
    <span className="inline-flex items-center" style={{ gap: 3 }} aria-label={`Vio ${seen.length} de 4 clases en vivo`}>
      {[1, 2, 3, 4].map(n => {
        const on = seen.includes(n)
        return (
          <span
            key={n}
            className="inline-flex items-center justify-center"
            style={{ width: 16, height: 16, borderRadius: 4, fontSize: 9, fontWeight: 700, color: on ? tok.page : onDark.faint, backgroundColor: on ? onDark.primary : 'transparent', border: `1px solid ${on ? 'transparent' : onDark.line}` }}
          >
            {n}
          </span>
        )
      })}
    </span>
  )
}

const tally = (rows: readonly { status: RescueStatus }[]) =>
  rows.reduce<Record<RescueStatus, number>>((t, x) => ({ ...t, [x.status]: t[x.status] + 1 }), { 'Por contactar': 0, Contactado: 0, 'Agendó': 0, 'Compró': 0 })
const INITIAL = tally(r.rows)

/* ─────────────────────────── Leads ─────────────────────────── */

function LeadsTab({ filter, onFilter }: { filter: string; onFilter: (f: string) => void }) {
  const l = d.list
  const level: LeadLevel | null = filter === l.filters[1] ? 'Calificado' : filter === l.filters[2] ? 'Por madurar' : filter === l.filters[3] ? 'Descartado' : null
  const rows = level ? l.rows.filter(x => x.level === level) : l.rows
  const counts = [d.totals.leads, d.totals.qualified, d.totals.maturing, d.totals.discarded]
  return (
    <>
      <div className="flex flex-wrap items-end justify-between" style={{ gap: 10, marginBottom: 8 }}>
        <BlockTitle title={l.title} sub={l.sub} />
        <div className="overflow-x-auto no-scrollbar max-w-full" style={{ marginBottom: 8 }}>
          <Segmented options={l.filters.map((f, i) => `${f} · ${counts[i].toLocaleString('en-US')}`)} active={`${filter} · ${counts[l.filters.indexOf(filter)].toLocaleString('en-US')}`} onSelect={o => onFilter(o.split(' · ')[0])} />
        </div>
      </div>
      <DataTable
        key={filter}
        cols={[
          { label: l.headers[0], left: true },
          { label: l.headers[1] },
          { label: l.headers[2], mobile: false },
          { label: l.headers[3], mobile: false },
          { label: l.headers[4], mobile: false },
          { label: l.headers[5] },
        ]}
        rows={rows.map(x => [
          <span className="block" style={{ whiteSpace: 'normal' }}>
            <span style={{ fontSize: 12.5, color: onDark.primary }}>{x.name}</span>
            <span className="block" style={{ ...small, fontSize: 10.5 }}>{x.when}</span>
          </span>,
          <span className="inline-flex items-center justify-end" style={{ gap: 7 }}>
            <Pill tone={LEVEL_TONE[x.level]}>{x.level}</Pill>
            <b style={{ minWidth: 18 }}>{x.score}</b>
          </span>,
          x.classes.length ? <ClassDots seen={x.classes} /> : <span style={{ color: onDark.tertiary }}>Ninguna</span>,
          x.booked ? <b>{l.yes}</b> : <span style={{ color: onDark.tertiary }}>{l.no}</span>,
          <span style={{ color: x.ad.startsWith('Sin') ? onDark.tertiary : onDark.secondary }}>{x.ad}</span>,
          x.state === null ? <span style={{ color: onDark.tertiary }}>—</span> : <Pill tone={x.state === 'Compró' ? 'good' : 'neutral'}>{x.state}</Pill>,
        ])}
      />
      <FootNote>{l.foot}</FootNote>
    </>
  )
}

/* ─────────────────────────── Rescate ─────────────────────────── */

function RescueTab({ rows, counts, onAdvance, setter, onSetter }: { rows: readonly RescueLead[]; counts: Record<RescueStatus, number>; onAdvance: (id: string) => void; setter: string; onSetter: (s: string) => void }) {
  const total = r.stages.reduce((t, s) => t + counts[s], 0)
  const shown = setter === r.setters[0] ? rows : rows.filter(x => x.setter === setter)
  return (
    <>
      {/* Dónde está cada uno de los que están en rescate */}
      <div className="glass grid grid-cols-2 sm:grid-cols-4" style={{ borderRadius: 14, overflow: 'hidden', marginBottom: 12 }}>
        {r.stages.map((s, i) => (
          <Reveal key={s} delay={0.05 + i * 0.06} style={{ padding: '10px 14px 12px', borderRight: `1px solid ${onDark.lineSoft}`, borderBottom: `1px solid ${onDark.lineSoft}` }}>
            <div className="flex items-center justify-between" style={{ gap: 8 }}>
              <Pill tone={STATUS_TONE[s]}>{s}</Pill>
              <span style={{ ...small, fontSize: 10.5 }}>{Math.round((counts[s] / total) * 100)} %</span>
            </div>
            <div style={{ ...strong, fontSize: 20, margin: '5px 0 6px', color: s === 'Compró' ? tok.good : onDark.primary }}>{counts[s]}</div>
            <Meter pct={(counts[s] / total) * 100} delay={0.1 + i * 0.06} height={5} tone={s === 'Compró' ? 'good' : 'neutral'} />
          </Reveal>
        ))}
      </div>

      <div className="flex flex-wrap items-end justify-between" style={{ gap: 10, marginBottom: 8 }}>
        <BlockTitle title={`${total} en rescate`} sub={r.sub} />
        <span className="flex items-center" style={{ gap: 8, ...small, marginBottom: 8 }}>
          {r.setterLabel} <Segmented options={r.setters} active={setter} onSelect={onSetter} />
        </span>
      </div>
      <DataTable
        key={setter}
        cols={[
          { label: r.headers[0], left: true },
          { label: r.headers[1], mobile: false },
          { label: r.headers[2], mobile: false },
          { label: r.headers[3], mobile: false },
          { label: r.headers[4], mobile: false },
          { label: r.headers[5] },
        ]}
        rows={shown.map(x => [
          <span className="flex items-start" style={{ gap: 10, whiteSpace: 'normal' }}>
            <span style={{ ...small, fontSize: 11, width: 14, paddingTop: 1, fontVariantNumeric: 'tabular-nums' }}>{r.rows.findIndex(y => y.id === x.id) + 1}</span>
            <span className="block">
              <span style={{ fontSize: 12.5, color: onDark.primary }}>{x.name}</span>
              <span className="block" style={{ ...small, fontSize: 10.5 }}>
                {x.score} puntos · {x.ad}
              </span>
            </span>
          </span>,
          <ClassDots seen={x.classes} />,
          <span style={{ color: onDark.secondary }}>{x.reason}</span>,
          x.setter,
          <span style={{ color: x.last === '—' ? onDark.tertiary : onDark.secondary }}>{x.last}</span>,
          <button
            type="button"
            onClick={() => onAdvance(x.id)}
            className="cursor-pointer"
            title={r.advance}
            style={{ background: 'none', border: 'none', padding: 0 }}
          >
            <Reveal key={x.status} style={{ display: 'inline-block' }}>
              <Pill tone={STATUS_TONE[x.status]}>{x.status}</Pill>
            </Reveal>
          </button>,
        ])}
      />
      <FootNote>
        {r.banner} {r.advance}
      </FootNote>
    </>
  )
}

/* ─────────────────────────── La escena ─────────────────────────── */

type LeadsStep = { tab: string; filter: string; moves: number }
const GUIDE_MS = [3200, 2800, 2800, 2200, 3400] as const
const GUIDE: readonly LeadsStep[] = [
  { tab: 'Leads', filter: 'Todos', moves: 0 },
  { tab: 'Leads', filter: 'Calificados', moves: 0 },
  { tab: 'Rescate', filter: 'Todos', moves: 0 },
  { tab: 'Rescate', filter: 'Todos', moves: 1 },
  { tab: 'Rescate', filter: 'Todos', moves: 2 },
]

const next = (s: RescueStatus): RescueStatus => r.stages[Math.min(r.stages.length - 1, r.stages.indexOf(s) + 1)]

/** Las filas con el lead del recorrido guiado avanzado `moves` estados. */
const guidedRows = (moves: number): RescueLead[] =>
  r.rows.map(x => (x.id === r.guideRow && moves > 0 ? { ...x, last: r.guideLast, status: r.stages[Math.min(r.stages.length - 1, r.stages.indexOf(x.status) + moves)] } : x))

export function WebinarLeadsScene({ guided = false, onInteract }: SceneProps) {
  const step = useGuide(GUIDE_MS, guided)
  const [tab, setTab] = useState(d.tabs[0])
  const [filter, setFilter] = useState(d.list.filters[0])
  const [setter, setSetter] = useState(r.setters[0])
  const [rows, setRows] = useState<RescueLead[]>(r.rows)

  const view = guided ? GUIDE[step] : { tab, filter, moves: 0 }
  const current = guided ? guidedRows(view.moves) : rows
  const now = tally(current)
  const counts = r.stages.reduce<Record<RescueStatus, number>>((t, s) => ({ ...t, [s]: r.base[s] + now[s] - INITIAL[s] }), { ...r.base })
  const inRescue = r.stages.reduce((t, s) => t + counts[s], 0)
  const rescued = counts['Agendó'] + counts['Compró']
  const rescueSales = counts['Compró']

  return (
    <div className="flex flex-col h-full">
      <AppHeader
        title={d.title}
        badge={<span style={{ fontSize: 11, padding: '2px 9px', borderRadius: 6, whiteSpace: 'nowrap', flexShrink: 0, color: tok.good, backgroundColor: goodSoft, border: `1px solid ${goodLine}` }}>{d.status}</span>}
        sub={
          <span className="inline-flex items-center" style={{ gap: 6 }}>
            <CalendarDays size={12} strokeWidth={1.8} /> {d.date}
          </span>
        }
        right={
          <span className="hidden md:block text-right" style={{ maxWidth: 360 }}>
            <span className="block" style={{ ...strong, fontSize: 12.5 }}>{d.intro}</span>
            <span className="block" style={{ ...small, fontSize: 11 }}>{d.introNote}</span>
          </span>
        }
      />
      <UnderlineTabs
        tabs={d.tabs}
        active={view.tab}
        onSelect={t => {
          onInteract?.()
          setTab(t)
        }}
      />
      <div className="flex-1 min-h-0 scene-scroll" style={{ overflowY: guided ? 'hidden' : 'auto', paddingBottom: 8 }}>
        <KpiGrid
          cells={[
            { label: d.kpiLabels.leads, value: d.totals.leads, fmt: 'int', note: 'Registros del lanzamiento' },
            { label: d.kpiLabels.qualified, value: d.totals.qualified, fmt: 'int', extra: `${Math.round((d.totals.qualified / d.totals.leads) * 100)} %`, note: `${d.totals.maturing} por madurar · ${d.totals.discarded} descartados` },
            { label: d.kpiLabels.rescue, value: inRescue, note: 'Asistieron y no compraron' },
            { label: d.kpiLabels.rescued, value: rescued, note: 'Agendaron después del contacto' },
            { label: d.kpiLabels.rescueSales, value: rescueSales, extra: fmtMoney(rescueSales * d.ticket), note: `de las ${d.totals.sales + rescueSales - INITIAL['Compró']} ventas del lanzamiento`, good: true },
          ]}
          cols="grid-cols-2 sm:grid-cols-5"
          baseDelay={0.04}
        />
        <div key={`${view.tab}-${view.filter}`} style={{ marginTop: 14 }}>
          {view.tab === d.tabs[0] ? (
            <LeadsTab
              filter={view.filter}
              onFilter={f => {
                onInteract?.()
                setTab(d.tabs[0])
                setFilter(f)
              }}
            />
          ) : (
            <RescueTab
              rows={current}
              counts={counts}
              setter={guided ? r.setters[0] : setter}
              onSetter={s => {
                onInteract?.()
                setTab(d.tabs[1])
                setSetter(s)
              }}
              onAdvance={id => {
                onInteract?.()
                setTab(d.tabs[1])
                setRows(rs => rs.map(x => (x.id === id && x.status !== 'Compró' ? { ...x, last: r.guideLast, status: next(x.status) } : x)))
              }}
            />
          )}
        </div>
      </div>
    </div>
  )
}
