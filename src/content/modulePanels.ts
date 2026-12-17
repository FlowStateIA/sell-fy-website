/**
 * Datos de las escenas animadas del hero (una por módulo): Agendas, CRM alto
 * ticket, Webinars, Anuncios y Finanzas. Son vistas dibujadas con código, no
 * capturas, y van marcadas como ejemplo.
 *
 * ⚠️ Cuadran entre sí y con el resto de la página, como pide la guía de marca
 * para los datos de demostración (mismo período, misma operación, nombres
 * inventados):
 *   - Vendido 84.500 = Cobrado 52.300 + Por cobrar 32.200 (igual que la demo de
 *     Jarvis y el recorrido de una venta).
 *   - El embudo Webinar tiene 11 ventas y $24,900 cobrados; la inversión es
 *     $5,000, así que cada dólar invertido devolvió $4.98 (24.900 ÷ 5.000).
 *   - Esas 11 ventas son las de los anuncios: 5 + 4 + 1 + 0 + 1 sin anuncio.
 *   - Finanzas: Entradas 52.300 − Salidas 18.900 = Utilidad neta 33.400. La pauta de
 *     $5,000 es la misma de Anuncios y Webinars.
 *   - Carla P. (la venta del recorrido) llegó del anuncio «Escalar sin caos» y
 *     le tocó a Laura M.
 * Si cambias una cifra, cambia las que dependen de ella.
 *
 * Los nombres de las pestañas y los rótulos son los de la app (Finanzas:
 * Resumen, Movimientos, Gastos, Nómina, Membresías; «Entradas · caja real»,
 * «Salidas», «Utilidad neta»).
 */

export const periodLabel = '1 al 14 de nov'

/** Agendas: el link de reserva que ve el lead y el reparto entre closers. */
export const agendaScene = {
  title: 'Calend-Fy',
  subtitle: 'Reparto equitativo',
  leadLabel: 'Así lo ve tu lead',
  event: 'Llamada de diagnóstico',
  eventMeta: '45 min · Google Meet',
  days: [
    { dow: 'Jue', n: 17 },
    { dow: 'Vie', n: 18 },
    { dow: 'Lun', n: 21 },
    { dow: 'Mar', n: 22 },
  ],
  selectedDay: 1,
  slots: ['8:00 a. m.', '8:45 a. m.', '9:30 a. m.', '10:15 a. m.', '11:00 a. m.'],
  selectedSlot: 3,
  confirm: 'Confirmar',
  confirmed: 'Agendada',
  assignLabel: 'Llamadas de la semana por closer',
  closers: [
    { name: 'Laura M.', value: 12 },
    { name: 'Andrés R.', value: 14 },
    { name: 'Camila T.', value: 14 },
  ],
  /** Quien lleva menos recibe la llamada: Laura M. */
  winner: 0,
  why: 'Por qué le tocó: es quien lleva menos llamadas esta semana.',
  notices: ['Confirmación por WhatsApp y correo', 'Recordatorio 24 h y 1 h antes'],
}

/** CRM alto ticket: una venta en cuotas y cómo suma en el período. */
export const crmScene = {
  title: 'Ventas y cobros',
  saleLabel: 'Venta registrada',
  lead: 'Carla P.',
  offer: 'Mentoría 12 semanas',
  amount: 3000,
  installments: [
    { label: 'Cuota 1', amount: 1000, paid: true },
    { label: 'Cuota 2', amount: 800, paid: true },
    { label: 'Cuota 3', amount: 1200, paid: false },
  ],
  collected: 1800,
  commission: 'Comisión de Laura M.: $180 liberada de $300',
  kpis: [
    { label: 'Vendido', value: 84500 },
    { label: 'Cobrado', value: 52300, good: true },
    { label: 'Por cobrar', value: 32200 },
  ],
  closeRate: { value: 25, note: '24 ventas sobre 96 llamadas realizadas' },
  rankingLabel: 'Ranking de closers',
  ranking: [
    { name: 'Laura M.', value: 19800 },
    { name: 'Andrés R.', value: 14600 },
    { name: 'Camila T.', value: 11200 },
  ],
}

/** Anuncios y tracking: la tabla de anuncios, medida por registros y por cobro. */
export const adsPanel = {
  title: 'Anuncios',
  measureLabel: 'Medir por',
  measures: ['Ventas', 'Registros'],
  headers: ['Anuncio', 'Inversión', 'Registros', 'CPL', 'Calificados', 'Ventas', 'Cobrado'],
  rows: [
    { name: 'Escalar sin caos', piece: 'Video 03', spend: 1840, leads: 412, qualified: 156, sales: 5, collected: 11600 },
    { name: 'Tu primer equipo', piece: 'Video 01', spend: 1520, leads: 298, qualified: 92, sales: 4, collected: 8700 },
    { name: 'Del Excel al control', piece: 'Imagen 02', spend: 960, leads: 241, qualified: 41, sales: 1, collected: 2000 },
    { name: 'Caso real', piece: 'Carrusel', spend: 680, leads: 54, qualified: 18, sales: 0, collected: 0 },
  ],
  /** Lo que no trae anuncio no se esconde: va en su fila, sin gasto. */
  unattributed: { name: 'Sin anuncio identificado', piece: 'El enlace no traía anuncio', leads: 37, qualified: 9, sales: 1, collected: 2600 },
  totalLabel: 'Total',
  footnote: 'El CPL divide la inversión entre todos los registros, traigan anuncio o no.',
}

/** Webinars: el tablero del lanzamiento, de la captación a la venta. */
export const webinarPanel = {
  title: 'Lanzamiento noviembre',
  tabs: ['Resumen', 'Tablero', 'Plan', 'Informe'],
  activeTab: 'Tablero',
  kpis: [
    { label: 'Inversión', value: 5000, note: '83% del presupuesto' },
    { label: 'Registros', value: 1042, note: 'de 1,019 personas' },
    { label: 'CPL', value: 4.8, note: 'objetivo $5.00', good: true, decimals: 2 },
    { label: 'Calificados', value: 316, note: '30% · $15.82 c/u' },
  ],
  journeyLabel: 'Del registro a la venta',
  journey: [
    { label: 'Se registraron', value: 1042 },
    { label: 'Terminaron la encuesta', value: 874 },
    { label: 'Entraron al grupo', value: 655 },
    { label: 'Asistieron a la clase 1', value: 388 },
    { label: 'Compraron', value: 11 },
  ],
  salesLabel: 'Ventas del lanzamiento',
  sales: [
    { label: 'Vendido', value: 33000 },
    { label: 'Cobrado', value: 24900, good: true },
    { label: 'Cobrado por cada dólar invertido', value: 4.98, decimals: 2 },
  ],
}

/** Finanzas: el Resumen de caja del período. */
export const financeScene = {
  title: 'Finanzas',
  tabs: ['Resumen', 'Movimientos', 'Gastos', 'Nómina', 'Membresías'],
  activeTab: 'Resumen',
  kpis: [
    { label: 'Entradas · caja real', value: 52300 },
    { label: 'Salidas', value: 18900 },
    { label: 'Utilidad neta', value: 33400, good: true },
  ],
  outLabel: '¿En qué se fue la plata?',
  outs: [
    { label: 'Nómina', value: 9800 },
    { label: 'Pauta de Meta', value: 5000 },
    { label: 'Comisiones', value: 4100 },
  ],
  projLabel: 'Proyección de caja',
  projNote: 'próximos 30 días',
  /** Caja al inicio de cada semana; la última es la del día 30. */
  proj: [33400, 36100, 38200, 37600, 40100, 41800],
}
