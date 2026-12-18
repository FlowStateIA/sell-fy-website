/**
 * Auditorías, patrones (/estudio-vsl?v=patrones): lo que se repite en las
 * llamadas del equipo y lo que repite el lead. Lo pinta
 * components/vsl/patrones.tsx.
 *
 * Mismo período y mismas personas que salesPanels.ts: 96 llamadas auditadas,
 * 41 de Laura M., 33 de Andrés R. y 22 de Sofía T.; score promedio 74.
 *   · Score por closer: 77, 73 y 70 → (77·41 + 73·33 + 70·22) / 96 = 74.
 *   · Fases: las siete de las auditorías. El promedio del equipo en cada una
 *     es el promedio de los tres closers pesado por sus llamadas; Objeciones es
 *     la más baja (63), como dice Jarvis.
 *   · Objeciones del lead: 22, 17 y 11 menciones en 96 llamadas, las mismas
 *     de Jarvis; cada cifra se reparte entre los tres closers.
 *   · Los ejemplos son de las llamadas auditadas de salesPanels.ts (Carla P.,
 *     Marcela D., Tomás E.) y de una más inventada (Diego S.).
 *
 * Reglas: se habla de la llamada, no se juzga a la persona. Nombres y cifras
 * inventados; ninguno es de un cliente.
 */

export const CLOSERS = ['Laura M.', 'Andrés R.', 'Sofía T.'] as const
/** Llamadas auditadas de cada closer en el período, en el orden de CLOSERS. */
export const callsBy = [41, 33, 22] as const

export type Trio = readonly [number, number, number]

export type Pattern = {
  title: string
  phase: string
  /** En cuántas llamadas de cada closer apareció, en el orden de CLOSERS. */
  by: Trio
  example: { client: string; closer: string; at: string; quote: string }
  practice: string
}

export type LeadObjection = { quote: string; by: Trio; /** Ventas en las llamadas donde apareció. */ closed: number }

export const patrones = {
  title: 'Auditorías',
  sub: 'Jarvis evalúa cada llamada en siete fases',
  tabs: ['Llamadas', 'Patrones'],
  activeTab: 'Patrones',
  all: 'Todo el equipo',
  /** En teléfono, para que el filtro quepa. */
  allShort: 'Equipo',
  period: '6 oct – 16 nov',
  kpiLabels: {
    calls: 'Llamadas auditadas',
    score: 'Score promedio',
    lowest: 'Fase más baja',
    top: 'Lo que más se repite',
  },
  callsAll: 'todas las llamadas del período',
  callsOne: (who: string) => `las de ${who} en el período`,
  scoreNote: (team: number) => `el equipo: ${team}`,
  teamTitle: 'En qué fallan tus closers una y otra vez',
  teamSub: 'Puntos de mejora que se repiten en las auditorías. Habla de la llamada, no de la persona.',
  inCalls: 'llamadas',
  ofCalls: (n: number, total: number) => `en ${n} de ${total} llamadas`,
  exampleLabel: 'Dónde se ve',
  practiceLabel: 'Qué practicar',
  openHint: 'Toca un punto para ver un ejemplo y qué practicar.',
  leadTitle: 'Qué objeciones repite tu lead',
  leadSub: 'Menciones en las llamadas auditadas del período.',
  closedWhen: (closed: number, n: number) => `cuando aparece, cierran ${closed} de ${n}`,
  phasesTitle: 'Puntaje por fase',
  phasesSub: 'Promedio de las llamadas auditadas, sobre 100.',
  foot: 'Una llamada puede tener más de un punto de mejora y más de una objeción.',
  /** Score promedio de cada closer, en el orden de CLOSERS; el del equipo es 74. */
  scoreBy: [77, 73, 70] as Trio,
  teamScore: 74,
  phases: [
    { name: 'Apertura', by: [87, 83, 80] as Trio, team: 84 },
    { name: 'Descubrimiento', by: [78, 70, 64] as Trio, team: 72 },
    { name: 'Presentación', by: [82, 78, 75] as Trio, team: 79 },
    { name: 'Objeciones', by: [66, 62, 59] as Trio, team: 63 },
    { name: 'Cierre', by: [72, 67, 70] as Trio, team: 70 },
    { name: 'Control', by: [80, 76, 73] as Trio, team: 77 },
    { name: 'Evaluación de la oferta', by: [76, 72, 70] as Trio, team: 73 },
  ],
  patterns: [
    {
      title: 'Cierra sin fecha para el siguiente paso',
      phase: 'Cierre',
      by: [8, 11, 9],
      example: { client: 'Marcela D.', closer: 'Laura M.', at: '34:00', quote: 'Perfecto, lo hablas con tu socio y nos escribimos la otra semana.' },
      practice: 'Antes de colgar, agendar el siguiente paso: día, hora y quién va a estar.',
    },
    {
      title: 'Responde al precio sin preguntar qué hay detrás',
      phase: 'Objeciones',
      by: [10, 9, 7],
      example: { client: 'Carla P.', closer: 'Laura M.', at: '24:52', quote: 'Te entiendo. Puedo dejarte la implementación con un descuento.' },
      practice: 'Ante el precio, preguntar «¿comparado con qué?» antes de proponer nada.',
    },
    {
      title: 'Presenta antes de cuantificar el problema',
      phase: 'Descubrimiento',
      by: [4, 8, 10],
      example: { client: 'Tomás E.', closer: 'Sofía T.', at: '07:34', quote: 'Déjame contarte todo lo que incluye el programa.' },
      practice: 'No presentar hasta tener el problema en números y en palabras del lead.',
    },
    {
      title: 'Dice el precio sin anclar el valor',
      phase: 'Evaluación de la oferta',
      by: [5, 7, 6],
      example: { client: 'Diego S.', closer: 'Andrés R.', at: '21:10', quote: 'Bueno, la inversión es de 4,000 dólares.' },
      practice: 'Antes del precio, repetir cuánto le cuesta al lead seguir igual.',
    },
    {
      title: 'No pregunta quién más decide la compra',
      phase: 'Descubrimiento',
      by: [6, 5, 4],
      example: { client: 'Marcela D.', closer: 'Laura M.', at: '29:05', quote: 'Me encanta, pero esto lo tengo que hablar con mi socio.' },
      practice: 'En los primeros diez minutos: «Además de ti, ¿quién participa en esta decisión?».',
    },
    {
      title: 'El closer habla más del 65 % de la llamada',
      phase: 'Control',
      by: [2, 4, 6],
      example: { client: 'Tomás E.', closer: 'Sofía T.', at: '07:30 – 18:20', quote: 'Once minutos de presentación seguidos, sin una pregunta al lead.' },
      practice: 'Al presentar, una pregunta cada dos minutos: «¿Esto cómo se vería en tu negocio?».',
    },
  ] as Pattern[],
  objections: [
    { quote: 'Tengo que consultarlo con mi pareja', by: [9, 7, 6], closed: 4 },
    { quote: 'Ahora no tengo el dinero', by: [7, 6, 4], closed: 3 },
    { quote: 'Ya probé un curso y no funcionó', by: [4, 4, 3], closed: 3 },
    { quote: 'No tengo tiempo para implementarlo', by: [3, 3, 3], closed: 2 },
    { quote: '¿Esto funciona en mi nicho?', by: [3, 2, 2], closed: 3 },
  ] as LeadObjection[],
}
