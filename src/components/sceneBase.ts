import { useEffect, useState } from 'react'
import type { CSSProperties } from 'react'
import { useReducedMotion } from 'framer-motion'

import { onDark } from '../lib/theme'

/**
 * Formatos, estilos y utilidades de las escenas (sin JSX). Van aparte de
 * SceneKit.tsx porque un archivo de componentes que además exporta otras cosas
 * rompe el refresco en caliente de Vite.
 */

export const fmtMoney = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`
export const fmtInt = (n: number) => Math.round(n).toLocaleString('en-US')
export const fmtUsd2 = (n: number) => `$${n.toFixed(2)}`
export const fmtPct = (n: number) => `${Math.round(n)}%`
export const fmtTimes = (n: number) => `${n.toFixed(1)}×`
export const FORMATS = { usd: fmtMoney, int: fmtInt, usd2: fmtUsd2, pct: fmtPct } as const

export const small: CSSProperties = { fontSize: 11.5, color: onDark.tertiary }
export const strong: CSSProperties = { fontWeight: 700, letterSpacing: '-0.03em', color: onDark.primary }
// Los encabezados pueden partirse en dos renglones: en teléfono, «De los registrados» no cabe en uno.
export const th: CSSProperties = { ...small, fontSize: 10.5, lineHeight: '13px', fontWeight: 400, padding: '8px 8px', textAlign: 'right', verticalAlign: 'bottom' }
export const td: CSSProperties = { padding: '8px 8px', textAlign: 'right', whiteSpace: 'nowrap', fontSize: 12, fontVariantNumeric: 'tabular-nums', color: onDark.primary }

/**
 * Lo que recibe una escena navegable. `guided`: el recorrido avanza solo.
 * `onInteract`: el visitante tocó algo; quien la monta deja de avanzar y pasa a
 * «Navega tú».
 */
export type SceneProps = { guided?: boolean; onInteract?: () => void }

export const cumulative = (values: readonly number[]) => {
  let acc = 0
  return values.map(v => (acc += v))
}

/** Curva suave que pasa por los puntos (Catmull-Rom convertida a Bézier). */
export function smoothPath(pts: readonly (readonly [number, number])[]) {
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i]
    const p1 = pts[i]
    const p2 = pts[i + 1]
    const p3 = pts[i + 2] ?? p2
    const c1x = p1[0] + (p2[0] - p0[0]) / 6
    const c1y = p1[1] + (p2[1] - p0[1]) / 6
    const c2x = p2[0] - (p3[0] - p1[0]) / 6
    const c2y = p2[1] - (p3[1] - p1[1]) / 6
    d += ` C${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`
  }
  return d
}

/** Pasa a la fase 1 a los `ms` milisegundos. Con menos movimiento se queda en la 0. */
export function usePhase(ms: number) {
  const reduce = useReducedMotion()
  const [phase, setPhase] = useState(0)
  useEffect(() => {
    if (reduce) return
    const id = setTimeout(() => setPhase(1), ms)
    return () => clearTimeout(id)
  }, [ms, reduce])
  return phase
}

/**
 * El recorrido guiado de una vista navegable: devuelve en qué paso va. Cada
 * paso dura lo que diga `durations` (milisegundos) y al terminar vuelve al
 * primero. `durations` tiene que ser una constante del módulo, no un arreglo
 * creado en cada render.
 */
export function useGuide(durations: readonly number[], guided: boolean) {
  const [step, setStep] = useState(0)
  useEffect(() => {
    if (!guided) return
    const id = setTimeout(() => setStep(s => (s + 1) % durations.length), durations[step])
    return () => clearTimeout(id)
  }, [guided, step, durations])
  return step
}
