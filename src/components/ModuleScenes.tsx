import { useEffect, useRef } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { animate, motion, useReducedMotion } from 'framer-motion'
import { Check } from 'lucide-react'

import type { HeroModuleId } from '../content/home'
import { adsPanel, agendaScene, crmScene, financeScene, periodLabel, webinarPanel } from '../content/modulePanels'
import { cell, fig } from '../lib/demoStyle'
import { color, motion as mo, onDark, radius, tok, type } from '../lib/theme'
import { Label } from './ui'
import { WindowChrome } from './demoKit'

/**
 * Las escenas animadas del hero: una por módulo (Agendas, CRM alto ticket,
 * Webinars, Anuncios y Finanzas). Cada una se arma sola al entrar —las cifras
 * suben, las barras crecen, llega un cobro— y se queda quieta hasta que el hero
 * pase a la siguiente pestaña. Son vistas dibujadas con datos de ejemplo
 * (content/modulePanels.ts), no capturas.
 *
 * La ventana es siempre de la app clara (data-tone="light"): es como la usa el
 * dueño y como van las capturas, sea cual sea el tono de la sección.
 *
 * Con «reducir movimiento» las cifras y las barras aparecen ya en su valor.
 */

const fmtMoney = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`
const fmtInt = (n: number) => Math.round(n).toLocaleString('en-US')
const fmtUsdDec = (n: number) => `$${n.toFixed(2)}`
const fmtPct = (n: number) => `${Math.round(n)}%`

const small: CSSProperties = { fontSize: 11.5, color: onDark.tertiary }

/* ─────────────────────────── Piezas comunes ─────────────────────────── */

/** Cifra que sube de `from` a `to`. Con menos movimiento sale ya en su valor. */
function Count({
  to,
  from = 0,
  format = fmtInt,
  delay = 0,
  duration = 1.1,
}: {
  to: number
  from?: number
  format?: (n: number) => string
  delay?: number
  duration?: number
}) {
  const ref = useRef<HTMLSpanElement>(null)
  const reduce = useReducedMotion()

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (reduce) {
      el.textContent = format(to)
      return
    }
    const controls = animate(from, to, {
      duration,
      delay,
      ease: mo.ease,
      onUpdate: v => {
        el.textContent = format(v)
      },
    })
    return () => controls.stop()
  }, [to, from, format, delay, duration, reduce])

  return <span ref={ref}>{format(reduce ? to : from)}</span>
}

/** Aparece desde abajo, con retraso. Con menos movimiento, solo el fundido. */
function Reveal({
  delay = 0,
  children,
  className,
  style,
}: {
  delay?: number
  children: ReactNode
  className?: string
  style?: CSSProperties
}) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      className={className}
      style={style}
      initial={{ opacity: reduce ? 1 : 0, y: reduce ? 0 : 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay, ease: mo.ease }}
    >
      {children}
    </motion.div>
  )
}

/** Fila de tabla que aparece desde abajo (un `div` no es válido dentro de un `tbody`). */
function RevealRow({ delay = 0, className, children }: { delay?: number; className?: string; children: ReactNode }) {
  const reduce = useReducedMotion()
  return (
    <motion.tr
      className={className}
      initial={{ opacity: reduce ? 1 : 0, y: reduce ? 0 : 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay, ease: mo.ease }}
    >
      {children}
    </motion.tr>
  )
}

/** Barra que crece hasta `pct` (0–100). Con menos movimiento sale ya llena. */
function Meter({
  pct,
  delay = 0,
  tone = 'neutral',
  height = 6,
}: {
  pct: number
  delay?: number
  tone?: 'neutral' | 'good' | 'red'
  height?: number
}) {
  const reduce = useReducedMotion()
  const bg = tone === 'good' ? tok.good : tone === 'red' ? color.red : tok.bar
  return (
    <div style={{ height, borderRadius: radius.pill, backgroundColor: tok.tint2, overflow: 'hidden' }}>
      <motion.div
        initial={{ width: reduce ? `${pct}%` : 0 }}
        animate={{ width: `${pct}%` }}
        transition={{ duration: 0.9, delay, ease: mo.ease }}
        style={{ height: '100%', borderRadius: radius.pill, backgroundColor: bg }}
      />
    </div>
  )
}

/** Encabezado de la escena: título, período y, a la derecha, un selector. */
function Header({ title, right, sub }: { title: string; right?: ReactNode; sub?: string }) {
  return (
    <div className="flex flex-wrap items-center justify-between" style={{ gap: 10, marginBottom: 14 }}>
      <div>
        <div style={{ fontSize: 17, letterSpacing: '-0.03em', color: onDark.primary }}>{title}</div>
        <div style={{ fontSize: 12, color: onDark.tertiary, marginTop: 2 }}>
          {sub ? `${sub} · ` : ''}
          {periodLabel}
        </div>
      </div>
      {right}
    </div>
  )
}

/** Selector en cápsulas, con una opción elegida. */
function Segmented({ options, active }: { options: readonly string[]; active: string }) {
  return (
    <div className="well inline-flex max-w-full overflow-x-auto no-scrollbar" style={{ padding: 3, borderRadius: radius.sm, gap: 2 }}>
      {options.map(o => (
        <span
          key={o}
          style={{
            padding: '5px 10px',
            borderRadius: 7,
            fontSize: 11.5,
            whiteSpace: 'nowrap',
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

/** Tarjeta de cifra: rótulo, valor que sube y una nota. */
function Stat({
  label,
  note,
  good,
  delay,
  children,
}: {
  label: string
  note?: string
  good?: boolean
  delay: number
  children: ReactNode
}) {
  return (
    <Reveal delay={delay} className="glass" style={{ borderRadius: radius.sm, padding: '11px 12px 10px' }}>
      <div style={small}>{label}</div>
      <div style={{ ...fig, fontSize: 19, color: good ? tok.good : onDark.primary, marginTop: 5 }}>{children}</div>
      {note && <div style={{ fontSize: 11, marginTop: 2, color: onDark.tertiary }}>{note}</div>}
    </Reveal>
  )
}

/* ─────────────────────────── Agendas · Calend-Fy ─────────────────────────── */

function AgendasScene() {
  const d = agendaScene
  const reduce = useReducedMotion()
  const scale = Math.max(...d.closers.map(c => c.value)) + 2
  const pct = (n: number) => (n / scale) * 100
  const fade = (delay: number) => ({
    initial: { opacity: reduce ? 1 : 0 },
    animate: { opacity: 1 },
    transition: { duration: 0.3, delay },
  })

  return (
    <>
      <Header title={d.title} sub={d.subtitle} />
      <div className="grid grid-cols-1 sm:grid-cols-[1fr_1.05fr]" style={{ gap: 18 }}>
        {/* Lo que ve el lead al abrir el link de reserva */}
        <div>
          <Label tone="muted" style={{ marginBottom: 10 }}>{d.leadLabel}</Label>
          <div className="glass" style={{ borderRadius: radius.md, padding: 14 }}>
            <div style={{ fontSize: 14, color: onDark.primary }}>{d.event}</div>
            <div style={{ ...small, marginTop: 2 }}>{d.eventMeta}</div>
            <div className="flex" style={{ gap: 6, marginTop: 12 }}>
              {d.days.map((day, i) => {
                const on = i === d.selectedDay
                return (
                  <span
                    key={day.n}
                    className="flex-1 text-center"
                    style={{
                      padding: '6px 0',
                      borderRadius: radius.sm,
                      fontSize: 11.5,
                      border: `1px solid ${on ? 'transparent' : tok.tint3}`,
                      backgroundColor: on ? color.red : tok.tint1,
                      color: on ? color.surface : onDark.secondary,
                    }}
                  >
                    <span className="block">{day.dow}</span>
                    <b>{day.n}</b>
                  </span>
                )
              })}
            </div>
            <div className="grid grid-cols-2" style={{ gap: 6, marginTop: 10 }}>
              {d.slots.map((slot, i) => (
                <span
                  key={slot}
                  className="relative text-center overflow-hidden"
                  style={{
                    padding: '7px 0',
                    borderRadius: radius.sm,
                    fontSize: 12,
                    border: `1px solid ${tok.tint3}`,
                    color: onDark.primary,
                  }}
                >
                  {i === d.selectedSlot && (
                    <motion.span
                      aria-hidden="true"
                      className="absolute inset-0"
                      style={{ backgroundColor: color.red }}
                      {...fade(1.0)}
                    />
                  )}
                  <span className="relative">{slot}</span>
                </span>
              ))}
            </div>
            {/* «Confirmar» se vuelve «Agendada» */}
            <div className="relative" style={{ height: 34, marginTop: 12 }}>
              <motion.span
                className="absolute inset-0 flex items-center justify-center"
                initial={{ opacity: 1 }}
                animate={{ opacity: reduce ? 0 : [1, 1, 0] }}
                transition={{ duration: 0.4, delay: 1.7, times: [0, 0.01, 1] }}
                style={{ borderRadius: radius.sm, border: `1px solid ${tok.tint3}`, fontSize: 12.5, fontWeight: 700, color: onDark.primary }}
              >
                {d.confirm}
              </motion.span>
              <motion.span
                className="absolute inset-0 flex items-center justify-center"
                style={{ gap: 6, borderRadius: radius.sm, fontSize: 12.5, fontWeight: 700, color: tok.good, backgroundColor: 'rgba(79,114,86,0.1)', border: '1px solid rgba(79,114,86,0.3)' }}
                {...fade(reduce ? 0 : 1.9)}
              >
                <Check size={14} strokeWidth={2.6} />
                {d.confirmed}
              </motion.span>
            </div>
          </div>
        </div>

        {/* El reparto: la llamada le toca a quien lleva menos */}
        <div className="hidden sm:block">
          <Label tone="muted" style={{ marginBottom: 10 }}>{d.assignLabel}</Label>
          <div className="flex flex-col" style={{ gap: 12 }}>
            {d.closers.map((c, i) => {
              const winner = i === d.winner
              return (
                <div key={c.name} className="grid items-center" style={{ gridTemplateColumns: '78px 1fr 26px', gap: 10 }}>
                  <span style={{ fontSize: 12, color: winner ? onDark.primary : onDark.secondary, fontWeight: winner ? 700 : 400 }}>{c.name}</span>
                  <div className="relative" style={{ height: 8, borderRadius: radius.pill, backgroundColor: tok.tint2, overflow: 'hidden' }}>
                    <motion.div
                      className="absolute left-0 top-0 bottom-0"
                      initial={{ width: reduce ? `${pct(c.value)}%` : 0 }}
                      animate={{ width: `${pct(c.value)}%` }}
                      transition={{ duration: 0.9, delay: 0.2 + i * 0.1, ease: mo.ease }}
                      style={{ backgroundColor: tok.bar }}
                    />
                    {winner && (
                      <motion.div
                        className="absolute top-0 bottom-0"
                        initial={{ width: reduce ? `${pct(1)}%` : 0 }}
                        animate={{ width: `${pct(1)}%` }}
                        transition={{ duration: 0.5, delay: reduce ? 0 : 2.3, ease: mo.ease }}
                        style={{ left: `${pct(c.value)}%`, backgroundColor: color.red }}
                      />
                    )}
                  </div>
                  <span style={{ ...cell, fontSize: 12, color: winner ? tok.accentText : onDark.secondary }}>
                    {winner ? <Count from={c.value} to={c.value + 1} delay={2.3} duration={0.5} /> : c.value}
                  </span>
                </div>
              )
            })}
          </div>
          <Reveal delay={reduce ? 0 : 2.6} style={{ ...small, marginTop: 14, lineHeight: '17px' }}>{d.why}</Reveal>
          <div className="flex flex-col" style={{ gap: 6, marginTop: 16 }}>
            {d.notices.map((n, i) => (
              <Reveal key={n} delay={reduce ? 0 : 3.0 + i * 0.35} className="flex items-center" style={{ gap: 8, fontSize: 12, color: onDark.secondary }}>
                <Check size={13} strokeWidth={2.6} color={tok.good} />
                {n}
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}

/* ─────────────────────────── CRM alto ticket ─────────────────────────── */

function CrmScene() {
  const d = crmScene
  const top = Math.max(...d.ranking.map(r => r.value))
  return (
    <>
      <Header title={d.title} right={<Segmented options={['Este mes']} active="Este mes" />} />
      <div className="grid grid-cols-3" style={{ gap: 8 }}>
        {d.kpis.map((k, i) => (
          <Stat key={k.label} label={k.label} good={'good' in k && k.good} delay={0.05 + i * 0.08}>
            <Count to={k.value} format={fmtMoney} delay={0.15 + i * 0.08} />
          </Stat>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-[1.15fr_1fr]" style={{ gap: 16, marginTop: 16 }}>
        {/* Una venta, en cuotas */}
        <div className="glass" style={{ borderRadius: radius.md, padding: '12px 14px' }}>
          <div className="flex items-baseline justify-between" style={{ gap: 8 }}>
            <span style={{ ...(type.label as CSSProperties), fontSize: 9.5, color: onDark.tertiary }}>{d.saleLabel}</span>
            <span style={{ ...fig, fontSize: 15, color: onDark.primary }}>
              <Count to={d.amount} format={fmtMoney} delay={0.3} duration={0.8} />
            </span>
          </div>
          <div style={{ fontSize: 13, color: onDark.primary, marginTop: 4 }}>
            {d.lead} · {d.offer}
          </div>
          <div style={{ marginTop: 8 }}>
            {d.installments.map((row, i) => (
              <Reveal
                key={row.label}
                delay={0.6 + i * 0.4}
                className="flex items-center justify-between"
                style={{ gap: 8, padding: '7px 0', borderTop: `1px solid ${onDark.lineSoft}`, fontSize: 12.5 }}
              >
                <span style={{ color: onDark.secondary }}>
                  {row.label} · <span style={cell}>{fmtMoney(row.amount)}</span>
                </span>
                <span className="flex items-center" style={{ gap: 5, color: row.paid ? tok.good : onDark.tertiary, fontWeight: 700, fontSize: 11.5 }}>
                  {row.paid && <Check size={13} strokeWidth={2.6} />}
                  {row.paid ? 'Cobrada' : 'Por venir'}
                </span>
              </Reveal>
            ))}
          </div>
          <div className="flex items-baseline justify-between" style={{ marginTop: 6, marginBottom: 6 }}>
            <span style={small}>Cobrado</span>
            <span style={{ ...fig, fontSize: 12.5, color: onDark.primary }}>
              <Count to={d.collected} format={fmtMoney} delay={1.5} duration={0.7} /> de {fmtMoney(d.amount)}
            </span>
          </div>
          <Meter pct={(d.collected / d.amount) * 100} tone="good" delay={1.5} />
          <Reveal delay={2.1} style={{ ...small, marginTop: 8 }}>{d.commission}</Reveal>
        </div>

        {/* Ranking de closers y tasa de cierre */}
        <div className="hidden sm:block">
          <div className="flex items-baseline justify-between" style={{ marginBottom: 10 }}>
            <Label tone="muted">{d.rankingLabel}</Label>
            <span style={{ ...fig, fontSize: 12, color: onDark.secondary }}>
              Cierre <Count to={d.closeRate.value} format={fmtPct} delay={0.6} duration={0.8} />
            </span>
          </div>
          <div className="flex flex-col" style={{ gap: 12 }}>
            {d.ranking.map((r, i) => (
              <div key={r.name}>
                <div className="flex items-baseline justify-between" style={{ marginBottom: 5 }}>
                  <span style={{ fontSize: 12, color: onDark.secondary }}>{r.name}</span>
                  <span style={{ ...fig, fontSize: 12, color: onDark.primary }}>
                    <Count to={r.value} format={fmtMoney} delay={0.5 + i * 0.12} />
                  </span>
                </div>
                <Meter pct={(r.value / top) * 100} delay={0.5 + i * 0.12} />
              </div>
            ))}
          </div>
          <div style={{ ...small, marginTop: 12 }}>{d.closeRate.note}</div>
        </div>
      </div>
    </>
  )
}

/* ─────────────────────────── Webinars ─────────────────────────── */

function WebinarScene() {
  const d = webinarPanel
  const top = d.journey[0].value
  return (
    <>
      <Header title={d.title} right={<Segmented options={d.tabs} active={d.activeTab} />} />
      <div className="grid grid-cols-2 sm:grid-cols-4" style={{ gap: 8 }}>
        {d.kpis.map((k, i) => (
          <Stat key={k.label} label={k.label} note={k.note} good={'good' in k && k.good} delay={0.05 + i * 0.08}>
            {k.label === 'Inversión' ? (
              <Count to={k.value} format={fmtMoney} delay={0.15} />
            ) : 'decimals' in k ? (
              <Count to={k.value} format={fmtUsdDec} delay={0.15 + i * 0.08} />
            ) : (
              <Count to={k.value} delay={0.15 + i * 0.08} />
            )}
          </Stat>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-[1.35fr_1fr]" style={{ gap: 18, marginTop: 16 }}>
        <div>
          <Label tone="muted" style={{ marginBottom: 10 }}>{d.journeyLabel}</Label>
          <div className="flex flex-col" style={{ gap: 10 }}>
            {d.journey.map((s, i) => {
              const pct = (s.value / top) * 100
              return (
                <div key={s.label} className={i === 1 || i === 2 ? 'hidden sm:block' : undefined}>
                  <div className="flex items-baseline justify-between" style={{ gap: 10, marginBottom: 4 }}>
                    <span style={{ fontSize: 12, color: onDark.secondary }}>{s.label}</span>
                    <span style={{ ...fig, fontSize: 12, color: onDark.primary }}>
                      <Count to={s.value} delay={0.5 + i * 0.15} />
                      <span style={{ fontWeight: 400, color: onDark.tertiary }}> · {pct < 10 ? pct.toFixed(1) : Math.round(pct)}%</span>
                    </span>
                  </div>
                  <Meter pct={Math.max(pct, 1.5)} tone={i === d.journey.length - 1 ? 'good' : 'neutral'} height={5} delay={0.5 + i * 0.15} />
                </div>
              )
            })}
          </div>
        </div>
        <div className="hidden sm:block">
          <Label tone="muted" style={{ marginBottom: 10 }}>{d.salesLabel}</Label>
          <div className="glass" style={{ borderRadius: radius.sm, padding: '4px 14px' }}>
            {d.sales.map((s, i) => (
              <Reveal
                key={s.label}
                delay={1.2 + i * 0.25}
                className="flex items-baseline justify-between"
                style={{ gap: 10, padding: '11px 0', borderTop: i ? `1px solid ${onDark.lineSoft}` : undefined }}
              >
                <span style={{ fontSize: 12, color: onDark.secondary }}>{s.label}</span>
                <span style={{ ...fig, fontSize: 14, color: 'good' in s && s.good ? tok.good : onDark.primary }}>
                  <Count to={s.value} format={'decimals' in s ? fmtUsdDec : fmtMoney} delay={1.3 + i * 0.25} duration={0.8} />
                </span>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}

/* ─────────────────────────── Anuncios y tracking ─────────────────────────── */

function AdsScene() {
  const d = adsPanel
  const total = (key: 'spend' | 'leads' | 'qualified' | 'sales' | 'collected') =>
    d.rows.reduce((s, r) => s + r[key], 0) + (key === 'spend' ? 0 : d.unattributed[key])
  const spend = total('spend')
  const leads = total('leads')

  // En teléfono caben cuatro columnas: anuncio, registros, CPL y cobrado.
  const desk = (i: number) => ([1, 4, 5].includes(i) ? 'hidden sm:table-cell' : undefined)
  const th: CSSProperties = { ...(type.label as CSSProperties), fontSize: 9.5, color: onDark.faint, padding: '0 0 8px 12px', whiteSpace: 'nowrap' }
  const td: CSSProperties = { padding: '9px 0 9px 12px', borderTop: `1px solid ${onDark.lineSoft}` }

  return (
    <>
      <Header
        title={d.title}
        right={
          <span className="flex items-center" style={{ gap: 8 }}>
            <span style={small}>{d.measureLabel}</span>
            <Segmented options={d.measures} active="Registros" />
          </span>
        }
      />
      <table className="w-full" style={{ borderCollapse: 'collapse' }}>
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
            <RevealRow key={r.name} delay={0.1 + i * 0.12} className={i === 2 || i === 3 ? 'hidden sm:table-row' : undefined}>
              <td style={{ ...td, paddingLeft: 0 }}>
                <div style={{ fontSize: 12.5, color: onDark.primary }}>{r.name}</div>
                <div style={{ ...small, fontSize: 11 }}>{r.piece}</div>
              </td>
              <td className={desk(1)} style={{ ...td, ...cell }}>{fmtMoney(r.spend)}</td>
              <td style={{ ...td, ...cell }}><Count to={r.leads} delay={0.3 + i * 0.12} /></td>
              <td style={{ ...td, ...cell }}>{fmtUsdDec(r.spend / r.leads)}</td>
              <td className={desk(4)} style={{ ...td, ...cell }}>{r.qualified}</td>
              <td className={desk(5)} style={{ ...td, ...cell }}>{r.sales}</td>
              <td style={{ ...td, ...cell, color: r.collected > 0 ? tok.good : tok.bad, fontWeight: 700 }}>
                <Count to={r.collected} format={fmtMoney} delay={0.5 + i * 0.12} />
              </td>
            </RevealRow>
          ))}
          <RevealRow delay={0.7}>
            <td style={{ ...td, paddingLeft: 0 }}>
              <div style={{ fontSize: 12.5, color: onDark.secondary }}>{d.unattributed.name}</div>
              <div style={{ ...small, fontSize: 11 }}>{d.unattributed.piece}</div>
            </td>
            <td className={desk(1)} style={{ ...td, ...cell, color: onDark.faint }}>—</td>
            <td style={{ ...td, ...cell }}>{d.unattributed.leads}</td>
            <td style={{ ...td, ...cell, color: onDark.faint }}>—</td>
            <td className={desk(4)} style={{ ...td, ...cell }}>{d.unattributed.qualified}</td>
            <td className={desk(5)} style={{ ...td, ...cell }}>{d.unattributed.sales}</td>
            <td style={{ ...td, ...cell }}>{fmtMoney(d.unattributed.collected)}</td>
          </RevealRow>
          <RevealRow delay={0.9}>
            <td style={{ ...td, paddingLeft: 0, borderTop: `1px solid ${onDark.line}`, fontSize: 12.5, fontWeight: 700, color: onDark.primary }}>
              {d.totalLabel}
            </td>
            {[
              { v: fmtMoney(spend), i: 1 },
              { v: fmtInt(leads), i: 2 },
              { v: fmtUsdDec(spend / leads), i: 3 },
              { v: String(total('qualified')), i: 4 },
              { v: String(total('sales')), i: 5 },
              { v: fmtMoney(total('collected')), i: 6 },
            ].map(c => (
              <td key={c.i} className={desk(c.i)} style={{ ...td, ...cell, ...fig, fontSize: 12.5, borderTop: `1px solid ${onDark.line}`, color: onDark.primary }}>
                {c.v}
              </td>
            ))}
          </RevealRow>
        </tbody>
      </table>
      <div style={{ ...small, marginTop: 12 }}>{d.footnote}</div>
    </>
  )
}

/* ─────────────────────────── Finanzas ─────────────────────────── */

function Sparkline({ values, delay }: { values: readonly number[]; delay: number }) {
  const reduce = useReducedMotion()
  const w = 260
  const h = 84
  const lo = Math.min(...values)
  const hi = Math.max(...values)
  const pts = values.map((v, i) => [(i / (values.length - 1)) * (w - 8) + 4, h - 10 - ((v - lo) / (hi - lo || 1)) * (h - 24)] as const)
  const line = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ')
  const [lx, ly] = pts[pts.length - 1]
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width="100%" role="img" aria-label="Proyección de caja a 30 días" style={{ display: 'block', overflow: 'visible' }}>
      <motion.path
        d={`${line} L${lx} ${h} L${pts[0][0]} ${h} Z`}
        fill="rgba(236,60,50,0.07)"
        initial={{ opacity: reduce ? 1 : 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, delay: delay + 0.9 }}
      />
      <motion.path
        d={line}
        fill="none"
        stroke={color.red}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: reduce ? 1 : 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.1, delay, ease: mo.ease }}
      />
      <motion.circle
        cx={lx}
        cy={ly}
        r={3.5}
        fill={color.red}
        initial={{ opacity: reduce ? 1 : 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: delay + 1.0 }}
      />
    </svg>
  )
}

function FinanceScene() {
  const d = financeScene
  const maxOut = Math.max(...d.outs.map(o => o.value))
  const end = d.proj[d.proj.length - 1]
  return (
    <>
      <Header title={d.title} right={<Segmented options={d.tabs} active={d.activeTab} />} />
      <div className="grid grid-cols-3" style={{ gap: 8 }}>
        {d.kpis.map((k, i) => (
          <Stat key={k.label} label={k.label} good={'good' in k && k.good} delay={0.05 + i * 0.08}>
            <Count to={k.value} format={fmtMoney} delay={0.15 + i * 0.1} />
          </Stat>
        ))}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2" style={{ gap: 20, marginTop: 18 }}>
        <div>
          <Label tone="muted" style={{ marginBottom: 12 }}>{d.outLabel}</Label>
          <div className="flex flex-col" style={{ gap: 13 }}>
            {d.outs.map((o, i) => (
              <div key={o.label}>
                <div className="flex items-baseline justify-between" style={{ marginBottom: 5 }}>
                  <span style={{ fontSize: 12, color: onDark.secondary }}>{o.label}</span>
                  <span style={{ ...fig, fontSize: 12, color: onDark.primary }}>
                    <Count to={o.value} format={fmtMoney} delay={0.6 + i * 0.15} />
                  </span>
                </div>
                <Meter pct={(o.value / maxOut) * 100} delay={0.6 + i * 0.15} />
              </div>
            ))}
          </div>
        </div>
        <div className="hidden sm:block">
          <div className="flex items-baseline justify-between" style={{ marginBottom: 8 }}>
            <Label tone="muted">{d.projLabel}</Label>
            <span style={small}>{d.projNote}</span>
          </div>
          <Sparkline values={d.proj} delay={0.7} />
          <div className="flex items-baseline justify-between" style={{ marginTop: 6 }}>
            <span style={small}>Hoy {fmtMoney(d.proj[0])}</span>
            <span style={{ ...fig, fontSize: 15, color: onDark.primary }}>
              <Count to={end} format={fmtMoney} delay={1.2} duration={0.7} />
            </span>
          </div>
        </div>
      </div>
    </>
  )
}

/* ─────────────────────────── La ventana ─────────────────────────── */

const SCENES: Record<HeroModuleId, () => ReactNode> = {
  agendas: AgendasScene,
  crm: CrmScene,
  webinars: WebinarScene,
  anuncios: AdsScene,
  finanzas: FinanceScene,
}

/** La escena de un módulo. Se vuelve a armar cada vez que se monta con otra `id`. */
export function ModuleScene({ id }: { id: HeroModuleId }) {
  const Scene = SCENES[id]
  return <Scene />
}

/**
 * La ventana de la marca con barra de navegador. Alto fijo; `children` es la
 * escena y `overlay` va encima (el aviso de «lo que acaba de pasar»). La clase
 * shot-cuadro es la que coloca ese aviso arriba a la derecha en escritorio y
 * abajo en teléfono (ver index.css).
 */
export function ModuleWindow({
  url,
  badge,
  children,
  overlay,
}: {
  url: string
  badge: string
  children: ReactNode
  overlay?: ReactNode
}) {
  return (
    <div className="bezel" style={{ borderRadius: radius.xl }}>
      <div
        className="relative overflow-hidden text-left"
        data-tone="light"
        style={{ borderRadius: 16, backgroundColor: tok.surface, color: onDark.primary }}
      >
        <WindowChrome url={url} badge={badge} />
        <div className="relative shot-cuadro scene-h" style={{ aspectRatio: 'auto', padding: 'clamp(14px, 2.2vw, 22px)', overflow: 'hidden' }}>
          {children}
          {overlay}
        </div>
      </div>
    </div>
  )
}
