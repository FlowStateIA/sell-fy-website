/**
 * Copy que comparten la home y la landing de embudo (/demo).
 *
 * Aquí vive sólo lo que es el MISMO texto en las dos: la línea del diagnóstico
 * que acompaña al botón y las herramientas de la cinta de integraciones.
 */

/**
 * Lo que acompaña a todo botón de agendar: qué pasa en la llamada. Es el mismo
 * mensaje en la home y en /demo, así que vive en un solo lugar.
 */
export const ctaDiagnostic =
  'Empezamos con un diagnóstico de 30 minutos: vemos cómo SellNode se adapta a tu operación.'

/**
 * Herramientas que se conectan. Es la cinta que cruza la home debajo del hero
 * y /demo debajo del video.
 *
 * Los logos se resuelven por nombre en src/components/brandLogoMaps.ts:
 * agregar una marca aquí sin logo allá la deja sin icono.
 *
 * ⚠️ Calendly aparece aquí aunque Calend-Fy lo reemplaza: SellNode importa los
 * datos desde Calendly para que nadie pierda su historial al migrar.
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
  'Calendly',
  'Fathom',
  'Skool',
]
