// Saca cuadros sueltos de una composición para revisarla sin renderizar todo.
//
// Uso: node capture/stills.mjs <Composición> <carpeta> <cuadro> [cuadro...]
//   ENTRY=src/wip/entry5.ts   otra entrada, para probar un bloque suelto.
//   PROPS='{"from":3,"to":4,"subs":false,"music":false}'
//                             inputProps de la composición. Con `from`/`to` de
//                             Vsl, los cuadros se cuentan desde el inicio del tramo.
//   SEAM=4                    una costura: el corte del bloque 3 al 4. Los cuadros
//                             son relativos al montaje del bloque entrante (g = 0;
//                             se aceptan negativos) y salen como c04_m04.jpeg
//                             (g = -4), c04_p00.jpeg, c04_p08.jpeg… Varias a la
//                             vez con comas: SEAM=3,4,5. Equivale a PROPS con
//                             from = n-1 y to = n, sin música ni subtítulos.
//   SCALE=1                   escala de salida (0.5 por defecto: 960x540).
//
// Ejemplos:
//   node capture/stills.mjs Parte1 out/t 108 330
//   SEAM=4 node capture/stills.mjs Vsl out/s4 -4 0 4 8 12 16 22
//   PROPS='{"from":3,"to":4,"subs":false,"music":false}' node capture/stills.mjs Vsl out/t 700 704
import { bundle } from '@remotion/bundler'
import { renderStill, selectComposition } from '@remotion/renderer'
import { readFileSync, rmSync } from 'node:fs'
import path from 'node:path'

const [id, out, ...frames] = process.argv.slice(2)
const serveUrl = await bundle({ entryPoint: path.resolve(process.env.ENTRY ?? 'src/index.ts') })
// El empaquetado copia public/ entera (unos 220 MB) a la carpeta temporal: se borra al salir, o el disco se llena.
process.on('exit', () => rmSync(serveUrl, { recursive: true, force: true }))
const scale = Number(process.env.SCALE ?? 0.5)
const browserExecutable = process.env.REMOTION_CHROME || undefined

async function shoot(inputProps, list) {
  const composition = await selectComposition({ serveUrl, id, inputProps, browserExecutable })
  for (const { frame, name } of list) {
    await renderStill({ composition, serveUrl, inputProps, frame, output: path.join(out, `${name}.jpeg`), imageFormat: 'jpeg', jpegQuality: 80, scale, browserExecutable })
    console.log('ok', name, frame)
  }
}

if (process.env.SEAM) {
  // El montaje del bloque entrante dentro del tramo n-1 → n, con las mismas cuentas que src/Vsl.tsx (PRE = 0,8 s).
  const timeline = JSON.parse(readFileSync(path.resolve('src/timeline.json'), 'utf8'))
  const PRE = 0.8
  const pre = Math.round(PRE * timeline.fps)
  for (const n of process.env.SEAM.split(',').map(Number)) {
    const offset = timeline.blocks[n - 2].start - PRE
    const mount = Math.round((timeline.blocks[n - 1].start - offset) * timeline.fps) - pre
    const tag = g => `c${String(n).padStart(2, '0')}_${g < 0 ? 'm' : 'p'}${String(Math.abs(g)).padStart(2, '0')}`
    await shoot({ from: n - 1, to: n, subs: false, music: false }, frames.map(Number).map(g => ({ frame: mount + g, name: tag(g) })))
  }
} else {
  const inputProps = process.env.PROPS ? JSON.parse(process.env.PROPS) : undefined
  await shoot(inputProps, frames.map(f => ({ frame: Number(f), name: `f${String(f).padStart(5, '0')}` })))
}
