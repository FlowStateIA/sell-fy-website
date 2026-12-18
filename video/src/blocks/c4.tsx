import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion'

import { AppShot, Backdrop, Caption, Count, Cursor, Impact, Pop, Say, Scene, Sfx, Wipe, clamp, range, useAt, type BlockProps } from '../kit'
import { LogoTile, MetaLogo } from '../logos'
import { C } from '../theme'

/**
 * C4 · Qué anuncio escalar. La pregunta en grande, la ficha de un anuncio con
 * la cámara en cada cifra cuando la voz la nombra, la atribución de punta a
 * punta y la comparación final: el que trae dinero contra el que trae registros.
 * Las cifras son las de la vista de Atribución (content/adsPanels.ts).
 */

const HUES = [12, 210, 150, 280]
const thumb = (h: number) => `linear-gradient(135deg, hsl(${h} 46% 30%), hsl(${h} 58% 13%))`

const ROW = { x: 0.361, w: 0.278, h: 0.0344 }
const yRow = (centerPx: number) => (centerPx - 15.5) / 900

function AdCard({ hue, name, piece, rows, badge, good, on, dimmed }: { hue: number; name: string; piece: string; rows: [string, string, boolean?][]; badge: string; good: boolean; on: number; dimmed: number }) {
  return (
    <div style={{ width: 660, borderRadius: 30, backgroundColor: C.card, border: `3px solid ${on > 0.5 && good ? C.sage : C.line}`, overflow: 'hidden', boxShadow: '0 30px 70px rgba(0,0,0,0.16)', transform: `scale(${good ? 1 + on * 0.07 : 1 - dimmed * 0.06})`, opacity: 1 - dimmed * 0.3, filter: `saturate(${1 - dimmed * 0.8})` }}>
      <div style={{ height: 180, background: thumb(hue), display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
        <div style={{ width: 70, height: 70, borderRadius: '50%', border: '3px solid rgba(255,255,255,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 28 }}>▶</div>
        <div style={{ position: 'absolute', top: 18, right: 18, fontSize: 26, fontWeight: 700, padding: '8px 18px', borderRadius: 999, color: '#fff', backgroundColor: good ? C.sage : C.ink, opacity: good ? Math.min(1, on * 1.5) : dimmed, transform: `scale(${0.6 + (good ? on : dimmed) * 0.4})` }}>{badge}</div>
      </div>
      <div style={{ padding: '24px 30px 28px' }}>
        <div style={{ fontSize: 40, fontWeight: 700, letterSpacing: '-0.03em', whiteSpace: 'nowrap' }}>{name} <span style={{ fontSize: 24, fontWeight: 400, color: C.soft, letterSpacing: 0 }}>· {piece}</span></div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px 24px', marginTop: 18 }}>
          {rows.map(([label, value, strong]) => (
            <div key={label}>
              <div style={{ fontSize: 26, color: C.soft }}>{label}</div>
              <div style={{ fontSize: strong ? 64 : 44, fontWeight: 700, letterSpacing: '-0.03em', color: strong ? (good ? C.sage : C.ink) : C.ink, fontVariantNumeric: 'tabular-nums' }}>{value}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export function C4({ words, dur }: BlockProps) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const at = useAt(words)
  const tAsk = at('que', 1) - 3
  const tView = at('conectas') - 5
  const tOpen = at('abres')
  const tSpend = at('lo') - 3
  const tCpl = at('cuanto') - 3
  const tSold = at('cuanto', 1) - 3
  const tPaid = at('cuanto', 2) - 3
  const tRoas = at('y', 1) - 3
  const tReal = at('atribucion') - 5
  const tEnds = at('de', 1)
  const tMeta = at('ya', 1) - 3
  const tPick = at('escalas') - 5
  const tMoney = at('dinero', 1) - 2
  const tNot = at('no', 1) - 2

  const line = interpolate(frame, [tEnds, at('punta', 1) + 10], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) })
  const win = spring({ frame: frame - tMoney, fps, config: { damping: 12, mass: 0.6 } })
  const lose = spring({ frame: frame - tNot, fps, config: { damping: 16, mass: 0.6 } })

  return (
    <AbsoluteFill>
      {/* 1 · La pregunta */}
      <Scene from={0} to={tView}>
        <Backdrop tone="black" style={{ flexDirection: 'column', gap: 30 }}>
          {HUES.map((h, i) => {
            const turn = Math.floor(frame / 16) % 4 === i ? 1 : 0
            const a = (i - 1.5) * 0.5 + Math.sin(frame / 40 + i) * 0.04
            return (
              <div key={h} style={{ position: 'absolute', left: '50%', top: '50%', width: 380, height: 500, marginLeft: -190, marginTop: -250, borderRadius: 30, background: thumb(h), opacity: 0.3 + turn * 0.25, transform: `translate(${(i - 1.5) * 330}px, ${Math.abs(i - 1.5) * 40}px) rotate(${a * 14}deg) scale(${0.95 + turn * 0.06})` }} />
            )
          })}
          <Say words={range(words, 'ahora', 'mueve')} clean dim={tAsk} style={{ position: 'relative', fontSize: 68, color: '#D5D7D6', letterSpacing: '-0.03em', maxWidth: 1500 }} />
          <Say words={range(words, 'que', 'escalar', 1)} cap mark={['escalar']} style={{ position: 'relative', maxWidth: 1700, lineHeight: 1.04, fontSize: 160, fontWeight: 700, letterSpacing: '-0.05em', textShadow: '0 6px 40px rgba(0,0,0,0.6)' }} />
        </Backdrop>
      </Scene>

      {/* 2 · La ficha del anuncio, cifra por cifra */}
      <Scene from={tView} to={tReal}>
        <AppShot
          id="atribucion"
          hd
          until={tReal + 12}
          segs={[
            { from: tView, start: 4.45 },
            { from: tOpen - 3, start: 5.95 },
            { from: tOpen + 22, start: 6.8, rate: 0.22 },
          ]}
          keys={[
            { f: tView, cx: 0.5, cy: 0.5, z: 1.0 },
            { f: tView + 14, cx: 0.4, cy: 0.5, z: 1.3 },
            { f: tOpen + 4, cx: 0.5, cy: 0.52, z: 1.45 },
            { f: tSpend, cx: 0.57, cy: 0.64, z: 2.4 },
          ]}
          marks={[
            { from: tSpend, to: tCpl - 3, ...ROW, y: yRow(518) },
            { from: tCpl, to: tSold - 3, ...ROW, y: yRow(549) },
            { from: tSold, to: tPaid - 3, ...ROW, y: yRow(611) },
            { from: tPaid, to: tRoas - 3, ...ROW, y: yRow(642) },
            { from: tRoas, to: tReal - 4, ...ROW, y: yRow(673) },
          ]}
          inside={<Cursor from={tView + 16} to={tOpen - 3} x0={0.34} y0={0.74} x1={0.1} y1={0.395} />}
        >
          <Caption from={tView + 8} to={tOpen - 2} side="right" top={120} label="Tu cuenta de Meta, conectada" value={<span style={{ display: 'inline-flex', alignItems: 'center', gap: 18 }}><LogoTile size={62}><MetaLogo size={42} /></LogoTile>Anuncio por anuncio</span>} />
          <Caption from={tSpend + 3} to={tCpl - 5} side="right" top={420} big label="Lo que invirtió" value={<Count from={tSpend + 3} to={1840} prefix="$" frames={14} />} />
          <Caption from={tCpl + 3} to={tSold - 5} side="right" top={420} big label="Costo de cada registro" value={<Count from={tCpl + 3} to={4.47} prefix="$" decimals={2} frames={14} />} />
          <Caption from={tSold + 3} to={tPaid - 5} side="right" top={420} big label="Cuánto vendió" value={<Count from={tSold + 3} to={15000} prefix="$" frames={14} />} />
          <Caption from={tPaid + 3} to={tRoas - 5} side="right" top={420} big label="Cuánto ya cobraste" value={<span style={{ color: '#7FD1A0' }}><Count from={tPaid + 3} to={11600} prefix="$" frames={14} /></span>} />
          <Caption from={tRoas + 3} to={tReal - 4} side="right" top={420} big label="ROAS sobre lo vendido" value={<Count from={tRoas + 3} to={8.2} suffix="×" decimals={1} frames={14} />} />
        </AppShot>
      </Scene>

      {/* 3 · Atribución de punta a punta */}
      <Scene from={tReal} to={tPick}>
        <Backdrop tone="ivory" style={{ flexDirection: 'column', gap: 54 }}>
          <Say words={range(words, 'atribucion', 'real')} clean red={['real']} style={{ fontSize: 176, fontWeight: 700, letterSpacing: '-0.05em' }} />
          <div style={{ position: 'relative', width: 1300, height: 120 }}>
            <div style={{ position: 'absolute', left: 60, right: 60, top: 26, height: 6, borderRadius: 3, backgroundColor: C.line }} />
            <div style={{ position: 'absolute', left: 60, top: 26, height: 6, borderRadius: 3, backgroundColor: C.ink, width: `${line * (1300 - 120)}px` }} />
            <div style={{ position: 'absolute', left: 60 + line * (1300 - 120) - 30, top: -2, width: 60, height: 60, borderRadius: '50%', backgroundColor: C.red, color: '#fff', fontSize: 32, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: frame >= tEnds - 2 ? 1 : 0, boxShadow: '0 0 0 12px rgba(236,60,50,0.16)' }}>$</div>
            <Pop from={tEnds - 4} style={{ position: 'absolute', left: 0, top: 74, fontSize: 50, fontWeight: 700 }}>Anuncio</Pop>
            <Pop from={at('punta', 1)} style={{ position: 'absolute', right: 0, top: 74, fontSize: 50, fontWeight: 700 }}>Cobro</Pop>
            <div style={{ position: 'absolute', left: 0, right: 0, top: 72, display: 'flex', justifyContent: 'center' }}>
              <Say words={range(words, 'de', 'punta', 1).concat(range(words, 'a', 'punta', 0).slice(-2))} clean style={{ fontSize: 52, color: C.soft }} />
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 26, marginTop: 30 }}>
            <Pop from={tMeta} scale><LogoTile size={92}><MetaLogo size={62} /></LogoTile></Pop>
            <Say words={range(words, 'ya', 'meta', 1)} cap mark={['no']} style={{ fontSize: 80, fontWeight: 700, letterSpacing: '-0.04em' }} />
          </div>
        </Backdrop>
      </Scene>

      {/* 4 · El que trae dinero contra el que trae registros */}
      <Scene from={tPick} to={dur + 30}>
        <Backdrop tone="ivory" style={{ flexDirection: 'column', gap: 44 }}>
          <Say words={range(words, 'escalas', 'registros')} mark={['dinero']} style={{ fontSize: 72, fontWeight: 700, letterSpacing: '-0.04em', lineHeight: 1.16, maxWidth: 1600 }} />
          <div style={{ display: 'flex', gap: 60, alignItems: 'center' }}>
            <Pop from={tPick + 4} scale>
              <AdCard hue={12} name="Escalar sin caos" piece="Video 03" good badge="Escalar" on={win} dimmed={0} rows={[['Registros', '412'], ['CPL', '$4.47'], ['Cobrado', '$11,600', true], ['ROAS', '8.2×', true]]} />
            </Pop>
            <Pop from={tPick + 10} scale>
              <AdCard hue={150} name="Del Excel al control" piece="Imagen 02" good={false} badge="Mejor CPL, menos dinero" on={0} dimmed={lose} rows={[['Registros', '241'], ['CPL', '$3.98'], ['Cobrado', '$2,000', true], ['ROAS', '3.1×', true]]} />
            </Pop>
          </div>
        </Backdrop>
      </Scene>

      <Sfx at={tAsk} name="impact" volume={0.28} />
      <Sfx at={tOpen - 2} name="click" volume={0.8} />
      {[tSpend, tCpl, tSold].map(f => <Sfx key={f} at={f + 2} name="pop" volume={0.45} />)}
      <Sfx at={tPaid + 3} name="ding" volume={0.2} />
      <Sfx at={tRoas + 3} name="ding" volume={0.2} />
      <Sfx at={tReal + 4} name="impact" volume={0.28} />
      <Sfx at={tMoney} name="ding" volume={0.22} />
      <Wipe at={tView} />
      <Wipe at={tReal} />
    </AbsoluteFill>
  )
}
