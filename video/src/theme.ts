/** Colores y medidas del video: los mismos de la marca y del sitio. */
export const C = {
  ivory: '#F3F1EC',
  card: '#FBFAF7',
  ink: '#151718',
  soft: '#5C605F',
  faint: '#8A8D8C',
  line: '#DEDBD3',
  red: '#EC3C32',
  sage: '#4F7A5E',
  black: '#0B0C0D',
}

export const FONT = '"DejaVu Sans", system-ui, sans-serif'
/** Para rótulos de contexto, cifras, relojes y texto de interfaz simulada. Siempre en negrita. */
export const MONO = '"DejaVu Sans Mono", ui-monospace, monospace'

export const W = 1920
export const H = 1080

/** La línea de nodos del recorrido de una venta: va arriba como barra de progreso. */
export const NODES = ['Anuncio', 'Agenda', 'Llamada', 'Auditoría', 'Venta', 'Cobro', 'Comisión'] as const

/**
 * Escala de letra y retícula del video. Todo en negrita: la jerarquía sale del
 * tamaño y del color, no del peso. Nada que haya que leer va por debajo de
 * `label` (en un celular el cuadro se ve cinco veces más pequeño); `micro` es
 * solo para rótulos dentro de tarjetas.
 */
export const TYPE = { slam: 210, display: 150, headline: 124, title: 104, body: 68, label: 56, micro: 44 } as const
/** Márgenes: los titulares van alineados a la izquierda en `marginX`; ningún texto pasa de `maxText` de ancho. */
export const GRID = { marginX: 120, marginY: 78, maxText: 1600 } as const
/** Grises de texto sobre marfil y sobre negro. */
export const INK = { strong: '#151718', mid: '#5C605F', soft: '#8A8D8C' } as const
export const PAPER = { strong: '#FFFFFF', mid: '#D5D7D6', soft: '#B9BCBB' } as const
