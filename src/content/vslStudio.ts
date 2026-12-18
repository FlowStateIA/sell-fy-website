/**
 * Estudio del VSL (/estudio-vsl): las vistas que salen en el video, en el orden
 * del guion. Es una página de trabajo, sin enlaces desde el sitio y con
 * noindex: sirve para capturar cada vista a tamaño fijo y, después, para armar
 * las animaciones.
 *
 * `block` es el bloque del guion (versión final, C1 a C15). `kind`:
 *   - 'existe': la escena ya está en el sitio y se reutiliza tal cual.
 *   - 'nueva': la escena vive en src/components/vsl/<id>.tsx. Si el archivo
 *     todavía no existe, el estudio la muestra como «por construir».
 *
 * Todo con datos de demostración: nombres y cifras inventados, ninguno de
 * clientes reales.
 */

export type VslViewKind = 'existe' | 'nueva'

export type VslView = {
  id: string
  title: string
  block: string
  url: string
  kind: VslViewKind
  /** Qué tiene que mostrar, en una línea: la guía para construirla y para capturarla. */
  shows: string
}

export const vslViews: readonly VslView[] = [
  { id: 'atribucion', title: 'Atribución: anuncios, creativos y ficha', block: 'C3 · C4', url: 'app.sell-node.com/atribucion/anuncios', kind: 'existe', shows: 'Cada anuncio con inversión, registros, ventas, cobrado y ROAS de pauta; la ficha de un anuncio.' },
  { id: 'recorrido', title: 'Recorrido del lead y embudo por etapa', block: 'C3', url: 'app.sell-node.com/atribucion/recorrido', kind: 'nueva', shows: 'La ficha de una persona de anuncio a cobro y el embudo completo con la tasa de cada etapa.' },
  { id: 'webinars', title: 'Webinars: plan, resumen, tablero y resultados', block: 'C5', url: 'app.sell-node.com/marketing/webinars', kind: 'existe', shows: 'El lanzamiento medido de punta a punta.' },
  { id: 'webinar-piezas', title: 'Webinars: piezas nativas', block: 'C5', url: 'app.sell-node.com/marketing/webinars/piezas', kind: 'nueva', shows: 'Formularios de captura, páginas, asistencia por clase y links de pago y de agenda atribuidos.' },
  { id: 'webinar-leads', title: 'Webinars: leads calificados para rescate', block: 'C5', url: 'app.sell-node.com/marketing/webinars/leads', kind: 'nueva', shows: 'Todos los leads con su calificación y a quién rescatar primero.' },
  { id: 'agendas', title: 'Calend-Fy: agendas y reparto', block: 'C6', url: 'app.sell-node.com/calenfy/reparto', kind: 'existe', shows: 'Reparto entre setters y closers, formulario previo, recordatorios y Google Meet.' },
  { id: 'llamadas', title: 'Llamadas: registro de venta en tres pasos', block: 'C7', url: 'app.sell-node.com/llamadas', kind: 'existe', shows: 'Resultado, monto y forma de pago; el funnel ya atribuido.' },
  { id: 'equipo', title: 'Equipo: métricas por persona', block: 'C7', url: 'app.sell-node.com/equipo', kind: 'existe', shows: 'Show up, cierre, vendido y cobrado de cada closer y setter.' },
  { id: 'equipo-semanal', title: 'Equipo: métricas semana a semana', block: 'C7', url: 'app.sell-node.com/equipo/semanal', kind: 'nueva', shows: 'Show up, cierre, vendido y cobrado por semana, para ver cómo se mueve cada métrica.' },
  { id: 'auditorias', title: 'Auditorías: puntaje y fases', block: 'C8', url: 'app.sell-node.com/auditorias', kind: 'existe', shows: 'Lista de llamadas auditadas y el detalle de una con su minuto exacto.' },
  { id: 'patrones', title: 'Auditorías: patrones del equipo y del lead', block: 'C8', url: 'app.sell-node.com/auditorias/patrones', kind: 'nueva', shows: 'En qué fallan los closers una y otra vez y qué objeciones repite el lead.' },
  { id: 'avatar', title: 'Avatar real', block: 'C8', url: 'app.sell-node.com/inteligencia/avatar', kind: 'nueva', shows: 'Quién llega de verdad a las llamadas, por oferta y por período: dolores, deseos y objeciones.' },
  { id: 'cobros', title: 'Cobros: cartera y cuotas', block: 'C9', url: 'app.sell-node.com/ventas/cobros', kind: 'existe', shows: 'Lo acordado contra lo cobrado, cuota por cuota, y quién debe.' },
  { id: 'comisiones', title: 'Comisiones', block: 'C9', url: 'app.sell-node.com/ventas/comisiones', kind: 'existe', shows: 'Se calculan con la venta y se liberan con el pago.' },
  { id: 'finanzas', title: 'Finanzas', block: 'C9', url: 'app.sell-node.com/finanzas', kind: 'existe', shows: 'Ingresos, gastos, nómina, publicidad y pagos al equipo.' },
  { id: 'servicio', title: 'Entrega de servicio', block: 'C10', url: 'app.sell-node.com/servicio', kind: 'nueva', shows: 'Salud de los alumnos, sesiones vendidas contra entregadas, tareas, encuestas y testimonios autorizados.' },
  { id: 'analitica', title: 'Analítica: la vista del dueño', block: 'C11', url: 'app.sell-node.com/ventas/analitica', kind: 'nueva', shows: 'Resumen ejecutivo, de dónde viene el dinero, tendencias, canales y salud de la cartera.' },
  { id: 'jarvis', title: 'Jarvis', block: 'C11', url: 'app.sell-node.com/asistente', kind: 'existe', shows: 'Una pregunta en español y su respuesta con los datos del negocio.' },
]

export const vslStudio = {
  title: 'Estudio del VSL',
  lead: 'Las vistas del video, en el orden del guion, con datos de demostración. Elige una a la izquierda; «Capturar» la abre sola, a tamaño fijo, para la captura.',
  pending: 'Por construir',
  pendingNote: 'Esta vista todavía no existe. Se construye en src/components/vsl/',
  guided: 'Recorrido guiado',
  free: 'Navega tú',
  shot: 'Capturar',
  back: 'Volver al estudio',
} as const
