import type { ReactNode } from 'react'
import { AbsoluteFill, Audio, Composition, Sequence, registerRoot, staticFile } from 'remotion'

import { Finish } from './finish'
import { useVslFonts } from './fonts'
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
 * Lleva el mismo acabado (grano y viñeta, src/finish.tsx) que el video.
 *
 * Aquí no hay costuras. En el video, los primeros 12 cuadros del bloque y los
 * últimos 16 (de dur + 2 a dur + 18) se ven en movimiento, con el bloque vecino
 * debajo o encima (src/seams.tsx). Para ver un bloque con sus costuras:
 *   SEAM=5 node capture/stills.mjs Vsl out/s5 -4 0 4 8 12 16 22
 */
const PRE = 0.8
const TAIL = 0.6

function Fonts({ children }: { children: ReactNode }) {
  useVslFonts()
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
        <Finish />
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
