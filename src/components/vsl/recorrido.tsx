import { useEffect, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { useReducedMotion } from 'framer-motion'
import { CalendarCheck, CircleDollarSign, ClipboardList, Megaphone, MonitorPlay, ReceiptText, Video, type LucideIcon } from 'lucide-react'

import { recorrido, type RecorridoPerson, type RecorridoStepId } from '../../content/vsl/recorrido'
import { onDark, radius, tok, type } from '../../lib/theme'
import { fmtMoney, small, strong, useGuide, type SceneProps } from '../sceneBase'
import { Count, FootNote, Meter, Reveal, Segmented, SelectFace, UnderlineTabs } from '../SceneKit'

/**
 * Atribución → Recorrido (estudio del VSL): la ficha de una persona con cada
 * paso del anuncio al cobro y, al lado, el embudo completo del lanzamiento con
 * la tasa de cada etapa. El paso en el que va la persona se marca en el embudo.
 * En el recorrido guiado los pasos se encienden uno por uno, primero los de
 * Carolina R. y después los de Esteban B. Datos: content/vsl/recorrido.ts.
 */

const d = recorrido
const N = 7

const ICONS: Record<RecorridoStepId, LucideIcon> = {
  anuncio: Megaphone,
  registro: ClipboardList,
  clases: MonitorPlay,
  agenda: CalendarCheck,
  llamada: Video,
  venta: ReceiptText,
  cobro: CircleDollarSign,
}

/** Recorrido guiado: siete pasos que se encienden y una pausa, por cada persona. */
const STEP_MS = 1150
const HOLD_MS = 3400
const GUIDE_MS: readonly number[] = [...Array(N).fill(STEP_MS), HOLD_MS, ...Array(N).fill(STEP_MS), HOLD_MS]

const goodSoft = `color-mix(in srgb, ${tok.good} 12%, transparent)`
const goodLine = `color-mix(in srgb, ${tok.good} 32%, transparent)`

function Pill({ children, good = false }: { children: ReactNode; good?: boolean }) {
  return (
    <span
      style={{
        display: 'inline-block',
        padding: '2px 9px',
        borderRadius: radius.pill,
        fontSize: 11,
        whiteSpace: 'nowrap',
        color: good ? tok.good : onDark.secondary,
        backgroundColor: good ? goodSoft : tok.tint2,
        border: `1px solid ${good ? goodLine : 'transparent'}`,
      }}
    >
      {children}
    </span>
  )
}

/* ─────────────────────────── La ficha de la persona ─────────────────────────── */

function Step({ person, i, lit, focus, onPick }: { person: RecorridoPerson; i: number; lit: number; focus: number; onPick: (i: number) => void }) {
  const s = person.steps[i]
  const Icon = ICONS[s.id]
  const on = i < lit
  const isFocus = i === focus
  const last = i === N - 1
  const node: CSSProperties = {
    width: 30,
    height: 30,
    borderRadius: '50%',
    flexShrink: 0,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: on ? tok.page : onDark.faint,
    backgroundColor: on ? (last ? tok.good : onDark.primary) : tok.surface,
    border: `1.5px ${on ? 'solid' : 'dashed'} ${on ? 'transparent' : onDark.line}`,
    boxShadow: isFocus && on ? `0 0 0 4px ${tok.tint2}` : 'none',
    transition: 'background-color .35s, color .35s, box-shadow .35s',
  }
  return (
    <button
      type="button"
      onClick={() => onPick(i)}
      className="flex w-full text-left cursor-pointer"
      style={{ gap: 12, background: 'none', border: 'none', padding: 0, color: onDark.primary }}
    >
      <span className="flex flex-col items-center flex-shrink-0" style={{ width: 30 }}>
        <span style={node}>
          <Icon size={14} strokeWidth={2} />
        </span>
        {!last && <span style={{ width: 2, flex: 1, minHeight: 10, backgroundColor: i < lit - 1 ? onDark.primary : onDark.line, transition: 'background-color .35s' }} />}
      </span>
      <span
        className="flex-1 min-w-0 block"
        style={{
          padding: '4px 10px 7px',
          marginBottom: last ? 0 : 3,
          borderRadius: 10,
          backgroundColor: isFocus && on ? tok.tint1 : 'transparent',
          opacity: on ? 1 : 0.42,
          transition: 'opacity .35s, background-color .35s',
        }}
      >
        <span className="flex items-baseline justify-between" style={{ gap: 10 }}>
          <span style={{ ...(type.label as CSSProperties), fontSize: 9.5, color: onDark.tertiary }}>{s.label}</span>
          <span style={{ ...small, fontSize: 11, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>{s.date}</span>
        </span>
        <span className="block" style={{ fontSize: 13, fontWeight: 700, letterSpacing: '-0.01em', marginTop: 2 }}>
          {s.title}
        </span>
        <span className="block" style={{ ...small, fontSize: 11.5, lineHeight: '16px', marginTop: 1 }}>
          {s.detail}
        </span>
        {s.chips && (
          <span className="flex flex-wrap" style={{ gap: 5, marginTop: 5 }}>
            {s.chips.map(c => (
              <span
                key={c.label}
                style={{
                  padding: '1px 8px',
                  borderRadius: 6,
                  fontSize: 10.5,
                  whiteSpace: 'nowrap',
                  color: c.on ? onDark.primary : onDark.faint,
                  backgroundColor: c.on ? tok.tint2 : 'transparent',
                  border: `1px ${c.on ? 'solid' : 'dashed'} ${c.on ? 'transparent' : onDark.line}`,
                  textDecoration: c.on ? undefined : 'line-through',
                }}
              >
                {c.label}
              </span>
            ))}
          </span>
        )}
      </span>
    </button>
  )
}

function PersonCard({ person, lit, focus, onPick }: { person: RecorridoPerson; lit: number; focus: number; onPick: (i: number) => void }) {
  const done = lit >= N
  return (
    <div className="min-w-0">
    <Reveal style={{ marginBottom: 8 }}>
      <div style={{ ...strong, fontSize: 14 }}>{d.cardTitle}</div>
      <div style={{ ...small, fontSize: 11 }}>{d.cardSub}</div>
    </Reveal>
    <Reveal className="glass" style={{ borderRadius: 14, overflow: 'hidden' }}>
      <div className="flex items-center justify-between flex-wrap" style={{ gap: 10, padding: '12px 16px', borderBottom: `1px solid ${onDark.lineSoft}` }}>
        <div className="flex items-center min-w-0" style={{ gap: 11 }}>
          <span
            className="flex items-center justify-center flex-shrink-0"
            style={{ width: 38, height: 38, borderRadius: '50%', backgroundColor: tok.tint2, fontSize: 12.5, fontWeight: 700, color: onDark.secondary }}
          >
            {person.initials}
          </span>
          <span className="min-w-0">
            <span className="block" style={{ ...strong, fontSize: 16 }}>{person.name}</span>
            <span className="block truncate" style={{ ...small, fontSize: 11 }}>{person.sub}</span>
          </span>
        </div>
        <span className="flex flex-wrap" style={{ gap: 6 }}>
          <Pill good>{person.tags[0]}</Pill>
          <Pill good={done}>{person.tags[1]}</Pill>
        </span>
      </div>
      <div style={{ padding: '12px 14px 8px' }}>
        {person.steps.map((_, i) => (
          <Step key={i} person={person} i={i} lit={lit} focus={focus} onPick={onPick} />
        ))}
      </div>
      <div className="grid grid-cols-3" style={{ borderTop: `1px solid ${onDark.lineSoft}`, backgroundColor: tok.tint1 }}>
        {person.summary.map((x, i) => (
          <div key={x.label} style={{ padding: '9px 14px 10px', borderLeft: i ? `1px solid ${onDark.lineSoft}` : undefined, opacity: done ? 1 : 0.45, transition: 'opacity .35s' }}>
            <div style={{ ...small, fontSize: 10.5 }}>{x.label}</div>
            <div style={{ ...strong, fontSize: 14, color: i === 2 && done ? tok.good : onDark.primary }}>{x.value}</div>
          </div>
        ))}
      </div>
    </Reveal>
    </div>
  )
}

/* ─────────────────────────── El embudo del lanzamiento ─────────────────────────── */

function HereTag({ name }: { name: string }) {
  return (
    <span style={{ marginLeft: 8, padding: '1px 8px', borderRadius: radius.pill, fontSize: 10.5, fontWeight: 700, color: tok.page, backgroundColor: onDark.primary, whiteSpace: 'nowrap' }}>
      {d.funnel.here} {name}
    </span>
  )
}

function StageRow({ label, value, rate, pct, on, who, good = false, delay }: { label: string; value: ReactNode; rate: string; pct: number; on: boolean; who: string; good?: boolean; delay: number }) {
  return (
    <Reveal
      delay={delay}
      style={{
        padding: '12px 14px 13px',
        borderRadius: 10,
        border: `1px solid ${on ? onDark.line : 'transparent'}`,
        backgroundColor: on ? tok.tint1 : 'transparent',
        transition: 'background-color .35s, border-color .35s',
      }}
    >
      <div className="flex items-baseline justify-between flex-wrap" style={{ gap: '4px 10px' }}>
        <span style={{ fontSize: 12.5, color: onDark.primary }}>
          {label}
          {on && <span className="hidden sm:inline"><HereTag name={who} /></span>}
        </span>
        <span style={{ ...strong, fontSize: 17, color: good ? tok.good : onDark.primary }}>{value}</span>
      </div>
      <div className="flex items-center" style={{ gap: 12, marginTop: 6 }}>
        <div className="flex-1 min-w-0">
          <Meter pct={pct} delay={delay + 0.1} tone={good ? 'good' : 'neutral'} height={8} />
        </div>
        <span style={{ ...small, fontSize: 11, whiteSpace: 'nowrap', minWidth: 118, textAlign: 'right' }}>{rate}</span>
      </div>
    </Reveal>
  )
}

function Funnel({ at, who }: { at: RecorridoStepId; who: string }) {
  const f = d.funnel
  const b = f.before
  const top = f.stages[0].value
  const prev = [b.clicks, ...f.stages.map(s => s.value)]
  const pctOf = (n: number) => `${(n * 100).toFixed(1)} %`
  const adOn = at === 'anuncio'
  return (
    <div className="min-w-0">
      <Reveal style={{ marginBottom: 8 }}>
        <div style={{ ...strong, fontSize: 14 }}>{f.title}</div>
        <div style={{ ...small, fontSize: 11 }}>{f.sub}</div>
      </Reveal>
      <div className="glass" style={{ borderRadius: 14, padding: 8 }}>
        <Reveal
          className="grid grid-cols-2"
          style={{
            borderRadius: 10,
            border: `1px solid ${adOn ? onDark.line : 'transparent'}`,
            backgroundColor: adOn ? tok.tint1 : 'transparent',
            transition: 'background-color .35s, border-color .35s',
            marginBottom: 4,
          }}
        >
          <div style={{ padding: '9px 12px' }}>
            <div style={{ ...small, fontSize: 11 }}>{b.impressionsLabel}</div>
            <div style={{ ...strong, fontSize: 17 }}>
              <Count to={b.impressions} delay={0.1} />
            </div>
          </div>
          <div style={{ padding: '9px 12px', borderLeft: `1px solid ${onDark.lineSoft}` }}>
            <div className="flex items-center flex-wrap" style={{ ...small, fontSize: 11, gap: 6 }}>
              {b.clicksLabel}
              {adOn && <HereTag name={who} />}
            </div>
            <div style={{ ...strong, fontSize: 17 }}>
              <Count to={b.clicks} delay={0.15} />
              <span style={{ ...small, fontWeight: 400, marginLeft: 8 }}>
                {b.ctrLabel} {pctOf(b.clicks / b.impressions)}
              </span>
            </div>
          </div>
        </Reveal>
        {f.stages.map((s, i) => (
          <StageRow
            key={s.label}
            label={s.label}
            value={<Count to={s.value} delay={0.2 + i * 0.08} duration={0.9} />}
            rate={`${pctOf(s.value / prev[i])} ${s.prevLabel}`}
            pct={Math.max(1.5, (s.value / top) * 100)}
            on={at === s.step}
            who={who}
            delay={0.1 + i * 0.07}
          />
        ))}
        <StageRow
          label={f.collected.label}
          value={<Count to={f.collected.value} format={fmtMoney} delay={0.65} duration={1} />}
          rate={`${Math.round((f.collected.value / f.collected.sold) * 100)} % ${f.collected.note} (${fmtMoney(f.collected.sold)})`}
          pct={(f.collected.value / f.collected.sold) * 100}
          on={at === f.collected.step}
          who={who}
          good
          delay={0.45}
        />
      </div>
      <FootNote>{f.foot}</FootNote>
    </div>
  )
}

/* ─────────────────────────── La escena ─────────────────────────── */

export function RecorridoScene({ guided = false, onInteract }: SceneProps) {
  const reduce = useReducedMotion()
  const step = useGuide(GUIDE_MS, guided)
  const [person, setPerson] = useState(0)
  const [auto, setAuto] = useState(reduce ? N : 1)
  const [picked, setPicked] = useState<number | null>(null)

  // Navegando, los pasos también se encienden uno tras otro al entrar; después se quedan.
  useEffect(() => {
    if (guided || auto >= N) return
    const id = setTimeout(() => setAuto(a => Math.min(N, a + 1)), 380)
    return () => clearTimeout(id)
  }, [guided, auto])

  const g = step % (N + 1)
  const who = guided ? (step <= N ? 0 : 1) : person
  const lit = guided ? Math.min(N, g + 1) : auto
  const focus = guided ? lit - 1 : (picked ?? lit - 1)
  const p = d.people[who]

  return (
    <div className="flex flex-col h-full">
      <UnderlineTabs tabs={d.nav} active={d.active} />
      <div className="flex flex-wrap items-center flex-shrink-0" style={{ gap: '8px 14px', marginBottom: 12 }}>
        <span className="flex items-center" style={{ gap: 8, ...small }}>
          {d.launchLabel} <SelectFace>{d.launch}</SelectFace>
        </span>
        <span className="flex items-center" style={{ gap: 8, ...small }}>
          {d.personLabel}
          <Segmented
            options={d.people.map(x => x.name)}
            active={p.name}
            onSelect={o => {
              onInteract?.()
              setPerson(d.people.findIndex(x => x.name === o))
              setPicked(null)
              setAuto(reduce ? N : 1)
            }}
          />
        </span>
      </div>
      <div
        className="flex-1 min-h-0 scene-scroll grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.12fr)]"
        style={{ gap: 16, alignContent: 'start', gridAutoRows: 'max-content', overflowY: guided ? 'hidden' : 'auto', paddingBottom: 8 }}
      >
        <PersonCard
          key={who}
          person={p}
          lit={lit}
          focus={focus}
          onPick={i => {
            onInteract?.()
            setPicked(i)
            setAuto(a => Math.max(a, i + 1))
          }}
        />
        <Funnel at={p.steps[focus].id} who={p.name} />
      </div>
    </div>
  )
}
