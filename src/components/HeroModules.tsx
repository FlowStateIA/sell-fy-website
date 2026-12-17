import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, useInView, useReducedMotion } from 'framer-motion'
import { AudioLines, CalendarDays, Kanban, Megaphone, MonitorPlay, MousePointerClick, Percent, PhoneCall, Play, Receipt, Users, Wallet, type LucideIcon } from 'lucide-react'

import { heroModules, type HeroModuleId } from '../content/home'
import { onDark, radius, tok } from '../lib/theme'
import { DemoTabBar, SaleToast } from './demoKit'
import { ModuleScene, ModuleWindow } from './ModuleScenes'

/**
 * Los módulos en el hero: una pestaña por módulo, cada una con su escena
 * animada (ModuleScenes.tsx). Las pestañas avanzan solas y, al entrar a cada
 * una, la escena se arma y aparece el aviso de lo que «acaba de pasar» ahí.
 *
 * · Avanza sólo mientras está a la vista, y no avanza si el usuario pidió menos
 *   movimiento: ve la primera escena ya armada y las pestañas a mano.
 * · Al elegir una pestaña, deja de avanzar.
 * · La ventana no cambia de tamaño entre pestañas, así que la página no salta.
 *
 * Una vista puede ser navegable (`interactive` en content/home.ts): debajo de la
 * ventana sale el interruptor «Recorrido guiado / Navega tú». En cuanto el
 * visitante toca algo dentro, el recorrido y las pestañas dejan de avanzar.
 *
 * Las páginas por área la usan con `ids`: solo las vistas de esa área, en ese
 * orden. Con una sola vista no hay pestañas ni avance.
 */

const ICONS: Record<HeroModuleId, LucideIcon> = {
  agendas: CalendarDays,
  crm: Kanban,
  webinars: MonitorPlay,
  anuncios: Megaphone,
  finanzas: Wallet,
  llamadas: PhoneCall,
  auditorias: AudioLines,
  equipo: Users,
  cobros: Receipt,
  comisiones: Percent,
}

/** Cada cuánto cambia de pestaña cuando nadie la toca: lo que tarda la escena en armarse, más un respiro. */
const AUTOPLAY_MS = 9000
/** Cuánto se queda el aviso en pantalla. */
const TOAST_MS = 3400

type Tab = (typeof heroModules.tabs)[number] | (typeof heroModules.pageTabs)[number]
/** Todas las vistas que existen: las del hero de la home y las que solo salen en una página. */
const ALL_TABS: readonly Tab[] = [...heroModules.tabs, ...heroModules.pageTabs]

export function HeroModules({
  ids,
  caption = heroModules.caption,
  layoutId = 'hero-tab',
}: {
  /** Qué vistas mostrar y en qué orden. Sin esto, las cinco de la home. */
  ids?: readonly HeroModuleId[]
  caption?: string
  /** Distinto por cada barra de pestañas que haya en pantalla. */
  layoutId?: string
}) {
  const reduceMotion = useReducedMotion()
  const marco = useRef<HTMLDivElement>(null)
  const visible = useInView(marco, { amount: 0.4 })
  const tabs: readonly Tab[] = ids
    ? ids.map(id => ALL_TABS.find(t => t.id === id)).filter((t): t is Tab => Boolean(t))
    : heroModules.tabs
  const [active, setActive] = useState<HeroModuleId>(tabs[0].id)
  const [playing, setPlaying] = useState(!reduceMotion)
  const [toastVisible, setToastVisible] = useState(false)
  // Recorrido guiado (avanza solo) o «Navega tú». Solo cuenta en las vistas navegables.
  const [guided, setGuided] = useState(true)

  const index = tabs.findIndex(t => t.id === active)
  const tab = tabs[index]
  const count = tabs.length
  const nextId = tabs[(index + 1) % count].id
  const interactive = 'interactive' in tab && tab.interactive
  const navigating = interactive && !guided
  const anyInteractive = tabs.some(t => 'interactive' in t && t.interactive)
  // Navegando, el aviso estorba: tapa la esquina de lo que se está mirando.
  const avisoVisible = !navigating && (reduceMotion || toastVisible)

  useEffect(() => {
    if (!playing || !visible || count < 2) return
    const id = setTimeout(() => setActive(nextId), AUTOPLAY_MS)
    return () => clearTimeout(id)
  }, [playing, visible, count, nextId])

  // El aviso entra en el momento de la escena que lo causa y se va solo. Con
  // menos movimiento queda fijo.
  useEffect(() => {
    if (reduceMotion) return
    const show = setTimeout(() => setToastVisible(true), tab.toast.at)
    const hide = setTimeout(() => setToastVisible(false), tab.toast.at + TOAST_MS)
    return () => {
      clearTimeout(show)
      clearTimeout(hide)
      setToastVisible(false)
    }
  }, [tab, reduceMotion])

  return (
    <div ref={marco}>
      {count > 1 && (
        <DemoTabBar
          tabs={tabs}
          icons={ICONS}
          active={active}
          playing={playing}
          onSelect={id => {
            setActive(id)
            setPlaying(false)
          }}
          onTogglePlay={() => setPlaying(p => !p)}
          layoutId={layoutId}
          pauseLabel="Pausar"
          playLabel="Reanudar"
        />
      )}

      <ModuleWindow
        url={tab.url}
        badge={heroModules.badge}
        // En su página la ventana es más alta en todas las pestañas: caben mejor las tablas.
        tall={Boolean(ids) && anyInteractive}
        overlay={
          <AnimatePresence>
            {avisoVisible && (
              <SaleToast
                key={active}
                title={tab.toast.title}
                body={tab.toast.body}
                amount={'amount' in tab.toast ? tab.toast.amount : undefined}
              />
            )}
          </AnimatePresence>
        }
      >
        <ModuleScene
          key={active}
          id={active}
          guided={guided && visible && !reduceMotion}
          onInteract={() => {
            setGuided(false)
            setPlaying(false)
          }}
        />
      </ModuleWindow>

      {/* Si alguna vista del grupo es navegable, el interruptor ocupa su lugar en
          todas (invisible en las que no lo son): así la página no salta al cambiar de pestaña. */}
      {anyInteractive && (
        <div className="flex justify-center" style={{ marginTop: 14, visibility: interactive ? 'visible' : 'hidden' }} aria-hidden={!interactive}>
          <div className="well inline-flex" role="group" aria-label="Cómo ver esta vista" style={{ padding: 4, gap: 3, borderRadius: radius.md }}>
            {(
              [
                { on: guided, label: heroModules.modes.guided, Icon: Play, set: true },
                { on: !guided, label: heroModules.modes.free, Icon: MousePointerClick, set: false },
              ] as const
            ).map(m => (
              <button
                key={m.label}
                type="button"
                aria-pressed={m.on}
                onClick={() => {
                  setGuided(m.set)
                  setPlaying(m.set && !reduceMotion)
                }}
                className={`${m.on ? 'demo-tab-on' : ''} inline-flex items-center cursor-pointer transition-colors`}
                style={{
                  gap: 7,
                  padding: '8px 14px',
                  borderRadius: 10,
                  border: m.on ? undefined : '1px solid transparent',
                  backgroundColor: 'transparent',
                  fontSize: 12.5,
                  fontWeight: 700,
                  color: m.on ? onDark.primary : onDark.tertiary,
                }}
              >
                <m.Icon size={13} strokeWidth={2} color={m.on ? tok.accentText : 'currentColor'} />
                {m.label}
              </button>
            ))}
          </div>
        </div>
      )}

      <p style={{ marginTop: anyInteractive ? 12 : 18, fontSize: 14, color: onDark.secondary, textAlign: 'center' }}>
        {navigating ? heroModules.modes.freeHint : tab.blurb}
      </p>
      <p style={{ marginTop: 6, fontSize: 12.5, color: onDark.faint, textAlign: 'center' }}>{caption}</p>
    </div>
  )
}
