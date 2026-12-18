import { useEffect, useState, type ReactNode } from 'react'
import { AbsoluteFill, Audio, Composition, Sequence, continueRender, delayRender, registerRoot, staticFile } from 'remotion'

import type { BlockProps } from './kit'
import { C, FONT, H, W } from './theme'
import timeline from './timeline.json'

/**
 * Banco de pruebas de un bloque suelto: registra una composición «C<n>» con
 * solo ese bloque y su voz, sin importar los demás. Así se puede trabajar un
 * bloque aunque otro esté a medio escribir.
 *
 * Uso, en src/wip/entry<N>.ts:
 *   import { registerBlock } from '../harness'
 *   import { C5 } from '../blocks/c5'
 *   registerBlock(5, C5)
 * y luego: ENTRY=src/wip/entry5.ts node capture/stills.mjs C5 out/t5 30 120 300
 *
 * Igual que en el video completo, el bloque recibe los 0,8 s previos a la voz
 * (24 cuadros): sus palabras llegan corridas ese tiempo y `dur` los incluye.
 */
const PRE = 0.8
const TAIL = 0.6

function Fonts({ children }: { children: ReactNode }) {
  const [handle] = useState(() => delayRender('fuentes'))
  useEffect(() => {
    const faces = [
      new FontFace('DejaVu Sans', `url(${staticFile('fonts/DejaVuSans.woff2')})`, { weight: '400' }),
      new FontFace('DejaVu Sans', `url(${staticFile('fonts/DejaVuSans-Bold.woff2')})`, { weight: '700' }),
    ]
    Promise.all(faces.map(f => f.load()))
      .then(loaded => {
        loaded.forEach(f => document.fonts.add(f))
        continueRender(handle)
      })
      .catch(() => continueRender(handle))
  }, [handle])
  return <>{children}</>
}

export function registerBlock(n: number, Block: (p: BlockProps) => ReactNode) {
  const b = timeline.blocks[n - 1]
  const fps = timeline.fps
  const pre = Math.round(PRE * fps)
  const words = b.words.map(w => ({ ...w, start: w.start + PRE, end: w.end + PRE }))
  const dur = Math.round(b.duration * fps) + pre
  const Only = () => (
    <Fonts>
      <AbsoluteFill style={{ backgroundColor: C.black, fontFamily: FONT }}>
        <Block words={words} dur={dur} />
        {b.audio && (
          <Sequence from={pre} layout="none">
            <Audio src={staticFile(b.audio)} />
          </Sequence>
        )}
      </AbsoluteFill>
    </Fonts>
  )
  registerRoot(() => <Composition id={`C${n}`} component={Only} durationInFrames={dur + Math.round(TAIL * fps)} fps={fps} width={W} height={H} />)
}
