/**
 * Datos de la vista «Analítica · Vista del dueño» del estudio del VSL
 * (components/vsl/analitica.tsx). Está armada como las preguntas que se hace el
 * dueño, una por pestaña.
 *
 * Todo es de demostración: nombres y cifras inventados. Cuadra con el resto de
 * las escenas (mismo período, 1 al 14 de nov, y misma operación):
 *   · Vendido 84,500 = Cobrado 52,300 + Por cobrar 32,200 ($4,100 en mora, en 3 cuotas).
 *   · 24 ventas de 96 llamadas (25 % de cierre); ticket promedio 84,500 ÷ 24 = 3,521.
 *   · Inversión en publicidad 5,000: la pauta de Meta del lanzamiento (Atribución,
 *     Webinars y Finanzas). Comisiones pagadas 3,400: lo ya liquidado (Comisiones).
 *   · CAC 5,000 ÷ 24 = 208. Margen comercial 52,300 − 5,000 − 3,400 = 43,900 (84 % de lo cobrado).
 *   · Por origen: Webinar 11 ventas, 33,000 vendidos y 24,900 cobrados (los del
 *     lanzamiento); VSL 6 · 24,000 · 12,600; Orgánico 4 · 15,500 · 8,300;
 *     Referidos 3 · 12,000 · 6,500. Suman 24 · 84,500 · 52,300.
 *   · Por método de pago (los procesadores de Finanzas): 28,400 + 12,900 + 7,300 + 3,700 = 52,300.
 *   · Tendencias: del 1 al 14 de cada mes, para comparar ventanas iguales. Octubre
 *     es el «período anterior» del Command Center (71,600 vendidos, 45,100 cobrados).
 *   · Cartera: por vencer 26,300 + vencido 4,100 + sin cuota programada 1,800 = 32,200.
 *     Vencido: 1–15 días 1,500 (Lucía B.) y 16–30 días 2,600 (Diego F. 1,500 + Ramiro S. 1,100).
 *   · Cobro por closer (Equipo): vendido 43,000 + 27,500 + 14,000; cobrado
 *     27,100 + 16,700 + 8,500; mora 1,500 + 1,500 + 1,100 = 4,100.
 *   · Pérdidas: 128 agendas − 96 asistencias = 32 no asistieron; 31 ventas
 *     perdidas (12 + 9 + 6 + 4); 41 seguimientos abiertos.
 */

export const analiticaView = {
  title: 'Analítica',
  sub: 'Vista del dueño · las preguntas de tu negocio, respondidas con tus datos',
  period: '1 al 14 de nov',
  compare: 'vs. 1 al 14 de oct',
  tabs: ['Resumen ejecutivo', 'De dónde viene tu dinero', 'Tendencias', 'Canales', 'Salud del negocio'],
  questionLabel: 'La pregunta',

  resumen: {
    question: '¿Cuánto dinero estoy generando?',
    lead: 'Lo vendido, lo que ya entró y lo que te cuesta conseguirlo, en un solo lugar.',
    kpis: [
      { label: 'Revenue · vendido', value: 84500, fmt: 'usd', note: '+18 % vs. período anterior' },
      { label: 'Cash collected', value: 52300, fmt: 'usd', extra: '62 %', note: 'de lo vendido ya entró', good: true },
      { label: 'Ventas cerradas', value: 24, fmt: 'int', note: 'de 96 llamadas · 25 % de cierre' },
      { label: 'Ticket promedio', value: 3521, fmt: 'usd', note: 'vendido ÷ ventas' },
      { label: 'Inversión en publicidad', value: 5000, fmt: 'usd', note: 'Meta · lanzamiento de noviembre' },
      { label: 'Comisiones pagadas', value: 3400, fmt: 'usd', note: '$3,399 más listas para liquidar' },
      { label: 'CAC', value: 208, fmt: 'usd', note: 'inversión ÷ 24 ventas' },
      { label: 'Margen comercial', value: 43900, fmt: 'usd', extra: '84 %', note: 'cobrado − publicidad − comisiones', good: true },
      { label: 'Reservas activas', value: 3, fmt: 'int', note: '$1,500 en pagos iniciales' },
      { label: 'Renovaciones', value: 2, fmt: 'int', note: '$3,600 · 5 más vencen en diciembre' },
    ],
    flowTitle: 'De lo vendido a lo que te queda',
    flowSub: 'Cada dólar vendido, hasta el margen comercial.',
    flow: [
      { label: 'Vendido', value: 84500, kind: 'total' },
      { label: 'Por cobrar', value: -32200, kind: 'out' },
      { label: 'Cobrado', value: 52300, kind: 'total' },
      { label: 'Publicidad', value: -5000, kind: 'out' },
      { label: 'Comisiones pagadas', value: -3400, kind: 'out' },
      { label: 'Margen comercial', value: 43900, kind: 'good' },
    ] as { label: string; value: number; kind: 'total' | 'out' | 'good' }[],
    deltaTitle: 'Contra el período anterior',
    deltaSub: 'Del 1 al 14 de oct.',
    deltas: [
      { label: 'Vendido', from: 71600, to: 84500, money: true },
      { label: 'Cobrado', from: 45100, to: 52300, money: true },
      { label: 'Ventas', from: 21, to: 24, money: false },
      { label: 'Ticket promedio', from: 3410, to: 3521, money: true },
    ],
  },

  origen: {
    question: '¿De dónde viene tu dinero?',
    lead: 'El cash collected del período, según el embudo de cada venta y cómo te pagaron.',
    totalLabel: 'Cash collected',
    total: 52300,
    byOriginTitle: 'Por origen',
    byOriginSub: 'El embudo con el que entró cada venta.',
    origins: [
      { id: 'webinar', label: 'Webinar', sub: 'Lanzamiento de noviembre', sales: 11, sold: 33000, collected: 24900 },
      { id: 'vsl', label: 'VSL', sub: 'Video de ventas · aplicación', sales: 6, sold: 24000, collected: 12600 },
      { id: 'organico', label: 'Orgánico', sub: 'Instagram y YouTube', sales: 4, sold: 15500, collected: 8300 },
      { id: 'referidos', label: 'Referidos', sub: 'Alumnos que recomiendan', sales: 3, sold: 12000, collected: 6500 },
    ],
    originHeaders: ['Origen', 'Ventas', 'Vendido', 'Cobrado', '% cobrado'],
    byMethodTitle: 'Por método de pago',
    byMethodSub: 'Por dónde entró la plata.',
    methods: [
      { label: 'Stripe', sub: '18 pagos', value: 28400 },
      { label: 'Transferencia', sub: '9 pagos', value: 12900 },
      { label: 'Hotmart', sub: '4 pagos', value: 7300 },
      { label: 'Whop', sub: '3 pagos', value: 3700 },
    ],
    foot: 'El origen viaja con la venta desde el registro: nadie lo carga a mano.',
  },

  tendencias: {
    question: '¿Estoy creciendo o cayendo?',
    lead: 'Del 1 al 14 de cada mes, para comparar ventanas iguales.',
    months: ['jun', 'jul', 'ago', 'sep', 'oct', 'nov'],
    sold: [48200, 52600, 58900, 63400, 71600, 84500],
    collected: [31900, 34800, 37200, 41000, 45100, 52300],
    spend: [3200, 3400, 3900, 4200, 4500, 5000],
    soldLabel: 'Vendido',
    collectedLabel: 'Cobrado',
    spendLabel: 'Inversión',
    chartTitle: 'Vendido contra cobrado',
    chartSub: 'Últimos 6 meses',
    spendTitle: 'Cobrado contra inversión',
    spendSub: 'Cuánto entra por cada dólar de pauta.',
    perDollar: 'por dólar',
    verdictTitle: 'Lo que dicen los números',
    verdict: [
      { tone: 'good', title: 'Estás creciendo', text: 'Seis meses seguidos de alza: lo vendido subió 75 % y lo cobrado 64 %.' },
      { tone: 'neutral', title: 'La pauta rinde igual al crecer', text: 'Invertiste 56 % más y cada dólar sigue trayendo cerca de $10 cobrados.' },
      { tone: 'bad', title: 'El cobro va más lento que la venta', text: 'Lo cobrado crece menos que lo vendido: la cartera por cobrar sube. Mírala en Salud del negocio.' },
    ] as { tone: 'good' | 'neutral' | 'bad'; title: string; text: string }[],
  },

  canales: {
    question: '¿En qué canal debo invertir más y cuál pausar?',
    lead: 'Cada canal con lo que te cuesta, lo que vende y lo que cobra.',
    headers: ['Canal', 'Inversión', 'Ventas', 'Revenue', 'Cobrado', 'ROAS', 'Costo por venta', 'Qué hacer'],
    channels: [
      { label: 'Webinar', sub: 'Pauta en Meta', spend: 5000, sales: 11, sold: 33000, collected: 24900, action: 'Escalar', tone: 'good' },
      { label: 'VSL', sub: 'Sin pauta', spend: 0, sales: 6, sold: 24000, collected: 12600, action: 'Probar pauta', tone: 'neutral' },
      { label: 'Orgánico', sub: 'Sin pauta', spend: 0, sales: 4, sold: 15500, collected: 8300, action: 'Mantener', tone: 'muted' },
      { label: 'Referidos', sub: 'Sin pauta', spend: 0, sales: 3, sold: 12000, collected: 6500, action: 'Mantener', tone: 'muted' },
    ] as { label: string; sub: string; spend: number; sales: number; sold: number; collected: number; action: string; tone: 'good' | 'bad' | 'neutral' | 'muted' }[],
    adsTitle: 'Dentro de la pauta, anuncio por anuncio',
    adsSub: 'Los cuatro anuncios del lanzamiento. El ROAS divide lo vendido entre la inversión.',
    adHeaders: ['Anuncio', 'Inversión', 'Ventas', 'Revenue', 'Cobrado', 'ROAS', 'Qué hacer'],
    /** Qué hacer con cada anuncio de Atribución (por id). */
    adActions: {
      escalar: { action: 'Subir presupuesto', tone: 'good' },
      equipo: { action: 'Mantener', tone: 'muted' },
      excel: { action: 'Revisar', tone: 'neutral' },
      caso: { action: 'Pausar', tone: 'bad' },
    } as Record<string, { action: string; tone: 'good' | 'bad' | 'neutral' | 'muted' }>,
    calls: [
      { tone: 'good', label: 'Invierte más', title: 'Escalar sin caos', text: '8.2× de ROAS: $15,000 vendidos con $1,840 de pauta.' },
      { tone: 'bad', label: 'Pausa', title: 'Caso real · Video 04', text: '$680 invertidos y ninguna venta.' },
      { tone: 'neutral', label: 'Prueba', title: 'Pauta para tu VSL', text: '6 ventas y $24,000 vendidos sin un dólar de pauta.' },
    ] as { tone: 'good' | 'bad' | 'neutral'; label: string; title: string; text: string }[],
    total: 'Total',
    noSpend: 'Sin pauta',
    foot: 'Las ventas y el ROAS los calcula SellNode con tus ventas, no con lo que reporta Meta.',
  },

  salud: {
    question: '¿Tengo riesgos que deba atender?',
    lead: 'Lo que se te puede escapar: cobros atrasados, ventas que se caen y closers que venden pero no cobran.',
    quotaTitle: 'Cumplimiento de cuotas',
    quotas: [
      { label: 'Cumplimiento', value: 92, fmt: 'pct', note: '34 de 37 cuotas vencidas, pagadas a tiempo', good: true },
      { label: 'Pagadas', value: 34, fmt: 'int', note: 'en el período' },
      { label: 'Pendientes', value: 17, fmt: 'int', note: '$26,300 por vencer' },
      { label: 'Vencidas', value: 3, fmt: 'int', note: '$4,100 en mora', bad: true },
    ],
    quotaBar: [
      { label: 'Pagadas', value: 34, tone: 'good' },
      { label: 'Pendientes', value: 17, tone: 'neutral' },
      { label: 'Vencidas', value: 3, tone: 'bad' },
    ] as { label: string; value: number; tone: 'good' | 'neutral' | 'bad' }[],
    tabs: ['Cartera de cobros', 'Pérdidas y caídas', 'Cobro por closer'],

    cartera: {
      agingTitle: 'Por cobrar, según el atraso',
      agingSub: '$32,200 en total. No depende del período elegido.',
      aging: [
        { label: 'Por vencer', value: 26300, tone: 'neutral' },
        { label: 'Vencido 1–15 días', value: 1500, tone: 'bad' },
        { label: 'Vencido 16–30 días', value: 2600, tone: 'bad' },
        { label: 'Sin cuota programada', value: 1800, tone: 'muted' },
      ] as { label: string; value: number; tone: 'neutral' | 'bad' | 'muted' }[],
      lateTitle: 'Quién debe hoy',
      lateSub: 'Las 3 cuotas vencidas, de la más atrasada a la más reciente.',
      lateHeaders: ['Cliente', 'Closer', 'Cuota', 'Días de atraso', 'Estado'],
      critical: 'Crítico',
      late: 'Vencido',
    },

    perdidas: {
      kpis: [
        { label: 'No asistieron', value: 32, fmt: 'int', note: 'de 128 agendas · 25 %' },
        { label: 'Ventas perdidas', value: 31, fmt: 'int', note: 'de 96 llamadas' },
        { label: 'Seguimientos abiertos', value: 41, fmt: 'int', note: '6 vencidos sin gestión' },
        { label: 'Caídas después de la venta', value: 1, fmt: 'int', note: 'una reserva de $500 que no se convirtió', bad: true },
      ],
      funnelTitle: 'Dónde se cae la gente',
      funnel: [
        { label: 'Agendas', value: 128 },
        { label: 'Asistieron', value: 96 },
        { label: 'Cerraron o siguen en seguimiento', value: 65 },
        { label: 'Ventas', value: 24 },
      ],
      reasonsTitle: 'Por qué no cerraron',
      reasonsSub: 'Las 31 ventas perdidas, por motivo.',
      reasons: [
        { label: 'Precio', value: 12 },
        { label: 'No es el momento', value: 9 },
        { label: 'Lo consulta con su socio', value: 6 },
        { label: 'Otro', value: 4 },
      ],
    },

    closers: {
      headers: ['Closer', 'Vendido', 'Cobrado', '% cobrado', 'Por cobrar', 'En mora'],
      rows: [
        { name: 'Laura M.', sales: 12, sold: 43000, collected: 27100, late: 1500 },
        { name: 'Andrés R.', sales: 8, sold: 27500, collected: 16700, late: 1500 },
        { name: 'Sofía T.', sales: 4, sold: 14000, collected: 8500, late: 1100 },
      ],
      total: 'Equipo',
      foot: 'Vender no es cobrar: aquí ves cuánto de lo que vendió cada closer ya entró.',
    },
  },
}
