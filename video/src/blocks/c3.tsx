import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion'

import { Converge } from '../converge'
import { AppShot, Backdrop, Caption, Count, Impact, Pop, Say, Scene, Sfx, Wipe, clamp, range, useAt, type BlockProps } from '../kit'
import { ExcelLogo, GoogleFormsLogo, GoogleMeetLogo, MetaLogo, StripeLogo } from '../logos'
import { C } from '../theme'
import { ToolCard } from './c1'

/**
 * C3 · Los datos, conectados. Primero los datos dispersos (tres tarjetas que se
 * alejan); luego el recorrido de un lead en la app, con la cámara en cada paso
 * cuando la voz lo nombra; y al final todo conectado en un solo número.
 */

const LOOSE = [
  { tag: 'Registros', title: 'App de formularios', word: 'registros', x: -560, y: 60, rot: -4, logo: <GoogleFormsLogo size={50} /> },
  { tag: 'Ventas', title: 'El checkout', word: 'ventas', x: 0, y: -60, rot: 2, logo: <StripeLogo size={50} /> },
  { tag: 'Cobros', title: 'Un Excel', word: 'cobros', x: 590, y: 90, rot: 5, logo: <ExcelLogo size={50} /> },
]
const CHAIN = [
  { logo: <MetaLogo size={38} />, label: 'Anuncios' },
  { logo: <GoogleFormsLogo size={38} />, label: 'Registros' },
  { logo: <GoogleMeetLogo size={38} />, label: 'Llamadas' },
  { logo: <StripeLogo size={38} />, label: 'Ventas' },
  { logo: <ExcelLogo size={38} />, label: 'Cobros' },
]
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
          <Say words={range(words, 'empecemos', 'datos')} mark={['datos']} style={{ fontSize: 150, fontWeight: 700, letterSpacing: '-0.05em' }} />
        </Backdrop>
      </Scene>

      {/* 2 · Dispersos */}
      <Scene from={tLoose} to={tView}>
        <Backdrop tone="ivory">
          <div style={{ position: 'absolute', top: 150, left: 0, right: 0 }}>
            <Say words={range(words, 'hoy', 'dispersos')} clean mark={['dispersos']} style={{ fontSize: 108, fontWeight: 700, letterSpacing: '-0.045em' }} />
          </div>
          {LOOSE.map((c, i) => {
            const from = at(c.word) - 3
            const p = spring({ frame: frame - from, fps, config: { damping: 10, mass: 0.7 } })
            // Se alejan poco a poco: cada dato por su lado.
            const drift = 1 + interpolate(frame, [from, tView], [0, 0.16], clamp)
            const float = Math.sin((frame + i * 50) / 20) * 9
            return (
              <div key={c.tag} style={{ position: 'absolute', left: '50%', top: '58%', transform: `translate(-50%, -50%) translate(${c.x * drift}px, ${c.y * drift + float}px) rotate(${c.rot + (1 - p) * (i % 2 ? 14 : -14)}deg) scale(${0.3 + p * 0.7})`, opacity: Math.min(1, p * 1.5) }}>
                <ToolCard tag={c.tag} title={c.title} logo={c.logo} />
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

      {/* 4 · Todo conectado: las piezas sueltas se unen en una sola base */}
      <Scene from={tJoin} to={tOne}>
        <Impact hits={[tLink]}>
          <Backdrop tone="black">
            <Converge
              items={CHAIN}
              from={tJoin + 2}
              lineFrom={tJoin + 8}
              lineTo={tLink}
              top={110}
              chipH={92}
              gap={18}
              target={
                <div style={{ borderRadius: 30, border: '2px solid rgba(236,60,50,0.55)', background: 'linear-gradient(160deg, #2A1716, #171213)', padding: '44px 40px', boxShadow: '0 0 90px rgba(236,60,50,0.28)', display: 'flex', flexDirection: 'column', gap: 22 }}>
                  <Img src={staticFile('brand/sellnode-logo-inversa.svg')} style={{ height: 74, alignSelf: 'flex-start' }} />
                  <div style={{ fontSize: 46, fontWeight: 700, color: '#fff', letterSpacing: '-0.03em', lineHeight: 1.15 }}>Tu equipo y tu proceso,<br /><span style={{ color: C.red }}>en una sola base.</span></div>
                </div>
              }
            />
            <div style={{ position: 'absolute', top: 70, left: 150, right: 150 }}>
              <Say words={range(words, 'todo', 'conectados')} mark={['conectados']} style={{ fontSize: 84, fontWeight: 700, letterSpacing: '-0.045em', lineHeight: 1.14, justifyContent: 'flex-start' }} />
            </div>
          </Backdrop>
        </Impact>
      </Scene>

      {/* 5 · Un solo número */}
      <Scene from={tOne} to={dur + 30}>
        <Backdrop tone="black" style={{ flexDirection: 'column', gap: 60 }}>
          <Say words={range(words, 'un', 'numero', 1)} clean mark={['numero']} red={['solo']} style={{ fontSize: 132, fontWeight: 700, letterSpacing: '-0.05em' }} />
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

      {LOOSE.map(c => <Sfx key={c.word} at={at(c.word) - 4} name="pop" volume={0.5} />)}
      {[tAd, tCall, tCloser].map(f => <Sfx key={f} at={f + 2} name="pop" volume={0.45} />)}
      <Sfx at={tPaid + 4} name="ding" volume={0.22} />
      <Sfx at={tOne + 6} name="impact" volume={0.28} />
      <Wipe at={tView} />
      <Wipe at={tJoin} />
    </AbsoluteFill>
  )
}
