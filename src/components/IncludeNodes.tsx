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

/** Teléfono: filas bajas, sin descripción; la línea baja a velocidad constante. */
const M_ROW = 48
const M_GAP = 12
const M_HUB = 52
const M_START = 0.4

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
  // Alto del recorrido de la línea en teléfono, hasta el centro de la tarjeta de SellNode.
  const lineLen = n * (M_ROW + M_GAP) + M_HUB / 2 - M_ROW / 2
  const lineDur = 0.5 + n * 0.3

  return (
    <div ref={ref}>
    <div className="hidden lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(90px,170px)_300px] items-stretch">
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
      <div className="relative" aria-hidden="true">
        <svg viewBox={`0 0 100 ${totalH}`} preserveAspectRatio="none" width="100%" height="100%" style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
          {details.map((d, i) => {
            const y = i * (ROW + GAP) + ROW / 2
            const path = `M0 ${y} C 55 ${y}, 45 ${mid}, 100 ${mid}`
            return (
              <g key={d.title}>
                <motion.path
                  d={path}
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

      {/* SellNode: un nodo compacto, a la altura donde llegan las líneas. Una marca por pieza. */}
      <motion.div
        initial={{ opacity: reduce ? 1 : 0, scale: reduce ? 1 : 0.94 }}
        animate={go ? { opacity: 1, scale: 1 } : undefined}
        transition={{ duration: 0.5, delay: t(0.3), ease: mo.ease }}
        className={`relative self-center ${light ? 'paper' : ''}`}
        style={{
          borderRadius: radius.lg,
          padding: '18px 20px 20px',
          border: '1px solid rgba(236,60,50,0.45)',
          backgroundImage: light ? undefined : 'linear-gradient(160deg, rgba(236,60,50,0.14), rgba(236,60,50,0.04))',
          boxShadow: light ? '0 26px 60px -32px rgba(236,60,50,0.5)' : '0 30px 70px -34px rgba(236,60,50,0.6)',
        }}
      >
        {/* El punto donde se juntan las líneas */}
        <motion.span
          aria-hidden="true"
          initial={{ scale: reduce ? 1 : 0 }}
          animate={go ? { scale: 1 } : undefined}
          transition={{ duration: 0.35, delay: t(LINE_START + LINE_DUR - 0.15), ease: mo.ease }}
          className="absolute"
          style={{ left: -7, top: '50%', marginTop: -7, width: 14, height: 14, borderRadius: '50%', backgroundColor: color.red, boxShadow: '0 0 0 5px rgba(236,60,50,0.16)' }}
        />
        <div className="flex items-center justify-between">
          <img src={light ? '/brand/sellnode-logo.svg' : '/brand/sellnode-logo-inversa.svg'} alt="SellNode" style={{ height: 24 }} />
          <span style={{ ...(type.label as CSSProperties), fontSize: 9.5, color: onDark.tertiary }}>Una sola base</span>
        </div>
        <div style={{ ...(type.h3 as CSSProperties), fontSize: 17, color: onDark.primary, marginTop: 18 }}>{label}</div>
        <div className="flex flex-wrap items-center" style={{ gap: 7, marginTop: 12 }}>
          {details.map((d, i) => (
            <motion.span
              key={d.title}
              initial={{ opacity: reduce ? 1 : 0.2, scale: reduce ? 1 : 0.7 }}
              animate={go ? { opacity: 1, scale: 1 } : undefined}
              transition={{ duration: 0.4, delay: t(LINE_START + i * LINE_STEP + LINE_DUR - 0.1), ease: mo.ease }}
              className="flex items-center justify-center"
              style={{ width: 22, height: 22, borderRadius: '50%', backgroundColor: 'rgba(132,169,140,0.2)' }}
              title={d.title}
            >
              <Check size={13} strokeWidth={2.8} color={tok.good} />
            </motion.span>
          ))}
        </div>
      </motion.div>
    </div>

    {/* Teléfono: una línea vertical que baja por las piezas y llega a SellNode. Solo títulos: el detalle está al tocar. */}
    <div className="lg:hidden relative" style={{ paddingLeft: 30 }}>
      <div aria-hidden="true" className="absolute" style={{ left: 6, width: 2, top: M_ROW / 2, bottom: M_HUB / 2, backgroundColor: tok.tint3, borderRadius: 2 }} />
      <motion.div
        aria-hidden="true"
        className="absolute"
        initial={{ scaleY: reduce ? 1 : 0 }}
        animate={go ? { scaleY: 1 } : undefined}
        transition={{ duration: reduce ? 0 : lineDur, delay: t(M_START), ease: 'linear' }}
        style={{ left: 6, width: 2, top: M_ROW / 2, bottom: M_HUB / 2, backgroundColor: color.red, borderRadius: 2, transformOrigin: 'top' }}
      />
      <div className="flex flex-col" style={{ gap: M_GAP }}>
        {details.map((d, i) => (
          <div key={d.title} className="relative">
            <motion.span
              aria-hidden="true"
              initial={{ scale: reduce ? 1 : 0.4, backgroundColor: reduce ? color.red : tok.tint3 }}
              animate={go ? { scale: 1, backgroundColor: color.red } : undefined}
              transition={{ duration: 0.3, delay: t(M_START + lineDur * ((i * (M_ROW + M_GAP)) / lineLen)) }}
              className="absolute"
              style={{ left: -30, top: M_ROW / 2 - 7, width: 14, height: 14, borderRadius: '50%' }}
            />
            <motion.button
              type="button"
              onClick={() => onOpen(d)}
              aria-label={`${openLabel}: ${d.title}`}
              initial={{ opacity: reduce ? 1 : 0, x: reduce ? 0 : -10 }}
              animate={go ? { opacity: 1, x: 0 } : undefined}
              transition={{ duration: 0.4, delay: t(i * 0.08), ease: mo.ease }}
              className="glass w-full text-left cursor-pointer flex items-center justify-between"
              style={{ height: M_ROW, padding: '0 16px', borderRadius: radius.md, gap: 10 }}
            >
              <span style={{ ...(type.h3 as CSSProperties), fontSize: 15, color: onDark.primary }}>{d.title}</span>
              <span aria-hidden="true" style={{ color: onDark.faint, fontSize: 14 }}>→</span>
            </motion.button>
          </div>
        ))}
        <motion.div
          initial={{ opacity: reduce ? 1 : 0.3 }}
          animate={go ? { opacity: 1 } : undefined}
          transition={{ duration: 0.5, delay: t(M_START + lineDur) }}
          className="relative flex items-center justify-between"
          style={{
            height: M_HUB,
            padding: '0 16px',
            borderRadius: radius.md,
            border: '1px solid rgba(236,60,50,0.4)',
            backgroundImage: 'linear-gradient(160deg, rgba(236,60,50,0.14), rgba(236,60,50,0.04))',
          }}
        >
          <img src={light ? '/brand/sellnode-logo.svg' : '/brand/sellnode-logo-inversa.svg'} alt="SellNode" style={{ height: 18 }} />
          <span className="flex items-center justify-center" style={{ width: 24, height: 24, borderRadius: '50%', backgroundColor: 'rgba(132,169,140,0.2)' }}>
            <Check size={14} strokeWidth={2.8} color={tok.good} />
          </span>
          <motion.span
            aria-hidden="true"
            initial={{ scale: reduce ? 1 : 0.4 }}
            animate={go ? { scale: 1 } : undefined}
            transition={{ duration: 0.3, delay: t(M_START + lineDur) }}
            className="absolute"
            style={{ left: -31, top: M_HUB / 2 - 8, width: 16, height: 16, borderRadius: '50%', backgroundColor: color.red }}
          />
        </motion.div>
      </div>
    </div>
    </div>
  )
}
