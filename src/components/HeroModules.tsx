import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, useInView, useReducedMotion } from 'framer-motion'
import { CalendarDays, Kanban, Megaphone, MonitorPlay, Wallet, type LucideIcon } from 'lucide-react'

import { heroModules, type HeroModuleId } from '../content/home'
import { onDark } from '../lib/theme'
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
 */

const ICONS: Record<HeroModuleId, LucideIcon> = {
  agendas: CalendarDays,
  crm: Kanban,
  webinars: MonitorPlay,
  anuncios: Megaphone,
  finanzas: Wallet,
}

/** Cada cuánto cambia de pestaña cuando nadie la toca: lo que tarda la escena en armarse, más un respiro. */
const AUTOPLAY_MS = 9000
/** Cuánto se queda el aviso en pantalla. */
const TOAST_MS = 3400

export function HeroModules() {
  const reduceMotion = useReducedMotion()
  const marco = useRef<HTMLDivElement>(null)
  const visible = useInView(marco, { amount: 0.4 })
  const [active, setActive] = useState<HeroModuleId>(heroModules.tabs[0].id)
  const [playing, setPlaying] = useState(!reduceMotion)
  const [toastVisible, setToastVisible] = useState(false)

  const index = heroModules.tabs.findIndex(t => t.id === active)
  const tab = heroModules.tabs[index]
  const avisoVisible = reduceMotion || toastVisible

  useEffect(() => {
    if (!playing || !visible) return
    const id = setTimeout(() => {
      setActive(heroModules.tabs[(index + 1) % heroModules.tabs.length].id)
    }, AUTOPLAY_MS)
    return () => clearTimeout(id)
  }, [playing, visible, index])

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
      <DemoTabBar
        tabs={heroModules.tabs}
        icons={ICONS}
        active={active}
        playing={playing}
        onSelect={id => {
          setActive(id)
          setPlaying(false)
        }}
        onTogglePlay={() => setPlaying(p => !p)}
        layoutId="hero-tab"
        pauseLabel="Pausar"
        playLabel="Reanudar"
      />

      <ModuleWindow
        url={tab.url}
        badge={heroModules.badge}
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
        <ModuleScene key={active} id={active} />
      </ModuleWindow>

      <p style={{ marginTop: 18, fontSize: 14, color: onDark.secondary, textAlign: 'center' }}>{tab.blurb}</p>
      <p style={{ marginTop: 6, fontSize: 12.5, color: onDark.faint, textAlign: 'center' }}>{heroModules.caption}</p>
    </div>
  )
}
