import type { CSSProperties } from 'react'
import { motion } from 'framer-motion'
import {
  AudioLines,
  BarChart3,
  Bot,
  CalendarDays,
  ClipboardList,
  GraduationCap,
  Kanban,
  Megaphone,
  MonitorPlay,
  Receipt,
  Wallet,
  type LucideIcon,
} from 'lucide-react'

import { modulesOverview, type ModuleIcon } from '../content/home'
import { motion as mo, onDark, radius, space, tok, type } from '../lib/theme'
import { Chapter } from './ChapterKit'

/**
 * El negocio entero en una pantalla: los módulos de SellNode agrupados por
 * etapa, de izquierda a derecha como el logo (origen → resultado). Cada bloque
 * lleva a su sección de la página, si la tiene.
 */

const ICONS: Record<ModuleIcon, LucideIcon> = {
  megaphone: Megaphone,
  form: ClipboardList,
  webinar: MonitorPlay,
  calendar: CalendarDays,
  kanban: Kanban,
  audio: AudioLines,
  bot: Bot,
  receipt: Receipt,
  wallet: Wallet,
  graduation: GraduationCap,
  chart: BarChart3,
}

export function ModulesOverview() {
  const d = modulesOverview
  return (
    <Chapter id="modulos" tone="light" shadeIndex={1} eyebrow={d.eyebrow} title={d.title} body={d.body}>
      <div className="grid grid-cols-1 lg:grid-cols-3" style={{ gap: 14, marginTop: space.block }}>
        {d.stages.map((stage, si) => (
          <motion.div
            key={stage.title}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: mo.base, delay: si * 0.08, ease: mo.ease }}
            className="well flex flex-col"
            style={{ borderRadius: radius.xl, padding: 10 }}
          >
            <div className="flex items-baseline justify-between" style={{ padding: '10px 10px 14px', gap: 10 }}>
              <span style={{ ...(type.label as CSSProperties), color: si === 0 ? tok.accentText : onDark.tertiary }}>
                {stage.tag} — {stage.title}
              </span>
              <span style={{ fontSize: 12, color: onDark.faint }}>{stage.note}</span>
            </div>
            <div className="flex flex-col" style={{ gap: 8 }}>
              {stage.modules.map(m => {
                const Icon = ICONS[m.icon]
                const inner = (
                  <>
                    <span
                      className="flex items-center justify-center flex-shrink-0"
                      style={{
                        width: 34,
                        height: 34,
                        borderRadius: radius.sm,
                        border: `1px solid ${m.isNew ? 'rgba(236,60,50,0.3)' : onDark.line}`,
                        backgroundColor: m.isNew ? 'rgba(236,60,50,0.08)' : tok.tint1,
                      }}
                    >
                      <Icon size={16} strokeWidth={1.7} color={m.isNew ? tok.accentText : onDark.secondary} />
                    </span>
                    <span className="flex-1 min-w-0">
                      <span className="flex items-center" style={{ gap: 8 }}>
                        <span style={{ ...(type.h3 as CSSProperties), fontSize: 14.5, lineHeight: '20px', color: onDark.primary }}>
                          {m.name}
                        </span>
                        {m.isNew && (
                          <span
                            style={{
                              ...(type.label as CSSProperties),
                              fontSize: 9,
                              color: tok.accentText,
                              border: '1px solid rgba(236,60,50,0.35)',
                              borderRadius: radius.pill,
                              padding: '2px 6px',
                            }}
                          >
                            {d.newLabel}
                          </span>
                        )}
                      </span>
                      <span className="block" style={{ ...(type.body as CSSProperties), fontSize: 13, color: onDark.tertiary, marginTop: 3 }}>
                        {m.body}
                      </span>
                    </span>
                    {m.href && (
                      <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" style={{ color: onDark.faint, fontSize: 14 }}>
                        →
                      </span>
                    )}
                  </>
                )
                const box: CSSProperties = { borderRadius: radius.md, padding: '13px 13px 14px', gap: 12 }
                return m.href ? (
                  <a key={m.name} href={m.href} className="glass group flex items-start hover:!border-[color:var(--fg-4)] transition-colors" style={box}>
                    {inner}
                  </a>
                ) : (
                  <div key={m.name} className="glass flex items-start" style={box}>
                    {inner}
                  </div>
                )
              })}
            </div>
          </motion.div>
        ))}
      </div>
    </Chapter>
  )
}
