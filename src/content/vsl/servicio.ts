/**
 * Datos de la vista «Entrega de servicio» del estudio del VSL
 * (components/vsl/servicio.tsx): cómo avanza cada alumno de los programas
 * vendidos, del lado del client success.
 *
 * Todo es de demostración: alumnos, mentores, encuestas y testimonios
 * inventados, con nombre e inicial. Ningún dato es de un cliente.
 *
 * Cuadra con el resto de las escenas:
 *   · Los 3 pagos en mora son las 3 cuotas vencidas de Cobros: Ramiro S.
 *     (25 días), Diego F. (17) y Lucía B. (11), por $4,100.
 *   · Carla P. es la venta del recorrido: Mentoría 12 semanas, recién empieza.
 *     Paula N. y Julián R. también aparecen en Finanzas.
 *   · Salud: 46 alumnos en curso = 40 al día + 4 en riesgo + 2 críticos.
 *   · Programas: Mentoría 12 semanas (12 sesiones) y Programa 6 meses (24 sesiones).
 */

export type Health = 'ok' | 'risk' | 'critical'

export type Student = {
  id: string
  name: string
  program: string
  mentor: string
  health: Health
  next: string
  /** Última encuesta de sesión, de 0 a 10; null si todavía no hay. */
  survey: number | null
  /** Las encuestas de sus últimas sesiones, de la más vieja a la más nueva. */
  surveys: number[]
  pay: { late: number } | { paid: 'Al día' | 'Pagado' }
  sold: number
  delivered: number
  noShows: number
  /** Promedio del checklist del mentor, en %. */
  checklist: number
  lastSurvey: { date: string; comment: string } | null
  tasks: { title: string; due: string; late: boolean }[]
  /** Por qué está en este estado, en una línea. */
  why: string
}

export const servicioView = {
  title: 'Entrega de servicio',
  sub: 'Cómo avanza cada alumno, sesión por sesión',
  period: 'Hoy · lun 16 nov',
  tabs: ['Alumnos', 'Sesiones', 'Testimonios'],

  kpis: [
    { label: 'Alumnos en curso', value: 46, fmt: 'int', note: '2 programas activos' },
    { label: 'Sesiones esta semana', value: 18, fmt: 'int', note: '2 hoy · 16 más hasta el domingo' },
    { label: 'Tareas vencidas', value: 8, fmt: 'int', note: 'de 5 alumnos', bad: true },
    { label: 'En riesgo o críticos', value: 6, fmt: 'int', note: '4 en riesgo · 2 críticos', bad: true },
    { label: 'Pagos en mora', value: 3, fmt: 'int', note: '$4,100 · los ves en Cobros', bad: true },
  ],

  health: {
    title: 'Salud de los alumnos',
    sub: 'Se calcula sola con la asistencia, las tareas, las encuestas y los pagos.',
    labels: { ok: 'Al día', risk: 'En riesgo', critical: 'Crítico' } as Record<Health, string>,
    counts: { ok: 40, risk: 4, critical: 2 } as Record<Health, number>,
    all: 'Todos',
  },
  headers: ['Alumno', 'Programa', 'Avance', 'Próxima sesión', 'Última encuesta', 'Pago', 'Estado'],
  hint: 'Toca un alumno para ver su ficha.',
  showing: 'Mostrando los alumnos que más atención piden, y algunos al día.',
  lateLabel: (days: number) => `En mora · ${days} días`,

  students: [
    {
      id: 'ramiro', name: 'Ramiro S.', program: 'Programa 6 meses', mentor: 'Valeria Q.', health: 'critical', next: 'Sin agendar', survey: 5, surveys: [8, 7, 7, 5],
      pay: { late: 25 }, sold: 24, delivered: 5, noShows: 2, checklist: 61,
      lastSurvey: { date: '6 nov', comment: 'No me dio el tiempo para hacer las tareas.' },
      tasks: [
        { title: 'Grabar el guion de su primer anuncio', due: '4 nov', late: true },
        { title: 'Cargar su oferta en la plantilla', due: '9 nov', late: true },
      ],
      why: 'Faltó a 2 sesiones, no agenda la próxima y tiene una cuota vencida.',
    },
    {
      id: 'martin', name: 'Martín E.', program: 'Programa 6 meses', mentor: 'Gonzalo P.', health: 'critical', next: 'Sin agendar', survey: 4, surveys: [7, 6, 4],
      pay: { paid: 'Al día' }, sold: 24, delivered: 4, noShows: 2, checklist: 58,
      lastSurvey: { date: '10 nov', comment: 'Siento que voy atrasado respecto del grupo.' },
      tasks: [
        { title: 'Definir su avatar con la plantilla', due: '8 nov', late: true },
        { title: 'Primer borrador del webinar', due: '13 nov', late: true },
      ],
      why: 'Dos sesiones sin asistir y la última encuesta en 4.',
    },
    {
      id: 'diego', name: 'Diego F.', program: 'Mentoría 12 semanas', mentor: 'Valeria Q.', health: 'risk', next: 'jue 19 nov · 10:00', survey: 6, surveys: [8, 8, 7, 6],
      pay: { late: 17 }, sold: 12, delivered: 4, noShows: 1, checklist: 72,
      lastSurvey: { date: '12 nov', comment: 'Buena sesión, pero necesito más ejemplos de mi nicho.' },
      tasks: [
        { title: 'Armar el guion de llamada de diagnóstico', due: '10 nov', late: true },
        { title: 'Revisar 3 llamadas grabadas con su closer', due: '18 nov', late: false },
        { title: 'Subir su embudo al tablero', due: '21 nov', late: false },
      ],
      why: 'Encuesta a la baja, una tarea vencida y una cuota vencida.',
    },
    {
      id: 'lucia', name: 'Lucía B.', program: 'Mentoría 12 semanas', mentor: 'Gonzalo P.', health: 'risk', next: 'lun 16 nov · 16:00', survey: 7, surveys: [7, 8, 7, 7],
      pay: { late: 11 }, sold: 12, delivered: 5, noShows: 0, checklist: 80,
      lastSurvey: { date: '9 nov', comment: 'Me ordené mucho con el plan de la semana.' },
      tasks: [{ title: 'Plan de contenido de 30 días', due: '20 nov', late: false }],
      why: 'Va bien en las sesiones; la cuota 2 lleva 11 días vencida.',
    },
    {
      id: 'renata', name: 'Renata O.', program: 'Mentoría 12 semanas', mentor: 'Valeria Q.', health: 'risk', next: 'mié 18 nov · 11:30', survey: 6, surveys: [9, 9, 8, 7, 6],
      pay: { paid: 'Al día' }, sold: 12, delivered: 6, noShows: 0, checklist: 70,
      lastSurvey: { date: '11 nov', comment: 'Me cuesta aplicar lo de la sesión con mi equipo.' },
      tasks: [
        { title: 'Guion de su VSL', due: '7 nov', late: true },
        { title: 'Ajustar la página de registro', due: '12 nov', late: true },
      ],
      why: 'Dos tareas vencidas y la encuesta bajó de 9 a 6.',
    },
    {
      id: 'joaquin', name: 'Joaquín H.', program: 'Programa 6 meses', mentor: 'Gonzalo P.', health: 'risk', next: 'vie 20 nov · 9:00', survey: 7, surveys: [8, 7, 8, 7],
      pay: { paid: 'Al día' }, sold: 24, delivered: 7, noShows: 1, checklist: 74,
      lastSurvey: { date: '13 nov', comment: 'Bien, aunque la sesión se sintió corta.' },
      tasks: [{ title: 'Calendario de su lanzamiento', due: '11 nov', late: true }],
      why: 'Una tarea vencida y una inasistencia este mes.',
    },
    {
      id: 'carla', name: 'Carla P.', program: 'Mentoría 12 semanas', mentor: 'Valeria Q.', health: 'ok', next: 'lun 16 nov · 10:15', survey: null, surveys: [],
      pay: { paid: 'Al día' }, sold: 12, delivered: 1, noShows: 0, checklist: 100,
      lastSurvey: null,
      tasks: [{ title: 'Completar el formulario de bienvenida', due: '16 nov', late: false }],
      why: 'Recién empieza: sesión de bienvenida hecha.',
    },
    {
      id: 'paula', name: 'Paula N.', program: 'Programa 6 meses', mentor: 'Gonzalo P.', health: 'ok', next: 'mar 17 nov · 18:00', survey: 9, surveys: [9, 8, 9, 9, 9],
      pay: { paid: 'Al día' }, sold: 24, delivered: 16, noShows: 0, checklist: 92,
      lastSurvey: { date: '10 nov', comment: 'Ya tengo a mi primer closer trabajando.' },
      tasks: [{ title: 'Revisar métricas del mes con su equipo', due: '19 nov', late: false }],
      why: 'Al día en sesiones, tareas y pagos.',
    },
    {
      id: 'julian', name: 'Julián R.', program: 'Mentoría 12 semanas', mentor: 'Valeria Q.', health: 'ok', next: 'mié 18 nov · 17:00', survey: 10, surveys: [9, 10, 9, 10, 10],
      pay: { paid: 'Pagado' }, sold: 12, delivered: 9, noShows: 0, checklist: 96,
      lastSurvey: { date: '12 nov', comment: 'La mejor sesión hasta ahora.' },
      tasks: [],
      why: 'Al día en sesiones, tareas y pagos.',
    },
    {
      id: 'valentina', name: 'Valentina C.', program: 'Mentoría 12 semanas', mentor: 'Gonzalo P.', health: 'ok', next: 'jue 19 nov · 15:00', survey: 9, surveys: [9, 9, 10, 9, 9],
      pay: { paid: 'Pagado' }, sold: 12, delivered: 11, noShows: 0, checklist: 94,
      lastSurvey: { date: '12 nov', comment: 'Me llevo un proceso que ya funciona sin mí.' },
      tasks: [],
      why: 'Le queda una sesión: es buen momento para pedirle un testimonio.',
    },
  ] as Student[],

  detail: {
    sessionsTitle: 'Sesiones vendidas contra entregadas',
    sold: 'Vendidas',
    delivered: 'Entregadas',
    pending: 'Por entregar',
    noShows: 'Inasistencias',
    mentor: 'Mentor',
    checklist: 'Checklist del mentor',
    checklistNote: 'promedio de sus sesiones',
    survey: 'Última encuesta de sesión',
    surveysTitle: 'Encuestas de sus últimas sesiones',
    noSurvey: 'Todavía sin encuestas: la primera llega después de la sesión 2.',
    tasks: 'Tareas pendientes',
    noTasks: 'Sin tareas pendientes.',
    lateTask: 'Vencida',
    dueTask: 'Vence',
    payment: 'Pago',
    why: 'Por qué está así',
    close: 'Cerrar',
  },

  sesiones: {
    title: 'Sesiones vendidas contra entregadas',
    sub: 'Por programa: lo que prometiste en la venta y lo que ya entregaste.',
    programs: [
      { name: 'Mentoría 12 semanas', students: 28, sold: 336, delivered: 188, scheduled: 11, noShows: 9 },
      { name: 'Programa 6 meses', students: 18, sold: 432, delivered: 151, scheduled: 7, noShows: 12 },
    ],
    headers: ['Programa', 'Alumnos', 'Vendidas', 'Entregadas', 'Agendadas esta semana', 'Inasistencias', 'Por entregar'],
    recentTitle: 'Últimas sesiones entregadas',
    recentSub: 'Cada una con el checklist del mentor y la encuesta del alumno.',
    recent: [
      { day: 'vie 13', student: 'Joaquín H.', kind: 'Sesión 7 · Programa', mentor: 'Gonzalo P.', state: 'Hecha', checklist: 74, survey: 7 },
      { day: 'vie 13', student: 'Martín E.', kind: 'Sesión 5 · Programa', mentor: 'Gonzalo P.', state: 'No asistió', checklist: null, survey: null },
      { day: 'jue 12', student: 'Julián R.', kind: 'Sesión 9 · Mentoría', mentor: 'Valeria Q.', state: 'Hecha', checklist: 96, survey: 10 },
      { day: 'jue 12', student: 'Diego F.', kind: 'Sesión 4 · Mentoría', mentor: 'Valeria Q.', state: 'Hecha', checklist: 72, survey: 6 },
      { day: 'jue 12', student: 'Valentina C.', kind: 'Sesión 11 · Mentoría', mentor: 'Gonzalo P.', state: 'Hecha', checklist: 94, survey: 9 },
      { day: 'mié 11', student: 'Renata O.', kind: 'Sesión 6 · Mentoría', mentor: 'Valeria Q.', state: 'Hecha', checklist: 70, survey: 6 },
    ] as { day: string; student: string; kind: string; mentor: string; state: 'Hecha' | 'No asistió'; checklist: number | null; survey: number | null }[],
    recentHeaders: ['Día', 'Alumno', 'Sesión', 'Mentor', 'Estado', 'Checklist', 'Encuesta'],
    mentorsTitle: 'Por mentor',
    mentorHeaders: ['Mentor', 'Alumnos', 'Sesiones esta semana', 'Checklist promedio', 'Encuesta promedio'],
    mentors: [
      { name: 'Valeria Q.', students: 24, sessions: 10, checklist: 88, survey: 8.8 },
      { name: 'Gonzalo P.', students: 22, sessions: 8, checklist: 84, survey: 8.6 },
    ],
    foot: 'Cada sesión cierra con el checklist del mentor y una encuesta corta al alumno.',
  },

  testimonios: {
    title: 'Testimonios',
    sub: 'Lo que dicen tus alumnos al cerrar una etapa. Solo usas los que te autorizaron.',
    filters: ['Autorizados para usar', 'Por pedir autorización', 'Todos'],
    authorized: 'Autorizado para usar',
    pending: 'Por pedir autorización',
    kpis: [
      { label: 'Testimonios recibidos', value: 14, fmt: 'int', note: 'este trimestre' },
      { label: 'Autorizados para usar', value: 9, fmt: 'int', note: 'con permiso firmado', good: true },
      { label: 'Encuesta promedio', value: '8.7', note: 'de 10, en 212 sesiones' },
    ],
    items: [
      { name: 'Valentina C.', program: 'Mentoría 12 semanas', date: '12 nov', score: 10, ok: true, quote: 'Entré sin saber cuánto vendía de verdad. Hoy veo cada número y mi equipo trabaja con un proceso claro.', format: 'Video · 1:12' },
      { name: 'Paula N.', program: 'Programa 6 meses', date: '10 nov', score: 9, ok: true, quote: 'Contraté a mi primer closer y ya no hago todas las llamadas yo. Recuperé mis tardes.', format: 'Texto' },
      { name: 'Julián R.', program: 'Mentoría 12 semanas', date: '5 nov', score: 10, ok: true, quote: 'Las sesiones van al grano. Cada semana salgo con una tarea concreta y la cumplo.', format: 'Video · 0:48' },
      { name: 'Andrea G.', program: 'Programa 6 meses', date: '29 oct', score: 9, ok: true, quote: 'Lo que más valoro es el acompañamiento: siempre sé qué sigue.', format: 'Texto' },
      { name: 'Natalia F.', program: 'Mentoría 12 semanas', date: '24 oct', score: 10, ok: true, quote: 'Por fin sé qué anuncio me trae clientes que pagan. Dejé de adivinar.', format: 'Video · 0:55' },
      { name: 'Ignacio M.', program: 'Programa 6 meses', date: '17 oct', score: 9, ok: true, quote: 'Mi equipo de ventas ya no depende de mí para cerrar. Eso no tiene precio.', format: 'Texto' },
      { name: 'Lucía B.', program: 'Mentoría 12 semanas', date: '9 nov', score: 8, ok: false, quote: 'Me ordené mucho con el plan semanal; ahora sé en qué poner mi tiempo.', format: 'Texto' },
    ],
    useAction: 'Copiar',
    askAction: 'Pedir permiso',
    copied: 'Copiado',
    sent: 'Enviado',
    foot: 'Testimonios de ejemplo. El permiso queda guardado junto al testimonio.',
  },
}
