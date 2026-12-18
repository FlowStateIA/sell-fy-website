import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion'

import { AppShot, Backdrop, Caption, Count, Pop, Say, Scene, Wipe, clamp, range, useAt, type BlockProps } from '../kit'
import { C } from '../theme'

/**
 * C3 · Los datos, conectados. Primero los datos dispersos (tres tarjetas que se
 * alejan); luego el recorrido de un lead en la app, con la cámara en cada paso
 * cuando la voz lo nombra; y al final todo conectado en un solo número.
 */

const LOOSE = [
  { tag: 'Registros', title: 'App de formularios', word: 'registros', x: -590, y: 40, rot: -4 },
  { tag: 'Ventas', title: 'El checkout', word: 'ventas', x: 0, y: -40, rot: 2 },
  { tag: 'Cobros', title: 'Un Excel', word: 'cobros', x: 590, y: 70, rot: 5 },
]
const CHAIN = ['Anuncios', 'Registros', 'Llamadas', 'Ventas', 'Cobros']
const ROLES = ['Marketing', 'Ventas', 'Finanzas']

export function C3({ words, dur }: BlockProps) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const at = useAt(words)
  const tLoose = at('hoy') - 4
  const tView = at('sellnode') - 5
  const tFunnel = at('mide') - 4
  const tAd = at('de', 1) - 3
  const tCall = at('a', 1) - 3
  const tCloser = at('quien') - 3
  const tPaid = at('cuanto') - 3
  const tJoin = at('todo') - 4
  const tLink = at('conectados') - 2
  const tOne = at('un', 1) - 5

  return (
    <AbsoluteFill>
      {/* 1 · Título */}
      <Scene from={0} to={tLoose}>
        <Backdrop tone="black">
          <Say words={range(words, 'empecemos', 'datos')} red={['datos']} style={{ fontSize: 150, fontWeight: 700, letterSpacing: '-0.05em' }} />
        </Backdrop>
      </Scene>

      {/* 2 · Dispersos */}
      <Scene from={tLoose} to={tView}>
        <Backdrop tone="ivory">
          <div style={{ position: 'absolute', top: 150, left: 0, right: 0 }}>
            <Say words={range(words, 'hoy', 'dispersos')} clean red={['dispersos']} style={{ fontSize: 108, fontWeight: 700, letterSpacing: '-0.045em' }} />
          </div>
          {LOOSE.map((c, i) => {
            const from = at(c.word) - 3
            const p = spring({ frame: frame - from, fps, config: { damping: 12, mass: 0.7 } })
            // Se alejan poco a poco: cada dato por su lado.
            const drift = 1 + interpolate(frame, [from, tView], [0, 0.16], clamp)
            const float = Math.sin((frame + i * 50) / 20) * 9
            return (
              <div key={c.tag} style={{ position: 'absolute', left: '50%', top: '58%', transform: `translate(-50%, -50%) translate(${c.x * drift}px, ${c.y * drift + float}px) rotate(${c.rot}deg) scale(${0.5 + p * 0.5})`, opacity: Math.min(1, p * 1.5) }}>
                <div style={{ width: 520, backgroundColor: C.card, border: `2px solid ${C.line}`, borderRadius: 28, padding: '30px 36px', boxShadow: '0 24px 60px rgba(0,0,0,0.12)' }}>
                  <div style={{ fontSize: 30, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: C.red }}>{c.tag}</div>
                  <div style={{ fontSize: 62, fontWeight: 700, letterSpacing: '-0.03em', marginTop: 8 }}>{c.title}</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 22 }}>
                    {[0.9, 0.62, 0.78].map((w, k) => (
                      <div key={k} style={{ height: 12, borderRadius: 6, backgroundColor: C.line, width: `${w * 100}%` }} />
                    ))}
                  </div>
                </div>
              </div>
            )
          })}
        </Backdrop>
      </Scene>

      {/* 3 · El recorrido de un lead, paso por paso */}
      <Scene from={tView} to={tJoin}>
        <AppShot
          id="recorrido"
          hd
          until={tJoin + 12}
          segs={[
            { from: tView, start: 0, rate: 1.95 },
            { from: tFunnel, start: 7.5, rate: 0.3 },
          ]}
          keys={[
            { f: tView, cx: 0.5, cy: 0.5, z: 1.0 },
            { f: at('sigue'), cx: 0.31, cy: 0.6, z: 1.5 },
            { f: tFunnel, cx: 0.64, cy: 0.52, z: 1.4 },
            { f: tAd, cx: 0.347, cy: 0.36, z: 1.6 },
            { f: tCall, cx: 0.347, cy: 0.6, z: 1.6 },
            { f: tCloser, cx: 0.347, cy: 0.66, z: 1.6 },
            { f: tPaid, cx: 0.347, cy: 0.72, z: 1.6 },
          ]}
          marks={[
            { from: tAd, to: tCall - 4, x: 0.016, y: 0.3, w: 0.446, h: 0.076 },
            { from: tCall, to: tCloser - 4, x: 0.016, y: 0.59, w: 0.446, h: 0.072 },
            { from: tCloser, to: tPaid - 4, x: 0.016, y: 0.667, w: 0.446, h: 0.072 },
            { from: tPaid, to: tJoin - 4, x: 0.016, y: 0.82, w: 0.446, h: 0.076 },
          ]}
        >
          <Caption from={at('sigue')} to={tFunnel - 6} side="right" top={420} label="Un lead, de punta a punta" value={<>Del primer clic<br />al último pago</>} />
          <Caption from={tFunnel + 6} to={tAd - 8} side="left" top={430} label="Cada etapa del embudo" value={<><Count from={tFunnel + 6} to={1042} /> registros<br /><span style={{ color: '#7FD1A0' }}><Count from={tFunnel + 14} to={24900} prefix="$" /></span> cobrados</>} />
          <Caption from={tAd + 4} to={tCall - 6} side="right" top={330} label="De qué anuncio vino" value={<>Escalar sin caos<br />Video 03</>} />
          <Caption from={tCall + 4} to={tCloser - 6} side="right" top={420} label="A qué llamada llegó" value="Vie 13 nov, 21:00" />
          <Caption from={tCloser + 4} to={tPaid - 6} side="right" top={440} big label="Quién la cerró" value="Laura M." />
          <Caption from={tPaid + 4} to={tJoin - 4} side="right" top={470} big label="Cuánto pagó" value={<span style={{ color: '#7FD1A0' }}><Count from={tPaid + 4} to={3000} prefix="$" frames={14} /></span>} />
        </AppShot>
      </Scene>

      {/* 4 · Todo conectado */}
      <Scene from={tJoin} to={tOne}>
        <Backdrop tone="ivory" style={{ flexDirection: 'column', gap: 90 }}>
          <Say words={range(words, 'todo', 'conectados')} red={['conectados']} style={{ fontSize: 104, lineHeight: 1.08, fontWeight: 700, letterSpacing: '-0.045em', maxWidth: 1500 }} />
          <div style={{ display: 'flex', alignItems: 'center' }}>
            {CHAIN.map((n, i) => {
              const snap = spring({ frame: frame - tLink - i * 2, fps, config: { damping: 12, mass: 0.6 } })
              const off = (i % 2 === 0 ? -1 : 1) * 46 * (1 - snap)
              const line = interpolate(frame, [tLink + i * 3, tLink + 8 + i * 3], [0, 100], { ...clamp, easing: Easing.out(Easing.cubic) })
              return (
                <div key={n} style={{ display: 'flex', alignItems: 'center' }}>
                  {i > 0 && (
                    <div style={{ width: 64, height: 6, backgroundColor: C.line, borderRadius: 3, overflow: 'hidden' }}>
                      <div style={{ width: `${line}%`, height: '100%', backgroundColor: C.red }} />
                    </div>
                  )}
                  <Pop from={tJoin + 4 + i * 4} scale>
                    <div style={{ transform: `translateY(${off}px) rotate(${(i % 2 === 0 ? -5 : 5) * (1 - snap)}deg)`, fontSize: 54, fontWeight: 700, letterSpacing: '-0.03em', padding: '26px 36px', borderRadius: 24, backgroundColor: C.card, border: `2px solid ${snap > 0.5 ? C.ink : C.line}`, boxShadow: '0 18px 44px rgba(0,0,0,0.1)' }}>{n}</div>
                  </Pop>
                </div>
              )
            })}
          </div>
        </Backdrop>
      </Scene>

      {/* 5 · Un solo número */}
      <Scene from={tOne} to={dur + 30}>
        <Backdrop tone="black" style={{ flexDirection: 'column', gap: 60 }}>
          <Say words={range(words, 'un', 'numero', 1)} clean red={['solo', 'numero']} style={{ fontSize: 132, fontWeight: 700, letterSpacing: '-0.05em' }} />
          <div style={{ display: 'flex', gap: 28 }}>
            {ROLES.map((r, i) => (
              <Pop key={r} from={tOne + 10 + i * 7} scale>
                <div style={{ width: 500, borderRadius: 30, border: '2px solid #2A2D2F', backgroundColor: '#141617', padding: '30px 36px' }}>
                  <div style={{ fontSize: 34, color: '#9A9D9C' }}>{r} ve</div>
                  <div style={{ fontSize: 104, fontWeight: 700, letterSpacing: '-0.04em', color: '#7FD1A0', marginTop: 6 }}>
                    <Count from={tOne + 10 + i * 7} to={24900} prefix="$" frames={18} />
                  </div>
                  <div style={{ fontSize: 32, color: '#9A9D9C' }}>cobrado</div>
                </div>
              </Pop>
            ))}
          </div>
          <Say words={range(words, 'el', 'todos', 1)} cap style={{ fontSize: 76, color: '#B9BCBB', letterSpacing: '-0.03em' }} />
        </Backdrop>
      </Scene>

      <Wipe at={tView} />
      <Wipe at={tJoin} />
    </AbsoluteFill>
  )
}
