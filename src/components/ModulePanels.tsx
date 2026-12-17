import type { CSSProperties, ReactNode } from 'react'
import { motion } from 'framer-motion'
import { Check } from 'lucide-react'

import { adsPanel, calendarPanel, formPanel, periodLabel, webinarPanel } from '../content/modulePanels'
import { demoMeta, money } from '../content/productDemo'
import { cell, fig } from '../lib/demoStyle'
import { motion as mo, onDark, radius, tok, type } from '../lib/theme'
import { Bar, WindowChrome } from './demoKit'
import { Label } from './ui'

/**
 * Paneles dibujados de los módulos de captación. Van en la ventana de producto
 * del capítulo de captación mientras esos módulos no tengan captura de la app:
 * cuando llegue la captura, la sección usa `shot` y su panel se deja de usar.
 *
 * Misma regla de color que las capturas: salvia = bien, rojo = para revisar,
 * lo demás en marfil. Sin amarillo.
 */

/**
 * La ventana: el mismo bisel y la misma barra de navegador que las capturas. El
 * contenido es siempre de la app clara (data-tone="light"), sea cual sea el tono
 * de la sección donde esté: es como la usa el dueño y como van las capturas.
 */
function PanelWindow({ url, children }: { url: string; children: ReactNode }) {
  return (
    <div className="bezel" style={{ borderRadius: radius.xl }}>
      <div
        className="relative overflow-hidden text-left"
        data-tone="light"
        style={{ borderRadius: 16, backgroundColor: tok.surface, color: onDark.primary }}
      >
        <WindowChrome url={url} badge={demoMeta.badge} />
        <div style={{ backgroundColor: tok.surface, padding: 'clamp(16px, 2.4vw, 26px)' }}>{children}</div>
      </div>
    </div>
  )
}

function PanelHeader({ title, right }: { title: string; right?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between" style={{ gap: 12, marginBottom: 18 }}>
      <div>
        <div style={{ fontSize: 17, letterSpacing: '-0.03em', color: onDark.primary }}>{title}</div>
        <div style={{ fontSize: 12, color: onDark.tertiary, marginTop: 3 }}>{periodLabel}</div>
      </div>
      {right}
    </div>
  )
}

/** Selector en cápsulas, con la primera opción elegida. */
function Segmented({ options, active }: { options: readonly string[]; active: string }) {
  return (
    <div className="well inline-flex" style={{ padding: 3, borderRadius: radius.sm, gap: 2 }}>
      {options.map(o => (
        <span
          key={o}
          style={{
            padding: '5px 11px',
            borderRadius: 7,
            fontSize: 11.5,
            fontWeight: o === active ? 700 : 400,
            color: o === active ? onDark.primary : onDark.tertiary,
            backgroundColor: o === active ? tok.tint2 : 'transparent',
          }}
        >
          {o}
        </span>
      ))}
    </div>
  )
}

const small: CSSProperties = { fontSize: 11.5, color: onDark.tertiary }
const usd = (n: number) => `$${n.toFixed(2)}`

/* ─────────────────────────── Anuncios y tracking ─────────────────────────── */

export function AdsPanel() {
  const d = adsPanel
  const spend = d.rows.reduce((s, r) => s + r.spend, 0)
  const leads = d.rows.reduce((s, r) => s + r.leads, 0) + d.unattributed.leads
  const qualified = d.rows.reduce((s, r) => s + r.qualified, 0) + d.unattributed.qualified
  const sales = d.rows.reduce((s, r) => s + r.sales, 0) + d.unattributed.sales
  const collected = d.rows.reduce((s, r) => s + r.collected, 0) + d.unattributed.collected

  // En teléfono caben cuatro columnas: anuncio, registros, CPL y cobrado.
  const desk = (i: number) => ([1, 4, 5].includes(i) ? 'hidden sm:table-cell' : undefined)
  const th: CSSProperties = { ...(type.label as CSSProperties), fontSize: 9.5, color: onDark.faint, padding: '0 0 10px', whiteSpace: 'nowrap' }
  const td: CSSProperties = { padding: '11px 0 11px 12px', borderTop: `1px solid ${onDark.lineSoft}` }

  return (
    <PanelWindow url={d.url}>
      <PanelHeader
        title={d.title}
        right={
          <span className="flex items-center" style={{ gap: 8 }}>
            <span style={small}>{d.measureLabel}</span>
            <Segmented options={d.measures} active="Registros" />
          </span>
        }
      />
      <div className="overflow-x-auto no-scrollbar">
        <table className="w-full sm:min-w-[560px]" style={{ borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              {d.headers.map((h, i) => (
                <th key={h} className={desk(i)} style={{ ...th, textAlign: i === 0 ? 'left' : 'right', paddingLeft: i === 0 ? 0 : 12 }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {d.rows.map((r, i) => (
              <motion.tr
                key={r.name}
                initial={{ opacity: 0, y: 6 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: mo.fast, delay: 0.1 + i * 0.07, ease: mo.ease }}
              >
                <td style={{ ...td, paddingLeft: 0 }}>
                  <div style={{ fontSize: 12.5, color: onDark.primary }}>{r.name}</div>
                  <div style={{ ...small, fontSize: 11 }}>{r.piece}</div>
                </td>
                <td className={desk(1)} style={{ ...td, ...cell }}>{money(r.spend)}</td>
                <td style={{ ...td, ...cell }}>{r.leads.toLocaleString('en-US')}</td>
                <td style={{ ...td, ...cell }}>{usd(r.spend / r.leads)}</td>
                <td className={desk(4)} style={{ ...td, ...cell }}>{r.qualified}</td>
                <td className={desk(5)} style={{ ...td, ...cell }}>{r.sales}</td>
                <td style={{ ...td, ...cell, color: r.collected > 0 ? tok.good : tok.bad, fontWeight: 700 }}>
                  {money(r.collected)}
                </td>
              </motion.tr>
            ))}
            <tr>
              <td style={{ ...td, paddingLeft: 0 }}>
                <div style={{ fontSize: 12.5, color: onDark.secondary }}>{d.unattributed.name}</div>
                <div style={{ ...small, fontSize: 11 }}>{d.unattributed.piece}</div>
              </td>
              <td className={desk(1)} style={{ ...td, ...cell, color: onDark.faint }}>—</td>
              <td style={{ ...td, ...cell }}>{d.unattributed.leads}</td>
              <td style={{ ...td, ...cell, color: onDark.faint }}>—</td>
              <td className={desk(4)} style={{ ...td, ...cell }}>{d.unattributed.qualified}</td>
              <td className={desk(5)} style={{ ...td, ...cell }}>{d.unattributed.sales}</td>
              <td style={{ ...td, ...cell }}>{money(d.unattributed.collected)}</td>
            </tr>
            <tr>
              <td style={{ ...td, paddingLeft: 0, borderTop: `1px solid ${onDark.line}`, fontSize: 12.5, fontWeight: 700, color: onDark.primary }}>
                {d.totalLabel}
              </td>
              {[money(spend), leads.toLocaleString('en-US'), usd(spend / leads), qualified, sales, money(collected)].map((v, i) => (
                <td
                  key={i}
                  className={desk(i + 1)}
                  style={{ ...td, ...cell, ...fig, fontSize: 12.5, borderTop: `1px solid ${onDark.line}`, color: onDark.primary }}
                >
                  {v}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      <div style={{ ...small, marginTop: 14 }}>{d.footnote}</div>
    </PanelWindow>
  )
}

/* ─────────────────────────── Webinars ─────────────────────────── */

export function WebinarPanel() {
  const d = webinarPanel
  const top = d.journey[0].value
  return (
    <PanelWindow url={d.url}>
      <PanelHeader title={d.title} right={<Segmented options={d.tabs} active={d.activeTab} />} />

      <div className="grid grid-cols-2 sm:grid-cols-4" style={{ gap: 8 }}>
        {d.kpis.map(k => (
          <div key={k.label} className="glass" style={{ borderRadius: radius.sm, padding: '12px 12px 11px' }}>
            <div style={small}>{k.label}</div>
            <div style={{ ...fig, fontSize: 19, color: onDark.primary, marginTop: 6 }}>{k.value}</div>
            <div style={{ fontSize: 11, marginTop: 3, color: 'good' in k && k.good ? tok.good : onDark.tertiary }}>{k.note}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-[1.35fr_1fr]" style={{ gap: 18, marginTop: 20 }}>
        <div>
          <Label tone="muted" style={{ marginBottom: 12 }}>{d.journeyLabel}</Label>
          <div className="flex flex-col" style={{ gap: 10 }}>
            {d.journey.map((s, i) => {
              const pct = (s.value / top) * 100
              return (
                <div key={s.label}>
                  <div className="flex items-baseline justify-between" style={{ gap: 10, marginBottom: 5 }}>
                    <span style={{ fontSize: 12, color: onDark.secondary }}>{s.label}</span>
                    <span style={{ ...fig, fontSize: 12, color: onDark.primary }}>
                      {s.value.toLocaleString('en-US')}
                      <span style={{ fontWeight: 400, color: onDark.tertiary }}> · {pct < 10 ? pct.toFixed(1) : Math.round(pct)}%</span>
                    </span>
                  </div>
                  <Bar pct={Math.max(pct, 1.5)} tone={i === d.journey.length - 1 ? 'good' : 'neutral'} height={5} delay={0.1 + i * 0.08} />
                </div>
              )
            })}
          </div>
        </div>
        <div>
          <Label tone="muted" style={{ marginBottom: 12 }}>{d.salesLabel}</Label>
          <div className="glass" style={{ borderRadius: radius.sm, padding: '4px 14px' }}>
            {d.sales.map((s, i) => (
              <div
                key={s.label}
                className="flex items-baseline justify-between"
                style={{ gap: 10, padding: '11px 0', borderTop: i ? `1px solid ${onDark.lineSoft}` : undefined }}
              >
                <span style={{ fontSize: 12, color: onDark.secondary }}>{s.label}</span>
                <span style={{ ...fig, fontSize: 14, color: i === 1 ? tok.good : onDark.primary }}>{s.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </PanelWindow>
  )
}

/* ─────────────────────────── Formularios ─────────────────────────── */

export function FormPanel() {
  const d = formPanel
  return (
    <PanelWindow url={d.url}>
      <div className="flex flex-wrap items-start justify-between" style={{ gap: 12, marginBottom: 18 }}>
        <div>
          <div style={{ ...small, marginBottom: 4 }}>{d.title}</div>
          <div style={{ fontSize: 20, letterSpacing: '-0.03em', color: onDark.primary }}>{d.person}</div>
          <div style={{ fontSize: 12, color: onDark.tertiary, marginTop: 3 }}>{d.when}</div>
        </div>
        <span
          style={{
            padding: '5px 10px',
            borderRadius: radius.pill,
            fontSize: 11.5,
            fontWeight: 700,
            color: tok.good,
            border: '1px solid rgba(132,169,140,0.32)',
            backgroundColor: 'rgba(132,169,140,0.1)',
          }}
        >
          {d.level}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2" style={{ gap: 8 }}>
        {d.origin.map((o, i) => (
          <div
            key={o.label}
            style={{
              padding: '10px 12px',
              borderRadius: radius.sm,
              border: `1px solid ${i === 0 ? 'rgba(236,60,50,0.34)' : onDark.line}`,
              backgroundColor: i === 0 ? 'rgba(236,60,50,0.08)' : tok.tint1,
            }}
          >
            <div style={small}>{o.label}</div>
            <div style={{ fontSize: 12.5, fontWeight: 700, color: onDark.primary, marginTop: 3 }}>{o.value}</div>
          </div>
        ))}
      </div>
      <div style={{ ...small, marginTop: 10 }}>
        {d.levelLabel}: {d.levelNote}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2" style={{ gap: 18, marginTop: 20 }}>
        <div>
          <Label tone="muted" style={{ marginBottom: 10 }}>{d.stepsLabel}</Label>
          {d.steps.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, x: -6 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: mo.fast, delay: 0.15 + i * 0.12, ease: mo.ease }}
              className="flex items-center"
              style={{ gap: 9, padding: '7px 0', fontSize: 12.5, color: onDark.secondary }}
            >
              <Check size={14} strokeWidth={2.4} color={tok.good} />
              {s.label}
            </motion.div>
          ))}
        </div>
        <div>
          <Label tone="muted" style={{ marginBottom: 10 }}>{d.metaLabel}</Label>
          <div className="flex flex-wrap" style={{ gap: 6 }}>
            {d.metaEvents.map(e => (
              <span
                key={e}
                style={{
                  padding: '6px 10px',
                  borderRadius: radius.pill,
                  fontSize: 11.5,
                  color: onDark.secondary,
                  border: `1px solid ${onDark.line}`,
                  backgroundColor: tok.tint1,
                }}
              >
                {e}
              </span>
            ))}
          </div>
        </div>
      </div>
    </PanelWindow>
  )
}

/* ─────────────────────────── Calend-Fy ─────────────────────────── */

export function CalendarPanel() {
  const d = calendarPanel
  const max = Math.max(...d.assign.map(a => a.value))
  return (
    <PanelWindow url={d.url}>
      <PanelHeader title={d.title} />
      <Label tone="muted" style={{ marginBottom: 10 }}>{d.eventsLabel}</Label>
      <div className="flex flex-col" style={{ gap: 8 }}>
        {d.events.map(e => (
          <div
            key={e.name}
            className="glass flex flex-wrap items-center justify-between"
            style={{ borderRadius: radius.sm, padding: '11px 13px', gap: 8 }}
          >
            <div>
              <div style={{ fontSize: 13, color: onDark.primary }}>{e.name}</div>
              <div style={{ ...small, marginTop: 2 }}>{e.meta}</div>
            </div>
            <span style={{ fontSize: 11, color: onDark.secondary, border: `1px solid ${onDark.line}`, borderRadius: radius.pill, padding: '4px 9px' }}>
              {e.tag}
            </span>
          </div>
        ))}
      </div>
      <Label tone="muted" style={{ margin: '20px 0 10px' }}>{d.assignLabel}</Label>
      <div className="flex flex-col" style={{ gap: 9 }}>
        {d.assign.map((a, i) => (
          <div key={a.name} className="grid items-center" style={{ gridTemplateColumns: '84px 1fr 28px', gap: 10 }}>
            <span style={{ fontSize: 12, color: onDark.secondary }}>{a.name}</span>
            <Bar pct={(a.value / max) * 100} height={5} delay={0.1 + i * 0.08} />
            <span style={{ ...cell, fontSize: 12 }}>{a.value}</span>
          </div>
        ))}
      </div>
    </PanelWindow>
  )
}
