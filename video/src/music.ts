/**
 * La música del VSL: qué pista suena, desde dónde y hasta dónde, y los golpes
 * mayores de costura (subida larga, boom, caída de subgrave). Aquí solo hay
 * datos y cuentas; quien los reproduce es `Music` y `Hits` en src/Vsl.tsx.
 *
 * Nada se escribe en segundos fijos del video: todo se ancla a un bloque de
 * src/timeline.json. Si cambia el guion o la voz, `python3 prep.py` mueve los
 * anclajes solos.
 *
 * ── ANCLAJES (`Anchor`) ───────────────────────────────────────────────────
 *   'start'                              primer cuadro del video
 *   'end'                                último cuadro del video
 *   { block: 3 }                         el montaje del bloque 3 (0,8 s antes de su voz: es el corte de imagen)
 *   { block: 3, at: 'voice' }            la primera palabra del bloque 3
 *   { block: 3, at: 'voiceEnd' }         el final de su última palabra
 *   { block: 2, word: 'SellNode' }       cuando empieza esa palabra en la voz del bloque 2
 *   { block: 2, word: 'un', nth: 1 }     la segunda vez que se dice
 *   { block: 2, word: 'lugar', end: true }   cuando termina la palabra
 *   …y en cualquiera, `offset: -15`      desfase en cuadros (30 = 1 s; negativo = antes)
 * Las palabras se comparan sin tildes, mayúsculas ni signos («SellNode:» = 'sellnode').
 * Una palabra que no existe en la voz detiene el render con un error que la nombra.
 *
 * ── PISTAS (`CUES`) ───────────────────────────────────────────────────────
 *   file      archivo dentro de public/ (normalizado a -14 LUFS, con el primer tiempo en el milisegundo 0)
 *   in        anclaje donde empieza a sonar
 *   startAt   segundo del archivo desde el que empieza (a 120 BPM un compás son 2 s: usa múltiplos de 2)
 *   out       anclaje donde deja de sonar del todo
 *   fadeIn    cuadros de fundido de entrada, contados desde `in` (0 = entra de golpe, en el tiempo fuerte)
 *   fadeOut   cuadros de fundido de salida, los últimos antes de `out`. Los fundidos son de potencia constante.
 *             Para cruzar dos pistas un pulso (15 cuadros): `out` de la primera 15 cuadros después del `in` de
 *             la segunda, con fadeOut 15 y fadeIn 15.
 *   gain      ganancia propia de la pista (1 por defecto); multiplica al nivel
 *   duck      false = no se agacha bajo la voz: suena siempre al nivel «sola» (para el remate final)
 *   under, alone   niveles propios de esta pista en vez de UNDER_VOICE y ALONE (p. ej. alone 0.5 en un cambio de acto)
 *   loop      { seconds, overlap }: repite el archivo de `seconds` de largo con un cruce de `overlap` segundos
 *
 * Nivel de una pista en cada instante = nivel(t) × gain × fundidos.
 * nivel(t) vale UNDER_VOICE mientras hay voz y ALONE cuando no (`musicLevel`).
 *
 * El final: la pista que llega hasta 'end' sin declarar `fadeOut` se desvanece
 * sola en FINAL_FADE cuadros. Si declara `fadeOut` (aunque sea 0, para un
 * remate que resuena hasta el último cuadro), se respeta el suyo.
 *
 * ── GOLPES (`HITS`) ───────────────────────────────────────────────────────
 * Efectos largos que cruzan un corte: no pueden vivir en un bloque (se cortarían
 * al desmontarse) ni en la firma corta de la costura (src/seams.tsx).
 *   name      un efecto de src/sfx.ts
 *   at        anclaje del MOMENTO FUERTE: donde cae el pico o el corte en seco. El adelanto
 *             (`lead` de src/sfx.ts) lo pone `Sfx`: una 'subida-larga' con at en una palabra
 *             empieza 4 s antes y calla en esa palabra.
 *   volume    0 a 1 (boom y subcaída 0,7 a 0,9; subidas 0,3 a 0,56)
 *   pitch     afinación (solo actúa en el render, no en la vista previa)
 *
 * ── EJEMPLO COMPLETO (el plan de sonido del borrador 7) ───────────────────
 *   export const CUES: Cue[] = [
 *     // Acto 1: el dolor. Se corta con la última palabra del bloque 1.
 *     { file: 'audio/m-dolor.mp3', in: 'start', out: { block: 1, at: 'voiceEnd', offset: 6 }, fadeOut: 12 },
 *     // Acto 2: el primer tiempo cae en la palabra «SellNode» y suena hasta el corte del bloque 3.
 *     { file: 'audio/m-solucion.mp3', in: { block: 2, word: 'SellNode' }, out: { block: 3, offset: 8 }, fadeOut: 15, alone: 0.5 },
 *     // Acto 3: cruce de un pulso sobre el corte; el bloque 4 reinicia la misma pieza en el compás 9 (16 s).
 *     { file: 'audio/m-recorrido-a.mp3', in: { block: 3, offset: -7 }, out: { block: 4, offset: 8 }, fadeIn: 15, fadeOut: 15 },
 *     { file: 'audio/m-recorrido-a.mp3', in: { block: 4, offset: -7 }, startAt: 16, out: { block: 5, offset: -15 }, fadeIn: 15, fadeOut: 15 },
 *     // …
 *     // Acto 5: el himno se apaga en medio segundo bajo el remate, que no se agacha y resuena hasta el final.
 *     { file: 'audio/m-cierre.mp3', in: { block: 14 }, out: { block: 14, word: 'crecer', end: true, offset: 20 }, fadeOut: 15 },
 *     { file: 'audio/m-remate.mp3', in: { block: 14, word: 'crecer', end: true, offset: 5 }, out: 'end', fadeOut: 0, duck: false, gain: 2 },
 *   ]
 *   export const HITS: Hit[] = [
 *     { name: 'subida-larga', at: { block: 2, word: 'SellNode' }, volume: 0.4 },   // empieza 4 s antes y calla en «SellNode»
 *     { name: 'boom', at: { block: 2, word: 'SellNode' }, volume: 0.65 },
 *     { name: 'subcaida', at: { block: 2, word: 'SellNode' }, volume: 0.7 },
 *     { name: 'subida-larga', at: { block: 14 }, volume: 0.4 },                    // hacia el corte del bloque 14
 *     { name: 'boom', at: { block: 14 }, volume: 0.8 },
 *   ]
 */
import type { SfxName } from './sfx'
import timeline from './timeline.json'

export type Anchor =
  | 'start'
  | 'end'
  | { block: number; at?: 'mount' | 'voice' | 'voiceEnd'; offset?: number }
  | { block: number; word: string; nth?: number; end?: boolean; offset?: number }

export type Cue = {
  file: string
  in: Anchor
  startAt?: number
  out: Anchor
  fadeIn?: number
  fadeOut?: number
  gain?: number
  duck?: boolean
  under?: number
  alone?: number
  loop?: { seconds: number; overlap: number }
}

export type Hit = { name: SfxName; at: Anchor; volume?: number; pitch?: number }

/** Nivel de la música bajo la voz y sola. Pensados para música a -14 LUFS y voz a -16 LUFS. */
// Bajo la voz la música queda unos 14 dB por debajo; sola, unos 6 dB. Van 3 dB más bajos que su valor
// «de diseño» (0,16 y 0,4) por lo mismo que SFX_MASTER en src/sfx.ts.
export const UNDER_VOICE = 0.113
export const ALONE = 0.283
/** La rampa es asimétrica: empieza a subir RISE_BEFORE s antes de que termine la voz y tarda RISE s; baja en FALL s y termina justo cuando entra la voz siguiente. */
export const RISE_BEFORE = 0.15
export const RISE = 0.4
export const FALL = 0.3
/** Desvanecido del final del video (cuadros) para la pista que llega a 'end' sin declarar el suyo. */
export const FINAL_FADE = 45

/**
 * La banda sonora del borrador 7: seis piezas hechas a la medida del relato
 * (en public/audio, normalizadas a -14 LUFS y con los graves recortados para
 * que se oigan en celular).
 *   m-dolor   tensión del gancho; su final en seco cae con la última palabra del bloque 1
 *   m-viaje   entra de golpe en la palabra «SellNode» y acompaña todo el recorrido (bloques 2 a 11)
 *   m-equipo  respiro cálido de la implementación (bloque 12)
 *   m-subida  redoble de las marcas (bloque 13); calla justo en el corte del bloque 14
 *   m-cierre  el himno del cierre (bloque 14)
 *   m-remate  un acorde final sobre el logotipo y el eslogan, que resuena hasta el último cuadro
 */
export const CUES: Cue[] = [
  // El archivo termina en seco en el segundo 33,09: se empieza 3,69 s adentro para que ese final caiga con «…eres tú.»
  { file: 'audio/m-dolor.mp3', in: 'start', startAt: 3.69, out: { block: 1, at: 'voiceEnd', offset: 4 }, fadeIn: 10, fadeOut: 2 },
  { file: 'audio/m-viaje.mp3', in: { block: 2, word: 'SellNode' }, out: { block: 12, offset: 10 }, fadeOut: 24 },
  { file: 'audio/m-equipo.mp3', in: { block: 12, offset: -8 }, out: { block: 13, offset: 12 }, fadeIn: 18, fadeOut: 16 },
  // 216 cuadros entre el corte del bloque 13 y el del 14; el redoble calla en el segundo 7,96 del archivo.
  { file: 'audio/m-subida.mp3', in: { block: 13 }, startAt: 0.76, out: { block: 14 }, fadeIn: 12 },
  { file: 'audio/m-cierre.mp3', in: { block: 14 }, out: { block: 14, word: 'SellNode', nth: 2, offset: 14 }, fadeOut: 16 },
  { file: 'audio/m-remate.mp3', in: { block: 14, word: 'SellNode', nth: 2, offset: -5 }, out: 'end', fadeOut: 0, duck: false, gain: 1.2 },
]

/** Golpes mayores de costura: la subida que desemboca en «SellNode» y el golpe que abre el cierre. */
export const HITS: Hit[] = [
  { name: 'subida-larga', at: { block: 2, word: 'SellNode' }, volume: 0.42 },
  { name: 'boom', at: { block: 2, word: 'SellNode' }, volume: 0.65 },
  { name: 'subcaida', at: { block: 2, word: 'SellNode' }, volume: 0.6 },
  { name: 'boom', at: { block: 14 }, volume: 0.5 },
]

/* ─────────────── Cuentas ─────────────── */

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '')

/** Lo que hace falta para pasar un anclaje a un cuadro del tramo que se renderiza. */
export type Span = {
  /** Segundo del video en que empieza el tramo. */ offset: number
  /** Cuadros del tramo. */ total: number
  /** Segundos que un bloque entra antes de su voz (PRE de Vsl.tsx). */ pre: number
  fps: number
}

/** Segundo del video (de timeline.json) al que apunta un anclaje, sin su desfase. `null` = el final del tramo. */
function anchorSeconds(a: Exclude<Anchor, 'start' | 'end'>, pre: number): number {
  const b = timeline.blocks[a.block - 1]
  if (!b) throw new Error(`music.ts: no existe el bloque ${a.block}`)
  if ('word' in a) {
    const hits = b.words.filter(w => norm(w.text) === norm(a.word))
    const w = hits[a.nth ?? 0]
    if (!w) throw new Error(`music.ts: la voz del bloque ${a.block} no dice «${a.word}»${a.nth ? ` ${a.nth + 1} veces` : ''}`)
    return b.start + (a.end ? w.end : w.start)
  }
  if (a.at === 'voice') return b.start
  if (a.at === 'voiceEnd') return b.start + b.words[b.words.length - 1].end
  return b.start - pre
}

/** El cuadro del tramo en que cae un anclaje (puede quedar fuera: negativo o después del final). */
export function anchorFrame(a: Anchor, span: Span): number {
  if (a === 'start') return Math.round(-span.offset * span.fps)
  // 'end' es el final del video; en un tramo que no llega al último bloque, la pista sigue hasta donde acabe el tramo.
  if (a === 'end') return Math.max(span.total, Math.round((timeline.total - span.offset) * span.fps))
  return Math.round((anchorSeconds(a, span.pre) - span.offset) * span.fps) + (a.offset ?? 0)
}

/** Los tramos de voz del video, en segundos. */
const VOICES = timeline.blocks.map(b => [b.start, b.start + b.words[b.words.length - 1].end] as const)

/**
 * Nivel de la música en el segundo `t` del video: `under` mientras hay voz y
 * `alone` cuando no, con la rampa asimétrica (sube antes de que la voz termine
 * y ya está abajo cuando la siguiente empieza).
 */
export function musicLevel(t: number, under = UNDER_VOICE, alone = ALONE) {
  const clamp01 = (x: number) => Math.min(1, Math.max(0, x))
  let open = 0 // 0 = bajo la voz, 1 = sola
  for (let i = 0; i <= VOICES.length; i++) {
    // El hueco i va del final de la voz i-1 al inicio de la voz i (antes de la primera y después de la última no hay tope).
    const ends = i === 0 ? -Infinity : VOICES[i - 1][1]
    const next = i === VOICES.length ? Infinity : VOICES[i][0]
    const up = ends === -Infinity ? 1 : clamp01((t - (ends - RISE_BEFORE)) / RISE)
    const down = next === Infinity ? 1 : clamp01((next - t) / FALL)
    open = Math.max(open, Math.min(up, down))
  }
  return under + (alone - under) * open
}

/** Fundido de potencia constante: `x` de 0 a 1. */
export const fadeCurve = (x: number) => Math.sin((Math.min(1, Math.max(0, x)) * Math.PI) / 2)

/** Un trozo de una pista, listo para montar: dónde empieza en el tramo, cuánto dura y desde qué cuadro del archivo suena. */
export type Segment = { key: string; cue: Cue; from: number; frames: number; trim: number; volume: (f: number) => number }

/** Parte las pistas en trozos montables (uno por pista, o uno por vuelta del bucle) con su curva de volumen. */
export function cueSegments(span: Span, cues: Cue[] = CUES): Segment[] {
  const { fps, total, offset } = span
  const lastToEnd = [...cues].reverse().find(c => c.out === 'end')
  const out: Segment[] = []
  cues.forEach((cue, i) => {
    const a = anchorFrame(cue.in, span)
    const z = anchorFrame(cue.out, span)
    if (z <= a || z <= 0 || a >= total) return
    const fadeIn = cue.fadeIn ?? 0
    // El desvanecido de siempre solo para la última pista que llega al final del video sin declarar el suyo.
    const reachesEnd = cue.out === 'end' && z <= total
    const fadeOut = cue.fadeOut ?? (reachesEnd && cue === lastToEnd ? FINAL_FADE : 0)
    const gain = cue.gain ?? 1
    const level = (g: number) => (cue.duck === false ? (cue.alone ?? ALONE) : musicLevel(g / fps + offset, cue.under, cue.alone))
    const edges = (g: number) => (fadeIn > 0 ? fadeCurve((g - a) / fadeIn) : 1) * (fadeOut > 0 ? fadeCurve((z - g) / fadeOut) : 1)
    const start = Math.round((cue.startAt ?? 0) * fps)
    // Cada vuelta: [desde, hasta) en cuadros del tramo, y el cuadro del archivo en que arranca.
    const laps: { from: number; to: number; trim: number; cross: number }[] = []
    if (cue.loop) {
      const len = Math.round(cue.loop.seconds * fps)
      const cross = Math.round(cue.loop.overlap * fps)
      const step = len - cross
      // La primera vuelta puede empezar a mitad de archivo (`startAt`); las demás, desde el principio.
      for (let from = a - start, k = 0; from < z; from += step, k++) laps.push({ from: k === 0 ? a : from, to: from + len, trim: k === 0 ? start : 0, cross })
    } else {
      laps.push({ from: a, to: z, trim: start, cross: 0 })
    }
    laps.forEach((lap, k) => {
      const from = Math.max(0, lap.from) // nunca se monta antes del tramo: se recorta el archivo
      const to = Math.min(lap.to, z, total)
      if (to <= from) return
      const first = k === 0
      const volume = (f: number) => {
        const g = from + f
        const lapIn = lap.cross > 0 && !first ? fadeCurve((g - lap.from) / lap.cross) : 1
        const lapOut = lap.cross > 0 && lap.to < z ? fadeCurve((lap.to - g) / lap.cross) : 1
        return Math.max(0, level(g) * gain * edges(g) * lapIn * lapOut)
      }
      out.push({ key: `${i}-${k}`, cue, from, frames: to - from, trim: lap.trim + (from - lap.from), volume })
    })
  })
  return out
}
