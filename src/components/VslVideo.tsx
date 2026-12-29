import { useState } from 'react'

import { color, radius } from '../lib/theme'
import {
  LOOM_VIDEO_ID,
  VIDEO_COVER,
  VSL_CAPTIONS,
  VSL_POSTER,
  VSL_SRC,
  videoKicker,
  videoLabel,
  videoTitle,
} from '../content/demo'

/** El negro del reproductor de Loom. */
const INK = '#0B0C0D'

/**
 * El video de la landing. Si hay VSL (VSL_SRC) se reproduce el MP4 propio, con
 * póster y, si existen, subtítulos; mientras no lo haya, el video de Loom de
 * respaldo (LOOM_VIDEO_ID).
 *
 * Va en el mismo bisel de vidrio que las ventanas de producto del sitio, y
 * antes de dar play muestra una portada propia: la miniatura de la grabación
 * repetía el logo y traía la barra del grabador. El reproductor se carga al
 * tocar la portada. En teléfono el marco se ensancha un poco hacia los bordes.
 *
 * La caja 16:9 usa el relleno inferior (56,25 %) con el video en posición
 * absoluta, que es lo que Loom recomienda: con `aspect-ratio` y alto en %, en
 * algunos navegadores de celular el reproductor se pintaba chico en una esquina.
 */
export function VslVideo() {
  const [playing, setPlaying] = useState(false)
  if (!VSL_SRC && !LOOM_VIDEO_ID) return null

  // Con MP4 propio y póster, el reproductor del navegador ya hace de portada.
  const cover = !playing && !(VSL_SRC && VSL_POSTER)

  return (
    <div className="bezel -mx-3 sm:mx-0" style={{ borderRadius: radius.xl }}>
      <div
        className="relative w-full overflow-hidden"
        style={{ borderRadius: radius.xl - 7, backgroundColor: INK, paddingBottom: '56.25%', height: 0 }}
      >
        {cover ? (
          <Cover onPlay={() => setPlaying(true)} />
        ) : VSL_SRC ? (
          <video
            controls
            autoPlay={playing}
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
            src={`https://www.loom.com/embed/${LOOM_VIDEO_ID}?autoplay=1&hide_owner=true&hide_share=true&hide_title=true&hideEmbedTopBar=true`}
            title={videoTitle}
            allow="autoplay; fullscreen"
            allowFullScreen
            className="absolute inset-0 w-full h-full block"
            style={{ border: 0 }}
          />
        )}
      </div>
    </div>
  )
}

/**
 * La portada: el tablero de la cuenta de muestra (datos inventados), recortado
 * para que no entren el menú ni el logo, oscurecido hacia abajo, y el play.
 */
function Cover({ onPlay }: { onPlay: () => void }) {
  return (
    <button
      type="button"
      onClick={onPlay}
      aria-label={videoTitle}
      className="group absolute inset-0 w-full h-full block cursor-pointer overflow-hidden text-left"
    >
      {/* El recorte: de la captura de 2200×1238 se usa la zona de 1820×1024 que
          empieza en (380, 214), a la derecha del menú y debajo del título. */}
      <img
        src={VIDEO_COVER}
        alt=""
        className="absolute max-w-none transition-transform duration-700 ease-out group-hover:scale-[1.035]"
        style={{ width: '120.88%', left: '-20.88%', top: '-20.9%' }}
      />
      <span
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(60% 70% at 50% 46%, rgba(236,60,50,0.2), rgba(236,60,50,0) 70%), linear-gradient(180deg, rgba(11,12,13,0.5), rgba(11,12,13,0.42) 46%, rgba(11,12,13,0.9) 74%, rgba(11,12,13,0.985) 90%)',
        }}
      />

      <span className="absolute inset-0 flex items-center justify-center">
        <span className="relative flex items-center justify-center w-[60px] h-[60px] sm:w-[88px] sm:h-[88px]">
          <span aria-hidden="true" className="play-pulse absolute inset-0 rounded-full" style={{ backgroundColor: color.red }} />
          <span
            className="relative flex items-center justify-center w-full h-full rounded-full transition-transform duration-300 ease-out group-hover:scale-[1.08]"
            style={{
              backgroundImage: 'linear-gradient(180deg, #F4594F, #DE342A)',
              boxShadow:
                'inset 0 1px 0 rgba(255,255,255,0.45), 0 0 0 1px rgba(11,12,13,0.25), 0 18px 40px -8px rgba(236,60,50,0.85)',
            }}
          >
            <svg viewBox="0 0 24 24" className="w-[26px] h-[26px] sm:w-9 sm:h-9" style={{ marginLeft: '6%' }} aria-hidden="true">
              <path d="M8.4 5.3a1 1 0 0 1 1.52-.85l10.2 6.7a1 1 0 0 1 0 1.7l-10.2 6.7a1 1 0 0 1-1.52-.85z" fill="#fff" />
            </svg>
          </span>
        </span>
      </span>

      <span
        className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 px-4 pb-3.5 sm:px-7 sm:pb-6"
        style={{ color: '#F6F5F0' }}
      >
        <span className="text-[15px] sm:text-[21px] whitespace-nowrap" style={{ fontWeight: 700, letterSpacing: '-0.02em', lineHeight: 1.2 }}>
          {videoLabel}
        </span>
        <span
          className="hidden sm:flex items-center gap-2 whitespace-nowrap text-[11.5px]"
          style={{ fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'rgba(246,245,240,0.72)', paddingBottom: 3 }}
        >
          <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: color.red, boxShadow: '0 0 10px rgba(236,60,50,0.9)' }} />
          {videoKicker}
        </span>
      </span>
    </button>
  )
}
