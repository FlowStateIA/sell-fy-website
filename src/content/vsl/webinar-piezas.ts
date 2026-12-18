/**
 * Estudio del VSL → «webinar-piezas»: las cuatro piezas que SellNode trae de
 * fábrica para un lanzamiento (formulario de captura con calificación, páginas,
 * asistencia por clase y links de pago y de agenda atribuidos). Lo pinta
 * components/vsl/webinar-piezas.tsx.
 *
 * Todo inventado y del mismo lanzamiento de Webinars y Atribución
 * (content/modulePanels.ts, content/adsPanels.ts):
 *   · Registros por página = registros por ángulo: 412 + 298 + 241 + 54 = 1,005
 *     (los 37 sin anuncio identificado entran por la página general).
 *     Calificados 316 · por madurar 512 · descartados 142.
 *   · Clases: asistentes 388 / 341 / 297 / 352 y pico 312 / 276 / 241 / 305,
 *     los de `webinarScene.clases`. Asistieron a alguna clase 486 personas:
 *     84 vieron 1, 92 vieron 2, 130 vieron 3 y 180 las 4
 *     (84 + 184 + 390 + 720 = 1,378 = 388 + 341 + 297 + 352).
 *   · Links de agenda: 31 + 14 + 9 + 4 = 58 agendas (las del embudo del recorrido).
 *     Links de pago por closer: 5 + 4 + 2 = 11 ventas; vendido 15,000 + 12,000 +
 *     6,000 = 33,000; cobrado 11,900 + 8,700 + 4,300 = 24,900.
 *   · Carolina R. (recorrido) respondió el formulario con 86 puntos: 30 + 30 + 16 + 10.
 */

export const piezas = {
  title: 'Lanzamiento | Noviembre',
  status: 'En evento',
  date: '10–13 nov 2026 · 19:00',
  intro: 'Piezas del lanzamiento',
  introNote: 'Todas son de SellNode: no hace falta otra herramienta para captar, medir ni cobrar.',
  tabs: ['Formulario de captura', 'Páginas', 'Asistencia por clase', 'Links de pago y agenda'],

  form: {
    name: 'Lanzamiento noviembre — registro',
    previewLabel: 'Vista previa · así lo llenó Carolina R.',
    org: 'Academia Norte',
    initials: 'AN',
    heading: 'Reserva tu lugar en las 4 clases en vivo',
    sub: 'Del 10 al 13 de noviembre · 19:00 (Bogotá)',
    fields: [
      { label: 'Nombre', value: 'Carolina R.' },
      { label: 'Correo', value: 'carolina.r@correo.com' },
      { label: 'WhatsApp', value: '+57 300 000 0000' },
    ],
    submit: 'Quiero mi lugar',
    hidden: 'Campos ocultos: anuncio, campaña y UTM · utm_content = AD | AG1 | G3',
    scoringTitle: 'Calificación',
    scoringSub: 'Cada respuesta suma puntos; el total decide el nivel del lead.',
    headers: ['Pregunta', 'Respuesta de Carolina R.', 'Puntos'],
    questions: [
      { q: '¿A qué te dedicas?', options: ['Vendo cursos o mentorías', 'Tengo un negocio de servicios', 'Estoy empezando'], picked: 0, points: 30, max: 30 },
      { q: '¿Cuánto factura tu negocio al mes?', options: ['Menos de $2,000', '$2,000 a $10,000', 'Más de $10,000'], picked: 2, points: 30, max: 30 },
      { q: '¿Cuántas personas venden contigo?', options: ['Solo yo', '1 a 3', '4 o más'], picked: 1, points: 16, max: 25 },
      { q: '¿Cuándo quieres empezar?', options: ['Ya', 'En 3 meses', 'Solo estoy mirando'], picked: 0, points: 10, max: 15 },
    ],
    totalLabel: 'Puntaje',
    levels: [
      { label: 'Calificado', range: '70 a 100', count: 316 },
      { label: 'Por madurar', range: '40 a 69', count: 512 },
      { label: 'Descartado', range: '0 a 39', count: 142 },
    ],
    levelsTitle: 'Así quedaron los 1,042 registros',
    foot: 'El nivel viaja con el lead: lo ves en la agenda, en la llamada y en el rescate.',
  },

  pages: {
    title: 'Páginas del lanzamiento',
    sub: 'Publicadas en el subdominio de tu negocio, con versiones.',
    domain: 'academianorte.sell-fy.app',
    headers: ['Página', 'Estado', 'Versión', 'Visitas', 'Registros', 'Conversión'],
    published: 'Publicada',
    list: [
      { id: 'escalar', name: 'Escalar sin caos', path: '/escalar', version: 'v3', visits: 1310, leads: 412, headline: 'Escala tu negocio sin caos', lead: 'Cuatro clases en vivo para ordenar tus ventas, tu equipo y tus números.', hue: 12 },
      { id: 'equipo', name: 'Tu primer equipo', path: '/equipo', version: 'v2', visits: 1004, leads: 298, headline: 'Arma tu primer equipo de ventas', lead: 'Cómo pasar de venderlo todo tú a tener setters y closers.', hue: 210 },
      { id: 'excel', name: 'Del Excel al control', path: '/excel', version: 'v2', visits: 872, leads: 241, headline: 'Del Excel al control de tu negocio', lead: 'Los números que tienes que mirar cada semana, sin hojas sueltas.', hue: 150 },
      { id: 'caso', name: 'Caso real', path: '/caso', version: 'v1', visits: 371, leads: 54, headline: 'De vender solo a vender con equipo', lead: 'Un caso real, paso a paso, en cuatro noches.', hue: 280 },
      { id: 'gracias', name: 'Gracias por registrarte', path: '/gracias', version: 'v1', visits: 1019, leads: null, headline: 'Listo, ya tienes tu lugar', lead: 'Te llega el enlace de cada clase por correo y por WhatsApp.', hue: 40 },
    ] as { id: string; name: string; path: string; version: string; visits: number; leads: number | null; headline: string; lead: string; hue: number }[],
    previewLabel: 'Vista previa',
    cta: 'Quiero mi lugar',
    versionsTitle: 'Versiones',
    /** De la más nueva a la más vieja; la primera que le toca a una página es la que está en línea. */
    versions: [
      { v: 'v3', when: '2 nov · 18:20', note: 'Titular nuevo' },
      { v: 'v2', when: '1 nov · 09:05', note: 'Formulario más corto' },
      { v: 'v1', when: '30 oct · 16:40', note: 'Primera versión' },
    ],
    live: 'En línea',
    restore: 'Restaurar',
    foot: 'Cada página manda su registro al mismo formulario: así se sabe de qué ángulo vino cada lead.',
  },

  attendance: {
    title: 'Asistencia por clase',
    sub: 'Quién entró en vivo a cada clase y cuánto se quedó.',
    kpis: [
      { label: 'Asistieron a alguna clase', value: 486, fmt: 'int', note: '47 % de los 1,042 registros' },
      { label: 'Vieron las 4 clases', value: 180, fmt: 'int', note: '37 % de los que asistieron' },
      { label: 'Vieron la oferta en vivo', value: 352, fmt: 'int', note: 'Clase 4 · La mentoría' },
      { label: 'Se quedaron hasta la oferta', value: 301, fmt: 'int', extra: '86 %', note: 'de los 352 de la Clase 4', good: true },
    ],
    headers: ['Clase', 'Asistentes', 'De los registrados', 'Pico a la vez', 'Tiempo medio'],
    classes: [
      { name: 'Clase 1 · El método', when: 'mar 10 nov · 19:00', attendees: 388, peak: 312, minutes: 52, of: 70, offer: false },
      { name: 'Clase 2 · Tu equipo', when: 'mié 11 nov · 19:00', attendees: 341, peak: 276, minutes: 47, of: 65, offer: false },
      { name: 'Clase 3 · Tus números', when: 'jue 12 nov · 19:00', attendees: 297, peak: 241, minutes: 44, of: 60, offer: false },
      { name: 'Clase 4 · La mentoría', when: 'vie 13 nov · 19:00', attendees: 352, peak: 305, minutes: 58, of: 75, offer: true },
    ],
    registered: 1042,
    offerLabel: 'Oferta',
    countTitle: 'Cuántas clases vio cada persona',
    countSub: 'De las 486 que entraron al menos a una.',
    counts: [
      { label: '1 clase', value: 84 },
      { label: '2 clases', value: 92 },
      { label: '3 clases', value: 130 },
      { label: 'Las 4', value: 180 },
    ],
    foot: 'Cuenta a quien la vio en vivo; las grabaciones no. Lo que vio cada persona queda en su ficha.',
  },

  links: {
    title: 'Links de pago y de agenda',
    sub: 'Cada agenda y cada pago quedan a nombre del link por el que entraron.',
    filters: ['Todos', 'Agenda', 'Pago'],
    kpis: [
      { label: 'Links activos', value: 7, fmt: 'int', note: '4 de agenda · 3 de pago' },
      { label: 'Agendas por link', value: 58, fmt: 'int', note: 'Llamadas de diagnóstico' },
      { label: 'Ventas por link', value: 11, fmt: 'int', note: 'Ticket medio $3,000' },
      { label: 'Cobrado por link', value: 24900, fmt: 'usd', extra: '75 %', note: 'De lo vendido, lo que ya entró', good: true },
    ],
    headers: ['Link', 'Tipo', 'A nombre de', 'Clics', 'Agendas', 'Ventas', 'Vendido', 'Cobrado'],
    rows: [
      { name: 'Agenda · Clase 4 en vivo', url: 'app.sell-node.com/r/academia-norte/llamada-diagnostico?c=clase4', kind: 'Agenda', owner: 'Campaña · Lanzamiento nov', clicks: 412, booked: 31, sales: null, sold: null, collected: null },
      { name: 'Agenda · Camila V.', url: '…/llamada-diagnostico?s=camila', kind: 'Agenda', owner: 'Setter · Camila V.', clicks: 96, booked: 14, sales: null, sold: null, collected: null },
      { name: 'Agenda · Mateo G.', url: '…/llamada-diagnostico?s=mateo', kind: 'Agenda', owner: 'Setter · Mateo G.', clicks: 71, booked: 9, sales: null, sold: null, collected: null },
      { name: 'Agenda · correo de seguimiento', url: '…/llamada-diagnostico?c=correo-sab', kind: 'Agenda', owner: 'Campaña · Correo del sábado', clicks: 38, booked: 4, sales: null, sold: null, collected: null },
      { name: 'Pago · Mentoría · Laura M.', url: 'app.sell-node.com/p/academia-norte/mentoria?c=laura', kind: 'Pago', owner: 'Closer · Laura M.', clicks: 9, booked: null, sales: 5, sold: 15000, collected: 11900 },
      { name: 'Pago · Mentoría · Andrés R.', url: '…/mentoria?c=andres', kind: 'Pago', owner: 'Closer · Andrés R.', clicks: 7, booked: null, sales: 4, sold: 12000, collected: 8700 },
      { name: 'Pago · Mentoría · Sofía T.', url: '…/mentoria?c=sofia', kind: 'Pago', owner: 'Closer · Sofía T.', clicks: 3, booked: null, sales: 2, sold: 6000, collected: 4300 },
    ] as { name: string; url: string; kind: 'Agenda' | 'Pago'; owner: string; clicks: number; booked: number | null; sales: number | null; sold: number | null; collected: number | null }[],
    total: 'Total',
    foot: 'Los pagos entran por Stripe y quedan en la venta, en el closer y en la campaña. Las llamadas son por Google Meet.',
  },
}
