/**
 * Datos de las escenas animadas del hero (una por módulo). Son RECREACIONES de
 * las pantallas de la app —mismo orden, mismos rótulos, misma forma—, dibujadas
 * con código y con cifras inventadas. No son capturas: las capturas reales
 * traen datos de clientes (banco de recursos, artefacto privado) y este sitio
 * es público.
 *
 * ⚠️ Cuadran entre sí y con el resto de la página, como pide la guía de marca
 * para los datos de demostración (mismo período, misma operación, nombres
 * inventados):
 *   - Vendido 84.500 = Cobrado 52.300 + Por cobrar 32.200 (igual que Jarvis y el
 *     recorrido de una venta). 52.300 es la suma de la serie diaria `daily`.
 *   - Procesadores: 3.700 + 0 + 7.300 + 28.400 = 39.400; con «Otros métodos»
 *     12.900 dan los 52.300 cobrados.
 *   - Anuncios: inversión 1.840 + 1.520 + 960 + 680 = 5.000; registros 412 + 298
 *     + 241 + 54 = 1.005, más 37 sin anuncio = 1.042; ventas 5 + 4 + 1 + 0 + 1
 *     sin anuncio = 11; cobrado 11.600 + 8.700 + 2.000 + 0 + 2.600 = 24.900.
 *   - Webinars: la inversión es la misma de 5.000, así que cada dólar invertido
 *     devolvió $4.98 (24.900 ÷ 5.000) y el CPL es 4,80 (5.000 ÷ 1.042).
 *   - Finanzas: Entradas 52.300 − Salidas 18.900 = Utilidad neta 33.400; la
 *     pauta de $5,000 es la misma de Anuncios y Webinars.
 *   - Carla P. (la venta del recorrido) llegó del anuncio «Escalar sin caos» y
 *     le tocó a Laura M.
 * Si cambias una cifra, cambia las que dependen de ella.
 *
 * Los rótulos son los de la app: Command Center («Procesadores de ventas · cash
 * del periodo», «Ranking de closers», «Cuotas por cobrar»), Webinars → Tablero
 * («El lanzamiento, de principio a fin»), Creativos, Finanzas → Resumen
 * («Entradas · caja real», «Salidas», «Utilidad neta», «Vendido · referencia»)
 * y Calend-Fy (editor del evento y «Así lo ve tu lead»).
 */

export const periodLabel = '1 al 14 de nov'

/** Command Center: lo que ve el dueño al abrir la app. */
export const commandScene = {
  title: 'Command Center',
  org: 'Academia Norte',
  period: 'Este mes',
  actions: ['Registrar agenda', 'Ver equipo'],
  stats: [
    { label: 'Ventas', value: 24, delta: '+14%' },
    { label: 'Vendido', value: 84500, money: true, delta: '+18%' },
    { label: 'Ticket promedio', value: 3521, money: true, delta: '+3%' },
    { label: 'Tasa de cierre', value: 25, pct: true, delta: '+2 pts' },
  ],
  deltaNote: 'vs periodo anterior',
  cashLabel: 'Cash collected · 1 nov – 14 nov 2026',
  cash: 52300,
  cashDelta: '+16%',
  /** Cobrado por día. Suma 52.300. */
  daily: [1200, 2300, 0, 3100, 5800, 4200, 6100, 2500, 4800, 7200, 5400, 3900, 3600, 2200],
  xLabels: ['2 nov', '4 nov', '6 nov', '8 nov', '10 nov', '12 nov', '14 nov'],
  receivableLabel: 'Cuotas por cobrar',
  receivable: 32200,
  collectedPct: 62,
  processorsTitle: 'Procesadores de ventas',
  processorsNote: 'cash del periodo',
  processors: [
    { id: 'whop', name: 'Whop', sub: '3 pagos en el periodo', value: 3700 },
    { id: 'skool', name: 'Skool', sub: 'Sin pagos en el periodo', value: 0 },
    { id: 'hotmart', name: 'Hotmart', sub: '4 pagos en el periodo', value: 7300 },
    { id: 'stripe', name: 'Stripe', sub: '18 pagos en el periodo', value: 28400 },
    { id: 'otros', name: 'Otros métodos', sub: 'Transferencia bancaria', value: 12900 },
  ] as { id: 'whop' | 'skool' | 'hotmart' | 'stripe' | 'otros'; name: string; sub: string; value: number }[],
  byProcessors: { label: 'Por procesadores', value: 39400 },
  totalCollected: { label: 'Total cobrado', value: 52300 },
  rankingTitle: 'Ranking de closers',
  rankingNote: 'cobrado de sus ventas del periodo',
  ranking: [
    { initials: 'LM', name: 'Laura M.', sub: 'Cierre 28%', value: 19800, of: 31500 },
    { initials: 'AR', name: 'Andrés R.', sub: 'Cierre 25%', value: 14600, of: 24500 },
  ],
}

/** Webinars → Tablero: la ficha del lanzamiento. Dos momentos: Captación y Ventas. */
export const webinarScene = {
  title: 'Lanzamiento | Noviembre',
  status: 'En evento',
  date: '1–14 nov 2026 · 19:00',
  cancel: 'Cancelar webinar',
  tabs: ['Resumen', 'Tablero', 'Plan', 'Seguimiento', 'Resultados', 'Informe', 'Configuración'],
  activeTab: 'Tablero',
  subtitle: 'El lanzamiento, de principio a fin',
  source: 'Formulario «Lanzamiento noviembre — registro» · todos sus registros',
  scope: ['Todo el formulario', 'Solo captación'],
  sections: ['Captación', 'Ángulos', 'Encuesta', 'WhatsApp', 'Correo', 'Email', 'Clases', 'Ventas', 'Enlaces'],
  captacion: {
    title: 'Captación',
    sub: 'Lo invertido en traer gente y lo que trajo.',
    cells: [
      { label: 'Inversión en captación', value: 5000, fmt: 'usd', note: '16 anuncios' },
      { label: 'Presupuesto usado', value: 83, fmt: 'pct', note: '$5,000 de $6,000 del plan' },
      { label: 'Registros', value: 1042, fmt: 'int', note: 'de 1,019 personas · 31 hoy · 58 ayer' },
      { label: 'Costo por registro (CPL)', value: 4.8, fmt: 'usd2', note: '4% por debajo del objetivo de $5', good: true },
      { label: 'Calificados', value: 316, fmt: 'int', extra: '30 %', note: '512 por madurar · 142 descartados' },
      { label: 'Costo por calificado', value: 15.82, fmt: 'usd2', note: 'Inversión ÷ calificados' },
    ],
  },
  ventas: {
    title: 'Ventas por día',
    sub: 'Lo vendido y lo cobrado del lanzamiento, sumado.',
    cells: [
      { label: 'Ventas', value: 11, fmt: 'int', note: 'de 316 calificados' },
      { label: 'Vendido', value: 33000, fmt: 'usd', note: 'lo acordado' },
      { label: 'Cobrado', value: 24900, fmt: 'usd', note: 'lo que entró', good: true },
      { label: 'Inversión', value: 5000, fmt: 'usd', note: 'la misma de captación' },
      { label: 'Cobrado por cada dólar invertido', value: 4.98, fmt: 'usd2', note: '$24,900 ÷ $5,000', good: true },
      { label: 'Por cobrar', value: 8100, fmt: 'usd', note: 'cuotas pendientes' },
    ],
  },
}

/** Anuncios y tracking → Creativos: tarjetas por pieza, medidas por registros y por ventas. */
export const creativosScene = {
  title: 'Creativos',
  org: 'Academia Norte',
  launch: 'Lanzamiento | Noviembre',
  measureLabel: 'Medir por',
  measures: ['Ventas', 'Registros'],
  periodLabel: 'Periodo',
  period: 'Desde que hay registros (1 nov)',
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
  note: '1,005 de 1,042 registros traen un anuncio que reconocemos; los otros 37 están en «Sin anuncio identificado».',
  tabs: ['Todos', 'Mejor CPL', 'Más registros', 'Sin registros'],
  sortLabel: 'Ordenar',
  sort: 'Más inversión',
  groupLabel: 'Agrupar por',
  group: 'Pieza (creativo)',
  barsLabel: 'Barras',
  bars: ['CTR', 'Hook rate', 'Hold rate', 'Retención 25 %', 'Retención 50 %', 'Frecuencia'],
  barsOn: ['CTR', 'Hook rate', 'Retención 25 %', 'Frecuencia'],
  cards: [
    { tag: 'AD | AG1 | G3', name: 'Escalar sin caos · Video 03', link: 'academianorte.sell-fy.app/escalar', spend: 1840, impressions: 61420, leads: 412, cpl: 4.47, sales: 5, collected: 11600, hue: 12 },
    { tag: 'AD | AG1 | G1', name: 'Tu primer equipo · Video 01', link: 'academianorte.sell-fy.app/equipo', spend: 1520, impressions: 52180, leads: 298, cpl: 5.1, sales: 4, collected: 8700, hue: 210 },
    { tag: 'AD | AG2 | G2', name: 'Del Excel al control · Imagen 02', link: 'academianorte.sell-fy.app/excel', spend: 960, impressions: 38950, leads: 241, cpl: 3.98, sales: 1, collected: 2000, hue: 150 },
  ],
}

/** Finanzas → Resumen. */
export const financeScene = {
  title: 'Finanzas',
  subtitle: 'Cierres, gastos, nómina y flujo de caja del negocio · montos en USD',
  period: 'Este mes',
  tabs: ['Resumen', 'Movimientos', 'Gastos', 'Nómina', 'Membresías'],
  activeTab: 'Resumen',
  flowLabel: 'Flujo de caja',
  series: ['Entradas', 'Salidas', 'Neto'],
  flowCaption: 'Caja real: todos los pagos del periodo, en su fecha · 1–14 nov 2026',
  total: 52300,
  /** Entradas por día: las mismas del Command Center. */
  entradas: [1200, 2300, 0, 3100, 5800, 4200, 6100, 2500, 4800, 7200, 5400, 3900, 3600, 2200],
  /** Salidas por día. Suman 18.900. */
  salidas: [0, 1500, 800, 0, 2900, 600, 1200, 1900, 0, 3400, 1100, 2700, 1300, 1500],
  xLabels: ['1', '3', '5', '7', '9', '11', '14'],
  tiles: [
    { label: 'Entradas · caja real', value: 52300, note: 'Igual a la cifra del Dashboard', bar: 'good' },
    { label: 'Salidas', value: 18900, note: 'Nómina $9,800 · ADS $5,000 · Comisiones $4,100', bar: 'out' },
    { label: 'Utilidad neta', value: 33400, note: 'Margen 64% sobre lo que entró', bar: 'red' },
    { label: 'Vendido · referencia', value: 84500, note: '24 ventas cerradas · no es caja', bar: 'ref' },
  ] as { label: string; value: number; note: string; bar: 'good' | 'out' | 'red' | 'ref' }[],
}

/** Agendas → Calend-Fy: el editor del evento, la disponibilidad y «Así lo ve tu lead». */
export const agendaScene = {
  eventName: 'Llamada de diagnóstico',
  status: 'Encendido',
  meta: ['45 min', 'En equipo', 'app.sell-node.com/r/academia-norte/llamada-diagnostico'],
  tabs: ['General', 'Equipo y reparto', 'Formulario', 'Avisos', 'Compartir'],
  activeTab: 'General',
  summary: 'Tus leads agendan una llamada de 45 min por Google Meet con su propio link. Pueden agendar hasta 7 días adelante.',
  slotsCount: 22,
  slotsLabel: 'Horarios · próximos 7 días',
  availabilityTitle: 'Mi disponibilidad',
  availabilityNote: 'Solo se ofrecen los horarios que de verdad hay libres.',
  /** Columnas de la semana: cada una con los horarios libres. El horario elegido es `pick`. */
  week: [
    { dow: 'vie', n: 18, slots: ['8:00', '8:45', '9:30', '10:15', '11:00'] },
    { dow: 'sáb', n: 19, slots: [] as string[] },
    { dow: 'lun', n: 21, slots: ['8:00', '8:45', '9:30', '10:15', '11:00'] },
    { dow: 'mar', n: 22, slots: ['8:00', '8:45', '9:30', '10:15', '11:00'] },
    { dow: 'mié', n: 23, slots: ['8:00', '8:45', '9:30', '10:15', '11:00'] },
  ],
  pick: { day: 0, slot: 3 },
  taken: 'Carla P.',
  phone: {
    org: 'Academia Norte',
    initials: 'AN',
    event: 'Llamada de diagnóstico',
    meta: '45 min · Google Meet',
    tz: 'Hora de Bogotá (GMT-5)',
    days: [
      { dow: 'Jue', n: 17 },
      { dow: 'Vie', n: 18 },
      { dow: 'Lun', n: 21 },
      { dow: 'Mar', n: 22 },
    ],
    selectedDay: 1,
    dayLabel: 'Viernes 18 de diciembre',
    slots: ['8:00 a. m.', '8:45 a. m.', '9:30 a. m.', '10:15 a. m.', '11:00 a. m.'],
    selectedSlot: 3,
    confirm: 'Confirmar',
    done: 'Agendada',
    closer: 'Te atiende Laura M.',
    footer: 'Con tecnología de SellNode',
  },
  leadLabel: 'Así lo ve tu lead',
}
