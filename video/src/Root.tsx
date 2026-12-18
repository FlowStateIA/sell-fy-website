import { Composition } from 'remotion'

import { Vsl, spanFrames, type VslProps } from './Vsl'
import { H, W } from './theme'
import timeline from './timeline.json'

const base: VslProps = { from: 1, to: timeline.blocks.length, subs: false, music: true }

/** El video entero (`Vsl`), la parte 1 (`Parte1`, bloques 1 a 4) y cada bloque suelto (`C1`…`C14`). */
export function Root() {
  return (
    <>
      <Composition id="Vsl" component={Vsl} defaultProps={base} durationInFrames={spanFrames(1, timeline.blocks.length)} fps={timeline.fps} width={W} height={H} />
      <Composition id="Parte1" component={Vsl} defaultProps={{ ...base, to: 4 }} durationInFrames={spanFrames(1, 4)} fps={timeline.fps} width={W} height={H} />
      {timeline.blocks.map(b => (
        <Composition key={b.n} id={`C${b.n}`} component={Vsl} defaultProps={{ ...base, from: b.n, to: b.n }} durationInFrames={spanFrames(b.n, b.n)} fps={timeline.fps} width={W} height={H} />
      ))}
    </>
  )
}
