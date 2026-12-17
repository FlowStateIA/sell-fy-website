import { motion } from 'framer-motion'
import { Check } from 'lucide-react'

import { PLAN } from '../content/site'
import { pricingCopy } from '../content/home'
import { ctaDiagnostic } from '../content/shared'
import { Chapter, DemoCta } from './ChapterKit'
import { palette } from '../lib/tone'
import { Label } from './ui'
import { depth, motion as mo, onDark, radius, space, tok, type } from '../lib/theme'

/**
 * Capítulo 08 — precio, en tinta. Hay un solo plan: todos los módulos. Las
 * cifras salen de PLAN (site.ts), igual que en /demo. En escritorio, el plan a
 * la izquierda y lo que incluye a la derecha; así el capítulo cabe en una
 * pantalla.
 *
 * La página no enlaza a ningún checkout: el único CTA es agendar demo, y el
 * cobro se acuerda en la llamada.
 */
export function Pricing() {
  const c = palette('dark')
  return (
    <Chapter
      id="precios"
      eyebrow={pricingCopy.eyebrow}
      title={pricingCopy.title}
      body={pricingCopy.body}
    >
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)] items-start" style={{ gap: 20, marginTop: space.chapterBlock }}>
        {/* El plan. Mismas cifras que /demo: salen de PLAN (site.ts). */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: mo.base, ease: mo.ease }}
        >
          <div
            className="glass relative"
            style={{
              padding: '28px 26px',
              borderRadius: radius.lg,
              backgroundColor: 'rgba(236,60,50,0.05)',
              boxShadow: depth.card,
            }}
          >
            <Label tone="muted" style={{ marginBottom: 12 }}>
              {pricingCopy.planLabel}
            </Label>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 10 }}>
              <span style={{ ...type.figure, fontSize: 38, fontWeight: 700, color: c.primary }}>
                {PLAN.monthly}
              </span>
              <span style={{ fontSize: 13, color: c.tertiary, whiteSpace: 'nowrap' }}>
                USD {PLAN.monthlyPeriod}
              </span>
            </div>
            <div style={{ ...type.body, color: c.secondary }}>{pricingCopy.planNote}</div>
            <div style={{ ...type.body, fontSize: 13.5, color: c.tertiary, marginTop: 8 }}>
              {`Implementación ${PLAN.setup} USD, incluye tu primer mes. Mensualidad desde el segundo mes.`}
            </div>
          </div>

          {/* El único CTA, también acá: el precio informa, la demo convierte. */}
          <div style={{ marginTop: 24 }}>
            <DemoCta size="lg" sub={ctaDiagnostic} />
          </div>
        </motion.div>

        {/* Qué incluye */}
        <motion.ul
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: mo.base, delay: 0.08, ease: mo.ease }}
          className="flex flex-col"
          style={{ borderTop: `1px solid ${tok.tint2}` }}
        >
          {pricingCopy.includes.map(item => (
            <li
              key={item.title}
              className="flex items-start"
              style={{ gap: 12, padding: '14px 0', borderBottom: `1px solid ${onDark.lineSoft}` }}
            >
              <Check size={15} strokeWidth={2.4} color={tok.good} style={{ flexShrink: 0, marginTop: 3 }} />
              <span>
                <span className="block" style={{ ...type.h3, fontSize: 15, color: c.primary }}>
                  {item.title}
                </span>
                <span className="block" style={{ ...type.body, fontSize: 13.5, color: c.secondary, marginTop: 2 }}>
                  {item.desc}
                </span>
              </span>
            </li>
          ))}
        </motion.ul>
      </div>
    </Chapter>
  )
}
