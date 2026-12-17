/**
 * Datos de los paneles dibujados de los módulos de captación (anuncios,
 * webinars, formularios y Calend-Fy), mientras no haya capturas de la app.
 *
 * ⚠️ Cuadran con el resto de la página, como pide la guía de marca para los
 * datos de demostración (mismo período, misma operación, «Academia Norte»):
 *   - El embudo Webinar del recorrido y de Jarvis tiene 11 ventas y $24,900
 *     cobrados. Acá son las mismas 11 ventas y los mismos $24,900, repartidos
 *     por anuncio, y el lanzamiento es ese mismo embudo.
 *   - Inversión 5.000 → 1.042 registros → CPL 4,80 → 316 calificados.
 *   - Carla P. (la venta del recorrido) llegó del anuncio «Escalar sin caos».
 * Si cambias una cifra, cambia las que dependen de ella.
 *
 * Todos los nombres son inventados. Nunca poner datos de un cliente real.
 */

export const periodLabel = '1 al 14 de nov'

/** Anuncios y tracking: la tabla de anuncios, medida por registros y por cobro. */
export const adsPanel = {
  title: 'Anuncios',
  url: 'app.sell-node.com/atribucion/anuncios',
  measureLabel: 'Medir por',
  measures: ['Registros', 'Ventas'],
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
  url: 'app.sell-node.com/marketing/webinars',
  tabs: ['Resumen', 'Tablero', 'Por página', 'Informe'],
  activeTab: 'Tablero',
  kpis: [
    { label: 'Inversión', value: '$5,000', note: '83% del presupuesto' },
    { label: 'Registros', value: '1,042', note: 'de 1,019 personas' },
    { label: 'CPL', value: '$4.80', note: 'objetivo $5.00', good: true },
    { label: 'Calificados', value: '316', note: '30% · $15.82 c/u' },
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
    { label: 'Vendido', value: '$33,000' },
    { label: 'Cobrado', value: '$24,900' },
    { label: 'Cobrado por cada dólar invertido', value: '$4.98' },
  ],
}

/** Formularios: un registro, con su anuncio, su nivel y lo que se le avisó a Meta. */
export const formPanel = {
  title: 'Respuesta del formulario',
  url: 'app.sell-node.com/marketing/formularios',
  person: 'Carla P.',
  when: 'Se registró el 3 de nov · 8:12 p. m.',
  origin: [
    { label: 'Anuncio', value: 'Escalar sin caos · Video 03' },
    { label: 'Página', value: 'Escalar sin caos' },
  ],
  levelLabel: 'Calificación',
  level: 'Calificado',
  levelNote: '82 puntos: factura más de USD 10.000 al mes y tiene equipo',
  stepsLabel: 'Lo que pasó después',
  steps: [
    { label: 'Terminó la encuesta', done: true },
    { label: 'Entró al grupo de WhatsApp', done: true },
    { label: 'Agendó una llamada', done: true },
  ],
  metaLabel: 'Avisado a Meta',
  metaEvents: ['Registro', 'Calificado', 'Agenda', 'Compra'],
}

/** Calend-Fy: los tipos de evento y el reparto entre closers. */
export const calendarPanel = {
  title: 'Calend-Fy',
  url: 'app.sell-node.com/calenfy',
  eventsLabel: 'Tipos de evento',
  events: [
    { name: 'Llamada de diagnóstico', meta: '45 min · Google Meet · embudo Webinar', tag: 'En equipo · equitativo' },
    { name: 'Llamada de seguimiento', meta: '30 min · Google Meet', tag: 'Individual' },
    { name: 'Diagnóstico VIP', meta: '60 min · Google Meet · tope 3 al día', tag: 'En equipo · disponibilidad' },
  ],
  assignLabel: 'Reparto equitativo de esta semana',
  assign: [
    { name: 'Laura M.', value: 14 },
    { name: 'Julián S.', value: 13 },
    { name: 'Andrés R.', value: 13 },
  ],
}
