import type { CSSProperties } from 'react'
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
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

import { modulesOverview, moduleDetails, type ModuleDetail, type ModuleIcon } from '../content/home'
import { moduleHref, modulePageCopy } from '../content/modulePages'
import { motion as mo, onDark, radius, space, tok, type } from '../lib/theme'
import { Chapter } from './ChapterKit'
import { Label } from './ui'

/**
 * El negocio entero en una pantalla: los módulos de SellNode agrupados por
 * etapa, de izquierda a derecha como el logo (origen → resultado). Cada bloque
 * con detalle se abre en un panel lateral con lo que hace por dentro, y el panel
 * enlaza a la página de su área, donde está todo. Así la home no necesita una
 * sección larga por módulo.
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

type Open = { name: string; details: ModuleDetail[] }

/**
 * Panel de detalle de un módulo. Va en un portal sobre el body: las tarjetas de
 * la página se animan con transform, y un elemento fijo dentro de un transform
 * se posiciona respecto de ese elemento y no de la ventana.
 */
export function DetailPanel({ open, onClose }: { open: Open; onClose: () => void }) {
  const page = moduleHref(open.name)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [onClose])

  return createPortal(
    <div
      className="fixed inset-0 z-[60] flex items-start justify-end"
      data-tone="dark"
      style={{ backgroundColor: 'rgba(5,6,7,0.7)', backdropFilter: 'blur(6px)' }}
      onClick={onClose}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={open.name}
        initial={{ opacity: 0, x: 40 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3, ease: mo.ease }}
        className="h-full overflow-y-auto"
        style={{
          width: 540,
          maxWidth: '100vw',
          backgroundColor: tok.surface,
          borderLeft: `1px solid ${onDark.line}`,
          padding: 'clamp(24px, 6vw, 44px) clamp(20px, 5vw, 36px) calc(clamp(24px, 6vw, 44px) + env(safe-area-inset-bottom))',
          color: onDark.primary,
        }}
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between" style={{ marginBottom: 18 }}>
          <Label>{open.name}</Label>
          <button
            onClick={onClose}
            aria-label="Cerrar"
            autoFocus
            style={{
              width: 30,
              height: 30,
              borderRadius: radius.pill,
              border: `1px solid ${onDark.line}`,
              backgroundColor: 'transparent',
              color: onDark.secondary,
              fontSize: 15,
              cursor: 'pointer',
            }}
          >
            ×
          </button>
        </div>

        {open.details.map((detail, i) => (
          <section key={detail.title} style={{ marginTop: i ? 40 : 0 }}>
            <h3 style={{ ...(type.h2 as CSSProperties), fontSize: 26, color: onDark.primary, marginBottom: 14 }}>
              {detail.title}
            </h3>
            <p style={{ ...(type.lead as CSSProperties), fontSize: 15, lineHeight: '25px', color: onDark.secondary, marginBottom: 24 }}>
              {detail.body}
            </p>
            <div style={{ borderTop: `1px solid ${onDark.line}` }}>
              {detail.specs.map(spec => (
                <div
                  key={spec.label}
                  className="flex flex-col sm:flex-row gap-1 sm:gap-8"
                  style={{ padding: '13px 0', borderBottom: `1px solid ${onDark.lineSoft}` }}
                >
                  <span style={{ fontSize: 13, color: onDark.tertiary, width: 150, flexShrink: 0 }}>{spec.label}</span>
                  <span style={{ fontSize: 13.5, lineHeight: '21px', color: onDark.primary }}>{spec.value}</span>
                </div>
              ))}
            </div>
          </section>
        ))}

        {page && (
          <a
            href={page.href}
            className="btn-ghost group flex items-center justify-between"
            style={{ marginTop: 32, padding: '14px 16px', borderRadius: radius.md, fontSize: 14, fontWeight: 700, color: onDark.primary }}
          >
            {modulePageCopy.panelLink.replace('{page}', page.label)}
            <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
          </a>
        )}
      </motion.div>
    </div>,
    document.body,
  )
}

export function ModulesOverview() {
  const d = modulesOverview
  const [open, setOpen] = useState<Open | null>(null)

  return (
    <Chapter id="modulos" tone="light" shadeIndex={1} eyebrow={d.eyebrow} title={d.title}>
      <div className="grid grid-cols-1 lg:grid-cols-3" style={{ gap: 12, marginTop: space.chapterBlock }}>
        {d.stages.map((stage, si) => (
          <motion.div
            key={stage.title}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: mo.base, delay: si * 0.08, ease: mo.ease }}
            className="well flex flex-col"
            style={{ borderRadius: radius.xl, padding: 8 }}
          >
            <div className="flex items-baseline justify-between" style={{ padding: '8px 10px 12px', gap: 10 }}>
              <span style={{ ...(type.label as CSSProperties), color: si === 0 ? tok.accentText : onDark.tertiary }}>
                {stage.tag} — {stage.title}
              </span>
              <span style={{ fontSize: 12, color: onDark.faint }}>{stage.note}</span>
            </div>
            <div className="flex flex-col" style={{ gap: 7 }}>
              {stage.modules.map(m => {
                const Icon = ICONS[m.icon]
                const details = (m.details ?? []).map(l => moduleDetails[l]).filter(Boolean)
                const link = moduleHref(m.name)
                const clickable = details.length > 0
                const inner = (
                  <>
                    <span
                      className="flex items-center justify-center flex-shrink-0"
                      style={{
                        width: 32,
                        height: 32,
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
                      <span className="block" style={{ ...(type.body as CSSProperties), fontSize: 12.5, lineHeight: '18px', color: onDark.tertiary, marginTop: 2 }}>
                        {m.body}
                      </span>
                    </span>
                    {(clickable || link) && (
                      <span
                        aria-hidden="true"
                        className="transition-transform group-hover:translate-x-0.5"
                        style={{ color: onDark.faint, fontSize: 14, marginTop: 2 }}
                      >
                        →
                      </span>
                    )}
                  </>
                )
                const box: CSSProperties = { borderRadius: radius.md, padding: '10px 12px 11px', gap: 11 }
                return clickable ? (
                  <button
                    key={m.name}
                    type="button"
                    onClick={() => setOpen({ name: m.name, details })}
                    aria-label={`${d.detailLabel}: ${m.name}`}
                    className="glass group flex items-start text-left w-full cursor-pointer hover:!border-[color:var(--fg-4)] transition-colors"
                    style={box}
                  >
                    {inner}
                  </button>
                ) : link ? (
                  // Sin panel de detalle, pero con página: el bloque es el enlace.
                  <a
                    key={m.name}
                    href={link.href}
                    className="glass group flex items-start hover:!border-[color:var(--fg-4)] transition-colors"
                    style={box}
                  >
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
      {open && <DetailPanel open={open} onClose={() => setOpen(null)} />}
    </Chapter>
  )
}
