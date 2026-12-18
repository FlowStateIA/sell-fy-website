import { useState } from 'react'
import type { ReactNode } from 'react'
import { ChevronDown, Clock, Quote, Target } from 'lucide-react'

import { CLOSERS, callsBy, patrones as d, type Trio } from '../../content/vsl/patrones'
import { onDark, radius, tok } from '../../lib/theme'
import { small, strong, useGuide, type SceneProps } from '../sceneBase'
import { AppHeader, BlockTitle, Count, FootNote, Meter, Reveal, Segmented, UnderlineTabs } from '../SceneKit'

/**
 * Auditorías, patrones: lo que se repite en las llamadas del equipo (por fase)
 * y las objeciones que repite el lead. Se filtra por closer. Datos:
 * content/vsl/patrones.ts.
 */

/** `who`: -1 es todo el equipo; 0, 1 y 2, cada closer. `open`: el punto de mejora abierto. */
type View = { who: number; open: number | null }

const STEPS = [2600, 3400, 3400, 3400] as const
const GUIDE: readonly View[] = [
  { who: -1, open: null },
  { who: -1, open: 0 },
  { who: -1, open: 1 },
  { who: 2, open: 2 },
]

const FILTERS = [d.all, ...CLOSERS]
const FILTERS_SHORT = [d.allShort, ...CLOSERS]
const sum = (t: Trio) => t[0] + t[1] + t[2]
const pick = (t: Trio, who: number) => (who < 0 ? sum(t) : t[who])
const scoreTone = (n: number) => (n >= 80 ? 'good' : n < 65 ? 'red' : 'neutral') as 'good' | 'red' | 'neutral'
const scoreColor = (n: number) => (n >= 80 ? tok.good : n < 65 ? tok.bad : onDark.primary)

function Card({ children, pad = '4px 14px' }: { children: ReactNode; pad?: string }) {
  return (
    <div className="glass" style={{ borderRadius: 14, padding: pad }}>
      {children}
    </div>
  )
}

function Chip({ children, strongText = false }: { children: ReactNode; strongText?: boolean }) {
  return (
    <span style={{ padding: '1px 8px', borderRadius: 6, fontSize: 10.5, whiteSpace: 'nowrap', color: strongText ? onDark.primary : onDark.secondary, backgroundColor: tok.tint2 }}>{children}</span>
  )
}

export function PatronesScene({ guided = false, onInteract }: SceneProps) {
  const step = useGuide(STEPS, guided)
  const [free, setFree] = useState<View>(GUIDE[0])
  const view = guided ? GUIDE[step] : free
  const act = (next: View) => {
    onInteract?.()
    setFree(next)
  }

  const who = view.who
  const calls = who < 0 ? sum(callsBy) : callsBy[who]
  const score = who < 0 ? d.teamScore : d.scoreBy[who]
  const phaseScore = (p: (typeof d.phases)[number]) => (who < 0 ? p.team : p.by[who])
  const lowest = d.phases.reduce((low, p) => (phaseScore(p) < phaseScore(low) ? p : low), d.phases[0])
  const patterns = d.patterns.map((p, i) => ({ ...p, i, n: pick(p.by, who) })).sort((a, b) => b.n - a.n)
  const objections = d.objections.map(o => ({ ...o, n: pick(o.by, who) }))
  const topObjection = Math.max(...objections.map(o => o.n))

  const kpis: { label: string; value: ReactNode; note: string }[] = [
    { label: d.kpiLabels.calls, value: <Count to={calls} duration={0.8} />, note: who < 0 ? d.callsAll : d.callsOne(CLOSERS[who]) },
    {
      label: d.kpiLabels.score,
      value: (
        <>
          <Count to={score} duration={0.8} />
          <span style={{ fontSize: 13, fontWeight: 400, color: onDark.tertiary, marginLeft: 4 }}>/100</span>
        </>
      ),
      note: who < 0 ? `${d.phases.length} fases por llamada` : d.scoreNote(d.teamScore),
    },
    { label: d.kpiLabels.lowest, value: <span style={{ color: tok.bad }}>{phaseScore(lowest)}</span>, note: lowest.name },
    { label: d.kpiLabels.top, value: <Count to={patterns[0].n} duration={0.8} />, note: patterns[0].title },
  ]

  return (
    <div className="flex flex-col h-full">
      <AppHeader
        title={d.title}
        sub={d.sub}
        right={
          <div className="hidden md:block">
            <Segmented options={FILTERS} active={FILTERS[who + 1]} onSelect={o => act({ who: FILTERS.indexOf(o) - 1, open: view.open })} />
          </div>
        }
      />
      <UnderlineTabs tabs={d.tabs} active={d.activeTab} />
      <div className="md:hidden max-w-full overflow-x-auto no-scrollbar" style={{ marginBottom: 10 }}>
        <Segmented options={FILTERS_SHORT} active={FILTERS_SHORT[who + 1]} onSelect={o => act({ who: FILTERS_SHORT.indexOf(o) - 1, open: view.open })} />
      </div>

      <div key={who} className="flex-1 min-h-0 scene-scroll" style={{ overflowY: guided ? 'hidden' : 'auto', paddingBottom: 8 }}>
        <div className="glass grid grid-cols-2 sm:grid-cols-4" style={{ borderRadius: 14, overflow: 'hidden' }}>
          {kpis.map((k, i) => (
            <Reveal key={k.label} delay={i * 0.06} className="min-w-0" style={{ padding: '11px 14px 10px', borderRight: `1px solid ${onDark.lineSoft}`, borderBottom: `1px solid ${onDark.lineSoft}` }}>
              <span style={small}>{k.label}</span>
              <div style={{ ...strong, fontSize: 22, margin: '3px 0 2px' }}>{k.value}</div>
              <div className="truncate" style={{ ...small, fontSize: 11 }}>{k.note}</div>
            </Reveal>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1.5fr_1fr]" style={{ gap: 14, marginTop: 14 }}>
          <div className="min-w-0">
            <BlockTitle title={d.teamTitle} sub={d.teamSub} />
            <Card pad="0">
              {patterns.map((p, row) => {
                const open = view.open === p.i
                const share = (p.n / calls) * 100
                return (
                  <Reveal key={p.title} delay={0.05 * row} style={{ borderBottom: row < patterns.length - 1 ? `1px solid ${onDark.lineSoft}` : undefined }}>
                    <button
                      type="button"
                      aria-expanded={open}
                      onClick={() => act({ who, open: open ? null : p.i })}
                      className="block w-full text-left cursor-pointer"
                      style={{ padding: '10px 14px 10px', background: open ? tok.tint1 : 'none', border: 'none', color: onDark.primary }}
                    >
                      <span className="flex items-center" style={{ gap: 9 }}>
                        <span style={{ ...small, fontSize: 10.5, width: 16, flexShrink: 0 }}>{String(row + 1).padStart(2, '0')}</span>
                        <span className="min-w-0" style={{ fontSize: 12.5, fontWeight: 700 }}>{p.title}</span>
                        <span className="hidden sm:inline">
                          <Chip>{p.phase}</Chip>
                        </span>
                        <span className="flex-1" />
                        <span style={{ ...strong, fontSize: 14, whiteSpace: 'nowrap' }}>
                          {p.n}
                          <span style={{ ...small, fontWeight: 400, marginLeft: 5 }}>{d.inCalls}</span>
                        </span>
                        <ChevronDown size={13} strokeWidth={2} color={onDark.tertiary} style={{ flexShrink: 0, transform: open ? 'rotate(180deg)' : undefined, transition: 'transform .2s' }} />
                      </span>
                      <span className="flex flex-wrap sm:flex-nowrap items-center" style={{ gap: '4px 12px', margin: '7px 0 0 25px' }}>
                        <span className="flex-1 flex items-center" style={{ gap: 10, minWidth: 160 }}>
                          <span className="flex-1">
                            <Meter pct={(p.n / patterns[0].n) * 100} delay={0.12 + row * 0.05} tone={row === 0 ? 'red' : 'neutral'} height={5} />
                          </span>
                          <span style={{ ...small, fontSize: 10.5, width: 30, textAlign: 'right' }}>{Math.round(share)} %</span>
                        </span>
                        <span style={{ ...small, fontSize: 11, whiteSpace: 'nowrap' }}>
                          {who < 0 ? CLOSERS.map((c, ci) => `${c} ${p.by[ci]}`).join(' · ') : d.ofCalls(p.n, calls)}
                        </span>
                      </span>
                      {open && (
                        <span className="grid grid-cols-1 sm:grid-cols-2" style={{ gap: 10, margin: '9px 0 2px 25px' }}>
                          <span className="block" style={{ padding: '8px 10px', borderRadius: radius.sm, backgroundColor: tok.surface, border: `1px solid ${onDark.lineSoft}` }}>
                            <span className="flex items-center" style={{ ...small, fontSize: 10.5, gap: 5 }}>
                              <Quote size={11} strokeWidth={2} /> {d.exampleLabel}
                            </span>
                            <span className="block" style={{ fontSize: 12, lineHeight: '17px', fontStyle: 'italic', color: onDark.secondary, margin: '4px 0' }}>«{p.example.quote}»</span>
                            <span className="flex items-center" style={{ ...small, fontSize: 10.5, gap: 5 }}>
                              <Clock size={11} strokeWidth={2} /> {p.example.client} · {p.example.closer} · {p.example.at}
                            </span>
                          </span>
                          <span className="block" style={{ padding: '8px 10px', borderRadius: radius.sm, backgroundColor: tok.surface, border: `1px solid ${onDark.lineSoft}` }}>
                            <span className="flex items-center" style={{ ...small, fontSize: 10.5, gap: 5 }}>
                              <Target size={11} strokeWidth={2} /> {d.practiceLabel}
                            </span>
                            <span className="block" style={{ fontSize: 12, lineHeight: '17px', color: onDark.primary, marginTop: 4 }}>{p.practice}</span>
                          </span>
                        </span>
                      )}
                    </button>
                  </Reveal>
                )
              })}
            </Card>
            <FootNote>
              {d.openHint} {d.foot}
            </FootNote>
          </div>

          <div className="min-w-0 flex flex-col" style={{ gap: 14 }}>
            <div>
              <BlockTitle title={d.leadTitle} sub={d.leadSub} />
              <Card>
                {objections.map((o, i) => (
                  <Reveal key={o.quote} delay={0.06 * i} style={{ padding: '8px 0', borderBottom: i < objections.length - 1 ? `1px solid ${onDark.lineSoft}` : undefined }}>
                    <div className="flex items-baseline justify-between" style={{ gap: 10, marginBottom: 6 }}>
                      <span style={{ fontSize: 12.5, color: onDark.primary }}>«{o.quote}»</span>
                      <span style={{ ...strong, fontSize: 14, whiteSpace: 'nowrap' }}>
                        <Count to={o.n} delay={0.1 + 0.06 * i} duration={0.8} />
                        <span style={{ ...small, fontWeight: 400, marginLeft: 6 }}>de {calls}</span>
                      </span>
                    </div>
                    <div className="flex items-center" style={{ gap: 12 }}>
                      <span className="flex-1">
                        <Meter pct={(o.n / topObjection) * 100} delay={0.12 + 0.06 * i} tone={i === 0 ? 'red' : 'neutral'} height={5} />
                      </span>
                      {who < 0 && <span style={{ ...small, fontSize: 10.5, lineHeight: '10px', whiteSpace: 'nowrap' }}>{d.closedWhen(o.closed, o.n)}</span>}
                    </div>
                  </Reveal>
                ))}
              </Card>
            </div>
            <div>
              <BlockTitle title={d.phasesTitle} sub={d.phasesSub} />
              <Card pad="6px 14px">
                {d.phases.map((p, i) => {
                  const v = phaseScore(p)
                  return (
                    <Reveal key={p.name} delay={0.05 * i} className="grid items-center" style={{ gridTemplateColumns: 'minmax(0, 150px) 1fr 28px', gap: 10, padding: '4px 0' }}>
                      <span className="truncate" style={{ fontSize: 12, color: onDark.primary, fontWeight: p === lowest ? 700 : 400 }}>{p.name}</span>
                      <Meter pct={v} delay={0.1 + 0.05 * i} tone={scoreTone(v)} height={5} />
                      <b style={{ fontSize: 12.5, textAlign: 'right', color: scoreColor(v) }}>{v}</b>
                    </Reveal>
                  )
                })}
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
