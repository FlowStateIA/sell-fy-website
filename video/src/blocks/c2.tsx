import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion'

import { Converge } from '../converge'
import { Backdrop, Impact, Say, Scene, Sfx, Wipe, clamp, range, useAt, type BlockProps } from '../kit'
import { AirtableLogo, CalendlyLogo, ExcelLogo, GoHighLevelLogo, MetaLogo, NotionLogo } from '../logos'
import { C, NODES } from '../theme'

/**
 * C2 · La marca. Las seis herramientas sueltas se unen con curvas rojas en una
 * sola base (la misma animación del sitio); luego «por infoproductores», «se
 * adapta a ti» y la línea de nodos que anuncia el recorrido: del anuncio hasta
 * el cobro.
 */

const SIX = [
  { logo: <MetaLogo size={38} />, label: 'Meta' },
  { logo: <GoHighLevelLogo size={38} />, label: 'GoHighLevel' },
  { logo: <AirtableLogo size={38} />, label: 'Airtable' },
  { logo: <NotionLogo size={38} />, label: 'Notion' },
  { logo: <ExcelLogo size={38} />, label: 'Excel' },
  { logo: <CalendlyLogo size={38} />, label: 'Calendly' },
]
const BASE = ['Anuncios y tracking', 'CRM de llamadas', 'Analítica', 'Entrega de servicio', 'Finanzas y comisiones', 'Calend-Fy']

const MODELS = [
  { text: 'Por llamada', word: 'sistema' },
  { text: 'Con webinars', word: 'adapta' },
  { text: 'Con un VSL', word: 'vendes' },
]

export function C2({ words, dur }: BlockProps) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const at = useAt(words)
  const tLogo = at('sellnode') - 2
  const tAll = at('todo')
  const tBy = at('esta') - 4
  const tAdapt = at('y') - 3
  const tPath = at('te') - 4
  // La línea se dibuja de «siguiendo el camino» a «el cobro».
  const line = interpolate(frame, [at('siguiendo'), at('cobro') + 6], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) })
  const push = interpolate(frame, [dur - 2, dur + 16], [1, 1.5], { ...clamp, easing: Easing.in(Easing.cubic) })
  // Los seis módulos se marcan mientras se dice «todo tu negocio… en un solo lugar».
  const checkAt = (i: number) => Math.round(tAll + (i / BASE.length) * (at('lugar') - tAll))

  return (
    <AbsoluteFill>
      {/* 1 · Seis herramientas, una sola base */}
      <Scene from={0} to={tBy}>
        <Impact hits={[tLogo]}>
          <Backdrop tone="black">
            <Converge
              items={SIX}
              from={0}
              lineFrom={6}
              lineTo={tLogo}
              top={90}
              chipH={92}
              gap={18}
              target={
                <div style={{ borderRadius: 30, border: `2px solid rgba(236,60,50,0.55)`, background: 'linear-gradient(160deg, #2A1716, #171213)', padding: '30px 32px', boxShadow: '0 0 90px rgba(236,60,50,0.28)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: 22, borderBottom: '1px solid rgba(255,255,255,0.12)' }}>
                    <Img src={staticFile('brand/sellnode-logo-inversa.svg')} style={{ height: 46 }} />
                    <span style={{ fontSize: 16, letterSpacing: '0.18em', color: '#B9BCBB', fontWeight: 700, whiteSpace: 'nowrap' }}>UNA SOLA BASE</span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 22 }}>
                    {BASE.map((b, i) => {
                      const p = spring({ frame: frame - checkAt(i), fps, config: { damping: 11, mass: 0.5 } })
                      return (
                        <div key={b} style={{ display: 'flex', alignItems: 'center', gap: 18, borderRadius: 16, border: '1px solid rgba(255,255,255,0.1)', backgroundColor: 'rgba(255,255,255,0.04)', padding: '13px 18px', fontSize: 31, fontWeight: 700, color: '#fff', opacity: 0.25 + Math.min(1, p) * 0.75 }}>
                          <span style={{ width: 38, height: 38, borderRadius: '50%', backgroundColor: p > 0.1 ? C.sage : '#3A3D3F', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, transform: `scale(${0.6 + Math.min(1.2, p) * 0.4})` }}>{p > 0.1 ? '✓' : ''}</span>
                          {b}
                        </div>
                      )
                    })}
                  </div>
                </div>
              }
            />
            <div style={{ position: 'absolute', top: 70, left: 150, right: 150 }}>
              <Say words={range(words, 'todo', 'lugar')} cap mark={['solo']} red={['un', 'lugar']} style={{ fontSize: 76, fontWeight: 700, letterSpacing: '-0.045em', lineHeight: 1.12, justifyContent: 'flex-start' }} />
            </div>
          </Backdrop>
        </Impact>
      </Scene>

      {/* 2 · Por infoproductores · se adapta a ti */}
      <Scene from={tBy} to={tPath}>
        <Impact hits={[at('infoproductores', 1)]} sound={false}>
          <Backdrop tone="ivory" style={{ flexDirection: 'column', gap: 46 }}>
            {frame < tAdapt ? (
              <Say words={range(words, 'esta', 'infoproductores', 0).concat(range(words, 'para', 'infoproductores'))} clean mark={['por', 'para']} style={{ fontSize: 116, fontWeight: 700, letterSpacing: '-0.05em', lineHeight: 1.14, maxWidth: 1500 }} />
            ) : (
              <>
                <Say words={range(words, 'aqui', 'tu', 0)} cap mark={['adapta']} red={['sistema']} style={{ fontSize: 98, fontWeight: 700, letterSpacing: '-0.045em', lineHeight: 1.16, maxWidth: 1600 }} />
                <div style={{ display: 'flex', gap: 22 }}>
                  {MODELS.map((m, i) => {
                    const s = spring({ frame: frame - at(m.word), fps, config: { damping: 9, mass: 0.5 } })
                    return (
                      <span key={m.text} style={{ display: 'inline-flex', alignItems: 'center', gap: 18, fontSize: 52, fontWeight: 700, letterSpacing: '-0.02em', padding: '22px 40px', borderRadius: 999, border: `2px solid ${C.ink}`, backgroundColor: C.card, opacity: Math.min(1, s * 1.6), transform: `scale(${0.4 + s * 0.6}) rotate(${(1 - s) * (i % 2 ? 8 : -8)}deg)` }}>
                        <span style={{ width: 50, height: 50, borderRadius: '50%', backgroundColor: C.sage, color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 32 }}>✓</span>
                        {m.text}
                      </span>
                    )
                  })}
                </div>
              </>
            )}
          </Backdrop>
        </Impact>
      </Scene>

      {/* 3 · El camino de una venta */}
      <Scene from={tPath} to={dur + 30}>
        <Backdrop tone="black" style={{ flexDirection: 'column', gap: 90 }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 90, transform: `scale(${push})`, transformOrigin: '13% 62%' }}>
            <Say words={range(words, 'te', 'venta')} clean mark={['venta']} style={{ fontSize: 84, fontWeight: 700, letterSpacing: '-0.045em', lineHeight: 1.14, maxWidth: 1500 }} />
            <div style={{ display: 'flex', alignItems: 'flex-start' }}>
              {NODES.map((n, i) => {
                const pos = i / (NODES.length - 1)
                const on = line >= pos - 0.001
                const p = spring({ frame: frame - (at('siguiendo') + Math.round(pos * (at('cobro') + 6 - at('siguiendo')))), fps, config: { damping: 8, mass: 0.5 } })
                const key = i === 0 || n === 'Cobro'
                return (
                  <div key={n} style={{ display: 'flex', alignItems: 'flex-start' }}>
                    {i > 0 && (
                      <div style={{ width: 150, height: 6, marginTop: 25, backgroundColor: '#2E3134', borderRadius: 3, overflow: 'hidden' }}>
                        <div style={{ width: `${interpolate(line, [(i - 1) / (NODES.length - 1), pos], [0, 100], clamp)}%`, height: '100%', backgroundColor: C.red }} />
                      </div>
                    )}
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18, width: 120 }}>
                      <div style={{ width: 56, height: 56, borderRadius: '50%', backgroundColor: on ? C.red : '#2E3134', transform: `scale(${on ? 0.6 + p * 0.4 : 0.7})`, boxShadow: on && key ? '0 0 0 12px rgba(236,60,50,0.22), 0 0 40px rgba(236,60,50,0.6)' : 'none' }} />
                      <span style={{ fontSize: key ? 42 : 30, fontWeight: key ? 700 : 400, color: on ? '#fff' : '#6E7271', whiteSpace: 'nowrap' }}>{n}</span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </Backdrop>
      </Scene>

      {BASE.map((b, i) => <Sfx key={b} at={checkAt(i) - 1} name="pop" volume={0.45} />)}
      {MODELS.map(m => <Sfx key={m.word} at={at(m.word) - 1} name="pop" volume={0.5} />)}
      <Sfx at={at('cobro') + 4} name="ding" volume={0.2} />
      <Wipe at={tBy} />
      <Wipe at={tPath} />
    </AbsoluteFill>
  )
}
