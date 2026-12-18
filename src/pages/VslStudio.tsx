import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'

import { AnunciosScene } from '../components/AdsScenes'
import { CobrosScene, ComisionesScene, FinanceScene } from '../components/FinanceScenes'
import { JarvisDemo } from '../components/JarvisDemo'
import { ModuleScene } from '../components/ModuleScenes'
import { AuditoriasScene, EquipoScene, LlamadasScene } from '../components/SalesScenes'
import { WindowChrome } from '../components/demoKit'
import type { SceneProps } from '../components/sceneBase'
import { vslStudio, vslViews, type VslView } from '../content/vslStudio'
import { onDark, radius, tok } from '../lib/theme'

/**
 * Estudio del VSL (/estudio-vsl). Página de trabajo, sin enlaces desde el sitio
 * y con noindex: muestra cada vista del video dentro de la ventana de la app.
 *
 *   /estudio-vsl                  → la lista y la vista elegida
 *   /estudio-vsl?v=analitica      → abre esa vista
 *   /estudio-vsl?v=analitica&shot → solo la ventana, a 1600 × 900, para capturar
 *                                   (&guided la deja avanzar sola)
 *
 * Las escenas nuevas viven en src/components/vsl/<id>.tsx y se cargan solas: el
 * archivo exporta un único componente que recibe SceneProps.
 */

type Scene = (props: SceneProps) => ReactNode

const NEW_SCENES: Record<string, Scene> = Object.fromEntries(
  Object.entries(import.meta.glob<Record<string, Scene>>('../components/vsl/*.tsx', { eager: true })).map(([path, mod]) => [
    path.replace(/^.*\/(.+)\.tsx$/, '$1'),
    Object.values(mod)[0],
  ]),
)

const EXISTING: Record<string, Scene> = {
  atribucion: AnunciosScene,
  webinars: p => <ModuleScene id="webinars" {...p} />,
  agendas: p => <ModuleScene id="agendas" {...p} />,
  llamadas: LlamadasScene,
  equipo: EquipoScene,
  auditorias: AuditoriasScene,
  cobros: CobrosScene,
  comisiones: ComisionesScene,
  finanzas: FinanceScene,
}

const SHOT_W = 1600
const SHOT_H = 900

function readParams() {
  const q = new URLSearchParams(window.location.search)
  return { id: q.get('v') ?? vslViews[0].id, shot: q.has('shot'), guided: q.has('guided') }
}

function Pending({ view }: { view: VslView }) {
  return (
    <div className="h-full flex flex-col items-center justify-center text-center" style={{ gap: 8, padding: 24 }}>
      <b style={{ fontSize: 15, color: onDark.primary }}>{vslStudio.pending}</b>
      <span style={{ fontSize: 13, color: onDark.tertiary, maxWidth: 420 }}>{view.shows}</span>
      <code style={{ fontSize: 11.5, color: onDark.faint }}>
        {vslStudio.pendingNote}
        {view.id}.tsx
      </code>
    </div>
  )
}

function ViewBody({ view, guided }: { view: VslView; guided: boolean }) {
  if (view.id === 'jarvis') {
    return (
      <div className="h-full" style={{ padding: '0 24px', overflow: 'hidden' }}>
        <JarvisDemo />
      </div>
    )
  }
  const Scene = EXISTING[view.id] ?? NEW_SCENES[view.id]
  if (!Scene) return <Pending view={view} />
  return <Scene guided={guided} />
}

/** La ventana de la app con alto fijo: el de la captura o el de la página. */
function StudioWindow({ view, guided, height }: { view: VslView; guided: boolean; height: number | string }) {
  return (
    <div
      className="relative overflow-hidden text-left"
      data-tone="light"
      style={{ borderRadius: 16, backgroundColor: tok.page, color: onDark.primary, border: `1px solid ${onDark.line}`, height, display: 'flex', flexDirection: 'column' }}
    >
      <WindowChrome url={view.url} badge="Demo" />
      <div className="relative flex-1 min-h-0" style={{ padding: 18, overflow: 'hidden', backgroundColor: tok.page }}>
        <ViewBody key={`${view.id}-${guided}`} view={view} guided={guided} />
      </div>
    </div>
  )
}

export function VslStudio() {
  const [{ id, shot, guided: guidedParam }, setParams] = useState(readParams)
  const [guided, setGuided] = useState(guidedParam)
  const view = vslViews.find(v => v.id === id) ?? vslViews[0]

  useEffect(() => {
    const meta = document.createElement('meta')
    meta.name = 'robots'
    meta.content = 'noindex, nofollow'
    document.head.appendChild(meta)
    document.title = `${vslStudio.title} · SellNode`
    const onPop = () => setParams(readParams())
    window.addEventListener('popstate', onPop)
    return () => {
      meta.remove()
      window.removeEventListener('popstate', onPop)
    }
  }, [])

  const go = (next: string, asShot = false) => {
    const q = new URLSearchParams({ v: next })
    if (asShot) q.set('shot', '')
    if (asShot && guided) q.set('guided', '')
    window.history.pushState(null, '', `/estudio-vsl?${q.toString().replace(/=(&|$)/g, '$1')}`)
    setParams(readParams())
  }

  if (shot) {
    return (
      <div data-tone="light" style={{ width: SHOT_W, height: SHOT_H, backgroundColor: tok.page, padding: 0 }}>
        <StudioWindow view={view} guided={guidedParam} height={SHOT_H} />
      </div>
    )
  }

  return (
    <div data-tone="light" className="min-h-screen" style={{ backgroundColor: tok.page, color: onDark.primary }}>
      <div className="mx-auto flex flex-col lg:flex-row" style={{ maxWidth: 1480, padding: 20, gap: 20 }}>
        <nav className="lg:w-72 flex-shrink-0 flex flex-col" style={{ gap: 4 }} aria-label={vslStudio.title}>
          <h1 style={{ fontSize: 20, fontWeight: 600, letterSpacing: '-0.03em', margin: '0 0 4px' }}>{vslStudio.title}</h1>
          <p style={{ fontSize: 13, color: onDark.tertiary, margin: '0 0 12px' }}>{vslStudio.lead}</p>
          {vslViews.map(v => {
            const on = v.id === view.id
            const ready = v.kind === 'existe' || Boolean(NEW_SCENES[v.id]) || v.id === 'jarvis'
            return (
              <button
                key={v.id}
                type="button"
                onClick={() => go(v.id)}
                aria-current={on ? 'page' : undefined}
                className="text-left flex items-baseline"
                style={{
                  gap: 8,
                  minHeight: 44,
                  padding: '8px 10px',
                  borderRadius: radius.sm,
                  border: `1px solid ${on ? onDark.primary : 'transparent'}`,
                  backgroundColor: on ? tok.surface : 'transparent',
                  cursor: 'pointer',
                  color: onDark.primary,
                }}
              >
                <span style={{ fontSize: 11, color: onDark.faint, width: 52, flexShrink: 0 }}>{v.block}</span>
                <span style={{ fontSize: 13.5, flex: 1 }}>{v.title}</span>
                {!ready && <span style={{ fontSize: 11, color: onDark.faint }}>{vslStudio.pending}</span>}
              </button>
            )
          })}
        </nav>
        <main className="flex-1 min-w-0 flex flex-col" style={{ gap: 12 }}>
          <div className="flex flex-wrap items-center justify-between" style={{ gap: 10 }}>
            <div className="flex flex-col">
              <b style={{ fontSize: 16 }}>{view.title}</b>
              <span style={{ fontSize: 13, color: onDark.tertiary }}>{view.shows}</span>
            </div>
            <div className="flex" style={{ gap: 8 }}>
              <button type="button" onClick={() => setGuided(g => !g)} style={{ minHeight: 44, padding: '0 14px', borderRadius: radius.pill, border: `1px solid ${onDark.line}`, background: 'transparent', color: onDark.primary, cursor: 'pointer', fontSize: 13 }}>
                {guided ? vslStudio.guided : vslStudio.free}
              </button>
              <button type="button" onClick={() => go(view.id, true)} style={{ minHeight: 44, padding: '0 14px', borderRadius: radius.pill, border: `1px solid ${onDark.primary}`, background: onDark.primary, color: tok.page, cursor: 'pointer', fontSize: 13 }}>
                {vslStudio.shot}
              </button>
            </div>
          </div>
          <StudioWindow view={view} guided={guided} height="min(820px, calc(100vh - 120px))" />
        </main>
      </div>
    </div>
  )
}
