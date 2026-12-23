import { color } from '../lib/theme'
import { LOOM_VIDEO_ID, VSL_CAPTIONS, VSL_POSTER, VSL_SRC, videoTitle } from '../content/demo'

/**
 * El video de la landing. Si hay VSL (VSL_SRC) se reproduce el MP4 propio, con
 * póster y, si existen, subtítulos; mientras no lo haya, el video de Loom de
 * respaldo (LOOM_VIDEO_ID).
 *
 * En teléfono ocupa todo el ancho de la pantalla, sin bordes ni recorte: el
 * contenedor se sale del margen de la página y `object-contain` deja el cuadro
 * completo. Desde `sm` vuelve a ser una pieza con marco.
 *
 * La caja 16:9 usa el relleno inferior (56,25 %) con el video en posición
 * absoluta, que es lo que Loom recomienda: con `aspect-ratio` y alto en %, en
 * algunos navegadores de celular el reproductor se pintaba chico en una esquina.
 */
export function VslVideo() {
  if (!VSL_SRC && !LOOM_VIDEO_ID) return null

  return (
    <div
      className="bezel -mx-6 sm:mx-0 !p-0 sm:!p-[6px] !border-0 sm:!border rounded-none sm:rounded-[22px]"
    >
      <div
        className="relative w-full overflow-hidden sm:rounded-[16px]"
        style={{ backgroundColor: color.surface, paddingBottom: '56.25%', height: 0 }}
      >
        {VSL_SRC ? (
          <video
            controls
            playsInline
            preload="metadata"
            poster={VSL_POSTER || undefined}
            title={videoTitle}
            className="absolute inset-0 w-full h-full block"
            style={{ objectFit: 'contain', backgroundColor: color.surface }}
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
  )
}
