// Saca cuadros sueltos de una composición para revisarla sin renderizar todo.
// Uso: node capture/stills.mjs <Composición> <carpeta> <cuadro> [cuadro...]
import { bundle } from '@remotion/bundler'
import { renderStill, selectComposition } from '@remotion/renderer'
import path from 'node:path'

const [id, out, ...frames] = process.argv.slice(2)
// ENTRY: otra entrada, para probar un bloque suelto (src/wip/entry<N>.ts).
const serveUrl = await bundle({ entryPoint: path.resolve(process.env.ENTRY ?? 'src/index.ts') })
const composition = await selectComposition({ serveUrl, id })
for (const f of frames) {
  await renderStill({ composition, serveUrl, frame: Number(f), output: path.join(out, `f${String(f).padStart(5, '0')}.jpeg`), imageFormat: 'jpeg', jpegQuality: 80, scale: 0.5 })
  console.log('ok', f)
}
