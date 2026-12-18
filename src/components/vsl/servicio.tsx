import { useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { CalendarDays, Check, ClipboardCheck, Copy, MessageSquareQuote, Send, X } from 'lucide-react'

import { servicioView, type Health, type Student } from '../../content/vsl/servicio'
import { motion as mo, onDark, radius, tok } from '../../lib/theme'
import { FORMATS, fmtInt, small, strong, useGuide, type SceneProps } from '../sceneBase'
import { AppHeader, BlockTitle, DataTable, FootNote, KpiGrid, Meter, Reveal, Segmented, SelectFace, UnderlineTabs } from '../SceneKit'

/**
 * Entrega de servicio (estudio del VSL): la salud de cada alumno de los
 * programas vendidos, las sesiones vendidas contra las entregadas y los
 * testimonios autorizados. Datos de ejemplo: content/vsl/servicio.ts.
 */

const d = servicioView
type Tone = 'good' | 'bad' | 'neutral' | 'muted' | 'warn'

const soft = (v: string, pct: number) => `color-mix(in srgb, ${v} ${pct}%, transparent)`
const scrollArea = (guided: boolean): CSSProperties => ({ overflowY: guided ? 'hidden' : 'auto', paddingBottom: 8 })
const dim = (v: ReactNode) => <span style={{ color: onDark.tertiary }}>{v}</span>
const pctOf = (s: Student) => Math.round((s.delivered / s.sold) * 100)

function Tag({ tone, children }: { tone: Tone; children: ReactNode }) {
  const look: Record<Tone, CSSProperties> = {
    good: { color: tok.good, backgroundColor: soft(tok.good, 12), border: `1px solid ${soft(tok.good, 32)}` },
    bad: { color: tok.bad, backgroundColor: soft(tok.bad, 8), border: `1px solid ${soft(tok.bad, 30)}` },
    warn: { color: onDark.primary, backgroundColor: soft(tok.bad, 4), border: `1px dashed ${soft(tok.bad, 45)}` },
    neutral: { color: onDark.primary, backgroundColor: tok.tint2, border: `1px solid ${onDark.line}` },
    muted: { color: onDark.tertiary, border: `1px dashed ${onDark.line}` },
  }
  return <span style={{ display: 'inline-block', padding: '2px 9px', borderRadius: radius.pill, fontSize: 11, whiteSpace: 'nowrap', ...look[tone] }}>{children}</span>
}

const HEALTH_TONE: Record<Health, Tone> = { ok: 'good', risk: 'warn', critical: 'bad' }
const HEALTH_BG: Record<Health, string> = { ok: tok.good, risk: soft(tok.bad, 45), critical: tok.bad }
const HEALTHS: readonly Health[] = ['ok', 'risk', 'critical']

const HealthTag = ({ h }: { h: Health }) => <Tag tone={HEALTH_TONE[h]}>{d.health.labels[h]}</Tag>

const PayTag = ({ s }: { s: Student }) => ('late' in s.pay ? <Tag tone="bad">{d.lateLabel(s.pay.late)}</Tag> : <Tag tone={s.pay.paid === 'Pagado' ? 'good' : 'muted'}>{s.pay.paid}</Tag>)

/** La nota de una encuesta, de 0 a 10: verde desde 8, roja hasta 5. */
function Score({ v, big = false }: { v: number | null; big?: boolean }) {
  if (v === null) return dim('—')
  const c = v >= 8 ? tok.good : v <= 5 ? tok.bad : onDark.primary
  return (
    <span style={{ ...strong, fontSize: big ? 26 : 12.5, color: c }}>
      {v}
      <span style={{ fontSize: big ? 13 : 10.5, fontWeight: 400, color: onDark.tertiary }}> / 10</span>
    </span>
  )
}

/** Una casilla por sesión vendida: las entregadas llenas, las que faltan vacías. */
function SessionDots({ sold, delivered }: { sold: number; delivered: number }) {
  const reduce = useReducedMotion()
  return (
    <div className="grid" style={{ gridTemplateColumns: 'repeat(12, 1fr)', gap: 4 }}>
      {Array.from({ length: sold }, (_, i) => (
        <motion.span
          key={i}
          style={{ height: 14, borderRadius: 3, backgroundColor: i < delivered ? tok.good : tok.tint2, border: i < delivered ? 'none' : `1px solid ${onDark.lineSoft}` }}
          initial={{ opacity: reduce ? 1 : 0, scale: reduce ? 1 : 0.6 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.25, delay: 0.15 + i * 0.025, ease: mo.ease }}
        />
      ))}
    </div>
  )
}

/** Una barra por encuesta, de 0 a 10, con el número de sesión debajo. */
function SurveyBars({ values, first }: { values: readonly number[]; first: number }) {
  const reduce = useReducedMotion()
  const H = 46
  return (
    <div className="flex items-end" style={{ gap: 10 }}>
      {values.map((v, i) => (
        <div key={i} className="flex flex-col items-center" style={{ gap: 3, flex: 1 }}>
          <b style={{ fontSize: 11, color: v >= 8 ? tok.good : v <= 5 ? tok.bad : onDark.primary, fontVariantNumeric: 'tabular-nums' }}>{v}</b>
          <div className="flex items-end w-full" style={{ height: H, borderBottom: `1px solid ${onDark.line}` }}>
            <motion.span
              style={{ width: '100%', borderRadius: '3px 3px 0 0', backgroundColor: v >= 8 ? tok.good : v <= 5 ? tok.bad : tok.bar, display: 'block' }}
              initial={{ height: reduce ? (v / 10) * H : 0 }}
              animate={{ height: (v / 10) * H }}
              transition={{ duration: 0.6, delay: 0.3 + i * 0.07, ease: mo.ease }}
            />
          </div>
          <span style={{ ...small, fontSize: 10 }}>S{first + i}</span>
        </div>
      ))}
    </div>
  )
}

/* ─────────────────────────── La ficha del alumno ─────────────────────────── */

function StudentPanel({ s, onClose }: { s: Student; onClose: () => void }) {
  const t = d.detail
  const box: CSSProperties = { borderRadius: 12, padding: '10px 12px' }
  return (
    <div className="absolute inset-0 flex justify-end" style={{ zIndex: 5, backgroundColor: soft(onDark.primary, 14), borderRadius: 10 }} onClick={onClose}>
      <motion.div
        role="dialog"
        aria-label={s.name}
        onClick={e => e.stopPropagation()}
        className="flex flex-col h-full"
        style={{ width: 'min(540px, 100%)', backgroundColor: tok.page, borderLeft: `1px solid ${onDark.line}`, borderRadius: '14px 10px 10px 14px', boxShadow: `-24px 0 60px -30px ${soft(onDark.primary, 45)}` }}
        initial={{ x: 40, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.35, ease: mo.ease }}
      >
        <div className="flex items-start justify-between" style={{ gap: 12, padding: '16px 18px 10px', borderBottom: `1px solid ${onDark.lineSoft}` }}>
          <div className="min-w-0">
            <div className="flex items-center flex-wrap" style={{ gap: 10 }}>
              <span style={{ ...strong, fontSize: 18 }}>{s.name}</span>
              <HealthTag h={s.health} />
            </div>
            <div style={{ ...small, fontSize: 11.5, marginTop: 2 }}>
              {s.program} · {t.mentor}: {s.mentor}
            </div>
          </div>
          <button type="button" onClick={onClose} aria-label={t.close} className="cursor-pointer" style={{ border: 'none', background: 'none', color: onDark.tertiary, padding: 2 }}>
            <X size={17} strokeWidth={2} />
          </button>
        </div>

        <div className="scene-scroll flex-1 min-h-0" style={{ overflowY: 'auto', padding: '12px 18px 16px' }}>
          <Reveal delay={0.05} className="glass" style={{ ...box, marginBottom: 10, borderLeft: `3px solid ${HEALTH_BG[s.health]}` }}>
            <div style={{ ...small, fontSize: 10.5 }}>{t.why}</div>
            <div style={{ fontSize: 12.5, color: onDark.primary, marginTop: 1 }}>{s.why}</div>
          </Reveal>

          <Reveal delay={0.1} className="glass" style={{ ...box, marginBottom: 10 }}>
            <div className="flex items-baseline justify-between" style={{ gap: 10, marginBottom: 8 }}>
              <span style={{ fontSize: 12.5, fontWeight: 700, color: onDark.primary }}>{t.sessionsTitle}</span>
              <span style={{ ...strong, fontSize: 15 }}>
                {s.delivered} <span style={{ ...small, fontWeight: 400 }}>de {s.sold}</span>
              </span>
            </div>
            <SessionDots sold={s.sold} delivered={s.delivered} />
            <div className="grid grid-cols-3" style={{ gap: 8, marginTop: 9 }}>
              {[
                [t.delivered, s.delivered],
                [t.pending, s.sold - s.delivered],
                [t.noShows, s.noShows],
              ].map(([k, v], i) => (
                <span key={k as string}>
                  <span className="block" style={{ ...small, fontSize: 10.5 }}>{k}</span>
                  <b style={{ fontSize: 13, color: i === 2 && (v as number) > 0 ? tok.bad : onDark.primary, fontVariantNumeric: 'tabular-nums' }}>{v}</b>
                </span>
              ))}
            </div>
          </Reveal>

          <div className="grid grid-cols-2" style={{ gap: 10, marginBottom: 10 }}>
            <Reveal delay={0.16} className="glass" style={box}>
              <div className="flex items-center" style={{ gap: 6, ...small, fontSize: 10.5 }}>
                <ClipboardCheck size={12} strokeWidth={1.8} /> {t.checklist}
              </div>
              <div style={{ ...strong, fontSize: 24, margin: '2px 0 6px', color: s.checklist >= 85 ? tok.good : onDark.primary }}>{s.checklist}%</div>
              <Meter pct={s.checklist} tone={s.checklist >= 85 ? 'good' : 'neutral'} delay={0.25} height={5} />
              <div style={{ ...small, fontSize: 10.5, marginTop: 5 }}>{t.checklistNote}</div>
            </Reveal>
            <Reveal delay={0.2} className="glass" style={box}>
              <div className="flex items-center" style={{ gap: 6, ...small, fontSize: 10.5 }}>
                <MessageSquareQuote size={12} strokeWidth={1.8} /> {t.survey}
              </div>
              {s.lastSurvey ? (
                <>
                  <div style={{ margin: '2px 0 3px' }}>
                    <Score v={s.survey} big />
                  </div>
                  <div style={{ fontSize: 11.5, lineHeight: '16px', color: onDark.secondary }}>«{s.lastSurvey.comment}»</div>
                  <div style={{ ...small, fontSize: 10.5, marginTop: 3 }}>{s.lastSurvey.date}</div>
                </>
              ) : (
                <div style={{ fontSize: 11.5, lineHeight: '16px', color: onDark.secondary, marginTop: 4 }}>{t.noSurvey}</div>
              )}
            </Reveal>
          </div>

          {s.surveys.length > 0 && (
            <Reveal delay={0.23} className="glass" style={{ ...box, marginBottom: 10 }}>
              <div style={{ fontSize: 12.5, fontWeight: 700, color: onDark.primary, marginBottom: 8 }}>{t.surveysTitle}</div>
              <SurveyBars values={s.surveys} first={s.delivered - s.surveys.length + 1} />
            </Reveal>
          )}

          <Reveal delay={0.26} className="glass" style={{ ...box, padding: '8px 12px 4px', marginBottom: 10 }}>
            <div style={{ fontSize: 12.5, fontWeight: 700, color: onDark.primary, marginBottom: 2 }}>{t.tasks}</div>
            {s.tasks.length === 0 ? (
              <div style={{ ...small, fontSize: 11.5, padding: '6px 0 8px' }}>{t.noTasks}</div>
            ) : (
              s.tasks.map((k, i) => (
                <div key={k.title} className="flex items-center justify-between" style={{ gap: 10, padding: '7px 0', borderBottom: i < s.tasks.length - 1 ? `1px solid ${onDark.lineSoft}` : undefined }}>
                  <span style={{ fontSize: 12, color: onDark.primary }}>{k.title}</span>
                  <Tag tone={k.late ? 'bad' : 'muted'}>
                    {k.late ? t.lateTask : t.dueTask} {k.due}
                  </Tag>
                </div>
              ))
            )}
          </Reveal>

          <Reveal delay={0.3} className="flex items-center justify-between" style={{ gap: 10, padding: '4px 2px', fontSize: 12 }}>
            <span style={{ color: onDark.tertiary }}>{t.payment}</span>
            <PayTag s={s} />
          </Reveal>
        </div>
      </motion.div>
    </div>
  )
}

/* ─────────────────────────── Alumnos ─────────────────────────── */

function Alumnos({ filter, onFilter, onOpen }: { filter: Health | 'all'; onFilter: (f: Health | 'all') => void; onOpen: (s: Student) => void }) {
  const h = d.health
  const options = [h.all, ...HEALTHS.map(k => `${h.labels[k]} · ${h.counts[k]}`)]
  const active = filter === 'all' ? h.all : `${h.labels[filter]} · ${h.counts[filter]}`
  const list = d.students.filter(s => filter === 'all' || s.health === filter)
  const total = HEALTHS.reduce((t, k) => t + h.counts[k], 0)
  const reduce = useReducedMotion()
  return (
    <>
      <KpiGrid cells={d.kpis.map(k => ({ ...k, fmt: k.fmt as keyof typeof FORMATS }))} cols="grid-cols-2 sm:grid-cols-5" />
      <div className="flex flex-wrap items-end justify-between" style={{ gap: 10, marginTop: 14, marginBottom: 8 }}>
        <div>
          <div style={{ ...strong, fontSize: 14 }}>{h.title}</div>
          <div style={{ ...small, fontSize: 11 }}>{h.sub}</div>
        </div>
        <div className="max-w-full overflow-x-auto no-scrollbar">
          <Segmented options={options} active={active} onSelect={o => onFilter(o === h.all ? 'all' : HEALTHS[options.indexOf(o) - 1])} />
        </div>
      </div>
      <div className="flex" style={{ height: 8, borderRadius: radius.pill, overflow: 'hidden', gap: 2, marginBottom: 10 }}>
        {HEALTHS.map((k, i) => (
          <motion.span
            key={k}
            style={{ height: '100%', backgroundColor: HEALTH_BG[k], opacity: filter === 'all' || filter === k ? 1 : 0.25, transition: 'opacity .25s' }}
            initial={{ width: reduce ? `${(h.counts[k] / total) * 100}%` : 0 }}
            animate={{ width: `${(h.counts[k] / total) * 100}%` }}
            transition={{ duration: 0.7, delay: 0.2 + i * 0.12, ease: mo.ease }}
          />
        ))}
      </div>
      <DataTable
        key={filter}
        cols={d.headers.map((label, i) => ({ label, left: i <= 1, mobile: [0, 2, 6].includes(i) }))}
        rows={list.map(s => [
          <button type="button" onClick={() => onOpen(s)} className="block text-left cursor-pointer" style={{ background: 'none', border: 'none', padding: 0, color: onDark.primary }} aria-label={`Ver ficha de ${s.name}`}>
            <b className="block" style={{ fontSize: 12.5, textDecoration: 'underline', textDecorationColor: onDark.line, textUnderlineOffset: 3 }}>{s.name}</b>
          </button>,
          <span className="block text-left" style={{ fontSize: 12 }}>{s.program}</span>,
          <span className="inline-flex items-center justify-end" style={{ gap: 8 }}>
            <span className="hidden sm:block" style={{ width: 90 }}>
              <Meter pct={pctOf(s)} tone={s.health === 'ok' ? 'good' : 'neutral'} height={5} />
            </span>
            <b style={{ minWidth: 38, textAlign: 'right' }}>{pctOf(s)} %</b>
          </span>,
          s.next === 'Sin agendar' ? <span style={{ color: tok.bad }}>{s.next}</span> : dim(s.next),
          <Score v={s.survey} />,
          <PayTag s={s} />,
          <HealthTag h={s.health} />,
        ])}
      />
      <FootNote>
        {d.hint} {d.showing}
      </FootNote>
    </>
  )
}

/* ─────────────────────────── Sesiones ─────────────────────────── */

function Sesiones() {
  const x = d.sesiones
  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-3" style={{ gap: 12 }}>
        <div className="lg:col-span-2 min-w-0">
          <BlockTitle title={x.title} sub={x.sub} />
          <DataTable
            cols={x.headers.map((label, i) => ({ label, left: i === 0, mobile: [0, 2, 3].includes(i) }))}
            rows={x.programs.map(p => {
              const pct = Math.round((p.delivered / p.sold) * 100)
              return [
                <b className="block text-left" style={{ fontSize: 12.5 }}>{p.name}</b>,
                fmtInt(p.students),
                fmtInt(p.sold),
                <span className="inline-flex items-center justify-end" style={{ gap: 8 }}>
                  <span className="hidden sm:block" style={{ width: 80 }}>
                    <Meter pct={pct} tone="good" height={5} delay={0.2} />
                  </span>
                  <b style={{ color: tok.good }}>{fmtInt(p.delivered)}</b>
                  <span style={{ ...small, fontSize: 10.5 }}>{pct} %</span>
                </span>,
                fmtInt(p.scheduled),
                <span style={{ color: tok.bad }}>{p.noShows}</span>,
                <b>{fmtInt(p.sold - p.delivered)}</b>,
              ]
            })}
            foot={[
              'Total',
              fmtInt(x.programs.reduce((t, p) => t + p.students, 0)),
              fmtInt(x.programs.reduce((t, p) => t + p.sold, 0)),
              fmtInt(x.programs.reduce((t, p) => t + p.delivered, 0)),
              fmtInt(x.programs.reduce((t, p) => t + p.scheduled, 0)),
              fmtInt(x.programs.reduce((t, p) => t + p.noShows, 0)),
              fmtInt(x.programs.reduce((t, p) => t + p.sold - p.delivered, 0)),
            ]}
          />
        </div>
        <div className="min-w-0">
          <BlockTitle title={x.mentorsTitle} sub={x.foot} />
          <div className="flex flex-col" style={{ gap: 8 }}>
            {x.mentors.map((m, i) => (
              <Reveal key={m.name} delay={0.1 + i * 0.08} className="glass" style={{ borderRadius: 12, padding: '10px 13px' }}>
                <div className="flex items-baseline justify-between" style={{ gap: 8 }}>
                  <b style={{ fontSize: 13 }}>{m.name}</b>
                  <span style={{ ...small, fontSize: 10.5 }}>
                    {m.students} alumnos · {m.sessions} sesiones esta semana
                  </span>
                </div>
                <div className="grid grid-cols-2" style={{ gap: 10, marginTop: 7 }}>
                  <span>
                    <span className="block" style={{ ...small, fontSize: 10.5 }}>{x.mentorHeaders[3]}</span>
                    <b style={{ fontSize: 13 }}>{m.checklist}%</b>
                    <div style={{ marginTop: 4 }}>
                      <Meter pct={m.checklist} tone="good" height={4} delay={0.25} />
                    </div>
                  </span>
                  <span>
                    <span className="block" style={{ ...small, fontSize: 10.5 }}>{x.mentorHeaders[4]}</span>
                    <b style={{ fontSize: 13 }}>{m.survey.toFixed(1)} / 10</b>
                    <div style={{ marginTop: 4 }}>
                      <Meter pct={m.survey * 10} tone="good" height={4} delay={0.3} />
                    </div>
                  </span>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
      <div style={{ height: 14 }} />
      <BlockTitle title={x.recentTitle} sub={x.recentSub} />
      <DataTable
        cols={x.recentHeaders.map((label, i) => ({ label, left: i <= 3, mobile: [1, 4, 6].includes(i) }))}
        rows={x.recent.map(r => [
          dim(r.day),
          <b className="block text-left" style={{ fontSize: 12.5 }}>{r.student}</b>,
          <span className="block text-left" style={{ fontSize: 12 }}>{r.kind}</span>,
          <span className="block text-left">{dim(r.mentor)}</span>,
          <Tag tone={r.state === 'Hecha' ? 'good' : 'bad'}>{r.state}</Tag>,
          r.checklist === null ? dim('—') : <b>{r.checklist}%</b>,
          <Score v={r.survey} />,
        ])}
      />
    </>
  )
}

/* ─────────────────────────── Testimonios ─────────────────────────── */

function Testimonios({ filter, onFilter, touch }: { filter: number; onFilter: (i: number) => void; touch: () => void }) {
  const t = d.testimonios
  const [copied, setCopied] = useState<string | null>(null)
  const list = t.items.filter(x => (filter === 0 ? x.ok : filter === 1 ? !x.ok : true))
  return (
    <>
      <KpiGrid cells={t.kpis.map(k => ({ ...k, fmt: 'fmt' in k ? (k.fmt as keyof typeof FORMATS) : undefined }))} cols="grid-cols-3" />
      <div className="flex flex-wrap items-end justify-between" style={{ gap: 10, marginTop: 14, marginBottom: 10 }}>
        <div>
          <div style={{ ...strong, fontSize: 14 }}>{t.title}</div>
          <div style={{ ...small, fontSize: 11 }}>{t.sub}</div>
        </div>
        <div className="max-w-full overflow-x-auto no-scrollbar">
          <Segmented options={t.filters} active={t.filters[filter]} onSelect={o => onFilter(t.filters.indexOf(o))} />
        </div>
      </div>
      <div key={filter} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3" style={{ gap: 10 }}>
        {list.map((x, i) => (
          <Reveal key={x.name} delay={0.08 * i} className="glass flex flex-col" style={{ borderRadius: 14, padding: '12px 14px' }}>
            <div className="flex items-center justify-between flex-wrap" style={{ gap: 8 }}>
              <Tag tone={x.ok ? 'good' : 'muted'}>
                {x.ok && <Check size={11} strokeWidth={3} style={{ display: 'inline', marginRight: 4, verticalAlign: '-1px' }} />}
                {x.ok ? t.authorized : t.pending}
              </Tag>
              <span style={{ ...small, fontSize: 10.5 }}>
                {x.format} · {x.date}
              </span>
            </div>
            <p style={{ fontSize: 13.5, lineHeight: '20px', color: onDark.primary, margin: '9px 0 10px', letterSpacing: '-0.01em' }}>«{x.quote}»</p>
            <div className="flex items-center justify-between mt-auto" style={{ gap: 10 }}>
              <span className="min-w-0">
                <b className="block" style={{ fontSize: 12.5 }}>{x.name}</b>
                <span className="block" style={{ ...small, fontSize: 10.5 }}>
                  {x.program} · encuesta {x.score} / 10
                </span>
              </span>
              <button
                type="button"
                onClick={() => {
                  touch()
                  setCopied(x.name)
                }}
                className="inline-flex items-center cursor-pointer"
                style={{ gap: 6, padding: '5px 10px', borderRadius: 7, fontSize: 11, fontWeight: 700, color: onDark.primary, backgroundColor: tok.surface, border: `1px solid ${onDark.line}`, whiteSpace: 'nowrap' }}
              >
                {x.ok ? <Copy size={12} strokeWidth={2} /> : <Send size={12} strokeWidth={2} />}
                {copied === x.name ? (x.ok ? t.copied : t.sent) : x.ok ? t.useAction : t.askAction}
              </button>
            </div>
          </Reveal>
        ))}
      </div>
      <FootNote>{t.foot}</FootNote>
    </>
  )
}

/* ─────────────────────────── La escena ─────────────────────────── */

type View = { tab: string; filter: Health | 'all'; open: string | null; tFilter: number }

const STEPS = [3200, 2600, 4800, 3800, 3800] as const
const GUIDE: readonly View[] = [
  { tab: d.tabs[0], filter: 'all', open: null, tFilter: 0 },
  { tab: d.tabs[0], filter: 'risk', open: null, tFilter: 0 },
  { tab: d.tabs[0], filter: 'risk', open: 'diego', tFilter: 0 },
  { tab: d.tabs[1], filter: 'all', open: null, tFilter: 0 },
  { tab: d.tabs[2], filter: 'all', open: null, tFilter: 0 },
]

export function ServicioScene({ guided = false, onInteract }: SceneProps) {
  const step = useGuide(STEPS, guided)
  const [free, setFree] = useState<View>(GUIDE[0])
  const view = guided ? GUIDE[step] : free
  const go = (next: Partial<View>) => {
    onInteract?.()
    setFree({ ...view, ...next })
  }
  const open = d.students.find(s => s.id === view.open)

  return (
    <div className="relative flex flex-col h-full">
      <AppHeader title={d.title} sub={<span className="hidden sm:inline">{d.sub}</span>} right={<SelectFace icon={CalendarDays}>{d.period}</SelectFace>} />
      <UnderlineTabs tabs={d.tabs} active={view.tab} onSelect={tab => go({ tab, open: null })} />
      <div key={view.tab} className="flex-1 min-h-0 scene-scroll" style={scrollArea(guided)}>
        {view.tab === d.tabs[1] ? (
          <Sesiones />
        ) : view.tab === d.tabs[2] ? (
          <Testimonios filter={view.tFilter} onFilter={tFilter => go({ tFilter })} touch={() => go({})} />
        ) : (
          <Alumnos filter={view.filter} onFilter={filter => go({ filter })} onOpen={s => go({ open: s.id })} />
        )}
      </div>
      {open && <StudentPanel s={open} onClose={() => go({ open: null })} />}
    </div>
  )
}
