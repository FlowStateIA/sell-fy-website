import type { ReactNode } from 'react'

import { Navbar } from '../components/Navbar'
import { Hero } from '../components/Hero'
import { IntegrationsMarquee } from '../components/IntegrationsMarquee'
import {
  AskJarvis,
  CaptureIntro,
  HowItConnects,
  Method,
  Objections,
  Problem,
  Replace,
  WhyNotCrm,
} from '../components/Chapters'
import { Label } from '../components/ui'
import { FeatureSection } from '../components/FeatureSection'
import { ModulesOverview } from '../components/ModulesOverview'
import { AdsPanel, CalendarPanel, FormPanel, WebinarPanel } from '../components/ModulePanels'
import { Fit } from '../components/Fit'
import { Pricing } from '../components/Pricing'
import { SavingsTable } from '../components/SavingsTable'
import { FinalCta } from '../components/FinalCta'
import { Footer } from '../components/Footer'

import { captureSections, featureSections, integrationsLabel, productChapter } from '../content/home'
import { lightShade, onDark, shade, space, tok } from '../lib/theme'

/**
 * Paneles dibujados de los módulos de captación que todavía no tienen captura,
 * por id de sección. Cuando llegue la captura de uno, se le pone `shot` en
 * home.ts y se borra de acá.
 */
const CAPTURE_PANELS: Record<string, ReactNode> = {
  anuncios: <AdsPanel />,
  webinars: <WebinarPanel />,
  formularios: <FormPanel />,
  calendfy: <CalendarPanel />,
}

/**
 * Home. Es marfil, con secciones en tinta como contrapunto (decisión del dueño,
 * 2026-12-17): el hero, los módulos y la mayoría de los capítulos son claros; el
 * recorrido de una venta, la captación, Jarvis, las objeciones, el precio y el
 * cierre son oscuros. Cada sección declara su tono con `data-tone` y los
 * componentes toman sus colores de ahí (ver lib/theme.ts).
 *
 * Orden: producto vivo → con qué se conecta → todos los módulos → una venta paso
 * a paso, del anuncio al cobro → dónde se pierde la respuesta → por qué un CRM
 * no alcanza → captación (anuncios, webinars, formularios, Calend-Fy) → venta y
 * cobro → Jarvis → cómo trabajamos → lo que dejas de pagar → lo que ya
 * probaste → si encaja o no → precio → lo que te ahorras → cierre.
 *
 * Un solo CTA en toda la página: agendar demo.
 */
export function Home() {
  return (
    <div className="min-h-screen" data-tone="light" style={{ backgroundColor: tok.page, color: onDark.primary }}>
      <Navbar />
      <Hero />

      <div style={{ padding: 'clamp(36px, 5vw, 56px) 0 clamp(44px, 6vw, 72px)', backgroundColor: lightShade[0] }}>
        <IntegrationsMarquee label={integrationsLabel} />
      </div>

      {/* Qué hace, y por qué importa */}
      <ModulesOverview />
      <HowItConnects />
      <Problem />
      <WhyNotCrm />

      {/* 05 — Captación, en tinta: la ventana blanca de la app resalta sobre oscuro.
          El encabezado abre el capítulo y las secciones son su cuerpo. */}
      <div data-tone="dark" style={{ backgroundColor: shade[0], color: onDark.primary }}>
        <CaptureIntro />
        {captureSections.map((section, i) => (
          <FeatureSection
            key={section.title}
            {...section}
            flip={i % 2 === 1}
            visual={section.id ? CAPTURE_PANELS[section.id] : undefined}
          />
        ))}
      </div>

      {/* 06 — Venta y cobro. El rótulo abre el capítulo y las cuatro secciones son su cuerpo. */}
      <div id="producto" data-tone="light" style={{ scrollMarginTop: 80, backgroundColor: lightShade[0] }}>
        <div className="mx-auto px-6" style={{ maxWidth: space.maxWidth, paddingTop: 'clamp(60px, 8vw, 96px)' }}>
          <Label>{productChapter.eyebrow}</Label>
        </div>
        {featureSections.map((section, i) => (
          <FeatureSection key={section.title} {...section} flip={i % 2 === 1} />
        ))}
      </div>

      <AskJarvis />
      <Method />
      <Replace />
      <Objections />
      <Fit />
      <Pricing />
      <SavingsTable />

      {/* Cierre, en tinta: abre y cierra la página con el mismo resplandor. */}
      <div data-tone="dark" style={{ backgroundColor: shade[0], color: onDark.primary }}>
        <FinalCta />
        <Footer />
      </div>
    </div>
  )
}
