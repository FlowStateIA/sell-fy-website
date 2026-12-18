import { Composition } from 'remotion'

import { Vsl } from './Vsl'
import { H, W } from './theme'
import timeline from './timeline.json'

export function Root() {
  return (
    <Composition
      id="Vsl"
      component={Vsl}
      durationInFrames={Math.ceil(timeline.total * timeline.fps)}
      fps={timeline.fps}
      width={W}
      height={H}
    />
  )
}
