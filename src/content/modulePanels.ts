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

/**
 * Webinars → la ficha de un lanzamiento, NAVEGABLE (piloto del 2026-12-17): las
 * pestañas «Tablero» y «Seguimiento» y las secciones del tablero responden al
 * clic, con los mismos rótulos y el mismo orden que la app.
 *
 * De dónde salen las cifras: la forma es la de un lanzamiento real medido en la
 * plataforma (cómo se reparte el gasto y los registros día a día, y qué cuenta
 * cada bloque), pero los totales, los nombres y las fechas son inventados. No
 * hay acá ningún dato de un cliente.
 *
 * Cuadra con las otras escenas: $5,000 de inversión, 1,042 registros (37 sin
 * anuncio identificado), 11 ventas, $33,000 vendidos y $24,900 cobrados; los
 * ángulos son las páginas de los creativos de `creativosScene`; a la Clase 1
 * entran 388 personas, que es lo que dice el aviso del hero.
 *   · Gasto por día: 102+304+356+430+688+1,832+1,288 = 5,000.
 *   · Registros por día: 25+65+73+119+138+345+246+22+8+1 = 1,042 (1,011 en captación).
 *   · Ángulos: 412+298+241+54+37 = 1,042; calificados 138+92+74+8+4 = 316.
 *   · Ventas: 6+5 = 11; vendido 18,000+15,000; cobrado 13,400+11,500.
 */
export const webinarScene = {
  title: 'Lanzamiento | Noviembre',
  status: 'En evento',
  date: '10–13 nov 2026 · 19:00',
  cancel: 'Cancelar webinar',
  tabs: ['Resumen', 'Tablero', 'Plan', 'Seguimiento', 'Resultados', 'Informe', 'Configuración'],
  /** Las pestañas que no están en la vista de ejemplo dicen qué tienen y remiten a la demo. */
  tabNotes: {
    Resumen: 'El estado del lanzamiento de un vistazo.',
    Plan: 'El presupuesto por etapa y el CPL objetivo.',
    Resultados: 'Ventas, compradores y asistencia por clase.',
    Informe: 'El cierre del lanzamiento, para comparar con el siguiente.',
    Configuración: 'Los datos del lanzamiento: fechas, formulario y campañas.',
  } as Record<string, string>,
  tabNoteFoot: 'Esta pestaña no está en la vista de ejemplo. La vemos con tus datos en la demo.',
  subtitle: 'El lanzamiento, de principio a fin',
  source: 'Formulario «Lanzamiento noviembre — registro» · la captación va del 1 al 7 de nov',
  scope: ['Todo el formulario', 'Solo captación'],
  sections: ['Captación', 'Ángulos', 'Encuesta', 'WhatsApp', 'Correo', 'Clases', 'Ventas'],
  /** Presupuesto del plan y CPL objetivo: de acá salen «% presupuesto» y «% de la meta». */
  budget: 6000,
  leadGoal: 1200,
  captacion: {
    title: 'Captación',
    sub: 'Lo invertido en traer gente y lo que trajo.',
    /** Una lista por cada opción de `scope`. */
    cells: [
      [
        { label: 'Inversión en captación', value: 5000, fmt: 'usd', note: '4 anuncios' },
        { label: 'Presupuesto usado', value: 83, fmt: 'pct', note: '$5,000 de $6,000 del plan' },
        { label: 'Registros', value: 1042, fmt: 'int', note: 'de 1,019 personas · 1 hoy · 8 ayer' },
        { label: 'Costo por registro (CPL)', value: 4.8, fmt: 'usd2', note: '4% por debajo del objetivo de $5', good: true },
        { label: 'Calificados', value: 316, fmt: 'int', extra: '30 %', note: '512 por madurar · 142 descartados' },
        { label: 'Costo por calificado', value: 15.82, fmt: 'usd2', note: 'Inversión ÷ calificados' },
      ],
      [
        { label: 'Inversión en captación', value: 5000, fmt: 'usd', note: '4 anuncios' },
        { label: 'Presupuesto usado', value: 83, fmt: 'pct', note: '$5,000 de $6,000 del plan' },
        { label: 'Registros', value: 1011, fmt: 'int', note: 'de 990 personas · del 1 al 7 de nov' },
        { label: 'Costo por registro (CPL)', value: 4.95, fmt: 'usd2', note: '1% por debajo del objetivo de $5', good: true },
        { label: 'Calificados', value: 307, fmt: 'int', extra: '30 %', note: '497 por madurar · 138 descartados' },
        { label: 'Costo por calificado', value: 16.29, fmt: 'usd2', note: 'Inversión ÷ calificados' },
      ],
    ],
  },
  angulos: {
    title: 'Por ángulo',
    sub: 'Lo mismo, por cada página a la que llevan tus anuncios.',
    headers: ['Ángulo', 'Inversión', 'Registros', 'CPL', 'Calificados', 'Costo por calificado'],
    rows: [
      { name: 'Escalar sin caos', site: 'academianorte.sell-fy.app/escalar · 1 anuncio', spend: 1840, leads: 412, qualified: 138 },
      { name: 'Tu primer equipo', site: 'academianorte.sell-fy.app/equipo · 1 anuncio', spend: 1520, leads: 298, qualified: 92 },
      { name: 'Del Excel al control', site: 'academianorte.sell-fy.app/excel · 1 anuncio', spend: 960, leads: 241, qualified: 74 },
      { name: 'Caso real', site: 'academianorte.sell-fy.app/caso · 1 anuncio', spend: 680, leads: 54, qualified: 8 },
      { name: 'Sin anuncio identificado', site: 'Registros que no traen un anuncio que reconozcamos', spend: null, leads: 37, qualified: 4 },
    ] as { name: string; site: string; spend: number | null; leads: number; qualified: number }[],
    total: 'Total',
    cplTarget: 5,
  },
  encuesta: {
    title: 'Encuesta',
    sub: 'Cuántos la terminaron y en qué paso se quedaron los demás.',
    steps: [
      { label: 'Empezaron', value: 1042 },
      { label: 'Paso 2 · Tu negocio', value: 968 },
      { label: 'Paso 3 · Tu facturación', value: 921 },
      { label: 'La terminaron', value: 884 },
    ],
  },
  whatsapp: {
    title: 'Recorrido hacia WhatsApp',
    sub: 'Del registro al grupo: dónde se queda la gente.',
    steps: [
      { label: 'Registrados', value: 1042 },
      { label: 'Terminaron la encuesta', value: 884 },
      { label: 'Tocaron el botón del grupo', value: 742 },
      { label: 'Entraron al grupo', value: 655 },
    ],
    foot: 'Los que entraron al grupo son confirmados, con Funnelchat conectado.',
  },
  correo: {
    title: 'Correo de bienvenida',
    sub: 'El correo que sale cuando alguien se registra.',
    cells: [
      { label: 'Enviados', value: 1019, fmt: 'int', note: 'uno por persona' },
      { label: 'Abiertos', value: 642, fmt: 'int', extra: '63 %', note: 'de los enviados' },
      { label: 'Clics', value: 301, fmt: 'int', extra: '30 %', note: 'de los enviados' },
      { label: 'Rebotes', value: 12, fmt: 'int', note: 'no llegaron' },
    ],
  },
  clases: {
    title: 'Clases',
    sub: 'La asistencia de cada clase y qué parte de los registrados es.',
    headers: ['Clase', 'Asistentes', 'De los registrados', 'Pico a la vez'],
    rows: [
      { name: 'Clase 1 · El método', when: 'mar 10 nov · 19:00', attendees: 388, peak: 312, offer: false },
      { name: 'Clase 2 · Tu equipo', when: 'mié 11 nov · 19:00', attendees: 341, peak: 276, offer: false },
      { name: 'Clase 3 · Tus números', when: 'jue 12 nov · 19:00', attendees: 297, peak: 241, offer: false },
      { name: 'Clase 4 · La mentoría', when: 'vie 13 nov · 19:00', attendees: 352, peak: 305, offer: true },
    ],
    offerLabel: 'Oferta',
    foot: 'Cuenta a quien la vio en vivo; las grabaciones no.',
  },
  ventas: {
    title: 'Ventas por día',
    sub: 'Lo vendido y lo cobrado del lanzamiento, día por día.',
    cells: [
      { label: 'Ventas', value: 11, fmt: 'int', note: 'En 2 días' },
      { label: 'Vendido', value: 33000, fmt: 'usd', note: 'Ticket medio $3,000' },
      { label: 'Cobrado', value: 24900, fmt: 'usd', extra: '75 %', note: 'De lo vendido, lo que ya entró', good: true },
      { label: 'Inversión en pauta', value: 5000, fmt: 'usd', note: '7 días de pauta' },
    ],
    roas: { label: 'ROAS', value: '6.6×', note: 'Vendido ÷ inversión · sobre lo cobrado, 4.98×' },
    headers: ['Día', 'Ventas', 'Vendido', 'Cobrado', 'Inversión', 'ROAS acumulado'],
    days: [
      { day: 'vie 13 nov', sales: 6, sold: 18000, collected: 13400 },
      { day: 'sáb 14 nov', sales: 5, sold: 15000, collected: 11500 },
    ],
    showAll: 'Ver también los 7 días de pauta sin ventas',
    showSales: 'Ver solo los días con ventas',
    total: 'Total',
    foot: 'El ROAS acumulado divide todo lo vendido hasta ese día entre toda la inversión hasta ese día. Lo calcula SellNode con tus ventas.',
  },
  seguimiento: {
    bannerTitle: 'El gasto lo trae Meta',
    banner: 'El gasto de cada día sale de las campañas de Meta asignadas a este lanzamiento, y los registros también. Por eso la tabla se lee y no se teclea.',
    title: 'Captación, día a día',
    sub: 'Un 0 es una cifra medida; «—» es que no hay cifra.',
    groups: ['Del día', 'Acumulado'],
    headers: ['Fecha', 'Plan', 'Gasto', 'Leads', 'CPL', 'Gasto', 'Leads', 'CPL', '% presupuesto', '% de la meta'],
    days: [
      { day: 'dom 1 nov', plan: 1000, spend: 102, leads: 25 },
      { day: 'lun 2 nov', plan: 1000, spend: 304, leads: 65 },
      { day: 'mar 3 nov', plan: 1000, spend: 356, leads: 73 },
      { day: 'mié 4 nov', plan: 1000, spend: 430, leads: 119 },
      { day: 'jue 5 nov', plan: 1000, spend: 688, leads: 138 },
      { day: 'vie 6 nov', plan: 1000, spend: 1832, leads: 345 },
      { day: 'sáb 7 nov', plan: null, spend: 1288, leads: 246 },
      { day: 'dom 8 nov', plan: null, spend: 0, leads: 22 },
      { day: 'lun 9 nov', plan: null, spend: 0, leads: 8 },
      { day: 'mar 10 nov', plan: null, spend: 0, leads: 1 },
    ] as { day: string; plan: number | null; spend: number; leads: number }[],
    total: 'Total',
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
