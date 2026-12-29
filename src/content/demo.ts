/**
 * Contenido de la landing de embudo (/demo): la «página B» a la que llegan los
 * anuncios. Un solo objetivo — agendar. Sin navegación y sin precios (decisión
 * del dueño, 2026-12-18): el precio se habla en la llamada.
 *
 * Público: infoproductores. El mensaje es el negocio entero en un solo lugar;
 * «CRM HT» es una de sus áreas, no el todo.
 *
 * ⚠️ Metrics, testimonios y garantía solo se muestran si tienen datos. Se
 * quedan vacíos a propósito: no publicamos prueba social inventada.
 */

import { fit, modulesOverview } from './home'

/**
 * El VSL: un MP4 de ~3 minutos. Cuando esté listo, súbelo a `public/vsl/` y
 * pon aquí su ruta (p. ej. '/vsl/sellnode-vsl.mp4'). Mientras esté vacío, la
 * página muestra el video de Loom de respaldo.
 */
export const VSL_SRC = ''

/** Póster del VSL (la imagen que se ve antes de dar play). Ruta bajo `public/vsl/`. */
export const VSL_POSTER = ''

/** Subtítulos del VSL en WebVTT, en español. Vacío = sin pista de subtítulos. */
export const VSL_CAPTIONS = ''

/** ID del video de Loom de respaldo. Sacar de la URL: loom.com/share/<ESTE_ID> */
export const LOOM_VIDEO_ID: string = '76fc9c04adf44ed6ae5bccc892cd8169'

/** Título accesible del video. */
export const videoTitle = 'Mira cómo funciona SellNode'

/** Texto de la portada del video. */
export const videoLabel = 'Mira cómo funciona'

/** Rótulo corto de la portada, a la derecha. */
export const videoKicker = 'Recorrido en video'

/** Imagen de fondo de la portada: el tablero de la cuenta de muestra, con datos inventados. */
export const VIDEO_COVER = '/capturas/hero-tablero.webp'

/**
 * El texto del botón es CTA_LABEL (home.ts) y la línea del diagnóstico es
 * ctaDiagnostic (shared.ts): todos los CTA son el mismo DemoCta.
 */
export const hero = {
  headline: 'Todo tu negocio de infoproductos\nen un solo lugar',
  subheadline:
    'Del anuncio al cobro, en la misma base. Cada venta queda atribuida al anuncio que la trajo.',
}

/** «Para quién es» es el mismo capítulo de la home; aquí solo cambia el número. */
export const fitEyebrow = fit.eyebrow.replace(/^\d+/, '04')

/**
 * «Qué incluye», sin entrar a cada módulo: una tarjeta por etapa (captas, vendes,
 * cobras y entregas) con los nombres de sus módulos. Sale de la misma lista de la
 * home (`modulesOverview`), así que no se desactualiza. No enlaza a las páginas
 * de área: en un embudo no se ofrecen salidas.
 */
export const includes = {
  eyebrow: modulesOverview.eyebrow,
  title: modulesOverview.title,
  items: modulesOverview.stages.map(stage => ({
    tag: stage.tag,
    title: stage.title,
    body: `${stage.note}: ${stage.modules.map(m => m.name).join(', ')}.`,
  })),
}

/**
 * Los seis dolores del genoma de marketing («Dolores y problemas principales»),
 * en el mismo orden y con sus palabras. Los títulos nombran lo que le pasa al
 * dueño, no lo que hace mal: la guía pide no juzgar personas. Si quieres sumar
 * uno, primero tiene que estar en el genoma.
 */
export const forWho = {
  eyebrow: '03 — Tu negocio hoy',
  title: '¿Es para tu negocio?',
  subtitle: 'Si te pasa algo de esto, sí.',
  cards: [
    {
      title: 'Tus datos están regados',
      body: 'CRM, hojas y calendario: hay que abrir los tres para saber qué pasó.',
    },
    {
      title: 'No sabes qué embudo te deja dinero',
      body: 'Ni qué dupla de setter y closer rinde mejor.',
    },
    {
      title: 'Tu director comercial arma los reportes',
      body: 'Consolida métricas, revisa llamadas y verifica comisiones en vez de dirigir al equipo.',
    },
    {
      title: 'El proceso vive en la cabeza de alguien',
      body: 'Si esa persona no está, nadie sabe cómo se hace, y cada vendedor nuevo lo aprende distinto.',
    },
    {
      title: 'La venta no llega a la entrega',
      body: 'El equipo que entrega el programa no recibe lo que se vendió.',
    },
    {
      title: 'Decides con datos de la semana pasada',
      body: 'Los reportes llegan tarde, y las decisiones también.',
    },
  ],
}

/** Cierre: el lema de la marca, que es donde la guía lo quiere. */
export const finalCta = {
  title: 'Por infoproductores,\npara infoproductores.',
  subtitle:
    'En la demo vemos tu propio negocio: tu pauta, tus embudos y tu equipo. Si no encaja, es mejor saberlo en esa llamada.',
}

/** Métricas de validación. Vacío = no se muestran. Solo números reales y verificables. */
export const metrics: { value: string; label: string }[] = []

/** Testimonios reales. Vacío = no se muestran. Formato: { quote, name, role } */
export const testimonials: { quote: string; name: string; role: string }[] = []

/** Garantía. null = no se muestra. Definir solo si de verdad se va a honrar. */
export const guarantee: { title: string; body: string } | null = null
