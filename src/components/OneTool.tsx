import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion'
import { AudioLines, CalendarDays, Kanban, Megaphone, MonitorPlay, Percent, PhoneCall, Receipt, Users, Wallet, type LucideIcon } from 'lucide-react'

import { oneTool } from '../content/home'
import { color, motion as mo, onDark, radius, space, tok, type } from '../lib/theme'
import { AirtableLogo, CalendlyLogo, ExcelLogo, GoHighLevelLogo, MetaLogo, NotionLogo } from './BrandLogos'
import { Chapter } from './ChapterKit'

/**
 * Capítulo 01 — todo en una sola herramienta.
 *
 * Una sola escena que se repite: las seis herramientas que hoy se cruzan a mano
 * (Meta, GoHighLevel, Airtable, Notion, Excel, Calendly) están sueltas alrededor
 * de SellNode → viajan hacia el centro y se juntan → del centro salen, en el
 * mismo anillo, los diez módulos que quedan adentro. Casi sin texto: logos,
 * íconos y una frase al pie que pasa de «6 herramientas» a «1 herramienta».
 *
 * En escritorio es un anillo; en teléfono (no cabe) las herramientas y los
 * módulos comparten la misma celda y se cruzan. Con «reducir movimiento» se ve
 * directo el resultado, sin repetir.
 *
 * Meta no se reemplaza: SellNode se conecta con ella. Lo dice la nota al pie.
 */

const LOGOS = {
  meta: MetaLogo,
  ghl: GoHighLevelLogo,
  airtable: AirtableLogo,
  notion: NotionLogo,
  excel: ExcelLogo,
  calendly: CalendlyLogo,
} as const

const MODULE_ICONS: Record<(typeof oneTool.modules)[number]['id'], LucideIcon> = {
  agendas: CalendarDays,
  crm: Kanban,
  llamadas: PhoneCall,
  auditorias: AudioLines,
  equipo: Users,
  webinars: MonitorPlay,
  anuncios: Megaphone,
  finanzas: Wallet,
  cobros: Receipt,
  comisiones: Percent,
}

type Phase = 'tools' | 'merge' | 'modules'
/** Cuánto dura cada momento (ms): sueltas → se juntan → módulos a la vista. */
const HOLD: Record<Phase, number> = { tools: 2200, merge: 1500, modules: 7500 }
const NEXT: Record<Phase, Phase> = { tools: 'merge', merge: 'modules', modules: 'tools' }

/** Posición (en %) de `n` puntos sobre una elipse centrada en el escenario. */
function ring(n: number, rx: number, ry: number, start = 0) {
  return Array.from({ length: n }, (_, i) => {
    const a = ((start + (360 / n) * i) * Math.PI) / 180
    return { x: 50 + rx * Math.cos(a), y: 50 + ry * Math.sin(a) }
  })
}

const TOOL_POS = ring(oneTool.tools.length, 33, 34, -90)
const MODULE_POS = ring(oneTool.modules.length, 41, 40, -72)

export function OneTool() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { margin: '-12% 0px' })
  const reduce = !!useReducedMotion()
  const [phase, setPhase] = useState<Phase>(reduce ? 'modules' : 'tools')

  useEffect(() => {
    if (reduce || !inView) return
    const id = window.setTimeout(() => setPhase(NEXT[phase]), HOLD[phase])
    return () => window.clearTimeout(id)
  }, [phase, inView, reduce])

  const show = inView || reduce
  const done = phase === 'modules'

  return (
    <Chapter id="una-herramienta" shadeIndex={2} eyebrow={oneTool.eyebrow} title={oneTool.title}>
      <div ref={ref} style={{ marginTop: space.chapterBlock }}>
        {/* Escritorio: anillo con SellNode al centro */}
        <div className="relative hidden lg:block" style={{ height: 470 }}>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" width="100%" height="100%" aria-hidden="true" style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
            <ellipse cx={50} cy={50} rx={33} ry={34} fill="none" stroke={tok.tint3} strokeWidth={1} strokeDasharray="2 5" vectorEffect="non-scaling-stroke" />
            <ellipse cx={50} cy={50} rx={41} ry={40} fill="none" stroke={tok.tint2} strokeWidth={1} strokeDasharray="2 5" vectorEffect="non-scaling-stroke" />
            <Spokes points={TOOL_POS} on={phase === 'tools' && show} />
            <Spokes points={MODULE_POS} on={done} hot />
          </svg>

          {oneTool.tools.map((tool, i) => {
            const Logo = LOGOS[tool.id]
            const p = TOOL_POS[i]
            const away = phase !== 'tools' || !show
            return (
              <motion.div
                key={tool.id}
                className="glass flex items-center"
                initial={{ left: `${p.x}%`, top: `${p.y}%`, opacity: 0, scale: 0.9 }}
                animate={
                  away
                    ? { left: phase === 'tools' ? `${p.x}%` : '50%', top: phase === 'tools' ? `${p.y}%` : '50%', opacity: 0, scale: phase === 'tools' ? 0.9 : 0.22 }
                    : { left: `${p.x}%`, top: `${p.y}%`, opacity: 1, scale: 1 }
                }
                transition={away && phase !== 'tools' ? { duration: 0.95, delay: i * 0.09, ease: [0.5, 0, 0.75, 0.2] } : { duration: 0.55, delay: i * 0.07, ease: mo.ease }}
                style={{ position: 'absolute', x: '-50%', y: '-50%', gap: 10, padding: '0 16px', height: 52, borderRadius: radius.md, whiteSpace: 'nowrap' }}
              >
                <Logo size={26} />
                <span style={{ ...(type.h3 as CSSProperties), fontSize: 15, color: onDark.primary }}>{tool.name}</span>
              </motion.div>
            )
          })}

          {oneTool.modules.map((m, i) => {
            const Icon = MODULE_ICONS[m.id]
            const p = MODULE_POS[i]
            return (
              <motion.div
                key={m.id}
                className="glass flex items-center"
                initial={{ left: '50%', top: '50%', opacity: 0, scale: 0.3 }}
                animate={
                  done
                    ? { left: `${p.x}%`, top: `${p.y}%`, opacity: 1, scale: 1 }
                    : { left: '50%', top: '50%', opacity: 0, scale: 0.3 }
                }
                transition={done ? { type: 'spring', stiffness: 120, damping: 17, delay: 0.15 + i * 0.08 } : { duration: 0.35 }}
                style={{ position: 'absolute', x: '-50%', y: '-50%', gap: 10, padding: '0 16px 0 10px', height: 46, borderRadius: radius.md, whiteSpace: 'nowrap' }}
              >
                <ModuleIcon Icon={Icon} />
                <span style={{ ...(type.h3 as CSSProperties), fontSize: 14.5, color: onDark.primary }}>{m.label}</span>
              </motion.div>
            )
          })}

          <div className="absolute" style={{ left: '50%', top: '50%', transform: 'translate(-50%, -50%)' }}>
            <Hub phase={phase} size={150} />
          </div>
        </div>

        {/* Teléfono y tableta: SellNode arriba; abajo, herramientas y módulos se cruzan en la misma celda */}
        <div className="lg:hidden flex flex-col items-center" style={{ gap: 20 }}>
          <Hub phase={phase} size={104} />
          <div className="grid w-full" style={{ gridTemplateAreas: '"cell"' }}>
            <motion.div
              className="grid grid-cols-2 sm:grid-cols-3 content-start"
              style={{ gridArea: 'cell', gap: 10 }}
              animate={{ opacity: phase === 'tools' && show ? 1 : 0, scale: phase === 'tools' ? 1 : 0.9, y: phase === 'tools' ? 0 : -48 }}
              transition={{ duration: phase === 'tools' ? 0.5 : 0.8, ease: mo.ease }}
            >
              {oneTool.tools.map(tool => {
                const Logo = LOGOS[tool.id]
                return (
                  <div key={tool.id} className="glass flex items-center min-w-0" style={{ gap: 10, padding: '0 14px', height: 50, borderRadius: radius.md }}>
                    <Logo size={24} />
                    <span className="truncate" style={{ ...(type.h3 as CSSProperties), fontSize: 14, color: onDark.primary }}>{tool.name}</span>
                  </div>
                )
              })}
            </motion.div>
            <div className="grid grid-cols-2 sm:grid-cols-3 content-start" style={{ gridArea: 'cell', gap: 10, pointerEvents: done ? 'auto' : 'none' }}>
              {oneTool.modules.map((m, i) => {
                const Icon = MODULE_ICONS[m.id]
                return (
                  <motion.div
                    key={m.id}
                    className="glass flex items-center min-w-0"
                    animate={done ? { opacity: 1, scale: 1, y: 0 } : { opacity: 0, scale: 0.8, y: -30 }}
                    transition={done ? { type: 'spring', stiffness: 140, damping: 18, delay: 0.1 + i * 0.07 } : { duration: 0.3 }}
                    style={{ gap: 10, padding: '0 12px 0 8px', height: 46, borderRadius: radius.md }}
                  >
                    <ModuleIcon Icon={Icon} />
                    <span className="truncate" style={{ ...(type.h3 as CSSProperties), fontSize: 14, color: onDark.primary }}>{m.label}</span>
                  </motion.div>
                )
              })}
            </div>
          </div>
        </div>

        {/* Antes y después */}
        <div className="relative text-center" style={{ marginTop: 26, minHeight: 24 }}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={done ? 'after' : 'before'}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.3 }}
              style={{ ...(type.lead as CSSProperties), fontSize: 15, color: done ? onDark.primary : onDark.tertiary, margin: 0 }}
            >
              {done ? oneTool.after : oneTool.before}
            </motion.p>
          </AnimatePresence>
        </div>
        <p style={{ marginTop: 14, fontSize: 11.5, color: onDark.faint, textAlign: 'center' }}>{oneTool.note}</p>
      </div>
    </Chapter>
  )
}

/** Líneas del centro a cada punto. En rojo cuando son los módulos. */
function Spokes({ points, on, hot = false }: { points: { x: number; y: number }[]; on: boolean; hot?: boolean }) {
  return (
    <motion.g initial={{ opacity: 0 }} animate={{ opacity: on ? 1 : 0 }} transition={{ duration: 0.6, delay: on && hot ? 0.3 : 0 }}>
      {points.map((p, i) => (
        <line
          key={i}
          x1={50}
          y1={50}
          x2={p.x}
          y2={p.y}
          stroke={hot ? 'rgba(236,60,50,0.38)' : tok.tint3}
          strokeWidth={1}
          strokeDasharray={hot ? '1 5' : '2 5'}
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </motion.g>
  )
}

function ModuleIcon({ Icon }: { Icon: LucideIcon }) {
  return (
    <span
      className="flex items-center justify-center flex-shrink-0"
      style={{ width: 28, height: 28, borderRadius: 8, backgroundColor: 'rgba(236,60,50,0.14)', border: '1px solid rgba(236,60,50,0.3)' }}
    >
      <Icon size={15} strokeWidth={2} color={color.red} />
    </span>
  )
}

/** SellNode al centro: late cuando le llegan las herramientas y queda encendido. */
function Hub({ phase, size }: { phase: Phase; size: number }) {
  const merging = phase === 'merge'
  const lit = phase === 'modules'
  return (
    <motion.div
      className="relative flex items-center justify-center"
      animate={{ scale: merging ? [1, 1.1, 1.04, 1.1] : 1 }}
      transition={{ duration: 1.4, ease: 'easeInOut' }}
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        backgroundColor: '#17191a',
        border: `1px solid ${lit || merging ? 'rgba(236,60,50,0.6)' : onDark.line}`,
        backgroundImage: 'radial-gradient(circle at 50% 38%, rgba(236,60,50,0.22), rgba(236,60,50,0.04) 70%)',
        boxShadow: lit || merging ? '0 0 0 8px rgba(236,60,50,0.07), 0 30px 80px -20px rgba(236,60,50,0.6)' : '0 20px 50px -30px rgba(236,60,50,0.4)',
        transition: 'box-shadow 0.6s, border-color 0.6s',
        zIndex: 2,
      }}
    >
      <img src="/brand/sellnode-logo-inversa.svg" alt="SellNode" style={{ width: size * 0.62, height: 'auto' }} />
    </motion.div>
  )
}
