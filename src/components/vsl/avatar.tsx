import { useState } from 'react'
import type { ReactNode } from 'react'
import { Lightbulb, MessageSquareQuote, Phone } from 'lucide-react'

import { avatar as d } from '../../content/vsl/avatar'
import { onDark, radius, tok } from '../../lib/theme'
import { small, strong, useGuide, type SceneProps } from '../sceneBase'
import { AppHeader, BlockTitle, Count, FootNote, KpiGrid, Meter, Reveal, Segmented } from '../SceneKit'

/**
 * Avatar real: quién llega de verdad a las llamadas, por oferta y por
 * período. Datos: content/vsl/avatar.ts.
 */

type View = { offer: number; period: number }

const STEPS = [3400, 3200, 3400] as const
const GUIDE: readonly View[] = [
  { offer: 0, period: 0 },
  { offer: 1, period: 0 },
  { offer: 0, period: 1 },
]

/** Tarjeta con título: dolores, deseos, objeciones. */
function ListCard({ title, sub, children, delay }: { title: string; sub: string; children: ReactNode; delay: number }) {
  return (
    <Reveal delay={delay} className="glass min-w-0" style={{ borderRadius: 14, padding: '11px 14px 6px' }}>
      <div style={{ ...strong, fontSize: 13.5 }}>{title}</div>
      <div style={{ ...small, fontSize: 10.5, marginBottom: 4 }}>{sub}</div>
      {children}
    </Reveal>
  )
}

/** Un renglón con su barra: el texto, la cifra y lo que mide. */
function BarRow({ label, value, unit, pct, delay, first, quote = false }: { label: string; value: number; unit: string; pct: number; delay: number; first: boolean; quote?: boolean }) {
  return (
    <div style={{ padding: '7px 0 8px', borderTop: `1px solid ${onDark.lineSoft}` }}>
      <div className="flex items-baseline justify-between" style={{ gap: 10, marginBottom: 5 }}>
        <span style={{ fontSize: 12, lineHeight: '16px', color: onDark.primary }}>{quote ? `«${label}»` : label}</span>
        <span style={{ ...strong, fontSize: 13, whiteSpace: 'nowrap' }}>
          <Count to={value} delay={delay} duration={0.8} format={unit === '%' ? n => `${Math.round(n)} %` : undefined} />
          {unit !== '%' && <span style={{ ...small, fontSize: 10.5, fontWeight: 400, marginLeft: 4 }}>{unit}</span>}
        </span>
      </div>
      <Meter pct={pct} delay={delay + 0.05} tone={first ? 'red' : 'neutral'} height={4} />
    </div>
  )
}

/** Distribución en una barra apilada, con su leyenda. */
function Split({ labels, values, delay }: { labels: readonly string[]; values: readonly number[]; delay: number }) {
  const shades = [onDark.primary, onDark.secondary, onDark.faint, tok.tint3]
  return (
    <div>
      <Reveal delay={delay} className="flex overflow-hidden" style={{ height: 8, borderRadius: radius.pill, gap: 2, margin: '7px 0 8px' }}>
        {values.map((v, i) => (
          <span key={labels[i]} style={{ width: `${v}%`, backgroundColor: shades[i], transition: 'width .5s' }} />
        ))}
      </Reveal>
      <div className="flex flex-col" style={{ gap: 3 }}>
        {labels.map((l, i) => (
          <span key={l} className="flex items-center" style={{ gap: 7, fontSize: 11.5, color: onDark.secondary }}>
            <span style={{ width: 7, height: 7, borderRadius: 2, backgroundColor: shades[i], flexShrink: 0 }} />
            <span className="flex-1 truncate">{l}</span>
            <b style={{ color: onDark.primary, fontWeight: i === 0 ? 700 : 400 }}>{values[i]} %</b>
          </span>
        ))}
      </div>
    </div>
  )
}

export function AvatarScene({ guided = false, onInteract }: SceneProps) {
  const step = useGuide(STEPS, guided)
  const [free, setFree] = useState<View>(GUIDE[0])
  const view = guided ? GUIDE[step] : free
  const act = (next: View) => {
    onInteract?.()
    setFree(next)
  }

  const offer = d.offers[view.offer]
  const p = offer.periods[view.period]
  const L = d.labels
  const topObjection = Math.max(...p.objections)
  const cell = { padding: '12px 14px', borderRight: `1px solid ${onDark.lineSoft}`, borderBottom: `1px solid ${onDark.lineSoft}` }

  return (
    <div className="flex flex-col h-full">
      <AppHeader title={d.title} sub={d.sub} />
      <div className="flex flex-wrap items-center justify-between" style={{ gap: 10, marginBottom: 12 }}>
        <div className="flex flex-wrap items-center" style={{ gap: 8 }}>
          <div className="max-w-full overflow-x-auto no-scrollbar">
            <Segmented options={d.offers.map(o => o.name)} active={offer.name} dark onSelect={o => act({ offer: d.offers.findIndex(x => x.name === o), period: view.period })} />
          </div>
          <Segmented options={d.periods} active={d.periods[view.period]} onSelect={o => act({ offer: view.offer, period: d.periods.indexOf(o) })} />
        </div>
        <span className="inline-flex items-center" style={{ gap: 7, padding: '5px 11px', borderRadius: radius.pill, fontSize: 11.5, color: onDark.secondary, backgroundColor: tok.tint2 }}>
          <Phone size={12} strokeWidth={2} />
          <span>
            {d.basedOn[0]}{' '}
            <b style={{ color: onDark.primary }}>
              <Count key={`${view.offer}-${view.period}`} to={p.calls} duration={0.8} />
            </b>{' '}
            {d.basedOn[1]} · {p.range}
          </span>
        </span>
      </div>

      <div key={`${view.offer}-${view.period}`} className="flex-1 min-h-0 scene-scroll" style={{ overflowY: guided ? 'hidden' : 'auto', paddingBottom: 8 }}>
        <div className="glass grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1fr_1fr]" style={{ borderRadius: 14, overflow: 'hidden' }}>
          <Reveal style={cell}>
            <div style={small}>{L.role}</div>
            <div style={{ fontSize: 13.5, lineHeight: '19px', fontWeight: 700, color: onDark.primary, marginTop: 4 }}>{offer.role}</div>
            <div style={{ ...small, marginTop: 10 }}>{L.stage}</div>
            <div style={{ fontSize: 12.5, lineHeight: '18px', color: onDark.primary, marginTop: 3 }}>{offer.stage}</div>
          </Reveal>
          <Reveal delay={0.06} style={cell}>
            <div style={small}>{L.revenue}</div>
            <Split labels={d.revenueRanges} values={p.revenue} delay={0.12} />
          </Reveal>
          <Reveal delay={0.12} style={cell}>
            <div style={small}>{L.source}</div>
            <Split labels={d.sources} values={p.sources} delay={0.18} />
          </Reveal>
          <Reveal delay={0.18} className="flex flex-col" style={{ ...cell, backgroundColor: tok.tint1 }}>
            <div className="flex items-center" style={{ ...small, gap: 6 }}>
              <Lightbulb size={12} strokeWidth={2} /> {L.changed}
            </div>
            <div style={{ fontSize: 12.5, lineHeight: '18px', color: onDark.primary, marginTop: 6 }}>{p.note}</div>
          </Reveal>
        </div>

        <div style={{ height: 12 }} />
        <KpiGrid
          cols="grid-cols-2 sm:grid-cols-4"
          baseDelay={0.08}
          cells={[
            { label: d.kpis.sales, value: p.sales, fmt: 'int', note: d.kpis.salesNote(p.calls) },
            { label: d.kpis.close, value: Math.round((p.sales / p.calls) * 100), fmt: 'pct', note: d.kpis.closeNote },
            { label: d.kpis.sold, value: p.sold, fmt: 'usd', note: d.kpis.soldNote },
            { label: d.kpis.ticket, value: Math.round(p.sold / p.sales), fmt: 'usd', note: d.kpis.ticketNote },
          ]}
        />

        <div className="grid grid-cols-1 md:grid-cols-3" style={{ gap: 12, marginTop: 12 }}>
          <ListCard title={L.pains} sub={L.painsSub} delay={0.1}>
            {offer.pains.map((t, i) => (
              <BarRow key={t} label={t} value={p.pains[i]} unit="%" pct={p.pains[i]} delay={0.15 + i * 0.06} first={i === 0} />
            ))}
          </ListCard>
          <ListCard title={L.desires} sub={L.desiresSub} delay={0.16}>
            {offer.desires.map((t, i) => (
              <BarRow key={t} label={t} value={p.desires[i]} unit="%" pct={p.desires[i]} delay={0.2 + i * 0.06} first={false} />
            ))}
          </ListCard>
          <ListCard title={L.objections} sub={L.objectionsSub} delay={0.22}>
            {d.objections.map((t, i) => (
              <BarRow key={t} label={t} value={p.objections[i]} unit={`de ${p.calls}`} pct={(p.objections[i] / topObjection) * 100} delay={0.26 + i * 0.06} first={p.objections[i] === topObjection} quote />
            ))}
          </ListCard>
        </div>

        <div style={{ height: 12 }} />
        <BlockTitle title={L.phrases} sub={L.phrasesSub} />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4" style={{ gap: 10 }}>
          {offer.phrases.map((t, i) => (
            <Reveal key={t} delay={0.3 + i * 0.07} className="glass flex flex-col" style={{ borderRadius: 12, padding: '10px 12px' }}>
              <MessageSquareQuote size={14} strokeWidth={1.8} color={onDark.faint} />
              <span style={{ fontSize: 12.5, lineHeight: '18px', fontStyle: 'italic', color: onDark.primary, margin: '5px 0 6px', flex: 1 }}>«{t}»</span>
              <span style={{ ...small, fontSize: 10.5 }}>{L.similar(p.phrases[i])}</span>
            </Reveal>
          ))}
        </div>
        <FootNote>{d.foot}</FootNote>
      </div>
    </div>
  )
}
