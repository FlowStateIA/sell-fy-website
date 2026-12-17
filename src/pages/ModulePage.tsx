import type { CSSProperties } from 'react'
import { useEffect } from 'react'
import { motion } from 'framer-motion'

import { Navbar } from '../components/Navbar'
import { HeroModules } from '../components/HeroModules'
import { DetailExplorer } from '../components/DetailExplorer'
import { Chapter } from '../components/ChapterKit'
import { JarvisDemo } from '../components/JarvisDemo'
import { SaleJourney } from '../components/SaleJourney'
import { FinalCta } from '../components/FinalCta'
import { Footer } from '../components/Footer'
import { Button, Pill } from '../components/ui'

import { CTA_LABEL, jarvisChapter, mechanism, moduleDetails } from '../content/home'
import { modulePageCopy, modulePages, type ModulePage as Page } from '../content/modulePages'
import { DEMO_URL } from '../content/site'
import { MODULE_PAGE_ICONS } from '../lib/modulePageIcons'
import { motion as mo, onDark, radius, shade, space, tok, type } from '../lib/theme'
import type { Tone } from '../lib/tone'

/**
 * Página de un área del producto (ventas high ticket, webinars, atribución,
 * finanzas). Todas salen de esta plantilla y de content/modulePages.ts:
 *
 *   hero con la vista de la app → el detalle de sus módulos → (una pieza de la
 *   home, si aplica) → las otras tres páginas → cierre.
 *
 * Los tonos alternan como en la home y se asignan desde el final: la última
 * sección antes de «Sigue con» va en tinta, y hacia arriba se alterna. Así el
 * cierre siempre queda marfil → tinta, sin importar cuántas secciones haya.
 */

const two = (n: number) => String(n).padStart(2, '0')

function PageHero({ page }: { page: Page }) {
  const [before, after] = page.headline.split(page.headlineEmphasis)
  // «, de la agenda al cierre» → la coma se queda arriba y el resto baja de línea.
  const comma = after.startsWith(',') ? ',' : ''
  const rest = comma ? after.slice(1) : after

  return (
    <section
      className="relative grain"
      data-tone="light"
      style={{
        paddingTop: 'clamp(104px, 12vw, 128px)',
        paddingBottom: 'clamp(30px, 4vw, 48px)',
        overflow: 'hidden',
        backgroundColor: tok.page,
      }}
    >
      {/* Las mismas manchas del hero de la home: lo que refracta el cristal. */}
      <div
        className="blob"
        style={{
          width: 'min(760px, 90vw)',
          height: 'min(560px, 70vw)',
          left: '50%',
          top: '56%',
          marginLeft: 'min(-380px, -45vw)',
          background: 'radial-gradient(closest-side, rgba(236,60,50,0.28), rgba(236,60,50,0.07) 60%, transparent)',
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
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: mo.base, ease: mo.ease }}
        >
          <Pill>{page.eyebrow}</Pill>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: mo.base, delay: 0.08, ease: mo.ease }}
          style={{
            ...type.display,
            fontSize: 'clamp(31px, 4.7vw, 58px)',
            marginTop: 26,
            maxWidth: 860,
            color: onDark.secondary,
            textWrap: 'balance',
          }}
        >
          {before}
          <span style={{ color: onDark.primary }}>{page.headlineEmphasis}</span>
          {/* Desde tableta, el titular parte donde cambia de tono; en teléfono fluye. */}
          {comma}
          <span className="sm:block">{rest}</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: mo.base, delay: 0.16, ease: mo.ease }}
          style={{
            ...type.lead,
            fontSize: 'clamp(15px, 4.1vw, 16.5px)',
            lineHeight: 1.64,
            marginTop: 'clamp(16px, 3.6vw, 22px)',
            maxWidth: 640,
            color: onDark.secondary,
          }}
        >
          {page.subheadline}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: mo.base, delay: 0.24, ease: mo.ease }}
          style={{ marginTop: 'clamp(22px, 4.4vw, 30px)' }}
        >
          <Button href={DEMO_URL} size="lg">
            {CTA_LABEL}
          </Button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.32, ease: mo.ease }}
          className="w-full"
          style={{ marginTop: 'clamp(28px, 4.2vw, 44px)' }}
        >
          <HeroModules ids={page.scenes} caption={modulePageCopy.sceneCaption} layoutId={`page-tab-${page.id}`} />
        </motion.div>
      </div>
    </section>
  )
}

/** Las otras tres páginas: de acá se sigue recorriendo el producto. */
function NextPages({ current, eyebrow }: { current: Page; eyebrow: string }) {
  const others = modulePages.filter(p => p.id !== current.id)
  return (
    <Chapter tone="light" eyebrow={eyebrow} title={modulePageCopy.next.title}>
      <div className="grid grid-cols-1 md:grid-cols-3" style={{ gap: 12, marginTop: space.chapterBlock }}>
        {others.map((p, i) => {
          const Icon = MODULE_PAGE_ICONS[p.id]
          return (
            <motion.a
              key={p.id}
              href={p.path}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: mo.fast, delay: i * 0.07, ease: mo.ease }}
              className="glass group flex md:flex-col items-center md:items-stretch hover:!border-[color:var(--fg-4)] transition-colors"
              style={{ padding: '16px 18px', borderRadius: radius.lg, gap: 14 }}
            >
              <span className="flex items-center justify-between flex-shrink-0">
                <span
                  className="flex items-center justify-center"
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
                <span
                  aria-hidden="true"
                  className="hidden md:block transition-transform group-hover:translate-x-1"
                  style={{ color: onDark.faint, fontSize: 16 }}
                >
                  →
                </span>
              </span>
              <span className="flex-1 min-w-0 flex flex-col" style={{ gap: 4 }}>
                <span style={{ ...(type.h3 as CSSProperties), color: onDark.primary }}>{p.navLabel}</span>
                <span style={{ ...(type.body as CSSProperties), fontSize: 13.5, color: onDark.secondary }}>{p.navBlurb}</span>
              </span>
              <span aria-hidden="true" className="md:hidden" style={{ color: onDark.faint, fontSize: 16 }}>
                →
              </span>
            </motion.a>
          )
        })}
      </div>
    </Chapter>
  )
}

export function ModulePage({ page }: { page: Page }) {
  // Título y descripción propios: es lo que sale en la pestaña y en buscadores.
  useEffect(() => {
    document.title = page.metaTitle
    document.querySelector('meta[name="description"]')?.setAttribute('content', page.metaDescription)
  }, [page])

  // Si llega con ancla (desde un bloque de la home), baja hasta esa parte: el
  // navegador lo intenta antes de que React haya pintado la sección.
  useEffect(() => {
    const id = window.location.hash.slice(1)
    if (!id) return
    const t = setTimeout(() => document.getElementById(id)?.scrollIntoView(), 80)
    return () => clearTimeout(t)
  }, [])

  // Las secciones entre el hero y «Sigue con», con su tono asignado desde el final.
  const count = page.groups.length + (page.feature ? 1 : 0)
  const toneAt = (i: number): Tone => ((count - 1 - i) % 2 === 0 ? 'dark' : 'light')

  return (
    <div className="min-h-screen" data-tone="light" style={{ backgroundColor: tok.page, color: onDark.primary }}>
      <Navbar />
      <PageHero page={page} />

      {page.groups.map((g, i) => (
        <Chapter
          key={g.id}
          id={g.id}
          tone={toneAt(i)}
          shadeIndex={1}
          eyebrow={`${two(i + 1)} — ${g.eyebrow}`}
          title={g.title}
        >
          <DetailExplorer details={g.details.map(k => moduleDetails[k]).filter(Boolean)} />
        </Chapter>
      ))}

      {page.feature === 'jarvis' && (
        <Chapter
          id="jarvis"
          eyebrow={`${two(count)} — Jarvis`}
          title={jarvisChapter.title}
          body={jarvisChapter.body}
        >
          <JarvisDemo />
        </Chapter>
      )}
      {page.feature === 'recorrido' && (
        <Chapter id="recorrido" shadeIndex={1} eyebrow={`${two(count)} — Cómo se conecta`} title={mechanism.title}>
          <SaleJourney />
        </Chapter>
      )}

      <NextPages current={page} eyebrow={`${two(count + 1)} — ${modulePageCopy.next.eyebrow}`} />

      <div data-tone="dark" style={{ backgroundColor: shade[0], color: onDark.primary }}>
        <FinalCta />
        <Footer />
      </div>
    </div>
  )
}
