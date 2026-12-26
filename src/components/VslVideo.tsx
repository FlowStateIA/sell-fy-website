import { color, radius } from '../lib/theme'
import { LOOM_VIDEO_ID, VSL_CAPTIONS, VSL_POSTER, VSL_SRC, videoLabel, videoTitle } from '../content/demo'

/** El negro del reproductor de Loom. */
const INK = '#0B0C0D'

/**
 * El video de la landing. Si hay VSL (VSL_SRC) se reproduce el MP4 propio, con
 * póster y, si existen, subtítulos; mientras no lo haya, el video de Loom de
 * respaldo (LOOM_VIDEO_ID).
 *
 * Va dentro de una ventana de la marca: tinta, firma de SellNode arriba y filo
 * rojo. El fondo es casi negro para que las franjas negras de Loom se fundan
 * con el marco. En teléfono la ventana se ensancha un poco hacia los bordes.
 *
 * La caja 16:9 usa el relleno inferior (56,25 %) con el video en posición
 * absoluta, que es lo que Loom recomienda: con `aspect-ratio` y alto en %, en
 * algunos navegadores de celular el reproductor se pintaba chico en una esquina.
 */
export function VslVideo() {
  if (!VSL_SRC && !LOOM_VIDEO_ID) return null

  return (
    <div
      className="-mx-3 sm:mx-0"
      style={{
        borderRadius: radius.xl,
        padding: 1.5,
        backgroundImage:
          'linear-gradient(155deg, rgba(236,60,50,0.95), rgba(236,60,50,0.18) 38%, rgba(236,60,50,0.12) 68%, rgba(236,60,50,0.7))',
        boxShadow: '0 30px 60px -26px rgba(236,60,50,0.55), 0 22px 44px -26px rgba(18,20,21,0.6)',
      }}
    >
      <div style={{ borderRadius: radius.xl - 1.5, backgroundColor: INK, padding: '0 6px 6px' }}>
        <div className="flex items-center justify-between" style={{ height: 42, padding: '0 8px' }}>
          <img src="/brand/sellnode-logo-inversa.svg" alt="" style={{ height: 16 }} />
          <span
            className="flex items-center gap-2"
            style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'rgba(246,245,240,0.66)' }}
          >
            <span style={{ width: 7, height: 7, borderRadius: '50%', backgroundColor: color.red, boxShadow: '0 0 10px rgba(236,60,50,0.9)' }} />
            {videoLabel}
          </span>
        </div>
        <div
          className="relative w-full overflow-hidden"
          style={{ borderRadius: radius.md, backgroundColor: INK, paddingBottom: '56.25%', height: 0 }}
        >
        {VSL_SRC ? (
          <video
            controls
            playsInline
            preload="metadata"
            poster={VSL_POSTER || undefined}
            title={videoTitle}
            className="absolute inset-0 w-full h-full block"
            style={{ objectFit: 'contain', backgroundColor: INK }}
          >
            <source src={VSL_SRC} type="video/mp4" />
            {VSL_CAPTIONS && (
              <track kind="captions" src={VSL_CAPTIONS} srcLang="es" label="Español" default />
            )}
          </video>
        ) : (
          <iframe
            src={`https://www.loom.com/embed/${LOOM_VIDEO_ID}?hide_owner=true&hide_share=true&hide_title=true&hideEmbedTopBar=true`}
            title={videoTitle}
            allowFullScreen
            className="absolute inset-0 w-full h-full block"
            style={{ border: 0 }}
          />
        )}
        </div>
      </div>
    </div>
  )
}
