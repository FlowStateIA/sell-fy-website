/**
 * Copy que comparten la home y la landing de embudo (/demo).
 *
 * Aquí vive sólo lo que es el MISMO conocimiento: qué módulo de SellNode
 * reemplaza a qué herramienta. Si eso cambia, tiene que cambiar en los dos
 * sitios a la vez. Los titulares NO están aquí: cada página presenta el bloque
 * a su manera, porque llega con un contexto distinto.
 *
 * `demo.ts` reexporta estos nombres para no romper los imports que ya existían.
 */

/** Claves de icono de las tarjetas de reemplazo. Se mapean a lucide-react en ReplaceGrid.tsx */
export type ReplaceIcon =
  'calendar' | 'kanban' | 'graduation' | 'audio' | 'wallet' | 'chart' | 'megaphone' | 'webinar' | 'form'

/** Etiqueta que une las dos mitades de cada tarjeta. */
export const insteadOfLabel = 'En lugar de'

/**
 * Lo que acompaña a todo botón de agendar: qué pasa en la llamada. Es el mismo
 * mensaje en la home y en /demo, así que vive en un solo lugar.
 */
export const ctaDiagnostic =
  'Empezamos con un diagnóstico de 30 minutos: vemos cómo SellNode se adapta a tu operación.'

/** Mapeo uno a uno. Cada fila es una herramienta que el cliente deja de pagar. */
export const replaceRows: { icon: ReplaceIcon; inside: string; outside: string; short: string; marketing?: boolean }[] = [
  {
    icon: 'megaphone',
    marketing: true,
    inside: 'Anuncios y tracking',
    outside: 'Un tracker de atribución aparte y el reporte de pauta a mano',
    short: 'Tracker y reportes a mano',
  },
  {
    icon: 'webinar',
    marketing: true,
    inside: 'Webinars y lanzamientos',
    outside: 'El Excel del lanzamiento, armado cada día',
    short: 'El Excel del lanzamiento',
  },
  {
    icon: 'form',
    marketing: true,
    inside: 'Formularios, páginas y email',
    outside: 'Typeform, un constructor de landings y una herramienta de correo',
    short: 'Typeform, landings y correo',
  },
  {
    icon: 'calendar',
    inside: 'Calend-Fy',
    outside: 'Calendly o similar para agendar llamadas',
    short: 'Calendly o similar',
  },
  {
    icon: 'kanban',
    inside: 'CRM + Ventas',
    outside: 'Un CRM genérico para el pipeline comercial',
    short: 'Un CRM genérico',
  },
  {
    icon: 'wallet',
    inside: 'Finanzas y comisiones',
    outside: 'Hojas de gastos, nómina, comisiones y caja del negocio',
    short: 'Hojas de gastos y comisiones',
  },
  {
    icon: 'graduation',
    inside: 'Entrega de Servicio',
    outside: 'Notion o un tablero suelto para la entrega del programa',
    short: 'Notion o un tablero suelto',
  },
  {
    icon: 'audio',
    inside: 'Auditorías + Inteligencia',
    outside: 'Una herramienta de grabación y auditoría de llamadas',
    short: 'Grabar y auditar aparte',
  },
  {
    icon: 'chart',
    inside: 'Analítica + Informes',
    outside: 'Dashboards armados a mano cada semana',
    short: 'Dashboards a mano',
  },
]

/**
 * Lo que sigue conectado. Calendly NO va aquí ni en la cinta: SellNode tiene su
 * propio agendador (Calend-Fy) y no se promociona el de otro. Calendly sólo
 * aparece como algo que se deja de pagar (decisión del dueño, 2026-12-22).
 */
export const connectsWith = {
  title: 'Se conecta con',
  items: ['Google Calendar', 'Google Meet'],
}

/**
 * Herramientas que se conectan. Es la cinta que cruza la home debajo del hero
 * y /demo debajo del video.
 *
 * Los logos se resuelven por nombre en src/components/brandLogoMaps.ts:
 * agregar una marca aquí sin logo allá la deja sin icono.
 */
export const integrations = [
  'Meta',
  'Hotmart',
  'Whop',
  'Stripe',
  'Zoom',
  'WhatsApp',
  'Google Calendar',
  'Google Meet',
  'Fathom',
  'Skool',
]
