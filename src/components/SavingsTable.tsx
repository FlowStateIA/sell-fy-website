import type { CSSProperties } from 'react'
import { Fragment } from 'react'
import { Check, Minus } from 'lucide-react'
import { motion } from 'framer-motion'

import { savings } from '../content/home'
import { PLANS, type Plan } from '../content/site'
import { color, motion as mo, onDark, radius, space, tok, type } from '../lib/theme'
import { Chapter } from './ChapterKit'
import { Label } from './ui'

/**
 * Lo que se deja de pagar: lo que cuesta armar lo mismo con herramientas
 * sueltas, contra la mensualidad de cada plan.
 *
 * El total, el ahorro y la lista de fuentes del pie salen de las filas de
 * home.ts y de los planes de site.ts. Nada se escribe a mano acá, para que la
 * tabla no pueda decir una cifra y el plan otra.
 */

const usd = (n: number) => `$${n.toLocaleString('en-US')}`
/** '$297' → 297. Los planes guardan el precio como texto. */
const toNumber = (price: string) => Number(price.replace(/[^\d.]/g, ''))

type Row = (typeof savings.rows)[number]

const ROW_H = 58
const INK_LINE = '1px solid rgba(18,20,21,0.14)'

/** Un plan, las herramientas que cubre y lo que ahorra frente a pagarlas sueltas. */
function quote(plan: Plan, withMarketing: boolean) {
  const covers = (row: Row) => withMarketing || !row.marketing
  const replaced = savings.rows.filter(covers).reduce((sum, row) => sum + row.price, 0)
  return { plan, covers, replaced, monthly: replaced - toNumber(plan.monthly) }
}

export function SavingsTable() {
  const total = savings.rows.reduce((sum, row) => sum + row.price, 0)
  const count = String(savings.rows.length)
  const quotes = [quote(PLANS.pro, false), quote(PLANS.marketing, true)]

  const title = savings.title.replace('{total}', usd(total))
  const footnote = savings.footnote.replace('{date}', savings.checkedOn)

  // El pie se parte en «{sources}» para poder enlazar cada proveedor a su página.
  const [noteBefore, noteAfter] = footnote.split('{sources}')

  const cellBorder = `1px solid ${onDark.lineSoft}`

  return (
    <Chapter tone="light" eyebrow={savings.eyebrow} title={title} body={savings.body}>
      <motion.div
        initial={{ opacity: 0, y: 22 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-60px' }}
        transition={{ duration: mo.base, ease: mo.ease }}
        className="relative grid grid-cols-2 md:grid-cols-[minmax(0,1fr)_170px_190px] gap-x-3 md:gap-x-0"
        style={{ marginTop: space.chapterBlock }}
      >
        {/* Por separado */}
        <div
          className="glass col-span-2 md:col-span-1 md:!rounded-r-none"
          style={{ borderRadius: radius.xl, padding: '8px clamp(16px, 4vw, 26px) 0' }}
        >
          <div
            className="flex items-center justify-between"
            style={{ height: ROW_H, borderBottom: cellBorder }}
          >
            <Label tone="muted">{savings.headers.tool}</Label>
            <Label tone="muted">{savings.headers.price}</Label>
          </div>

          {savings.rows.map(row => (
            <div
              key={row.name}
              className="flex items-center justify-between"
              style={{ minHeight: ROW_H, padding: '9px 0', borderBottom: cellBorder, gap: 14 }}
            >
              <span className="flex items-center min-w-0" style={{ gap: 14 }}>
                {/* Inicial en vez de logo: son marcas de terceros. */}
                <span
                  className="flex items-center justify-center flex-shrink-0"
                  aria-hidden="true"
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: radius.sm,
                    border: `1px solid ${onDark.line}`,
                    backgroundColor: tok.tint1,
                    fontSize: 14,
                    fontWeight: 700,
                    color: onDark.secondary,
                  }}
                >
                  {row.name[0]}
                </span>
                <span className="min-w-0 flex flex-wrap items-baseline" style={{ columnGap: 10 }}>
                  <span style={{ fontSize: 15, fontWeight: 700, letterSpacing: '-0.02em', color: onDark.primary }}>
                    {row.name}
                  </span>
                  <span style={{ fontSize: 12.5, color: onDark.tertiary }}>
                    {row.does}
                  </span>
                  {row.marketing && (
                    <span className="block md:hidden w-full whitespace-nowrap" style={{ fontSize: 12, color: onDark.secondary }}>
                      {savings.marketingOnly.replace('{plan}', PLANS.marketing.name)}
                    </span>
                  )}
                </span>
              </span>
              <span style={{ ...type.figure, fontSize: 15, color: onDark.primary }}>
                {usd(row.price)}
              </span>
            </div>
          ))}

          <div className="flex items-center justify-between" style={{ height: 88 }}>
            <span>
              <span className="block" style={{ fontSize: 15, fontWeight: 700, color: onDark.primary }}>
                {savings.totalLabel}
              </span>
              <span className="block" style={{ fontSize: 12.5, color: onDark.tertiary, marginTop: 3 }}>
                {savings.totalNote.replaceAll('{n}', count)}
              </span>
            </span>
            <span
              style={{
                ...type.figure,
                fontSize: 22,
                color: onDark.secondary,
                textDecoration: 'line-through',
                textDecorationColor: color.red,
              }}
            >
              {usd(total)}
            </span>
          </div>
        </div>

        {/* Una columna por plan. En móvil van juntas debajo de la tabla, sólo con su precio. */}
        {quotes.map(({ plan, covers }, column) => (
          <div
            key={plan.name}
            className={`${column === 1 ? 'glass-accent mt-3 md:-my-4' : 'glass mt-3 md:mt-0 md:!rounded-none'} relative flex flex-col px-2 sm:px-3.5`}
            style={{ borderRadius: radius.xl, paddingTop: 8 }}
          >
            <div
              className={`flex items-center justify-center text-center ${column === 1 ? 'md:mt-4' : ''}`}
              style={{ height: ROW_H, borderBottom: column === 1 ? INK_LINE : cellBorder }}
            >
              <span>
                <span className="block" style={{ ...(type.label as CSSProperties), fontSize: 9.5, color: column === 1 ? '#121415' : onDark.tertiary }}>
                  SellNode
                </span>
                <span className="block whitespace-nowrap" style={{ fontSize: 'clamp(12.5px, 3.8vw, 15px)', fontWeight: 700, letterSpacing: '-0.02em' }}>
                  {plan.name}
                </span>
              </span>
            </div>

            {savings.rows.map(row => (
              <div
                key={row.name}
                className="hidden md:flex items-center justify-center"
                style={{ height: ROW_H, gap: 8, borderBottom: column === 1 ? INK_LINE : cellBorder }}
              >
                {covers(row) ? (
                  <>
                    <Check size={15} strokeWidth={2.4} />
                    <span style={{ fontSize: 13.5, fontWeight: 700 }}>{savings.included}</span>
                  </>
                ) : (
                  <>
                    <Minus size={14} strokeWidth={2.4} color={onDark.secondary} aria-hidden="true" />
                    <span style={{ fontSize: 13, color: onDark.secondary }}>{savings.notIncluded}</span>
                  </>
                )}
              </div>
            ))}

            <div
              className="flex-1 flex flex-col items-center justify-center text-center"
              style={{ minHeight: 88, padding: '14px 0 18px' }}
            >
              <span style={{ ...type.figure, fontSize: 32, fontWeight: 700, lineHeight: 1 }}>
                {plan.monthly}
              </span>
              <span
                style={{
                  ...(type.label as CSSProperties),
                  fontSize: 9.5,
                  color: column === 1 ? '#121415' : onDark.tertiary,
                  marginTop: 9,
                }}
              >
                {savings.ourNote}
              </span>
            </div>
          </div>
        ))}
      </motion.div>

      {/* El ahorro de cada plan, calculado */}
      <div className="grid grid-cols-1 md:grid-cols-2" style={{ gap: '20px 32px', marginTop: 44 }}>
        {quotes.map(({ plan, replaced, monthly }) => (
          <div key={plan.name}>
            <Label tone="muted">{savings.savingPlan.replace('{plan}', plan.name)}</Label>
            <div style={{ ...(type.h2 as CSSProperties), fontSize: 'clamp(24px, 2.6vw, 32px)', color: onDark.primary, marginTop: 10 }}>
              {savings.savingLine.replace('{month}', usd(monthly))}
            </div>
            <div style={{ ...type.figure, fontSize: 14, color: onDark.tertiary, marginTop: 8 }}>
              {savings.savingDetail.replace('{year}', usd(monthly * 12)).replace('{replaced}', usd(replaced))}
            </div>
          </div>
        ))}
      </div>

      <p style={{ fontSize: 12, lineHeight: '19px', color: onDark.faint, marginTop: 18, maxWidth: 860 }}>
        {noteBefore}
        {savings.rows.map((row, i) => (
          <Fragment key={row.name}>
            <a
              href={row.source}
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: onDark.tertiary, textDecoration: 'underline', textUnderlineOffset: 3 }}
            >
              {row.name}
            </a>{' '}
            ({row.plan}){i < savings.rows.length - 1 ? ', ' : ''}
          </Fragment>
        ))}
        {noteAfter}
      </p>
    </Chapter>
  )
}
