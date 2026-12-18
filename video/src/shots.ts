/**
 * Qué se ve en cada bloque del guion (C1 a C14). Un bloque es una animación
 * propia (`graphic`) o una o varias vistas del estudio (`views`), que se
 * reparten el tiempo del bloque según su peso. `node`: el nodo de la línea de
 * arriba que se enciende (null la oculta).
 */
export type Graphic = 'hook' | 'brand' | 'steps' | 'logos' | 'end'

export type Shot = {
  graphic?: Graphic
  views?: { id: string; label: string; weight?: number }[]
  node: number | null
}

export const SHOTS: Shot[] = [
  { graphic: 'hook', node: null },
  { graphic: 'brand', node: null },
  { views: [{ id: 'recorrido', label: 'Atribución · recorrido del lead' }], node: 0 },
  { views: [{ id: 'atribucion', label: 'Atribución · anuncios' }], node: 0 },
  {
    views: [
      { id: 'webinar-piezas', label: 'Webinars · piezas nativas' },
      { id: 'webinars', label: 'Webinars · lanzamiento' },
      { id: 'webinar-leads', label: 'Webinars · leads y rescate' },
    ],
    node: 0,
  },
  { views: [{ id: 'agendas', label: 'Calend-Fy' }], node: 1 },
  {
    views: [
      { id: 'llamadas', label: 'Llamadas · registrar venta', weight: 1.3 },
      { id: 'equipo-semanal', label: 'Equipo · semana a semana' },
    ],
    node: 4,
  },
  {
    views: [
      { id: 'auditorias', label: 'Auditorías' },
      { id: 'patrones', label: 'Auditorías · patrones' },
      { id: 'avatar', label: 'Avatar real' },
    ],
    node: 3,
  },
  {
    views: [
      { id: 'cobros', label: 'Cobros · cartera y cuotas' },
      { id: 'comisiones', label: 'Comisiones' },
      { id: 'finanzas', label: 'Finanzas' },
    ],
    node: 6,
  },
  { views: [{ id: 'servicio', label: 'Entrega de servicio' }], node: 6 },
  {
    views: [
      { id: 'analitica', label: 'Analítica · vista del dueño', weight: 1.6 },
      { id: 'jarvis', label: 'Jarvis' },
    ],
    node: 6,
  },
  { graphic: 'steps', node: null },
  { graphic: 'logos', node: null },
  { graphic: 'end', node: null },
]
