/**
 * Datos de las vistas navegables de «Finanzas»: las pestañas de Finanzas que
 * no son el gráfico del Resumen, y las pantallas Cartera de Cobros y
 * Comisiones. Las pinta components/FinanceScenes.tsx. El gráfico y las cuatro
 * tarjetas del Resumen siguen en `financeScene` (modulePanels.ts).
 *
 * Los rótulos son los de la app (copiados de sus pantallas el 2026-12-17); las
 * personas, las ventas y las cifras son inventadas. Ninguna es de un cliente.
 *
 * Reglas: venta (lo acordado) y cobro (lo que entró) no se mezclan; sin precios
 * de SellNode.
 *
 * Cuadra con el resto: $84,500 vendidos, $52,300 cobrados, $32,200 por cobrar
 * ($4,100 en mora, en 3 cuotas), salidas por $18,900, neto de $33,400.
 *   · Entradas por procesador: 28,400 + 12,900 + 7,300 + 3,700 = 52,300.
 *   · Salidas: nómina 9,800 + ADS 5,000 + comisiones 3,400 + gastos 700 = 18,900.
 *   · Nómina: 1,800 + 1,800 + 1,600 + 1,300 + 1,300 + 2,000 = 9,800.
 *   · Cartera: por vencer 26,300 + vencido 4,100 + sin cuota programada 1,800 = 32,200.
 *     Mora: 1,500 + 1,500 + 1,100 = 4,100.
 *   · Comisiones: closers 10 % y setters 3 % de lo vendido = 8,450 + 2,535 = 10,985.
 *     Lo liberado es ese 13 % de lo cobrado (6,799): 3,400 ya liquidados y
 *     3,399 por liquidar. Lo bloqueado es el 13 % de lo que falta cobrar (4,186).
 *     Por persona, total = liquidado + por liquidar + bloqueado.
 *   · Membresías: 150 + 99 + 72 + 30 = 351 al mes; 4,212 al año.
 */

/* ───────────── Finanzas ───────────── */

export const financeTabs = {
  /** El neto, acumulado día a día (entradas menos salidas de `financeScene`). Termina en 33,400. */
  netLabel: 'Neto · acumulado',
  whereFrom: {
    title: '¿De dónde vino la plata?',
    sub: 'Lo que entró, por procesador.',
    rows: [
      { label: 'Stripe', value: 28400 },
      { label: 'Otros (transferencia)', value: 12900 },
      { label: 'Hotmart', value: 7300 },
      { label: 'Whop', value: 3700 },
    ],
  },
  whereTo: {
    title: '¿En qué se fue la plata?',
    sub: 'Lo que salió, por tipo.',
    rows: [
      { label: 'Nómina', value: 9800 },
      { label: 'ADS', value: 5000 },
      { label: 'Comisiones', value: 3400 },
      { label: 'Gastos', value: 700 },
    ],
  },
  receivable: {
    title: 'Cartera por cobrar',
    sub: 'No depende del periodo elegido.',
    rows: [['Por vencer', '$26,300'], ['Ya vencido', '$4,100'], ['Sin cuota programada', '$1,800'], ['Total por cobrar', '$32,200']],
  },
  payable: {
    title: 'Cuentas por pagar',
    sub: 'Lo que debes hoy, sin importar cuándo se vendió.',
    rows: [['Comisiones listas para liquidar', '$3,399'], ['Membresías por cobrarse este mes', '$351'], ['Total por pagar hoy', '$3,750']],
    foot: 'Otros $4,186 de comisiones se liberarán cuando cobres las cuotas pendientes.',
  },

  movimientos: {
    filters: ['Todos', 'Entradas', 'Salidas'],
    headers: ['Fecha', 'Concepto', 'Descripción', 'Método', 'Monto', 'Conciliado'],
    rows: [
      { date: '14 nov', kind: 'Pagos de ventas', desc: 'Carla P. · Mentoría · cuota 1 de 2', method: 'Stripe', amount: 2000, ok: true },
      { date: '14 nov', kind: 'Comisiones', desc: 'Liquidación de Laura M.', method: 'Transferencia', amount: -1300, ok: true },
      { date: '13 nov', kind: 'Pagos de ventas', desc: 'Julián R. · Mentoría · pago único', method: 'Hotmart', amount: 3000, ok: false },
      { date: '12 nov', kind: 'Gastos', desc: 'Edición de video', method: 'Transferencia', amount: -450, ok: false },
      { date: '10 nov', kind: 'Nómina', desc: 'Pago de nómina · Laura M.', method: 'Transferencia', amount: -1800, ok: true },
      { date: '9 nov', kind: 'Pagos de ventas', desc: 'Paula N. · Programa · cuota 2 de 3', method: 'Whop', amount: 1200, ok: true },
      { date: '7 nov', kind: 'ADS', desc: 'Meta · Lanzamiento noviembre', method: 'Tarjeta ·· 4821', amount: -1288, ok: true },
      { date: '6 nov', kind: 'ADS', desc: 'Meta · Lanzamiento noviembre', method: 'Tarjeta ·· 4821', amount: -1832, ok: true },
      { date: '5 nov', kind: 'Gastos', desc: 'Diseño de landing', method: 'Tarjeta ·· 4821', amount: -250, ok: false },
    ],
    foot: 'Los últimos movimientos del periodo. Marca «Conciliado» cuando lo veas en el extracto del banco.',
  },

  gastos: {
    filters: ['Todos', 'Manuales', 'Membresías'],
    headers: ['Fecha', 'Concepto', 'Descripción', 'Método', 'Monto', 'Comprobante'],
    rows: [
      { date: '12 nov', kind: 'Manuales', concept: 'Producción', desc: 'Edición de video', method: 'Transferencia', amount: 450, proof: 'Ver' },
      { date: '5 nov', kind: 'Manuales', concept: 'Diseño', desc: 'Diseño de landing', method: 'Tarjeta ·· 4821', amount: 250, proof: 'Sin comprobante' },
      { date: '18 nov', kind: 'Membresías', concept: 'Herramientas', desc: 'Google Workspace', method: 'Tarjeta ·· 7310', amount: 72, proof: 'Programado' },
      { date: '20 nov', kind: 'Membresías', concept: 'Herramientas', desc: 'Zoom', method: 'Tarjeta ·· 4821', amount: 150, proof: 'Programado' },
    ],
    foot: 'Las membresías se registran solas el día de cobro.',
  },

  nomina: {
    kpis: [
      { label: 'Nómina del mes', value: 9800, fmt: 'usd', note: '6 personas' },
      { label: 'Pagadas en el mes', value: 9800, fmt: 'usd', note: 'al día' },
      { label: 'Comisiones por liquidar hoy', value: 3399, fmt: 'usd', note: 'ya cobradas al cliente' },
      { label: 'Bloqueadas hasta que el cliente pague', value: 4186, fmt: 'usd', note: 'de cuotas pendientes' },
    ],
    headers: ['Persona', 'Base fija', 'Saldo de comisiones hoy', 'Estado'],
    rows: [
      { name: 'Laura M.', role: 'Closer', base: 1800, balance: 1330 },
      { name: 'Andrés R.', role: 'Closer', base: 1800, balance: 850 },
      { name: 'Sofía T.', role: 'Closer', base: 1600, balance: 435 },
      { name: 'Camila V.', role: 'Setter', base: 1300, balance: 465 },
      { name: 'Mateo G.', role: 'Setter', base: 1300, balance: 319 },
      { name: 'Diana L.', role: 'Operaciones', base: 2000, balance: null },
    ] as { name: string; role: string; base: number; balance: number | null }[],
    status: 'Al día',
    total: 'Total',
  },

  membresias: {
    title: 'Membresías de herramientas',
    kpis: [
      { label: 'Gasto mensual', value: 351, fmt: 'usd', note: '4 herramientas' },
      { label: 'Proyección anual', value: 4212, fmt: 'usd', note: 'Si nada cambia' },
      { label: 'Más costosa', value: 150, fmt: 'usd', note: 'Zoom' },
      { label: 'Registrado este mes', value: 0, fmt: 'usd', note: '4 por registrar' },
    ],
    headers: ['Herramienta', 'Valor mensual', 'Día de cobro', 'Tarjeta', 'Próximo cobro', 'Estado'],
    rows: [
      { tool: 'Zoom', value: 150, day: 20, card: '·· 4821', next: '20 nov' },
      { tool: 'Funnelchat', value: 99, day: 25, card: '·· 4821', next: '25 nov' },
      { tool: 'Google Workspace', value: 72, day: 18, card: '·· 7310', next: '18 nov' },
      { tool: 'Canva', value: 30, day: 22, card: '·· 7310', next: '22 nov' },
    ],
    status: 'Activa',
    foot: 'Cada cobro se registra el día que toca y aparece en Movimientos y en Gastos.',
  },
}

/* ───────────── Cartera de Cobros ───────────── */

export type Debt = {
  id: string
  client: string
  closer: string
  total: number
  collected: number
  /** Cuotas pagadas / cuotas en total. */
  paid: number
  installments: number
  /** La próxima cuota (o la vencida): cuánto y cuándo. */
  next: number
  due: string
  /** Días de atraso de esa cuota; 0 si no venció. */
  late: number
}

export const cobrosScene = {
  title: 'Cartera de Cobros',
  sub: 'Control de cartera y salud financiera',
  tabs: ['Cartera', 'Cuotas', 'Reservas', 'Renovaciones'],
  tabNotes: {
    Reservas: 'Las ventas apartadas con un pago inicial, por convertir.',
    Renovaciones: 'Los programas que se renuevan, y cuándo.',
  } as Record<string, string>,
  tabNoteFoot: 'Esta pestaña no está en la vista de ejemplo. La vemos con tus datos en la llamada.',
  kpiLabels: ['Cobrado', 'Pendiente', 'En mora', 'Al día'],
  /** Totales del período antes de registrar pagos en esta vista. */
  base: { collected: 52300, pending: 32200, late: 4100, lateCount: 3 },
  headers: ['Cliente', 'Closer', 'Monto Total', 'Cobrado', 'Pendiente', 'Cuotas', 'Vencimiento', 'Días Atraso', 'Estado', 'Acciones'],
  debts: [
    { id: 'ramiro', client: 'Ramiro S.', closer: 'Sofía T.', total: 3300, collected: 1100, paid: 1, installments: 3, next: 1100, due: '20 oct', late: 25 },
    { id: 'diego', client: 'Diego F.', closer: 'Laura M.', total: 5000, collected: 2000, paid: 1, installments: 3, next: 1500, due: '28 oct', late: 17 },
    { id: 'lucia', client: 'Lucía B.', closer: 'Andrés R.', total: 4500, collected: 1500, paid: 1, installments: 3, next: 1500, due: '3 nov', late: 11 },
    { id: 'paula', client: 'Paula N.', closer: 'Andrés R.', total: 3600, collected: 2400, paid: 2, installments: 3, next: 1200, due: '9 dic', late: 0 },
    { id: 'carla', client: 'Carla P.', closer: 'Laura M.', total: 4000, collected: 2000, paid: 1, installments: 2, next: 2000, due: '14 dic', late: 0 },
  ] as Debt[],
  status: { ok: 'Al día', late: 'Vencido', critical: 'Crítico' },
  /** A partir de cuántos días de atraso es crítico. */
  criticalDays: 21,
  action: 'Registrar pago',
  /** En teléfono no cabe el rótulo entero. */
  actionShort: 'Cobrar',
  cuotaFilters: ['Pendientes y Vencidas', 'Pagadas', 'Todas'],
  cuotaHeaders: ['Cliente', 'Closer', 'Cuota', 'Monto', 'Vencimiento', 'Días Atraso', 'Estado', 'Acciones'],
  cuotaStatus: { pending: 'Pendiente', late: 'Vencida', paid: 'Pagada' },
  pay: {
    title: 'Registrar Pago de Cuota',
    amountLabel: 'Monto',
    dateLabel: 'Fecha de pago',
    date: 'Hoy · 14 nov 2026',
    methodLabel: 'Método de pago',
    methods: ['Stripe', 'Transferencia', 'Hotmart', 'Whop'],
    proofLabel: 'Comprobante (opcional)',
    proof: 'Subir imagen del comprobante',
    cancel: 'Cancelar',
    submit: 'Registrar pago',
    /** {amount}, {client} y {closer} se reemplazan. */
    done: 'Pago registrado: {amount} de {client}, y quedó liberada la comisión de su closer ({closer}) por esa cuota.',
  },
  foot: 'Toca «Registrar pago» en una cuota vencida para ver cómo cambia la cartera.',
}

/* ───────────── Comisiones ───────────── */

export type CommissionPerson = { name: string; role: 'Closer' | 'Setter'; sales: number; total: number; settled: number; payable: number; blocked: number }

export const comisionesScene = {
  title: 'Comisiones',
  sub: 'Lo ganado, lo liquidado y lo bloqueado de cada persona',
  tabs: ['Resumen', 'Liquidaciones', 'Equipo'],
  kpiLabels: ['Total ganado', 'Ya liquidado', 'Por liquidar', 'Bloqueado'],
  kpiNotes: ['10 % closers · 3 % setters, de lo vendido', 'pagado al equipo', 'ya cobrado al cliente', 'hasta que el cliente pague'],
  people: [
    { name: 'Laura M.', role: 'Closer', sales: 12, total: 4300, settled: 1300, payable: 1330, blocked: 1670 },
    { name: 'Andrés R.', role: 'Closer', sales: 8, total: 2750, settled: 900, payable: 850, blocked: 1000 },
    { name: 'Camila V.', role: 'Setter', sales: 15, total: 1584, settled: 480, payable: 465, blocked: 639 },
    { name: 'Sofía T.', role: 'Closer', sales: 4, total: 1400, settled: 420, payable: 435, blocked: 545 },
    { name: 'Mateo G.', role: 'Setter', sales: 9, total: 951, settled: 300, payable: 319, blocked: 332 },
  ] as CommissionPerson[],
  byPersonTitle: 'Comisiones por persona',
  byPersonSub: 'Ordenados por comisión total',
  headers: ['Persona', 'Ventas', 'Total ganado', 'Ya liquidado', 'Por liquidar', 'Bloqueado', 'Acciones'],
  action: 'Liquidar',
  settledMark: 'Liquidado',
  total: 'Total',
  historyTitle: 'Historial de liquidaciones',
  history: [
    { person: 'Laura M.', period: '1–14 nov', amount: 1300, paidOn: 'Pagada el 14 nov' },
    { person: 'Andrés R.', period: '1–14 nov', amount: 900, paidOn: 'Pagada el 14 nov' },
    { person: 'Camila V.', period: '1–14 nov', amount: 480, paidOn: 'Pagada el 14 nov' },
  ],
  settle: {
    title: 'Confirmar Liquidación',
    lines: ['Monto liquidable', 'Descuento de saldo adeudado', 'Pago neto'],
    proofLabel: 'Comprobante (opcional)',
    proof: 'Subir imagen del comprobante',
    cancel: 'Cancelar',
    submit: 'Confirmar liquidación',
    paidOn: 'Pagada hoy',
    /** {amount} y {person} se reemplazan. */
    done: 'Liquidación de {amount} registrada para {person}: queda en el historial, con su PDF.',
  },
  legend: ['Ya liquidado', 'Por pagar', 'Bloqueado'],
  foot: 'Lo bloqueado se libera solo, cuota por cuota, cuando el cliente paga.',
}
