/**
 * Los efectos de sonido. Cada archivo está en public/audio/sfx-<archivo>.mp3,
 * recortado para que empiece a sonar en el milisegundo 0 y normalizado a -3 dBFS.
 *  - `lead`: cuadros que se adelanta el disparo para que el momento fuerte del
 *    sonido (su pico o su corte final) caiga en el cuadro `at` que pide el bloque.
 *  - `gain`: ajuste para que los volúmenes que ya usan los bloques queden en su sitio.
 *  - `frames`: cuánto dura montado.
 * Los seis nombres de siempre (pop, click, whoosh, riser, impact, ding) siguen
 * valiendo: apuntan a su reemplazo.
 */
export type SfxDef = { file: string; lead: number; gain: number; frames: number }

export const SFX = {
  // Golpes
  boom: { file: 'boom', lead: 0, gain: 1, frames: 80 },
  golpe: { file: 'golpe', lead: 0, gain: 1, frames: 10 },
  subcaida: { file: 'subcaida', lead: 0, gain: 1, frames: 46 },
  // Barridos: el pico cae en `at`
  'barrido-l': { file: 'barrido-l', lead: 12, gain: 1, frames: 38 },
  'barrido-m': { file: 'barrido-m', lead: 10, gain: 1, frames: 20 },
  'barrido-s': { file: 'barrido-s', lead: 3, gain: 1, frames: 9 },
  // Subidas: terminan en seco en `at`
  'subida-larga': { file: 'subida-larga', lead: 102, gain: 1, frames: 104 },
  'subida-corta': { file: 'subida-corta', lead: 30, gain: 1, frames: 31 },
  // Interfaz
  clic: { file: 'clic', lead: 0, gain: 1, frames: 9 },
  toque: { file: 'toque', lead: 0, gain: 1, frames: 6 },
  pop: { file: 'pop', lead: 0, gain: 1, frames: 6 },
  tecleo: { file: 'tecleo', lead: 0, gain: 1, frames: 41 },
  // Producto
  notif: { file: 'notif', lead: 0, gain: 1, frames: 20 },
  dinero: { file: 'dinero', lead: 0, gain: 1, frames: 22 },
  brillo: { file: 'brillo', lead: 0, gain: 1, frames: 49 },
  error: { file: 'error', lead: 0, gain: 1, frames: 15 },
  campana: { file: 'campana', lead: 0, gain: 1, frames: 21 },
  // Los nombres de siempre
  click: { file: 'clic', lead: 0, gain: 0.8, frames: 9 },
  whoosh: { file: 'barrido-m', lead: 5, gain: 2, frames: 20 },
  riser: { file: 'subida-corta', lead: 18, gain: 2.2, frames: 31 },
  impact: { file: 'golpe', lead: 0, gain: 1.5, frames: 10 },
  ding: { file: 'campana', lead: 0, gain: 1.4, frames: 21 },
} satisfies Record<string, SfxDef>

export type SfxName = keyof typeof SFX
