import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion'
import { ClipboardCheck, CreditCard, LayoutDashboard, Megaphone, Phone, type LucideIcon } from 'lucide-react'

import { heroShots, type HeroShotId } from '../content/home'
import { adsPanel } from '../content/modulePanels'
import { money } from '../content/productDemo'
import { onDark, radius, tok, type } from '../lib/theme'
import { DemoTabBar, SaleToast, ShotWindow } from './demoKit'

/**
 * El producto en el hero: capturas reales de la app, una por pestaña. Las
 * pestañas avanzan solas y, al entrar a cada una, aparece el aviso de lo que
 * «acaba de pasar» ahí. Mismo comportamiento que la demo de /demo.
 *
 * · Avanza sólo mientras está a la vista, y no avanza si el usuario pidió menos
 *   movimiento: ve la primera pantalla con su aviso fijo y las pestañas a mano.
 * · Al elegir una pestaña, deja de avanzar.
 * · Las capturas no cambian de tamaño entre pestañas, así que la página no salta.
 */

const ICONS: Record<HeroShotId, LucideIcon> = {
  tablero: LayoutDashboard,
  llamadas: Phone,
  cobros: CreditCard,
  auditoria: ClipboardCheck,
}

/** Cada cuánto cambia de pestaña cuando nadie la toca. */
const AUTOPLAY_MS = 6500

/**
 * Dos piezas de cristal que flotan sobre la ventana y cuentan lo nuevo: de qué
 * anuncio vino el dinero. Son las cifras de la fila «Escalar sin caos» de la
 * sección de Anuncios, para que la página diga lo mismo arriba y abajo. Solo en
 * pantallas anchas: en teléfono taparían la captura.
 */
function GlassChip({
  className,
  style,
  delay,
  children,
}: {
  className: string
  style: CSSProperties
  delay: number
  children: ReactNode
}) {
  const reduceMotion = useReducedMotion()
  return (
    <motion.div
      aria-hidden="true"
      className={`liquid liquid-solid absolute z-10 hidden lg:block ${className}`}
      style={{ borderRadius: radius.lg, padding: '12px 15px 13px', textAlign: 'left', ...style }}
      animate={reduceMotion ? undefined : { y: [0, -9, 0] }}
      transition={{ duration: 7, delay, repeat: Infinity, ease: 'easeInOut' }}
    >
      {children}
    </motion.div>
  )
}

export function HeroShots() {
  const reduceMotion = useReducedMotion()
  const marco = useRef<HTMLDivElement>(null)
  const visible = useInView(marco, { amount: 0.4 })
  const [active, setActive] = useState<HeroShotId>(heroShots.tabs[0].id)
  const [playing, setPlaying] = useState(!reduceMotion)
  const [toastVisible, setToastVisible] = useState(false)

  const index = heroShots.tabs.findIndex(t => t.id === active)
  const tab = heroShots.tabs[index]
  const avisoVisible = reduceMotion || toastVisible

  useEffect(() => {
    if (!playing || !visible) return
    const id = setTimeout(() => {
      setActive(heroShots.tabs[(index + 1) % heroShots.tabs.length].id)
    }, AUTOPLAY_MS)
    return () => clearTimeout(id)
  }, [playing, visible, index])

  // El aviso entra un momento después de cambiar de pantalla y se va solo.
  // Con menos movimiento queda fijo.
  useEffect(() => {
    if (reduceMotion) return
    const show = setTimeout(() => setToastVisible(true), 900)
    const hide = setTimeout(() => setToastVisible(false), 5200)
    return () => {
      clearTimeout(show)
      clearTimeout(hide)
      setToastVisible(false)
    }
  }, [active, reduceMotion])

  const ad = adsPanel.rows[0]

  return (
    <div ref={marco} className="relative">
      <GlassChip className="" style={{ left: -34, top: 112 }} delay={0}>
        <div className="flex items-center" style={{ gap: 8 }}>
          <Megaphone size={14} strokeWidth={2} color={tok.accentText} />
          <span style={{ ...type.label, fontSize: 9.5, color: onDark.tertiary }}>Anuncio</span>
        </div>
        <div style={{ fontSize: 15, letterSpacing: '-0.03em', color: onDark.primary, marginTop: 8 }}>{ad.name}</div>
        <div style={{ ...type.figure, fontSize: 11.5, color: onDark.secondary, marginTop: 3 }}>
          {ad.leads} registros · CPL ${(ad.spend / ad.leads).toFixed(2)}
        </div>
      </GlassChip>
      <GlassChip className="" style={{ right: -34, bottom: 96 }} delay={1.6}>
        <span style={{ ...type.label, fontSize: 9.5, color: onDark.tertiary }}>Cobrado de ese anuncio</span>
        <div style={{ ...type.figure, fontSize: 24, fontWeight: 700, color: tok.good, marginTop: 6 }}>
          {money(ad.collected)}
        </div>
        <div style={{ fontSize: 11.5, color: onDark.secondary, marginTop: 2 }}>{ad.sales} ventas</div>
      </GlassChip>

      <DemoTabBar
        tabs={heroShots.tabs}
        icons={ICONS}
        active={active}
        playing={playing}
        onSelect={id => {
          setActive(id)
          setPlaying(false)
        }}
        onTogglePlay={() => setPlaying(p => !p)}
        layoutId="hero-tab"
      />

      <ShotWindow
        src={tab.src}
        srcMovil={tab.srcMovil}
        alt={tab.alt}
        url={tab.url}
        badge={heroShots.badge}
        priority
      >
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
      </ShotWindow>

      <p style={{ marginTop: 18, fontSize: 12.5, color: onDark.faint, textAlign: 'center' }}>
        {heroShots.caption}
      </p>
    </div>
  )
}
