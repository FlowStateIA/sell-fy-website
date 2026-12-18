import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { ArrowLeft, Check, ChevronDown, Clock, Link2, RotateCcw, X } from 'lucide-react'

import { agendaTabs, auditoriasScene, equipoScene, llamadasScene, type Audit, type CallResult } from '../content/salesPanels'
import { color, onDark, radius, tok } from '../lib/theme'
import { FORMATS, fmtInt, fmtMoney, small, strong, useGuide, type SceneProps } from './sceneBase'
import { AppHeader, BlockTitle, DataTable, FootNote, KpiGrid, Meter, Reveal, Segmented, StepBars } from './SceneKit'

/**
 * Las vistas navegables de «Ventas HT»: las pestañas del editor de Calend-Fy
 * que no son «General», y las pantallas Llamadas, Auditorías y Equipo. Son
 * recreaciones de las pantallas de la app (mismos rótulos, mismo orden) con
 * datos inventados: content/salesPanels.ts.
 *
 * Cada escena tiene su recorrido guiado (lo que muestra sola, paso a paso) y
 * responde al clic; al primer clic avisa con `onInteract` y deja de avanzar.
 */

/* ─────────────────────────── Piezas chicas ─────────────────────────── */

const GOOD_BG = 'rgba(79,114,86,0.12)'
const GOOD_LINE = 'rgba(79,114,86,0.3)'
const BAD_BG = 'rgba(236,60,50,0.08)'
const BAD_LINE = 'rgba(236,60,50,0.3)'

/** Pastilla del resultado de una llamada. */
function ResultPill({ kind, label }: { kind: CallResult; label: string }) {
  const look: Record<CallResult, CSSProperties> = {
    sale: { color: tok.good, backgroundColor: GOOD_BG, border: `1px solid ${GOOD_LINE}` },
    follow_up: { color: onDark.secondary, backgroundColor: tok.tint2, border: `1px solid ${onDark.line}` },
    lost: { color: tok.bad, backgroundColor: BAD_BG, border: `1px solid ${BAD_LINE}` },
    pending: { color: onDark.tertiary, border: `1px dashed ${onDark.line}` },
  }
  return <span style={{ display: 'inline-block', padding: '2px 8px', borderRadius: radius.pill, fontSize: 11, whiteSpace: 'nowrap', ...look[kind] }}>{label}</span>
}

/** Opción que se elige tocándola. */
export function Chip({ on, onClick, children, note }: { on: boolean; onClick: () => void; children: ReactNode; note?: string }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className="cursor-pointer text-left transition-colors"
      style={{
        padding: note ? '7px 11px' : '6px 11px',
        borderRadius: radius.sm,
        fontSize: 12,
        fontWeight: on ? 700 : 400,
        color: on ? onDark.primary : onDark.secondary,
        backgroundColor: on ? tok.surface : 'transparent',
        border: `1px solid ${on ? onDark.primary : onDark.line}`,
      }}
    >
      {children}
      {note && <span className="block" style={{ ...small, fontSize: 10.5, fontWeight: 400 }}>{note}</span>}
    </button>
  )
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div style={{ marginTop: 11 }}>
      <div style={{ ...small, fontSize: 11, marginBottom: 5 }}>{label}</div>
      {children}
    </div>
  )
}

/** La cara de un campo de texto o de un selector, ya con su valor. */
export function InputFace({ children, select = false, muted = false }: { children: ReactNode; select?: boolean; muted?: boolean }) {
  return (
    <div
      className="flex items-center justify-between"
      style={{ padding: '7px 11px', borderRadius: radius.sm, fontSize: 12.5, border: `1px solid ${onDark.line}`, backgroundColor: tok.surface, color: muted ? onDark.tertiary : onDark.primary }}
    >
      <span>{children}</span>
      {select && <ChevronDown size={13} strokeWidth={1.8} color={onDark.tertiary} />}
    </div>
  )
}

const btn: CSSProperties = { padding: '9px 12px', borderRadius: radius.sm, fontSize: 12.5, fontWeight: 700, whiteSpace: 'nowrap' }

export function PrimaryButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" onClick={onClick} className="cursor-pointer max-sm:flex-auto" style={{ ...btn, border: 'none', color: color.surface, backgroundColor: color.red }}>
      {children}
    </button>
  )
}

export function GhostButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" onClick={onClick} className="cursor-pointer max-sm:flex-auto" style={{ ...btn, fontWeight: 400, color: onDark.secondary, backgroundColor: 'transparent', border: `1px solid ${onDark.line}` }}>
      {children}
    </button>
  )
}

/** Diálogo dentro de la ventana, como los de la app: cubre la escena y se cierra tocando fuera. */
export function SceneDialog({ title, desc, onClose, children, footer }: { title: string; desc: string; onClose: () => void; children: ReactNode; footer: ReactNode }) {
  return (
    <div className="absolute inset-0 flex items-center justify-center" style={{ zIndex: 5, backgroundColor: 'rgba(18,20,21,0.28)', borderRadius: 10 }} onClick={onClose}>
      <Reveal
        className="flex flex-col"
        style={{ width: 'min(480px, 100%)', maxHeight: '100%', borderRadius: 14, backgroundColor: tok.page, border: `1px solid ${onDark.line}`, boxShadow: '0 26px 60px -24px rgba(18,20,21,0.55)' }}
      >
        <div role="dialog" aria-label={title} className="flex flex-col min-h-0" onClick={e => e.stopPropagation()}>
          <div className="flex items-start justify-between" style={{ gap: 12, padding: '14px 16px 0' }}>
            <div>
              <div style={{ ...strong, fontSize: 15 }}>{title}</div>
              <div style={{ ...small, fontSize: 11.5, marginTop: 1 }}>{desc}</div>
            </div>
            <button type="button" onClick={onClose} aria-label="Cerrar" className="cursor-pointer" style={{ border: 'none', background: 'none', color: onDark.tertiary, padding: 2 }}>
              <X size={16} strokeWidth={2} />
            </button>
          </div>
          <div className="scene-scroll min-h-0" style={{ overflowY: 'auto', padding: '2px 16px 12px' }}>
            {children}
          </div>
          <div className="flex flex-wrap-reverse justify-end" style={{ gap: 8, padding: '10px 14px 14px', borderTop: `1px solid ${onDark.lineSoft}` }}>
            {footer}
          </div>
        </div>
      </Reveal>
    </div>
  )
}

/** Renglones «rótulo — valor» de un resumen. */
export function Lines({ rows }: { rows: readonly (readonly string[])[] }) {
  return (
    <div className="glass" style={{ borderRadius: radius.sm, padding: '2px 11px', backgroundColor: tok.tint1 }}>
      {rows.map(([k, v], i) => (
        <div key={k} className="flex items-baseline justify-between" style={{ gap: 10, padding: '6px 0', fontSize: 12, borderBottom: i < rows.length - 1 ? `1px solid ${onDark.lineSoft}` : undefined }}>
          <span style={{ color: onDark.tertiary }}>{k}</span>
          <b style={{ color: onDark.primary, fontVariantNumeric: 'tabular-nums' }}>{v}</b>
        </div>
      ))}
    </div>
  )
}

/** Lo que rueda dentro de la escena. Navegando, rueda; en el recorrido guiado no (ver WebinarScene). */
const scrollArea = (guided: boolean): CSSProperties => ({ overflowY: guided ? 'hidden' : 'auto', paddingBottom: 8 })

/* ─────────────────────────── Llamadas ─────────────────────────── */

type CallView = { dialog: Exclude<CallResult, 'pending'> | null; result: CallResult; note: string }

const LLAMADAS_STEPS = [2600, 3400, 3000] as const
const LLAMADAS_GUIDE: readonly CallView[] = [
  { dialog: null, result: 'pending', note: '' },
  { dialog: 'sale', result: 'pending', note: '' },
  { dialog: null, result: 'sale', note: llamadasScene.sale.done },
]

export function LlamadasScene({ guided = false, onInteract }: SceneProps) {
  const d = llamadasScene
  const step = useGuide(LLAMADAS_STEPS, guided)
  const [free, setFree] = useState<CallView>(LLAMADAS_GUIDE[0])
  const [structure, setStructure] = useState(1)
  const [intent, setIntent] = useState(0)
  const [date, setDate] = useState(1)
  const [channel, setChannel] = useState(0)
  const [reason, setReason] = useState(0)

  const view = guided ? LLAMADAS_GUIDE[step] : free
  const act = (next: CallView) => {
    onInteract?.()
    setFree(next)
  }
  const touch = <T,>(set: (v: T) => void) => (v: T) => {
    onInteract?.()
    setFree(view)
    set(v)
  }

  const count = (k: Exclude<CallResult, 'pending'>) => d.base[k] + (view.result === k ? 1 : 0)
  const total = count('sale') + count('follow_up') + count('lost')
  const cells = [
    { label: d.kpiLabels[0], value: total, fmt: 'int' as const },
    { label: d.kpiLabels[1], value: count('sale'), fmt: 'int' as const, good: true },
    { label: d.kpiLabels[2], value: count('follow_up'), fmt: 'int' as const },
    { label: d.kpiLabels[3], value: count('lost'), fmt: 'int' as const },
    { label: d.kpiLabels[4], value: (count('sale') / total) * 100, fmt: 'pct' as const },
  ]

  const actionIcons = { sale: Check, follow_up: Clock, lost: X } as const
  const actions = (
    <span className="inline-flex" style={{ gap: 4 }}>
      {(['sale', 'follow_up', 'lost'] as const).map(k => {
        const Icon = actionIcons[k]
        return (
          <button
            key={k}
            type="button"
            title={d.actions[k]}
            aria-label={d.actions[k]}
            onClick={() => act({ dialog: k, result: 'pending', note: '' })}
            className="inline-flex items-center cursor-pointer hover:!border-[color:var(--fg-3)] transition-colors"
            style={{ gap: 5, padding: '4px 6px', borderRadius: 7, fontSize: 11, color: k === 'sale' ? tok.good : k === 'lost' ? tok.bad : onDark.secondary, backgroundColor: tok.surface, border: `1px solid ${onDark.line}` }}
          >
            <Icon size={12} strokeWidth={2.4} />
            <span className="hidden lg:inline">{d.actionsShort[k]}</span>
          </button>
        )
      })}
    </span>
  )
  const undo = (
    <button
      type="button"
      onClick={() => act({ dialog: null, result: 'pending', note: '' })}
      title={d.reset}
      aria-label={d.reset}
      className="inline-flex items-center cursor-pointer"
      style={{ gap: 5, fontSize: 11, color: onDark.tertiary, background: 'none', border: 'none', padding: 0 }}
    >
      <RotateCcw size={12} strokeWidth={2} />
      <span className="hidden lg:inline">Deshacer</span>
    </button>
  )

  const close = () => act({ dialog: null, result: view.result, note: view.note })
  const cancel = <GhostButton onClick={close}>{d.cancel}</GhostButton>

  return (
    <div className="relative flex flex-col h-full">
      <AppHeader title={d.title} sub={d.sub} />

      <div key={view.result} className="flex-shrink-0">
        <KpiGrid cells={cells} cols="grid-cols-2 sm:grid-cols-5" />
      </div>

      <div className="flex-1 min-h-0 scene-scroll" style={{ ...scrollArea(guided), marginTop: 10 }}>
        {view.note && (
          <Reveal className="flex items-start" style={{ gap: 9, padding: '9px 12px', marginBottom: 10, borderRadius: radius.sm, fontSize: 12, lineHeight: '17px', color: onDark.primary, backgroundColor: GOOD_BG, border: `1px solid ${GOOD_LINE}` }}>
            <Check size={14} strokeWidth={2.6} color={tok.good} style={{ flexShrink: 0, marginTop: 2 }} />
            <span>{view.note}</span>
          </Reveal>
        )}
        <DataTable
          cols={[{ label: d.headers[0], left: true }, { label: d.headers[1], mobile: false }, { label: d.headers[2], mobile: false }, { label: d.headers[3] }, { label: d.headers[4], mobile: false }, { label: d.headers[5] }]}
          rows={d.rows.map((r, i) => {
            const result = i === 0 ? view.result : r.result
            return [
              <span className="block" style={{ whiteSpace: 'normal' }}>
                <span style={{ fontSize: 12.5, color: onDark.primary, whiteSpace: 'nowrap' }}>{r.client}</span>
                <span className="block sm:hidden" style={{ ...small, fontSize: 10.5 }}><span style={{ whiteSpace: 'nowrap' }}>{r.closer}</span> · <span style={{ whiteSpace: 'nowrap' }}>{r.date}</span></span>
              </span>,
              <span style={{ color: onDark.secondary }}>{r.closer}</span>,
              <span style={{ color: onDark.secondary }}>{r.date}</span>,
              <ResultPill kind={result} label={d.resultLabels[result]} />,
              <span style={{ color: onDark.tertiary }}>{r.recording}</span>,
              i !== 0 ? <span style={{ color: onDark.faint }}>—</span> : result === 'pending' ? actions : undo,
            ]
          })}
        />
      </div>

      {view.dialog === 'sale' && (
        <SceneDialog
          title={d.sale.title}
          desc={d.sale.desc}
          onClose={close}
          footer={
            <>
              {cancel}
              <PrimaryButton onClick={() => act({ dialog: null, result: 'sale', note: d.sale.done })}>{d.sale.submit}</PrimaryButton>
            </>
          }
        >
          <div className="grid grid-cols-2" style={{ gap: 10 }}>
            <Field label={d.sale.funnelLabel}>
              <InputFace muted>
                <span className="inline-flex items-center flex-wrap" style={{ gap: 6 }}>
                  <span style={{ color: onDark.primary }}>{d.sale.funnel}</span>
                  <span className="inline-flex items-center" style={{ gap: 4, fontSize: 10.5, color: tok.good }}>
                    <Link2 size={11} strokeWidth={2.2} />
                    {d.sale.funnelAuto}
                  </span>
                </span>
              </InputFace>
            </Field>
            <Field label={d.sale.amountLabel}><InputFace>{fmtMoney(d.sale.amount)}</InputFace></Field>
          </div>
          <Field label={d.sale.structureLabel}>
            <Segmented options={d.sale.structures.map(s => s.label)} active={d.sale.structures[structure].label} onSelect={touch((o: string) => setStructure(d.sale.structures.findIndex(s => s.label === o)))} />
            <div style={{ height: 8 }} />
            <Lines rows={d.sale.structures[structure].lines} />
          </Field>
          <Field label={d.sale.methodLabel}><InputFace select>{d.sale.method}</InputFace></Field>
          <Field label={d.sale.commissionsLabel}>
            <Lines rows={d.sale.commissions} />
            <FootNote>{d.sale.commissionsNote}</FootNote>
          </Field>
        </SceneDialog>
      )}

      {view.dialog === 'follow_up' && (
        <SceneDialog
          title={d.followUp.title}
          desc={d.followUp.desc}
          onClose={close}
          footer={
            <>
              {cancel}
              <PrimaryButton
                onClick={() =>
                  act({ dialog: null, result: 'follow_up', note: d.followUp.done.replace('{date}', d.followUp.dates[date].toLowerCase()).replace('{channel}', d.followUp.channels[channel]) })
                }
              >
                {d.followUp.submit}
              </PrimaryButton>
            </>
          }
        >
          <Field label={d.followUp.intentLabel}>
            <div className="grid grid-cols-2" style={{ gap: 6 }}>
              {d.followUp.intents.map((x, i) => (
                <Chip key={x.label} on={i === intent} onClick={() => touch(setIntent)(i)} note={x.note}>{x.label}</Chip>
              ))}
            </div>
          </Field>
          <Field label={d.followUp.dateLabel}>
            <div className="flex flex-wrap" style={{ gap: 6 }}>
              {d.followUp.dates.map((x, i) => <Chip key={x} on={i === date} onClick={() => touch(setDate)(i)}>{x}</Chip>)}
            </div>
          </Field>
          <Field label={d.followUp.channelLabel}>
            <div className="flex flex-wrap" style={{ gap: 6 }}>
              {d.followUp.channels.map((x, i) => <Chip key={x} on={i === channel} onClick={() => touch(setChannel)(i)}>{x}</Chip>)}
            </div>
          </Field>
          <Field label={d.followUp.notesLabel}><InputFace muted>{d.followUp.notes}</InputFace></Field>
        </SceneDialog>
      )}

      {view.dialog === 'lost' && (
        <SceneDialog
          title={d.lost.title}
          desc={d.lost.desc}
          onClose={close}
          footer={
            <>
              {cancel}
              <PrimaryButton onClick={() => act({ dialog: null, result: 'lost', note: d.lost.done.replace('{reason}', d.lost.reasons[reason].toLowerCase()) })}>{d.lost.submit}</PrimaryButton>
            </>
          }
        >
          <Field label={d.lost.reasonLabel}>
            <div className="flex flex-wrap" style={{ gap: 6 }}>
              {d.lost.reasons.map((x, i) => <Chip key={x} on={i === reason} onClick={() => touch(setReason)(i)}>{x}</Chip>)}
            </div>
          </Field>
          <Field label={d.lost.notesLabel}><InputFace muted>{d.lost.notes}</InputFace></Field>
        </SceneDialog>
      )}
    </div>
  )
}

/* ─────────────────────────── Auditorías ─────────────────────────── */

type AuditView = { open: number | null; phase: number | null }

const AUDIT_STEPS = [2400, 3000, 3600] as const
const AUDIT_GUIDE: readonly AuditView[] = [
  { open: null, phase: null },
  { open: 0, phase: null },
  { open: 0, phase: 3 },
]

const scoreColor = (n: number) => (n >= 80 ? tok.good : n < 60 ? tok.bad : onDark.primary)
const resultKind = (r: Audit['result']): CallResult => (r === 'Venta' ? 'sale' : r === 'Seguimiento' ? 'follow_up' : 'lost')

function Card({ title, children, style }: { title?: string; children: ReactNode; style?: CSSProperties }) {
  return (
    <div className="glass" style={{ borderRadius: 14, overflow: 'hidden', ...style }}>
      {title && <div style={{ ...strong, fontSize: 13, padding: '10px 14px', borderBottom: `1px solid ${onDark.lineSoft}` }}>{title}</div>}
      {children}
    </div>
  )
}

function Bullets({ icon, title, items }: { icon: ReactNode; title: string; items: string[] }) {
  return (
    <div style={{ padding: '10px 14px 4px' }}>
      <div className="flex items-center" style={{ ...small, gap: 6, marginBottom: 5 }}>{icon} {title}</div>
      <ul style={{ margin: 0, paddingLeft: 17, fontSize: 12.5, lineHeight: '19px', color: onDark.primary, listStyle: 'disc' }}>
        {items.map(x => <li key={x}>{x}</li>)}
      </ul>
    </div>
  )
}

function AuditDetail({ a, phase, onPhase, onBack, mapRef }: { a: Audit; phase: number | null; onPhase: (i: number | null) => void; onBack: () => void; mapRef: React.RefObject<HTMLDivElement | null> }) {
  const L = auditoriasScene.labels
  return (
    <>
      <Reveal className="flex items-center" style={{ gap: 10, marginBottom: 10 }}>
        <button type="button" onClick={onBack} aria-label={`Volver a ${auditoriasScene.back}`} className="flex items-center justify-center cursor-pointer" style={{ width: 28, height: 28, borderRadius: radius.sm, border: `1px solid ${onDark.line}`, backgroundColor: tok.surface, color: onDark.secondary }}>
          <ArrowLeft size={14} strokeWidth={2} />
        </button>
        <div className="min-w-0">
          <div className="flex items-center flex-wrap" style={{ gap: 7 }}>
            <span style={{ ...strong, fontSize: 16 }}>{a.client}</span>
            <span style={{ padding: '1px 8px', borderRadius: 6, fontSize: 10.5, color: onDark.secondary, backgroundColor: tok.tint2 }}>{a.type}</span>
            {a.qualified && <span style={{ padding: '1px 8px', borderRadius: 6, fontSize: 10.5, color: tok.good, backgroundColor: GOOD_BG }}>{auditoriasScene.qualifiedLabel}</span>}
          </div>
          <div style={{ ...small, fontSize: 11 }}>{a.closer} · {a.date} · {a.duration}</div>
        </div>
      </Reveal>

      <Reveal delay={0.05}>
        <Card>
          <div className="flex items-start justify-between" style={{ padding: '12px 14px 10px', borderBottom: `1px solid ${onDark.lineSoft}` }}>
            <div>
              <div style={small}>{L.score}</div>
              <div style={{ ...strong, fontSize: 34, lineHeight: '38px', color: scoreColor(a.score) }}>
                {a.score}
                <span style={{ fontSize: 14, fontWeight: 400, color: onDark.tertiary }}> /100</span>
              </div>
            </div>
            <ResultPill kind={resultKind(a.result)} label={a.result} />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4">
            {[[L.amount, a.amount], [L.urgency, a.urgency], [L.mood, a.mood], [L.duration, a.duration]].map(([k, v]) => (
              <div key={k} style={{ padding: '9px 14px 10px' }}>
                <div style={{ ...small, fontSize: 10.5 }}>{k}</div>
                <div style={{ fontSize: 12.5, lineHeight: '17px', color: onDark.primary, marginTop: 2 }}>{v}</div>
              </div>
            ))}
          </div>
        </Card>
      </Reveal>

      <div ref={mapRef} style={{ height: 10 }} />
      <Reveal delay={0.1}>
        <Card title={L.map}>
          {a.phases.map((f, i) => {
            const open = phase === i
            return (
              <button
                key={f.name}
                type="button"
                aria-expanded={open}
                onClick={() => onPhase(open ? null : i)}
                className="block w-full text-left cursor-pointer"
                style={{ padding: '9px 14px 10px', background: open ? tok.tint1 : 'none', border: 'none', borderBottom: i < a.phases.length - 1 ? `1px solid ${onDark.lineSoft}` : undefined }}
              >
                <span className="flex items-baseline" style={{ gap: 9 }}>
                  <span style={{ ...small, fontSize: 10.5 }}>{String(i + 1).padStart(2, '0')}</span>
                  <span style={{ fontSize: 12.5, fontWeight: 700, color: onDark.primary }}>{f.name}</span>
                  <span className="hidden sm:inline" style={{ ...small, fontSize: 10.5 }}>{f.range}</span>
                  <span className="flex-1" />
                  <span style={{ ...strong, fontSize: 13, color: scoreColor(f.score) }}>{f.score}</span>
                  <ChevronDown size={13} strokeWidth={2} color={onDark.tertiary} style={{ transform: open ? 'rotate(180deg)' : undefined, transition: 'transform .2s', alignSelf: 'center' }} />
                </span>
                <span className="block" style={{ margin: '6px 0 5px' }}>
                  <Meter pct={f.score} delay={0.15 + i * 0.05} tone={f.score >= 80 ? 'good' : f.score < 60 ? 'red' : 'neutral'} height={5} />
                </span>
                <span className="block" style={{ ...small, fontSize: 11.5, lineHeight: '16px' }}>{f.insight}</span>
                {open && <span className="block" style={{ fontSize: 12, lineHeight: '17px', color: onDark.primary, marginTop: 5 }}>{f.detail}</span>}
              </button>
            )
          })}
        </Card>
      </Reveal>

      <div className="grid grid-cols-1 md:grid-cols-2" style={{ gap: 10, marginTop: 10 }}>
        <Card title={L.insights}>
          <Bullets icon={<Check size={12} strokeWidth={2.4} color={tok.good} />} title={L.helped} items={a.helped} />
          <Bullets icon={<X size={12} strokeWidth={2.4} color={tok.bad} />} title={L.risked} items={a.risked} />
          <div style={{ padding: '10px 14px 12px' }}>
            <div style={{ ...small, marginBottom: 5 }}>{L.costliest}</div>
            <div style={{ padding: '9px 11px', borderRadius: radius.sm, backgroundColor: BAD_BG, border: `1px solid ${BAD_LINE}` }}>
              <div style={{ fontSize: 12.5, lineHeight: '18px', color: onDark.primary }}>{a.costliest.text}</div>
              <div style={{ fontSize: 11.5, lineHeight: '16px', fontStyle: 'italic', color: onDark.secondary, borderLeft: `2px solid ${BAD_LINE}`, paddingLeft: 8, margin: '6px 0 5px' }}>«{a.costliest.quote}»</div>
              <div className="flex items-center" style={{ ...small, fontSize: 10.5, gap: 5 }}><Clock size={11} strokeWidth={2} /> {a.costliest.at}</div>
            </div>
          </div>
        </Card>
        <Card title={L.plan}>
          {a.plan.map((x, i) => (
            <div key={x.action} style={{ padding: '10px 14px', borderBottom: i < a.plan.length - 1 ? `1px solid ${onDark.lineSoft}` : undefined }}>
              <div className="flex items-center justify-between" style={{ gap: 8 }}>
                <span style={{ ...small, fontSize: 10.5 }}>{String(i + 1).padStart(2, '0')}</span>
                <span style={{ padding: '1px 8px', borderRadius: 6, fontSize: 10.5, color: i === 0 ? onDark.primary : onDark.tertiary, backgroundColor: tok.tint2 }}>{x.impact}</span>
              </div>
              <div style={{ fontSize: 12.5, fontWeight: 700, color: onDark.primary, marginTop: 3 }}>{x.action}</div>
              <div style={{ ...small, fontSize: 11.5, lineHeight: '16px', marginTop: 2 }}>{x.detail}</div>
            </div>
          ))}
        </Card>
      </div>
    </>
  )
}

export function AuditoriasScene({ guided = false, onInteract }: SceneProps) {
  const d = auditoriasScene
  const step = useGuide(AUDIT_STEPS, guided)
  const [free, setFree] = useState<AuditView>(AUDIT_GUIDE[0])
  const view = guided ? AUDIT_GUIDE[step] : free
  const act = (next: AuditView) => {
    onInteract?.()
    setFree(next)
  }

  // En el recorrido guiado, al abrir una fase la ventana baja sola hasta el mapa de la llamada.
  const scroller = useRef<HTMLDivElement>(null)
  const mapRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const box = scroller.current
    if (!box || !guided) return
    const top = view.phase !== null && mapRef.current ? mapRef.current.offsetTop - box.offsetTop : 0
    box.scrollTo({ top, behavior: 'smooth' })
  }, [guided, view.open, view.phase])

  const audit = view.open === null ? null : d.audits[view.open]

  return (
    <div className="flex flex-col h-full">
      {!audit && <AppHeader title={d.title} sub={d.sub} />}
      <div ref={scroller} key={view.open ?? 'lista'} className="relative flex-1 min-h-0 scene-scroll" style={scrollArea(guided)}>
        {audit ? (
          <AuditDetail a={audit} phase={view.phase} onPhase={i => act({ open: view.open, phase: i })} onBack={() => act({ open: null, phase: null })} mapRef={mapRef} />
        ) : (
          <>
            <KpiGrid cells={d.kpis.map(k => ({ ...k, fmt: k.fmt as keyof typeof FORMATS }))} cols="grid-cols-3" compact />
            <div style={{ height: 10 }} />
            <DataTable
              cols={[{ label: d.headers[0], left: true }, { label: d.headers[1], mobile: false }, { label: d.headers[2], mobile: false }, { label: d.headers[3], mobile: false }, { label: d.headers[4], mobile: false }, { label: d.headers[5] }, { label: d.headers[6], left: true, mobile: false }]}
              rows={d.audits.map((a, i) => {
                const open = () => act({ open: i, phase: null })
                return [
                  <button type="button" onClick={open} className="cursor-pointer text-left" style={{ background: 'none', border: 'none', padding: 0, whiteSpace: 'normal' }}>
                    <span style={{ fontSize: 12.5, fontWeight: 700, color: onDark.primary, textDecoration: 'underline', textDecorationColor: 'var(--line)', textUnderlineOffset: 3 }}>{a.client}</span>
                    <span className="block sm:hidden" style={{ ...small, fontSize: 10.5 }}>{a.closer} · {a.date} · {a.result}</span>
                  </button>,
                  <span style={{ color: onDark.secondary }}>{a.closer}</span>,
                  <span style={{ color: onDark.secondary }}>{a.date}</span>,
                  <span style={{ color: onDark.secondary }}>{a.type}</span>,
                  <span style={{ color: onDark.tertiary }}>{a.duration}</span>,
                  <b style={{ color: scoreColor(a.score) }}>{a.score}</b>,
                  <span className="block truncate" style={{ maxWidth: 300, textAlign: 'left', color: onDark.tertiary, fontSize: 11.5 }}>{a.summary}</span>,
                ]
              })}
            />
            <FootNote>Toca una llamada para ver su auditoría.</FootNote>
          </>
        )}
      </div>
    </div>
  )
}

/* ─────────────────────────── Equipo ─────────────────────────── */

const EQUIPO_STEPS = [3600, 3200] as const
const pct = (a: number, b: number) => `${Math.round((a / b) * 100)} %`

export function EquipoScene({ guided = false, onInteract }: SceneProps) {
  const d = equipoScene
  const step = useGuide(EQUIPO_STEPS, guided)
  const [free, setFree] = useState(0)
  const role = guided ? step : free

  const sum = <T extends Record<string, number | string>>(rows: T[], k: keyof T) => rows.reduce((t, r) => t + (r[k] as number), 0)
  const c = d.closers
  const s = d.setters

  return (
    <div className="flex flex-col h-full">
      <AppHeader
        title={d.title}
        sub={d.sub}
        right={
          <Segmented
            options={d.roles}
            active={d.roles[role]}
            onSelect={o => {
              onInteract?.()
              setFree(d.roles.indexOf(o))
            }}
          />
        }
      />
      <div key={role} className="flex-1 min-h-0 scene-scroll" style={scrollArea(guided)}>
        <KpiGrid cells={d.kpis.map(k => ({ ...k, fmt: k.fmt as keyof typeof FORMATS }))} cols="grid-cols-2 sm:grid-cols-4" />
        <div style={{ height: 12 }} />
        <BlockTitle title={d.tableTitle} sub={d.foot} />
        {role === 0 ? (
          <DataTable
            cols={d.closerHeaders.map((label, i) => ({ label, left: i === 0, mobile: [0, 3, 5, 6].includes(i) }))}
            rows={c.map(r => [
              <b>{r.name}</b>,
              fmtInt(r.booked),
              fmtInt(r.attended),
              pct(r.attended, r.booked),
              fmtInt(r.sales),
              <b>{pct(r.sales, r.attended)}</b>,
              fmtMoney(r.revenue),
              <span style={{ color: tok.good }}>{fmtMoney(r.collected)}</span>,
            ])}
            foot={[d.total, fmtInt(sum(c, 'booked')), fmtInt(sum(c, 'attended')), pct(sum(c, 'attended'), sum(c, 'booked')), fmtInt(sum(c, 'sales')), pct(sum(c, 'sales'), sum(c, 'attended')), fmtMoney(sum(c, 'revenue')), fmtMoney(sum(c, 'collected'))]}
          />
        ) : (
          <DataTable
            cols={d.setterHeaders.map((label, i) => ({ label, left: i === 0, mobile: [0, 1, 3, 5].includes(i) }))}
            rows={s.map(r => [<b>{r.name}</b>, fmtInt(r.booked), fmtInt(r.attended), pct(r.attended, r.booked), fmtInt(r.sales), <b>{pct(r.sales, r.booked)}</b>])}
            foot={[d.total, fmtInt(sum(s, 'booked')), fmtInt(sum(s, 'attended')), pct(sum(s, 'attended'), sum(s, 'booked')), fmtInt(sum(s, 'sales')), pct(sum(s, 'sales'), sum(s, 'booked'))]}
          />
        )}
        <div style={{ height: 12 }} />
        <BlockTitle title={d.lostTitle} sub={d.lostSub} />
        <StepBars steps={d.lost} />
      </div>
    </div>
  )
}

/* ─────────────────────────── Calend-Fy: pestañas del editor ─────────────────────────── */

/** El interruptor encendido de un aviso. */
function SwitchOn({ label }: { label: string }) {
  return (
    <span role="img" aria-label={label} className="flex-shrink-0" style={{ width: 30, height: 17, borderRadius: radius.pill, backgroundColor: tok.good, padding: 2, display: 'inline-flex', justifyContent: 'flex-end' }}>
      <span style={{ width: 13, height: 13, borderRadius: '50%', backgroundColor: '#fff' }} />
    </span>
  )
}

export function AgendaTeamTab({ onInteract }: { onInteract?: () => void }) {
  const d = agendaTabs.team
  const [rule, setRule] = useState(0)
  const id = d.rules[rule].id as 'disponibilidad' | 'equitativo'
  const max = Math.max(...d.closers.map(c => c.week[id]))
  return (
    <>
      <BlockTitle title={d.title} sub={d.sub} />
      <div className="grid grid-cols-1 md:grid-cols-[1.25fr_1fr]" style={{ gap: 10 }}>
        <div>
          <div className="glass" style={{ borderRadius: 14, padding: '10px 14px 12px', marginBottom: 10 }}>
            <div style={{ ...small, fontSize: 11, marginBottom: 6 }}>{d.ruleLabel}</div>
            <Segmented
              options={d.rules.map(r => r.label)}
              active={d.rules[rule].label}
              onSelect={o => {
                onInteract?.()
                setRule(d.rules.findIndex(r => r.label === o))
              }}
            />
            <div style={{ fontSize: 12, lineHeight: '17px', color: onDark.secondary, marginTop: 8 }}>{d.rules[rule].note}</div>
          </div>
          <DataTable
            key={rule}
            cols={d.headers.map((label, i) => ({ label, left: i === 0, mobile: i !== 1 }))}
            rows={d.closers.map((c, i) => [
              <b>{c.name}</b>,
              <span style={{ color: onDark.secondary }}>{c.priority}</span>,
              <span style={{ color: onDark.secondary }}>{c.cap}</span>,
              <span className="inline-flex items-center justify-end" style={{ gap: 8 }}>
                <span style={{ width: 56 }}><Meter pct={(c.week[id] / max) * 100} delay={0.1 + i * 0.06} height={5} /></span>
                <b style={{ minWidth: 16 }}>{c.week[id]}</b>
              </span>,
            ])}
          />
        </div>
        <div key={rule} className="glass" style={{ borderRadius: 14, padding: '12px 14px', alignSelf: 'start', backgroundColor: tok.tint1 }}>
          <div style={{ ...strong, fontSize: 13 }}>{d.whyTitle}</div>
          <div style={{ fontSize: 12.5, lineHeight: '19px', color: onDark.secondary, marginTop: 5 }}>{d.why[id]}</div>
          <FootNote>{d.foot}</FootNote>
        </div>
      </div>
    </>
  )
}

export function AgendaFormTab() {
  const d = agendaTabs.form
  return (
    <>
      <BlockTitle title={d.title} sub={d.sub} />
      <div className="glass" style={{ borderRadius: 14, padding: '2px 14px', maxWidth: 620 }}>
        {d.questions.map((q, i) => (
          <Reveal key={q.q} delay={i * 0.06} className="flex items-center justify-between" style={{ gap: 12, padding: '10px 0', borderBottom: i < d.questions.length - 1 ? `1px solid ${onDark.lineSoft}` : undefined }}>
            <span className="flex items-baseline" style={{ gap: 9, fontSize: 12.5, color: onDark.primary }}>
              <span style={{ ...small, fontSize: 10.5 }}>{String(i + 1).padStart(2, '0')}</span>
              {q.q}
            </span>
            <span style={{ padding: '1px 8px', borderRadius: 6, fontSize: 10.5, whiteSpace: 'nowrap', color: onDark.secondary, backgroundColor: tok.tint2 }}>{q.kind}</span>
          </Reveal>
        ))}
      </div>
      <FootNote>{d.foot}</FootNote>
    </>
  )
}

export function AgendaNoticesTab() {
  const d = agendaTabs.notices
  return (
    <>
      <BlockTitle title={d.title} sub={d.sub} />
      <div className="grid grid-cols-1 md:grid-cols-2" style={{ gap: 10 }}>
        {d.groups.map((g, gi) => (
          <Reveal key={g.who} delay={gi * 0.08} className="glass" style={{ borderRadius: 14, padding: '10px 14px 4px', alignSelf: 'start' }}>
            <div style={{ ...strong, fontSize: 13, marginBottom: 2 }}>{g.who}</div>
            {g.items.map((x, i) => (
              <div key={x.label} className="flex items-center justify-between" style={{ gap: 12, padding: '9px 0', borderTop: i > 0 ? `1px solid ${onDark.lineSoft}` : undefined }}>
                <span>
                  <span className="block" style={{ fontSize: 12.5, color: onDark.primary }}>{x.label}</span>
                  <span className="block" style={{ ...small, fontSize: 11 }}>{x.note}</span>
                </span>
                <SwitchOn label={d.on} />
              </div>
            ))}
          </Reveal>
        ))}
      </div>
    </>
  )
}

export function AgendaShareTab({ onInteract }: { onInteract?: () => void }) {
  const d = agendaTabs.share
  const [copied, setCopied] = useState<string | null>(null)
  const row = (key: string, label: ReactNode, url: string) => (
    <div key={key} className="flex items-center justify-between" style={{ gap: 12, padding: '9px 0', borderTop: `1px solid ${onDark.lineSoft}` }}>
      <span className="min-w-0">
        <span className="block" style={{ fontSize: 12.5, color: onDark.primary }}>{label}</span>
        <span className="flex items-center truncate" style={{ ...small, fontSize: 11, gap: 5 }}><Link2 size={11} strokeWidth={1.8} /> {url}</span>
      </span>
      <button
        type="button"
        onClick={() => {
          onInteract?.()
          setCopied(key)
        }}
        className="cursor-pointer flex-shrink-0"
        style={{ padding: '5px 10px', borderRadius: 7, fontSize: 11, color: copied === key ? tok.good : onDark.secondary, backgroundColor: tok.surface, border: `1px solid ${copied === key ? GOOD_LINE : onDark.line}` }}
      >
        {copied === key ? d.copied : d.copy}
      </button>
    </div>
  )
  return (
    <>
      <BlockTitle title={d.title} sub={d.sub} />
      <Reveal className="glass" style={{ borderRadius: 14, padding: '10px 14px 4px', maxWidth: 620 }}>
        <div style={{ ...strong, fontSize: 13, marginBottom: 6 }}>{d.publicLabel}</div>
        {row('publica', 'Llamada de diagnóstico', d.publicUrl)}
        <div style={{ ...strong, fontSize: 13, margin: '12px 0 6px' }}>{d.setterLabel}</div>
        {d.setters.map(x => row(x.name, x.name, x.url))}
      </Reveal>
      <FootNote>{d.foot}</FootNote>
    </>
  )
}
