import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'

import { Chapter, ChapterGrid, DemoCta } from '../components/ChapterKit'
import { Fit } from '../components/Fit'
import { OneTool } from '../components/OneTool'
import { FinalCta } from '../components/FinalCta'
import { IntegrationsMarquee } from '../components/IntegrationsMarquee'
import { Button, TwoTone } from '../components/ui'
import { VslVideo } from '../components/VslVideo'
import { COPYRIGHT, DEMO_URL } from '../content/site'
import { CTA_LABEL, CTA_LABEL_SHORT, integrationsLabel } from '../content/home'
import { ctaDiagnostic } from '../content/shared'
import {
  finalCta,
  fitEyebrow,
  forWho,
  guarantee,
  hero,
  includes,
  metrics,
  testimonials,
} from '../content/demo'
import { lightShade, motion as mo, onDark, radius, shade, space, tok, type } from '../lib/theme'
import { ToneContext } from '../lib/tone'

/**
 * Landing de embudo (/demo), la «página B» a la que llegan los anuncios. Un solo
 * objetivo: agendar. Por eso no lleva navegación (solo logo y el botón) ni
 * precios, y el video va primero.
 *
 * Mismo sistema visual que la home: marfil como tono principal, con secciones
 * en tinta de contrapunto; cada una declara su tono con `data-tone`.
 *   hero con video (marfil) → una sola herramienta (tinta) → qué incluye
 *   (marfil) → ¿es para tu negocio? (tinta) → para quién es (marfil) → [prueba social, solo si hay datos reales] → cierre (tinta).
 */

/** El botón que va bajo el video: la barra de celular espera a que este pase. */
const HERO_CTA_ID = 'cta-video'

/** Verdadero cuando el botón de abajo del video ya quedó por encima de la barra. */
function usePassedHeroCta() {
  const [passed, setPassed] = useState(false)
  useEffect(() => {
    const check = () => {
      const cta = document.getElementById(HERO_CTA_ID)
      if (cta) setPassed(cta.getBoundingClientRect().bottom < 90)
    }
    check()
    window.addEventListener('scroll', check, { passive: true })
    window.addEventListener('resize', check)
    return () => {
      window.removeEventListener('scroll', check)
      window.removeEventListener('resize', check)
    }
  }, [])
  return passed
}

/**
 * Barra con el logo y un botón. Sin enlace a la home: un embudo no ofrece salidas.
 *
 * En celular el botón no sale en el primer pantallazo, porque ya está el de
 * abajo del video y eran dos iguales: aparece cuando ese se deja atrás. En
 * computador se queda siempre, porque en un portátil el de abajo del video no
 * alcanza a verse sin desplazar.
 */
function DemoHeader() {
  const passed = usePassedHeroCta()
  return (
    <header className="fixed top-0 inset-x-0 z-50 px-3 sm:px-5" data-tone="light" style={{ paddingTop: 14 }}>
      <div
        className={`liquid mx-auto flex items-center justify-between ${passed ? '' : 'max-sm:justify-center'}`}
        style={{
          maxWidth: space.maxWidth + 24,
          height: 62,
          padding: '0 11px 0 20px',
          borderRadius: radius.xl,
          backgroundImage:
            'radial-gradient(120% 110% at 8% 0%, rgba(255,255,255,0.95), rgba(255,255,255,0) 50%), linear-gradient(135deg, rgba(255,255,255,0.8), rgba(255,255,255,0.66))',
        }}
      >
        {/* En celular: la firma centrada mientras no hay botón, y el símbolo solo cuando aparece. */}
        <img src="/brand/sellnode-simbolo.svg" alt="SellNode" className={passed ? 'sm:hidden' : 'hidden'} style={{ height: 28 }} />
        <img src="/brand/sellnode-logo.svg" alt="SellNode" className={passed ? 'hidden sm:block' : 'block'} style={{ height: 27 }} />
        {/* En celular el texto largo se partía en dos y tapaba el logo. */}
        <div
          className={`transition-[opacity,visibility] duration-300 ${
            passed ? '' : 'max-sm:absolute max-sm:right-[11px] max-sm:invisible max-sm:opacity-0'
          }`}
        >
          <Button href={DEMO_URL}>
            <span className="sm:hidden whitespace-nowrap">{CTA_LABEL_SHORT}</span>
            <span className="hidden sm:inline whitespace-nowrap">{CTA_LABEL}</span>
          </Button>
        </div>
      </div>
    </header>
  )
}

/** Video primero y grande; debajo, el único CTA. Marfil, con las manchas del hero de la home. */
function VideoHero() {
  return (
    <section
      className="relative grain"
      data-tone="light"
      style={{
        paddingTop: 'clamp(100px, 11vw, 124px)',
        paddingBottom: 'clamp(28px, 4vw, 44px)',
        overflow: 'hidden',
        backgroundColor: tok.page,
      }}
    >
      <div
        className="blob"
        style={{
          width: 'min(760px, 90vw)',
          height: 'min(560px, 70vw)',
          left: '50%',
          top: '58%',
          marginLeft: 'min(-380px, -45vw)',
          background: 'radial-gradient(closest-side, rgba(236,60,50,0.30), rgba(236,60,50,0.08) 60%, transparent)',
        }}
      />
      <div
        className="blob"
        style={{
          width: 'min(560px, 76vw)',
          height: 'min(560px, 76vw)',
          right: '-8%',
          top: '-8%',
          background: 'radial-gradient(closest-side, rgba(236,60,50,0.12), rgba(236,60,50,0) 72%)',
          animationDuration: '32s',
        }}
      />
      <div
        className="absolute inset-x-0 top-0 grid-bg pointer-events-none"
        style={{ height: 'clamp(380px, 60vh, 640px)' }}
      />

      <div className="relative mx-auto px-6 flex flex-col items-center text-center" style={{ maxWidth: space.maxWidth }}>
        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: mo.base, delay: 0.08, ease: mo.ease }}
          style={{
            ...type.display,
            fontSize: 'clamp(28px, 4.4vw, 54px)',
            marginTop: 0,
            maxWidth: 1000,
            whiteSpace: 'pre-line',
            textWrap: 'balance',
          }}
        >
          <TwoTone text={hero.headline} light />
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: mo.base, delay: 0.16, ease: mo.ease }}
          style={{
            ...type.lead,
            fontSize: 'clamp(15px, 4.1vw, 16.5px)',
            lineHeight: 1.6,
            marginTop: 'clamp(12px, 2.4vw, 18px)',
            maxWidth: 560,
            color: onDark.secondary,
            textWrap: 'balance',
          }}
        >
          {hero.subheadline}
        </motion.p>

        {/* El ancho se limita por la altura de la pantalla para que el video
            entre completo en el primer pantallazo también en un portátil. */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.24, ease: mo.ease }}
          className="w-full"
          style={{
            marginTop: 'clamp(18px, 3vw, 30px)',
            maxWidth: 'max(480px, min(940px, calc((100svh - 344px) * 16 / 9)))',
          }}
        >
          <VslVideo />
          <div id={HERO_CTA_ID} style={{ marginTop: 'clamp(22px, 3.4vw, 32px)' }}>
            <DemoCta size="lg" center sub={ctaDiagnostic} />
          </div>
        </motion.div>
      </div>
    </section>
  )
}

/** Prueba social: solo se pinta si hay datos reales. */
function Proof() {
  if (metrics.length === 0 && testimonials.length === 0 && !guarantee) return null
  return (
    <ToneContext.Provider value="dark">
      <section data-tone="dark" style={{ padding: `${space.chapter} 0`, backgroundColor: shade[1], color: onDark.primary }}>
        <div className="mx-auto px-6 flex flex-col gap-10" style={{ maxWidth: space.maxWidth }}>
          {metrics.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {metrics.map(m => (
                <div key={m.label} className="glass" style={{ padding: '22px 20px', borderRadius: radius.lg }}>
                  <div style={{ ...type.figure, fontSize: 28, fontWeight: 700 }}>{m.value}</div>
                  <div style={{ fontSize: 13, color: onDark.tertiary, marginTop: 6 }}>{m.label}</div>
                </div>
              ))}
            </div>
          )}
          {testimonials.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-4">
              {testimonials.map(t => (
                <figure key={t.name} className="glass" style={{ padding: 26, borderRadius: radius.lg }}>
                  <blockquote style={{ ...type.body, color: onDark.secondary }}>“{t.quote}”</blockquote>
                  <figcaption style={{ marginTop: 18, fontSize: 13, color: onDark.tertiary }}>
                    <span style={{ ...type.h3, fontSize: 14, color: onDark.primary }}>{t.name}</span>
                    <br />
                    {t.role}
                  </figcaption>
                </figure>
              ))}
            </div>
          )}
          {guarantee && (
            <div className="glass" style={{ padding: 28, borderRadius: radius.lg, maxWidth: 760 }}>
              <div style={{ ...type.h3, color: onDark.primary, marginBottom: 8 }}>{guarantee.title}</div>
              <p style={{ ...type.body, color: onDark.secondary }}>{guarantee.body}</p>
            </div>
          )}
        </div>
      </section>
    </ToneContext.Provider>
  )
}

/** Pie mínimo: solo lo legal, sin salidas de navegación. */
function DemoFooter() {
  return (
    <footer style={{ borderTop: `1px solid ${onDark.lineSoft}`, padding: '28px 0' }}>
      <div
        className="mx-auto px-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-3"
        style={{ maxWidth: space.maxWidth }}
      >
        <span style={{ fontSize: 12, color: onDark.faint }}>{COPYRIGHT}</span>
        <nav className="flex flex-wrap items-center" style={{ gap: '4px 22px' }} aria-label="Legal">
          {[
            { label: 'Política de Privacidad', href: '/privacidad' },
            { label: 'Términos de Servicio', href: '/terminos' },
          ].map(l => (
            <a
              key={l.href}
              href={l.href}
              className="inline-flex items-center hover:!text-[color:var(--fg-1)] transition-colors"
              style={{ fontSize: 13, color: onDark.tertiary, minHeight: 44 }}
            >
              {l.label}
            </a>
          ))}
        </nav>
      </div>
    </footer>
  )
}

export function Demo() {
  return (
    <div className="min-h-screen" data-tone="light" style={{ backgroundColor: tok.page, color: onDark.primary }}>
      <DemoHeader />
      <VideoHero />

      <div style={{ padding: 'clamp(28px, 4vw, 44px) 0 clamp(36px, 5vw, 56px)', backgroundColor: lightShade[0] }}>
        <IntegrationsMarquee label={integrationsLabel} />
      </div>

      <OneTool />

      <Chapter tone="light" eyebrow={includes.eyebrow} title={includes.title}>
        <ChapterGrid items={includes.items} cols={3} />
      </Chapter>

      <Chapter eyebrow={forWho.eyebrow} title={forWho.title} body={forWho.subtitle} shadeIndex={1}>
        <ChapterGrid items={forWho.cards} cols={3} />
      </Chapter>

      <Fit eyebrow={fitEyebrow} />

      <Proof />

      {/* Cierre, en tinta, con el lema. */}
      <div data-tone="dark" style={{ backgroundColor: shade[0], color: onDark.primary }}>
        <FinalCta copy={{ ...finalCta, ctaSub: ctaDiagnostic }} />
        <DemoFooter />
      </div>
    </div>
  )
}
