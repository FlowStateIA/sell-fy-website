/**
 * Datos de la vista navegable de Atribución: las pantallas Anuncios, Creativos
 * y Resultados de la app. Las pinta components/AdsScenes.tsx.
 *
 * Los rótulos y el orden son los de la app (copiados de sus pantallas el
 * 2026-12-17). La forma sale de una cuenta real con buen tracking, pero los
 * anuncios, los nombres, las páginas y las cifras son inventados: ningún dato
 * es de un cliente. Las miniaturas son un degradado, no un video ni una persona.
 *
 * Reglas: de anuncios, solo Meta. No se muestra nada «según Meta» (compras,
 * ROAS): las ventas y el ROAS de pauta los calcula SellNode con tus ventas.
 *
 * Cuadra con Webinars (content/modulePanels.ts) y con el resto:
 *   · Inversión: 1,840 + 1,520 + 960 + 680 = 5,000.
 *   · Registros: 412 + 298 + 241 + 54 = 1,005 con anuncio, más 37 sin anuncio
 *     identificado = 1,042.
 *   · Calificados: 138 + 92 + 74 + 8 = 312, más 4 = 316.
 *   · En el grupo: 268 + 190 + 158 + 21 = 637, más 18 = 655.
 *   · Ventas: 5 + 4 + 1 + 0 = 10, más 1 = 11. Vendido: 15,000 + 12,000 + 3,000
 *     = 30,000, más 3,000 = 33,000. Cobrado: 11,600 + 8,700 + 2,000 = 22,300,
 *     más 2,600 = 24,900.
 *   · Día por día: el gasto y los registros son los de «Seguimiento» en
 *     Webinars; calificados 8+20+22+36+42+105+75+6+2+0 = 316.
 */

export type Ad = {
  id: string
  tag: string
  name: string
  kind: 'Video' | 'Imagen'
  campaign: string
  adset: string
  angle: string
  link: string
  /** Tono de la miniatura de ejemplo. */
  hue: number
  spend: number
  impressions: number
  clicks: number
  leads: number
  qualified: number
  group: number
  sales: number
  sold: number
  collected: number
  frequency: number
  /** Métricas de video, en %. Una imagen no las tiene. */
  video: { hook: number; hold: number; ret25: number } | null
}

export const adsScene = {
  org: 'Academia Norte',
  /** Las tres pantallas de Atribución, como en el menú de la app. */
  nav: ['Anuncios', 'Creativos', 'Resultados'],
  launchLabel: 'Lanzamiento',
  launch: 'Lanzamiento | Noviembre',
  measureLabel: 'Medir por',
  measures: ['Ventas', 'Registros'],
  periodLabel: 'Periodo',
  period: 'Desde que hay registros (1 nov)',
  noteStrong: '1,005 de 1,042',
  note: 'registros traen un anuncio que reconocemos; los otros 37 están en «Sin anuncio identificado».',

  ads: [
    {
      id: 'escalar', tag: 'AD | AG1 | G3', name: 'Escalar sin caos · Video 03', kind: 'Video',
      campaign: 'CAPT | Lanzamiento nov | Abierto', adset: 'AG1 | Abierto 25–45', angle: 'Escalar sin caos', link: 'academianorte.sell-fy.app/escalar', hue: 12,
      spend: 1840, impressions: 61420, clicks: 1228, leads: 412, qualified: 138, group: 268, sales: 5, sold: 15000, collected: 11600, frequency: 1.6,
      video: { hook: 34, hold: 11, ret25: 41 },
    },
    {
      id: 'equipo', tag: 'AD | AG1 | G1', name: 'Tu primer equipo · Video 01', kind: 'Video',
      campaign: 'CAPT | Lanzamiento nov | Abierto', adset: 'AG1 | Abierto 25–45', angle: 'Tu primer equipo', link: 'academianorte.sell-fy.app/equipo', hue: 210,
      spend: 1520, impressions: 52180, clicks: 939, leads: 298, qualified: 92, group: 190, sales: 4, sold: 12000, collected: 8700, frequency: 1.4,
      video: { hook: 29, hold: 9, ret25: 36 },
    },
    {
      id: 'excel', tag: 'AD | AG2 | G2', name: 'Del Excel al control · Imagen 02', kind: 'Imagen',
      campaign: 'CAPT | Lanzamiento nov | Intereses', adset: 'AG2 | Negocios digitales', angle: 'Del Excel al control', link: 'academianorte.sell-fy.app/excel', hue: 150,
      spend: 960, impressions: 38950, clicks: 818, leads: 241, qualified: 74, group: 158, sales: 1, sold: 3000, collected: 2000, frequency: 1.3,
      video: null,
    },
    {
      id: 'caso', tag: 'AD | AG2 | G4', name: 'Caso real · Video 04', kind: 'Video',
      campaign: 'CAPT | Lanzamiento nov | Intereses', adset: 'AG2 | Negocios digitales', angle: 'Caso real', link: 'academianorte.sell-fy.app/caso', hue: 280,
      spend: 680, impressions: 26300, clicks: 342, leads: 54, qualified: 8, group: 21, sales: 0, sold: 0, collected: 0, frequency: 1.9,
      video: { hook: 22, hold: 6, ret25: 27 },
    },
  ] as Ad[],
  /** Lo que llegó sin un anuncio que reconozcamos: no tiene gasto ni se reparte. */
  unattributed: { name: 'Sin anuncio identificado', leads: 37, qualified: 4, group: 18, sales: 1, sold: 3000, collected: 2600 },
  cplTarget: 5,

  anuncios: {
    title: 'Anuncios',
    sub: 'Tu pauta de Meta, anuncio por anuncio.',
    levels: ['Cuentas', 'Campañas', 'Conjuntos', 'Anuncios', 'Ángulos'],
    account: 'Academia Norte · cuenta de Meta',
    nameHeader: ['Cuenta', 'Campaña', 'Conjunto', 'Anuncio', 'Ángulo'],
    leadHeaders: ['Inversión', 'Impresiones', 'Clics', 'CTR', 'Registros', 'CPL', 'Calificados', 'Costo por calificado'],
    saleHeaders: ['Inversión', 'Ventas', 'Facturación atribuida', 'Cobrado', 'ROAS de pauta', 'Costo por compra'],
    leadKpis: ['Inversión', 'Registros', 'CPL', 'Calificados'],
    saleKpis: ['Ventas', 'Facturación atribuida', 'Cobrado', 'ROAS de pauta'],
    total: 'Total',
    hint: 'Toca un anuncio para ver todo lo suyo.',
    roasNote: 'El ROAS de pauta divide la facturación atribuida entre la inversión. Lo calcula SellNode con tus ventas.',
    unattributedNote: 'Los registros sin anuncio identificado no se reparten entre los anuncios: quedan en su propia fila.',
  },
  ficha: {
    desc: 'Todo lo de este anuncio',
    funnelTitle: 'Del anuncio al grupo',
    funnel: ['Clics en el enlace', 'Registros', 'Calificados', 'En el grupo'],
    lines: ['Inversión', 'CPL', 'Ventas', 'Facturación atribuida', 'Cobrado', 'ROAS de pauta'],
    close: 'Cerrar',
  },

  creativos: {
    title: 'Creativos',
    kpis: {
      registros: [
        { label: 'Piezas con gasto', value: '4', note: '4 anuncios · $5,000' },
        { label: 'El que más gasta (USD)', value: '$1,840', note: 'Escalar sin caos · 412 registros' },
        { label: 'El mejor CPL (USD)', value: '3.98', note: 'Del Excel al control · 241 registros', good: true },
        { label: 'Gastan y no registran', value: '0', note: '$0 sin un solo registro' },
      ],
      ventas: [
        { label: 'Piezas con gasto', value: '4', note: '4 anuncios · $5,000' },
        { label: 'Ventas de estos anuncios', value: '10', note: 'más 1 sin anuncio identificado' },
        { label: 'Cobrado de estos anuncios', value: '$22,300', note: 'más $2,600 sin anuncio', good: true },
        { label: 'Piezas sin ventas', value: '1', note: 'Caso real · $680 invertidos', bad: true },
      ],
    },
    filters: ['Todos', 'Mejor CPL', 'Más registros', 'Sin registros'],
    barsLabel: 'Barras',
    bars: ['CTR', 'Hook rate', 'Hold rate', 'Retención 25 %', 'Frecuencia'],
    barsOn: ['CTR', 'Hook rate'],
    empty: 'Ninguna pieza gastó sin traer registros.',
  },

  resultados: {
    title: 'Resultados',
    sub: 'Cómo va tu pauta, día por día.',
    kpis: ['Inversión', 'Registros', 'Costo por registro', 'Calificados'],
    workingTitle: 'Qué está funcionando',
    bestTitle: 'Mejor costo por registro',
    wasteTitle: 'Gastó y no trajo registros',
    wasteEmpty: 'Ningún anuncio gastó sin traer registros.',
    funnelTitle: 'Del anuncio al grupo',
    funnel: ['Clics en el enlace', 'Registros', 'Calificados', 'En el grupo'],
    daysTitle: 'Día por día',
    dayHeaders: ['Día', 'Inversión', 'Registros', 'CPL', 'Calif.', '% calificados'],
    /** Calificados de cada día, en el orden de `webinarScene.seguimiento.days`. */
    qualifiedByDay: [8, 20, 22, 36, 42, 105, 75, 6, 2, 0],
    total: 'Total',
    salesTitle: 'Ventas del lanzamiento',
    sales: ['Compras', 'Vendido (USD)', 'Cobrado (USD)', 'ROAS'],
  },
}
