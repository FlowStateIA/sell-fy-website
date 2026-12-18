import { useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { CalendarDays, Check, Link2 } from 'lucide-react'

import { piezas } from '../../content/vsl/webinar-piezas'
import { color, onDark, radius, tok, type } from '../../lib/theme'
import { FORMATS, fmtInt, fmtMoney, small, strong, useGuide, type SceneProps } from '../sceneBase'
import { AppHeader, BlockTitle, Count, DataTable, FootNote, KpiGrid, Meter, Reveal, RowName, Segmented, UnderlineTabs } from '../SceneKit'

/**
 * Webinars → Piezas (estudio del VSL): lo que SellNode trae de fábrica para un
 * lanzamiento, una pestaña por pieza: el formulario de captura con su
 * calificación, las páginas publicadas con versiones, la asistencia por clase y
 * los links de pago y de agenda atribuidos. El recorrido guiado pasa por las
 * cuatro. Datos: content/vsl/webinar-piezas.ts.
 */

const d = piezas

const goodSoft = `color-mix(in srgb, ${tok.good} 12%, transparent)`
const goodLine = `color-mix(in srgb, ${tok.good} 32%, transparent)`

function Pill({ children, tone = 'neutral' }: { children: ReactNode; tone?: 'neutral' | 'good' | 'ink' }) {
  const look: Record<string, CSSProperties> = {
    neutral: { color: onDark.secondary, backgroundColor: tok.tint2, border: '1px solid transparent' },
    good: { color: tok.good, backgroundColor: goodSoft, border: `1px solid ${goodLine}` },
    ink: { color: tok.page, backgroundColor: onDark.primary, border: '1px solid transparent' },
  }
  return <span style={{ display: 'inline-block', padding: '1px 8px', borderRadius: radius.pill, fontSize: 10.5, whiteSpace: 'nowrap', ...look[tone] }}>{children}</span>
}

const caption: CSSProperties = { ...(type.label as CSSProperties), fontSize: 9.5, color: onDark.tertiary }

/* ─────────────────────────── Formulario de captura ─────────────────────────── */

function FormTab() {
  const f = d.form
  const total = f.questions.reduce((t, q) => t + q.points, 0)
  const allLeads = f.levels.reduce((t, l) => t + l.count, 0)
  return (
    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)]" style={{ gap: 16, gridAutoRows: 'max-content' }}>
      {/* Vista previa del formulario */}
      <div className="min-w-0">
        <div className="flex items-center justify-between" style={{ marginBottom: 8, gap: 10 }}>
          <span style={caption}>{f.previewLabel}</span>
        </div>
        <Reveal className="glass" style={{ borderRadius: 14, padding: '16px 18px 14px' }}>
          <div className="flex items-center" style={{ gap: 10 }}>
            <span className="flex items-center justify-center flex-shrink-0" style={{ width: 32, height: 32, borderRadius: 8, backgroundColor: color.red, color: color.surface, fontSize: 11, fontWeight: 700 }}>
              {f.initials}
            </span>
            <span className="min-w-0">
              <span className="block" style={{ ...small, fontSize: 10.5 }}>{f.org}</span>
              <span className="block" style={{ ...strong, fontSize: 15 }}>{f.heading}</span>
            </span>
          </div>
          <div style={{ ...small, fontSize: 11, margin: '4px 0 10px 42px' }}>{f.sub}</div>
          <div className="grid grid-cols-1 sm:grid-cols-3" style={{ gap: 8 }}>
            {f.fields.map(x => (
              <div key={x.label} className="min-w-0">
                <div style={{ ...small, fontSize: 10.5, marginBottom: 3 }}>{x.label}</div>
                <div className="truncate" style={{ padding: '6px 9px', borderRadius: radius.sm, fontSize: 12, border: `1px solid ${onDark.line}`, backgroundColor: tok.surface, color: onDark.primary }}>
                  {x.value}
                </div>
              </div>
            ))}
          </div>
          {f.questions.map((q, qi) => (
            <Reveal key={q.q} delay={0.1 + qi * 0.07} style={{ marginTop: 11 }}>
              <div style={{ fontSize: 12, color: onDark.primary, marginBottom: 5 }}>
                <span style={{ ...small, fontSize: 10.5, marginRight: 6 }}>{String(qi + 1).padStart(2, '0')}</span>
                {q.q}
              </div>
              <div className="flex flex-wrap" style={{ gap: 5 }}>
                {q.options.map((o, oi) => {
                  const on = oi === q.picked
                  return (
                    <span
                      key={o}
                      className="inline-flex items-center"
                      style={{
                        gap: 5,
                        padding: '4px 9px',
                        borderRadius: 7,
                        fontSize: 11.5,
                        whiteSpace: 'nowrap',
                        fontWeight: on ? 700 : 400,
                        color: on ? onDark.primary : onDark.tertiary,
                        backgroundColor: on ? tok.surface : 'transparent',
                        border: `1px solid ${on ? onDark.primary : onDark.line}`,
                      }}
                    >
                      {on && <Check size={11} strokeWidth={3} />}
                      {o}
                    </span>
                  )
                })}
              </div>
            </Reveal>
          ))}
          <div style={{ marginTop: 14, padding: '9px 0', borderRadius: radius.sm, textAlign: 'center', fontSize: 12.5, fontWeight: 700, color: color.surface, backgroundColor: color.red }}>{f.submit}</div>
          <div style={{ ...small, fontSize: 10.5, marginTop: 8, fontFamily: type.label.fontFamily }}>{f.hidden}</div>
        </Reveal>
      </div>

      {/* La calificación */}
      <div className="min-w-0">
        <BlockTitle title={f.scoringTitle} sub={f.scoringSub} />
        <DataTable
          cols={[{ label: f.headers[0], left: true }, { label: f.headers[1], mobile: false }, { label: f.headers[2] }]}
          rows={f.questions.map(q => [
            <span style={{ whiteSpace: 'normal', fontSize: 12.5 }}>{q.q}</span>,
            <span style={{ color: onDark.secondary }}>{q.options[q.picked]}</span>,
            <span>
              <b>{q.points}</b> <span style={{ ...small, fontSize: 10.5 }}>de {q.max}</span>
            </span>,
          ])}
        />
        <Reveal delay={0.2} className="glass" style={{ borderRadius: 14, padding: '12px 14px', marginTop: 10 }}>
          <div className="flex items-center justify-between flex-wrap" style={{ gap: 10 }}>
            <span className="flex items-baseline" style={{ gap: 8 }}>
              <span style={{ ...small }}>{f.totalLabel}</span>
              <span style={{ ...strong, fontSize: 28, lineHeight: '30px' }}>
                <Count to={total} delay={0.3} duration={1.2} />
              </span>
              <span style={{ ...small }}>de 100</span>
            </span>
            <Pill tone="good">{f.levels[0].label}</Pill>
          </div>
          <div style={{ marginTop: 8 }}>
            <Meter pct={total} delay={0.35} tone="good" height={8} />
          </div>
          <div className="flex flex-wrap" style={{ gap: '4px 14px', marginTop: 7, ...small, fontSize: 11 }}>
            {f.levels.map(l => (
              <span key={l.label}>
                <b style={{ color: onDark.primary }}>{l.label}</b> {l.range}
              </span>
            ))}
          </div>
        </Reveal>
        <Reveal delay={0.3} className="glass" style={{ borderRadius: 14, padding: '12px 14px', marginTop: 10 }}>
          <div style={{ ...strong, fontSize: 13, marginBottom: 8 }}>{f.levelsTitle}</div>
          <div className="flex" style={{ height: 10, borderRadius: radius.pill, overflow: 'hidden', gap: 2 }}>
            {f.levels.map((l, i) => (
              <span key={l.label} style={{ width: `${(l.count / allLeads) * 100}%`, backgroundColor: i === 0 ? tok.good : i === 1 ? tok.bar : tok.tint3 }} />
            ))}
          </div>
          <div className="grid grid-cols-3" style={{ gap: 10, marginTop: 9 }}>
            {f.levels.map((l, i) => (
              <div key={l.label}>
                <div style={{ ...small, fontSize: 10.5 }}>{l.label}</div>
                <div style={{ ...strong, fontSize: 17, color: i === 0 ? tok.good : onDark.primary }}>
                  <Count to={l.count} delay={0.4 + i * 0.06} duration={0.9} />
                </div>
              </div>
            ))}
          </div>
        </Reveal>
        <FootNote>{f.foot}</FootNote>
      </div>
    </div>
  )
}

/* ─────────────────────────── Páginas ─────────────────────────── */

function PagesTab({ touch }: { touch: () => void }) {
  const p = d.pages
  const [sel, setSel] = useState(p.list[0].id)
  const page = p.list.find(x => x.id === sel) ?? p.list[0]
  // Una página en v2 tiene dos versiones: las dos últimas de la lista.
  const versions = p.versions.slice(p.versions.length - Number(page.version.slice(1)))
  return (
    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]" style={{ gap: 16, gridAutoRows: 'max-content' }}>
      <div className="min-w-0">
        <BlockTitle title={p.title} sub={p.sub} />
        <DataTable
          cols={[{ label: p.headers[0], left: true }, { label: p.headers[1], mobile: false }, { label: p.headers[2], mobile: false }, { label: p.headers[3], mobile: false }, { label: p.headers[4] }, { label: p.headers[5] }]}
          rows={p.list.map(x => {
            const on = x.id === page.id
            return [
              <button
                type="button"
                onClick={() => {
                  touch()
                  setSel(x.id)
                }}
                className="cursor-pointer text-left block"
                style={{ background: 'none', border: 'none', padding: 0, whiteSpace: 'normal', color: onDark.primary }}
              >
                <span style={{ fontSize: 12.5, fontWeight: on ? 700 : 400, textDecorationLine: on ? 'none' : 'underline', textDecorationColor: 'var(--line)', textUnderlineOffset: 3 }}>{x.name}</span>
                <span className="block truncate max-w-[150px] sm:max-w-[300px]" style={{ ...small, fontSize: 10.5 }}>
                  {p.domain}
                  {x.path}
                </span>
              </button>,
              <Pill tone="good">{p.published}</Pill>,
              <span style={{ color: onDark.secondary }}>{x.version}</span>,
              fmtInt(x.visits),
              x.leads === null ? <span style={{ color: onDark.tertiary }}>—</span> : fmtInt(x.leads),
              x.leads === null ? <span style={{ color: onDark.tertiary }}>—</span> : <b>{((x.leads / x.visits) * 100).toFixed(1)} %</b>,
            ]
          })}
        />
        <FootNote>{p.foot}</FootNote>
      </div>

      <div key={page.id} className="min-w-0">
        <div style={{ ...caption, marginBottom: 8 }}>{p.previewLabel}</div>
        <Reveal className="glass" style={{ borderRadius: 14, overflow: 'hidden' }}>
          <div className="flex items-center" style={{ gap: 8, padding: '8px 12px', borderBottom: `1px solid ${onDark.lineSoft}`, backgroundColor: tok.tint1 }}>
            <span className="flex flex-shrink-0" style={{ gap: 4 }}>
              {[0, 1, 2].map(i => (
                <span key={i} style={{ width: 7, height: 7, borderRadius: '50%', backgroundColor: tok.tint3 }} />
              ))}
            </span>
            <span className="truncate flex-1 text-center" style={{ fontSize: 10.5, color: onDark.tertiary, fontFamily: type.label.fontFamily }}>
              {p.domain}
              {page.path}
            </span>
          </div>
          <div style={{ padding: '22px 20px 18px', backgroundColor: onDark.primary, color: tok.page }}>
            <div style={{ fontSize: 10.5, opacity: 0.7, fontFamily: type.label.fontFamily, letterSpacing: '0.1em', textTransform: 'uppercase' }}>{d.form.org} · 4 clases en vivo</div>
            <div style={{ fontSize: 22, lineHeight: '26px', letterSpacing: '-0.04em', fontWeight: 700, marginTop: 6 }}>{page.headline}</div>
            <div style={{ fontSize: 12, lineHeight: '17px', opacity: 0.75, marginTop: 6 }}>{page.lead}</div>
          </div>
          <div style={{ padding: '12px 20px 16px' }}>
            {page.leads === null ? (
              <div className="flex items-center" style={{ gap: 8, fontSize: 12.5, color: tok.good }}>
                <Check size={15} strokeWidth={2.6} /> {d.form.sub}
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2" style={{ gap: 6 }}>
                  {['Nombre', 'Correo'].map(x => (
                    <span key={x} style={{ padding: '6px 9px', borderRadius: radius.sm, fontSize: 11.5, border: `1px solid ${onDark.line}`, color: onDark.faint }}>{x}</span>
                  ))}
                </div>
                <div style={{ marginTop: 8, padding: '8px 0', borderRadius: radius.sm, textAlign: 'center', fontSize: 12, fontWeight: 700, color: color.surface, backgroundColor: color.red }}>{p.cta}</div>
              </>
            )}
          </div>
        </Reveal>
        <Reveal delay={0.15} className="glass" style={{ borderRadius: 14, padding: '4px 14px', marginTop: 10 }}>
          <div style={{ ...strong, fontSize: 13, padding: '8px 0 4px' }}>{p.versionsTitle}</div>
          {versions.map((v, i) => (
            <div key={v.v} className="flex items-center justify-between" style={{ gap: 10, padding: '8px 0', borderTop: `1px solid ${onDark.lineSoft}` }}>
              <span className="flex items-baseline min-w-0" style={{ gap: 8 }}>
                <b style={{ fontSize: 12.5, color: onDark.primary }}>{v.v}</b>
                <span className="truncate" style={{ ...small, fontSize: 11 }}>
                  {v.note} · {v.when}
                </span>
              </span>
              {i === 0 ? <Pill tone="good">{p.live}</Pill> : <span style={{ ...small, fontSize: 11, textDecoration: 'underline', textUnderlineOffset: 2 }}>{p.restore}</span>}
            </div>
          ))}
        </Reveal>
      </div>
    </div>
  )
}

/* ─────────────────────────── Asistencia por clase ─────────────────────────── */

function AttendanceTab() {
  const a = d.attendance
  const maxCount = Math.max(...a.counts.map(c => c.value))
  const maxClass = Math.max(...a.classes.map(c => c.attendees))
  return (
    <>
      <BlockTitle title={a.title} sub={a.sub} />
      <KpiGrid cells={a.kpis.map(c => ({ ...c, fmt: c.fmt as keyof typeof FORMATS }))} cols="grid-cols-2 sm:grid-cols-4" baseDelay={0.06} />
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]" style={{ gap: 16, marginTop: 14, gridAutoRows: 'max-content' }}>
        <div className="min-w-0">
          <DataTable
            cols={[{ label: a.headers[0], left: true }, { label: a.headers[1] }, { label: a.headers[2] }, { label: a.headers[3], mobile: false }, { label: a.headers[4], mobile: false }]}
            rows={a.classes.map((c, i) => {
              const pct = (c.attendees / a.registered) * 100
              return [
                <RowName name={c.name} sub={c.when} badge={c.offer ? a.offerLabel : undefined} />,
                <b>{fmtInt(c.attendees)}</b>,
                <span className="inline-flex items-center justify-end" style={{ gap: 8 }}>
                  <span className="hidden sm:inline-block" style={{ width: 90 }}>
                    <Meter pct={(c.attendees / maxClass) * 100} delay={0.15 + i * 0.07} height={5} tone={c.offer ? 'good' : 'neutral'} />
                  </span>
                  {Math.round(pct)} %
                </span>,
                <span style={{ color: onDark.secondary }}>{fmtInt(c.peak)}</span>,
                <span style={{ color: onDark.secondary }}>
                  {c.minutes} min <span style={{ ...small, fontSize: 10.5 }}>de {c.of}</span>
                </span>,
              ]
            })}
          />
          <FootNote>{a.foot}</FootNote>
        </div>
        <Reveal delay={0.15} className="glass" style={{ borderRadius: 14, padding: '12px 14px 6px', alignSelf: 'start' }}>
          <div style={{ ...strong, fontSize: 13 }}>{a.countTitle}</div>
          <div style={{ ...small, fontSize: 11, marginBottom: 6 }}>{a.countSub}</div>
          {a.counts.map((c, i) => (
            <div key={c.label} style={{ padding: '8px 0', borderTop: `1px solid ${onDark.lineSoft}` }}>
              <div className="flex items-baseline justify-between" style={{ marginBottom: 5 }}>
                <span style={{ fontSize: 12.5, color: onDark.primary }}>{c.label}</span>
                <b style={{ fontSize: 13, fontVariantNumeric: 'tabular-nums' }}>
                  <Count to={c.value} delay={0.2 + i * 0.07} duration={0.8} />
                </b>
              </div>
              <Meter pct={(c.value / maxCount) * 100} delay={0.2 + i * 0.07} tone={i === a.counts.length - 1 ? 'good' : 'neutral'} />
            </div>
          ))}
        </Reveal>
      </div>
    </>
  )
}

/* ─────────────────────────── Links de pago y de agenda ─────────────────────────── */

function LinksTab({ touch }: { touch: () => void }) {
  const l = d.links
  const [filter, setFilter] = useState(l.filters[0])
  const rows = filter === l.filters[0] ? l.rows : l.rows.filter(r => r.kind === filter)
  const sum = rows.reduce(
    (t, r) => ({ clicks: t.clicks + r.clicks, booked: t.booked + (r.booked ?? 0), sales: t.sales + (r.sales ?? 0), sold: t.sold + (r.sold ?? 0), collected: t.collected + (r.collected ?? 0) }),
    { clicks: 0, booked: 0, sales: 0, sold: 0, collected: 0 },
  )
  const dash = <span style={{ color: onDark.tertiary }}>—</span>
  return (
    <>
      <KpiGrid cells={l.kpis.map(c => ({ ...c, fmt: c.fmt as keyof typeof FORMATS }))} cols="grid-cols-2 sm:grid-cols-4" baseDelay={0.06} />
      <div className="flex flex-wrap items-end justify-between" style={{ gap: 10, margin: '14px 0 8px' }}>
        <div>
          <div style={{ ...strong, fontSize: 14 }}>{l.title}</div>
          <div style={{ ...small, fontSize: 11 }}>{l.sub}</div>
        </div>
        <Segmented
          options={l.filters}
          active={filter}
          onSelect={o => {
            touch()
            setFilter(o)
          }}
        />
      </div>
      <DataTable
        key={filter}
        cols={[
          { label: l.headers[0], left: true },
          { label: l.headers[1], mobile: false },
          { label: l.headers[2], mobile: false },
          { label: l.headers[3], mobile: false },
          { label: l.headers[4] },
          { label: l.headers[5] },
          { label: l.headers[6], mobile: false },
          { label: l.headers[7], mobile: false },
        ]}
        rows={rows.map(r => [
          <span className="block" style={{ whiteSpace: 'normal' }}>
            <span style={{ fontSize: 12.5, color: onDark.primary }}>{r.name}</span>
            <span className="flex items-center truncate max-w-[150px] sm:max-w-[440px]" style={{ ...small, fontSize: 10.5, gap: 4 }}>
              <Link2 size={10} strokeWidth={1.8} className="flex-shrink-0" /> {r.url}
            </span>
          </span>,
          <Pill tone={r.kind === 'Pago' ? 'ink' : 'neutral'}>{r.kind}</Pill>,
          <span style={{ color: onDark.secondary }}>{r.owner}</span>,
          fmtInt(r.clicks),
          r.booked === null ? dash : <b>{r.booked}</b>,
          r.sales === null ? dash : <b>{r.sales}</b>,
          r.sold === null ? dash : fmtMoney(r.sold),
          r.collected === null ? dash : <span style={{ color: tok.good }}>{fmtMoney(r.collected)}</span>,
        ])}
        foot={[l.total, '', '', fmtInt(sum.clicks), sum.booked ? fmtInt(sum.booked) : '—', sum.sales ? fmtInt(sum.sales) : '—', sum.sold ? fmtMoney(sum.sold) : '—', sum.collected ? fmtMoney(sum.collected) : '—']}
      />
      <FootNote>{l.foot}</FootNote>
    </>
  )
}

/* ─────────────────────────── La escena ─────────────────────────── */

const GUIDE_MS = [3800, 3400, 3400, 3600] as const

export function WebinarPiezasScene({ guided = false, onInteract }: SceneProps) {
  const step = useGuide(GUIDE_MS, guided)
  const [free, setFree] = useState<string>(d.tabs[0])
  const tab = guided ? d.tabs[step] : free
  const touch = () => {
    onInteract?.()
    setFree(tab)
  }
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
        active={tab}
        onSelect={t => {
          onInteract?.()
          setFree(t)
        }}
      />
      <div key={tab} className="flex-1 min-h-0 scene-scroll" style={{ overflowY: guided ? 'hidden' : 'auto', paddingBottom: 8 }}>
        {tab === d.tabs[0] ? <FormTab /> : tab === d.tabs[1] ? <PagesTab touch={touch} /> : tab === d.tabs[2] ? <AttendanceTab /> : <LinksTab touch={touch} />}
      </div>
    </div>
  )
}
