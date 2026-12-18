/**
 * Estudio del VSL → «webinar-leads»: todos los leads del lanzamiento con su
 * calificación y, en «Rescate», los que asistieron y no compraron, en orden de
 * prioridad y repartidos entre los setters. Lo pinta
 * components/vsl/webinar-leads.tsx.
 *
 * Personas y cifras inventadas, del mismo lanzamiento de Webinars, Atribución y
 * el recorrido (content/modulePanels.ts, content/adsPanels.ts, content/vsl/recorrido.ts):
 *   · 1,042 registros: 316 calificados, 512 por madurar, 142 descartados.
 *   · Asistieron a alguna clase 486; agendaron 58; ventas 11 a $3,000.
 *   · En rescate 64 = 41 por contactar + 14 contactados + 6 agendaron + 3 compraron.
 *     Rescatados (agendaron después del contacto) = 6 + 3 = 9.
 *   · Las 3 ventas de rescate son compradores de `webinarScene.resultados` del
 *     sáb 14 nov: Lucía H. (clases 2 y 4), Esteban B. (1 a 3, no vio la oferta) y
 *     Marina V. (solo la 4). 3 × $3,000 = $9,000, parte de los $33,000 del lanzamiento.
 *   · Carolina R. y Julián M. compraron el vie 13 sin pasar por el rescate.
 * La tabla muestra una muestra de filas; las cifras de arriba son del lanzamiento entero.
 */

export type LeadLevel = 'Calificado' | 'Por madurar' | 'Descartado'
export type RescueStatus = 'Por contactar' | 'Contactado' | 'Agendó' | 'Compró'

export type Lead = {
  name: string
  when: string
  level: LeadLevel
  score: number
  classes: number[]
  booked: boolean
  ad: string
  state: 'Compró' | 'En rescate' | null
}

export type RescueLead = {
  id: string
  name: string
  score: number
  ad: string
  classes: number[]
  reason: string
  setter: string
  last: string
  status: RescueStatus
}

export const leadsView = {
  title: 'Lanzamiento | Noviembre',
  status: 'En evento',
  date: '10–13 nov 2026 · 19:00',
  intro: 'Leads del lanzamiento',
  introNote: 'Cada uno con su calificación, lo que vio en vivo y si agendó.',
  tabs: ['Leads', 'Rescate'],
  ticket: 3000,
  totals: { leads: 1042, qualified: 316, maturing: 512, discarded: 142, sales: 11 },
  kpiLabels: { leads: 'Leads', qualified: 'Calificados', rescue: 'En rescate', rescued: 'Rescatados', rescueSales: 'Ventas de rescate' },

  list: {
    title: 'Todos los leads',
    sub: 'Ordenados por puntaje. Mostrando 12 de 1,042.',
    filters: ['Todos', 'Calificados', 'Por madurar', 'Descartados'],
    headers: ['Lead', 'Calificación', 'Clases en vivo', 'Agendó', 'Anuncio de origen', 'Estado'],
    yes: 'Sí',
    no: 'No',
    rows: [
      { name: 'Lucía H.', when: 'Registro 5 nov', level: 'Calificado', score: 88, classes: [2, 4], booked: true, ad: 'Escalar sin caos', state: 'Compró' },
      { name: 'Carolina R.', when: 'Registro 3 nov', level: 'Calificado', score: 86, classes: [1, 2, 3, 4], booked: true, ad: 'Escalar sin caos', state: 'Compró' },
      { name: 'Ricardo P.', when: 'Registro 6 nov', level: 'Calificado', score: 85, classes: [1, 2, 3, 4], booked: true, ad: 'Escalar sin caos', state: 'En rescate' },
      { name: 'Julián M.', when: 'Registro 2 nov', level: 'Calificado', score: 84, classes: [1, 2, 3, 4], booked: true, ad: 'Escalar sin caos', state: 'Compró' },
      { name: 'Natalia G.', when: 'Registro 4 nov', level: 'Calificado', score: 83, classes: [1, 3, 4], booked: true, ad: 'Tu primer equipo', state: 'En rescate' },
      { name: 'Esteban B.', when: 'Registro 4 nov', level: 'Calificado', score: 81, classes: [1, 2, 3], booked: true, ad: 'Tu primer equipo', state: 'Compró' },
      { name: 'Sergio D.', when: 'Registro 6 nov', level: 'Calificado', score: 79, classes: [1, 2, 4], booked: false, ad: 'Del Excel al control', state: 'En rescate' },
      { name: 'Diana C.', when: 'Registro 5 nov', level: 'Por madurar', score: 58, classes: [1], booked: false, ad: 'Del Excel al control', state: null },
      { name: 'Rodrigo A.', when: 'Registro 6 nov', level: 'Por madurar', score: 52, classes: [1, 2], booked: false, ad: 'Caso real', state: null },
      { name: 'Fernanda L.', when: 'Registro 7 nov', level: 'Por madurar', score: 46, classes: [], booked: false, ad: 'Tu primer equipo', state: null },
      { name: 'Óscar T.', when: 'Registro 3 nov', level: 'Descartado', score: 28, classes: [1], booked: false, ad: 'Caso real', state: null },
      { name: 'Pilar E.', when: 'Registro 8 nov', level: 'Descartado', score: 22, classes: [], booked: false, ad: 'Sin anuncio identificado', state: null },
    ] as Lead[],
    foot: 'La calificación sale del formulario de registro; las clases, de la asistencia en vivo.',
  },

  rescue: {
    sub: 'Asistieron a las clases y no compraron: primero los de mejor puntaje y más clases vistas.',
    banner: 'Entran solos a esta lista: quien vio la oferta y no agendó, quien agendó y no llegó a la llamada, y quien no alcanzó a ver la oferta.',
    stages: ['Por contactar', 'Contactado', 'Agendó', 'Compró'] as RescueStatus[],
    /** Cuántos hay en cada estado en todo el lanzamiento (64). */
    base: { 'Por contactar': 41, Contactado: 14, 'Agendó': 6, 'Compró': 3 } as Record<RescueStatus, number>,
    setterLabel: 'Setter',
    setters: ['Todos', 'Camila V.', 'Mateo G.'],
    headers: ['Lead', 'Clases en vivo', 'Por qué está aquí', 'Setter', 'Último contacto', 'Estado'],
    advance: 'Toca el estado para avanzarlo.',
    rows: [
      { id: 'lucia', name: 'Lucía H.', score: 88, ad: 'Escalar sin caos', classes: [2, 4], reason: 'Vio la oferta y no agendó', setter: 'Camila V.', last: 'sáb 14 · WhatsApp', status: 'Compró' },
      { id: 'ricardo', name: 'Ricardo P.', score: 85, ad: 'Escalar sin caos', classes: [1, 2, 3, 4], reason: 'Vio la oferta y no agendó', setter: 'Camila V.', last: 'sáb 14 · Llamada', status: 'Agendó' },
      { id: 'natalia', name: 'Natalia G.', score: 83, ad: 'Tu primer equipo', classes: [1, 3, 4], reason: 'Agendó y no llegó a la llamada', setter: 'Mateo G.', last: 'dom 15 · WhatsApp', status: 'Contactado' },
      { id: 'esteban', name: 'Esteban B.', score: 81, ad: 'Tu primer equipo', classes: [1, 2, 3], reason: 'No alcanzó a ver la oferta', setter: 'Mateo G.', last: 'sáb 14 · WhatsApp', status: 'Compró' },
      { id: 'sergio', name: 'Sergio D.', score: 79, ad: 'Del Excel al control', classes: [1, 2, 4], reason: 'Vio la oferta y no agendó', setter: 'Camila V.', last: '—', status: 'Por contactar' },
      { id: 'marina', name: 'Marina V.', score: 77, ad: 'Tu primer equipo', classes: [4], reason: 'Vio la oferta y no agendó', setter: 'Camila V.', last: 'sáb 14 · Correo', status: 'Compró' },
      { id: 'andrea', name: 'Andrea Q.', score: 76, ad: 'Escalar sin caos', classes: [2, 3, 4], reason: 'Llamada sin cierre', setter: 'Mateo G.', last: 'dom 15 · Llamada', status: 'Agendó' },
      { id: 'felipe', name: 'Felipe O.', score: 74, ad: 'Tu primer equipo', classes: [1, 2], reason: 'No alcanzó a ver la oferta', setter: 'Mateo G.', last: '—', status: 'Por contactar' },
      { id: 'gabriela', name: 'Gabriela N.', score: 72, ad: 'Del Excel al control', classes: [1, 4], reason: 'Vio la oferta y no agendó', setter: 'Camila V.', last: 'dom 15 · WhatsApp', status: 'Contactado' },
      { id: 'hector', name: 'Héctor M.', score: 70, ad: 'Caso real', classes: [3, 4], reason: 'Agendó y no llegó a la llamada', setter: 'Mateo G.', last: '—', status: 'Por contactar' },
    ] as RescueLead[],
    /** Lo que pasa en el recorrido guiado: Sergio D. avanza dos estados. */
    guideRow: 'sergio',
    guideLast: 'hoy · WhatsApp',
  },
}
