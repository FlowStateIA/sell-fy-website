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
  /** Los mismos closers y cifras que la vista Equipo (salesPanels.ts): cobrado 27,100 + 16,700 + 8,500 = 52,300. */
  ranking: [
    { initials: 'LM', name: 'Laura M.', sub: 'Cierre 29%', value: 27100, of: 43000 },
    { initials: 'AR', name: 'Andrés R.', sub: 'Cierre 24%', value: 16700, of: 27500 },
    { initials: 'ST', name: 'Sofía T.', sub: 'Cierre 18%', value: 8500, of: 14000 },
  ],
  /** El selector de período, que se puede tocar. */
  periods: ['Este mes', 'Mes anterior'],
  /**
   * El período anterior: lo que cambia respecto de arriba. Sale de las
   * variaciones que muestra «Este mes» (ventas +14 %, vendido +18 %, caja +16 %).
   *   · Cobrado por día: suma 45,100. Procesadores: 2,900 + 0 + 6,100 + 24,800 + 11,300 = 45,100.
   *   · Ranking: cobrado 23,400 + 14,200 + 7,500 = 45,100; vendido 36,800 + 23,300 + 11,500 = 71,600.
   */
  previous: {
    stats: [
      { label: 'Ventas', value: 21, delta: '+6%' },
      { label: 'Vendido', value: 71600, money: true, delta: '+9%' },
      { label: 'Ticket promedio', value: 3410, money: true, delta: '+2%' },
      { label: 'Tasa de cierre', value: 23, pct: true, delta: '+1 pt' },
    ],
    cashLabel: 'Cash collected · 1 oct – 14 oct 2026',
    cash: 45100,
    cashDelta: '+8%',
    daily: [1000, 2000, 0, 2700, 5000, 3600, 5300, 2200, 4100, 6200, 4700, 3400, 3100, 1800],
    xLabels: ['2 oct', '4 oct', '6 oct', '8 oct', '10 oct', '12 oct', '14 oct'],
    receivable: 26500,
    collectedPct: 63,
    processors: [
      { id: 'whop', name: 'Whop', sub: '2 pagos en el periodo', value: 2900 },
      { id: 'skool', name: 'Skool', sub: 'Sin pagos en el periodo', value: 0 },
      { id: 'hotmart', name: 'Hotmart', sub: '3 pagos en el periodo', value: 6100 },
      { id: 'stripe', name: 'Stripe', sub: '15 pagos en el periodo', value: 24800 },
      { id: 'otros', name: 'Otros métodos', sub: 'Transferencia bancaria', value: 11300 },
    ] as { id: 'whop' | 'skool' | 'hotmart' | 'stripe' | 'otros'; name: string; sub: string; value: number }[],
    byProcessors: { label: 'Por procesadores', value: 33800 },
    totalCollected: { label: 'Total cobrado', value: 45100 },
    ranking: [
      { initials: 'LM', name: 'Laura M.', sub: 'Cierre 27%', value: 23400, of: 36800 },
      { initials: 'AR', name: 'Andrés R.', sub: 'Cierre 23%', value: 14200, of: 23300 },
      { initials: 'ST', name: 'Sofía T.', sub: 'Cierre 17%', value: 7500, of: 11500 },
    ],
  },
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
 * ángulos son las páginas de los anuncios de `adsScene` (adsPanels.ts); a la Clase 1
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
  tabs: ['Resumen', 'Tablero', 'Plan', 'Seguimiento', 'Resultados'],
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
  /**
   * Plan: lo que se planeó para la captación. Las etapas salen del plan diario de
   * «Seguimiento» (mil dólares por día del 1 al 6 de nov): 3 + 2 + 1 = 6,000. El
   * CPL objetivo es presupuesto ÷ meta de registros: 6,000 ÷ 1,200 = 5.
   */
  plan: {
    title: 'Plan',
    sub: 'Lo que se planeó para traer gente y cómo va contra eso.',
    cells: [
      { label: 'Presupuesto', value: 6000, fmt: 'usd', note: 'Para la captación' },
      { label: 'Meta de registros', value: 1200, fmt: 'int', note: 'Personas a registrar' },
      { label: 'CPL objetivo', value: 5, fmt: 'usd2', note: '$6,000 ÷ 1,200 registros' },
    ],
    stagesTitle: 'Presupuesto por etapa',
    headers: ['Etapa', 'Presupuesto', '% del total'],
    stages: [
      { name: 'Calentamiento', dates: '1–3 nov', budget: 3000 },
      { name: 'Aceleración', dates: '4–5 nov', budget: 2000 },
      { name: 'Cierre de captación', dates: '6 nov', budget: 1000 },
    ],
    total: 'Total',
    progressTitle: 'Cómo va contra el plan',
    progress: [
      { label: 'Presupuesto usado', note: '$5,000 de $6,000', pct: 83, good: false },
      { label: 'Meta de registros', note: '1,042 de 1,200', pct: 87, good: false },
      { label: 'CPL contra el objetivo', note: '$4.80 de $5 · 4 % por debajo', pct: 96, good: true },
    ],
    foot: 'Lo que no se usó del presupuesto queda libre: la captación cerró el 7 de nov con $5,000.',
  },
  resumen: {
    title: 'Resumen',
    sub: 'El estado del lanzamiento de un vistazo.',
    cells: [
      { label: 'Inversión', value: 5000, fmt: 'usd', note: '83 % del plan de $6,000' },
      { label: 'Registros', value: 1042, fmt: 'int', note: 'CPL de $4.80 · 316 calificados' },
      { label: 'Ventas', value: 11, fmt: 'int', note: 'Ticket medio $3,000' },
      { label: 'Vendido', value: 33000, fmt: 'usd', note: 'Lo acordado con los compradores' },
      { label: 'Cobrado', value: 24900, fmt: 'usd', extra: '75 %', note: 'De lo vendido, lo que ya entró', good: true },
      { label: 'ROAS de pauta', value: '6.6×', note: 'Vendido ÷ inversión · lo calcula SellNode' },
    ],
    funnelTitle: 'Del registro a la compra',
    funnel: [
      { label: 'Registrados', value: 1042 },
      { label: 'Terminaron la encuesta', value: 884 },
      { label: 'Entraron al grupo de WhatsApp', value: 655 },
      { label: 'Entraron a la Clase 1', value: 388 },
      { label: 'Compraron', value: 11 },
    ],
  },
  /**
   * Resultados: quién compró. Cada comprador trae las clases que vio en vivo
   * (de las cuatro) y lo vendido y cobrado; el ángulo es el anuncio del que vino.
   *   · 11 compradores a $3,000 = $33,000 vendidos; cobrado 13,400 (vie 13) + 11,500 (sáb 14) = 24,900.
   *   · Por ángulo: 5 Escalar sin caos + 4 Tu primer equipo + 1 Del Excel al control + 1 sin anuncio = 11.
   */
  resultados: {
    title: 'Resultados',
    sub: 'Quién compró, de qué anuncio vino y qué clases vio.',
    views: ['Compradores', 'Por clase'],
    kpiLabels: { buyers: 'Compradores', offer: 'Vieron la oferta en vivo', sold: 'Vendido', collected: 'Cobrado' },
    buyersHeaders: ['Comprador', 'Clases en vivo', 'Vendido', 'Cobrado'],
    classHeaders: ['Clase', 'Asistentes', 'Compradores que la vieron'],
    total: 'Total',
    foot: 'Cuenta la asistencia en vivo: quien compra viendo la grabación no suma a la clase.',
    ticket: 3000,
    buyers: [
      { name: 'Carolina R.', angle: 'Escalar sin caos', day: 'vie 13 nov', classes: [1, 2, 3, 4], collected: 3000 },
      { name: 'Julián M.', angle: 'Escalar sin caos', day: 'vie 13 nov', classes: [1, 2, 3, 4], collected: 3000 },
      { name: 'Paula S.', angle: 'Tu primer equipo', day: 'vie 13 nov', classes: [1, 2, 4], collected: 2400 },
      { name: 'Alejandro G.', angle: 'Escalar sin caos', day: 'vie 13 nov', classes: [2, 3, 4], collected: 2000 },
      { name: 'Valeria T.', angle: 'Del Excel al control', day: 'vie 13 nov', classes: [1, 4], collected: 1500 },
      { name: 'Mateo L.', angle: 'Sin anuncio identificado', day: 'vie 13 nov', classes: [3, 4], collected: 1500 },
      { name: 'Isabela C.', angle: 'Escalar sin caos', day: 'sáb 14 nov', classes: [1, 2, 3, 4], collected: 3000 },
      { name: 'Daniel F.', angle: 'Tu primer equipo', day: 'sáb 14 nov', classes: [1, 3, 4], collected: 3000 },
      { name: 'Lucía H.', angle: 'Escalar sin caos', day: 'sáb 14 nov', classes: [2, 4], collected: 2500 },
      { name: 'Esteban B.', angle: 'Tu primer equipo', day: 'sáb 14 nov', classes: [1, 2, 3], collected: 1500 },
      { name: 'Marina V.', angle: 'Tu primer equipo', day: 'sáb 14 nov', classes: [4], collected: 1500 },
    ] as { name: string; angle: string; day: string; classes: number[]; collected: number }[],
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
    { label: 'Salidas', value: 18900, note: 'Nómina $9,800 · ADS $5,000 · Comisiones $3,400 · Gastos $700', bar: 'out' },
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
