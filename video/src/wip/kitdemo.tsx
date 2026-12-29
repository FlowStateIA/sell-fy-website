import type { CSSProperties, ReactNode } from 'react'
import { AbsoluteFill, Composition, registerRoot, useCurrentFrame } from 'remotion'

import { Finish } from '../finish'
import { useVslFonts } from '../fonts'
import { Beam, Float, Glass, Kicker, Pointer, Roll, Stage, Thread, Tilt, Title, Window, ease, usePress } from '../kit'
import { C, FONT, GRID, H, INK, MONO, PAPER, W } from '../theme'

/**
 * Demostración de las piezas del lenguaje de lanzamiento (ESTANDAR.md, última
 * sección). Una sola escena de 240 cuadros, sin sonido: dos ventanas que no se
 * hablan (hilo roto, luz roja), el cursor las conecta (hilo salvia, luz salvia)
 * y el dato cobrado rueda en su tarjeta.
 *   ENTRY=src/wip/entrykit.ts node capture/stills.mjs Kit out/kit 0 40 90 150 200
 */

const T = {
  land: 0, // caen las ventanas
  title: 6,
  thread: 34, // sale el hilo de la hoja
  breaks: 50, // llega al hueco: punto rojo y luz roja
  cursor: 84, // aparece el cursor sobre la celda
  click: 122, // clic en «Conectar»
  join: 124, // el hueco se cierra
  paid: 138, // sale la tarjeta de cobrado
  roas: 160,
  end: 240,
}

/** Hoja de cálculo genérica en grises, con una celda activa. */
function Sheet({ w, h }: { w: number; h: number }) {
  const frame = useCurrentFrame()
  const cols = [70, 190, 150, 150]
  const rowH = (h - 2) / 6
  const rows = [
    ['', 'A', 'B', 'C'],
    ['1', 'Anuncio', 'Vendido', 'Cobrado'],
    ['2', 'Anuncio 1', '$15,000', ''],
    ['3', 'Anuncio 2', '$2,600', ''],
    ['4', '', '', ''],
    ['5', '', '', ''],
  ]
  const caret = Math.floor(frame / 8) % 2 === 0
  const cell: CSSProperties = { boxSizing: 'border-box', height: rowH, display: 'flex', alignItems: 'center', padding: '0 16px', borderRight: `1px solid ${C.line}`, borderBottom: `1px solid ${C.line}`, fontFamily: MONO, fontWeight: 700, fontSize: 25, whiteSpace: 'nowrap' }
  return (
    <div style={{ width: w, height: h }}>
      {rows.map((r, i) => (
        <div key={i} style={{ display: 'flex' }}>
          {r.map((v, k) => {
            const head = i === 0 || k === 0
            const active = i === 2 && k === 3
            return (
              <div key={k} style={{ ...cell, width: k === 3 ? w - cols[0] - cols[1] - cols[2] : cols[k], justifyContent: head ? 'center' : 'flex-start', backgroundColor: head ? C.ivory : 'transparent', color: head || i === 1 ? INK.soft : INK.strong, outline: active ? `3px solid ${C.ink}` : undefined, outlineOffset: -3 }}>
                {v}
                {active && caret && <span style={{ width: 3, height: 30, backgroundColor: C.ink }} />}
              </div>
            )
          })}
        </div>
      ))}
    </div>
  )
}

/** Tablero de cobros genérico: tres filas grises y el botón que pulsa el cursor. */
function Payments({ w, h }: { w: number; h: number }) {
  const frame = useCurrentFrame()
  const press = usePress(T.click)
  const on = ease(frame, T.click + 2, 10)
  const row = (i: number, wide: number) => (
    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 18, height: 62, padding: '0 26px', borderBottom: `1px solid ${C.line}` }}>
      <span style={{ width: 30, height: 30, borderRadius: 9, backgroundColor: C.line }} />
      <span style={{ width: wide, height: 16, borderRadius: 8, backgroundColor: C.line }} />
      <span style={{ marginLeft: 'auto', width: 96, height: 16, borderRadius: 8, backgroundColor: i === 0 ? INK.soft : C.line }} />
    </div>
  )
  return (
    <div style={{ width: w, height: h }}>
      {[220, 170, 250].map((wide, i) => row(i, wide))}
      <div style={{ position: 'absolute', left: 26, right: 26, bottom: 26, height: 78, borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, backgroundColor: on > 0.5 ? C.sage : C.ink, color: '#fff', fontFamily: FONT, fontWeight: 700, fontSize: 34, letterSpacing: '-0.02em', transform: `scale(${press})` }}>
        <span style={{ width: 14, height: 14, borderRadius: '50%', backgroundColor: on > 0.5 ? '#fff' : C.red }} />
        {on > 0.5 ? 'Conectada' : 'Conectar hoja'}
      </div>
    </div>
  )
}

const A = { left: 960, top: 92, w: 540, h: 372 }
const B = { left: 1290, top: 612, w: 520, h: 372 }
const CARD = { left: GRID.marginX, top: 590, w: 620, h: 262 }

function KitDemo() {
  const frame = useCurrentFrame()
  const push = 1 + (0.03 * frame) / T.end
  // La luz: neutra, roja cuando el hilo se rompe, salvia cuando se conecta.
  const tense = ease(frame, T.breaks, 22)
  const solved = ease(frame, T.join, 22)
  const landA = ease(frame, T.land, 18)
  const landB = ease(frame, T.land + 5, 18)
  const drift = Math.sin(frame / 46)
  const paid = ease(frame, T.paid, 16)
  const roas = ease(frame, T.roas, 16)
  return (
    <Stage tone={frame < T.join ? 'tension' : 'resuelto'} prev={frame < T.join ? 'neutral' : 'tension'} mix={frame < T.join ? tense : solved}>
      <AbsoluteFill style={{ transform: `scale(${push})` }}>
        {/* Los hilos van por detrás de las ventanas: salen de una y entran en la otra. */}
        <Thread a={[A.left + 200, A.top + A.h - 30]} b={[B.left + 30, B.top + 190]} via={[A.left + 200, B.top + 190]} from={T.thread} broken connectAt={T.join} />
        <Thread a={[CARD.left + CARD.w - 4, CARD.top + 196]} b={[B.left + 8, B.top + 316]} bend={0.14} from={T.paid + 22} draw={20} tone="resuelto" phase={20} dots />

        <Tilt rx={5 - 2 * landA + drift * 0.4} ry={20 - 10 * landA + drift * 0.8} z={0.84 + 0.16 * landA} style={{ left: A.left, top: A.top, width: A.w, height: A.h }}>
          <Window w={A.w} h={A.h} title="ventas.xlsx">
            <Sheet w={A.w} h={A.h - 60} />
          </Window>
          <Beam w={A.w} h={A.h} r={22} grow={2} from={T.land + 10} />
        </Tilt>

        <Tilt rx={4 - 2 * landB - drift * 0.3} ry={-18 + 10 * landB - drift * 0.8} z={0.84 + 0.16 * landB} style={{ left: B.left, top: B.top, width: B.w, height: B.h }}>
          <Window w={B.w} h={B.h} title="cobros" dim={0.5 * (1 - solved) * landB}>
            <Payments w={B.w} h={B.h - 60} />
          </Window>
          <Beam w={B.w} h={B.h} r={22} grow={2} from={T.join + 2} color={C.sage} start={0.62} />
          <Float lift={130} style={{ left: 200, top: -74, opacity: roas, transform: `translateZ(130px) translateY(${(1 - roas) * 30}px)` }}>
            <Glass light pad="18px 28px" r={22} style={{ display: 'flex', alignItems: 'baseline', gap: 18, fontFamily: MONO, fontWeight: 700 }}>
              <span style={{ fontSize: 34, letterSpacing: '0.12em', color: INK.mid }}>ROAS</span>
              <Roll text="8.2×" from={T.roas + 4} style={{ fontSize: 64 }} />
            </Glass>
          </Float>
        </Tilt>

        <Pointer from={T.cursor} out={T.click + 34} stops={[{ at: T.cursor + 6, x: A.left + 470, y: A.top + 222 }, { at: T.click, x: B.left + 290, y: B.top + 316, click: true, travel: 24 }]} />

        <div style={{ position: 'absolute', left: GRID.marginX, top: GRID.marginY + 6 }}>
          <Kicker from={2} color={frame < T.join ? C.red : C.sage}>
            Kit · borrador 7
          </Kicker>
          <Title style={{ marginTop: 40 }} lines={['Dos ventanas.', 'Un solo hilo.']} from={T.title} size={104} accent={['hilo']} accentColor={C.sage} mark="underline" markAt={T.join + 4} />
        </div>

        {/* Reloj: `Roll` con `start` rueda de un valor a otro. */}
        <div style={{ position: 'absolute', right: GRID.marginX, top: GRID.marginY + 6, fontFamily: MONO, fontWeight: 700, fontSize: 44, lineHeight: 1.1, letterSpacing: '0.14em', color: PAPER.soft, opacity: ease(frame, 2, 14) }}>
          <Roll text="23:47" start="09:14" turns={0} from={T.thread} frames={70} stagger={6} />
        </div>

        <Glass style={{ position: 'absolute', left: CARD.left, top: CARD.top, width: CARD.w, height: CARD.h, opacity: paid, transform: `translateY(${(1 - paid) * 40}px)` }}>
          <Kicker from={T.paid + 2} color={C.sage}>
            Cobrado
          </Kicker>
          <div style={{ marginTop: 22, fontFamily: MONO, fontWeight: 700, fontSize: 124, letterSpacing: '-0.02em', color: PAPER.strong }}>
            <Roll text="$11,600" from={T.paid + 6} />
          </div>
          <Beam w={CARD.w} h={CARD.h} from={T.paid + 34} frames={50} color={C.sage} />
        </Glass>
      </AbsoluteFill>
    </Stage>
  )
}

function Fonts({ children }: { children: ReactNode }) {
  useVslFonts()
  return <>{children}</>
}

export function registerKit() {
  const Demo = () => (
    <Fonts>
      <KitDemo />
      {/* El mismo grano y viñeta del video, para juzgar las luces como se van a ver. */}
      <Finish />
    </Fonts>
  )
  registerRoot(() => <Composition id="Kit" component={Demo} durationInFrames={T.end} fps={30} width={W} height={H} />)
}
