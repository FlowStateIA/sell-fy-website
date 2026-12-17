import type { CSSProperties } from 'react'
import { useId, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'

import type { ModuleDetail } from '../content/home'
import { color, motion as mo, onDark, radius, space, tok, type } from '../lib/theme'

/**
 * El detalle de un grupo de módulos, en las páginas por área: a la izquierda la
 * lista de lo que hay adentro y a la derecha la ficha de lo elegido (qué hace y
 * sus datos). En teléfono la lista es una fila que se desliza.
 *
 * Todas las fichas están montadas en la misma celda y solo se ve la elegida:
 * así la pieza mide siempre lo que mide la más larga y la página no salta al
 * cambiar, y el texto de las demás sigue en el documento.
 *
 * Toma los colores del tono de la sección (variables CSS), así que sirve igual
 * sobre marfil y sobre tinta.
 */
export function DetailExplorer({ details }: { details: ModuleDetail[] }) {
  const reduce = useReducedMotion()
  const uid = useId()
  const [index, setIndex] = useState(0)
  const single = details.length === 1

  return (
    <div
      className={single ? '' : 'grid grid-cols-1 lg:grid-cols-[minmax(220px,290px)_1fr]'}
      style={{ gap: 14, marginTop: space.chapterBlock }}
    >
      {!single && (
        <div
          role="tablist"
          aria-orientation="vertical"
          className="flex lg:flex-col overflow-x-auto no-scrollbar fade-r -mx-6 px-6 lg:mx-0 lg:px-0 lg:overflow-visible"
          style={{ gap: 8 }}
        >
          {details.map((d, i) => {
            const on = i === index
            return (
              <button
                key={d.title}
                type="button"
                role="tab"
                id={`${uid}-tab-${i}`}
                aria-selected={on}
                aria-controls={`${uid}-panel-${i}`}
                onClick={() => setIndex(i)}
                className={`${on ? 'glass' : ''} group relative flex items-center flex-shrink-0 text-left cursor-pointer transition-colors`}
                style={{
                  gap: 12,
                  padding: '13px 16px',
                  borderRadius: radius.md,
                  border: on ? undefined : '1px solid transparent',
                  backgroundColor: 'transparent',
                  color: on ? onDark.primary : onDark.tertiary,
                }}
              >
                <span
                  style={{
                    ...(type.label as CSSProperties),
                    fontSize: 10.5,
                    color: on ? tok.accentText : onDark.faint,
                    transition: 'color .2s',
                  }}
                >
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span
                  className="flex-1 group-hover:!text-[color:var(--fg-1)] transition-colors"
                  style={{ ...(type.h3 as CSSProperties), fontSize: 15, lineHeight: '20px', whiteSpace: 'nowrap' }}
                >
                  {d.title}
                </span>
                <span
                  aria-hidden="true"
                  className="hidden lg:block"
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: '50%',
                    backgroundColor: color.red,
                    boxShadow: `0 0 10px ${color.red}`,
                    opacity: on ? 1 : 0,
                    transition: 'opacity .2s',
                  }}
                />
              </button>
            )
          })}
        </div>
      )}

      <div className="grid">
        {details.map((d, i) => {
          const on = i === index
          return (
            <motion.div
              key={d.title}
              role={single ? undefined : 'tabpanel'}
              id={`${uid}-panel-${i}`}
              aria-labelledby={single ? undefined : `${uid}-tab-${i}`}
              aria-hidden={!on}
              initial={false}
              animate={{ opacity: on ? 1 : 0, y: on || reduce ? 0 : 8 }}
              transition={{ duration: reduce ? 0 : 0.32, ease: mo.ease }}
              className="glass grid grid-cols-1 md:grid-cols-[1fr_1.2fr] items-start"
              style={{
                gridArea: '1 / 1',
                gap: 'clamp(18px, 3vw, 40px)',
                padding: 'clamp(20px, 3vw, 32px)',
                borderRadius: radius.lg,
                visibility: on ? 'visible' : 'hidden',
                pointerEvents: on ? 'auto' : 'none',
              }}
            >
              <div>
                <h3 style={{ ...(type.h2 as CSSProperties), fontSize: 'clamp(22px, 2.4vw, 28px)', color: onDark.primary }}>
                  {d.title}
                </h3>
                <p style={{ ...(type.lead as CSSProperties), fontSize: 15, lineHeight: '25px', color: onDark.secondary, marginTop: 12 }}>
                  {d.body}
                </p>
              </div>
              <dl style={{ borderTop: `1px solid ${onDark.line}` }}>
                {d.specs.map(spec => (
                  <div
                    key={spec.label}
                    className="flex flex-col sm:flex-row gap-1 sm:gap-6"
                    style={{ padding: '12px 0', borderBottom: `1px solid ${onDark.lineSoft}` }}
                  >
                    <dt style={{ fontSize: 12.5, lineHeight: '20px', color: onDark.tertiary, width: 148, flexShrink: 0 }}>
                      {spec.label}
                    </dt>
                    <dd style={{ fontSize: 13.5, lineHeight: '20px', color: onDark.primary }}>{spec.value}</dd>
                  </div>
                ))}
              </dl>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}
