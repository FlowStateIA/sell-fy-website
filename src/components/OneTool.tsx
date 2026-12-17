import { useRef } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { motion, useInView, useReducedMotion } from 'framer-motion'
import { Check } from 'lucide-react'

import { oneTool } from '../content/home'
import { color, motion as mo, onDark, radius, space, tok, type } from '../lib/theme'
import { AirtableLogo, CalendlyLogo, ExcelLogo, GoHighLevelLogo, MetaLogo, NotionLogo } from './BrandLogos'
import { Chapter } from './ChapterKit'

/**
 * Capítulo 06 — todo en una sola herramienta. Las herramientas que hoy se
 * cruzan a mano (Meta, GoHighLevel, Airtable, Notion, Excel, Calendly) están a
 * la izquierda, separadas. Al entrar en pantalla, de cada una sale una línea
 * hacia SellNode y, cuando llega, se enciende el módulo que la cubre. Al final,
 * el pie pasa de «6 herramientas» a «1 herramienta».
 *
 * En teléfono no hay líneas (no caben): las herramientas se juntan en una fila
 * y los módulos aparecen debajo, en el mismo orden. Con «reducir movimiento»
 * todo sale ya armado.
 *
 * Meta no se reemplaza: SellNode se conecta con ella. Es la única que lo dice.
 */

const LOGOS = {
  meta: MetaLogo,
  ghl: GoHighLevelLogo,
  airtable: AirtableLogo,
  notion: NotionLogo,
  excel: ExcelLogo,
  calendly: CalendlyLogo,
} as const

const ROW = 56
const GAP = 10
const N = oneTool.tools.length
const TOTAL_H = N * ROW + (N - 1) * GAP
const MID = TOTAL_H / 2

/** Cuándo (en segundos) arranca la línea de cada herramienta y cuánto tarda. */
const LINE_START = 0.9
const LINE_STEP = 0.28
const LINE_DUR = 0.8

export function OneTool() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '-15% 0px' })
  const reduce = useReducedMotion()
  const go = inView || !!reduce
  const t = (s: number) => (reduce ? 0 : s)
  const doneAt = LINE_START + (N - 1) * LINE_STEP + LINE_DUR

  return (
    <Chapter id="una-herramienta" shadeIndex={2} eyebrow={oneTool.eyebrow} title={oneTool.title}>
      <div ref={ref} style={{ marginTop: space.chapterBlock }}>
        <div className="grid grid-cols-1 lg:grid-cols-[250px_minmax(80px,1fr)_380px] items-stretch" style={{ gap: 0 }}>
          {/* Las herramientas, separadas */}
          <div className="grid grid-cols-2 lg:flex lg:flex-col" style={{ gap: GAP }}>
            {oneTool.tools.map((tool, i) => {
              const Logo = LOGOS[tool.id]
              return (
                <motion.div
                  key={tool.id}
                  initial={{ opacity: reduce ? 1 : 0, x: reduce ? 0 : -14 }}
                  animate={go ? { opacity: 1, x: 0 } : undefined}
                  transition={{ duration: 0.45, delay: t(i * 0.08), ease: mo.ease }}
                  className="glass flex items-center min-w-0"
                  style={{ gap: 10, padding: '0 14px', minHeight: ROW, borderRadius: radius.md }}
                >
                  <Logo size={26} />
                  <span style={{ ...(type.h3 as CSSProperties), fontSize: 15, color: onDark.primary }}>{tool.name}</span>
                </motion.div>
              )
            })}
          </div>

          {/* Las líneas: de cada herramienta al nodo */}
          <div className="relative hidden lg:block" aria-hidden="true">
            <svg viewBox={`0 0 100 ${TOTAL_H}`} preserveAspectRatio="none" width="100%" height="100%" style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
              {oneTool.tools.map((tool, i) => {
                const y = i * (ROW + GAP) + ROW / 2
                return (
                  <g key={tool.id}>
                    <path d={`M0 ${y} C 55 ${y}, 45 ${MID}, 100 ${MID}`} fill="none" stroke={tok.tint3} strokeWidth={1} strokeDasharray="0.5 1.4" />
                    <motion.path
                      d={`M0 ${y} C 55 ${y}, 45 ${MID}, 100 ${MID}`}
                      fill="none"
                      stroke={color.red}
                      strokeWidth={1.6}
                      strokeLinecap="round"
                      initial={{ pathLength: reduce ? 1 : 0, opacity: reduce ? 1 : 0 }}
                      animate={go ? { pathLength: 1, opacity: 1 } : undefined}
                      transition={{ duration: reduce ? 0 : LINE_DUR, delay: t(LINE_START + i * LINE_STEP), ease: mo.ease }}
                    />
                  </g>
                )
              })}
            </svg>
          </div>

          {/* SellNode, con los módulos que se van encendiendo */}
          <motion.div
            initial={{ opacity: reduce ? 1 : 0, scale: reduce ? 1 : 0.97 }}
            animate={go ? { opacity: 1, scale: 1 } : undefined}
            transition={{ duration: 0.5, delay: t(0.5), ease: mo.ease }}
            className="mt-4 lg:mt-0 flex flex-col"
            style={{
              borderRadius: radius.lg,
              padding: '16px 18px 18px',
              minHeight: TOTAL_H,
              border: '1px solid rgba(236,60,50,0.35)',
              backgroundImage: 'linear-gradient(160deg, rgba(236,60,50,0.12), rgba(236,60,50,0.03))',
              boxShadow: '0 30px 70px -34px rgba(236,60,50,0.55)',
            }}
          >
            <div className="flex items-center justify-between" style={{ paddingBottom: 14, borderBottom: `1px solid ${onDark.line}` }}>
              <img src="/brand/sellnode-logo-inversa.svg" alt="SellNode" style={{ height: 22 }} />
              <span style={{ ...(type.label as CSSProperties), fontSize: 9.5, color: onDark.tertiary }}>Una sola base</span>
            </div>
            <div className="flex flex-col flex-1 justify-between" style={{ gap: 6, paddingTop: 14 }}>
              {oneTool.tools.map((tool, i) => (
                <Module key={tool.id} go={go} reduce={!!reduce} delay={t(LINE_START + i * LINE_STEP + LINE_DUR - 0.15)} sub={tool.keeps ? `${oneTool.keepsLabel}: ${tool.name}` : `${oneTool.replacesLabel}: ${tool.name}`}>
                  {tool.module}
                </Module>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Antes y después */}
        <div className="relative text-center" style={{ marginTop: 26, minHeight: 24 }}>
          {!reduce && (
            <motion.p
              initial={{ opacity: 1 }}
              animate={go ? { opacity: [1, 1, 0] } : undefined}
              transition={{ duration: 0.5, delay: doneAt + 0.2, times: [0, 0.01, 1] }}
              style={{ ...(type.lead as CSSProperties), fontSize: 15, color: onDark.tertiary, margin: 0, position: 'absolute', inset: 0 }}
            >
              {oneTool.before}
            </motion.p>
          )}
          <motion.p
            initial={{ opacity: reduce ? 1 : 0 }}
            animate={go ? { opacity: 1 } : undefined}
            transition={{ duration: 0.5, delay: t(doneAt + 0.5) }}
            style={{ ...(type.lead as CSSProperties), fontSize: 15, color: onDark.primary, margin: 0 }}
          >
            {oneTool.after}
          </motion.p>
        </div>
        <p style={{ marginTop: 14, fontSize: 11.5, color: onDark.faint, textAlign: 'center' }}>{oneTool.note}</p>
      </div>
    </Chapter>
  )
}

/** Un módulo de SellNode: aparece cuando llega la línea de la herramienta que cubre. */
function Module({ go, reduce, delay, sub, children }: { go: boolean; reduce: boolean; delay: number; sub: string; children: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: reduce ? 1 : 0.18, x: reduce ? 0 : 10 }}
      animate={go ? { opacity: 1, x: 0 } : undefined}
      transition={{ duration: 0.45, delay, ease: mo.ease }}
      className="flex items-center"
      style={{ gap: 12, minHeight: 44, padding: '0 12px', borderRadius: radius.sm, backgroundColor: tok.tint1, border: `1px solid ${onDark.line}` }}
    >
      <span
        className="flex items-center justify-center flex-shrink-0"
        style={{ width: 20, height: 20, borderRadius: '50%', backgroundColor: 'rgba(132,169,140,0.16)' }}
      >
        <Check size={12} strokeWidth={2.8} color={tok.good} />
      </span>
      <span className="min-w-0">
        <span className="block" style={{ fontSize: 14, color: onDark.primary, lineHeight: '18px' }}>{children}</span>
        <span className="block" style={{ fontSize: 11, color: onDark.tertiary, lineHeight: '15px' }}>{sub}</span>
      </span>
    </motion.div>
  )
}
