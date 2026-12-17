/**
 * Las páginas por área del producto (decisión del dueño, 2026-12-17): la home
 * queda corta y cada área tiene su página, con la vista de la app arriba y el
 * detalle de sus módulos abajo.
 *
 * Reglas, las mismas de home.ts:
 *  - El detalle de cada módulo NO se escribe acá: sale de `moduleDetails`
 *    (home.ts), que es el copy verificado contra la app. `details` son sus claves.
 *  - Voz de tú. Venta (lo acordado) y cobro (lo que entró) no se mezclan.
 *  - Sin precios. Un solo CTA: agendar demo.
 *  - De anuncios, solo Meta. Webinars no crea la página de inscripción ni envía
 *    WhatsApp. Calend-Fy crea la videollamada en Google Meet, no en Zoom.
 *  - Las vistas de arriba son las escenas de ModuleScenes.tsx: recreaciones de
 *    las pantallas reales, con datos de ejemplo.
 */

import type { HeroModuleId } from './home'

export type ModulePageId = 'ventas' | 'webinars' | 'atribucion' | 'finanzas'

/** Una pieza que ya existe en la home y se reutiliza entera en una página. */
export type ModulePageFeature = 'jarvis' | 'recorrido'

export type ModulePageGroup = {
  /** Ancla dentro de la página, para enlazar desde la home. */
  id: string
  eyebrow: string
  /** Con salto de línea: la primera línea va en tinta plena y el resto un tono abajo. */
  title: string
  /** Claves de `moduleDetails` (home.ts). */
  details: string[]
}

export type ModulePage = {
  id: ModulePageId
  path: string
  /** Nombre en la barra, en el pie y en los enlaces entre páginas. */
  navLabel: string
  /** Una línea para el menú y para las tarjetas de «Sigue con». */
  navBlurb: string
  metaTitle: string
  metaDescription: string
  eyebrow: string
  headline: string
  /** La parte del titular que va en tinta plena. */
  headlineEmphasis: string
  subheadline: string
  /** Las vistas de la app que abren la página (pestañas si hay más de una). */
  scenes: HeroModuleId[]
  groups: ModulePageGroup[]
  feature?: ModulePageFeature
}

export const modulePages: ModulePage[] = [
  {
    id: 'ventas',
    path: '/ventas-high-ticket',
    // «HT» y no «high ticket» (decisión del dueño, 2026-12-17). La ruta y el título para buscadores sí lo dicen completo.
    navLabel: 'Ventas HT',
    navBlurb: 'Agenda propia, llamadas con su resultado, auditorías y métricas del equipo.',
    metaTitle: 'Ventas high ticket: agenda, CRM de llamadas y auditorías — SellNode',
    metaDescription:
      'Calend-Fy reparte las llamadas entre tus closers, cada llamada queda con su resultado y Jarvis la evalúa en siete fases. Arriba ves al equipo entero; abajo, cada conversación.',
    eyebrow: 'Ventas HT',
    headline: 'Cada llamada, de la agenda al cierre',
    headlineEmphasis: 'Cada llamada',
    subheadline:
      'Calend-Fy reparte las llamadas entre tus closers, cada llamada queda con su resultado y Jarvis la evalúa en siete fases. Arriba ves al equipo entero; abajo, cada conversación.',
    scenes: ['agendas', 'llamadas', 'auditorias', 'equipo'],
    groups: [
      {
        id: 'agenda',
        eyebrow: 'Calend-Fy y CRM de llamadas',
        title: 'La llamada le llega al closer que toca,\ny queda registrada sin que nadie la pase a mano.',
        details: ['Reparto automático', 'Avisos y recordatorios', 'Agendas'],
      },
      {
        id: 'auditorias',
        eyebrow: 'Auditorías e inteligencia',
        title: 'Qué pasó en cada llamada,\nfase por fase.',
        details: ['Score por fase', 'Seguimiento por closer', 'Perfil del cliente', 'Patrones de compra'],
      },
    ],
    feature: 'jarvis',
  },
  {
    id: 'webinars',
    path: '/webinars',
    navLabel: 'Webinars',
    navBlurb: 'El lanzamiento entero: captación, asistencia y ventas por día.',
    metaTitle: 'Webinars y lanzamientos: captación, asistencia y ventas por día — SellNode',
    metaDescription:
      'Un tablero cuenta el lanzamiento entero: inversión, registros, asistencia a cada clase y ventas por día, con los mismos números de tus formularios y de tu pauta.',
    eyebrow: 'Webinars y lanzamientos',
    headline: 'Tu lanzamiento entero, en un solo tablero',
    headlineEmphasis: 'Tu lanzamiento entero',
    subheadline:
      'Captación, asistencia a cada clase y ventas por día, con los mismos números de tus formularios y de tu pauta. Sin armar el reporte a mano cada noche.',
    scenes: ['webinars'],
    groups: [
      {
        id: 'tablero',
        eyebrow: 'Webinars',
        title: 'Del primer registro a la última venta,\ncontado en una pestaña.',
        details: ['Tablero del lanzamiento', 'Asistencia a las clases'],
      },
      {
        id: 'captacion',
        eyebrow: 'Formularios, páginas y email',
        title: 'La captación del lanzamiento,\ncon el anuncio guardado en cada registro.',
        details: ['Formularios', 'Páginas', 'Email'],
      },
    ],
  },
  {
    id: 'atribucion',
    path: '/atribucion',
    navLabel: 'Atribución',
    navBlurb: 'Qué anuncio de Meta trajo registros, ventas y dinero cobrado.',
    metaTitle: 'Atribución de anuncios de Meta, del registro al cobro — SellNode',
    metaDescription:
      'La pauta de Meta se cruza con tus registros, tus agendas y tus cobros. Cada venta guarda de qué anuncio vino, hasta el último pago.',
    eyebrow: 'Anuncios y atribución',
    headline: 'Qué anuncio trajo dinero cobrado, no solo registros',
    headlineEmphasis: 'Qué anuncio trajo dinero cobrado',
    subheadline:
      'La pauta de Meta se cruza con tus registros, tus agendas y tus cobros. Cada venta guarda de qué anuncio vino, hasta el último pago.',
    scenes: ['anuncios'],
    groups: [
      {
        id: 'anuncios',
        eyebrow: 'Anuncios y tracking',
        title: 'Cada anuncio, medido por registros\ny por lo que cobraste.',
        details: ['Anuncios y creativos', 'Tracking'],
      },
    ],
    feature: 'recorrido',
  },
  {
    id: 'finanzas',
    path: '/finanzas',
    navLabel: 'Finanzas',
    navBlurb: 'Cobros, cartera, comisiones y la caja del período.',
    metaTitle: 'Cobros, comisiones y finanzas de tu negocio de infoproductos — SellNode',
    metaDescription:
      'Los pagos de Stripe, Whop y Hotmart entran solos, las comisiones se calculan con cada venta y la caja del período se ve en una pantalla.',
    eyebrow: 'Cobros y finanzas',
    headline: 'Lo vendido y lo cobrado, cada uno en su número',
    headlineEmphasis: 'Lo vendido y lo cobrado',
    subheadline:
      'Los pagos de Stripe, Whop y Hotmart entran solos, las comisiones se calculan con cada venta y la caja del período se ve en una pantalla.',
    scenes: ['finanzas', 'cobros', 'comisiones'],
    groups: [
      {
        id: 'cobros',
        eyebrow: 'Cobros, comisiones y analítica',
        title: 'La venta guarda lo acordado.\nLos pagos, lo que entró.',
        details: ['Ventas y cobros', 'Comisiones', 'Tablero y métricas'],
      },
    ],
  },
]

export const modulePageByPath = (path: string) => modulePages.find(p => p.path === path)

/** Rótulos compartidos por las cuatro páginas. */
export const modulePageCopy = {
  /** Pie de la vista de la app. */
  sceneCaption: 'Vista de ejemplo del módulo. Datos de ejemplo, del 1 al 14 de noviembre.',
  /** Bloque que cierra cada página con las otras tres. */
  next: {
    eyebrow: 'Sigue con',
    title: 'El resto del negocio,\nen la misma base.',
    cta: 'Ver',
  },
  /** Enlace del panel de detalle de la home hacia la página del área. {page} es el nombre. */
  panelLink: 'Ver todo sobre {page}',
  /** Rótulos del menú en teléfono. */
  menu: { open: 'Abrir menú', close: 'Cerrar menú', product: 'Producto', home: 'Inicio' },
}

/**
 * A qué página lleva cada bloque de «Qué incluye» (clave: el nombre del módulo
 * en `modulesOverview`). Si lleva `anchor`, abre en esa parte de la página.
 */
export const moduleToPage: Record<string, { page: ModulePageId; anchor?: string }> = {
  'Anuncios y tracking': { page: 'atribucion', anchor: 'anuncios' },
  'Webinars': { page: 'webinars', anchor: 'tablero' },
  'Formularios y páginas': { page: 'webinars', anchor: 'captacion' },
  'Calend-Fy': { page: 'ventas', anchor: 'agenda' },
  'CRM de llamadas': { page: 'ventas', anchor: 'agenda' },
  'Auditorías e inteligencia': { page: 'ventas', anchor: 'auditorias' },
  'Jarvis': { page: 'ventas', anchor: 'jarvis' },
  'Cobros': { page: 'finanzas', anchor: 'cobros' },
  'Comisiones y finanzas': { page: 'finanzas', anchor: 'cobros' },
  'Analítica': { page: 'finanzas', anchor: 'cobros' },
}

export function moduleHref(moduleName: string): { href: string; label: string } | null {
  const target = moduleToPage[moduleName]
  if (!target) return null
  const page = modulePages.find(p => p.id === target.page)
  if (!page) return null
  return { href: target.anchor ? `${page.path}#${target.anchor}` : page.path, label: page.navLabel }
}
