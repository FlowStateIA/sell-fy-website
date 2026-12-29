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
  boom: { file: 'boom', lead: 0, gain: 1, frames: 100 },
  golpe: { file: 'golpe', lead: 0, gain: 1, frames: 24 },
  subcaida: { file: 'subcaida', lead: 0, gain: 1, frames: 50 },
  // Barridos: el pico cae en `at`
  'barrido-l': { file: 'barrido-l', lead: 30, gain: 1, frames: 50 },
  'barrido-m': { file: 'barrido-m', lead: 9, gain: 1, frames: 26 },
  'barrido-s': { file: 'barrido-s', lead: 3, gain: 1, frames: 14 },
  // Subidas: terminan en seco en `at`
  'subida-larga': { file: 'subida-larga', lead: 120, gain: 1, frames: 122 },
  'subida-corta': { file: 'subida-corta', lead: 36, gain: 1, frames: 38 },
  // Interfaz
  clic: { file: 'clic', lead: 0, gain: 1, frames: 8 },
  toque: { file: 'toque', lead: 0, gain: 1, frames: 8 },
  pop: { file: 'pop', lead: 0, gain: 1, frames: 10 },
  tecleo: { file: 'tecleo', lead: 0, gain: 1, frames: 48 },
  // Producto
  notif: { file: 'notif', lead: 0, gain: 1, frames: 30 },
  dinero: { file: 'dinero', lead: 0, gain: 1, frames: 36 },
  brillo: { file: 'brillo', lead: 0, gain: 1, frames: 58 },
  error: { file: 'error', lead: 0, gain: 1, frames: 18 },
  campana: { file: 'campana', lead: 0, gain: 1, frames: 30 },
  // Los nombres de siempre
  click: { file: 'clic', lead: 0, gain: 0.8, frames: 8 },
  whoosh: { file: 'barrido-m', lead: 4, gain: 2, frames: 26 },
  riser: { file: 'subida-corta', lead: 24, gain: 2.2, frames: 38 },
  impact: { file: 'golpe', lead: 0, gain: 1.5, frames: 24 },
  ding: { file: 'campana', lead: 0, gain: 1.4, frames: 30 },
} satisfies Record<string, SfxDef>

export type SfxName = keyof typeof SFX
