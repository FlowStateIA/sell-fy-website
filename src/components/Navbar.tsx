import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Menu, X } from 'lucide-react'

import { CTA_LABEL, CTA_LABEL_SHORT, nav } from '../content/home'
import { modulePageCopy, modulePages } from '../content/modulePages'
import { APP_URL, DEMO_URL } from '../content/site'
import { MODULE_PAGE_ICONS } from '../lib/modulePageIcons'
import { color, motion as mo, onDark, radius, space, tok } from '../lib/theme'
import { Button } from './ui'

/**
 * Barra de navegación flotante: una pieza de cristal líquido separada del
 * borde, siempre visible. Es clara en toda la página —con la firma principal, la
 * de fondos marfil—: sobre una sección oscura se lee como una pieza de vidrio
 * encima, y sobre marfil, como parte de la página.
 *
 * Los enlaces son las páginas por área (decisión del dueño, 2026-12-17). En
 * pantallas angostas no caben: van en un menú que se abre debajo de la barra,
 * junto con los enlaces a la home y «Entrar».
 */

/** Cristal más lechoso que el base: sobre una sección negra, el translúcido se ve gris sucio. */
const MILKY =
  'radial-gradient(120% 110% at 8% 0%, rgba(255,255,255,0.95), rgba(255,255,255,0) 50%), linear-gradient(135deg, rgba(255,255,255,0.8), rgba(255,255,255,0.66))'
/** El menú lleva texto encima: casi opaco, para que se lea sobre cualquier sección. */
const MILKY_SOLID =
  'radial-gradient(120% 110% at 8% 0%, rgba(255,255,255,1), rgba(255,255,255,0) 50%), linear-gradient(135deg, rgba(255,255,255,0.96), rgba(250,249,245,0.93))'

export function Navbar() {
  const [open, setOpen] = useState(false)
  const path = window.location.pathname.replace(/\/+$/, '') || '/'

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const homeLinks = [
    { label: modulePageCopy.menu.home, href: '/' },
    { label: nav.modulos, href: '/#modulos' },
    { label: nav.como, href: '/#recorrido' },
    { label: nav.entrar, href: APP_URL },
  ]

  return (
    <header className="fixed top-0 inset-x-0 z-50 px-3 sm:px-5" data-tone="light" style={{ paddingTop: 14 }}>
      {/* Tocar fuera del menú lo cierra. */}
      {open && <div className="fixed inset-0" onClick={() => setOpen(false)} aria-hidden="true" />}

      <div
        className="liquid mx-auto flex items-center justify-between"
        style={{
          maxWidth: space.maxWidth + 24,
          height: 62,
          padding: '0 11px 0 20px',
          borderRadius: radius.xl,
          backgroundImage: MILKY,
        }}
      >
        {/* En móvil va el símbolo solo —que es el uso que el manual le da— porque
            la firma completa a su tamaño mínimo (144px) no deja sitio al CTA. */}
        <a href="/" className="tap flex items-center" aria-label="SellNode, inicio">
          <img src="/brand/sellnode-simbolo.svg" alt="SellNode" className="sm:hidden" style={{ height: 28 }} />
          <img src="/brand/sellnode-logo.svg" alt="SellNode" className="hidden sm:block" style={{ height: 27 }} />
        </a>

        <nav className="hidden lg:flex items-center" style={{ gap: 28 }} aria-label={modulePageCopy.menu.product}>
          {/* «Inicio» primero: desde una página por área no había cómo volver salvo por el logo. */}
          {[{ id: 'inicio', path: '/', navLabel: modulePageCopy.menu.home }, ...modulePages].map(p => {
            const current = p.path === path
            return (
              <a
                key={p.id}
                href={p.path}
                aria-current={current ? 'page' : undefined}
                style={{
                  position: 'relative',
                  fontSize: 13.5,
                  letterSpacing: '-0.01em',
                  color: current ? onDark.primary : onDark.secondary,
                  fontWeight: current ? 700 : 400,
                }}
                className="hover:!text-[color:var(--fg-1)] transition-colors"
              >
                {p.navLabel}
                {current && (
                  <span
                    aria-hidden="true"
                    style={{
                      position: 'absolute',
                      left: '50%',
                      bottom: -9,
                      width: 5,
                      height: 5,
                      marginLeft: -2.5,
                      borderRadius: '50%',
                      backgroundColor: color.red,
                    }}
                  />
                )}
              </a>
            )
          })}
        </nav>

        <div className="flex items-center" style={{ gap: 10 }}>
          <a
            href={APP_URL}
            style={{ fontSize: 13.5, letterSpacing: '-0.01em', color: onDark.secondary, marginRight: 8 }}
            className="hidden lg:inline hover:!text-[color:var(--fg-1)] transition-colors"
          >
            {nav.entrar}
          </a>
          <Button href={DEMO_URL}>
            <span className="hidden min-[360px]:inline sm:hidden whitespace-nowrap">{CTA_LABEL_SHORT}</span>
            <span className="min-[360px]:hidden">{CTA_LABEL_SHORT.split(' ')[0]}</span>
            <span className="hidden sm:inline whitespace-nowrap">{CTA_LABEL}</span>
          </Button>
          <button
            type="button"
            onClick={() => setOpen(o => !o)}
            aria-label={open ? modulePageCopy.menu.close : modulePageCopy.menu.open}
            aria-expanded={open}
            aria-controls="menu-movil"
            className="tap lg:hidden flex items-center justify-center flex-shrink-0 cursor-pointer"
            style={{
              width: 40,
              height: 40,
              borderRadius: radius.md,
              border: `1px solid ${onDark.line}`,
              backgroundColor: tok.tint1,
              color: onDark.primary,
            }}
          >
            {open ? <X size={17} strokeWidth={2} /> : <Menu size={17} strokeWidth={2} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            id="menu-movil"
            aria-label={modulePageCopy.menu.product}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: mo.ease }}
            className="liquid lg:hidden mx-auto"
            style={{
              maxWidth: space.maxWidth + 24,
              marginTop: 8,
              padding: 8,
              borderRadius: radius.xl,
              backgroundImage: MILKY_SOLID,
              maxHeight: 'calc(100dvh - 100px)',
              overflowY: 'auto',
            }}
          >
            {modulePages.map(p => {
              const Icon = MODULE_PAGE_ICONS[p.id]
              const current = p.path === path
              return (
                <a
                  key={p.id}
                  href={p.path}
                  aria-current={current ? 'page' : undefined}
                  className="flex items-center"
                  style={{
                    gap: 13,
                    padding: '11px 12px',
                    borderRadius: radius.md,
                    backgroundColor: current ? tok.tint1 : 'transparent',
                  }}
                >
                  <span
                    className="flex items-center justify-center flex-shrink-0"
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: radius.sm,
                      border: '1px solid rgba(236,60,50,0.3)',
                      backgroundColor: 'rgba(236,60,50,0.08)',
                    }}
                  >
                    <Icon size={17} strokeWidth={1.7} color={tok.accentText} />
                  </span>
                  <span className="min-w-0">
                    <span className="block" style={{ fontSize: 15, fontWeight: 700, letterSpacing: '-0.015em', color: onDark.primary }}>
                      {p.navLabel}
                    </span>
                    <span className="block" style={{ fontSize: 12.5, lineHeight: '18px', color: onDark.tertiary, marginTop: 1 }}>
                      {p.navBlurb}
                    </span>
                  </span>
                </a>
              )
            })}

            <div
              className="flex flex-wrap items-center"
              style={{ gap: '0 20px', margin: '6px 12px 0', padding: '4px 0 0', borderTop: `1px solid ${onDark.line}` }}
            >
              {homeLinks.map(l => (
                <a key={l.label} href={l.href} onClick={() => setOpen(false)} className="tap-link" style={{ fontSize: 13.5, color: onDark.secondary }}>
                  {l.label}
                </a>
              ))}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}
