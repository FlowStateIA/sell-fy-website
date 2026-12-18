import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowUp, MessageSquareText } from 'lucide-react'

import { jarvisVsl as d } from '../../content/vsl/jarvis'
import { color, motion as mo, onDark, radius, tok } from '../../lib/theme'
import { small, useGuide, type SceneProps } from '../sceneBase'
import { AppHeader } from '../SceneKit'

/**
 * Jarvis en la ventana clara de la app, para el video. Cada pregunta pasa por
 * tres momentos: se escribe en la caja, Jarvis consulta y responde línea por
 * línea. En el recorrido guiado avanza solo por las preguntas.
 */

const GUIDE = [8200, 8200, 8200, 8200] as const
const TYPE_MS = 32
const THINK_MS = 900

type Stage = 'typing' | 'thinking' | 'answer'

export function JarvisScene({ guided = false, onInteract }: SceneProps) {
  const reduce = useReducedMotion()
  const step = useGuide(GUIDE, guided)
  const [free, setFree] = useState(0)
  const index = guided ? step : free
  const q = d.questions[index]

  // Lo escrito en la caja y el momento de la respuesta, por pregunta.
  const [typed, setTyped] = useState({ id: '', n: 0 })
  const [stage, setStage] = useState<{ id: string; s: Stage }>({ id: '', s: 'typing' })
  const n = typed.id === q.id ? typed.n : 0
  const s: Stage = reduce ? 'answer' : stage.id === q.id ? stage.s : 'typing'

  useEffect(() => {
    if (reduce) return
    const total = q.question.length
    const timers = Array.from({ length: total }, (_, i) =>
      setTimeout(() => setTyped({ id: q.id, n: i + 1 }), 250 + i * TYPE_MS),
    )
    const sent = 250 + total * TYPE_MS + 300
    timers.push(setTimeout(() => setStage({ id: q.id, s: 'thinking' }), sent))
    timers.push(setTimeout(() => setStage({ id: q.id, s: 'answer' }), sent + THINK_MS))
    return () => timers.forEach(clearTimeout)
  }, [q.id, q.question, reduce])

  const lines = [q.intro, ...q.points, q.closing]
  const asked = s !== 'typing'
  const inputText = asked ? '' : q.question.slice(0, n)

  return (
    <div className="flex flex-col h-full">
      <AppHeader title={d.title} sub={d.sub} />
      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-[minmax(0,0.72fr)_minmax(0,1.28fr)]" style={{ gap: 14 }}>
        {/* Las preguntas */}
        <div className="flex lg:flex-col overflow-x-auto no-scrollbar" style={{ gap: 6 }} role="tablist" aria-label={d.questionsLabel}>
          <div className="hidden lg:block" style={{ ...small, margin: '2px 4px 4px' }}>{d.questionsLabel}</div>
          {d.questions.map((item, i) => {
            const on = i === index
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => {
                  onInteract?.()
                  setFree(i)
                }}
                className="flex items-center text-left flex-shrink-0"
                style={{
                  gap: 10,
                  minHeight: 44,
                  padding: '10px 14px',
                  borderRadius: radius.md,
                  border: `1px solid ${on ? onDark.line : 'transparent'}`,
                  backgroundColor: on ? tok.surface : 'transparent',
                  boxShadow: on ? '0 1px 2px rgba(0,0,0,0.04)' : 'none',
                  cursor: 'pointer',
                }}
              >
                <MessageSquareText size={15} strokeWidth={1.7} color={on ? color.red : onDark.faint} style={{ flexShrink: 0 }} />
                <span style={{ fontSize: 14, letterSpacing: '-0.01em', whiteSpace: 'nowrap', color: on ? onDark.primary : onDark.tertiary }}>{item.question}</span>
              </button>
            )
          })}
          <div className="hidden lg:block" style={{ ...small, margin: 'auto 4px 2px' }}>{d.note}</div>
        </div>

        {/* La conversación */}
        <div className="flex flex-col min-h-0" style={{ borderRadius: radius.lg, border: `1px solid ${onDark.line}`, backgroundColor: tok.surface, overflow: 'hidden' }}>
          <div className="flex-1 min-h-0 flex flex-col" style={{ padding: '22px 22px 12px', gap: 16, overflow: 'hidden' }}>
            <AnimatePresence mode="wait">
              <motion.div key={q.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="flex flex-col" style={{ gap: 16 }}>
                {asked && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, ease: mo.ease }}
                    className="self-end"
                    style={{ maxWidth: '86%', padding: '10px 14px', borderRadius: '14px 14px 4px 14px', fontSize: 14.5, color: onDark.primary, backgroundColor: tok.tint1, border: `1px solid ${onDark.lineSoft}` }}
                  >
                    {q.question}
                  </motion.div>
                )}

                {asked && (
                  <div className="flex items-start" style={{ gap: 12 }}>
                    <span
                      className="flex items-center justify-center flex-shrink-0"
                      style={{ width: 32, height: 32, borderRadius: radius.sm, backgroundColor: `color-mix(in srgb, ${color.red} 10%, transparent)`, border: `1px solid color-mix(in srgb, ${color.red} 30%, transparent)` }}
                    >
                      <img src="/brand/sellnode-simbolo.svg" alt="" style={{ height: 13 }} />
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center flex-wrap" style={{ gap: 8, minHeight: 32 }}>
                        <span style={{ fontSize: 14, fontWeight: 700, color: onDark.primary }}>{d.name}</span>
                        <span style={{ ...small, fontSize: 11, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                          {s === 'thinking' ? `${d.consulting}…` : `${d.consultedLabel} · ${q.consulted}`}
                        </span>
                      </div>
                      {s === 'thinking' ? (
                        <div className="flex items-center" style={{ gap: 5, height: 26 }} aria-hidden="true">
                          {[0, 1, 2].map(i => (
                            <motion.span
                              key={i}
                              animate={{ opacity: [0.25, 1, 0.25] }}
                              transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }}
                              style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: onDark.secondary }}
                            />
                          ))}
                        </div>
                      ) : (
                        <div style={{ marginTop: 4 }}>
                          {lines.map((line, i) => {
                            const point = i > 0 && i < lines.length - 1
                            return (
                              <motion.div
                                key={line}
                                initial={{ opacity: reduce ? 1 : 0, y: reduce ? 0 : 6 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.35, delay: i * 0.3, ease: mo.ease }}
                                className="flex items-start"
                                style={{ gap: 10, marginTop: i === 0 ? 0 : point ? 9 : 14, fontSize: 15, lineHeight: '23px', color: point ? onDark.secondary : onDark.primary }}
                              >
                                {point && <span style={{ width: 5, height: 5, borderRadius: '50%', backgroundColor: color.red, flexShrink: 0, marginTop: 9 }} />}
                                <span>{line}</span>
                              </motion.div>
                            )
                          })}
                          <motion.div
                            initial={{ opacity: reduce ? 1 : 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.3, delay: lines.length * 0.3 }}
                            className="flex flex-wrap"
                            style={{ gap: 8, marginTop: 16 }}
                          >
                            {q.actions.map(a => (
                              <span key={a} style={{ fontSize: 12.5, padding: '6px 12px', borderRadius: radius.pill, border: `1px solid ${onDark.line}`, color: onDark.primary, backgroundColor: tok.page }}>
                                {a} →
                              </span>
                            ))}
                          </motion.div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* La caja de la pregunta */}
          <div style={{ padding: 12, borderTop: `1px solid ${onDark.lineSoft}` }}>
            <div className="flex items-center" style={{ gap: 10, padding: '10px 10px 10px 14px', borderRadius: radius.md, border: `1px solid ${onDark.line}`, backgroundColor: tok.page }}>
              <span className="flex-1 min-w-0 truncate" style={{ fontSize: 14, color: inputText ? onDark.primary : onDark.faint }}>
                {inputText || d.placeholder}
                {!asked && inputText && <span style={{ display: 'inline-block', width: 1.5, height: 16, marginLeft: 1, verticalAlign: 'middle', backgroundColor: onDark.primary }} />}
              </span>
              <span className="flex items-center justify-center flex-shrink-0" style={{ width: 30, height: 30, borderRadius: radius.sm, backgroundColor: inputText ? color.red : tok.tint2 }}>
                <ArrowUp size={15} strokeWidth={2.2} color={inputText ? '#fff' : onDark.faint} />
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
