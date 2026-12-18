/**
 * Equipo, semana a semana (/estudio-vsl?v=equipo-semanal). Lo pinta
 * components/vsl/equipo-semanal.tsx.
 *
 * Es el mismo período de las demás escenas (salesPanels.ts, productDemo.ts),
 * partido en sus seis semanas, del 6 de octubre al 16 de noviembre. Las
 * semanas suman exactamente los totales del período:
 *   · Agendas      19+20+21+22+22+24 = 128
 *   · Asistencias  13+14+16+17+17+19 = 96   (75 % de show up)
 *   · Ventas        2+3+4+4+5+6      = 24   (25 % de cierre por llamada)
 *   · Vendido       7,000+10,500+14,000+13,500+17,500+22,000 = 84,500
 *   · Cobrado       4,000+6,500+8,600+8,200+11,000+14,000    = 52,300
 *   · Setters: Camila V. 11+11+12+12+12+13 = 71 agendas; Mateo G.
 *     8+9+9+10+10+11 = 57 agendas (71 + 57 = 128, como en Equipo).
 *
 * Personas y cifras inventadas; ninguna es de un cliente.
 */

export type WeekRow = {
  /** Rótulo corto para el eje de la gráfica: el lunes de la semana. */
  short: string
  /** Rótulo de la tabla. */
  label: string
  booked: number
  attended: number
  sales: number
  revenue: number
  collected: number
  /** Agendas de cada setter, en el orden de `setters`. */
  bySetter: readonly [number, number]
}

/** De la más antigua a la más reciente. La última es la semana actual. */
export const weeks: readonly WeekRow[] = [
  { short: '6 oct', label: '6 – 12 oct', booked: 19, attended: 13, sales: 2, revenue: 7000, collected: 4000, bySetter: [11, 8] },
  { short: '13 oct', label: '13 – 19 oct', booked: 20, attended: 14, sales: 3, revenue: 10500, collected: 6500, bySetter: [11, 9] },
  { short: '20 oct', label: '20 – 26 oct', booked: 21, attended: 16, sales: 4, revenue: 14000, collected: 8600, bySetter: [12, 9] },
  { short: '27 oct', label: '27 oct – 2 nov', booked: 22, attended: 17, sales: 4, revenue: 13500, collected: 8200, bySetter: [12, 10] },
  { short: '3 nov', label: '3 – 9 nov', booked: 22, attended: 17, sales: 5, revenue: 17500, collected: 11000, bySetter: [12, 10] },
  { short: '10 nov', label: '10 – 16 nov', booked: 24, attended: 19, sales: 6, revenue: 22000, collected: 14000, bySetter: [13, 11] },
]

export type WeeklyMetric = 'showUp' | 'close' | 'revenue' | 'collected' | 'booked' | 'conversion' | 'sales'

export const equipoSemanal = {
  title: 'Equipo',
  sub: 'Rendimiento y métricas del equipo',
  tabs: ['Por persona', 'Semana a semana'],
  activeTab: 'Semana a semana',
  roles: ['Closers', 'Setters'],
  period: 'Últimas 6 semanas · 6 oct – 16 nov',
  current: 'Semana actual',
  vsPrev: 'vs. semana anterior',
  setters: ['Camila V.', 'Mateo G.'],
  /** Lo que se puede graficar, según el rol elegido. */
  /** Las cifras de la semana actual, según el rol elegido. */
  kpis: {
    closers: ['sales', 'close', 'showUp', 'revenue', 'collected'] as WeeklyMetric[],
    setters: ['booked', 'showUp', 'sales', 'conversion'] as WeeklyMetric[],
  },
  metrics: {
    closers: ['showUp', 'close', 'revenue', 'collected'] as WeeklyMetric[],
    setters: ['booked', 'showUp', 'conversion'] as WeeklyMetric[],
  },
  metricLabels: {
    showUp: 'Show up',
    close: 'Cierre por llamada',
    revenue: 'Vendido',
    collected: 'Cobrado',
    booked: 'Agendas',
    conversion: 'Conversión',
    sales: 'Ventas',
  } as Record<WeeklyMetric, string>,
  /** Los mismos rótulos, cortos, para el selector de la gráfica (en teléfono no caben los largos). */
  chipLabels: {
    showUp: 'Show up',
    close: 'Cierre',
    revenue: 'Vendido',
    collected: 'Cobrado',
    booked: 'Agendas',
    conversion: 'Conversión',
    sales: 'Ventas',
  } as Record<WeeklyMetric, string>,
  /** Qué dice la cifra grande de la gráfica: el total o la tasa del período. */
  metricNotes: {
    showUp: '96 asistencias de 128 agendas en el período',
    close: '24 ventas de 96 llamadas en el período',
    revenue: 'Vendido en el período: lo acordado en cada venta',
    collected: 'Cobrado en el período: lo que ya entró',
    booked: 'Agendas de los setters en el período',
    conversion: '24 ventas de 128 agendas en el período',
    sales: 'Ventas cerradas en el período',
  } as Record<WeeklyMetric, string>,
  chartLabel: 'Semana a semana',
  closerHeaders: ['Semana', 'Agendas', 'Asistencias', '% Show up', 'Ventas', '% Cierre por llamada', 'Vendido', 'Cobrado'],
  setterHeaders: ['Semana', 'Agendas', 'Camila V.', 'Mateo G.', 'Asistencias', '% Show up', 'Ventas', 'Conversión'],
  tableTitle: 'Semana por semana',
  tableSub: 'La semana actual arriba. El total de las seis semanas es el mismo que ves en Equipo.',
  total: '6 semanas',
  currentBadge: 'Actual',
  foot: 'El show up divide asistencias entre agendas; el cierre, ventas entre llamadas realizadas; la conversión del setter, ventas entre agendas.',
}
