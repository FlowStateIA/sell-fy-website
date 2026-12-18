import type { CSSProperties, ReactNode } from 'react'
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion'

import { C, FONT, NODES } from './theme'

/**
 * Las animaciones propias del video: el gancho (C1), la marca (C2), la
 * implementación (C12), las marcas (C13) y el cierre (C14). Cada una se
 * sincroniza con las palabras de su bloque: `at('palabra')` da el cuadro en que
 * la voz la dice.
 */

export type Word = { text: string; start: number; end: number }
export type GraphicProps = { words: Word[]; dur: number }

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '')

function useAt(words: Word[]) {
  const { fps } = useVideoConfig()
  return (word: string, nth = 0) => {
    const hits = words.filter(w => norm(w.text) === norm(word))
    const w = hits[Math.min(nth, hits.length - 1)]
    return w ? Math.round(w.start * fps) : 0
  }
}

/** Entra con resorte desde abajo a partir del cuadro `from`. */
function useIn(from: number, dist = 24) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const p = spring({ frame: frame - from, fps, config: { damping: 18, mass: 0.7 } })
  return { opacity: Math.min(1, p * 1.3), transform: `translateY(${(1 - p) * dist}px)` } satisfies CSSProperties
}

function Fade({ from, children, style, dist }: { from: number; children: ReactNode; style?: CSSProperties; dist?: number }) {
  const s = useIn(from, dist)
  return <div style={{ ...style, ...s }}>{children}</div>
}

const stage: CSSProperties = { fontFamily: FONT, alignItems: 'center', justifyContent: 'center' }

/* ─────────────── C1 · Gancho ─────────────── */

const TAGS = ['Mentorías', 'High ticket', 'Infoproductos por llamada', 'Webinars', 'VSL']
const TOOLS = [
  { label: 'CRM genérico', note: 'los leads', x: -560, y: -170 },
  { label: 'Meta Ads', note: 'los anuncios', x: 470, y: -210 },
  { label: 'Grupos de WhatsApp', note: '342 mensajes sin leer', x: -470, y: 150 },
  { label: 'Excel de cobros', note: 'actualizado «a veces»', x: 520, y: 130 },
  { label: 'Calendario', note: 'las llamadas', x: -40, y: -300 },
  { label: 'Comisiones', note: 'en la memoria de alguien', x: 40, y: 300 },
]
const DOUBTS = ['¿Qué anuncio escalo?', '¿A qué closer le doy más llamadas?', '¿Cuánto entró de verdad?']

export function Hook({ words }: GraphicProps) {
  const frame = useCurrentFrame()
  const at = useAt(words)
  const q = '¿Sabes qué anuncio te trajo el dinero que cobraste este mes?'
  const qEnd = at('mes')
  const typed = Math.round(interpolate(frame, [2, qEnd], [0, q.length], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }))
  const tTags = at('si')
  const tTools = at('tus')
  const tAdapt = at('ninguna')
  const tDoubt = at('asi')

  if (frame < tTags) {
    return (
      <AbsoluteFill style={{ ...stage, backgroundColor: C.black, color: '#fff', flexDirection: 'column', gap: 36 }}>
        <div style={{ fontSize: 76, fontWeight: 700, letterSpacing: '-0.04em', maxWidth: 1500, textAlign: 'center', lineHeight: 1.12 }}>
          {q.slice(0, typed)}
          <span style={{ opacity: frame % 30 < 15 ? 1 : 0, color: C.red }}>|</span>
        </div>
        <Fade from={at('no')} style={{ fontSize: 54, color: '#B9BCBB', letterSpacing: '-0.03em' }}>
          No los registros: <span style={{ color: C.red, fontWeight: 700 }}>el dinero.</span>
        </Fade>
      </AbsoluteFill>
    )
  }

  if (frame < tTools) {
    return (
      <AbsoluteFill style={{ ...stage, backgroundColor: C.ivory, color: C.ink, flexDirection: 'column', gap: 40 }}>
        <Fade from={tTags} style={{ fontSize: 40, color: C.soft }}>Si vendes</Fade>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 18, justifyContent: 'center', maxWidth: 1400 }}>
          {TAGS.map((t, i) => (
            <Fade key={t} from={tTags + 10 + i * 18}>
              <span style={{ display: 'inline-block', fontSize: 50, fontWeight: 700, letterSpacing: '-0.03em', padding: '18px 34px', borderRadius: 999, backgroundColor: i < 3 ? C.ink : C.card, color: i < 3 ? '#fff' : C.ink, border: `2px solid ${C.ink}` }}>{t}</span>
            </Fade>
          ))}
        </div>
      </AbsoluteFill>
    )
  }

  if (frame < tDoubt) {
    return (
      <AbsoluteFill style={{ ...stage, backgroundColor: C.ivory, color: C.ink }}>
        {TOOLS.map((t, i) => {
          const from = tTools + i * 22
          const float = Math.sin((frame + i * 40) / 28) * 8
          return (
            <div key={t.label} style={{ position: 'absolute', left: '50%', top: '50%', transform: `translate(-50%, -50%) translate(${t.x}px, ${t.y + float}px)` }}>
              <Fade from={from}>
                <div style={{ backgroundColor: C.card, border: `2px solid ${C.line}`, borderRadius: 22, padding: '22px 30px', boxShadow: '0 18px 40px rgba(0,0,0,0.08)', minWidth: 330 }}>
                  <div style={{ fontSize: 36, fontWeight: 700, letterSpacing: '-0.03em' }}>{t.label}</div>
                  <div style={{ fontSize: 24, color: C.soft, marginTop: 4 }}>{t.note}</div>
                  <Fade from={tAdapt + 6 + i * 4} dist={8}>
                    <div style={{ marginTop: 12, fontSize: 22, color: C.red, fontWeight: 700 }}>🔒 Tú te adaptas</div>
                  </Fade>
                </div>
              </Fade>
            </div>
          )
        })}
        <Fade from={tTools + 150} style={{ position: 'absolute', bottom: 110, fontSize: 30, color: C.soft }}>
          6 herramientas · 6 lugares donde buscar
        </Fade>
      </AbsoluteFill>
    )
  }

  return (
    <AbsoluteFill style={{ ...stage, backgroundColor: C.black, color: '#fff', flexDirection: 'column', gap: 30 }}>
      <Fade from={tDoubt} style={{ fontSize: 44, color: '#B9BCBB' }}>Y así decides a ciegas</Fade>
      <div style={{ display: 'flex', gap: 26 }}>
        {DOUBTS.map((d, i) => (
          <Fade key={d} from={tDoubt + 24 + i * 22}>
            <div style={{ width: 470, height: 230, borderRadius: 26, border: '2px solid #2A2D2F', backgroundColor: '#141617', padding: 34, display: 'flex', alignItems: 'flex-end', fontSize: 40, fontWeight: 700, letterSpacing: '-0.03em', lineHeight: 1.15 }}>{d}</div>
          </Fade>
        ))}
      </div>
    </AbsoluteFill>
  )
}

/* ─────────────── C2 · Marca ─────────────── */

export function Brand({ words }: GraphicProps) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const at = useAt(words)
  const logo = spring({ frame: frame - 4, fps, config: { damping: 14 } })
  const tLine = at('te')
  return (
    <AbsoluteFill style={{ ...stage, backgroundColor: C.ivory, color: C.ink, flexDirection: 'column', gap: 34 }}>
      <Img src={staticFile('brand/sellnode-logo.svg')} style={{ height: 120, opacity: logo, transform: `scale(${0.85 + logo * 0.15})` }} />
      <Fade from={at('todo')} style={{ fontSize: 56, fontWeight: 700, letterSpacing: '-0.04em', textAlign: 'center' }}>
        Todo tu negocio de infoproductos, <span style={{ color: C.red }}>en un solo lugar.</span>
      </Fade>
      <Fade from={at('esta')} style={{ fontSize: 34, color: C.soft }}>Hecho por infoproductores, para infoproductores. Se adapta a ti.</Fade>
      <NodeLine progress={interpolate(frame, [tLine, tLine + 60], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) })} />
    </AbsoluteFill>
  )
}

function NodeLine({ progress }: { progress: number }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', marginTop: 30, opacity: progress > 0 ? 1 : 0 }}>
      {NODES.map((n, i) => {
        const on = progress >= i / (NODES.length - 1) - 0.001
        return (
          <div key={n} style={{ display: 'flex', alignItems: 'center' }}>
            {i > 0 && <div style={{ width: 90, height: 3, backgroundColor: on ? C.ink : C.line }} />}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, width: 120 }}>
              <div style={{ width: 22, height: 22, borderRadius: '50%', backgroundColor: on ? C.red : C.line }} />
              <span style={{ fontSize: 22, color: on ? C.ink : C.faint }}>{n}</span>
            </div>
          </div>
        )
      })}
    </div>
  )
}

/* ─────────────── C12 · Implementación ─────────────── */

const STEPS = [
  { t: 'Diagnóstico', d: 'Estudiamos tu embudo' },
  { t: 'Implementación', d: 'Configuramos SellNode para tu operación' },
  { t: 'Acompañamiento', d: 'Tu equipo operando en menos de 8 días' },
]

export function Steps({ words }: GraphicProps) {
  const at = useAt(words)
  const marks = [at('estudia'), at('configura'), at('acompana')]
  return (
    <AbsoluteFill style={{ ...stage, backgroundColor: C.ivory, color: C.ink, flexDirection: 'column', gap: 50 }}>
      <div style={{ display: 'flex', gap: 30 }}>
        {STEPS.map((s, i) => (
          <Fade key={s.t} from={marks[i]}>
            <div style={{ width: 480, height: 300, borderRadius: 28, backgroundColor: C.card, border: `2px solid ${C.line}`, padding: 40, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <span style={{ fontSize: 30, color: C.red, fontWeight: 700 }}>0{i + 1}</span>
              <div>
                <div style={{ fontSize: 46, fontWeight: 700, letterSpacing: '-0.03em' }}>{s.t}</div>
                <div style={{ fontSize: 28, color: C.soft, marginTop: 8 }}>{s.d}</div>
              </div>
            </div>
          </Fade>
        ))}
      </div>
      <Fade from={at('despues')} style={{ fontSize: 34, color: C.soft }}>
        Después: soporte directo por WhatsApp, en español.
      </Fade>
    </AbsoluteFill>
  )
}

/* ─────────────── C13 · Marcas (pendiente de los logos) ─────────────── */

export function Logos({ words }: GraphicProps) {
  const at = useAt(words)
  return (
    <AbsoluteFill style={{ ...stage, backgroundColor: C.ivory, color: C.ink, flexDirection: 'column', gap: 46 }}>
      <Fade from={2} style={{ fontSize: 50, fontWeight: 700, letterSpacing: '-0.03em' }}>Marcas que ya operan con SellNode</Fade>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 300px)', gap: 24 }}>
        {Array.from({ length: 8 }, (_, i) => (
          <Fade key={i} from={at('estas') + i * 6}>
            <div style={{ height: 130, borderRadius: 20, border: `2px dashed ${C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, color: C.faint }}>Logo pendiente</div>
          </Fade>
        ))}
      </div>
    </AbsoluteFill>
  )
}

/* ─────────────── C14 · Para quién es y cierre ─────────────── */

const FIT = ['Vendes por llamada o por checkout directo', 'Ya inviertes en pauta', 'Quieres crecer con datos y orden']

export function End({ words, dur }: GraphicProps) {
  const frame = useCurrentFrame()
  const at = useAt(words)
  const tFit = at('pero')
  const tCard = at('si')
  if (frame < tFit) {
    return (
      <AbsoluteFill style={{ ...stage, backgroundColor: C.ivory, color: C.ink, flexDirection: 'column', gap: 40 }}>
        <Fade from={0} style={{ fontSize: 64, fontWeight: 700, letterSpacing: '-0.04em', textAlign: 'center' }}>
          Del anuncio hasta el cobro,<br /><span style={{ color: C.red }}>todo atribuido.</span>
        </Fade>
        <NodeLine progress={interpolate(frame, [10, 70], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })} />
      </AbsoluteFill>
    )
  }
  if (frame < tCard) {
    return (
      <AbsoluteFill style={{ ...stage, backgroundColor: C.black, color: '#fff', flexDirection: 'column', gap: 34, alignItems: 'flex-start', paddingLeft: 300 }}>
        <Fade from={tFit} style={{ fontSize: 58, fontWeight: 700, letterSpacing: '-0.04em' }}>SellNode no es para todos.</Fade>
        {FIT.map((f, i) => (
          <Fade key={f} from={at('es', 1) + 12 + i * 34} style={{ display: 'flex', alignItems: 'center', gap: 22, fontSize: 44 }}>
            <span style={{ width: 52, height: 52, borderRadius: '50%', backgroundColor: C.sage, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 30 }}>✓</span>
            {f}
          </Fade>
        ))}
      </AbsoluteFill>
    )
  }
  const pulse = 1 + Math.sin((frame - tCard) / 9) * 0.015
  return (
    <AbsoluteFill style={{ ...stage, backgroundColor: C.ivory, color: C.ink, flexDirection: 'column', gap: 40 }}>
      <Fade from={tCard}><Img src={staticFile('brand/sellnode-logo.svg')} style={{ height: 96 }} /></Fade>
      <Fade from={tCard + 8} style={{ fontSize: 58, fontWeight: 700, letterSpacing: '-0.04em', textAlign: 'center' }}>Del anuncio hasta el cobro.</Fade>
      <Fade from={tCard + 18}>
        <div style={{ transform: `scale(${pulse})`, backgroundColor: C.red, color: '#fff', fontSize: 40, fontWeight: 700, padding: '26px 56px', borderRadius: 999 }}>
          Agenda tu llamada de diagnóstico
        </div>
      </Fade>
      <Fade from={at('dejanos')} style={{ fontSize: 32, color: C.soft }}>Déjanos la parte tecnológica a nosotros. Tú, enfócate en crecer.</Fade>
      <div style={{ position: 'absolute', bottom: 40, fontSize: 20, color: C.faint, opacity: frame > dur - 200 ? 1 : 0.7 }}>Vistas con datos de demostración</div>
    </AbsoluteFill>
  )
}
