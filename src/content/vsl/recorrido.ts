/**
 * Estudio del VSL → «recorrido»: Atribución, el recorrido de un lead del anuncio
 * al cobro y el embudo completo del lanzamiento. Lo pinta
 * components/vsl/recorrido.tsx.
 *
 * Personas, fechas y cifras inventadas. Es el mismo lanzamiento de Webinars y
 * Atribución (content/modulePanels.ts, content/adsPanels.ts):
 *   · Carolina R. y Esteban B. son compradores de `webinarScene.resultados`:
 *     Carolina (Escalar sin caos, 4 de 4 clases, $3,000 cobrados el vie 13) y
 *     Esteban (Tu primer equipo, clases 1 a 3, $1,500 de $3,000, sáb 14). A
 *     Esteban lo rescató su setter: no vio la clase de la oferta.
 *   · Impresiones y clics: la suma de los cuatro anuncios de `adsScene`
 *     (61,420 + 52,180 + 38,950 + 26,300 = 178,850; 1,228 + 939 + 818 + 342 = 3,327).
 *   · Registros 1,042 (37 sin anuncio identificado). Asistieron a alguna clase
 *     en vivo 486 (la Clase 1 tuvo 388). Agendaron 58 (los mismos 58 de los
 *     links de agenda en webinar-piezas). Asistieron a la llamada 44. Ventas 11,
 *     vendido $33,000, cobrado $24,900.
 *   · CPL de cada anuncio: 1,840 ÷ 412 = $4.47 y 1,520 ÷ 298 = $5.10.
 * Meta solo pone el anuncio y el gasto: ventas, cobrado y ROAS los calcula SellNode.
 */

export type RecorridoStepId = 'anuncio' | 'registro' | 'clases' | 'agenda' | 'llamada' | 'venta' | 'cobro'

export type RecorridoStep = {
  id: RecorridoStepId
  label: string
  date: string
  title: string
  detail: string
  /** Etiquetas cortas debajo del detalle (las clases, el puntaje…). */
  chips?: readonly { label: string; on: boolean }[]
}

export type RecorridoPerson = {
  name: string
  initials: string
  sub: string
  tags: readonly string[]
  steps: readonly RecorridoStep[]
  summary: readonly { label: string; value: string }[]
}

const classes = (seen: readonly number[]) => [1, 2, 3, 4].map(n => ({ label: `Clase ${n}`, on: seen.includes(n) }))

export const recorrido = {
  nav: ['Anuncios', 'Creativos', 'Resultados', 'Recorrido'],
  active: 'Recorrido',
  launchLabel: 'Lanzamiento',
  launch: 'Lanzamiento | Noviembre',
  personLabel: 'Persona',
  cardTitle: 'Recorrido del lead',
  cardSub: 'Cada paso con su fecha, tal como quedó registrado.',
  people: [
    {
      name: 'Carolina R.',
      initials: 'CR',
      sub: 'Registrada el 3 nov · Medellín',
      tags: ['Calificada · 86', 'Compradora'],
      steps: [
        { id: 'anuncio', label: 'Anuncio', date: 'mar 3 nov · 20:41', title: 'Escalar sin caos · Video 03', detail: 'CAPT | Lanzamiento nov | Abierto · AG1 | Abierto 25–45' },
        { id: 'registro', label: 'Registro', date: 'mar 3 nov · 20:43', title: 'Formulario «Lanzamiento noviembre — registro»', detail: 'Desde academianorte.sell-fy.app/escalar · encuesta completa', chips: [{ label: '86 puntos · Calificada', on: true }] },
        { id: 'clases', label: 'Clases en vivo', date: '10–13 nov', title: 'Vio las 4 clases en vivo', detail: 'En la Clase 4 · La mentoría se quedó hasta la oferta', chips: classes([1, 2, 3, 4]) },
        { id: 'agenda', label: 'Agendó', date: 'vie 13 nov · 20:12', title: 'Llamada de diagnóstico · vie 13 nov, 21:00', detail: 'Desde el link de agenda de la Clase 4 · le tocó a Laura M.' },
        { id: 'llamada', label: 'Llamada con closer', date: 'vie 13 nov · 21:00', title: 'Laura M. · Google Meet · 38 min', detail: 'Asistió · llamada grabada y auditada: 81 de 100' },
        { id: 'venta', label: 'Venta', date: 'vie 13 nov · 21:41', title: 'Mentoría · edición noviembre · $3,000', detail: 'Pago único · la registró Laura M.' },
        { id: 'cobro', label: 'Cobro', date: 'vie 13 nov · 21:46', title: '$3,000 cobrados · Stripe', detail: 'Por el link de pago de Laura M. · 100 % de lo vendido' },
      ],
      summary: [
        { label: 'Del anuncio al cobro', value: '10 días' },
        { label: 'Costo de su registro', value: '$4.47' },
        { label: 'Cobrado', value: '$3,000' },
      ],
    },
    {
      name: 'Esteban B.',
      initials: 'EB',
      sub: 'Registrado el 4 nov · Ciudad de México',
      tags: ['Calificado · 81', 'Rescatado'],
      steps: [
        { id: 'anuncio', label: 'Anuncio', date: 'mié 4 nov · 13:05', title: 'Tu primer equipo · Video 01', detail: 'CAPT | Lanzamiento nov | Abierto · AG1 | Abierto 25–45' },
        { id: 'registro', label: 'Registro', date: 'mié 4 nov · 13:07', title: 'Formulario «Lanzamiento noviembre — registro»', detail: 'Desde academianorte.sell-fy.app/equipo · encuesta completa', chips: [{ label: '81 puntos · Calificado', on: true }] },
        { id: 'clases', label: 'Clases en vivo', date: '10–12 nov', title: 'Vio 3 de las 4 clases', detail: 'No llegó a la Clase 4, la de la oferta: entró a la lista de rescate', chips: classes([1, 2, 3]) },
        { id: 'agenda', label: 'Agendó', date: 'sáb 14 nov · 11:20', title: 'Llamada de diagnóstico · sáb 14 nov, 16:00', detail: 'Lo contactó Mateo G. (rescate) · agendó por su link' },
        { id: 'llamada', label: 'Llamada con closer', date: 'sáb 14 nov · 16:00', title: 'Andrés R. · Google Meet · 44 min', detail: 'Asistió · llamada grabada y auditada: 74 de 100' },
        { id: 'venta', label: 'Venta', date: 'sáb 14 nov · 16:52', title: 'Mentoría · edición noviembre · $3,000', detail: 'En 2 cuotas de $1,500 · la registró Andrés R.' },
        { id: 'cobro', label: 'Cobro', date: 'sáb 14 nov · 17:03', title: '$1,500 cobrados · Stripe', detail: 'Cuota 2 de $1,500 el 14 dic · 50 % de lo vendido' },
      ],
      summary: [
        { label: 'Del anuncio al cobro', value: '10 días' },
        { label: 'Costo de su registro', value: '$5.10' },
        { label: 'Cobrado', value: '$1,500 de $3,000' },
      ],
    },
  ] as readonly RecorridoPerson[],

  funnel: {
    title: 'Embudo del lanzamiento',
    sub: 'Cada etapa, cuántos llegan y qué parte pasa de la anterior.',
    before: { impressions: 178850, clicks: 3327, impressionsLabel: 'Impresiones', clicksLabel: 'Clics en el enlace', ctrLabel: 'CTR' },
    /** Cada etapa y a qué paso del recorrido corresponde. */
    stages: [
      { label: 'Registros', value: 1042, step: 'registro' as RecorridoStepId, prevLabel: 'de los clics' },
      { label: 'Asistieron a una clase en vivo', value: 486, step: 'clases' as RecorridoStepId, prevLabel: 'de los registros' },
      { label: 'Agendaron llamada', value: 58, step: 'agenda' as RecorridoStepId, prevLabel: 'de los asistentes' },
      { label: 'Asistieron a la llamada', value: 44, step: 'llamada' as RecorridoStepId, prevLabel: 'show up' },
      { label: 'Ventas', value: 11, step: 'venta' as RecorridoStepId, prevLabel: 'cierre por llamada' },
    ],
    collected: { label: 'Cobrado', value: 24900, sold: 33000, step: 'cobro' as RecorridoStepId, note: 'de lo vendido' },
    here: 'Aquí va',
    foot: 'Los registros incluyen 37 sin anuncio identificado. Ventas, cobrado y tasas los calcula SellNode con tus ventas; de Meta llegan el anuncio y el gasto.',
  },
}
