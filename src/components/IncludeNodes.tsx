import { useRef } from 'react'
import type { CSSProperties } from 'react'
import { motion, useInView, useReducedMotion } from 'framer-motion'
import { Check } from 'lucide-react'

import type { ModuleDetail } from '../content/home'
import { color, motion as mo, onDark, radius, tok, type } from '../lib/theme'
import { useTone } from '../lib/tone'

/**
 * «Qué incluye» de las páginas de área, con el mismo diseño de los nodos de la
 * home (components/OneTool.tsx): las piezas están a la izquierda, de cada una
 * sale una línea hacia SellNode y, cuando llega, se enciende su marca en la
 * tarjeta de la derecha. Tocar una pieza abre su detalle.
 *
 * En teléfono no hay líneas (no caben): las piezas se apilan y SellNode queda
 * debajo, con las mismas marcas. Con «reducir movimiento» sale todo armado.
 */

const ROW = 64
const GAP = 10

const LINE_START = 0.5
const LINE_STEP = 0.22
const LINE_DUR = 0.7

export function IncludeNodes({
  label,
  details,
  onOpen,
  openLabel,
}: {
  label: string
  details: ModuleDetail[]
  onOpen: (d: ModuleDetail) => void
  openLabel: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '-12% 0px' })
  const reduce = useReducedMotion()
  const light = useTone() === 'light'
  const go = inView || !!reduce
  const t = (s: number) => (reduce ? 0 : s)

  const n = details.length
  const totalH = n * ROW + (n - 1) * GAP
  const mid = totalH / 2

  return (
    <div ref={ref} className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(70px,150px)_300px] items-stretch">
      {/* Las piezas */}
      <div className="flex flex-col" style={{ gap: GAP }}>
        {details.map((d, i) => (
          <motion.button
            key={d.title}
            type="button"
            onClick={() => onOpen(d)}
            aria-label={`${openLabel}: ${d.title}`}
            initial={{ opacity: reduce ? 1 : 0, x: reduce ? 0 : -14 }}
            animate={go ? { opacity: 1, x: 0 } : undefined}
            transition={{ duration: 0.45, delay: t(i * 0.08), ease: mo.ease }}
            className="glass group text-left cursor-pointer hover:!border-[color:var(--fg-4)] transition-colors flex items-center justify-between min-w-0"
            style={{ gap: 12, padding: '12px 18px', minHeight: ROW, borderRadius: radius.md }}
          >
            <span className="min-w-0">
              <span className="block" style={{ ...(type.h3 as CSSProperties), fontSize: 15.5, color: onDark.primary }}>{d.title}</span>
              <span className="block" style={{ ...(type.body as CSSProperties), fontSize: 13, color: onDark.secondary, marginTop: 2 }}>{d.short}</span>
            </span>
            <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5 flex-shrink-0" style={{ color: onDark.faint, fontSize: 14 }}>
              →
            </span>
          </motion.button>
        ))}
      </div>

      {/* Las líneas: de cada pieza a SellNode */}
      <div className="relative hidden lg:block" aria-hidden="true">
        <svg viewBox={`0 0 100 ${totalH}`} preserveAspectRatio="none" width="100%" height="100%" style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
          {details.map((d, i) => {
            const y = i * (ROW + GAP) + ROW / 2
            const path = `M0 ${y} C 55 ${y}, 45 ${mid}, 100 ${mid}`
            return (
              <g key={d.title}>
                <path d={path} fill="none" stroke={tok.tint3} strokeWidth={1} strokeDasharray="0.5 1.4" vectorEffect="non-scaling-stroke" />
                <motion.path
                  d={path}
                  fill="none"
                  stroke={color.red}
                  strokeWidth={1.6}
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                  initial={{ pathLength: reduce ? 1 : 0, opacity: reduce ? 1 : 0 }}
                  animate={go ? { pathLength: 1, opacity: 1 } : undefined}
                  transition={{ duration: reduce ? 0 : LINE_DUR, delay: t(LINE_START + i * LINE_STEP), ease: mo.ease }}
                />
              </g>
            )
          })}
        </svg>
      </div>

      {/* SellNode, con una marca por pieza que se enciende cuando llega su línea */}
      <motion.div
        initial={{ opacity: reduce ? 1 : 0, scale: reduce ? 1 : 0.97 }}
        animate={go ? { opacity: 1, scale: 1 } : undefined}
        transition={{ duration: 0.5, delay: t(0.3), ease: mo.ease }}
        className="mt-4 lg:mt-0 flex flex-col justify-between"
        style={{
          borderRadius: radius.lg,
          padding: '16px 18px 18px',
          minHeight: Math.max(totalH, 150),
          border: '1px solid rgba(236,60,50,0.35)',
          backgroundImage: 'linear-gradient(160deg, rgba(236,60,50,0.12), rgba(236,60,50,0.03))',
          boxShadow: '0 30px 70px -34px rgba(236,60,50,0.55)',
        }}
      >
        <div className="flex items-center justify-between" style={{ paddingBottom: 12, borderBottom: `1px solid ${onDark.line}` }}>
          <img src={light ? '/brand/sellnode-logo.svg' : '/brand/sellnode-logo-inversa.svg'} alt="SellNode" style={{ height: 22 }} />
          <span style={{ ...(type.label as CSSProperties), fontSize: 9.5, color: onDark.tertiary }}>Una sola base</span>
        </div>
        <div style={{ paddingTop: 14 }}>
          <div style={{ ...(type.h3 as CSSProperties), fontSize: 16, color: onDark.primary }}>{label}</div>
          <div className="flex items-center" style={{ gap: 8, marginTop: 12 }}>
            {details.map((d, i) => (
              <motion.span
                key={d.title}
                initial={{ opacity: reduce ? 1 : 0.2, scale: reduce ? 1 : 0.7 }}
                animate={go ? { opacity: 1, scale: 1 } : undefined}
                transition={{ duration: 0.4, delay: t(LINE_START + i * LINE_STEP + LINE_DUR - 0.1), ease: mo.ease }}
                className="flex items-center justify-center"
                style={{ width: 22, height: 22, borderRadius: '50%', backgroundColor: 'rgba(132,169,140,0.18)' }}
                title={d.title}
              >
                <Check size={13} strokeWidth={2.8} color={tok.good} />
              </motion.span>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  )
}
