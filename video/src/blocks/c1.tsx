import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion'

import { Backdrop, Count, Pop, Say, Scene, Wipe, clamp, range, useAt, type BlockProps } from '../kit'
import { C } from '../theme'

/**
 * C1 · Gancho. Cuatro escenas, cada una entra con la frase que la nombra:
 * la pregunta, a quién le habla, las herramientas sueltas y decidir a ciegas.
 */

const PILLS = [
  { text: 'Mentorías', word: 'mentorias' },
  { text: 'Programas high ticket', word: 'programas' },
  { text: 'Infoproductos por llamada', word: 'infoproductos' },
  { text: 'Con webinars', word: 'webinars' },
  { text: 'Con un VSL', word: 'vsl' },
]

export const TOOLS = [
  { tag: 'Tus leads', title: 'CRM genérico', word: 'leads', x: -590, y: -290, rot: -3 },
  { tag: 'Tus anuncios', title: 'Otra plataforma', word: 'anuncios', x: 590, y: -300, rot: 2.5 },
  { tag: 'Tu operación', title: 'Grupos de WhatsApp', word: 'operacion', x: -560, y: 290, rot: 2 },
  { tag: 'Tus comisiones', title: 'La memoria de alguien', word: 'comisiones', x: 590, y: 280, rot: -2 },
]

const DOUBTS = [
  { text: '¿Qué anuncio escalar?', word: 'que', nth: 4 },
  { text: '¿A qué closer darle llamadas?', word: 'closer', nth: 0 },
  { text: '¿Cuánto entró de verdad?', word: 'cuanto', nth: 0 },
]

export function C1({ words, dur }: BlockProps) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const at = useAt(words)
  const tWho = at('si') - 4
  const tNo = at('lo')
  const tTools = at('tus') - 5
  const tNone = at('ninguna')
  const tYou = at('eres')
  const tBlind = at('asi') - 6

  const strike = interpolate(frame, [at('el', 1) - 6, at('el', 1) + 3], [0, 1], clamp)
  const money = spring({ frame: frame - at('dinero', 1), fps, config: { damping: 11, mass: 0.7 } })

  return (
    <AbsoluteFill>
      {/* 1 · La pregunta */}
      <Scene from={0} to={tWho}>
        <Backdrop tone="black" style={{ flexDirection: 'column', gap: 44 }}>
          <Say words={range(words, 'sabes', 'mes')} red={['dinero']} style={{ fontSize: 108, fontWeight: 700, letterSpacing: '-0.045em', lineHeight: 1.1, maxWidth: 1680 }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 40, height: 190 }}>
            <Pop from={at('no')} style={{ position: 'relative', fontSize: 66, color: '#B9BCBB', letterSpacing: '-0.03em' }}>
              No los registros
              <span style={{ position: 'absolute', left: 92, right: -6, top: '54%', height: 7, backgroundColor: C.red, transformOrigin: 'left', transform: `scaleX(${strike})` }} />
            </Pop>
            <div style={{ fontSize: 156, fontWeight: 700, letterSpacing: '-0.05em', color: C.red, opacity: Math.min(1, money * 1.5), transform: `scale(${0.6 + money * 0.4})` }}>el dinero.</div>
          </div>
        </Backdrop>
      </Scene>

      {/* 2 · A quién le habla */}
      <Scene from={tWho} to={tTools}>
        <Backdrop tone="ivory" style={{ flexDirection: 'column', gap: 40 }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 34, opacity: interpolate(frame, [tNo - 4, tNo + 8], [1, 0.16], clamp), transform: `translateY(${interpolate(frame, [tNo - 4, tNo + 10], [0, -250], clamp)}px) scale(${interpolate(frame, [tNo - 4, tNo + 10], [1, 0.66], clamp)})` }}>
            <Pop from={tWho + 2} style={{ fontSize: 54, color: C.soft }}>Si vendes</Pop>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24, justifyContent: 'center', maxWidth: 1760 }}>
              {PILLS.map((p, i) => (
                <Pop key={p.text} from={at(p.word) - 2} scale>
                  <span style={{ display: 'inline-block', fontSize: 68, fontWeight: 700, letterSpacing: '-0.03em', padding: '24px 46px', borderRadius: 999, backgroundColor: i < 3 ? C.ink : C.card, color: i < 3 ? '#fff' : C.ink, border: `2px solid ${C.ink}` }}>{p.text}</span>
                </Pop>
              ))}
            </div>
          </div>
          <div style={{ position: 'absolute', top: 520, left: 0, right: 0 }}>
            <Say words={range(words, 'lo', 'no')} cap red={['no']} style={{ fontSize: 128, fontWeight: 700, letterSpacing: '-0.05em' }} />
          </div>
        </Backdrop>
      </Scene>

      {/* 3 · Las herramientas sueltas */}
      <Scene from={tTools} to={tBlind}>
        <Backdrop tone="ivory">
          {TOOLS.map((t, i) => {
            const from = at(t.word) - 3
            const p = spring({ frame: frame - from, fps, config: { damping: 13, mass: 0.7 } })
            const float = Math.sin((frame + i * 37) / 22) * 10
            // Cuando «eres tú quien se adapta», las tarjetas se cierran sobre el centro.
            const squeeze = interpolate(frame, [tYou, tYou + 14], [1, 0.8], clamp)
            return (
              <div key={t.title} style={{ position: 'absolute', left: '50%', top: '50%', transform: `translate(-50%, -50%) translate(${t.x * squeeze}px, ${t.y * squeeze + float}px) rotate(${t.rot}deg) scale(${0.5 + p * 0.5})`, opacity: Math.min(1, p * 1.5) }}>
                <div style={{ backgroundColor: C.card, border: `2px solid ${C.line}`, borderRadius: 26, padding: '30px 40px', boxShadow: '0 22px 50px rgba(0,0,0,0.1)', minWidth: 520 }}>
                  <div style={{ fontSize: 28, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: C.red }}>{t.tag}</div>
                  <div style={{ fontSize: 60, fontWeight: 700, letterSpacing: '-0.03em', marginTop: 6 }}>{t.title}</div>
                  {i === 2 && (
                    <div style={{ marginTop: 10, fontSize: 34, color: C.soft }}>
                      <Count from={at('whatsapp')} to={342} frames={50} /> mensajes sin leer
                    </div>
                  )}
                </div>
              </div>
            )
          })}
          <div style={{ width: 900, textAlign: 'center' }}>
            {frame < tYou - 2 ? (
              <Say words={range(words, 'ninguna', 'tu')} clean style={{ fontSize: 58, fontWeight: 700, letterSpacing: '-0.03em', lineHeight: 1.15 }} />
            ) : (
              <Say words={range(words, 'eres', 'ellas')} cap red={['tu', 'adapta']} style={{ fontSize: 78, fontWeight: 700, letterSpacing: '-0.04em', lineHeight: 1.1 }} />
            )}
          </div>
          {frame < tNone && (
            <Pop from={at('crm') + 30} style={{ position: 'absolute', fontSize: 60, fontWeight: 700, color: C.faint, letterSpacing: '-0.03em' }}>Cada cosa por su lado</Pop>
          )}
        </Backdrop>
      </Scene>

      {/* 4 · Decidir a ciegas */}
      <Scene from={tBlind} to={dur + 30}>
        <Backdrop tone="black" style={{ flexDirection: 'column', gap: 30, alignItems: 'flex-start', paddingLeft: 190 }}>
          <Say words={range(words, 'y', 'ciegas', 1)} clean red={['ciegas']} style={{ fontSize: 68, color: '#B9BCBB', letterSpacing: '-0.03em', justifyContent: 'flex-start', marginBottom: 14 }} />
          {DOUBTS.map((d, i) => {
            const from = at(d.word, d.nth) - 3
            const next = i < DOUBTS.length - 1 ? at(DOUBTS[i + 1].word, DOUBTS[i + 1].nth) - 3 : Infinity
            const p = spring({ frame: frame - from, fps, config: { damping: 15, mass: 0.6 } })
            const blur = interpolate(frame, [from, from + 14], [14, 0], clamp)
            return (
              <div key={d.text} style={{ fontSize: 98, fontWeight: 700, letterSpacing: '-0.045em', lineHeight: 1.1, whiteSpace: 'nowrap', opacity: Math.min(1, p * 1.4) * (frame > next ? 0.3 : 1), transform: `translateX(${(1 - p) * -60}px)`, filter: `blur(${blur}px)` }}>
                {d.text}
              </div>
            )
          })}
        </Backdrop>
      </Scene>

      <Wipe at={tWho} />
      <Wipe at={tBlind} />
    </AbsoluteFill>
  )
}
