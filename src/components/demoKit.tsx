import type { ReactNode } from 'react'
import { motion } from 'framer-motion'
import { Pause, Play, type LucideIcon } from 'lucide-react'

import { color, motion as mo, onDark, radius, tok, type } from '../lib/theme'
import { toneColor, type DemoTone } from '../lib/demoStyle'
import { Label } from './ui'

/**
 * Piezas de las demos: la ventana con su barra de navegador, las capturas, las
 * pestañas, el aviso de «lo que acaba de pasar» y la barra de progreso. Las usan
 * el hero, el capítulo 04, el recorrido de una venta y Jarvis, para que todas se
 * vean como la misma aplicación.
 */

/** Barra que crece al aparecer. */
export function Bar({
  pct,
  tone = 'neutral',
  height = 6,
  delay = 0,
}: {
  pct: number
  tone?: DemoTone
  height?: number
  delay?: number
}) {
  return (
    <div
      style={{
        height,
        borderRadius: radius.pill,
        backgroundColor: tok.tint2,
        overflow: 'hidden',
      }}
    >
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${pct}%` }}
        transition={{ duration: 0.9, delay, ease: mo.ease }}
        style={{
          height: '100%',
          borderRadius: radius.pill,
          backgroundColor: tone === 'neutral' ? tok.bar : toneColor(tone),
        }}
      />
    </div>
  )
}

/** Barra de navegador de la ventana: semáforo, dirección y la marca de demo. */
export function WindowChrome({
  url,
  badge,
  children,
}: {
  url: string
  badge: string
  children?: ReactNode
}) {
  return (
    <div
      className="relative flex items-center gap-3"
      style={{
        padding: '0 16px',
        height: 42,
        borderBottom: `1px solid ${onDark.lineSoft}`,
        backgroundColor: tok.surfaceRaised,
      }}
    >
      <span className="flex items-center gap-1.5">
        {[0, 1, 2].map(i => (
          <span
            key={i}
            style={{
              width: 9,
              height: 9,
              borderRadius: '50%',
              backgroundColor: tok.tint3,
            }}
          />
        ))}
      </span>
      <span
        className="flex-1 text-center truncate"
        style={{ ...type.figure, fontSize: 11, color: onDark.faint }}
      >
        {url}
      </span>
      <span className="flex items-center" style={{ gap: 6 }}>
        <span style={{ width: 5, height: 5, borderRadius: '50%', backgroundColor: color.sage }} />
        <Label tone="muted">{badge}</Label>
      </span>
      {children}
    </div>
  )
}

/**
 * Aviso de «lo que acaba de pasar» que se asoma sobre la ventana de producto:
 * una venta cerrada, una cuota cobrada. Va como hijo directo de AnimatePresence
 * para que también anime al salir. Lo usan el hero y la demo de pestañas.
 */
export function SaleToast({
  title,
  body,
  amount,
}: {
  title: string
  body: string
  /** Cifra a la derecha (en salvia): lo que entró. Opcional. */
  amount?: string
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -14, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -8, scale: 0.98 }}
      transition={{ duration: 0.4, ease: mo.ease }}
      className="liquid flex items-start sale-toast"
      aria-live="polite"
      style={{
        position: 'absolute',
        top: 54,
        right: 12,
        maxWidth: 'min(340px, calc(100% - 24px))',
        gap: 12,
        padding: '12px 14px',
        borderRadius: radius.md,
      }}
    >
      <span
        className="relative flex items-center justify-center flex-shrink-0"
        style={{
          width: 30,
          height: 30,
          borderRadius: radius.sm,
          backgroundColor: 'rgba(236,60,50,0.12)',
          border: '1px solid rgba(236,60,50,0.28)',
        }}
      >
        <img src="/brand/sellnode-simbolo.svg" alt="" style={{ height: 12 }} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block" style={{ fontSize: 12.5, fontWeight: 700, color: onDark.primary }}>
          {title}
        </span>
        <span
          className="block"
          style={{ fontSize: 12, lineHeight: '17px', color: onDark.secondary, marginTop: 2 }}
        >
          {body}
        </span>
      </span>
      {amount && (
        <span
          className="flex-shrink-0"
          style={{ ...type.figure, fontSize: 13, fontWeight: 700, color: tok.good, marginTop: 1 }}
        >
          {amount}
        </span>
      )}
    </motion.div>
  )
}

/**
 * Las pestañas de las demos: un selector con icono, y un botón para pausar el
 * avance automático. Lo usan la demo de /demo y las fotos del hero, para que
 * las dos se manejen igual.
 */
export function DemoTabBar<Id extends string>({
  tabs,
  icons,
  active,
  playing,
  onSelect,
  onTogglePlay,
  layoutId,
  pauseLabel = 'Pausar',
  playLabel = 'Reanudar',
}: {
  tabs: readonly { id: Id; label: string }[]
  icons: Record<Id, LucideIcon>
  active: Id
  playing: boolean
  onSelect: (id: Id) => void
  onTogglePlay: () => void
  /** Distinto por cada barra que haya en pantalla, para que el resaltado no salte entre ellas. */
  layoutId: string
  pauseLabel?: string
  playLabel?: string
}) {
  return (
    <div className="flex justify-center" style={{ marginBottom: 18 }}>
      <div
        className="well flex items-center overflow-x-auto no-scrollbar max-w-full"
        role="tablist"
        aria-label="Pantallas de la demo"
        style={{ gap: 4, padding: 5, borderRadius: 17 }}
      >
        {tabs.map(t => {
          const Icon: LucideIcon = icons[t.id]
          const selected = t.id === active
          return (
            <button
              key={t.id}
              role="tab"
              aria-selected={selected}
              aria-label={t.label}
              onClick={() => onSelect(t.id)}
              className="demo-tab relative flex items-center flex-shrink-0 transition-colors duration-200"
              style={{
                borderRadius: 12,
                border: 'none',
                cursor: 'pointer',
                fontSize: 13,
                fontWeight: 700,
                color: selected ? onDark.primary : onDark.tertiary,
                backgroundColor: 'transparent',
              }}
            >
              {selected && (
                <motion.span
                  layoutId={layoutId}
                  className="absolute inset-0 demo-tab-on"
                  transition={{ type: 'spring', stiffness: 420, damping: 36 }}
                  style={{ borderRadius: 12 }}
                />
              )}
              <Icon
                size={14}
                strokeWidth={2}
                className="relative"
                color={selected ? color.red : 'currentColor'}
              />
              <span className="demo-tab-label relative">{t.label}</span>
            </button>
          )
        })}

        <button
          onClick={onTogglePlay}
          aria-label={playing ? pauseLabel : playLabel}
          title={playing ? pauseLabel : playLabel}
          className="tap flex items-center justify-center flex-shrink-0"
          style={{
            width: 32,
            height: 32,
            marginLeft: 2,
            borderRadius: '50%',
            border: 'none',
            cursor: 'pointer',
            color: onDark.tertiary,
            backgroundColor: 'transparent',
          }}
        >
          {playing ? <Pause size={13} strokeWidth={2.2} /> : <Play size={13} strokeWidth={2.2} />}
        </button>
      </div>
    </div>
  )
}
