import { Navbar } from '../components/Navbar'
import { Hero } from '../components/Hero'
import { IntegrationsMarquee } from '../components/IntegrationsMarquee'
import { AskJarvis, HowItConnects, Method } from '../components/Chapters'
import { OneTool } from '../components/OneTool'
import { ModulesOverview } from '../components/ModulesOverview'
import { Fit } from '../components/Fit'
import { FinalCta } from '../components/FinalCta'
import { Footer } from '../components/Footer'

import { integrationsLabel } from '../content/home'
import { lightShade, onDark, shade, tok } from '../lib/theme'

/**
 * Home. Es marfil, con secciones en tinta como contrapunto (decisión del dueño,
 * 2026-12-17), y corta a propósito: un capítulo por idea, y los módulos viven
 * en las pestañas del hero y en «Qué incluye», no en una sección cada uno.
 *
 * Cada sección declara su tono con `data-tone` y los componentes toman sus
 * colores de ahí (ver lib/theme.ts). Alternan así:
 *   hero (marfil) → una sola herramienta (tinta) → módulos (marfil) →
 *   recorrido de una venta (tinta) → método (marfil) → Jarvis (tinta) →
 *   para quién es (marfil) → cierre (tinta).
 *
 * «Una sola herramienta» va primero y «Dónde se pierde la respuesta» salió
 * (decisión del dueño, 2026-12-18).
 *
 * La home no menciona precios (decisión del dueño, 2026-12-17): el precio se
 * habla en la llamada. /demo tampoco lo muestra (decisión del dueño, 2026-12-18).
 *
 * Un solo CTA en toda la página: agendar la llamada de diagnóstico.
 */
export function Home() {
  return (
    <div className="min-h-screen" data-tone="light" style={{ backgroundColor: tok.page, color: onDark.primary }}>
      <Navbar />
      <Hero />

      <div style={{ padding: 'clamp(28px, 4vw, 44px) 0 clamp(36px, 5vw, 56px)', backgroundColor: lightShade[0] }}>
        <IntegrationsMarquee label={integrationsLabel} />
      </div>

      <OneTool />
      <ModulesOverview />
      <HowItConnects />
      <Method />
      <AskJarvis />
      <Fit />

      {/* Cierre, en tinta: abre y cierra la página con el mismo resplandor. */}
      <div data-tone="dark" style={{ backgroundColor: shade[0], color: onDark.primary }}>
        <FinalCta />
        <Footer />
      </div>
    </div>
  )
}
