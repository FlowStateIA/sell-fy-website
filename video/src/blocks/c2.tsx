import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion'

import { Backdrop, Pop, Say, Scene, clamp, range, useAt, type BlockProps } from '../kit'
import { C, NODES } from '../theme'
import { TOOLS } from './c1'

/**
 * C2 · La marca. Las herramientas sueltas del gancho se funden en el logo;
 * luego «por infoproductores», «se adapta a ti» y la línea de nodos que
 * anuncia el recorrido: del anuncio hasta el cobro.
 */

const MODELS = [
  { text: 'Por llamada', word: 'sistema' },
  { text: 'Con webinars', word: 'adapta' },
  { text: 'Con un VSL', word: 'vendes' },
]

export function C2({ words, dur }: BlockProps) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const at = useAt(words)
  const tLogo = at('sellnode') - 4
  const tBy = at('esta') - 4
  const tAdapt = at('y') - 3
  const tPath = at('te') - 4
  const logo = spring({ frame: frame - tLogo, fps, config: { damping: 11, mass: 0.8 } })
  const ring = interpolate(frame, [tLogo, tLogo + 26], [0, 1], clamp)
  // La línea se dibuja de «siguiendo el camino» a «el cobro».
  const line = interpolate(frame, [at('siguiendo'), at('cobro') + 6], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) })
  const push = interpolate(frame, [dur - 2, dur + 16], [1, 1.5], { ...clamp, easing: Easing.in(Easing.cubic) })

  return (
    <AbsoluteFill>
      {/* 1 · Las herramientas se funden en el logo */}
      <Scene from={0} to={tBy}>
        <Backdrop tone="ivory" style={{ flexDirection: 'column', gap: 40 }}>
          {TOOLS.map((t, i) => {
            const fly = interpolate(frame, [4 + i * 3, tLogo + 2], [0.8, 0], { ...clamp, easing: Easing.in(Easing.cubic) })
            if (fly <= 0.001) return null
            return (
              <div key={t.title} style={{ position: 'absolute', left: '50%', top: '42%', transform: `translate(-50%, -50%) translate(${t.x * fly}px, ${t.y * fly}px) rotate(${t.rot * fly * 4}deg) scale(${0.25 + fly * 0.9})`, opacity: Math.min(1, fly * 3) }}>
                <div style={{ backgroundColor: C.card, border: `2px solid ${C.line}`, borderRadius: 26, padding: '30px 40px', minWidth: 520, boxShadow: '0 22px 50px rgba(0,0,0,0.1)' }}>
                  <div style={{ fontSize: 28, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: C.red }}>{t.tag}</div>
                  <div style={{ fontSize: 60, fontWeight: 700, letterSpacing: '-0.03em', marginTop: 6 }}>{t.title}</div>
                </div>
              </div>
            )
          })}
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', height: 230 }}>
            <div style={{ position: 'absolute', width: 300, height: 300, borderRadius: '50%', border: `4px solid ${C.red}`, opacity: (1 - ring) * 0.8 * (frame >= tLogo ? 1 : 0), transform: `scale(${0.4 + ring * 3})` }} />
            <Img src={staticFile('brand/sellnode-logo.svg')} style={{ height: 190, opacity: Math.min(1, logo * 1.5), transform: `scale(${0.55 + logo * 0.45})` }} />
          </div>
          <Say words={range(words, 'todo', 'lugar')} cap red={['un', 'solo', 'lugar']} style={{ fontSize: 84, fontWeight: 700, letterSpacing: '-0.045em', lineHeight: 1.1, maxWidth: 1600 }} />
        </Backdrop>
      </Scene>

      {/* 2 · Por infoproductores · se adapta a ti */}
      <Scene from={tBy} to={tPath}>
        <Backdrop tone="black" style={{ flexDirection: 'column', gap: 46 }}>
          {frame < tAdapt ? (
            <Say words={range(words, 'esta', 'infoproductores', 0).concat(range(words, 'para', 'infoproductores'))} clean red={['por', 'para']} style={{ fontSize: 116, fontWeight: 700, letterSpacing: '-0.05em', lineHeight: 1.08, maxWidth: 1500 }} />
          ) : (
            <>
              <Say words={range(words, 'aqui', 'tu', 0)} cap red={['sistema', 'adapta']} style={{ fontSize: 98, fontWeight: 700, letterSpacing: '-0.045em', lineHeight: 1.1, maxWidth: 1600 }} />
              <div style={{ display: 'flex', gap: 22 }}>
                {MODELS.map(m => (
                  <Pop key={m.text} from={at(m.word)} scale>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 18, fontSize: 52, fontWeight: 700, letterSpacing: '-0.02em', padding: '22px 40px', borderRadius: 999, border: '2px solid #3A3D3F', backgroundColor: '#141617' }}>
                      <span style={{ width: 50, height: 50, borderRadius: '50%', backgroundColor: C.sage, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 32 }}>✓</span>
                      {m.text}
                    </span>
                  </Pop>
                ))}
              </div>
            </>
          )}
        </Backdrop>
      </Scene>

      {/* 3 · El camino de una venta */}
      <Scene from={tPath} to={dur + 30}>
        <Backdrop tone="ivory" style={{ flexDirection: 'column', gap: 90 }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 90, transform: `scale(${push})`, transformOrigin: '13% 62%' }}>
            <Say words={range(words, 'te', 'venta')} clean red={['venta']} style={{ fontSize: 84, fontWeight: 700, letterSpacing: '-0.045em', lineHeight: 1.1, maxWidth: 1500 }} />
            <div style={{ display: 'flex', alignItems: 'flex-start' }}>
              {NODES.map((n, i) => {
                const pos = i / (NODES.length - 1)
                const on = line >= pos - 0.001
                const p = spring({ frame: frame - (at('siguiendo') + Math.round(pos * (at('cobro') + 6 - at('siguiendo')))), fps, config: { damping: 10, mass: 0.5 } })
                const key = i === 0 || n === 'Cobro'
                return (
                  <div key={n} style={{ display: 'flex', alignItems: 'flex-start' }}>
                    {i > 0 && (
                      <div style={{ width: 150, height: 6, marginTop: 25, backgroundColor: C.line, borderRadius: 3, overflow: 'hidden' }}>
                        <div style={{ width: `${interpolate(line, [(i - 1) / (NODES.length - 1), pos], [0, 100], clamp)}%`, height: '100%', backgroundColor: C.ink }} />
                      </div>
                    )}
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18, width: 120 }}>
                      <div style={{ width: 56, height: 56, borderRadius: '50%', backgroundColor: on ? C.red : C.line, transform: `scale(${on ? 0.7 + p * 0.3 : 0.7})`, boxShadow: on && key ? '0 0 0 10px rgba(236,60,50,0.18)' : 'none' }} />
                      <span style={{ fontSize: key ? 42 : 30, fontWeight: key ? 700 : 400, color: on ? C.ink : C.faint, whiteSpace: 'nowrap' }}>{n}</span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </Backdrop>
      </Scene>
    </AbsoluteFill>
  )
}
