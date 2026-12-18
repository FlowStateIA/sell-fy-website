/**
 * Avatar real (/estudio-vsl?v=avatar): quién llega de verdad a las llamadas,
 * por oferta y por período, armado con lo que se dice en ellas. Lo pinta
 * components/vsl/avatar.tsx.
 *
 * Cuadra con las demás escenas:
 *   · Este período (6 oct – 16 nov) son las 96 llamadas auditadas: 58 de
 *     Mentoría 12 semanas y 38 del Programa grupal.
 *   · Objeciones: 22, 17 y 11 menciones en las 96 (Jarvis); en Mentoría 13,
 *     10 y 6 de sus 58 llamadas («la pareja», 13 de 58, como dice Jarvis), y
 *     en el Programa grupal el resto: 9, 7 y 5 de 38.
 *   · Ventas: 15 de Mentoría ($60,000, ticket de $4,000 como la venta de
 *     Carla P.) y 9 del Programa grupal ($24,500): 24 ventas y $84,500, los
 *     totales del período.
 *   · Los porcentajes son la parte de las llamadas de esa oferta en que
 *     aparece cada cosa; las distribuciones (facturación, cómo llegó) suman 100.
 *
 * Solo datos de negocio: qué hace, en qué etapa está, cuánto factura (en
 * rangos) y por dónde llegó. Nada de salud, religión, política, origen ni
 * otros datos sensibles. Las frases son inventadas y genéricas; ninguna es de
 * un cliente real.
 */

export type AvatarPeriod = {
  calls: number
  /** Ventas y vendido de esas llamadas. */
  sales: number
  sold: number
  range: string
  /** En el orden de los textos de la oferta. Porcentaje de las llamadas. */
  pains: readonly number[]
  desires: readonly number[]
  /** Menciones, en el orden de `objections`. */
  objections: readonly number[]
  /** Cuántas llamadas dicen algo parecido a cada frase. */
  phrases: readonly number[]
  /** Distribuciones que suman 100, en el orden de `revenueRanges` y `sources`. */
  revenue: readonly number[]
  sources: readonly number[]
  /** Lo que cambió respecto del otro período, en una línea. */
  note: string
}

export type AvatarOffer = {
  name: string
  role: string
  stage: string
  pains: readonly string[]
  desires: readonly string[]
  phrases: readonly string[]
  periods: readonly [AvatarPeriod, AvatarPeriod]
}

export const avatar = {
  title: 'Avatar real',
  sub: 'Quién llega de verdad a tus llamadas, armado con lo que dice en ellas',
  periods: ['Este período', 'Últimos 6 meses'],
  basedOn: ['Basado en', 'llamadas auditadas'],
  labels: {
    role: 'Rol y negocio',
    stage: 'Etapa',
    revenue: 'Facturación aproximada al mes',
    source: 'Cómo llegó',
    changed: 'Lo que cambió',
    pains: 'Dolores',
    painsSub: 'Lo que le duele hoy',
    desires: 'Deseos',
    desiresSub: 'Lo que quiere lograr',
    objections: 'Objeciones',
    objectionsSub: 'Lo que frena la compra',
    phrases: 'Frases que se repiten',
    phrasesSub: 'Cómo lo dice el lead, con sus palabras. Ejemplos tipo, sin datos de nadie.',
    ofCalls: 'de las llamadas',
    mentions: 'menciones',
    similar: (n: number) => `algo parecido en ${n} llamadas`,
  },
  kpis: {
    sales: 'Ventas',
    salesNote: (calls: number) => `de ${calls} llamadas con este avatar`,
    close: 'Cierre por llamada',
    closeNote: 'ventas ÷ llamadas',
    sold: 'Vendido',
    soldNote: 'lo acordado en esas ventas',
    ticket: 'Ticket promedio',
    ticketNote: 'vendido ÷ ventas',
  },
  revenueRanges: ['Menos de $5K', '$5K – $15K', '$15K – $40K', 'Más de $40K'],
  sources: ['Webinar', 'Anuncio directo a la agenda', 'Referido u orgánico'],
  objections: ['Tengo que consultarlo con mi pareja', 'Ahora no tengo el dinero', 'Ya probé un curso y no funcionó'],
  foot: 'Se arma solo con las llamadas auditadas de cada oferta. Cambia la oferta o el período y se vuelve a calcular.',
  offers: [
    {
      name: 'Mentoría 12 semanas',
      role: 'Tiene un negocio de servicios o de formación, con un equipo de 2 a 6 personas',
      stage: 'Ya vende todos los meses, pero todo pasa por su tiempo',
      pains: [
        'Invierte en anuncios y no sabe cuál le trae las ventas',
        'Si se desconecta una semana, el negocio se frena',
        'Su equipo de ventas no tiene un proceso que se pueda medir',
        'Pierde leads entre el anuncio y la llamada',
      ],
      desires: [
        'Que el equipo venda sin depender de su tiempo',
        'Decidir con números, no a intuición',
        'Pasar al siguiente escalón de facturación con orden',
      ],
      phrases: [
        'Gasto en anuncios todos los meses y no sé cuál me está trayendo las ventas.',
        'Si me desconecto una semana, se cae todo.',
        'Mi equipo hace lo que puede, pero no tengo cómo medirlo.',
        'Quiero dejar de apagar incendios y dedicarme a crecer.',
      ],
      periods: [
        {
          calls: 58,
          sales: 15,
          sold: 60000,
          range: '6 oct – 16 nov',
          pains: [62, 55, 41, 33],
          desires: [58, 47, 39],
          objections: [13, 10, 6],
          phrases: [19, 14, 11, 9],
          revenue: [9, 47, 36, 8],
          sources: [55, 31, 14],
          note: 'El webinar trae más de la mitad: 55 %, contra 46 % en los últimos 6 meses.',
        },
        {
          calls: 312,
          sales: 74,
          sold: 296000,
          range: 'jun – nov',
          pains: [58, 51, 44, 30],
          desires: [54, 45, 41],
          objections: [61, 58, 37],
          phrases: [94, 71, 63, 48],
          revenue: [12, 49, 32, 7],
          sources: [46, 38, 16],
          note: 'En 6 meses, «la pareja» y «el dinero» pesan casi lo mismo: 61 y 58 menciones.',
        },
      ],
    },
    {
      name: 'Programa grupal',
      role: 'Trabaja por su cuenta o tiene un negocio chico que empieza a vender en línea',
      stage: 'Vende de forma irregular; busca un sistema que se repita cada mes',
      pains: [
        'Vende bien un mes y al siguiente no entra nada',
        'No sabe por dónde empezar con la pauta',
        'Hace todo sin ayuda y no le alcanza el tiempo',
        'Compró cursos sueltos y se quedó a medias',
      ],
      desires: [
        'Un sistema de ventas que se repita cada mes',
        'Avanzar acompañado de otros en la misma etapa',
        'Llegar a sus primeros $10K al mes',
      ],
      phrases: [
        'Un mes vendo bien y al siguiente no entra nada.',
        'Ya compré dos cursos y no terminé ninguno.',
        'Necesito que alguien me diga qué hacer primero.',
        'Hago todo yo: el contenido, los anuncios y las llamadas.',
      ],
      periods: [
        {
          calls: 38,
          sales: 9,
          sold: 24500,
          range: '6 oct – 16 nov',
          pains: [66, 52, 45, 29],
          desires: [61, 42, 38],
          objections: [9, 7, 5],
          phrases: [14, 9, 8, 7],
          revenue: [44, 41, 12, 3],
          sources: [68, 19, 13],
          note: 'Llega casi todo por webinar (68 %) y factura menos que el de Mentoría.',
        },
        {
          calls: 196,
          sales: 43,
          sold: 116500,
          range: 'jun – nov',
          pains: [63, 55, 47, 34],
          desires: [59, 44, 40],
          objections: [41, 44, 30],
          phrases: [71, 52, 46, 39],
          revenue: [47, 39, 11, 3],
          sources: [61, 23, 16],
          note: 'En 6 meses, «no tengo el dinero» es la objeción que más se repite: 44 menciones.',
        },
      ],
    },
  ] as AvatarOffer[],
}
