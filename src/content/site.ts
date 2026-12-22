/**
 * Constantes compartidas del sitio.
 * Centralizadas para que un cambio de URL o de precio no haya que buscarlo en varios archivos.
 */

/**
 * La app. El dominio viejo (app.sell-fy.app) redirige acá desde la migración a
 * SellNode, así que se enlaza directo al nuevo.
 */
export const APP_URL = 'https://app.sell-node.com'
/**
 * El enlace de TODOS los botones «Agendar demo»: la página de reserva de la
 * llamada de diagnóstico, hecha con Calend-Fy, el agendador propio de SellNode.
 * Reemplazó al de Calendly el 2026-12-17. Si cambia, cambia acá y en ningún otro
 * lado.
 */
export const DEMO_URL = 'https://app.sell-node.com/r/sellnode-oficial/llamada-diagnostico'

/**
 * Entidad legal, en un solo lugar.
 *
 * ⚠️ Tiene que coincidir con src/content/legal.ts. Los dos footers decían
 * "LLC" mientras los Términos y la Política decían "SAS": los commits que
 * cambiaron la entidad a la sociedad colombiana no tocaron los footers.
 */
export const LEGAL_ENTITY = 'Flow State IA SAS'
export const COPYRIGHT = `${LEGAL_ENTITY} — © ${new Date().getFullYear()}`

/**
 * Los planes publicados. Una sola fuente para las cifras de /demo.
 *
 * Decisión del dueño, 2026-12-22: son dos planes. «SellNode Pro» es la plataforma sin la
 * parte de marketing; «SellNode Max» la suma (anuncios y atribución, webinars,
 * formularios, páginas y email). El pago inicial de implementación NO se
 * publica: se explica en la llamada de diagnóstico.
 *
 * ⚠️ La página no enlaza a ningún checkout: todo botón lleva a agendar
 * (DEMO_URL) y el cobro se acuerda en la llamada.
 */
export type Plan = {
  name: string
  monthly: string
  monthlyPeriod: string
}

export const PLANS: { pro: Plan; marketing: Plan } = {
  pro: { name: 'SellNode Pro', monthly: '$297', monthlyPeriod: '/ mes' },
  marketing: { name: 'SellNode Max', monthly: '$497', monthlyPeriod: '/ mes' },
}
