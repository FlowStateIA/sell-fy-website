import { useState } from 'react'
import type { ReactNode } from 'react'
import { Image as ImageIcon, Info, Play } from 'lucide-react'

import { adsScene, type Ad } from '../content/adsPanels'
import { webinarScene } from '../content/modulePanels'
import { onDark, tok, type } from '../lib/theme'
import { GhostButton, Lines, SceneDialog } from './SalesScenes'
import { fmtInt, fmtMoney, fmtTimes, fmtUsd2, small, strong, useGuide, type SceneProps } from './sceneBase'
import { BlockTitle, DataTable, FootNote, KpiGrid, Meter, Reveal, Segmented, SelectFace, StepBars, UnderlineTabs } from './SceneKit'

/**
 * Atribución, navegable: las pantallas Anuncios, Creativos y Resultados de la
 * app, con sus rótulos y su orden, y datos inventados (content/adsPanels.ts).
 *
 *   Anuncios   → la pauta por cuenta, campaña, conjunto, anuncio o ángulo,
 *                medida por registros o por ventas; cada anuncio abre su ficha.
 *   Creativos  → una tarjeta por pieza, con filtros y barras a elegir.
 *   Resultados → qué está funcionando, el embudo hasta el grupo y el día a día.
 *
 * Las miniaturas son un degradado: no hay videos ni personas.
 */

const d = adsScene
type Sums = { spend: number; impressions: number; clicks: number; leads: number; qualified: number; group: number; sales: number; sold: number; collected: number }

const add = (rows: readonly Sums[]): Sums =>
  rows.reduce((t, r) => ({
    spend: t.spend + r.spend, impressions: t.impressions + r.impressions, clicks: t.clicks + r.clicks, leads: t.leads + r.leads, qualified: t.qualified + r.qualified,
    group: t.group + r.group, sales: t.sales + r.sales, sold: t.sold + r.sold, collected: t.collected + r.collected,
  }), { spend: 0, impressions: 0, clicks: 0, leads: 0, qualified: 0, group: 0, sales: 0, sold: 0, collected: 0 })

const ADS_TOTAL = add(d.ads)
const U = d.unattributed
/** El total de la cuenta: lo de los anuncios más lo que llegó sin anuncio identificado. */
const ALL = { ...ADS_TOTAL, leads: ADS_TOTAL.leads + U.leads, qualified: ADS_TOTAL.qualified + U.qualified, group: ADS_TOTAL.group + U.group, sales: ADS_TOTAL.sales + U.sales, sold: ADS_TOTAL.sold + U.sold, collected: ADS_TOTAL.collected + U.collected }

const cplOf = (r: { spend: number; leads: number }) => r.spend / r.leads
const dash = <span style={{ color: onDark.tertiary }}>—</span>
/** El CPL, en rojo si pasa del objetivo. */
const cplCell = (r: { spend: number; leads: number }) => <span style={{ color: cplOf(r) > d.cplTarget ? tok.bad : undefined }}>{fmtUsd2(cplOf(r))}</span>

/* ─────────────────────────── Creativos ─────────────────────────── */

type Measure = 0 | 1 // 0: ventas · 1: registros, en el orden de `measures`

const BAR: Record<string, { of: (a: Ad) => number | null; max: number; fmt: (n: number) => string }> = {
  CTR: { of: a => (a.clicks / a.impressions) * 100, max: 3, fmt: n => `${n.toFixed(1)} %` },
  'Hook rate': { of: a => a.video?.hook ?? null, max: 50, fmt: n => `${n} %` },
  'Hold rate': { of: a => a.video?.hold ?? null, max: 20, fmt: n => `${n} %` },
  'Retención 25 %': { of: a => a.video?.ret25 ?? null, max: 60, fmt: n => `${n} %` },
  Frecuencia: { of: a => a.frequency, max: 3, fmt: n => n.toFixed(1) },
}

function CreativeCard({ ad, measure, bars, delay }: { ad: Ad; measure: Measure; bars: readonly string[]; delay: number }) {
  const cells =
    measure === 1
      ? [
          { label: 'Inversión', value: fmtMoney(ad.spend), note: `${fmtInt(ad.impressions)} impresiones`, good: false },
          { label: 'CPL', value: fmtUsd2(cplOf(ad)), note: `${fmtInt(ad.leads)} registros`, good: false },
        ]
      : [
          { label: 'Cobrado', value: fmtMoney(ad.collected), note: `${ad.sales} ${ad.sales === 1 ? 'venta' : 'ventas'}`, good: ad.sales > 0 },
          { label: 'ROAS de pauta', value: fmtTimes(ad.sold / ad.spend), note: `de ${fmtMoney(ad.spend)} invertidos`, good: ad.sold / ad.spend >= 3 },
        ]
  const Mark = ad.kind === 'Video' ? Play : ImageIcon
  return (
    <Reveal delay={delay} className="glass" style={{ borderRadius: 14, overflow: 'hidden' }}>
      <div
        className="relative"
        style={{ height: 92, background: `radial-gradient(70% 90% at 30% 20%, hsl(${ad.hue} 38% 34%), transparent 70%), linear-gradient(135deg, hsl(${ad.hue} 18% 14%), hsl(${ad.hue} 22% 26%))` }}
      >
        <span
          className="absolute flex items-center justify-center"
          style={{ left: '50%', top: '50%', width: 34, height: 34, marginLeft: -17, marginTop: -17, borderRadius: '50%', border: '1.5px solid rgba(255,255,255,0.85)', backgroundColor: 'rgba(0,0,0,0.3)' }}
        >
          <Mark size={14} fill={ad.kind === 'Video' ? '#fff' : 'none'} color="#fff" />
        </span>
        <span className="absolute" style={{ right: 8, top: 8, fontSize: 10, padding: '2px 7px', borderRadius: 5, color: '#fff', backgroundColor: 'rgba(0,0,0,0.5)' }}>{ad.kind}</span>
        <span className="absolute" style={{ left: 10, bottom: 7, fontSize: 10.5, color: '#fff', fontWeight: 700 }}>{ad.tag}</span>
      </div>
      <div style={{ padding: '9px 12px 11px' }}>
        <div className="truncate" style={{ fontSize: 10.5, fontFamily: type.label.fontFamily, padding: '3px 7px', borderRadius: 5, backgroundColor: tok.tint1, border: `1px solid ${onDark.line}`, color: onDark.secondary }}>
          {ad.name}
        </div>
        <div className="grid grid-cols-2" style={{ gap: 10, marginTop: 9 }}>
          {cells.map(c => (
            <div key={c.label}>
              <div style={{ ...small, fontSize: 10.5 }}>{c.label}</div>
              <div style={{ ...strong, fontSize: 16, color: c.good ? tok.good : onDark.primary }}>{c.value}</div>
              <div style={{ ...small, fontSize: 10 }}>{c.note}</div>
            </div>
          ))}
        </div>
        {bars.length > 0 && (
          <div style={{ marginTop: 9, paddingTop: 8, borderTop: `1px solid ${onDark.lineSoft}` }}>
            {bars.map((b, i) => {
              const v = BAR[b].of(ad)
              return (
                <div key={b} className="flex items-center" style={{ gap: 8, marginTop: i ? 5 : 0 }}>
                  <span style={{ ...small, fontSize: 10, width: 78, flexShrink: 0 }}>{b}</span>
                  <span className="flex-1">{v === null ? <span style={{ display: 'block', height: 5 }} /> : <Meter pct={Math.min(100, (v / BAR[b].max) * 100)} delay={delay + 0.1 + i * 0.05} height={5} />}</span>
                  <span style={{ fontSize: 10.5, fontWeight: 700, color: v === null ? onDark.tertiary : onDark.primary, width: 40, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{v === null ? '—' : BAR[b].fmt(v)}</span>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </Reveal>
  )
}

function CreativosTab({ measure, touch }: { measure: Measure; touch: () => void }) {
  const c = d.creativos
  const [filter, setFilter] = useState(0)
  const [bars, setBars] = useState<readonly string[]>(c.barsOn)
  const kpis = measure === 1 ? c.kpis.registros : c.kpis.ventas

  const list =
    filter === 1 ? [...d.ads].sort((a, b) => cplOf(a) - cplOf(b))
    : filter === 2 ? [...d.ads].sort((a, b) => b.leads - a.leads)
    : filter === 3 ? d.ads.filter(a => a.leads === 0)
    : [...d.ads].sort((a, b) => b.spend - a.spend)

  return (
    <>
      <div key={measure} className="glass" style={{ borderRadius: 14, overflow: 'hidden', marginBottom: 10 }}>
        <div className="grid grid-cols-2 sm:grid-cols-4">
          {kpis.map((k, i) => (
            <Reveal key={k.label} delay={0.05 + i * 0.06} style={{ padding: '10px 14px 9px', borderRight: i < 3 ? `1px solid ${onDark.lineSoft}` : undefined, borderBottom: `1px solid ${onDark.lineSoft}` }}>
              <div style={small}>{k.label}</div>
              <div style={{ ...strong, fontSize: 20, margin: '2px 0', color: 'good' in k && k.good ? tok.good : 'bad' in k && k.bad ? tok.bad : onDark.primary }}>{k.value}</div>
              <div style={{ ...small, fontSize: 10.5 }}>{k.note}</div>
            </Reveal>
          ))}
        </div>
        <div className="hidden sm:flex items-center" style={{ gap: 6, padding: '7px 14px', ...small, fontSize: 11 }}>
          <b style={{ color: onDark.primary }}>{d.noteStrong}</b> {d.note}
          <Info size={12} strokeWidth={1.8} color={onDark.faint} />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between" style={{ gap: '8px 12px', marginBottom: 10 }}>
        <div className="overflow-x-auto no-scrollbar max-w-full">
          <Segmented
            options={c.filters}
            active={c.filters[filter]}
            onSelect={o => {
              touch()
              setFilter(c.filters.indexOf(o))
            }}
          />
        </div>
        <div className="flex items-center overflow-x-auto no-scrollbar fade-r sm:flex-wrap sm:overflow-visible" style={{ gap: 5 }}>
          <span className="flex-shrink-0" style={{ ...small, fontSize: 11, marginRight: 2 }}>{c.barsLabel}</span>
          {c.bars.map(b => {
            const on = bars.includes(b)
            return (
              <button
                key={b}
                type="button"
                aria-pressed={on}
                onClick={() => {
                  touch()
                  setBars(on ? bars.filter(x => x !== b) : c.bars.filter(x => x === b || bars.includes(x)))
                }}
                className="cursor-pointer transition-colors flex-shrink-0"
                style={{ padding: '4px 9px', borderRadius: 7, fontSize: 11, whiteSpace: 'nowrap', color: on ? onDark.primary : onDark.tertiary, backgroundColor: on ? tok.surface : 'transparent', border: `1px solid ${on ? onDark.line : 'transparent'}` }}
              >
                {b}
              </button>
            )
          })}
        </div>
      </div>

      {list.length === 0 ? (
        <Reveal className="glass text-center" style={{ borderRadius: 14, padding: '26px 16px', fontSize: 12.5, color: onDark.secondary }}>{c.empty}</Reveal>
      ) : (
        <div key={`${measure}-${filter}`} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4" style={{ gap: 10 }}>
          {list.map((ad, i) => (
            <CreativeCard key={ad.id} ad={ad} measure={measure} bars={bars} delay={0.06 + i * 0.07} />
          ))}
        </div>
      )}
    </>
  )
}

/* ─────────────────────────── Anuncios ─────────────────────────── */

type Row = Sums & { key: string; name: string; sub?: string; ad?: Ad }

/** Las filas de la tabla según el nivel elegido: cuenta, campaña, conjunto, anuncio o ángulo. */
function rowsAt(level: number): Row[] {
  if (level === 3) return d.ads.map(a => ({ ...a, key: a.id, name: a.name, sub: a.tag, ad: a }))
  if (level === 0) return [{ ...ADS_TOTAL, key: 'cuenta', name: d.anuncios.account, sub: `${d.ads.length} anuncios` }]
  const by = (a: Ad) => (level === 1 ? a.campaign : level === 2 ? a.adset : a.angle)
  const keys = [...new Set(d.ads.map(by))]
  return keys.map(k => {
    const group = d.ads.filter(a => by(a) === k)
    return { ...add(group), key: k, name: k, sub: level === 4 ? group[0].link : `${group.length} ${group.length === 1 ? 'anuncio' : 'anuncios'}` }
  })
}

function AnunciosTab({ measure, touch, onOpen }: { measure: Measure; touch: () => void; onOpen: (ad: Ad) => void }) {
  const a = d.anuncios
  const [level, setLevel] = useState(3)
  const rows = rowsAt(level)

  const name = (r: Row): ReactNode => {
    const inner = (
      <>
        <span style={{ fontSize: 12.5, color: onDark.primary, fontWeight: r.ad ? 700 : 400, textDecoration: r.ad ? 'underline' : undefined, textDecorationColor: 'var(--line)', textUnderlineOffset: 3 }}>{r.name}</span>
        {r.sub && <span className="block truncate max-w-[150px] sm:max-w-[300px]" style={{ ...small, fontSize: 10.5 }}>{r.sub}</span>}
      </>
    )
    return r.ad ? (
      <button type="button" onClick={() => onOpen(r.ad as Ad)} className="cursor-pointer text-left" style={{ background: 'none', border: 'none', padding: 0, whiteSpace: 'normal' }}>
        {inner}
      </button>
    ) : (
      <span className="block" style={{ whiteSpace: 'normal' }}>{inner}</span>
    )
  }

  const leadRow = (r: Sums) => [fmtMoney(r.spend), fmtInt(r.impressions), fmtInt(r.clicks), `${((r.clicks / r.impressions) * 100).toFixed(1)} %`, fmtInt(r.leads), cplCell(r), fmtInt(r.qualified), fmtUsd2(r.spend / r.qualified)]
  const saleRow = (r: Sums) => [fmtMoney(r.spend), fmtInt(r.sales), r.sales ? fmtMoney(r.sold) : dash, r.sales ? <span style={{ color: tok.good }}>{fmtMoney(r.collected)}</span> : dash, <b>{fmtTimes(r.sold / r.spend)}</b>, r.sales ? fmtMoney(r.spend / r.sales) : dash]
  const unattributed = measure === 1 ? [dash, dash, dash, dash, fmtInt(U.leads), dash, fmtInt(U.qualified), dash] : [dash, fmtInt(U.sales), fmtMoney(U.sold), <span style={{ color: tok.good }}>{fmtMoney(U.collected)}</span>, dash, dash]
  const total = measure === 1 ? [fmtMoney(ALL.spend), fmtInt(ALL.impressions), fmtInt(ALL.clicks), `${((ALL.clicks / ALL.impressions) * 100).toFixed(1)} %`, fmtInt(ALL.leads), fmtUsd2(cplOf(ALL)), fmtInt(ALL.qualified), fmtUsd2(ALL.spend / ALL.qualified)] : [fmtMoney(ALL.spend), fmtInt(ALL.sales), fmtMoney(ALL.sold), fmtMoney(ALL.collected), fmtTimes(ALL.sold / ALL.spend), fmtMoney(ALL.spend / ALL.sales)]

  const headers = measure === 1 ? a.leadHeaders : a.saleHeaders
  // En teléfono: el nombre, y dos columnas con lo que se está midiendo.
  const onPhone = measure === 1 ? [4, 5] : [1, 4]
  const kpis =
    measure === 1
      ? [
          { label: a.leadKpis[0], value: ALL.spend, fmt: 'usd' as const, note: `${d.ads.length} anuncios` },
          { label: a.leadKpis[1], value: ALL.leads, fmt: 'int' as const, note: `${fmtInt(ADS_TOTAL.leads)} con anuncio identificado` },
          { label: a.leadKpis[2], value: cplOf(ALL), fmt: 'usd2' as const, note: `objetivo de $${d.cplTarget}`, good: true },
          { label: a.leadKpis[3], value: ALL.qualified, fmt: 'int' as const, extra: `${Math.round((ALL.qualified / ALL.leads) * 100)} %`, note: `${fmtUsd2(ALL.spend / ALL.qualified)} por calificado` },
        ]
      : [
          { label: a.saleKpis[0], value: ALL.sales, fmt: 'int' as const, note: `${ADS_TOTAL.sales} con anuncio identificado` },
          { label: a.saleKpis[1], value: ALL.sold, fmt: 'usd' as const, note: 'lo vendido' },
          { label: a.saleKpis[2], value: ALL.collected, fmt: 'usd' as const, extra: `${Math.round((ALL.collected / ALL.sold) * 100)} %`, note: 'lo que ya entró', good: true },
          { label: a.saleKpis[3], value: fmtTimes(ALL.sold / ALL.spend), note: 'facturación ÷ inversión' },
        ]

  return (
    <>
      <div key={measure}>
        <KpiGrid cells={kpis} cols="grid-cols-2 sm:grid-cols-4" />
      </div>
      <div className="overflow-x-auto no-scrollbar" style={{ margin: '10px 0 8px' }}>
        <Segmented
          options={a.levels}
          active={a.levels[level]}
          onSelect={o => {
            touch()
            setLevel(a.levels.indexOf(o))
          }}
        />
      </div>
      <DataTable
        key={`${measure}-${level}`}
        cols={[{ label: a.nameHeader[level], left: true }, ...headers.map((label, i) => ({ label, mobile: onPhone.includes(i) }))]}
        rows={[...rows.map(r => [name(r), ...(measure === 1 ? leadRow(r) : saleRow(r))]), [<span style={{ color: onDark.secondary }}>{U.name}</span>, ...unattributed]]}
        foot={[a.total, ...total]}
      />
      <FootNote>{level === 3 ? a.hint : measure === 0 ? a.roasNote : a.unattributedNote}</FootNote>
    </>
  )
}

/** La ficha de un anuncio: su embudo hasta el grupo y lo que vendió. */
function AdFicha({ ad, onClose }: { ad: Ad; onClose: () => void }) {
  const f = d.ficha
  return (
    <SceneDialog title={ad.name} desc={`${ad.tag} · ${ad.link}`} onClose={onClose} footer={<GhostButton onClick={onClose}>{f.close}</GhostButton>}>
      <div style={{ ...small, fontSize: 11, margin: '10px 0 6px' }}>{f.funnelTitle}</div>
      <StepBars steps={[{ label: f.funnel[0], value: ad.clicks }, { label: f.funnel[1], value: ad.leads }, { label: f.funnel[2], value: ad.qualified }, { label: f.funnel[3], value: ad.group }]} />
      <div style={{ height: 10 }} />
      <Lines
        rows={[
          [f.lines[0], fmtMoney(ad.spend)],
          [f.lines[1], fmtUsd2(cplOf(ad))],
          [f.lines[2], fmtInt(ad.sales)],
          [f.lines[3], ad.sales ? fmtMoney(ad.sold) : '—'],
          [f.lines[4], ad.sales ? fmtMoney(ad.collected) : '—'],
          [f.lines[5], fmtTimes(ad.sold / ad.spend)],
        ]}
      />
    </SceneDialog>
  )
}

/* ─────────────────────────── Resultados ─────────────────────────── */

function ResultadosTab() {
  const r = d.resultados
  const days = webinarScene.seguimiento.days
  const best = [...d.ads].sort((a, b) => cplOf(a) - cplOf(b)).slice(0, 2)
  return (
    <>
      <KpiGrid
        cells={[
          { label: r.kpis[0], value: ALL.spend, fmt: 'usd', note: `${d.ads.length} anuncios` },
          { label: r.kpis[1], value: ALL.leads, fmt: 'int', note: `${fmtInt(ADS_TOTAL.leads)} con anuncio identificado` },
          { label: r.kpis[2], value: cplOf(ALL), fmt: 'usd2', note: `objetivo de $${d.cplTarget}`, good: true },
          { label: r.kpis[3], value: ALL.qualified, fmt: 'int', extra: `${Math.round((ALL.qualified / ALL.leads) * 100)} %` },
        ]}
        cols="grid-cols-2 sm:grid-cols-4"
      />
      <div className="grid grid-cols-1 md:grid-cols-2" style={{ gap: 10, marginTop: 12 }}>
        <div>
          <BlockTitle title={r.workingTitle} sub={r.bestTitle} />
          <Reveal className="glass" style={{ borderRadius: 14, padding: '2px 14px' }}>
            {best.map((ad, i) => (
              <div key={ad.id} className="flex items-center justify-between" style={{ gap: 10, padding: '9px 0', borderBottom: `1px solid ${onDark.lineSoft}` }}>
                <span className="min-w-0">
                  <span className="block truncate" style={{ fontSize: 12.5, color: onDark.primary }}>{ad.name}</span>
                  <span className="block" style={{ ...small, fontSize: 10.5 }}>{fmtInt(ad.leads)} registros · {fmtMoney(ad.spend)}</span>
                </span>
                <b style={{ fontSize: 13, color: i === 0 ? tok.good : onDark.primary, fontVariantNumeric: 'tabular-nums' }}>{fmtUsd2(cplOf(ad))}</b>
              </div>
            ))}
            <div style={{ padding: '9px 0 10px' }}>
              <span className="block" style={{ ...small, fontSize: 11 }}>{r.wasteTitle}</span>
              <span className="block" style={{ fontSize: 12, color: onDark.secondary, marginTop: 2 }}>{r.wasteEmpty}</span>
            </div>
          </Reveal>
        </div>
        <div>
          <BlockTitle title={r.funnelTitle} sub="De los anuncios que reconocemos." />
          <StepBars steps={[{ label: r.funnel[0], value: ADS_TOTAL.clicks }, { label: r.funnel[1], value: ADS_TOTAL.leads }, { label: r.funnel[2], value: ADS_TOTAL.qualified }, { label: r.funnel[3], value: ADS_TOTAL.group }]} />
        </div>
      </div>

      <div style={{ height: 12 }} />
      <BlockTitle title={r.daysTitle} sub={d.period} />
      <DataTable
        cols={r.dayHeaders.map((label, i) => ({ label, left: i === 0, mobile: i <= 3 }))}
        rows={days.map((x, i) => {
          const q = r.qualifiedByDay[i]
          return [x.day, fmtMoney(x.spend), fmtInt(x.leads), x.spend === 0 ? dash : fmtUsd2(x.spend / x.leads), fmtInt(q), `${Math.round((q / x.leads) * 100)} %`]
        })}
        foot={[r.total, fmtMoney(ALL.spend), fmtInt(ALL.leads), fmtUsd2(cplOf(ALL)), fmtInt(ALL.qualified), `${Math.round((ALL.qualified / ALL.leads) * 100)} %`]}
      />

      <div style={{ height: 12 }} />
      <BlockTitle title={r.salesTitle} sub="Lo calcula SellNode con tus ventas." />
      <KpiGrid
        cells={[
          { label: r.sales[0], value: ALL.sales, fmt: 'int' },
          { label: r.sales[1], value: ALL.sold, fmt: 'usd' },
          { label: r.sales[2], value: ALL.collected, fmt: 'usd', good: true },
          { label: r.sales[3], value: fmtTimes(ALL.sold / ALL.spend) },
        ]}
        cols="grid-cols-2 sm:grid-cols-4"
        baseDelay={0.1}
      />
    </>
  )
}

/* ─────────────────────────── La escena ─────────────────────────── */

type AdsView = { tab: string; measure: Measure; ficha?: string }

/** El recorrido guiado: las piezas por registros y por ventas, la tabla y el detalle de un anuncio. */
const ADS_STEPS = [2400, 2000, 1800, 2800] as const
const ADS_GUIDE: readonly AdsView[] = [
  { tab: 'Creativos', measure: 1 },
  { tab: 'Creativos', measure: 0 },
  { tab: 'Anuncios', measure: 1 },
  { tab: 'Anuncios', measure: 1, ficha: 'escalar' },
]

export function AnunciosScene({ guided = false, onInteract }: SceneProps) {
  const step = useGuide(ADS_STEPS, guided)
  const [free, setFree] = useState<AdsView>(ADS_GUIDE[0])
  const [ficha, setFicha] = useState<Ad | null>(null)
  const view = guided ? ADS_GUIDE[step] : free
  const go = (next: Partial<AdsView>) => {
    onInteract?.()
    setFree({ ...view, ...next })
  }
  const touch = () => go({ ficha: undefined })
  // En el recorrido guiado la ficha la abre el guion; navegando, quien toca un anuncio.
  const shown = guided ? d.ads.find(a => a.id === view.ficha) : ficha

  return (
    <div className="relative flex flex-col h-full">
      <UnderlineTabs tabs={d.nav} active={view.tab} onSelect={tab => go({ tab })} />
      <div className="flex flex-wrap items-center flex-shrink-0" style={{ gap: '8px 14px', marginBottom: 10 }}>
        <span className="flex items-center" style={{ gap: 8, ...small }}>
          {d.launchLabel} <SelectFace>{d.launch}</SelectFace>
        </span>
        {view.tab !== 'Resultados' && (
          <span className="flex items-center" style={{ gap: 8, ...small }}>
            {d.measureLabel} <Segmented options={d.measures} active={d.measures[view.measure]} onSelect={o => go({ measure: d.measures.indexOf(o) as Measure })} />
          </span>
        )}
        <span className="hidden lg:flex items-center" style={{ gap: 8, ...small }}>
          {d.periodLabel} <SelectFace>{d.period}</SelectFace>
        </span>
      </div>

      <div key={view.tab} className="flex-1 min-h-0 scene-scroll" style={{ overflowY: guided ? 'hidden' : 'auto', paddingBottom: 8 }}>
        {view.tab === 'Creativos' ? (
          <CreativosTab measure={view.measure} touch={touch} />
        ) : view.tab === 'Anuncios' ? (
          <AnunciosTab
            measure={view.measure}
            touch={touch}
            onOpen={ad => {
              touch()
              setFicha(ad)
            }}
          />
        ) : (
          <ResultadosTab />
        )}
      </div>

      {shown && (
        <AdFicha
          ad={shown}
          onClose={() => {
            touch()
            setFicha(null)
          }}
        />
      )}
    </div>
  )
}
