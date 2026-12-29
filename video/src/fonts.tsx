import { useEffect, useState } from 'react'
import { continueRender, delayRender, staticFile } from 'remotion'

/** Las fuentes del video (las de la marca): DejaVu Sans y, para rótulos y cifras, DejaVu Sans Mono. */
const FACES: [string, string, string][] = [
  ['DejaVu Sans', 'fonts/DejaVuSans.woff2', '400'],
  ['DejaVu Sans', 'fonts/DejaVuSans-Bold.woff2', '700'],
  ['DejaVu Sans Mono', 'fonts/DejaVuSansMono-Bold.woff2', '700'],
]

/** Carga las fuentes antes de pintar el primer cuadro. */
export function useVslFonts() {
  const [handle] = useState(() => delayRender('fuentes'))
  useEffect(() => {
    Promise.all(FACES.map(([family, file, weight]) => new FontFace(family, `url(${staticFile(file)})`, { weight }).load()))
      .then(loaded => {
        loaded.forEach(f => document.fonts.add(f))
        continueRender(handle)
      })
      .catch(() => continueRender(handle))
  }, [handle])
}
