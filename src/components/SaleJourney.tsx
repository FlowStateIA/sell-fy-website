import type { CSSProperties, ReactNode } from 'react'
import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion'
import {
  CalendarPlus,
  Megaphone,
  CircleDollarSign,
  ClipboardCheck,
  LayoutDashboard,
  Pause,
  Phone,
  Play,
  ReceiptText,
  type LucideIcon,
} from 'lucide-react'

import { journey, money, type JourneyStepId } from '../content/productDemo'
import { cell, fig } from '../lib/demoStyle'
import { color, motion as mo, onDark, radius, space, type } from '../lib/theme'
import { Bar } from './demoKit'
import { Count } from './SceneKit'
import { Label } from './ui'

/**
 * El recorrido de una venta, del anuncio al tablero. Arriba, una línea de nodos
 * —la del logo— por la que viaja la venta sin detenerse; abajo, lo que se ve en
 * la app en el paso en que va. La ficha de cada paso entra deslizándose desde el
 * lado hacia el que se avanza.
 *
 * Es la sección que explica qué hace la herramienta: no describe módulos,
 * sigue una venta. La misma venta de las vistas navegables (Carla P.).
 *
 * Rediseñada el 2026-12-18 por pedido del dueño: más dinámica y más rápida
 * (antes era una lista vertical de pasos que cambiaba cada 5,2 s con un fundido).
 */

const ICONS: Record<JourneyStepId, LucideIcon> = {
  anuncio: Megaphone,
  agenda: CalendarPlus,
  llamada: Phone,
  auditoria: ClipboardCheck,
  venta: ReceiptText,
  cobro: CircleDollarSign,
  tablero: LayoutDashboard,
}

/** Cuánto dura cada paso cuando avanza solo: lo que tarda el punto en llegar al nodo siguiente. */
const STEP_MS = 2800
const N = journey.steps.length
/** Dónde queda el nodo `i` sobre la línea, en %. */
const at = (i: number) => (i / (N - 1)) * 100
/** La línea va del centro del primer nodo al centro del último: media columna de margen a cada lado. */
const EDGE = 100 / (2 * N)
const NODE = 34
const two = (n: number) => String(n).padStart(2, '0')
/** Entrada escalonada de las piezas de una ficha: rápida, para que alcance a verse entera. */
const stagger = (i: number) => 0.08 + i * 0.07
const snap = { type: 'spring', stiffness: 380, damping: 34, mass: 0.8 } as const

/* ─────────────────────────── Piezas de las escenas ─────────────────────────── */

/** Tarjeta de una escena: un fragmento de la app, sobre vidrio. */
function Scene({ title, meta, children }: { title: string; meta?: ReactNode; children: ReactNode }) {
  return (
    <div className="glass w-full" style={{ borderRadius: radius.md, padding: 18, maxWidth: 440 }}>
      <div className="flex items-center justify-between" style={{ gap: 12, marginBottom: 16 }}>
        <span style={{ fontSize: 13, fontWeight: 700, color: onDark.primary }}>{title}</span>
        {meta}
      </div>
      {children}
    </div>
  )
}

function Chip({ children, tone = 'neutral' }: { children: ReactNode; tone?: 'neutral' | 'good' }) {
  const good = tone === 'good'
  return (
    <span
      style={{
        padding: '4px 9px',
        borderRadius: radius.pill,
        fontSize: 11,
        fontWeight: 700,
        whiteSpace: 'nowrap',
        color: good ? color.sage : onDark.secondary,
        border: `1px solid ${good ? 'rgba(132,169,140,0.32)' : onDark.line}`,
        backgroundColor: good ? 'rgba(132,169,140,0.1)' : 'rgba(246,245,240,0.03)',
      }}
    >
      {children}
    </span>
  )
}

const rowStyle = (last: boolean): CSSProperties => ({
  gap: 12,
  padding: '10px 0',
  borderBottom: last ? undefined : `1px solid ${onDark.lineSoft}`,
})

/** Las etiquetas «rótulo: valor» de un registro o de una agenda, que caen una tras otra. */
function Fields({ fields }: { fields: readonly { label: string; value: string }[] }) {
  return (
    <div className="flex flex-wrap" style={{ gap: 8, marginTop: 18 }}>
      {fields.map((f, i) => (
        <motion.span
          key={f.label}
          initial={{ opacity: 0, y: 10, scale: 0.92 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ ...snap, delay: stagger(i) }}
          className="flex items-center"
          style={{
            gap: 7,
            padding: '7px 11px',
            borderRadius: radius.sm,
            border: `1px solid ${i === 0 ? 'rgba(236,60,50,0.34)' : onDark.line}`,
            backgroundColor: i === 0 ? 'rgba(236,60,50,0.08)' : 'rgba(246,245,240,0.03)',
            fontSize: 12,
          }}
        >
          <span style={{ color: onDark.tertiary }}>{f.label}</span>
          <span style={{ fontWeight: 700, color: onDark.primary }}>{f.value}</span>
        </motion.span>
      ))}
    </div>
  )
}

/** Un renglón que entra desde la izquierda. */
function Row({ i, last, children, className }: { i: number; last: boolean; children: ReactNode; className: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.28, delay: stagger(i), ease: mo.ease }}
      className={className}
      style={rowStyle(last)}
    >
      {children}
    </motion.div>
  )
}

/* ─────────────────────────── Escenas ─────────────────────────── */

function SceneAnuncio() {
  const d = journey.anuncio
  return (
    <Scene title={d.title} meta={<Chip tone="good">{d.status}</Chip>}>
      <div style={{ fontSize: 20, letterSpacing: '-0.03em', color: onDark.primary }}>{d.lead}</div>
      <div style={{ fontSize: 12.5, color: onDark.tertiary, marginTop: 4 }}>{d.when}</div>
      <Fields fields={d.fields} />
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: stagger(d.fields.length), ease: mo.ease }}
        className="flex flex-wrap items-center"
        style={{ gap: 6, marginTop: 16, paddingTop: 14, borderTop: `1px solid ${onDark.lineSoft}` }}
      >
        <span style={{ fontSize: 11.5, color: onDark.tertiary, marginRight: 4 }}>{d.metaLabel}</span>
        {d.metaEvents.map(e => (
          <Chip key={e}>{e}</Chip>
        ))}
      </motion.div>
    </Scene>
  )
}

function SceneAgenda() {
  const d = journey.agenda
  return (
    <Scene title={d.title} meta={<Chip tone="good">{d.status}</Chip>}>
      <div style={{ fontSize: 20, letterSpacing: '-0.03em', color: onDark.primary }}>{d.lead}</div>
      <div style={{ fontSize: 12.5, color: onDark.tertiary, marginTop: 4 }}>{d.when}</div>
      <Fields fields={d.fields} />
    </Scene>
  )
}

function SceneLlamada() {
  const d = journey.llamada
  const reduce = useReducedMotion()
  // El resultado se marca un instante después de entrar, como cuando el closer lo toca.
  const [picked, setPicked] = useState(false)
  useEffect(() => {
    const id = setTimeout(() => setPicked(true), 480)
    return () => clearTimeout(id)
  }, [])
  const marked = picked || !!reduce
  return (
    <Scene title={d.title}>
      <div style={{ fontSize: 12.5, color: onDark.tertiary, marginTop: -8 }}>{d.meta}</div>
      <Label tone="muted" style={{ marginTop: 20, marginBottom: 10 }}>
        {d.question}
      </Label>
      <div className="grid grid-cols-2" style={{ gap: 8 }}>
        {d.outcomes.map(o => {
          const on = marked && o === d.selected
          return (
            <motion.span
              key={o}
              initial={false}
              animate={{ scale: on ? [1, 1.08, 1] : 1 }}
              transition={{ duration: 0.36, ease: mo.ease }}
              className="text-center"
              style={{
                padding: '10px 8px',
                borderRadius: radius.sm,
                fontSize: 12.5,
                fontWeight: 700,
                transition: 'color .2s, border-color .2s',
                color: on ? color.surface : onDark.tertiary,
                border: `1px solid ${on ? 'rgba(255,196,190,0.85)' : onDark.line}`,
                backgroundImage: on ? 'linear-gradient(180deg, #f8776e, #ec3c32)' : undefined,
                backgroundColor: on ? undefined : 'rgba(246,245,240,0.02)',
                boxShadow: on ? '0 10px 26px -12px rgba(236,60,50,0.8)' : undefined,
              }}
            >
              {o}
            </motion.span>
          )
        })}
      </div>
    </Scene>
  )
}

function SceneAuditoria() {
  const d = journey.auditoria
  return (
    <Scene
      title={d.title}
      meta={
        <span style={{ fontSize: 12, color: onDark.tertiary }}>
          <span style={{ ...fig, fontSize: 20, color: onDark.primary }}>
            <Count to={d.score} duration={0.7} />
          </span>{' '}
          {d.scoreLabel}
        </span>
      }
    >
      <div className="flex flex-col" style={{ gap: 10 }}>
        {d.phases.map((p, i) => {
          const review = p.value < d.reviewBelow
          return (
            <div key={p.label} className="grid items-center" style={{ gridTemplateColumns: '104px 1fr 26px', gap: 10 }}>
              <span style={{ fontSize: 12, color: review ? onDark.primary : onDark.secondary }}>{p.label}</span>
              <Bar pct={p.value} tone={review ? 'bad' : 'neutral'} height={5} delay={0.05 + i * 0.06} />
              <span style={{ ...cell, fontSize: 12, color: review ? color.red : onDark.primary }}>{p.value}</span>
            </div>
          )
        })}
      </div>
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.45, ease: mo.ease }}
        style={{
          marginTop: 16,
          padding: '11px 12px',
          borderRadius: radius.sm,
          border: '1px solid rgba(236,60,50,0.26)',
          backgroundColor: 'rgba(236,60,50,0.07)',
        }}
      >
        <Label style={{ marginBottom: 5 }}>{d.momentLabel}</Label>
        <div style={{ fontSize: 12.5, lineHeight: '19px', color: onDark.primary }}>{d.moment}</div>
      </motion.div>
    </Scene>
  )
}

function SceneVenta() {
  const d = journey.venta
  return (
    <Scene title={d.title} meta={<Chip>{d.offer}</Chip>}>
      <div style={{ ...fig, fontSize: 36, lineHeight: 1.05, color: onDark.primary }}>
        <Count to={d.amount} format={money} duration={0.8} />
      </div>
      <div style={{ marginTop: 14, borderTop: `1px solid ${onDark.lineSoft}` }}>
        {d.rows.map((r, i) => (
          <Row key={r.label} i={i + 1} last={i === d.rows.length - 1} className="flex items-baseline justify-between">
            <span style={{ fontSize: 12.5, color: onDark.tertiary }}>{r.label}</span>
            <span style={{ fontSize: 12.5, color: onDark.primary, textAlign: 'right' }}>{r.value}</span>
          </Row>
        ))}
      </div>
    </Scene>
  )
}

function SceneCobro() {
  const d = journey.cobro
  return (
    <Scene
      title={d.title}
      meta={
        <span style={{ fontSize: 12, color: onDark.tertiary }}>
          {d.collectedLabel}{' '}
          <span style={{ ...fig, color: color.sage }}>
            <Count to={d.collected} format={money} duration={0.8} />
          </span>
        </span>
      }
    >
      <Bar pct={(d.collected / d.total) * 100} tone="good" delay={0.1} />
      <div style={{ marginTop: 10 }}>
        {d.rows.map((r, i) => (
          <Row key={r.label} i={i + 1} last={i === d.rows.length - 1} className="flex items-center justify-between">
            <span style={{ fontSize: 12.5, color: onDark.primary }}>{r.label}</span>
            <span className="flex items-center" style={{ gap: 12 }}>
              <span style={{ fontSize: 11, fontWeight: 700, color: r.good ? color.sage : onDark.tertiary }}>{r.status}</span>
              <span style={{ ...cell, fontWeight: 700, color: onDark.primary, minWidth: 52 }}>{money(r.amount)}</span>
            </span>
          </Row>
        ))}
      </div>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3, delay: stagger(d.rows.length + 1) }}
        style={{ marginTop: 12, fontSize: 12, color: onDark.secondary }}
      >
        {d.commission}
      </motion.div>
    </Scene>
  )
}

function SceneTablero() {
  const d = journey.tablero
  return (
    <Scene title={d.title}>
      {d.rows.map((r, i) => (
        <Row key={r.label} i={i} last={i === d.rows.length - 1} className="flex items-center justify-between">
          <span className="min-w-0">
            <span className="block" style={{ fontSize: 11, color: onDark.tertiary }}>
              {r.label}
            </span>
            <span className="block" style={{ fontSize: 13.5, fontWeight: 700, color: onDark.primary }}>
              {r.value}
            </span>
          </span>
          <span style={{ fontSize: 12, color: onDark.secondary, textAlign: 'right' }}>{r.detail}</span>
        </Row>
      ))}
    </Scene>
  )
}

const SCENES: Record<JourneyStepId, () => ReactNode> = {
  anuncio: SceneAnuncio,
  agenda: SceneAgenda,
  llamada: SceneLlamada,
  auditoria: SceneAuditoria,
  venta: SceneVenta,
  cobro: SceneCobro,
  tablero: SceneTablero,
}

/* ─────────────────────────── El recorrido ─────────────────────────── */

/** La ficha entra desde el lado hacia el que se avanza y sale por el otro. */
const slide = {
  enter: (dir: number) => ({ x: dir * 64, opacity: 0, scale: 0.95, filter: 'blur(6px)' }),
  center: { x: 0, opacity: 1, scale: 1, filter: 'blur(0px)' },
  exit: (dir: number) => ({ x: dir * -64, opacity: 0, scale: 0.95, filter: 'blur(6px)' }),
}
const fade = { enter: { opacity: 0 }, center: { opacity: 1 }, exit: { opacity: 0 } }

export function SaleJourney() {
  const reduceMotion = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  // Sólo avanza mientras se ve: si no, al llegar ya iría por el paso cuatro.
  const inView = useInView(ref, { margin: '-25% 0px -25% 0px' })
  // `dir`: hacia dónde se avanzó (1 adelante, -1 atrás). `cycle`: cuántas vueltas
  // lleva; al cambiar, la línea vuelve a empezar desde cero en vez de rebobinar.
  const [{ index, dir, cycle }, setState] = useState({ index: 0, dir: 1, cycle: 0 })
  const [auto, setAuto] = useState(true)
  const playing = auto && inView && !reduceMotion

  useEffect(() => {
    if (!playing) return
    const id = setTimeout(
      () => setState(s => (s.index === N - 1 ? { index: 0, dir: 1, cycle: s.cycle + 1 } : { ...s, index: s.index + 1, dir: 1 })),
      STEP_MS,
    )
    return () => clearTimeout(id)
  }, [playing, index])

  const goTo = (i: number) => {
    setAuto(false)
    setState(s => ({ index: i, dir: i >= s.index ? 1 : -1, cycle: s.cycle }))
  }

  const step = journey.steps[index]
  const SceneView = SCENES[step.id]
  // Mientras avanza solo, la línea y el punto van camino al nodo siguiente y
  // llegan justo cuando cambia el paso; en pausa se quedan en el nodo actual.
  const target = `${playing ? at(Math.min(index + 1, N - 1)) : at(index)}%`
  const travel = playing ? { duration: STEP_MS / 1000, ease: 'linear' as const } : { duration: 0.35, ease: mo.ease }

  return (
    <div ref={ref} style={{ marginTop: space.chapterBlock }}>
      {/* La línea de nodos: los siete pasos y la venta que viaja por ella */}
      <div className="relative lg:pt-9">
        <div className="relative">
          <div
            className="absolute"
            style={{ left: `${EDGE}%`, right: `${EDGE}%`, top: NODE / 2 - 1, height: 2, borderRadius: 2, backgroundColor: onDark.line }}
          >
            <motion.div
              key={`l${cycle}`}
              initial={{ width: `${at(index)}%` }}
              animate={{ width: target }}
              transition={travel}
              style={{ height: '100%', borderRadius: 2, backgroundColor: color.red, boxShadow: `0 0 14px ${color.red}` }}
            />
            <motion.div
              key={`p${cycle}`}
              aria-hidden="true"
              className="absolute"
              initial={{ left: `${at(index)}%` }}
              animate={{ left: target }}
              transition={travel}
              style={{ top: -4, width: 10, height: 10, marginLeft: -5, borderRadius: '50%', backgroundColor: '#fff', boxShadow: `0 0 0 3px rgba(236,60,50,0.55), 0 0 18px 4px ${color.red}` }}
            >
              {/* La venta que se está siguiendo, sobre el punto. El punto pasa por
                  debajo de los nodos: sale de uno y entra en el siguiente. */}
              <span
                className="hidden lg:block absolute"
                style={{ bottom: 20, left: '50%', transform: 'translateX(-50%)', padding: '3px 10px', borderRadius: radius.pill, fontSize: 11, fontWeight: 700, whiteSpace: 'nowrap', color: color.surface, backgroundColor: color.red }}
              >
                {journey.token}
              </span>
            </motion.div>
          </div>

          <div role="tablist" aria-label={journey.stepsLabel} className="relative grid" style={{ gridTemplateColumns: `repeat(${N}, minmax(0, 1fr))` }}>
            {journey.steps.map((s, i) => {
              const Icon = ICONS[s.id]
              const on = i === index
              const done = i < index
              return (
                <button
                  key={s.id}
                  role="tab"
                  aria-selected={on}
                  aria-label={s.label}
                  onClick={() => goTo(i)}
                  className="tap group flex flex-col items-center cursor-pointer"
                  style={{ gap: 10, padding: 0, border: 'none', background: 'none' }}
                >
                  <motion.span
                    animate={{ scale: on ? [1, 1.3, 1.14] : 1 }}
                    transition={{ duration: 0.36, ease: mo.ease }}
                    className="flex items-center justify-center"
                    style={{
                      width: NODE,
                      height: NODE,
                      borderRadius: '50%',
                      transition: 'background-color .25s, border-color .25s, color .25s, box-shadow .25s',
                      border: `1px solid ${on ? 'rgba(255,196,190,0.85)' : done ? 'rgba(236,60,50,0.55)' : onDark.line}`,
                      backgroundColor: on ? color.red : done ? '#2A1513' : '#15181A',
                      color: on ? color.surface : done ? color.red : onDark.tertiary,
                      boxShadow: on ? '0 0 0 5px rgba(236,60,50,0.16), 0 10px 26px -8px rgba(236,60,50,0.9)' : undefined,
                    }}
                  >
                    <Icon size={15} strokeWidth={1.9} />
                  </motion.span>
                  <span
                    className="hidden lg:block text-center group-hover:!text-[color:var(--fg-1)] transition-colors"
                    style={{ fontSize: 12.5, lineHeight: '16px', letterSpacing: '-0.01em', maxWidth: 124, color: on ? onDark.primary : done ? onDark.secondary : onDark.tertiary }}
                  >
                    {s.label}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* El paso en que va: qué pasó y lo que se ve en la app */}
      <div className="glass relative overflow-hidden" style={{ borderRadius: radius.xl, marginTop: 18 }}>
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ background: 'radial-gradient(55% 70% at 72% 45%, rgba(236,60,50,0.14), transparent 70%)' }}
        />
        <button
          type="button"
          onClick={() => setAuto(a => !a)}
          aria-label={auto ? 'Pausar el recorrido' : 'Reanudar el recorrido'}
          title={auto ? 'Pausar' : 'Reanudar'}
          className="tap absolute flex items-center justify-center cursor-pointer"
          style={{ right: 14, top: 14, zIndex: 3, width: 30, height: 30, borderRadius: '50%', border: `1px solid ${onDark.line}`, backgroundColor: 'rgba(0,0,0,0.25)', color: onDark.secondary }}
        >
          {auto ? <Pause size={12} strokeWidth={2.2} /> : <Play size={12} strokeWidth={2.2} />}
        </button>

        <div className="relative grid grid-cols-1 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
          <div className="flex flex-col justify-start lg:justify-center min-h-[246px] min-[360px]:min-h-[236px] lg:min-h-0" style={{ padding: 'clamp(18px, 3vw, 36px)' }}>
            <div className="flex items-end" style={{ gap: 8 }}>
              {/* El número del paso rueda hacia arriba al cambiar */}
              <span className="relative overflow-hidden" style={{ width: 62, height: 46 }}>
                <AnimatePresence initial={false}>
                  <motion.span
                    key={index}
                    className="absolute left-0 top-0"
                    initial={{ y: reduceMotion ? 0 : dir * 46, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: reduceMotion ? 0 : dir * -46, opacity: 0 }}
                    transition={snap}
                    style={{ ...type.figure, fontSize: 44, lineHeight: '46px', color: color.red }}
                  >
                    {two(index + 1)}
                  </motion.span>
                </AnimatePresence>
              </span>
              <span style={{ ...type.figure, fontSize: 13, lineHeight: '13px', color: onDark.faint, marginBottom: 9 }}>/ {two(N)}</span>
            </div>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={step.id}
                initial={{ opacity: 0, x: reduceMotion ? 0 : dir * 18 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: reduceMotion ? 0 : dir * -18 }}
                transition={{ duration: 0.18, ease: mo.ease }}
              >
                <h3 style={{ ...(type.h2 as CSSProperties), fontSize: 'clamp(21px, 2.4vw, 28px)', color: onDark.primary, marginTop: 12 }}>{step.label}</h3>
                <p style={{ ...(type.lead as CSSProperties), fontSize: 15, lineHeight: '24px', color: onDark.secondary, marginTop: 8, maxWidth: 420 }}>
                  {step.caption}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="relative flex items-center justify-center min-h-[380px] min-[360px]:min-h-[358px] lg:min-h-[370px]" style={{ padding: '0 clamp(14px, 2.4vw, 28px) clamp(14px, 2.4vw, 28px)' }}>
            <AnimatePresence mode="popLayout" custom={dir} initial={false}>
              <motion.div
                key={step.id}
                role="tabpanel"
                custom={dir}
                variants={reduceMotion ? fade : slide}
                initial="enter"
                animate="center"
                exit="exit"
                transition={snap}
                className="w-full flex justify-center"
              >
                <SceneView />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  )
}
