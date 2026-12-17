import { CTA_LABEL, nav } from '../content/home'
import { APP_URL, CALENDLY_URL } from '../content/site'
import { onDark, radius, space } from '../lib/theme'
import { Button } from './ui'

/**
 * Barra de navegación flotante: una pieza de cristal líquido separada del
 * borde, siempre visible. Es clara en toda la página —con la firma principal, la
 * de fondos marfil—: sobre una sección oscura se lee como una pieza de vidrio
 * encima, y sobre marfil, como parte de la página.
 */
export function Navbar() {
  const links = [
    { label: nav.modulos, href: '/#modulos' },
    { label: nav.captacion, href: '/#captacion' },
    { label: nav.producto, href: '/#producto' },
    { label: nav.precios, href: '/#precios' },
  ]

  return (
    <header className="fixed top-0 inset-x-0 z-50 px-3 sm:px-5" data-tone="light" style={{ paddingTop: 14 }}>
      <div
        className="liquid mx-auto flex items-center justify-between"
        style={{
          maxWidth: space.maxWidth + 24,
          height: 62,
          padding: '0 11px 0 20px',
          borderRadius: radius.xl,
          // Más lechosa que el cristal base: sobre una sección negra, el cristal
          // translúcido se ve gris sucio; así se lee como una pieza blanca.
          backgroundImage:
            'radial-gradient(120% 110% at 8% 0%, rgba(255,255,255,0.95), rgba(255,255,255,0) 50%), linear-gradient(135deg, rgba(255,255,255,0.8), rgba(255,255,255,0.66))',
        }}
      >
        {/* En móvil va el símbolo solo —que es el uso que el manual le da— porque
            la firma completa a su tamaño mínimo (144px) no deja sitio al CTA. */}
        <a href="/" className="flex items-center">
          <img
            src="/brand/sellnode-simbolo.svg"
            alt="SellNode"
            className="sm:hidden"
            style={{ height: 28 }}
          />
          <img
            src="/brand/sellnode-logo.svg"
            alt="SellNode"
            className="hidden sm:block"
            style={{ height: 27 }}
          />
        </a>

        <nav className="hidden md:flex items-center" style={{ gap: 30 }}>
          {links.map(link => (
            <a
              key={link.label}
              href={link.href}
              style={{ fontSize: 13.5, letterSpacing: '-0.01em', color: onDark.secondary }}
              className="hover:!text-[color:var(--fg-1)] transition-colors"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center" style={{ gap: 18 }}>
          <a
            href={APP_URL}
            style={{ fontSize: 13.5, letterSpacing: '-0.01em', color: onDark.secondary }}
            className="hidden sm:inline hover:!text-[color:var(--fg-1)] transition-colors"
          >
            {nav.entrar}
          </a>
          <Button href={CALENDLY_URL}>{CTA_LABEL}</Button>
        </div>
      </div>
    </header>
  )
}
