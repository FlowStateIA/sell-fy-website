/**
 * Datos de las vistas navegables de «Ventas HT»: las pestañas que faltaban del
 * editor de Calend-Fy, y las pantallas Llamadas, Auditorías y Equipo. Los pinta
 * components/SalesScenes.tsx.
 *
 * Los rótulos son los de la app (se copiaron de sus pantallas el 2026-12-17);
 * las personas, las llamadas y las cifras son inventadas. Ninguna es de un
 * cliente.
 *
 * Cuadra con las demás escenas y con lo que responde Jarvis: 128 agendas, 96
 * llamadas realizadas (75 % de show up), 24 ventas (25 % de cierre), $84,500
 * vendidos y $52,300 cobrados.
 *   · Llamadas: empieza con 95 clasificadas (23 ventas + 41 seguimientos + 31
 *     ventas perdidas) y una pendiente, la de Carla P. Al marcarla como venta
 *     quedan las 96 y las 24.
 *   · Equipo, closers: agendas 52+44+32 = 128; asistencias 41+33+22 = 96;
 *     ventas 12+8+4 = 24; ingresos 43,000+27,500+14,000 = 84,500; cobrado
 *     27,100+16,700+8,500 = 52,300.
 *   · Equipo, setters: agendas 71+57 = 128; asistencias 55+41 = 96; ventas 15+9 = 24.
 *   · Motivos de venta perdida: 12+9+6+4 = 31.
 *
 * Reglas: voz de tú; las auditorías hablan de la llamada, no juzgan a la
 * persona; venta (lo acordado) y cobro (lo que entró) no se mezclan.
 */

/* ───────────── Calend-Fy: las pestañas del editor del evento ───────────── */

export const agendaTabs = {
  team: {
    title: 'Equipo y reparto',
    sub: 'Quién atiende este evento y cómo se reparten las llamadas.',
    ruleLabel: 'Regla de reparto',
    rules: [
      { id: 'disponibilidad', label: 'Por disponibilidad', note: 'Le toca a quien esté libre. Desempata por prioridad y por quién lleva más tiempo sin recibir.' },
      { id: 'equitativo', label: 'Equitativo', note: 'Nadie se adelanta más de 3 llamadas a los demás.' },
    ],
    headers: ['Closer', 'Prioridad', 'Tope diario', 'Esta semana'],
    closers: [
      { name: 'Laura M.', priority: 'Alta', cap: '6 llamadas', week: { disponibilidad: 14, equitativo: 11 } },
      { name: 'Andrés R.', priority: 'Media', cap: '5 llamadas', week: { disponibilidad: 10, equitativo: 10 } },
      { name: 'Sofía T.', priority: 'Media', cap: '5 llamadas', week: { disponibilidad: 6, equitativo: 9 } },
    ],
    whyTitle: 'Por qué le tocó a Laura M.',
    why: {
      disponibilidad: 'Carla P. eligió el viernes a las 10:15. A esa hora estaban libres Laura M. y Sofía T.; Laura M. tiene prioridad alta.',
      equitativo: 'Carla P. eligió el viernes a las 10:15. Laura M. y Sofía T. estaban libres y ninguna llevaba 3 llamadas de ventaja; le tocó a quien llevaba más tiempo sin recibir.',
    },
    foot: 'Un cliente que vuelve se queda con su closer, también al reprogramar.',
  },
  form: {
    title: 'Formulario',
    sub: 'Lo que le preguntas al lead antes de confirmar la hora.',
    questions: [
      { q: 'Nombre y WhatsApp', kind: 'Obligatoria' },
      { q: '¿A qué te dedicas?', kind: 'Obligatoria' },
      { q: '¿Cuánto facturas al mes?', kind: 'Opción única' },
      { q: '¿Qué quieres resolver en la llamada?', kind: 'Texto libre' },
    ],
    foot: 'Las respuestas llegan a la agenda, junto con el embudo, el setter y las UTM.',
  },
  notices: {
    title: 'Avisos',
    sub: 'Lo que recibe cada quien, sin que nadie lo mande a mano.',
    groups: [
      {
        who: 'Al lead',
        items: [
          { label: 'Confirmación', note: 'Por WhatsApp y correo, al agendar' },
          { label: 'Recordatorio 24 h antes', note: 'Con el enlace para cambiar la hora o cancelar' },
          { label: 'Recordatorio 1 h antes', note: 'Con el enlace de Google Meet' },
        ],
      },
      {
        who: 'Al equipo',
        items: [
          { label: 'Aviso al closer', note: 'En la app, y por WhatsApp o correo' },
          { label: 'Aviso al setter', note: 'Cuando su lead agenda, cambia la hora o cancela' },
        ],
      },
    ],
    on: 'Encendido',
  },
  share: {
    title: 'Compartir',
    sub: 'La página de reserva y un enlace por cada setter.',
    publicLabel: 'Página pública',
    publicUrl: 'app.sell-node.com/r/academia-norte/llamada-diagnostico',
    setterLabel: 'Enlace por setter',
    setters: [
      { name: 'Camila V.', url: '…/llamada-diagnostico?s=camila' },
      { name: 'Mateo G.', url: '…/llamada-diagnostico?s=mateo' },
    ],
    copy: 'Copiar',
    copied: 'Copiado',
    foot: 'La agenda que entra por el enlace de un setter queda a su nombre.',
  },
}

/* ───────────── Llamadas ───────────── */

export type CallResult = 'pending' | 'sale' | 'follow_up' | 'lost'

export const llamadasScene = {
  title: 'Llamadas',
  sub: 'Las llamadas se crean desde Agendas',
  kpiLabels: ['Total llamadas', 'Ventas', 'Seguimientos', 'Venta perdida', 'Cierre por llamada'],
  /** Lo ya clasificado antes de la llamada pendiente. */
  base: { sale: 23, follow_up: 41, lost: 31 },
  headers: ['Cliente', 'Closer', 'Fecha', 'Resultado', 'Grabación', 'Acciones'],
  resultLabels: { pending: 'Pendiente', sale: 'Venta', follow_up: 'Seguimiento', lost: 'Venta perdida' } as Record<CallResult, string>,
  /** La primera es la que el visitante clasifica. */
  pendingClient: 'Carla P.',
  rows: [
    { client: 'Carla P.', closer: 'Laura M.', date: 'Hoy · 10:15', result: 'pending' as CallResult, recording: 'Grabación subida' },
    { client: 'Julián R.', closer: 'Andrés R.', date: 'Hoy · 9:30', result: 'sale' as CallResult, recording: 'Auditada' },
    { client: 'Marcela D.', closer: 'Laura M.', date: 'Ayer · 16:00', result: 'follow_up' as CallResult, recording: 'Auditada' },
    { client: 'Tomás E.', closer: 'Sofía T.', date: 'Ayer · 11:00', result: 'lost' as CallResult, recording: 'Auditada' },
    { client: 'Paula N.', closer: 'Andrés R.', date: '12 nov · 15:30', result: 'sale' as CallResult, recording: 'Auditada' },
  ],
  actions: { sale: 'Marcar como venta', follow_up: 'Marcar como seguimiento', lost: 'Marcar como venta perdida' },
  actionsShort: { sale: 'Venta', follow_up: 'Seguimiento', lost: 'Perdida' },
  cancel: 'Cancelar',
  reset: 'Volver a dejarla pendiente',
  sale: {
    title: 'Registrar venta de Carla P.',
    desc: 'Registra la venta vinculada a esta llamada',
    funnelLabel: 'Funnel',
    funnel: 'Webinar noviembre',
    /** El funnel no se elige: SellNode lo trae del recorrido del lead (anuncio → agenda → llamada). */
    funnelAuto: 'Atribuido automáticamente',
    amountLabel: 'Monto de venta *',
    amount: 4000,
    structureLabel: 'Estructura de pago',
    structures: [
      { id: 'unico', label: 'Pago único', lines: [['Se cobra hoy', '$4,000']] },
      { id: 'cuotas', label: 'En cuotas', lines: [['Número de cuotas', '2 · Mensual'], ['Pago inicial', '$2,000'], ['Pendiente', '$2,000'], ['Próxima cuota', '14 dic']] },
      { id: 'reserva', label: 'Reserva', lines: [['Pago inicial', '$500'], ['Pendiente', '$3,500']] },
    ],
    methodLabel: 'Método de pago *',
    method: 'Stripe',
    commissionsLabel: 'Comisiones estimadas',
    commissions: [['Comisión Closer · 10 %', '$400'], ['Comisión setter · 3 %', '$120']],
    commissionsNote: 'Calculadas según la configuración de la organización',
    submit: 'Registrar venta',
    done: 'Venta registrada: $4,000. Quedaron creadas la comisión de Laura M. y la de su setter.',
  },
  followUp: {
    title: 'Marcar como seguimiento',
    desc: 'Deja programado el próximo contacto con Carla P.',
    intentLabel: 'Nivel de intención',
    intents: [
      { label: 'Cliente caliente', note: 'Quiere comprar' },
      { label: 'Estándar', note: 'Necesita más tiempo' },
    ],
    dateLabel: 'Próxima fecha *',
    dates: ['Mañana', 'En 2 días', 'En 3 días', 'En 1 semana'],
    channelLabel: 'Canal de seguimiento *',
    channels: ['WhatsApp', 'Llamada', 'Email', 'Otro'],
    notesLabel: 'Notas del seguimiento (opcional)',
    notes: '¿Qué acordaron? ¿Cuál es el próximo paso?',
    submit: 'Guardar seguimiento',
    /** {date} y {channel} se reemplazan por lo elegido. */
    done: 'Seguimiento programado: {date}, por {channel}. Le llega el aviso a Laura M.',
  },
  lost: {
    title: 'Marcar como venta perdida',
    desc: 'Guarda por qué no cerró: alimenta los motivos del equipo.',
    reasonLabel: 'Motivo *',
    reasons: ['Precio', 'No es el momento', 'Lo consulta con su socio', 'Otro'],
    notesLabel: 'Notas (opcional)',
    notes: 'Detalles adicionales...',
    submit: 'Marcar como venta perdida',
    /** {reason} se reemplaza por lo elegido. */
    done: 'Venta perdida registrada. Motivo: {reason}.',
  },
}

/* ───────────── Auditorías ───────────── */

export type AuditPhase = { name: string; range: string; score: number; insight: string; detail: string }

export type Audit = {
  client: string
  closer: string
  date: string
  type: string
  duration: string
  score: number
  result: 'Venta' | 'Seguimiento' | 'Venta perdida'
  qualified: boolean
  summary: string
  amount: string
  urgency: string
  mood: string
  phases: AuditPhase[]
  helped: string[]
  risked: string[]
  costliest: { text: string; quote: string; at: string }
  plan: { action: string; detail: string; impact: 'Alto impacto' | 'Impacto medio' | 'Impacto bajo' }[]
}

const PHASES = ['Apertura', 'Descubrimiento', 'Presentación', 'Objeciones', 'Cierre', 'Control', 'Evaluación de la oferta']

/** Arma las siete fases con su tramo, su puntaje y lo que se vio en cada una. */
const phases = (rows: [string, number, string, string][]): AuditPhase[] =>
  rows.map(([range, score, insight, detail], i) => ({ name: PHASES[i], range, score, insight, detail }))

export const auditoriasScene = {
  title: 'Auditorías',
  sub: 'Jarvis evalúa cada llamada en siete fases',
  kpis: [
    { label: 'Auditorías realizadas', value: 96, fmt: 'int', note: 'todas las llamadas del período' },
    { label: 'Score promedio', value: 74, fmt: 'int', extra: '/100', note: 'sobre 96 auditorías' },
    { label: 'Con alertas críticas', value: 3, fmt: 'int', note: 'conviene revisarlas primero' },
  ],
  headers: ['Cliente', 'Closer', 'Fecha', 'Tipo', 'Duración', 'Score', 'Resumen'],
  back: 'Auditorías',
  qualifiedLabel: 'Lead calificado',
  labels: {
    score: 'Score general',
    amount: 'Monto generado',
    urgency: 'Urgencia del cliente',
    mood: 'Estado emocional',
    duration: 'Duración',
    map: 'Mapa de la llamada',
    insights: 'Insights clave',
    helped: 'Qué ayudó al cierre',
    risked: 'Qué puso en riesgo la venta',
    costliest: 'Error más costoso',
    plan: 'Plan de mejora',
  },
  audits: [
    {
      client: 'Carla P.', closer: 'Laura M.', date: '12 nov', type: 'Cierre', duration: '41:12', score: 78, result: 'Venta', qualified: true,
      summary: 'Descubrimiento sólido; la objeción de precio se respondió con un descuento.',
      amount: '$4,000', urgency: 'Alta', mood: 'Interesada, con cautela',
      phases: phases([
        ['00:00 – 03:10', 88, 'Marca la agenda de la llamada y pide permiso para preguntar.', 'Abre con el motivo de la llamada y acuerda el tiempo disponible.'],
        ['03:10 – 16:40', 84, 'Llega al problema de fondo: no sabe qué anuncio le trae ventas.', 'Hace preguntas abiertas y cuantifica el costo de seguir igual.'],
        ['16:40 – 24:05', 81, 'Conecta la solución con lo que la clienta dijo antes.', 'Presenta tres resultados y usa las palabras de la clienta.'],
        ['24:05 – 31:30', 62, 'Responde al precio antes de entender qué hay detrás.', 'La objeción de precio se contesta con un descuento, sin explorar la duda.'],
        ['31:30 – 37:20', 76, 'Pide la decisión y acuerda el plan de pagos.', 'Cierra en dos cuotas y deja claro el siguiente paso.'],
        ['00:00 – 41:12', 79, 'Mantiene el hilo; lo pierde dos minutos en la objeción.', 'Recupera la conversación con una pregunta de vuelta.'],
        ['37:20 – 41:12', 74, 'La oferta responde al dolor; la garantía quedó sin explicar.', 'Faltó decir qué pasa si no se cumple el resultado.'],
      ]),
      helped: ['Cuantificó el costo de seguir igual antes de presentar', 'Usó las palabras de la clienta al presentar la solución'],
      risked: ['Se ofreció un descuento antes de entender la objeción', 'La garantía quedó sin explicar'],
      costliest: { text: 'Se respondió al precio con un descuento, sin preguntar qué había detrás.', quote: 'Te entiendo. Puedo dejarte la implementación con un descuento.', at: '24:52' },
      plan: [
        { action: 'Preguntar antes de responder una objeción', detail: 'Ante el precio: «¿Comparado con qué?». Entender la duda antes de proponer algo.', impact: 'Alto impacto' },
        { action: 'Explicar la garantía en la presentación', detail: 'Decir qué pasa si no se cumple el resultado, antes de hablar de precio.', impact: 'Impacto medio' },
        { action: 'Cerrar el descubrimiento con un resumen', detail: 'Repetir el problema en una frase y pedir confirmación.', impact: 'Impacto bajo' },
      ],
    },
    {
      client: 'Marcela D.', closer: 'Laura M.', date: '11 nov', type: 'Cierre', duration: '36:40', score: 71, result: 'Seguimiento', qualified: true,
      summary: 'Buena presentación; quedó pendiente la conversación con su socio.',
      amount: '—', urgency: 'Media', mood: 'Convencida, decide con su socio',
      phases: phases([
        ['00:00 – 02:40', 82, 'Acuerda el tiempo y el objetivo de la llamada.', 'Abre de forma directa y acuerda el tiempo disponible.'],
        ['02:40 – 14:10', 68, 'No pregunta quién más decide la compra.', 'El socio aparece recién en el minuto 29, en la objeción.'],
        ['14:10 – 22:30', 80, 'Presenta con ejemplos del negocio de la clienta.', 'Ordena la solución en tres pasos y verifica que se entienda.'],
        ['22:30 – 30:15', 66, 'La consulta con el socio se acepta sin acordar cómo.', 'No se ofrece una llamada con los dos ni material para el socio.'],
        ['30:15 – 34:00', 64, 'Queda en «hablamos la otra semana», sin fecha.', 'El siguiente paso no tiene día ni hora.'],
        ['00:00 – 36:40', 73, 'Lleva el ritmo hasta la objeción.', 'Después de la objeción, la clienta dirige el cierre.'],
        ['34:00 – 36:40', 70, 'La oferta encaja; faltó el plan para dos personas.', 'No se mencionó la opción para socios.'],
      ]),
      helped: ['Ejemplos tomados del negocio de la clienta', 'Verificó que cada paso se entendiera'],
      risked: ['No se identificó a tiempo quién más decide', 'El seguimiento quedó sin fecha'],
      costliest: { text: 'El socio apareció al final: no se preguntó al inicio quién decide.', quote: 'Me encanta, pero esto lo tengo que hablar con mi socio.', at: '29:05' },
      plan: [
        { action: 'Preguntar quién decide en el descubrimiento', detail: '«Además de ti, ¿quién participa en esta decisión?», en los primeros diez minutos.', impact: 'Alto impacto' },
        { action: 'Cerrar el seguimiento con fecha y hora', detail: 'Agendar la llamada con los dos antes de colgar.', impact: 'Alto impacto' },
        { action: 'Tener a mano el plan para socios', detail: 'Mencionarlo en la presentación cuando hay más de una persona.', impact: 'Impacto medio' },
      ],
    },
    {
      client: 'Tomás E.', closer: 'Sofía T.', date: '11 nov', type: 'Cierre', duration: '28:05', score: 54, result: 'Venta perdida', qualified: false,
      summary: 'La oferta llegó antes de entender el problema; cerró en «lo pienso».',
      amount: '—', urgency: 'Baja', mood: 'Curioso, sin urgencia',
      phases: phases([
        ['00:00 – 01:50', 70, 'Saluda y entra directo, sin acordar el objetivo.', 'No se acuerda el tiempo ni para qué es la llamada.'],
        ['01:50 – 07:30', 42, 'Cinco minutos de descubrimiento: el problema queda sin cuantificar.', 'Se pregunta qué vende, pero no cuánto le cuesta su problema.'],
        ['07:30 – 18:20', 58, 'Presentación larga y general, igual para cualquier cliente.', 'Once minutos seguidos sin una pregunta al cliente.'],
        ['18:20 – 23:40', 49, 'Ante «lo pienso», se repiten los beneficios.', 'No se pregunta qué es lo que necesita pensar.'],
        ['23:40 – 26:30', 46, 'No se pide la decisión.', 'La llamada termina con «me cuentas».'],
        ['00:00 – 28:05', 55, 'El cliente lleva la conversación desde el minuto 18.', 'El closer habla el 71 % del tiempo.'],
        ['26:30 – 28:05', 60, 'La oferta es buena; no se ató al problema del cliente.', 'El cliente no dijo en ningún momento para qué la quería.'],
      ]),
      helped: ['Tono cercano desde el inicio', 'Explicó la oferta con claridad'],
      risked: ['El problema del cliente quedó sin cuantificar', 'Once minutos de presentación sin preguntas'],
      costliest: { text: 'Se presentó la oferta antes de entender el problema.', quote: 'Déjame contarte todo lo que incluye el programa.', at: '07:34' },
      plan: [
        { action: 'Llevar el descubrimiento a 12 minutos', detail: 'No presentar hasta tener el problema en números y en palabras del cliente.', impact: 'Alto impacto' },
        { action: 'Una pregunta cada dos minutos al presentar', detail: '«¿Esto cómo se vería en tu negocio?»', impact: 'Impacto medio' },
        { action: 'Pedir la decisión', detail: 'Cerrar con una pregunta directa y, ante «lo pienso», preguntar qué falta.', impact: 'Alto impacto' },
      ],
    },
  ] as Audit[],
}

/* ───────────── Equipo ───────────── */

export const equipoScene = {
  title: 'Equipo',
  sub: 'Rendimiento y métricas del equipo',
  roles: ['Closers', 'Setters'],
  kpis: [
    { label: 'Ventas cerradas', value: 24, fmt: 'int', note: 'de 96 llamadas realizadas' },
    { label: 'Cierre por llamada', value: 25, fmt: 'pct', note: '24 ventas ÷ 96 llamadas' },
    { label: 'Show up', value: 75, fmt: 'pct', note: '96 asistencias de 128 agendas' },
    { label: 'AOV equipo', value: 3521, fmt: 'usd', note: 'vendido ÷ ventas' },
  ],
  tableTitle: 'Desempeño individual',
  closerHeaders: ['Nombre', 'Agendas', 'Asistencias', '% Show up', 'Ventas', '% Cierre por llamada', 'Ingresos', 'Cobrado del mes'],
  closers: [
    { name: 'Laura M.', booked: 52, attended: 41, sales: 12, revenue: 43000, collected: 27100 },
    { name: 'Andrés R.', booked: 44, attended: 33, sales: 8, revenue: 27500, collected: 16700 },
    { name: 'Sofía T.', booked: 32, attended: 22, sales: 4, revenue: 14000, collected: 8500 },
  ],
  setterHeaders: ['Nombre', 'Agendas', 'Asistencias', '% Show up', 'Ventas', 'Conversión'],
  setters: [
    { name: 'Camila V.', booked: 71, attended: 55, sales: 15 },
    { name: 'Mateo G.', booked: 57, attended: 41, sales: 9 },
  ],
  total: 'Equipo',
  lostTitle: 'Motivos más comunes de venta perdida',
  lostSub: 'De las 31 ventas perdidas del período.',
  lost: [
    { label: 'Precio', value: 12 },
    { label: 'No es el momento', value: 9 },
    { label: 'Lo consulta con su socio', value: 6 },
    { label: 'Otro', value: 4 },
  ],
  foot: 'El show up divide asistencias entre agendas; el cierre, ventas entre llamadas realizadas.',
}
