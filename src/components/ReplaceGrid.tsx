import {
  AudioLines,
  BarChart3,
  CalendarDays,
  ClipboardList,
  GraduationCap,
  Kanban,
  Megaphone,
  MonitorPlay,
  Wallet,
} from 'lucide-react'

import { CONNECT_LOGOS } from './brandLogoMaps'
import { connectsWith, insteadOfLabel, replaceRows, type ReplaceIcon } from '../content/shared'
import { PLANS } from '../content/site'
import { color, onDark, radius, tok, type } from '../lib/theme'

/**
 * El bloque «en lugar de»: cada módulo de SellNode contra la herramienta que
 * absorbe. Lo usan la home y /demo, así que vive acá y no dentro de una página.
 *
 * Las tarjetas y no una tabla porque el protagonista tiene que ser el módulo de
 * SellNode; la herramienta que se cae va debajo, tachada.
 */

const REPLACE_ICONS = {
  calendar: CalendarDays,
  kanban: Kanban,
  graduation: GraduationCap,
  audio: AudioLines,
  wallet: Wallet,
  chart: BarChart3,
  megaphone: Megaphone,
  webinar: MonitorPlay,
  form: ClipboardList,
} as const

export function ReplaceIconChip({ name }: { name: ReplaceIcon }) {
  const Icon = REPLACE_ICONS[name]
  return (
    <div
      className="flex items-center justify-center flex-shrink-0"
      style={{
        width: 36,
        height: 36,
        borderRadius: radius.sm,
        border: `1px solid rgba(236,60,50,0.24)`,
        backgroundColor: 'rgba(236,60,50,0.08)',
      }}
    >
      <Icon size={17} strokeWidth={1.7} color={color.red} />
    </div>
  )
}

export function ReplaceGrid() {
  return (
    <>
      {/* Celular: nueve tarjetas apiladas eran casi tres pantallas. Va como una
          sola lista, con la herramienta que se cae en versión corta. */}
      <ul
        className="glass sm:hidden"
        style={{ marginTop: 28, borderRadius: radius.lg, padding: '4px 14px' }}
      >
        {replaceRows.map((row, i) => (
          <li
            key={row.inside}
            className="flex items-center gap-3"
            style={{ padding: '9px 0', borderTop: i ? `1px solid ${onDark.lineSoft}` : undefined }}
          >
            <ReplaceIconChip name={row.icon} />
            <div style={{ minWidth: 0 }}>
              <div style={{ ...type.h3, fontSize: 14, lineHeight: '19px', color: onDark.primary }}>
                {row.inside}
                {row.marketing && (
                  <span
                    style={{
                      marginLeft: 6,
                      padding: '0 6px',
                      borderRadius: radius.pill,
                      border: '1px solid rgba(236,60,50,0.5)',
                      fontSize: 10,
                      color: onDark.secondary,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    Max
                  </span>
                )}
              </div>
              <div
                style={{
                  fontSize: 12,
                  lineHeight: '17px',
                  color: onDark.tertiary,
                  textDecoration: 'line-through',
                  textDecorationColor: 'rgba(236,60,50,0.5)',
                }}
              >
                <span className="sr-only">{insteadOfLabel} </span>
                {row.short}
              </div>
            </div>
          </li>
        ))}
      </ul>

      <div
        className="hidden sm:grid sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4"
        style={{ marginTop: 48 }}
      >
        {replaceRows.map(row => (
          <div
            key={row.inside}
            className="glass flex items-start gap-3 sm:gap-3.5 md:gap-4 p-4 sm:p-5"
            style={{
              borderRadius: radius.md,
            }}
          >
            <ReplaceIconChip name={row.icon} />
            <div style={{ minWidth: 0 }}>
              <div style={{ ...type.h3, fontSize: 14.5, lineHeight: '20px', color: onDark.primary }}>
                {row.inside}
              </div>
              {row.marketing && (
                <span
                  className="inline-block"
                  style={{
                    marginTop: 5,
                    padding: '1px 8px',
                    borderRadius: radius.pill,
                    border: '1px solid rgba(236,60,50,0.5)',
                    fontSize: 11,
                    color: onDark.secondary,
                    whiteSpace: 'nowrap',
                  }}
                >
                  Solo {PLANS.marketing.name}
                </span>
              )}
              {/* En móvil el rótulo va en la misma línea que la herramienta:
                  en línea aparte sumaba 18px por tarjeta y eran siete. */}
              <div className="mt-1.5 sm:mt-[7px] flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 sm:block">
                <span
                  style={{
                    fontSize: 10,
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    letterSpacing: '0.1em',
                    color: onDark.faint,
                  }}
                >
                  {insteadOfLabel}
                </span>
                <span
                  className="sm:block sm:mt-[3px]"
                  style={{
                    fontSize: 13,
                    lineHeight: '19px',
                    color: onDark.tertiary,
                    textDecoration: 'line-through',
                    textDecorationColor: 'rgba(236,60,50,0.5)',
                  }}
                >
                  {row.outside}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Lo que sigue conectado. En móvil el rótulo va en su propia línea:
          en línea con los chips dejaba uno solo arriba y el resto huérfano. */}
      <div
        className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4"
        style={{ marginTop: 28 }}
      >
        <span
          className="flex-shrink-0"
          style={{
            fontSize: 12,
            fontWeight: 600,
            textTransform: 'uppercase',
            letterSpacing: '0.12em',
            color: onDark.tertiary,
          }}
        >
          {connectsWith.title}
        </span>
        <div className="flex flex-wrap gap-2.5">
          {connectsWith.items.map(name => {
            const Logo = CONNECT_LOGOS[name]
            return (
              <span
                key={name}
                className="inline-flex items-center gap-2.5"
                style={{
                  padding: '9px 16px',
                  borderRadius: radius.pill,
                  border: `1px solid ${onDark.line}`,
                  backgroundColor: tok.tint1,
                  fontSize: 13,
                  color: onDark.secondary,
                }}
              >
                {Logo && <Logo size={20} />}
                {name}
              </span>
            )
          })}
        </div>
      </div>
    </>
  )
}
