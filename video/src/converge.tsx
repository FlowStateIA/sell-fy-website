import type { ReactNode } from 'react'
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion'

import { clamp } from './kit'
import { LogoTile } from './logos'
import { C, FONT } from './theme'

/**
 * Varias herramientas sueltas (a la izquierda) que se unen con curvas rojas en
 * una sola tarjeta (a la derecha). Es la misma idea de la sección «Todo en una
 * sola herramienta» del sitio. Las curvas empiezan a dibujarse en `lineFrom` y
 * llegan en `lineTo`; ahí aparece la tarjeta (`target`).
 */
export type ConvergeItem = { logo: ReactNode; label: string }

const X0 = 150
const CHIP_W = 470
const X1 = 1180
const TARGET_W = 600

export function Converge({ items, from, lineFrom, lineTo, target, top = 0, chipH = 96, gap = 22, dark = true }: { items: ConvergeItem[]; from: number; lineFrom: number; lineTo: number; target: ReactNode; top?: number; chipH?: number; gap?: number; dark?: boolean }) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const total = items.length * chipH + (items.length - 1) * gap
  const y0 = (1080 - total) / 2 + top
  const yc = 540 + top
  const land = spring({ frame: frame - lineTo, fps, config: { damping: 12, mass: 0.7 } })
  return (
    <div style={{ position: 'absolute', inset: 0, fontFamily: FONT }}>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <defs>
          <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="9" />
          </filter>
        </defs>
        {items.map((_, i) => {
          const y = y0 + i * (chipH + gap) + chipH / 2
          const xa = X0 + CHIP_W
          const d = `M${xa},${y} C${xa + 330},${y} ${X1 - 330},${yc} ${X1},${yc}`
          const p = interpolate(frame, [lineFrom + i * 2, lineTo + i], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) })
          // La curva late un poco después de llegar.
          const beat = 1 + Math.sin((frame - lineTo) / 6 + i) * 0.12 * (frame > lineTo ? 1 : 0)
          return (
            <g key={i} opacity={p > 0 ? 1 : 0}>
              <path d={d} fill="none" stroke={C.red} strokeWidth={14} filter="url(#glow)" opacity={0.45} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} />
              <path d={d} fill="none" stroke={C.red} strokeWidth={4.5 * beat} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} />
            </g>
          )
        })}
      </svg>
      {items.map((it, i) => {
        const p = spring({ frame: frame - from - i * 3, fps, config: { damping: 14, mass: 0.6 } })
        return (
          <div key={it.label} style={{ position: 'absolute', left: X0, top: y0 + i * (chipH + gap), width: CHIP_W, height: chipH, borderRadius: 22, display: 'flex', alignItems: 'center', gap: 22, padding: '0 26px', boxSizing: 'border-box', backgroundColor: dark ? '#1B1D1F' : C.card, border: `2px solid ${dark ? '#34383B' : C.line}`, color: dark ? '#fff' : C.ink, fontSize: 40, fontWeight: 700, letterSpacing: '-0.02em', opacity: Math.min(1, p * 1.5), transform: `translateX(${(1 - p) * -80}px)`, boxShadow: '0 14px 34px rgba(0,0,0,0.25)' }}>
            <LogoTile size={chipH * 0.6}>{it.logo}</LogoTile>
            {it.label}
          </div>
        )
      })}
      <div style={{ position: 'absolute', left: X1, top: yc, width: TARGET_W, transform: `translateY(-50%) scale(${0.6 + land * 0.4})`, transformOrigin: 'left center', opacity: Math.min(1, land * 1.6) }}>{target}</div>
    </div>
  )
}
