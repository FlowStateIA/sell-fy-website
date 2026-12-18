import { useEffect, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { CalendarDays, CalendarPlus, Check, Link2, Timer, UserRound, Users } from 'lucide-react'

import type { HeroModuleId } from '../content/home'
import { agendaScene, commandScene, webinarScene } from '../content/modulePanels'
import { color, onDark, radius, tok, type } from '../lib/theme'
import { StripeLogo } from './BrandLogos'
import { BRAND_IMAGES } from './brandLogoMaps'
import { AnunciosScene } from './AdsScenes'
import { CobrosScene, ComisionesScene, FinanceScene } from './FinanceScenes'
import { WindowChrome } from './demoKit'
import { AgendaFormTab, AgendaNoticesTab, AgendaShareTab, AgendaTeamTab, AuditoriasScene, EquipoScene, LlamadasScene } from './SalesScenes'
import { FORMATS, cumulative, fmtInt, fmtMoney, fmtPct, fmtTimes, fmtUsd2, small, strong, useGuide, usePhase, type SceneProps } from './sceneBase'
import {
  AppHeader,
  AreaChart,
  BlockTitle,
  Count,
  DataTable,
  Delta,
  FootNote,
  KpiGrid,
  Meter,
  OutlineButton,
  Reveal,
  RowName,
  Segmented,
  StepBars,
  UnderlineTabs,
} from './SceneKit'

/**
 * Las escenas animadas del hero: una por módulo. Son recreaciones de las
 * pantallas de la app (mismo orden, mismos rótulos, misma forma) con datos
 * inventados, no capturas: las capturas reales traen datos de clientes y este
 * sitio es público. Datos y notas de consistencia: content/modulePanels.ts.
 *
 *   Agendas  → Calend-Fy: el editor del evento, navegable por sus pestañas
 *   Llamadas, Auditorías y Equipo → SalesScenes.tsx (solo en la página Ventas HT)
 *   CRM alto ticket → Command Center
 *   Webinars → la ficha del lanzamiento, navegable: Tablero (por secciones) y Seguimiento
 *   Anuncios → Atribución, navegable: Anuncios, Creativos y Resultados (AdsScenes.tsx)
 *   Finanzas → la pantalla Finanzas, navegable; Cobros y Comisiones (FinanceScenes.tsx)
 *
 * La ventana es siempre de la app clara (data-tone="light"), sobre el marfil de
 * la app con tarjetas blancas. Al entrar, las cifras suben, las curvas se
 * dibujan y llega un aviso. Con «reducir movimiento» todo sale ya en su valor.
 */

/* ─────────────────────────── CRM alto ticket · Command Center ─────────────────────────── */

function ProcessorLogo({ id }: { id: 'whop' | 'skool' | 'hotmart' | 'stripe' | 'otros' }) {
  const shell: CSSProperties = {
    width: 28,
    height: 28,
    borderRadius: '50%',
    border: `1px solid ${onDark.line}`,
    backgroundColor: tok.surface,
    flexShrink: 0,
  }
  if (id === 'stripe') {
    return (
      <span className="flex items-center justify-center" style={shell}>
        <StripeLogo size={18} />
      </span>
    )
  }
  if (id === 'otros') {
    return (
      <span className="flex items-center justify-center" style={{ ...shell, borderStyle: 'dashed', color: onDark.tertiary, fontSize: 14 }}>
        +
      </span>
    )
  }
  const src = id === 'whop' ? BRAND_IMAGES.Whop : id === 'skool' ? BRAND_IMAGES.Skool : BRAND_IMAGES.Hotmart
  return (
    <span className="flex items-center justify-center" style={shell}>
      <img src={src} alt="" width={18} height={18} style={{ width: 18, height: 18, objectFit: 'contain', borderRadius: 4 }} />
    </span>
  )
}

function CommandScene({ guided = false, onInteract }: SceneProps) {
  const [period, setPeriod] = useState(0)
  // El recorrido guiado muestra siempre «Este mes»; el otro período es para quien navega.
  const current = guided ? 0 : period
  const d = current === 0 ? commandScene : { ...commandScene, ...commandScene.previous }
  const cum = cumulative(d.daily)
  return (
    <div className="flex flex-col h-full">
      <AppHeader
        title={d.title}
        sub={d.org}
        right={
          <div className="flex items-center" style={{ gap: 4 }}>
            <Segmented
              options={d.periods}
              active={d.periods[current]}
              onSelect={o => {
                onInteract?.()
                setPeriod(d.periods.indexOf(o))
              }}
            />
            <span className="hidden lg:inline-flex"><OutlineButton icon={CalendarPlus}>{d.actions[0]}</OutlineButton></span>
            <span className="hidden lg:inline-flex"><OutlineButton icon={Users}>{d.actions[1]}</OutlineButton></span>
          </div>
        }
      />
      <div key={current} className="flex-1 min-h-0 scene-scroll grid grid-cols-1 md:grid-cols-[1.75fr_1fr]" style={{ gap: 14, alignContent: 'start', overflowY: guided ? 'hidden' : 'auto', paddingBottom: 8 }}>
        {/* El período: cifras, caja acumulada y cuotas por cobrar */}
        <div className="glass" style={{ borderRadius: 14, overflow: 'hidden' }}>
          <div className="grid grid-cols-2 sm:grid-cols-4">
            {d.stats.map((s, i) => (
              <Reveal
                key={s.label}
                delay={0.05 + i * 0.07}
                style={{ padding: '12px 14px 11px', borderRight: i < 3 ? `1px solid ${onDark.lineSoft}` : undefined, borderBottom: `1px solid ${onDark.lineSoft}` }}
              >
                <div style={small}>{s.label}</div>
                <div style={{ ...strong, fontSize: 22, margin: '3px 0 5px' }}>
                  <Count to={s.value} format={'money' in s && s.money ? fmtMoney : 'pct' in s && s.pct ? fmtPct : fmtInt} delay={0.15 + i * 0.07} duration={1} />
                </div>
                <Delta note={i === 0 ? d.deltaNote : undefined}>{s.delta}</Delta>
              </Reveal>
            ))}
          </div>

          <div style={{ padding: '12px 14px 4px' }}>
            <div className="flex items-start justify-between" style={{ gap: 10 }}>
              <div>
                <div style={{ ...strong, fontSize: 28, lineHeight: '30px' }}>
                  <Count to={d.cash} format={fmtMoney} delay={0.35} duration={1.4} />
                </div>
                <div style={{ ...small, marginTop: 2 }}>{d.cashLabel}</div>
              </div>
              <Delta note={d.deltaNote}>{d.cashDelta}</Delta>
            </div>
            <div style={{ marginTop: 6 }}>
              <AreaChart
                values={cum}
                yMax={60000}
                yTicks={[0, 15000, 30000, 45000, 60000]}
                fmtTick={n => (n === 0 ? '0' : `${n / 1000}k`)}
                xLabels={d.xLabels}
                stroke={onDark.primary}
                gradientId="cc-cash"
                delay={0.45}
                height={118}
              />
            </div>
          </div>

          <div className="flex items-center" style={{ gap: 18, padding: '10px 14px 12px', borderTop: `1px solid ${onDark.lineSoft}` }}>
            <div className="flex-shrink-0">
              <div style={small}>{d.receivableLabel}</div>
              <div style={{ ...strong, fontSize: 20 }}>
                <Count to={d.receivable} format={fmtMoney} delay={0.9} duration={0.9} />
              </div>
            </div>
            <div className="flex-1 min-w-0">
              <Meter pct={d.collectedPct} tone="good" delay={1.0} height={7} />
              <div className="flex" style={{ gap: 14, ...small, fontSize: 11, marginTop: 5 }}>
                <span>
                  <Dot color={tok.good} /> Cobrado <b style={{ color: onDark.primary }}>{d.collectedPct}%</b>
                </span>
                <span>
                  <Dot color={onDark.faint} /> Por cobrar <b style={{ color: onDark.primary }}>{100 - d.collectedPct}%</b>
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Procesadores y ranking */}
        <div className="hidden md:flex flex-col" style={{ gap: 12 }}>
          <div className="glass" style={{ borderRadius: 14, overflow: 'hidden' }}>
            <div className="flex items-baseline justify-between" style={{ padding: '11px 14px', borderBottom: `1px solid ${onDark.lineSoft}` }}>
              <span style={{ ...strong, fontSize: 13 }}>{d.processorsTitle}</span>
              <span style={{ ...small, fontSize: 11 }}>{d.processorsNote}</span>
            </div>
            {d.processors.map((p, i) => (
              <Reveal
                key={p.id}
                delay={0.3 + i * 0.09}
                className="flex items-center"
                style={{ gap: 10, padding: '7px 14px', borderBottom: `1px solid ${onDark.lineSoft}` }}
              >
                <ProcessorLogo id={p.id} />
                <span className="flex-1 min-w-0">
                  <span className="block" style={{ fontSize: 12.5, color: onDark.primary }}>{p.name}</span>
                  <span className="block" style={{ ...small, fontSize: 10.5 }}>
                    <Dot color={p.value > 0 ? tok.good : onDark.faint} /> {p.sub}
                  </span>
                </span>
                <span style={{ ...strong, fontSize: 13, color: p.value > 0 ? onDark.primary : onDark.tertiary }}>
                  <Count to={p.value} format={fmtMoney} delay={0.4 + i * 0.09} duration={0.8} />
                </span>
              </Reveal>
            ))}
            <div style={{ padding: '8px 14px 9px' }}>
              {[d.byProcessors, d.totalCollected].map(r => (
                <div key={r.label} className="flex justify-between" style={{ ...small, fontSize: 11.5, padding: '1px 0' }}>
                  <span>{r.label}</span>
                  <span style={{ color: onDark.primary }}>{fmtMoney(r.value)}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="glass" style={{ borderRadius: 14, overflow: 'hidden' }}>
            <div className="flex items-baseline justify-between" style={{ padding: '10px 14px' }}>
              <span style={{ ...strong, fontSize: 13 }}>{d.rankingTitle}</span>
              <span style={{ ...small, fontSize: 10.5 }}>{d.rankingNote}</span>
            </div>
            {/* En el recorrido guiado cabe el primero; navegando se ve el ranking entero. */}
            {d.ranking.slice(0, guided ? 1 : d.ranking.length).map((r, i) => (
              <Reveal key={r.name} delay={1.0 + i * 0.1} className="flex items-center" style={{ gap: 10, padding: '7px 14px 11px', borderTop: `1px solid ${onDark.lineSoft}` }}>
                <span style={{ ...small, width: 10 }}>{i + 1}</span>
                <span
                  className="flex items-center justify-center"
                  style={{ width: 30, height: 30, borderRadius: '50%', backgroundColor: tok.tint2, fontSize: 11, fontWeight: 700, color: onDark.secondary }}
                >
                  {r.initials}
                </span>
                <span className="flex-1">
                  <span className="block" style={{ fontSize: 12.5, color: onDark.primary }}>{r.name}</span>
                  <span className="block" style={{ ...small, fontSize: 10.5 }}>{r.sub}</span>
                </span>
                <span className="text-right">
                  <span className="block" style={{ ...strong, fontSize: 13 }}>{fmtMoney(r.value)}</span>
                  <span className="block" style={{ ...small, fontSize: 10 }}>de {fmtMoney(r.of)}</span>
                </span>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function Dot({ color: c }: { color: string }) {
  return <span style={{ display: 'inline-block', width: 6, height: 6, borderRadius: '50%', backgroundColor: c, marginRight: 3, verticalAlign: 'middle' }} />
}

/* ─────────────────────────── Webinars · ficha navegable ─────────────────────────── */

/** El recorrido guiado: qué se ve en cada paso. Dura lo que una pestaña del hero. */
const WEBINAR_GUIDE = [
  { tab: 'Tablero', section: 'Captación' },
  { tab: 'Tablero', section: 'Ángulos' },
  { tab: 'Tablero', section: 'Clases' },
  { tab: 'Tablero', section: 'Ventas' },
  { tab: 'Seguimiento', section: 'Captación' },
] as const
const WEBINAR_STEP_MS = 2200

function WebinarScene({ guided = false, onInteract }: SceneProps) {
  const d = webinarScene
  const [step, setStep] = useState(0)
  const [free, setFree] = useState<{ tab: string; section: string }>({ tab: 'Tablero', section: 'Captación' })
  const [scope, setScope] = useState(0)
  const [allDays, setAllDays] = useState(false)

  useEffect(() => {
    if (!guided) return
    const id = setInterval(() => setStep(s => (s + 1) % WEBINAR_GUIDE.length), WEBINAR_STEP_MS)
    return () => clearInterval(id)
  }, [guided])

  const view = guided ? WEBINAR_GUIDE[step] : free
  const go = (next: Partial<{ tab: string; section: string }>) => {
    onInteract?.()
    setFree({ tab: view.tab, section: view.section, ...next })
  }

  const body = () => {
    if (view.tab === 'Seguimiento') return <WebinarSeguimiento />
    if (view.tab === 'Resumen') return <WebinarResumen />
    if (view.tab === 'Plan') return <WebinarPlan />
    if (view.tab === 'Resultados') return <WebinarResultados onInteract={onInteract} />
    switch (view.section) {
      case 'Ángulos': {
        const a = d.angulos
        const total = a.rows.reduce((t, r) => ({ spend: t.spend + (r.spend ?? 0), leads: t.leads + r.leads, qualified: t.qualified + r.qualified }), { spend: 0, leads: 0, qualified: 0 })
        const cpl = (spend: number | null, leads: number) =>
          spend === null ? '—' : <span style={{ color: spend / leads > a.cplTarget ? tok.bad : undefined }}>{fmtUsd2(spend / leads)}</span>
        return (
          <>
            <BlockTitle title={a.title} sub={a.sub} />
            <DataTable
              cols={[{ label: a.headers[0], left: true }, { label: a.headers[1], mobile: false }, { label: a.headers[2] }, { label: a.headers[3] }, { label: a.headers[4], mobile: false }, { label: a.headers[5], mobile: false }]}
              rows={a.rows.map(r => [
                <RowName name={r.name} sub={r.site} />,
                r.spend === null ? '—' : fmtMoney(r.spend),
                <>
                  {fmtInt(r.leads)} <span style={{ ...small, fontSize: 10.5 }}>{Math.round((r.leads / total.leads) * 100)} %</span>
                </>,
                cpl(r.spend, r.leads),
                fmtInt(r.qualified),
                r.spend === null ? '—' : fmtUsd2(r.spend / r.qualified),
              ])}
              foot={[a.total, fmtMoney(total.spend), fmtInt(total.leads), fmtUsd2(total.spend / total.leads), fmtInt(total.qualified), fmtUsd2(total.spend / total.qualified)]}
            />
          </>
        )
      }
      case 'Encuesta':
        return (
          <>
            <BlockTitle title={d.encuesta.title} sub={d.encuesta.sub} />
            <StepBars steps={d.encuesta.steps} />
          </>
        )
      case 'WhatsApp':
        return (
          <>
            <BlockTitle title={d.whatsapp.title} sub={d.whatsapp.sub} />
            <StepBars steps={d.whatsapp.steps} />
            <FootNote>{d.whatsapp.foot}</FootNote>
          </>
        )
      case 'Correo':
        return (
          <>
            <BlockTitle title={d.correo.title} sub={d.correo.sub} />
            <KpiGrid cells={d.correo.cells.map(c => ({ ...c, fmt: c.fmt as keyof typeof FORMATS }))} cols="grid-cols-2 sm:grid-cols-4" baseDelay={0.08} />
          </>
        )
      case 'Clases': {
        const c = d.clases
        const registered = d.captacion.cells[0][2].value
        return (
          <>
            <BlockTitle title={c.title} sub={c.sub} />
            <DataTable
              cols={[{ label: c.headers[0], left: true }, { label: c.headers[1] }, { label: c.headers[2] }, { label: c.headers[3], mobile: false }]}
              rows={c.rows.map(r => [
                <RowName name={r.name} sub={r.when} badge={r.offer ? c.offerLabel : undefined} />,
                fmtInt(r.attendees),
                <b>{Math.round((r.attendees / registered) * 100)} %</b>,
                <span style={{ color: onDark.tertiary }}>{fmtInt(r.peak)}</span>,
              ])}
            />
            <FootNote>{c.foot}</FootNote>
          </>
        )
      }
      case 'Ventas': {
        const v = d.ventas
        const spendDays = d.seguimiento.days.filter(x => x.spend > 0)
        const invested = spendDays.reduce((t, x) => t + x.spend, 0)
        const days = [
          ...(allDays ? spendDays.map(x => ({ day: x.day, sales: 0, sold: 0, collected: 0, spend: x.spend as number | null })) : []),
          ...v.days.map(x => ({ ...x, spend: null as number | null })),
        ]
        // Acumulados hasta cada día. Sin los días de pauta a la vista, la inversión ya está toda hecha.
        const soldCum = cumulative(days.map(x => x.sold))
        const spendCum = allDays ? cumulative(days.map(x => x.spend ?? 0)) : days.map(() => invested)
        const sum = v.days.reduce((t, x) => ({ sales: t.sales + x.sales, sold: t.sold + x.sold, collected: t.collected + x.collected }), { sales: 0, sold: 0, collected: 0 })
        return (
          <>
            <BlockTitle title={v.title} sub={v.sub} />
            <KpiGrid
              cells={[...v.cells.map(c => ({ ...c, fmt: c.fmt as keyof typeof FORMATS })), { label: v.roas.label, value: v.roas.value, note: v.roas.note }]}
              cols="grid-cols-2 sm:grid-cols-5"
              baseDelay={0.08}
            />
            <div style={{ height: 8 }} />
            <DataTable
              cols={[{ label: v.headers[0], left: true }, { label: v.headers[1] }, { label: v.headers[2] }, { label: v.headers[3] }, { label: v.headers[4], mobile: false }, { label: v.headers[5], mobile: false }]}
              rows={days.map((x, i) => {
                const dim = x.sales === 0 ? { color: onDark.tertiary } : undefined
                return [
                  x.day,
                  <span style={dim}>{fmtInt(x.sales)}</span>,
                  <span style={dim}>{x.sales === 0 ? '—' : fmtMoney(x.sold)}</span>,
                  <span style={{ color: onDark.tertiary }}>{x.sales === 0 ? '—' : fmtMoney(x.collected)}</span>,
                  <span style={{ color: onDark.tertiary }}>{x.spend === null ? '—' : fmtMoney(x.spend)}</span>,
                  <b>{fmtTimes(soldCum[i] / spendCum[i])}</b>,
                ]
              })}
              foot={[v.total, fmtInt(sum.sales), fmtMoney(sum.sold), fmtMoney(sum.collected), fmtMoney(invested), fmtTimes(sum.sold / invested)]}
            />
            <button
              type="button"
              onClick={() => {
                onInteract?.()
                setFree({ tab: 'Tablero', section: 'Ventas' })
                setAllDays(x => !x)
              }}
              className="cursor-pointer"
              style={{ ...small, fontSize: 11, marginTop: 8, textDecoration: 'underline', textUnderlineOffset: 2, background: 'none', border: 'none', padding: 0 }}
            >
              {allDays ? v.showSales : v.showAll}
            </button>
            <FootNote>{v.foot}</FootNote>
          </>
        )
      }
      default: {
        const c = d.captacion
        return (
          <>
            <BlockTitle title={c.title} sub={c.sub} />
            <KpiGrid cells={c.cells[scope].map((x, i) => ({ ...x, fmt: x.fmt as keyof typeof FORMATS, info: i % 2 === 0 }))} cols="grid-cols-2 sm:grid-cols-3" baseDelay={0.08} />
          </>
        )
      }
    }
  }

  return (
    <div className="flex flex-col h-full">
      <AppHeader
        title={d.title}
        badge={
          <span style={{ fontSize: 11, padding: '2px 9px', borderRadius: 6, whiteSpace: 'nowrap', flexShrink: 0, color: tok.good, backgroundColor: 'rgba(79,114,86,0.1)', border: '1px solid rgba(79,114,86,0.3)' }}>
            {d.status}
          </span>
        }
        sub={
          <span className="inline-flex items-center" style={{ gap: 6 }}>
            <CalendarDays size={12} strokeWidth={1.8} /> {d.date}
          </span>
        }
        right={
          <span className="glass hidden md:inline-flex" style={{ padding: '7px 13px', borderRadius: radius.sm, fontSize: 12, color: onDark.primary }}>
            {d.cancel}
          </span>
        }
      />
      <UnderlineTabs tabs={d.tabs} active={view.tab} onSelect={t => go({ tab: t })} />

      {view.tab === 'Tablero' && (
        <>
          <div className="hidden sm:flex items-center justify-between" style={{ gap: 12, marginBottom: 8 }}>
            <div className="min-w-0">
              <div style={{ ...strong, fontSize: 13 }}>{d.subtitle}</div>
              <div className="truncate" style={{ ...small, fontSize: 11 }}>{d.source}</div>
            </div>
            <Segmented
              options={d.scope}
              active={d.scope[scope]}
              onSelect={o => {
                go({ tab: 'Tablero', section: 'Captación' })
                setScope(d.scope.indexOf(o))
              }}
            />
          </div>

          <div className="tabs-row flex overflow-x-auto no-scrollbar fade-r flex-shrink-0" role="tablist" style={{ gap: 18, borderBottom: `1px solid ${onDark.lineSoft}`, marginBottom: 10 }}>
            {d.sections.map(s => {
              const on = s === view.section
              return (
                <button
                  key={s}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  onClick={() => go({ section: s })}
                  className="flex-shrink-0 cursor-pointer hover:!text-[color:var(--fg-1)]"
                  style={{
                    padding: '0 0 8px',
                    fontSize: 12,
                    color: on ? onDark.primary : onDark.tertiary,
                    fontWeight: on ? 700 : 400,
                    border: 'none',
                    borderBottom: `2px solid ${on ? color.red : 'transparent'}`,
                    background: 'none',
                    marginBottom: -1,
                    transition: 'color .25s',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {s}
                </button>
              )
            })}
          </div>
        </>
      )}

      {/* Lo que cambia. Navegando, rueda por dentro; en el recorrido guiado no,
          para que al deslizar la página en teléfono no se quede atrapada acá. */}
      <div
        key={`${view.tab}-${view.section}-${scope}-${allDays}`}
        className="flex-1 min-h-0 scene-scroll"
        style={{ overflowY: guided ? 'hidden' : 'auto', paddingBottom: 8 }}
      >
        {body()}
      </div>
    </div>
  )
}

/** La pestaña «Plan»: el presupuesto por etapa, la meta de registros y el CPL objetivo, contra lo que va. */
function WebinarPlan() {
  const r = webinarScene.plan
  const total = r.stages.reduce((t, x) => t + x.budget, 0)
  return (
    <>
      <BlockTitle title={r.title} sub={r.sub} />
      <KpiGrid cells={r.cells.map(c => ({ ...c, fmt: c.fmt as keyof typeof FORMATS }))} cols="grid-cols-3" baseDelay={0.06} />
      <div style={{ height: 12 }} />
      <BlockTitle title={r.stagesTitle} />
      <DataTable
        cols={[{ label: r.headers[0], left: true }, { label: r.headers[1] }, { label: r.headers[2] }]}
        rows={r.stages.map(x => [<RowName name={x.name} sub={x.dates} />, fmtMoney(x.budget), `${Math.round((x.budget / total) * 100)} %`])}
        foot={[r.total, fmtMoney(total), '100 %']}
      />
      <div style={{ height: 12 }} />
      <BlockTitle title={r.progressTitle} />
      <div className="glass" style={{ borderRadius: 14, padding: '4px 14px' }}>
        {r.progress.map((x, i) => (
          <Reveal key={x.label} delay={0.07 * i} style={{ padding: '10px 0', borderBottom: i < r.progress.length - 1 ? `1px solid ${onDark.lineSoft}` : undefined }}>
            <div className="flex items-baseline justify-between" style={{ gap: 10, marginBottom: 6 }}>
              <span style={{ fontSize: 12.5, color: onDark.primary }}>{x.label}</span>
              <span style={{ ...small, fontSize: 11.5 }}>
                <b style={{ ...strong, fontSize: 13 }}>{x.pct} %</b> · {x.note}
              </span>
            </div>
            <Meter pct={x.pct} delay={0.12 + 0.07 * i} tone={x.good ? 'good' : 'neutral'} />
          </Reveal>
        ))}
      </div>
      <FootNote>{r.foot}</FootNote>
    </>
  )
}

/** La pestaña «Resumen»: las cifras del lanzamiento y el camino del registro a la compra. */
function WebinarResumen() {
  const r = webinarScene.resumen
  return (
    <>
      <BlockTitle title={r.title} sub={r.sub} />
      <KpiGrid cells={r.cells.map(c => ({ ...c, fmt: 'fmt' in c ? (c.fmt as keyof typeof FORMATS) : undefined }))} cols="grid-cols-2 sm:grid-cols-3" baseDelay={0.06} />
      <div style={{ height: 12 }} />
      <BlockTitle title={r.funnelTitle} />
      <StepBars steps={r.funnel} />
    </>
  )
}

/** La pestaña «Resultados»: los compradores, o la asistencia por clase cruzada con ellos. */
function WebinarResultados({ onInteract }: { onInteract?: () => void }) {
  const r = webinarScene.resultados
  const [view, setView] = useState(r.views[0])
  const buyers = r.buyers
  const sold = buyers.length * r.ticket
  const collected = buyers.reduce((t, b) => t + b.collected, 0)
  const sawOffer = buyers.filter(b => b.classes.includes(4)).length
  const dim = { color: onDark.tertiary }
  return (
    <>
      <KpiGrid
        cells={[
          { label: r.kpiLabels.buyers, value: buyers.length, fmt: 'int', note: `${((buyers.length / webinarScene.captacion.cells[0][2].value) * 100).toFixed(1)} % de los registros` },
          { label: r.kpiLabels.offer, value: sawOffer, fmt: 'int', extra: `${Math.round((sawOffer / buyers.length) * 100)} %`, note: `de los ${buyers.length} compradores` },
          { label: r.kpiLabels.sold, value: sold, fmt: 'usd', note: `Ticket medio ${fmtMoney(r.ticket)}` },
          { label: r.kpiLabels.collected, value: collected, fmt: 'usd', extra: `${Math.round((collected / sold) * 100)} %`, note: 'De lo vendido, lo que ya entró', good: true },
        ]}
        cols="grid-cols-2 sm:grid-cols-4"
        baseDelay={0.06}
      />
      <div className="flex items-center justify-between" style={{ margin: '12px 0 8px' }}>
        <BlockTitle title={r.title} sub={r.sub} />
        <Segmented
          options={r.views}
          active={view}
          onSelect={o => {
            onInteract?.()
            setView(o)
          }}
        />
      </div>
      {view === r.views[0] ? (
        <DataTable
          cols={[{ label: r.buyersHeaders[0], left: true }, { label: r.buyersHeaders[1], mobile: false }, { label: r.buyersHeaders[2] }, { label: r.buyersHeaders[3] }]}
          rows={buyers.map(b => [
            <RowName name={b.name} sub={`${b.angle} · ${b.day}`} />,
            <span style={b.classes.length === 4 ? undefined : dim}>{b.classes.length} de 4</span>,
            fmtMoney(r.ticket),
            <span style={b.collected === r.ticket ? undefined : dim}>{fmtMoney(b.collected)}</span>,
          ])}
          foot={[r.total, '', fmtMoney(sold), fmtMoney(collected)]}
        />
      ) : (
        <DataTable
          cols={[{ label: r.classHeaders[0], left: true }, { label: r.classHeaders[1] }, { label: r.classHeaders[2] }]}
          rows={webinarScene.clases.rows.map((c, i) => {
            const n = buyers.filter(b => b.classes.includes(i + 1)).length
            return [
              <RowName name={c.name} sub={c.when} badge={c.offer ? webinarScene.clases.offerLabel : undefined} />,
              fmtInt(c.attendees),
              <>
                <b>{n}</b> <span style={{ ...small, fontSize: 10.5 }}>de {buyers.length} · {Math.round((n / buyers.length) * 100)} %</span>
              </>,
            ]
          })}
        />
      )}
      <FootNote>{r.foot}</FootNote>
    </>
  )
}

/** La pestaña «Seguimiento»: la captación día a día, del día y acumulada. */
function WebinarSeguimiento() {
  const d = webinarScene
  const s = d.seguimiento
  const spendCum = cumulative(s.days.map(x => x.spend))
  const leadsCum = cumulative(s.days.map(x => x.leads))
  const dash = <span style={{ color: onDark.tertiary }}>—</span>
  const rows = s.days.map((x, i) => {
    const spendAcc = spendCum[i]
    const leadsAcc = leadsCum[i]
    return [
      x.day,
      x.plan === null ? dash : fmtMoney(x.plan),
      fmtMoney(x.spend),
      fmtInt(x.leads),
      x.spend === 0 ? fmtUsd2(0) : fmtUsd2(x.spend / x.leads),
      fmtMoney(spendAcc),
      fmtInt(leadsAcc),
      fmtUsd2(spendAcc / leadsAcc),
      `${((spendAcc / d.budget) * 100).toFixed(1)} %`,
      `${((leadsAcc / d.leadGoal) * 100).toFixed(1)} %`,
    ]
  })
  const plan = s.days.reduce((t, x) => t + (x.plan ?? 0), 0)
  const spendAcc = spendCum[spendCum.length - 1]
  const leadsAcc = leadsCum[leadsCum.length - 1]
  return (
    <>
      <Reveal className="glass" style={{ borderRadius: 12, padding: '10px 14px', marginBottom: 10, backgroundColor: tok.tint1 }}>
        <div style={{ ...strong, fontSize: 12.5 }}>{s.bannerTitle}</div>
        <div style={{ ...small, fontSize: 11, lineHeight: '16px', marginTop: 2 }}>{s.banner}</div>
      </Reveal>
      <BlockTitle title={s.title} sub={s.sub} />
      <DataTable
        groups={[{ label: s.groups[0], span: 4 }, { label: s.groups[1], span: 5 }]}
        cols={s.headers.map((label, i) => ({ label, left: i === 0, mobile: i <= 4 && i !== 1 }))}
        rows={rows}
        foot={[s.total, fmtMoney(plan), '', '', '', fmtMoney(spendAcc), fmtInt(leadsAcc), fmtUsd2(spendAcc / leadsAcc), `${((spendAcc / d.budget) * 100).toFixed(1)} %`, `${((leadsAcc / d.leadGoal) * 100).toFixed(1)} %`]}
      />
    </>
  )
}

/* ─────────────────────────── Agendas · Calend-Fy ─────────────────────────── */

/** La pestaña «General» del editor: la disponibilidad y «Así lo ve tu lead». */
function AgendaGeneral() {
  const d = agendaScene
  const p = d.phone
  const reduce = useReducedMotion()
  const done = usePhase(2300) === 1
  const picked = done || !!reduce
  const t = (s: number) => (reduce ? 0 : s)

  return (
      <div className="grid grid-cols-1 md:grid-cols-[1.4fr_minmax(0,270px)] max-md:min-h-full max-md:content-center" style={{ gap: 14 }}>
        {/* Disponibilidad de la semana */}
        <div className="hidden md:block">
          <div className="glass flex items-center justify-between" style={{ borderRadius: 14, padding: '10px 14px', gap: 12 }}>
            <span style={{ fontSize: 12, lineHeight: '18px', color: onDark.secondary }}>{d.summary}</span>
            <span className="flex-shrink-0 text-right">
              <span className="block" style={{ ...strong, fontSize: 26, lineHeight: '26px' }}>
                <Count to={d.slotsCount} delay={0.2} duration={0.8} />
              </span>
              <span className="block" style={{ ...(type.label as CSSProperties), fontSize: 8.5, color: onDark.tertiary, marginTop: 3 }}>{d.slotsLabel}</span>
            </span>
          </div>

          <div className="glass" style={{ borderRadius: 14, padding: '10px 12px 12px', marginTop: 10 }}>
            <div className="flex items-baseline justify-between" style={{ marginBottom: 8 }}>
              <span style={{ ...strong, fontSize: 13 }}>{d.availabilityTitle}</span>
              <span style={{ ...small, fontSize: 10.5 }}>{d.availabilityNote}</span>
            </div>
            <div className="grid grid-cols-5" style={{ gap: 6 }}>
              {d.week.map((day, di) => {
                const count = day.slots.length - (picked && di === d.pick.day ? 1 : 0)
                return (
                  <div key={day.n}>
                    <div className="text-center" style={{ marginBottom: 6 }}>
                      <div style={{ ...small, fontSize: 10.5 }}>{day.dow}</div>
                      <div style={{ ...strong, fontSize: 14 }}>{day.n}</div>
                      <div style={{ ...small, fontSize: 9.5 }}>{day.slots.length === 0 ? 'Sin horario' : `${count} horarios`}</div>
                    </div>
                    <div className="flex flex-col" style={{ gap: 4 }}>
                      {day.slots.length === 0 && (
                        <div style={{ borderRadius: 6, border: `1px dashed ${onDark.line}`, height: 66 }} />
                      )}
                      {day.slots.map((s, si) => {
                        const isPick = di === d.pick.day && si === d.pick.slot
                        return (
                          <span
                            key={s}
                            className="relative text-center overflow-hidden"
                            style={{
                              padding: '4px 0',
                              borderRadius: 6,
                              fontSize: 10.5,
                              color: '#2F5A3C',
                              backgroundColor: 'rgba(79,114,86,0.12)',
                              border: '1px solid rgba(79,114,86,0.3)',
                            }}
                          >
                            {isPick && (
                              <motion.span
                                aria-hidden="true"
                                className="absolute inset-0 flex items-center justify-center"
                                initial={{ opacity: picked && reduce ? 1 : 0 }}
                                animate={{ opacity: picked ? 1 : 0 }}
                                transition={{ duration: 0.35, delay: picked ? t(0.1) : 0 }}
                                style={{ backgroundColor: color.red, color: color.surface, fontWeight: 700 }}
                              >
                                {d.taken}
                              </motion.span>
                            )}
                            {s}
                          </span>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* Así lo ve tu lead */}
        <div>
          <div className="flex items-center justify-between" style={{ marginBottom: 8 }}>
            <span style={{ ...(type.label as CSSProperties), fontSize: 9.5, color: onDark.tertiary }}>{d.leadLabel}</span>
            <Segmented options={['Celular', 'Computador']} active="Celular" />
          </div>
          <div
            className="relative mx-auto"
            style={{ maxWidth: 270, borderRadius: 30, border: `6px solid ${color.surface}`, backgroundColor: tok.surface, padding: '14px 14px 10px', overflow: 'hidden', boxShadow: '0 22px 44px -26px rgba(18,20,21,0.5)' }}
          >
            <span className="absolute" style={{ left: '50%', top: 6, width: 70, height: 12, marginLeft: -35, borderRadius: 8, backgroundColor: color.surface }} />
            <div className="flex items-center" style={{ gap: 9, marginTop: 8 }}>
              <span className="flex items-center justify-center" style={{ width: 30, height: 30, borderRadius: 8, backgroundColor: color.red, color: color.surface, fontSize: 11, fontWeight: 700 }}>{p.initials}</span>
              <span>
                <span className="block" style={{ ...small, fontSize: 10 }}>{p.org}</span>
                <span className="block" style={{ ...strong, fontSize: 13 }}>{p.event}</span>
              </span>
            </div>
            <div style={{ ...small, fontSize: 10.5, margin: '6px 0 8px' }}>{p.meta} · {p.tz}</div>

            <div className="flex" style={{ gap: 5 }}>
              {p.days.map((day, i) => {
                const on = i === p.selectedDay
                return (
                  <span key={day.n} className="flex-1 text-center" style={{ padding: '5px 0', borderRadius: 8, fontSize: 10.5, border: `1px solid ${on ? 'transparent' : onDark.line}`, backgroundColor: on ? color.red : 'transparent', color: on ? color.surface : onDark.secondary }}>
                    <span className="block" style={{ fontSize: 9.5 }}>{day.dow}</span>
                    <b>{day.n}</b>
                  </span>
                )
              })}
            </div>
            <div style={{ ...strong, fontSize: 11.5, margin: '10px 0 6px' }}>{p.dayLabel}</div>

            <div className="relative" style={{ minHeight: 122 }}>
              <div className="grid grid-cols-2" style={{ gap: 5 }}>
                {p.slots.map((s, i) => {
                  const sel = i === p.selectedSlot
                  return (
                    <span key={s} className="relative text-center overflow-hidden" style={{ padding: '6px 0', borderRadius: 8, fontSize: 11, border: `1px solid ${onDark.line}`, color: onDark.primary }}>
                      {sel && (
                        <motion.span
                          aria-hidden="true"
                          className="absolute inset-0 flex items-center justify-center"
                          initial={{ opacity: reduce ? 1 : 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ duration: 0.3, delay: t(0.9) }}
                          style={{ gap: 4, backgroundColor: color.red, color: color.surface, fontWeight: 700 }}
                        >
                          <Check size={11} strokeWidth={3} /> {s}
                        </motion.span>
                      )}
                      {s}
                    </span>
                  )
                })}
              </div>
              {/* Confirmación: toma el lugar de los horarios */}
              <motion.div
                className="absolute inset-0 flex flex-col items-center justify-center text-center"
                initial={{ opacity: 0 }}
                animate={{ opacity: picked ? 1 : 0 }}
                transition={{ duration: 0.4 }}
                style={{ backgroundColor: tok.surface }}
                aria-hidden={!picked}
              >
                <span className="flex items-center justify-center" style={{ width: 34, height: 34, borderRadius: '50%', backgroundColor: 'rgba(79,114,86,0.14)', marginBottom: 8 }}>
                  <Check size={18} strokeWidth={2.6} color={tok.good} />
                </span>
                <span style={{ ...strong, fontSize: 14 }}>{p.done}</span>
                <span style={{ ...small, marginTop: 3 }}>{p.dayLabel}</span>
                <span style={{ ...small, color: onDark.primary }}>{p.slots[p.selectedSlot]}</span>
                <span style={{ ...small, marginTop: 6 }}>{p.closer}</span>
              </motion.div>
            </div>
            <div className="text-center" style={{ ...small, fontSize: 9.5, marginTop: 8 }}>{p.footer}</div>
          </div>
        </div>
      </div>
  )
}

/** El recorrido guiado: «General» dura más porque ahí se ve al lead agendando. */
const AGENDA_STEPS = [4400, 2300, 2300] as const
const AGENDA_GUIDE = ['General', 'Equipo y reparto', 'Avisos'] as const

function AgendasScene({ guided = false, onInteract }: SceneProps) {
  const d = agendaScene
  const step = useGuide(AGENDA_STEPS, guided)
  const [free, setFree] = useState<string>('General')
  const tab = guided ? AGENDA_GUIDE[step] : free
  // Lo que se toca dentro de una pestaña también detiene el recorrido, sin cambiar de pestaña.
  const stay = () => {
    onInteract?.()
    setFree(tab)
  }

  return (
    <div className="flex flex-col h-full">
      <AppHeader
        title={d.eventName}
        badge={
          <span className="inline-flex items-center" style={{ gap: 6, fontSize: 11, padding: '2px 9px', borderRadius: 6, color: tok.good, backgroundColor: 'rgba(79,114,86,0.1)', border: '1px solid rgba(79,114,86,0.3)' }}>
            <Dot color={tok.good} /> {d.status}
          </span>
        }
        sub={
          <span className="inline-flex items-center flex-wrap" style={{ gap: 12 }}>
            <span className="inline-flex items-center" style={{ gap: 5 }}><Timer size={12} strokeWidth={1.8} /> {d.meta[0]}</span>
            <span className="hidden sm:inline-flex items-center" style={{ gap: 5 }}><UserRound size={12} strokeWidth={1.8} /> {d.meta[1]}</span>
            <span className="hidden md:inline-flex items-center" style={{ gap: 5, fontFamily: type.label.fontFamily }}><Link2 size={12} strokeWidth={1.8} /> {d.meta[2]}</span>
          </span>
        }
        right={
          <div className="hidden lg:flex items-center" style={{ gap: 6 }}>
            <OutlineButton>Copiar link</OutlineButton>
            <OutlineButton>Ver página</OutlineButton>
            <span style={{ padding: '7px 13px', borderRadius: radius.sm, fontSize: 12, fontWeight: 700, color: color.surface, backgroundColor: color.red }}>Guardar cambios</span>
          </div>
        }
      />
      <UnderlineTabs
        tabs={d.tabs}
        active={tab}
        onSelect={next => {
          onInteract?.()
          setFree(next)
        }}
      />
      <div key={tab} className="flex-1 min-h-0 scene-scroll" style={{ overflowY: guided ? 'hidden' : 'auto', paddingBottom: 8 }}>
        {tab === 'General' ? (
          <AgendaGeneral />
        ) : tab === 'Equipo y reparto' ? (
          <AgendaTeamTab onInteract={stay} />
        ) : tab === 'Formulario' ? (
          <AgendaFormTab />
        ) : tab === 'Avisos' ? (
          <AgendaNoticesTab />
        ) : (
          <AgendaShareTab onInteract={stay} />
        )}
      </div>
    </div>
  )
}

/* ─────────────────────────── La ventana ─────────────────────────── */

const SCENES: Record<HeroModuleId, (props: SceneProps) => ReactNode> = {
  agendas: AgendasScene,
  crm: CommandScene,
  webinars: WebinarScene,
  anuncios: AnunciosScene,
  finanzas: FinanceScene,
  llamadas: LlamadasScene,
  auditorias: AuditoriasScene,
  equipo: EquipoScene,
  cobros: CobrosScene,
  comisiones: ComisionesScene,
}

/** La escena de un módulo. Se vuelve a armar cada vez que se monta con otra `id`. */
export function ModuleScene({ id, guided, onInteract }: { id: HeroModuleId } & SceneProps) {
  const Scene = SCENES[id]
  return <Scene guided={guided} onInteract={onInteract} />
}

/**
 * La ventana de la marca con barra de navegador. Alto fijo (.scene-h);
 * `children` es la escena y `overlay` va encima (el aviso de «lo que acaba de
 * pasar»). La clase shot-cuadro coloca ese aviso abajo a la derecha en escritorio
 * y abajo en teléfono (ver index.css). El fondo es el marfil de la app.
 */
export function ModuleWindow({
  url,
  badge,
  children,
  overlay,
  tall = false,
}: {
  url: string
  badge: string
  children: ReactNode
  overlay?: ReactNode
  /** Más alta: para una vista navegable que está sola en su página y tiene tablas largas. */
  tall?: boolean
}) {
  return (
    <div className="bezel" style={{ borderRadius: radius.xl }}>
      <div
        className="relative overflow-hidden text-left"
        data-tone="light"
        style={{ borderRadius: 16, backgroundColor: tok.page, color: onDark.primary }}
      >
        <WindowChrome url={url} badge={badge} />
        <div
          className={`relative shot-cuadro ${tall ? 'scene-h-tall' : 'scene-h'}`}
          style={{ aspectRatio: 'auto', padding: 'clamp(12px, 1.8vw, 18px)', overflow: 'hidden', backgroundColor: tok.page }}
        >
          {children}
          {overlay}
        </div>
      </div>
    </div>
  )
}
