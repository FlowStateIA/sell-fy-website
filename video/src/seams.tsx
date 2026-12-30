import type { CSSProperties, ReactNode } from 'react'
import { AbsoluteFill, Easing, Img, interpolate, interpolateColors, staticFile, useCurrentFrame } from 'remotion'

import { Sfx } from './kit'
import type { SfxName } from './sfx'
import { C, FONT, H, W } from './theme'

/**
 * LAS COSTURAS: lo que pasa entre un bloque y el siguiente. «La venta no se
 * detiene»: en cada cambio de bloque algo cruza el corte y la cámara avanza a
 * la derecha, la dirección del camino Anuncio → Comisión.
 *
 * Todo sale de la tabla `SEAMS` (una fila por corte) y lo monta src/Vsl.tsx:
 *  - `Envelope` envuelve cada bloque: le da su entrada y su salida.
 *  - `SeamOverlay` dibuja encima lo que cruza: el punto viajero (`Traveller`) o
 *    una ficha que cambia de forma (`Morph`).
 *  - `SeamSound` pone la firma de sonido del corte.
 * Las composiciones de un bloque suelto (C<N> y src/harness.tsx) no llevan
 * costura: el primer bloque de un tramo no tiene entrada y el último no tiene
 * salida.
 *
 * EL RELOJ, igual en todos los cortes. g = cuadro local del bloque que entra
 * (g = 0 es su montaje, 0,8 s antes de su voz):
 *   g = -6    termina la última palabra del saliente
 *   g = -4    el saliente se adelanta y el viajero despega
 *   g = 0…12  cruce (el frente de 'viaje' sale del cuadro en g = 9 y el telón llega arriba en g = 8)
 *   g = land  aterrizaje (10 si no se dice otra cosa), con el golpe
 *   g = 24    primera palabra del entrante
 * El saliente sigue montado hasta g = 19 o 20: nada de la costura puede
 * necesitarlo después.
 *
 * QUIÉN VA ENCIMA. El entrante va encima del saliente, menos en 'encoge': ahí
 * Vsl sube al saliente (zIndex 1) para que se encoja sobre el entrante. Por eso
 * un bloque no puede dejar pintado nada a cuadro completo fuera de lo que se
 * encoge (`style`): el suelo de su entrada dura solo FLOOR_FRAMES, y el fondo
 * de salida (`backing`) no se pone en 'encoge'. No puede haber dos 'encoge'
 * seguidos (los dos bloques quedarían subidos y el segundo taparía al primero).
 *
 * CÓMO SE DECLARA UNA COSTURA. `SEAMS[n]` es la costura con la que ENTRA el
 * bloque n (el corte n-1 → n). Coordenadas de pantalla, en px de 1920×1080.
 *   kind     'viaje' (por defecto): el entrante llega por la derecha tras un frente difuminado
 *            'telon':  sube desde abajo con borde duro (cuando lo de abajo del saliente ya es el fondo del entrante)
 *            'relevo': el saliente se disuelve y el entrante aparece (sin doble exposición), y encima una ficha que viaja y
 *                      cambia de forma: tapa la pieza real del saliente (`from`) y se posa en la del entrante (`to`). Solo entre tonos iguales.
 *            'encoge': el saliente entero se encoge hasta el rectángulo `to` del entrante
 *            'calce':  fundido de 8 cuadros sin movimiento (cuando los dos lados muestran lo mismo)
 *            'sigue':  la cámara sigue al punto. Los dos bloques tienen la misma pieza en sitios distintos (`a` en el saliente,
 *                      `b` en el entrante): el saliente se desplaza con el viajero y el entrante llega con él mientras se
 *                      funden, de modo que la pieza no se despega nunca de ninguno de los dos. Solo entre tonos iguales.
 *   a, b     el punto viajero: sale de `a` (lo último que cargó el saliente) y aterriza en `b` (lo primero que enciende el entrante).
 *            Sin `a` y `b` no hay viajero.
 *   ctrl     punto de control de su curva; si falta, un arco suave hacia arriba (`arc: 'alto'` lo levanta mucho)
 *   land     cuadro g en que aterriza (10)
 *   from, to rectángulos [x, y, ancho, alto] de la ficha de 'relevo' y destino de 'encoge'
 *   rot, radius, color0, color1, ring   forma de la ficha de 'relevo': giro final, radio, color inicial y final, y contorno inicial (se apaga en 4 cuadros)
 *   label, labelFrom, labelTo   rótulo que la ficha lleva de un lado al otro, y dónde va al salir y al llegar (para que calce con el texto real)
 *   labels   más rótulos sobre la ficha, cada uno con su sitio (`to`, y `from` si cambia en el viaje), color y espaciado. Con `show`
 *            ([g0, g1]) el rótulo aparece en pleno viaje: es el texto de la pieza del entrante, para que la ficha no cruce en blanco
 *   mark, markFrom, markTo      dibujo que la ficha lleva centrado (un archivo de public/, p. ej. el símbolo de SellNode) y su ancho en px al salir y al llegar
 *   glass    la ficha de 'relevo' termina como vidrio oscuro del kit (filo y brillo de arriba), para posarse sobre una pieza de vidrio
 *   fadeIn   cuadros g entre los que aparece el entrante de un 'relevo' ([5, 10] si falta)
 *   slot     en 'relevo', el entrante aparece con el hueco de `to` vacío (girado `rot`, como la ficha) hasta el aterrizaje: la pieza
 *            real no asoma por los bordes de la ficha mientras esta termina de llegar
 *   tint     color del viajero (halo, estela y anillo); rojo si falta. `dot` es su tamaño (1,25 si falta)
 *   size     tamaño del sonido: 's' (barrido-m), 'm' (barrido-l, golpe más fuerte) o 'l' (sin golpe: el boom va en HITS de music.ts)
 *   accent   el sonido propio del corte en el aterrizaje ('pop', 'toque', 'clic', 'campana', 'dinero'…) y `accentVol`
 *   subida, paso, golpe, pasoPitch, golpePitch   retoques de la firma (volúmenes y afinación); 0 apaga la pieza
 *
 * CÓMO SE CALIBRA. Las coordenadas dependen del empuje de cámara de cada
 * bloque, así que se miden en cuadros reales:
 *   SEAM=4 node capture/stills.mjs Vsl <carpeta> -4 0 4 8 12 16 22
 * saca esos cuadros g de la costura 3 → 4 (ver capture/stills.mjs). Hay que
 * volver a medir una costura cuando se edita el final del bloque saliente o el
 * principio del entrante.
 */

export type Pt = [number, number]
export type Rect = [number, number, number, number]
/** Dónde va el rótulo dentro de la ficha de 'relevo': [px desde su borde izquierdo, centro vertical como fracción de su alto, tamaño de letra]. */
export type LabelAt = [number, number, number]
/** Un rótulo más sobre la ficha de 'relevo'. `from` y `to` como `labelFrom` y `labelTo`; `show` = cuadros g entre los que aparece. */
export type SeamLabel = { text: string; to: LabelAt; from?: LabelAt; color?: string; tracking?: string; show?: [number, number] }
export type SeamKind = 'viaje' | 'telon' | 'relevo' | 'encoge' | 'calce' | 'sigue'

export type Seam = {
  kind?: SeamKind
  a?: Pt
  b?: Pt
  ctrl?: Pt
  arc?: 'alto'
  land?: number
  from?: Rect
  to?: Rect
  rot?: number
  radius?: number
  color0?: string
  color1?: string
  label?: string
  labelFrom?: LabelAt
  labelTo?: LabelAt
  labels?: SeamLabel[]
  ring?: string
  mark?: string
  markFrom?: number
  markTo?: number
  glass?: boolean
  fadeIn?: [number, number]
  slot?: boolean
  tint?: string
  dot?: number
  size?: 's' | 'm' | 'l'
  accent?: SfxName
  accentVol?: number
  subida?: number
  paso?: number
  golpe?: number
  pasoPitch?: number
  golpePitch?: number
}

/**
 * Tono con que cierra cada bloque: es lo que se ve detrás cuando el saliente deriva (una franja a la derecha, justo
 * delante del frente del entrante). El 11 cierra con la app bajo un velo gris, que no es ni marfil ni negro: lleva
 * negro, el tono del bloque 12 que le entra, para que la franja se lea como parte del frente y no como un destello claro.
 */
export const ENDS: Record<number, 'black' | 'ivory'> = {
  1: 'black', 2: 'black', 3: 'black', 4: 'ivory', 5: 'black', 6: 'black', 7: 'ivory',
  8: 'black', 9: 'ivory', 10: 'ivory', 11: 'black', 12: 'black', 13: 'black', 14: 'black',
}

/**
 * Tono con que abre cada bloque. Es el suelo que lleva debajo al entrar: mientras llega desde la derecha, la franja que
 * todavía no cubre se ve de su propio tono y no deja pasar al saliente. Hay que revisarlo si un bloque cambia su primera escena.
 */
export const STARTS: Record<number, 'black' | 'ivory'> = {
  1: 'black', 2: 'black', 3: 'black', 4: 'black', 5: 'black', 6: 'black', 7: 'black',
  8: 'black', 9: 'black', 10: 'black', 11: 'black', 12: 'black', 13: 'black', 14: 'ivory',
}

export const SEAMS: Record<number, Seam> = {
  // 1 → 2. La costura más importante: el nodo de luz de «Hoy, el sistema eres tú» baja hasta donde nace SellNode en el
  // bloque 2, y la cámara baja con él. Los dos bloques tienen el nodo (el 1 en `a`, bajo la punta del cursor; el 2 en `b`,
  // latiendo entre las fichas sueltas), así que es un corte por coincidencia: las ventanas se funden en fichas alrededor
  // de una luz que no se apaga. El viajero es marfil, como el nodo en los dos lados. Sin golpe: el remate es el boom de
  // «SellNode», que va en HITS de music.ts.
  2: { kind: 'sigue', a: [960, 600], b: [960, 752], tint: C.ivory, dot: 0.9, size: 'l', golpe: 0 },
  // 2 → 3. El punto sale del nodo «Cobro» del camino y cae en la pila de fichas de c3, con su tercera ficha.
  3: { a: [1440, 696], b: [1360, 668], size: 's', accent: 'pop', accentVol: 0.24 },
  // 3 → 4. Del borde de la ficha «Cobrado» al Anuncio 1, un cuadro antes de que salte el aro de c4.
  4: { a: [1225, 486], b: [1270, 280], land: 8, size: 's', accent: 'toque', accentVol: 0.2 },
  // 4 → 5. Del «$» de «$11,600» al nodo «Captación»: todo cambia de marfil a negro menos el punto.
  // `b` es el nodo medido en g = 12 (en c5 está en (250, 800), pero el empuje de cámara de su escena ya lo trae corrido).
  5: { a: [150, 845], b: [232, 806], land: 11, size: 'm', accent: 'pop', accentVol: 0.24, golpePitch: 0.8 },
  // 5 → 6. Del quinto visto verde, bajo la Z, al horario ya tomado del calendario.
  6: { a: [1556, 592], b: [1311, 654], size: 's', accent: 'campana', accentVol: 0.26 },
  // 6 → 7. La ficha de Carla pasa de mano: de la venta atribuida a su llamada.
  // `from` tapa la ficha con su borde salvia y la píldora del anuncio que la pisa por arriba; `to` es la ficha CALLS[0] de c7 ya asentada.
  // `slot`: la ficha real de c7 (gris mientras el bloque aparece) espera al aterrizaje; sin él asomaba por la izquierda de la que llega.
  7: {
    kind: 'relevo', from: [1284, 450, 551, 366], to: [157, 440, 640, 87], rot: -5.2, radius: 36, ring: C.sage, slot: true,
    label: 'Carla P.', labelFrom: [160, 0.483, 70.4], labelTo: [90.2, 0.5205, 53.5],
    size: 'm', accent: 'pop', accentVol: 0.26, golpe: 0.3,
  },
  // 7 → 8. De la ficha de Laura M. al cabezal de la grabación.
  8: { a: [390, 907], b: [165, 720], land: 12, size: 's', accent: 'clic', accentVol: 0.24, golpe: 0.42, golpePitch: 0.8 },
  // 8 → 9. El cliente se vuelve su compra: la ficha del avatar se aplana hasta la barra «UNA VENTA».
  // La ficha no cruza en blanco: en pleno viaje le sale el texto de la barra de c9 («UNA VENTA» y «$5,000»), puesto para
  // que calce con el real al posarse (g = 10; la cifra real termina de contar en g = 11, ya debajo de la ficha).
  // `to` es la barra medida en g = 11 a 13 (el empuje de cámara de la escena la trae un 2,4 % más grande que en c9).
  // `slot`: la barra real espera al aterrizaje; sin él asomaba en gris por la izquierda de la ficha.
  9: {
    kind: 'relevo', from: [727, 399, 1105, 536], to: [100, 519, 1720, 308], radius: 36, ring: C.sage, slot: true,
    labels: [
      { text: 'UNA VENTA', to: [45.7, 0.2125, 57.35], color: C.soft, tracking: '0.08em', show: [-1, 4] },
      { text: '$5,000', to: [45.6, 0.6137, 174.1], tracking: '-0.05em', show: [-1, 4] },
    ],
    size: 'm', accent: 'dinero', accentVol: 0.34, golpe: 0.3,
  },
  // 9 → 10. El riel sube como telón; el punto va de «Ingresos» al nodo «Cobro» por la línea del recorrido.
  10: { kind: 'telon', a: [290, 950], b: [1180, 730], ctrl: [420, 730], land: 13, size: 'm', accent: 'dinero', accentVol: 0.36, pasoPitch: 1.1, golpe: 0.3 },
  // 10 → 11. El cuadro entero se vuelve una casilla del tablero (BOARD de c11).
  11: { kind: 'encoge', to: [860, 430, 941, 529], land: 13, size: 'm', accent: 'clic', accentVol: 0.26 },
  // 11 → 12. De Jarvis al equipo humano: el punto sale del símbolo de SellNode del avatar de Jarvis y cae en el símbolo
  // de la píldora del equipo, mientras todo lo demás pasa de la app en marfil al escenario negro.
  12: { a: [96, 471], b: [190, 570], land: 11, dot: 1, size: 'l', golpe: 0.3, accent: 'pop', accentVol: 0.22 },
  // 12 → 13. El símbolo pasa de mano: el círculo marfil con el símbolo de la píldora «EQUIPO SELLNODE» crece hasta el
  // nodo de vidrio con el que abre c13 (300 px en el centro). Negro sobre negro: lo demás se disuelve, y como c13 abre
  // casi vacío (el nodo y un rótulo) entra antes de lo normal, para que el escenario no se apague en medio.
  13: {
    kind: 'relevo', from: [136, 515, 120, 120], to: [810, 398, 300, 300], radius: 81, color0: '#F1EFE9', color1: '#121415', glass: true,
    mark: 'brand/sellnode-simbolo.svg', markFrom: 71, markTo: 172, fadeIn: [1, 9], slot: true,
    size: 's', golpe: 0.3, accent: 'pop', accentVol: 0.24,
  },
  // 13 → 14. Hacia el cierre, recogida: el punto sale del nodo de SellNode por donde le entra el hilo de la izquierda y
  // sube al nodo «Anuncio» de la línea de c14, justo cuando sale de ahí su señal de tinta (cuadro 12 de c14, que ya trae
  // su `toque`: por eso no hay acento). Sin golpe: el boom del cambio de acto va en HITS de music.ts.
  14: { a: [960, 928], b: [213, 752], ctrl: [330, 930], land: 12, dot: 1, size: 'l', golpe: 0 },
}

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const
/** La curva del cruce: arranca con peso y frena largo. */
const FRONT = Easing.bezier(0.65, 0, 0.15, 1)

const grow = ([x, y, w, h]: Rect, d: number): Rect => [x - d, y - d, w + 2 * d, h + 2 * d]

/**
 * Recorte con un hueco de esquinas redondas (para levantar una pieza del saliente cuando la ficha de 'relevo' se la
 * lleva, o guardar la del entrante hasta que llega). `rot` gira el hueco en grados alrededor de su centro, como gira la ficha.
 */
function holePath([x, y, w, h]: Rect, r: number, rot = 0) {
  const k = Math.min(r, w / 2, h / 2)
  const cx = x + w / 2
  const cy = y + h / 2
  const cos = Math.cos((rot * Math.PI) / 180)
  const sin = Math.sin((rot * Math.PI) / 180)
  const at = (px: number, py: number) => `${+(cx + (px - cx) * cos - (py - cy) * sin).toFixed(2)} ${+(cy + (px - cx) * sin + (py - cy) * cos).toFixed(2)}`
  const arc = `A${k} ${k} 0 0 1 `
  // Los cuatro lados y las cuatro esquinas, en el sentido de las agujas del reloj desde arriba a la izquierda.
  return `path(evenodd, "M0 0H${W}V${H}H0Z M${at(x + k, y)}L${at(x + w - k, y)}${arc}${at(x + w, y + k)}L${at(x + w, y + h - k)}${arc}${at(x + w - k, y + h)}L${at(x + k, y + h)}${arc}${at(x, y + h - k)}L${at(x, y + k)}${arc}${at(x + k, y)}Z")`
}

/** Punto de control de la curva del viajero: en 'sigue', si no se da, va en línea recta (los bloques se mueven con él). */
const seamCtrl = (seam: Seam): Pt | undefined => seam.ctrl ?? (seam.kind === 'sigue' && seam.a && seam.b ? [(seam.a[0] + seam.b[0]) / 2, (seam.a[1] + seam.b[1]) / 2] : undefined)

/** Dónde está el viajero de una costura en el cuadro g (la misma cuenta que hace `Traveller`). */
function followAt(seam: Seam, g: number): Pt {
  const t = interpolate(g, [-2, seam.land ?? 10], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) })
  return travelPath(seam.a!, seam.b!, seamCtrl(seam), seam.arc)(t)
}

/* ─────────────── La envoltura de cada bloque ─────────────── */

/**
 * Cuadros que un bloque lleva su suelo de entrada. Tiene que cubrir lo que el saliente sigue montado debajo: hoy hasta
 * g = 19 o 20, y nunca más de 42 (PRE + HOLD de Vsl, si dos voces quedaran pegadas). Después no hace falta: debajo solo
 * queda el fondo negro de Vsl, y un bloque que abre en marfil ya pinta su propio fondo.
 */
const FLOOR_FRAMES = 45

/**
 * Envuelve un bloque dentro de su `Sequence`. `enter` es la costura con la que
 * entra (falta en el primer bloque del tramo) y `exit` la del bloque siguiente
 * (falta en el último); `exitAt` es el cuadro local en que monta el siguiente.
 * `toneOut` es el tono con que cierra el bloque (ENDS) y `toneIn` el tono con
 * que abre (STARTS).
 */
export function Envelope({ enter, exit, exitAt = 0, toneOut = 'black', toneIn = 'black', children }: { enter?: Seam; exit?: Seam; exitAt?: number; toneOut?: 'black' | 'ivory'; toneIn?: 'black' | 'ivory'; children: ReactNode }) {
  const f = useCurrentFrame()
  // `outer` no se mueve: lleva el frente (máscara o recorte) y el suelo. `style` mueve el bloque por dentro.
  const outer: CSSProperties = {}
  const style: CSSProperties = {}
  let backing = false
  let edge: number | null = null // borde superior del telón, en px

  if (enter && f < 16) {
    const kind = enter.kind ?? 'viaje'
    const p = interpolate(f, [0, 12], [0, 1], { ...clamp, easing: FRONT })
    if (kind === 'viaje') {
      // Un frente difuminado que avanza de derecha a izquierda. Recorre un 140 % del ancho: sale del cuadro con
      // velocidad (g = 9) en vez de frenar justo en el borde, donde dejaba una franja del saliente tres cuadros.
      const lead = p * 140 - 30
      if (lead < 100) {
        const mask = `linear-gradient(to left, #000 ${lead}%, transparent ${lead + 30}%)`
        outer.maskImage = mask
        outer.WebkitMaskImage = mask
      }
      // …y el bloque que llega desde la derecha y se asienta: todavía se mueve cuando el frente lo destapa, así
      // el cruce se lee como un paneo que sigue y no como un barrido entre dos imágenes quietas.
      const s = interpolate(f, [0, 12], [1, 0], { ...clamp, easing: Easing.out(Easing.cubic) })
      if (f < 12) style.transform = `translateX(${240 * s}px) scale(${1 + 0.03 * s})`
    } else if (kind === 'telon') {
      // Igual que el frente: el telón pasa de largo el borde de arriba (g = 8) en vez de frenar sobre él.
      const up = Math.min(1, p * 1.1)
      if (up < 1) {
        outer.clipPath = `inset(${(1 - up) * 100}% 0 0 0)`
        edge = (1 - up) * H
      }
    } else if (kind === 'relevo') {
      // Aparece cuando el saliente ya casi se fue: los dos titulares no se pisan.
      // `fadeIn` lo adelanta cuando el entrante abre casi vacío y no hay nada que se pise: así no queda un hueco negro en medio.
      outer.opacity = interpolate(f, enter.fadeIn ?? [5, 10], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) })
      // `slot`: la pieza real del entrante espera fuera de cuadro hasta que la ficha se posa, para que no se vean dos a la vez.
      // El hueco lleva el giro final de la ficha (`rot`): la pieza real está girada igual.
      if (enter.slot && enter.to && f < (enter.land ?? 10)) style.clipPath = holePath(grow(enter.to, 12), (enter.radius ?? 32) + 12, enter.rot)
    } else if (kind === 'calce') {
      outer.opacity = interpolate(f, [0, 8], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) })
    } else if (kind === 'sigue' && enter.a && enter.b) {
      // Llega pegado al viajero: su pieza (en `b`) va debajo del punto todo el trayecto, y aparece a media carrera.
      const [x, y] = followAt(enter, f)
      style.transform = `translate(${(x - enter.b[0]).toFixed(2)}px, ${(y - enter.b[1]).toFixed(2)}px)`
      outer.opacity = interpolate(f, [1, 9], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) })
    }
    // 'encoge': el entrante está entero desde su primer cuadro; lo destapa el saliente al encogerse.
  }

  if (exit && f >= exitAt - 4) {
    const kind = exit.kind ?? 'viaje'
    const g = f - exitAt
    if (kind === 'viaje') {
      // La otra mitad de la misma curva: el saliente se adelanta y deriva a la izquierda, ya con velocidad
      // (20 a 30 px por cuadro) cuando el frente lo alcanza en g = 4 a 7.
      const e = interpolate(g, [-4, 10], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) })
      style.transform = `translateX(${-260 * e}px) scale(${1 + 0.03 * e})`
      backing = true
    } else if (kind === 'encoge' && exit.to) {
      // El cuadro entero se encoge hasta el rectángulo `to` y se funde sobre la pieza real.
      const p = interpolate(g, [-2, exit.land ?? 13], [0, 1], { ...clamp, easing: FRONT })
      const [x, y, w] = exit.to
      const k = 1 + (w / W - 1) * p
      style.transformOrigin = '0 0'
      style.transform = `translate(${x * p}px, ${y * p}px) scale(${k})`
      style.borderRadius = (30 * Math.min(1, p * 4)) / k
      style.overflow = 'hidden'
      style.boxShadow = `0 ${(44 * p) / k}px ${(110 * p) / k}px rgba(0,0,0,${0.55 * p})`
      style.opacity = interpolate(g, [(exit.land ?? 13) - 2, (exit.land ?? 13) + 4], [1, 0], { ...clamp, easing: Easing.inOut(Easing.cubic) })
    } else if (kind === 'relevo' && exit.from) {
      // La ficha se lleva la pieza: desde que despega, en el saliente queda su hueco.
      if (g >= -2) style.clipPath = holePath(grow(exit.from, 8), (exit.radius ?? 32) + 8)
      // …y lo demás se disuelve sobre su propio tono antes de que aparezca el entrante.
      style.opacity = interpolate(g, [-1, 6], [1, 0], { ...clamp, easing: Easing.inOut(Easing.cubic) })
      backing = true
    } else if (kind === 'sigue' && exit.a && exit.b) {
      // Se va pegado al viajero: su pieza (en `a`) sigue debajo del punto mientras el entrante se funde encima.
      const [x, y] = followAt(exit, g)
      const dx = x - exit.a[0]
      const dy = y - exit.a[1]
      const d = Math.hypot(dx, dy)
      if (d > 0.5) {
        style.transform = `translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px)`
        // El borde que el desplazamiento deja al aire se difumina sobre el suelo, en el sentido del movimiento: así la
        // luz del escenario del saliente no termina en una línea recta que cruza el cuadro.
        const mask = `linear-gradient(${((Math.atan2(dx, -dy) * 180) / Math.PI).toFixed(1)}deg, transparent 0px, #000 ${(d * 1.5).toFixed(0)}px)`
        style.maskImage = mask
        style.WebkitMaskImage = mask
      }
      backing = true
    } else {
      backing = kind !== 'encoge'
    }
  }

  // Un bloque que entra tapando al anterior lleva debajo un suelo de su propio tono (el negro que tiene en el banco de
  // pruebas, o marfil si abre en marfil). El suelo va con el frente y no con el bloque: si en sus primeros cuadros el
  // bloque no llena el cuadro (porque todavía llega desde la derecha, o por una cámara que arranca alejada), por los
  // bordes no asoma el saliente.
  // En 'sigue' el suelo tapa la franja que el entrante deja al aire mientras llega con el viajero.
  // Solo dura la entrada (FLOOR_FRAMES), que es mientras hay un saliente montado debajo. Va en `outer`, a cuadro completo
  // y sin moverse: si siguiera puesto cuando el bloque sale por 'encoge' (que es cuando Vsl lo sube por encima del
  // entrante), taparía al bloque que entra y el saliente se encogería sobre un vacío de su tono.
  const floor = enter && f < FLOOR_FRAMES && ['viaje', 'telon', 'encoge', 'sigue'].includes(enter.kind ?? 'viaje')
  return (
    <>
      {backing && <AbsoluteFill style={{ backgroundColor: toneOut === 'black' ? C.black : C.ivory }} />}
      <AbsoluteFill style={outer}>
        {floor && <AbsoluteFill style={{ backgroundColor: toneIn === 'black' ? C.black : C.ivory }} />}
        <AbsoluteFill style={style}>{children}</AbsoluteFill>
      </AbsoluteFill>
      {/* El filo del telón: una línea de luz para que se lea como una superficie que sube y no como piezas cortadas. */}
      {edge !== null && edge > 0 && <div style={{ position: 'absolute', left: 0, right: 0, top: edge - 3, height: 3, background: 'linear-gradient(to bottom, rgba(243,241,236,0), rgba(243,241,236,0.34))' }} />}
    </>
  )
}

/* ─────────────── Lo que cruza el corte ─────────────── */

/** Cuadros que la capa de la costura se monta antes del montaje del entrante, y lo que dura. */
export const OVERLAY_LEAD = 6
export const OVERLAY_FRAMES = 30

/** La curva del viajero: de `a` a `b` pasando cerca de `ctrl`. */
function travelPath(a: Pt, b: Pt, ctrl?: Pt, arc?: 'alto'): (t: number) => Pt {
  const dx = b[0] - a[0]
  const dy = b[1] - a[1]
  const dist = Math.hypot(dx, dy)
  // Sin punto de control: un arco hacia arriba, proporcional al trayecto.
  const c: Pt = ctrl ?? [(a[0] + b[0]) / 2, Math.min(a[1], b[1]) - (arc === 'alto' ? Math.max(260, dist * 0.35) : Math.max(70, dist * 0.22)) + Math.abs(dy) * 0.25]
  return t => {
    const u = 1 - t
    return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]
  }
}

/** Una cinta que sigue `pts` (el primero es la cabeza) y se afina de `half` px de medio ancho a cero. */
function ribbon(pts: Pt[], half: number) {
  const n = pts.length - 1
  const left: string[] = []
  const right: string[] = []
  let nx = 0
  let ny = 0
  for (let i = 0; i <= n; i++) {
    const p = pts[Math.max(0, i - 1)]
    const q = pts[Math.min(n, i + 1)]
    const d = Math.hypot(q[0] - p[0], q[1] - p[1])
    // Donde el punto todavía no se movía los puntos coinciden: se conserva la última normal.
    if (d > 0.01) {
      nx = -(q[1] - p[1]) / d
      ny = (q[0] - p[0]) / d
    }
    const h = half * (1 - i / n)
    left.push(`${(pts[i][0] + nx * h).toFixed(1)} ${(pts[i][1] + ny * h).toFixed(1)}`)
    right.unshift(`${(pts[i][0] - nx * h).toFixed(1)} ${(pts[i][1] - ny * h).toFixed(1)}`)
  }
  return `M${left.join('L')}L${right.join('L')}Z`
}

/**
 * El viajero: el punto blanco con halo rojo del camino de una venta (el `head`
 * del bloque 2). Nace con un pop sobre `a`, cruza el corte con estela y
 * aterriza en `b` con un anillo. `color` cambia el halo (marfil en 1 → 2, donde
 * el punto es el nodo de luz) y `size` su tamaño. Va dentro de un `Sequence` que empieza
 * OVERLAY_LEAD cuadros antes del montaje del bloque entrante.
 */
export function Traveller({ a, b, ctrl, arc, land = 10, size = 1.25, color = C.red }: { a: Pt; b: Pt; ctrl?: Pt; arc?: 'alto'; land?: number; size?: number; color?: string }) {
  const frame = useCurrentFrame()
  const g = frame - OVERLAY_LEAD
  if (g < -4 || g > land + 9) return null
  const path = travelPath(a, b, ctrl, arc)
  const at = (gg: number) => path(interpolate(gg, [-2, land], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) }))
  const [x, y] = at(g)
  // Nace con un pop de 3 cuadros y, al aterrizar, se entrega a la pieza real.
  const born = interpolate(g, [-4, -2.5, -1], [0, 1.35, 1], { ...clamp, easing: Easing.out(Easing.cubic) })
  const gone = interpolate(g, [land + 1, land + 7], [1, 0], { ...clamp, easing: Easing.in(Easing.cubic) })
  const k = size * born * (0.55 + 0.45 * gone)
  const R = 20 * size
  // La estela: una cinta que sigue las posiciones de los 7 cuadros anteriores y se afina hacia atrás. Es una sola
  // forma por capa (no tramos sueltos, que a tamaño real se veían como una ristra de cuentas).
  const pts = Array.from({ length: 29 }, (_, i) => at(g - i * 0.25))
  const tailEnd = pts[pts.length - 1]
  const tailOn = Math.hypot(x - tailEnd[0], y - tailEnd[1]) > 6
  const head = R * size // radio del núcleo ya escalado
  const ring = interpolate(g, [land, land + 8], [0, 1], clamp)
  const ringR = interpolate(ring, [0, 1], [22, 96], { easing: Easing.out(Easing.cubic) }) * size
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0 }}>
        <defs>
          <radialGradient id="seam-halo">
            <stop offset="0%" stopColor={color} stopOpacity={0.75} />
            <stop offset="45%" stopColor={color} stopOpacity={0.32} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </radialGradient>
        </defs>
        {/* Estela: halo ancho y cuerpo del color del viajero (rojo si no se dice otro) y un filo blanco, los tres apagándose de la cabeza a la cola. */}
        {tailOn && (
          <g opacity={gone}>
            <defs>
              {(
                [
                  ['seam-tail-a', color, 0.26, 1],
                  ['seam-tail-b', color, 0.9, 1],
                  ['seam-tail-c', '#fff', 0.95, 0.62],
                ] as const
              ).map(([id, color, alpha, reach]) => (
                <linearGradient key={id} id={id} gradientUnits="userSpaceOnUse" x1={x} y1={y} x2={x + (tailEnd[0] - x) * reach} y2={y + (tailEnd[1] - y) * reach}>
                  <stop offset="0%" stopColor={color} stopOpacity={alpha} />
                  <stop offset="100%" stopColor={color} stopOpacity={0} />
                </linearGradient>
              ))}
            </defs>
            <path d={ribbon(pts, head * 1.05)} fill="url(#seam-tail-a)" />
            <path d={ribbon(pts, head * 0.6)} fill="url(#seam-tail-b)" />
            <path d={ribbon(pts, head * 0.22)} fill="url(#seam-tail-c)" />
          </g>
        )}
        {/* Anillo de aterrizaje. */}
        {ring > 0 && ring < 1 && (
          <>
            <circle cx={b[0]} cy={b[1]} r={ringR} fill="none" stroke={color} strokeOpacity={0.35 * (1 - ring)} strokeWidth={16 * size * (1 - ring * 0.5)} />
            <circle cx={b[0]} cy={b[1]} r={ringR} fill="none" stroke="#fff" strokeOpacity={0.95 * (1 - ring)} strokeWidth={5 * size * (1 - ring * 0.6)} />
          </>
        )}
        {k > 0.01 && (
          <g transform={`translate(${x} ${y}) scale(${k})`} opacity={Math.min(1, gone * 1.6)}>
            <circle r={R * 3.4} fill="url(#seam-halo)" />
            <circle r={R} fill="#fff" stroke={color} strokeWidth={4} />
          </g>
        )}
      </svg>
    </AbsoluteFill>
  )
}

/**
 * La ficha de 'relevo': un rectángulo redondeado que tapa la pieza real del
 * saliente (`from`), viaja y cambia de forma hasta la pieza real del entrante
 * (`to`), y se desvanece sobre ella.
 */
export function Morph({ from, to, color0 = '#fff', color1, radius = 32, rot = 0, label, labelFrom = [36, 0.5, 56], labelTo = [36, 0.5, 56], labels = [], ring, land = 10, mark, markFrom, markTo, glass }: { from: Rect; to: Rect; color0?: string; color1?: string; radius?: number; rot?: number; label?: string; labelFrom?: LabelAt; labelTo?: LabelAt; labels?: SeamLabel[]; ring?: string; land?: number; mark?: string; markFrom?: number; markTo?: number; glass?: boolean }) {
  const frame = useCurrentFrame()
  const g = frame - OVERLAY_LEAD
  if (g < -4 || g > land + 3) return null
  const appear = interpolate(g, [-4, -2], [0, 1], clamp)
  const vanish = interpolate(g, [land, land + 3], [1, 0], clamp)
  const p = interpolate(g, [-2, land], [0, 1], { ...clamp, easing: FRONT })
  const mix = (i: number) => from[i] + (to[i] - from[i]) * p
  // Los rótulos que lleva: el de siempre (`label`) y los demás (`labels`).
  const texts: SeamLabel[] = [...(label ? [{ text: label, from: labelFrom, to: labelTo }] : []), ...labels]
  const w = mix(2)
  const h = mix(3)
  // Un arco leve: la ficha se levanta a mitad de camino.
  const lift = Math.sin(Math.PI * p) * Math.min(90, Math.hypot(to[0] - from[0], to[1] - from[1]) * 0.08)
  const fill = color1 ? interpolateColors(p, [0, 1], [color0, color1]) : color0
  const thin = Math.min(w, h) < 24
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <div
        style={{
          position: 'absolute',
          left: mix(0),
          top: mix(1) - lift,
          width: w,
          height: h,
          borderRadius: Math.min(radius, h / 2),
          backgroundColor: fill,
          // Vidrio del kit al llegar: el brillo de arriba y el filo entran con el cambio de forma.
          backgroundImage: glass ? `linear-gradient(180deg, rgba(255,255,255,${0.09 * p}), rgba(255,255,255,0) 42%)` : undefined,
          border: glass ? `1px solid rgba(255,255,255,${0.1 * p})` : undefined,
          boxSizing: 'border-box',
          opacity: appear * vanish,
          transform: `rotate(${rot * p}deg) scale(${1 + 0.04 * Math.sin(Math.PI * p)})`,
          boxShadow: thin ? undefined : `0 2px 6px rgba(21,23,24,0.10), 0 ${24 + 30 * Math.sin(Math.PI * p)}px ${60 + 40 * Math.sin(Math.PI * p)}px rgba(0,0,0,${0.22 + 0.2 * Math.sin(Math.PI * p)})`,
          outline: ring ? `4px solid ${ring}` : undefined,
          outlineOffset: -4,
          outlineColor: ring ? interpolateColors(g, [-2, 2], [ring, 'rgba(255,255,255,0)']) : undefined,
          overflow: 'hidden',
        }}
      >
        {mark && <Img src={staticFile(mark)} style={{ position: 'absolute', left: '50%', top: '50%', width: (markFrom ?? w * 0.5) + ((markTo ?? w * 0.5) - (markFrom ?? w * 0.5)) * p, transform: 'translate(-50%, -50%)', display: 'block' }} />}
        {texts.map((t, i) => {
          const lab = (k: number) => (t.from ?? t.to)[k] + (t.to[k] - (t.from ?? t.to)[k]) * p
          // Con `show` el rótulo no viene del saliente: aparece en pleno viaje.
          const on = t.show ? interpolate(g, t.show, [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) }) : undefined
          return (
            <div key={i} style={{ position: 'absolute', left: lab(0), top: lab(1) * h, transform: 'translateY(-50%)', fontFamily: FONT, fontWeight: 700, fontSize: lab(2), lineHeight: 1, letterSpacing: t.tracking ?? '-0.03em', fontVariantNumeric: 'tabular-nums', color: t.color ?? C.ink, whiteSpace: 'nowrap', opacity: on }}>{t.text}</div>
          )
        })}
      </div>
    </AbsoluteFill>
  )
}

/** Lo que cruza un corte, según su fila de `SEAMS`. Va en un `Sequence` que empieza OVERLAY_LEAD cuadros antes del montaje del entrante. */
export function SeamOverlay({ seam }: { seam: Seam }) {
  return (
    <>
      {seam.kind === 'relevo' && seam.from && seam.to && <Morph from={seam.from} to={seam.to} color0={seam.color0} color1={seam.color1} radius={seam.radius} rot={seam.rot} label={seam.label} labelFrom={seam.labelFrom} labelTo={seam.labelTo} labels={seam.labels} ring={seam.ring} land={seam.land} mark={seam.mark} markFrom={seam.markFrom} markTo={seam.markTo} glass={seam.glass} />}
      {seam.a && seam.b && <Traveller a={seam.a} b={seam.b} ctrl={seamCtrl(seam)} arc={seam.arc} land={seam.land} size={seam.dot} color={seam.tint} />}
    </>
  )
}

/** ¿Esta costura dibuja algo encima de los bloques? */
export const hasOverlay = (seam: Seam) => Boolean((seam.a && seam.b) || (seam.kind === 'relevo' && seam.from && seam.to))

/* ─────────────── El sonido del corte ─────────────── */

/** Cuadros que la capa de sonido se monta antes del montaje del entrante (más que el adelanto del efecto más largo de la firma) y lo que dura. */
export const SOUND_LEAD = 60
export const SOUND_FRAMES = 150

/**
 * La firma por tamaño de corte (volúmenes). El sonido entra antes que la
 * imagen y el golpe cae 0,4 s antes de la voz: hace de compás.
 *  - s: sin parada. Subida leve, barrido mediano y golpe suave.
 *  - m: cambio de capítulo. Subida, barrido grande y golpe.
 *  - l: cambio de acto. Solo el barrido grande: la subida larga, el boom y la caída de subgrave van en HITS de src/music.ts.
 */
const SIGN = {
  s: { subida: 0.2, paso: 0.3, golpe: 0.36, barrido: 'barrido-m' },
  m: { subida: 0.3, paso: 0.4, golpe: 0.5, barrido: 'barrido-l' },
  l: { subida: 0, paso: 0.42, golpe: 0, barrido: 'barrido-l' },
} as const

/**
 * Firma de sonido de una costura, con los efectos de src/sfx.ts. A `Sfx` se le
 * pasa el cuadro donde cae el momento fuerte (el adelanto lo pone él):
 *  - 'subida-corta' calla en seco en g = 0, cuando arranca el cruce;
 *  - el barrido tiene su pico en g = 5, con el frente a media pantalla;
 *  - 'golpe' y el acento propio del corte caen en el aterrizaje (g = land).
 * Va en un `Sequence` que empieza SOUND_LEAD cuadros antes del montaje del entrante.
 */
export function SeamSound({ seam }: { seam: Seam }) {
  const sign = SIGN[seam.size ?? 's']
  const at = (g: number) => SOUND_LEAD + g
  const land = seam.land ?? 10
  const subida = seam.subida ?? sign.subida
  const paso = seam.paso ?? sign.paso
  const golpe = seam.golpe ?? sign.golpe
  return (
    <>
      {subida > 0 && <Sfx at={at(0)} name="subida-corta" volume={subida} />}
      {paso > 0 && <Sfx at={at(5)} name={sign.barrido} volume={paso} pitch={seam.pasoPitch} />}
      {golpe > 0 && <Sfx at={at(land)} name="golpe" volume={golpe} pitch={seam.golpePitch} />}
      {seam.accent && <Sfx at={at(land)} name={seam.accent} volume={seam.accentVol ?? 0.24} />}
    </>
  )
}
