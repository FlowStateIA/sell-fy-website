import { useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { Check, Upload } from 'lucide-react'

import { cobrosScene, comisionesScene, financeTabs, type CommissionPerson, type Debt } from '../content/financePanels'
import { financeScene } from '../content/modulePanels'
import { color, onDark, radius, tok } from '../lib/theme'
import { Chip, Field, GhostButton, InputFace, Lines, PrimaryButton, SceneDialog } from './SalesScenes'
import { FORMATS, cumulative, fmtInt, fmtMoney, small, strong, useGuide, type SceneProps } from './sceneBase'
import { AppHeader, AreaChart, BlockTitle, Count, DataTable, FootNote, KpiGrid, Meter, Reveal, Segmented, SelectFace, UnderlineTabs } from './SceneKit'

/**
 * Las vistas navegables de «Finanzas»: la pantalla Finanzas con sus cinco
 * pestañas, la Cartera de Cobros (se registra el pago de una cuota vencida) y
 * Comisiones (se liquida a una persona). Recreaciones de las pantallas de la
 * app, con sus rótulos, y datos inventados: content/financePanels.ts.
 */

const GOOD_BG = 'rgba(79,114,86,0.12)'
const GOOD_LINE = 'rgba(79,114,86,0.3)'
const BAD_BG = 'rgba(236,60,50,0.08)'
const BAD_LINE = 'rgba(236,60,50,0.3)'
const scrollArea = (guided: boolean): CSSProperties => ({ overflowY: guided ? 'hidden' : 'auto', paddingBottom: 8 })
const dim = (v: ReactNode) => <span style={{ color: onDark.tertiary }}>{v}</span>

function Tag({ tone, children }: { tone: 'good' | 'bad' | 'neutral' | 'muted'; children: ReactNode }) {
  const look: Record<string, CSSProperties> = {
    good: { color: tok.good, backgroundColor: GOOD_BG, border: `1px solid ${GOOD_LINE}` },
    bad: { color: tok.bad, backgroundColor: BAD_BG, border: `1px solid ${BAD_LINE}` },
    neutral: { color: onDark.secondary, backgroundColor: tok.tint2, border: `1px solid ${onDark.line}` },
    muted: { color: onDark.tertiary, border: `1px dashed ${onDark.line}` },
  }
  return <span style={{ display: 'inline-block', padding: '2px 9px', borderRadius: radius.pill, fontSize: 11, whiteSpace: 'nowrap', ...look[tone] }}>{children}</span>
}

/** Barras de reparto: cada renglón con su monto y qué parte es del total. */
function ShareBars({ rows, tone }: { rows: readonly { label: string; value: number }[]; tone: 'good' | 'neutral' }) {
  const total = rows.reduce((t, r) => t + r.value, 0)
  return (
    <div className="glass" style={{ borderRadius: 14, padding: '4px 14px' }}>
      {rows.map((r, i) => (
        <Reveal key={r.label} delay={0.06 * i} style={{ padding: '9px 0', borderBottom: i < rows.length - 1 ? `1px solid ${onDark.lineSoft}` : undefined }}>
          <div className="flex items-baseline justify-between" style={{ gap: 10, marginBottom: 6 }}>
            <span style={{ fontSize: 12.5, color: onDark.primary }}>{r.label}</span>
            <span style={{ ...strong, fontSize: 13.5 }}>
              {fmtMoney(r.value)}
              <span style={{ ...small, fontWeight: 400, marginLeft: 7 }}>{Math.round((r.value / total) * 100)} %</span>
            </span>
          </div>
          <Meter pct={(r.value / rows[0].value) * 100} delay={0.1 + 0.06 * i} tone={tone} height={5} />
        </Reveal>
      ))}
    </div>
  )
}

/** Aviso verde de «quedó hecho». */
function Done({ children }: { children: ReactNode }) {
  return (
    <Reveal className="flex items-start" style={{ gap: 9, padding: '9px 12px', marginBottom: 10, borderRadius: radius.sm, fontSize: 12, lineHeight: '17px', color: onDark.primary, backgroundColor: GOOD_BG, border: `1px solid ${GOOD_LINE}` }}>
      <Check size={14} strokeWidth={2.6} color={tok.good} style={{ flexShrink: 0, marginTop: 2 }} />
      <span>{children}</span>
    </Reveal>
  )
}

const UploadFace = ({ children }: { children: ReactNode }) => (
  <div className="flex items-center justify-center" style={{ gap: 8, padding: '10px 11px', borderRadius: radius.sm, fontSize: 12, color: onDark.tertiary, border: `1px dashed ${onDark.line}` }}>
    <Upload size={13} strokeWidth={1.8} /> {children}
  </div>
)

const rowButton: CSSProperties = { padding: '4px 9px', borderRadius: 7, fontSize: 11, fontWeight: 700, color: onDark.primary, backgroundColor: tok.surface, border: `1px solid ${onDark.line}`, whiteSpace: 'nowrap' }

/* ─────────────────────────── Finanzas ─────────────────────────── */

type FinView = { tab: string; series: number }

const FIN_STEPS = [2400, 2200, 2200, 2200] as const
const FIN_GUIDE: readonly FinView[] = [
  { tab: 'Resumen', series: 0 },
  { tab: 'Resumen', series: 1 },
  { tab: 'Movimientos', series: 0 },
  { tab: 'Nómina', series: 0 },
]

function FinResumen({ series, onSeries }: { series: number; onSeries: (i: number) => void }) {
  const d = financeScene
  const f = financeTabs
  const net = cumulative(d.entradas.map((v, i) => v - d.salidas[i]))
  const values = series === 0 ? d.entradas : series === 1 ? d.salidas : net
  const total = series === 2 ? net[net.length - 1] : values.reduce((s, v) => s + v, 0)
  const stroke = series === 1 ? tok.bad : tok.good
  const scale = series === 0 ? { max: 8000, ticks: [0, 2000, 4000, 6000, 8000] } : series === 1 ? { max: 4000, ticks: [0, 1000, 2000, 3000, 4000] } : { max: 36000, ticks: [0, 12000, 24000, 36000] }
  const barColor = { good: tok.good, out: '#B5604E', red: color.red, ref: onDark.faint }
  return (
    <>
      <div className="glass" style={{ borderRadius: 14, padding: '12px 14px 6px', backgroundColor: tok.tint1 }}>
        <div className="flex flex-wrap items-start justify-between" style={{ gap: 10 }}>
          <div>
            <div style={small}>
              {d.flowLabel} · {series === 2 ? f.netLabel : d.series[series]}
            </div>
            <div key={series} style={{ ...strong, fontSize: 30, lineHeight: '34px', marginTop: 2 }}>
              <Count to={total} format={fmtMoney} delay={0.2} duration={1.2} />
            </div>
            <div className="hidden sm:block" style={{ ...small, fontSize: 10.5, marginTop: 1 }}>{d.flowCaption}</div>
          </div>
          <Segmented options={d.series} active={d.series[series]} dark onSelect={o => onSeries(d.series.indexOf(o))} />
        </div>
        <div key={`g${series}`} style={{ marginTop: 4 }}>
          <AreaChart values={values} yMax={scale.max} yTicks={scale.ticks} fmtTick={n => (n === 0 ? '$0' : `$${n / 1000}K`)} xLabels={d.xLabels} stroke={stroke} gradientId="fin-flow" delay={0.25} height={104} width={1040} />
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4" style={{ gap: 8, marginTop: 10 }}>
        {d.tiles.map((t, i) => (
          <Reveal key={t.label} delay={0.15 + i * 0.07} className="glass relative" style={{ borderRadius: 12, padding: '9px 12px 9px 15px', overflow: 'hidden' }}>
            <span className="absolute left-0 top-2 bottom-2" style={{ width: 3, borderRadius: 3, backgroundColor: barColor[t.bar] }} />
            <div style={{ ...small, fontSize: 10.5 }}>{t.label}</div>
            <div style={{ ...strong, fontSize: 18, margin: '1px 0' }}>
              <Count to={t.value} format={fmtMoney} delay={0.3 + i * 0.07} duration={0.9} />
            </div>
            <div className="hidden sm:block truncate" style={{ ...small, fontSize: 9.5 }}>{t.note}</div>
          </Reveal>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2" style={{ gap: 10, marginTop: 14 }}>
        <div>
          <BlockTitle title={f.whereFrom.title} sub={f.whereFrom.sub} />
          <ShareBars rows={f.whereFrom.rows} tone="good" />
        </div>
        <div>
          <BlockTitle title={f.whereTo.title} sub={f.whereTo.sub} />
          <ShareBars rows={f.whereTo.rows} tone="neutral" />
        </div>
        <div>
          <BlockTitle title={f.receivable.title} sub={f.receivable.sub} />
          <Lines rows={f.receivable.rows} />
        </div>
        <div>
          <BlockTitle title={f.payable.title} sub={f.payable.sub} />
          <Lines rows={f.payable.rows} />
          <FootNote>{f.payable.foot}</FootNote>
        </div>
      </div>
    </>
  )
}

function FinMovimientos({ touch }: { touch: () => void }) {
  const m = financeTabs.movimientos
  const [filter, setFilter] = useState(0)
  const [ok, setOk] = useState<readonly boolean[]>(m.rows.map(r => r.ok))
  const list = m.rows.map((r, i) => ({ ...r, i })).filter(r => (filter === 1 ? r.amount > 0 : filter === 2 ? r.amount < 0 : true))
  const sum = (sign: 1 | -1) => list.filter(r => Math.sign(r.amount) === sign).reduce((t, r) => t + r.amount, 0)
  return (
    <>
      <div className="flex flex-wrap items-center justify-between" style={{ gap: 8, marginBottom: 10 }}>
        <Segmented
          options={m.filters}
          active={m.filters[filter]}
          onSelect={o => {
            touch()
            setFilter(m.filters.indexOf(o))
          }}
        />
        <span style={{ ...small, fontSize: 11.5 }}>
          Entró <b style={{ color: tok.good }}>{fmtMoney(sum(1))}</b> · Salió <b style={{ color: onDark.primary }}>{fmtMoney(-sum(-1))}</b>
        </span>
      </div>
      <DataTable
        key={filter}
        cols={[{ label: m.headers[0], left: true, mobile: false }, { label: m.headers[1], left: true, mobile: false }, { label: m.headers[2], left: true }, { label: m.headers[3], mobile: false }, { label: m.headers[4] }, { label: m.headers[5] }]}
        rows={list.map(r => [
          dim(r.date),
          <span className="block text-left"><Tag tone="neutral">{r.kind}</Tag></span>,
          <span className="block text-left" style={{ whiteSpace: 'normal' }}>
            <span className="block truncate max-w-[150px] sm:max-w-[320px]" style={{ fontSize: 12.5 }}>{r.desc}</span>
            <span className="block sm:hidden" style={{ ...small, fontSize: 10.5 }}>{r.date} · {r.kind}</span>
          </span>,
          dim(r.method),
          <b style={{ color: r.amount > 0 ? tok.good : onDark.primary }}>{r.amount > 0 ? '+' : '−'}{fmtMoney(Math.abs(r.amount))}</b>,
          <button
            type="button"
            aria-pressed={ok[r.i]}
            aria-label={`${m.headers[5]}: ${r.desc}`}
            onClick={() => {
              touch()
              setOk(ok.map((v, j) => (j === r.i ? !v : v)))
            }}
            className="inline-flex items-center justify-center cursor-pointer"
            style={{ width: 22, height: 22, borderRadius: '50%', border: `1px solid ${ok[r.i] ? GOOD_LINE : onDark.line}`, backgroundColor: ok[r.i] ? GOOD_BG : tok.surface, color: tok.good }}
          >
            {ok[r.i] && <Check size={12} strokeWidth={3} />}
          </button>,
        ])}
      />
      <FootNote>{m.foot}</FootNote>
    </>
  )
}

function FinGastos({ touch }: { touch: () => void }) {
  const g = financeTabs.gastos
  const [filter, setFilter] = useState(0)
  const list = g.rows.filter(r => filter === 0 || r.kind === g.filters[filter])
  return (
    <>
      <div style={{ marginBottom: 10 }}>
        <Segmented
          options={g.filters}
          active={g.filters[filter]}
          onSelect={o => {
            touch()
            setFilter(g.filters.indexOf(o))
          }}
        />
      </div>
      <DataTable
        key={filter}
        cols={[{ label: g.headers[0], left: true }, { label: g.headers[1], left: true, mobile: false }, { label: g.headers[2], left: true }, { label: g.headers[3], mobile: false }, { label: g.headers[4] }, { label: g.headers[5], mobile: false }]}
        rows={list.map(r => [
          dim(r.date),
          <span className="block text-left"><Tag tone="neutral">{r.concept}</Tag></span>,
          <span className="block text-left" style={{ fontSize: 12.5 }}>{r.desc}</span>,
          dim(r.method),
          <b>{fmtMoney(r.amount)}</b>,
          r.proof === 'Ver' ? <span style={{ textDecoration: 'underline', textUnderlineOffset: 2 }}>{r.proof}</span> : dim(r.proof),
        ])}
        foot={['Total', '', '', '', fmtMoney(list.reduce((t, r) => t + r.amount, 0)), '']}
      />
      <FootNote>{g.foot}</FootNote>
    </>
  )
}

function FinNomina() {
  const n = financeTabs.nomina
  return (
    <>
      <KpiGrid cells={n.kpis.map(k => ({ ...k, fmt: k.fmt as keyof typeof FORMATS }))} cols="grid-cols-2 sm:grid-cols-4" />
      <div style={{ height: 10 }} />
      <DataTable
        cols={[{ label: n.headers[0], left: true }, { label: n.headers[1] }, { label: n.headers[2] }, { label: n.headers[3], mobile: false }]}
        rows={n.rows.map(r => [
          <span className="block text-left">
            <b style={{ fontSize: 12.5 }}>{r.name}</b>
            <span className="block" style={{ ...small, fontSize: 10.5 }}>{r.role}</span>
          </span>,
          fmtMoney(r.base),
          r.balance === null ? dim('—') : <b>{fmtMoney(r.balance)}</b>,
          <Tag tone="good">{n.status}</Tag>,
        ])}
        foot={[n.total, fmtMoney(n.rows.reduce((t, r) => t + r.base, 0)), fmtMoney(n.rows.reduce((t, r) => t + (r.balance ?? 0), 0)), '']}
      />
    </>
  )
}

function FinMembresias() {
  const m = financeTabs.membresias
  return (
    <>
      <KpiGrid cells={m.kpis.map(k => ({ ...k, fmt: k.fmt as keyof typeof FORMATS }))} cols="grid-cols-2 sm:grid-cols-4" />
      <div style={{ height: 12 }} />
      <BlockTitle title={m.title} sub={m.foot} />
      <DataTable
        cols={[{ label: m.headers[0], left: true }, { label: m.headers[1] }, { label: m.headers[2], mobile: false }, { label: m.headers[3], mobile: false }, { label: m.headers[4] }, { label: m.headers[5], mobile: false }]}
        rows={m.rows.map(r => [<b>{r.tool}</b>, fmtMoney(r.value), dim(`día ${r.day}`), dim(r.card), r.next, <Tag tone="good">{m.status}</Tag>])}
        foot={['Total', fmtMoney(m.rows.reduce((t, r) => t + r.value, 0)), '', '', '', '']}
      />
    </>
  )
}

export function FinanceScene({ guided = false, onInteract }: SceneProps) {
  const d = financeScene
  const step = useGuide(FIN_STEPS, guided)
  const [free, setFree] = useState<FinView>(FIN_GUIDE[0])
  const view = guided ? FIN_GUIDE[step] : free
  const go = (next: Partial<FinView>) => {
    onInteract?.()
    setFree({ ...view, ...next })
  }
  const touch = () => go({})

  return (
    <div className="flex flex-col h-full">
      <AppHeader title={d.title} sub={<span className="hidden sm:inline">{d.subtitle}</span>} right={<SelectFace>{d.period}</SelectFace>} />
      <UnderlineTabs tabs={d.tabs} active={view.tab} onSelect={tab => go({ tab })} />
      <div key={view.tab} className="flex-1 min-h-0 scene-scroll" style={scrollArea(guided)}>
        {view.tab === 'Movimientos' ? (
          <FinMovimientos touch={touch} />
        ) : view.tab === 'Gastos' ? (
          <FinGastos touch={touch} />
        ) : view.tab === 'Nómina' ? (
          <FinNomina />
        ) : view.tab === 'Membresías' ? (
          <FinMembresias />
        ) : (
          <FinResumen series={view.series} onSeries={series => go({ series })} />
        )}
      </div>
    </div>
  )
}

/* ─────────────────────────── Cartera de Cobros ─────────────────────────── */

type CobrosView = { tab: string; dialog: string | null; paid: readonly string[] }

const COBROS_STEPS = [2600, 3200, 3200] as const
const COBROS_GUIDE: readonly CobrosView[] = [
  { tab: 'Cartera', dialog: null, paid: [] },
  { tab: 'Cartera', dialog: 'diego', paid: [] },
  { tab: 'Cartera', dialog: null, paid: ['diego'] },
]

export function CobrosScene({ guided = false, onInteract }: SceneProps) {
  const d = cobrosScene
  const step = useGuide(COBROS_STEPS, guided)
  const [free, setFree] = useState<CobrosView>(COBROS_GUIDE[0])
  const [method, setMethod] = useState(0)
  const [cuotaFilter, setCuotaFilter] = useState(0)
  const view = guided ? COBROS_GUIDE[step] : free
  const go = (next: Partial<CobrosView>) => {
    onInteract?.()
    setFree({ ...view, ...next })
  }

  const isPaid = (x: Debt) => view.paid.includes(x.id)
  const paidNow = d.debts.filter(isPaid)
  const paidSum = paidNow.reduce((t, x) => t + x.next, 0)
  const lateLeft = d.debts.filter(x => x.late > 0 && !isPaid(x))
  const lastPaid = paidNow[paidNow.length - 1]
  const statusOf = (x: Debt) =>
    x.late === 0 || isPaid(x) ? <Tag tone="good">{d.status.ok}</Tag> : x.late >= d.criticalDays ? <Tag tone="bad">{d.status.critical}</Tag> : <Tag tone="bad">{d.status.late}</Tag>
  const payButton = (x: Debt) =>
    x.late > 0 && !isPaid(x) ? (
      <button type="button" onClick={() => go({ dialog: x.id })} className="cursor-pointer hover:!border-[color:var(--fg-3)] transition-colors" style={rowButton} aria-label={`${d.action}: ${x.client}`}>
        <span className="sm:hidden">{d.actionShort}</span>
        <span className="hidden sm:inline">{d.action}</span>
      </button>
    ) : (
      dim('—')
    )
  const open = d.debts.find(x => x.id === view.dialog)

  const cartera = (
    <>
      <div key={view.paid.length}>
        <KpiGrid
          cells={[
            { label: d.kpiLabels[0], value: d.base.collected + paidSum, fmt: 'usd', note: 'lo que ya entró', good: true },
            { label: d.kpiLabels[1], value: d.base.pending - paidSum, fmt: 'usd', note: 'lo que falta por entrar' },
            { label: d.kpiLabels[2], value: d.base.late - paidSum, fmt: 'usd', note: `${lateLeft.length} ${lateLeft.length === 1 ? 'cuota vencida' : 'cuotas vencidas'}`, bad: lateLeft.length > 0 },
            { label: d.kpiLabels[3], value: Math.round(((d.base.pending - d.base.late) / (d.base.pending - paidSum)) * 100), fmt: 'pct', note: 'de la cartera, sin atraso' },
          ]}
          cols="grid-cols-2 sm:grid-cols-4"
        />
      </div>
      <div style={{ height: 10 }} />
      {lastPaid && <Done>{d.pay.done.replace('{amount}', fmtMoney(lastPaid.next)).replace('{client}', lastPaid.client).replace('{closer}', lastPaid.closer)}</Done>}
      <DataTable
        cols={d.headers.map((label, i) => ({ label, left: i === 0, mobile: [0, 4, 9].includes(i) }))}
        rows={d.debts.map(x => {
          const paid = isPaid(x)
          return [
            <span className="block text-left">
              <b style={{ fontSize: 12.5 }}>{x.client}</b>
              <span className="block sm:hidden" style={{ ...small, fontSize: 10.5, color: x.late > 0 && !paid ? tok.bad : undefined }}>
                {x.late > 0 && !paid ? `${x.late} días de atraso` : `vence ${x.due}`}
              </span>
            </span>,
            dim(x.closer),
            fmtMoney(x.total),
            <span style={{ color: tok.good }}>{fmtMoney(x.collected + (paid ? x.next : 0))}</span>,
            <b>{fmtMoney(x.total - x.collected - (paid ? x.next : 0))}</b>,
            dim(`${x.paid + (paid ? 1 : 0)} de ${x.installments}`),
            dim(x.due),
            x.late > 0 && !paid ? <b style={{ color: tok.bad }}>{x.late}</b> : dim('—'),
            statusOf(x),
            payButton(x),
          ]
        })}
      />
      <FootNote>{d.foot}</FootNote>
    </>
  )

  const cuotas = () => {
    const rows = d.debts.map(x => ({ x, state: isPaid(x) ? 'paid' : x.late > 0 ? 'late' : 'pending' }) as const)
    const list = rows.filter(r => (cuotaFilter === 0 ? r.state !== 'paid' : cuotaFilter === 1 ? r.state === 'paid' : true))
    return (
      <>
        <div style={{ marginBottom: 10 }}>
          <Segmented
            options={d.cuotaFilters}
            active={d.cuotaFilters[cuotaFilter]}
            onSelect={o => {
              go({})
              setCuotaFilter(d.cuotaFilters.indexOf(o))
            }}
          />
        </div>
        {list.length === 0 ? (
          <Reveal className="glass text-center" style={{ borderRadius: 14, padding: '26px 16px', fontSize: 12.5, color: onDark.secondary }}>Todavía no hay cuotas pagadas en esta vista. Registra un pago en una vencida.</Reveal>
        ) : (
          <DataTable
            key={`${cuotaFilter}-${view.paid.length}`}
            cols={d.cuotaHeaders.map((label, i) => ({ label, left: i === 0, mobile: [0, 3, 7].includes(i) }))}
            rows={list.map(({ x, state }) => [
              <span className="block text-left">
                <b style={{ fontSize: 12.5 }}>{x.client}</b>
                <span className="block sm:hidden" style={{ ...small, fontSize: 10.5 }}>cuota {x.paid + 1} de {x.installments} · {x.due}</span>
              </span>,
              dim(x.closer),
              dim(`${x.paid + 1} de ${x.installments}`),
              <b>{fmtMoney(x.next)}</b>,
              dim(x.due),
              state === 'late' ? <b style={{ color: tok.bad }}>{x.late}</b> : dim('—'),
              <Tag tone={state === 'paid' ? 'good' : state === 'late' ? 'bad' : 'neutral'}>{d.cuotaStatus[state]}</Tag>,
              payButton(x),
            ])}
          />
        )}
      </>
    )
  }

  return (
    <div className="relative flex flex-col h-full">
      <AppHeader title={d.title} sub={d.sub} />
      <UnderlineTabs tabs={d.tabs} active={view.tab} onSelect={tab => go({ tab, dialog: null })} />
      <div key={view.tab} className="flex-1 min-h-0 scene-scroll" style={scrollArea(guided)}>
        {view.tab === 'Cartera' ? (
          cartera
        ) : view.tab === 'Cuotas' ? (
          cuotas()
        ) : (
          <Reveal className="glass flex flex-col items-center justify-center text-center" style={{ borderRadius: 14, padding: '34px 20px', gap: 6 }}>
            <span style={{ ...strong, fontSize: 15 }}>{view.tab}</span>
            <span style={{ fontSize: 12.5, color: onDark.secondary }}>{d.tabNotes[view.tab]}</span>
            <span style={{ ...small, fontSize: 11, marginTop: 6, maxWidth: 320 }}>{d.tabNoteFoot}</span>
          </Reveal>
        )}
      </div>

      {open && (
        <SceneDialog
          title={d.pay.title}
          desc={`${open.client} · cuota ${open.paid + 1} de ${open.installments} · vencía el ${open.due}`}
          onClose={() => go({ dialog: null })}
          footer={
            <>
              <GhostButton onClick={() => go({ dialog: null })}>{d.pay.cancel}</GhostButton>
              <PrimaryButton onClick={() => go({ dialog: null, paid: [...view.paid, open.id] })}>{d.pay.submit}</PrimaryButton>
            </>
          }
        >
          <div className="grid grid-cols-2" style={{ gap: 10 }}>
            <Field label={d.pay.amountLabel}><InputFace>{fmtMoney(open.next)}</InputFace></Field>
            <Field label={d.pay.dateLabel}><InputFace>{d.pay.date}</InputFace></Field>
          </div>
          <Field label={d.pay.methodLabel}>
            <div className="flex flex-wrap" style={{ gap: 6 }}>
              {d.pay.methods.map((m, i) => (
                <Chip
                  key={m}
                  on={i === method}
                  onClick={() => {
                    go({})
                    setMethod(i)
                  }}
                >
                  {m}
                </Chip>
              ))}
            </div>
          </Field>
          <Field label={d.pay.proofLabel}><UploadFace>{d.pay.proof}</UploadFace></Field>
        </SceneDialog>
      )}
    </div>
  )
}

/* ─────────────────────────── Comisiones ─────────────────────────── */

type ComView = { tab: string; dialog: string | null; settled: readonly string[] }

const COM_STEPS = [3000, 3000, 3000] as const
const COM_GUIDE: readonly ComView[] = [
  { tab: 'Resumen', dialog: null, settled: [] },
  { tab: 'Liquidaciones', dialog: null, settled: [] },
  { tab: 'Equipo', dialog: null, settled: [] },
]

export function ComisionesScene({ guided = false, onInteract }: SceneProps) {
  const d = comisionesScene
  const step = useGuide(COM_STEPS, guided)
  const [free, setFree] = useState<ComView>(COM_GUIDE[0])
  const view = guided ? COM_GUIDE[step] : free
  const go = (next: Partial<ComView>) => {
    onInteract?.()
    setFree({ ...view, ...next })
  }

  // Liquidar a alguien pasa su «por liquidar» a «ya liquidado».
  const people: CommissionPerson[] = d.people.map(p => (view.settled.includes(p.name) ? { ...p, settled: p.settled + p.payable, payable: 0 } : p))
  const sum = (k: 'total' | 'settled' | 'payable' | 'blocked' | 'sales') => people.reduce((t, p) => t + p[k], 0)
  const open = d.people.find(p => p.name === view.dialog)
  const last = view.settled.length ? d.people.find(p => p.name === view.settled[view.settled.length - 1]) : undefined

  const kpis = (
    <div key={view.settled.length}>
      <KpiGrid
        cells={[
          { label: d.kpiLabels[0], value: sum('total'), fmt: 'usd', note: d.kpiNotes[0] },
          { label: d.kpiLabels[1], value: sum('settled'), fmt: 'usd', note: d.kpiNotes[1], good: true },
          { label: d.kpiLabels[2], value: sum('payable'), fmt: 'usd', note: d.kpiNotes[2] },
          { label: d.kpiLabels[3], value: sum('blocked'), fmt: 'usd', note: d.kpiNotes[3] },
        ]}
        cols="grid-cols-2 sm:grid-cols-4"
      />
    </div>
  )

  /** La barra de una persona: liquidado, por pagar y bloqueado, a escala de la que más ganó. */
  const split = (p: CommissionPerson) => {
    const max = Math.max(...people.map(x => x.total))
    const part = (v: number, bg: string) => <span style={{ width: `${(v / max) * 100}%`, backgroundColor: bg }} />
    return (
      <span className="flex" style={{ height: 6, borderRadius: radius.pill, overflow: 'hidden', backgroundColor: tok.tint2 }}>
        {part(p.settled, tok.good)}
        {part(p.payable, color.red)}
        {part(p.blocked, 'var(--fg-4)')}
      </span>
    )
  }
  const legend = (
    <div className="flex flex-wrap" style={{ gap: '4px 14px', ...small, fontSize: 11, marginTop: 8 }}>
      {[tok.good, color.red, 'var(--fg-4)'].map((c, i) => (
        <span key={d.legend[i]} className="inline-flex items-center" style={{ gap: 6 }}>
          <span style={{ width: 8, height: 8, borderRadius: 2, backgroundColor: c }} /> {d.legend[i]}
        </span>
      ))}
    </div>
  )

  return (
    <div className="relative flex flex-col h-full">
      <AppHeader title={d.title} sub={d.sub} />
      <UnderlineTabs tabs={d.tabs} active={view.tab} onSelect={tab => go({ tab, dialog: null })} />
      <div key={view.tab} className="flex-1 min-h-0 scene-scroll" style={scrollArea(guided)}>
        {view.tab === 'Liquidaciones' ? (
          <>
            {last && <Done>{d.settle.done.replace('{amount}', fmtMoney(last.payable)).replace('{person}', last.name)}</Done>}
            <DataTable
              cols={d.headers.map((label, i) => ({ label, left: i === 0, mobile: [0, 4, 6].includes(i) }))}
              rows={people.map(p => [
                <span className="block text-left">
                  <b style={{ fontSize: 12.5 }}>{p.name}</b>
                  <span className="block" style={{ ...small, fontSize: 10.5 }}>{p.role}</span>
                </span>,
                fmtInt(p.sales),
                fmtMoney(p.total),
                <span style={{ color: tok.good }}>{fmtMoney(p.settled)}</span>,
                <b>{fmtMoney(p.payable)}</b>,
                dim(fmtMoney(p.blocked)),
                p.payable > 0 ? (
                  <button type="button" onClick={() => go({ dialog: p.name })} className="cursor-pointer hover:!border-[color:var(--fg-3)] transition-colors" style={rowButton} aria-label={`${d.action}: ${p.name}`}>
                    {d.action}
                  </button>
                ) : (
                  <Tag tone="good">{d.settledMark}</Tag>
                ),
              ])}
              foot={[d.total, '', fmtMoney(sum('total')), fmtMoney(sum('settled')), fmtMoney(sum('payable')), fmtMoney(sum('blocked')), '']}
            />
            <div style={{ height: 12 }} />
            <BlockTitle title={d.historyTitle} sub={d.foot} />
            <div className="glass" style={{ borderRadius: 14, padding: '2px 14px' }}>
              {[...view.settled.map(name => ({ person: name, period: '1–14 nov', amount: d.people.find(p => p.name === name)?.payable ?? 0, paidOn: d.settle.paidOn })).reverse(), ...d.history].map((h, i, all) => (
                <div key={`${h.person}-${h.paidOn}`} className="flex items-center justify-between" style={{ gap: 10, padding: '9px 0', borderBottom: i < all.length - 1 ? `1px solid ${onDark.lineSoft}` : undefined }}>
                  <span>
                    <span className="block" style={{ fontSize: 12.5, color: onDark.primary }}>{h.person}</span>
                    <span className="block" style={{ ...small, fontSize: 10.5 }}>{h.period} · {h.paidOn}</span>
                  </span>
                  <b style={{ fontSize: 13, fontVariantNumeric: 'tabular-nums' }}>{fmtMoney(h.amount)}</b>
                </div>
              ))}
            </div>
          </>
        ) : view.tab === 'Equipo' ? (
          <>
            <BlockTitle title={d.byPersonTitle} sub={d.byPersonSub} />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3" style={{ gap: 10 }}>
              {people.map((p, i) => (
                <Reveal key={p.name} delay={i * 0.06} className="glass" style={{ borderRadius: 14, padding: '11px 14px 12px' }}>
                  <div className="flex items-baseline justify-between" style={{ gap: 8 }}>
                    <span>
                      <b style={{ fontSize: 13 }}>{p.name}</b> <span style={{ ...small, fontSize: 10.5 }}>{p.role}</span>
                    </span>
                    <span style={{ ...strong, fontSize: 15 }}>{fmtMoney(p.total)}</span>
                  </div>
                  <div style={{ margin: '8px 0 7px' }}>{split(p)}</div>
                  <div className="grid grid-cols-3" style={{ gap: 6 }}>
                    {[[d.legend[0], p.settled], [d.legend[1], p.payable], [d.legend[2], p.blocked]].map(([k, v]) => (
                      <span key={k as string}>
                        <span className="block" style={{ ...small, fontSize: 10 }}>{k}</span>
                        <span className="block" style={{ fontSize: 12, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>{fmtMoney(v as number)}</span>
                      </span>
                    ))}
                  </div>
                </Reveal>
              ))}
            </div>
            <FootNote>{d.foot}</FootNote>
          </>
        ) : (
          <>
            {kpis}
            <div style={{ height: 12 }} />
            <BlockTitle title={d.byPersonTitle} sub={d.byPersonSub} />
            <div className="glass" style={{ borderRadius: 14, padding: '4px 14px' }}>
              {people.map((p, i) => (
                <Reveal key={p.name} delay={0.05 * i} style={{ padding: '9px 0', borderBottom: i < people.length - 1 ? `1px solid ${onDark.lineSoft}` : undefined }}>
                  <div className="flex items-baseline justify-between" style={{ gap: 10, marginBottom: 6 }}>
                    <span style={{ fontSize: 12.5, color: onDark.primary }}>
                      {p.name} <span style={{ ...small, fontSize: 10.5 }}>{p.role} · {p.sales} ventas</span>
                    </span>
                    <span style={{ ...strong, fontSize: 13.5 }}>{fmtMoney(p.total)}</span>
                  </div>
                  {split(p)}
                </Reveal>
              ))}
            </div>
            {legend}
          </>
        )}
      </div>

      {open && (
        <SceneDialog
          title={d.settle.title}
          desc={`${open.name} · ${open.role} · comisiones de ventas ya cobradas`}
          onClose={() => go({ dialog: null })}
          footer={
            <>
              <GhostButton onClick={() => go({ dialog: null })}>{d.settle.cancel}</GhostButton>
              <PrimaryButton onClick={() => go({ dialog: null, settled: [...view.settled, open.name] })}>{d.settle.submit}</PrimaryButton>
            </>
          }
        >
          <div style={{ height: 10 }} />
          <Lines rows={[[d.settle.lines[0], fmtMoney(open.payable)], [d.settle.lines[1], '$0'], [d.settle.lines[2], fmtMoney(open.payable)]]} />
          <Field label={d.settle.proofLabel}><UploadFace>{d.settle.proof}</UploadFace></Field>
        </SceneDialog>
      )}
    </div>
  )
}
