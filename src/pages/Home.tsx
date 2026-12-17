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
import { color, onDark, shade, space } from '../lib/theme'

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
 * Home. Primero muestra qué hace la herramienta y después por qué importa:
 * producto vivo → con qué se conecta → todos los módulos → una venta paso a
 * paso, del anuncio al cobro → dónde se pierde la respuesta → por qué un CRM no
 * alcanza → captación (anuncios, webinars, formularios, Calend-Fy) → venta y
 * cobro → Jarvis → cómo trabajamos → lo que dejas de pagar → lo que ya
 * probaste → si encaja o no → precio → lo que te ahorras → cierre.
 *
 * Un solo CTA en toda la página: agendar demo.
 */
export function Home() {
  return (
    <div className="min-h-screen" style={{ backgroundColor: color.bg, color: onDark.primary }}>
      <Navbar />
      <Hero />

      <div style={{ padding: 'clamp(36px, 5vw, 56px) 0 clamp(44px, 6vw, 72px)' }}>
        <IntegrationsMarquee label={integrationsLabel} />
      </div>

      {/* Qué hace, y por qué importa */}
      <ModulesOverview />
      <HowItConnects />
      <Problem />
      <WhyNotCrm />

      {/* 05 — Captación. El encabezado abre el capítulo y las secciones son su cuerpo. */}
      <div style={{ backgroundColor: shade[0] }}>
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
      <div id="producto" style={{ scrollMarginTop: 80, backgroundColor: shade[1] }}>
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
      <FinalCta />
      <Footer />
    </div>
  )
}
