import { useState } from 'react'

import { color, radius } from '../lib/theme'
import { LOOM_VIDEO_ID, VSL_CAPTIONS, VSL_POSTER, VSL_SRC, videoLabel, videoTitle } from '../content/demo'

/** El negro del reproductor de Loom. */
const INK = '#0B0C0D'

/**
 * El video de la landing. Si hay VSL (VSL_SRC) se reproduce el MP4 propio, con
 * póster y, si existen, subtítulos; mientras no lo haya, el video de Loom de
 * respaldo (LOOM_VIDEO_ID).
 *
 * Antes de dar play se ve una portada propia y no la miniatura de la grabación:
 * esa repetía el logo en el primer pantallazo y mostraba la barra del grabador.
 * El reproductor se carga al tocar la portada.
 *
 * Va en un marco con filo rojo, sin firma: el logo ya está en la barra. El
 * fondo es casi negro para que las franjas de Loom se fundan con el marco. En
 * teléfono se ensancha un poco hacia los bordes.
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
      <div style={{ borderRadius: radius.xl - 1.5, backgroundColor: INK, padding: 6 }}>
        <div
          className="relative w-full overflow-hidden"
          style={{ borderRadius: radius.lg, backgroundColor: INK, paddingBottom: '56.25%', height: 0 }}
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
    </div>
  )
}

/**
 * La portada: una pantalla de la herramienta dibujada en bloques, sin cifras ni
 * nombres, y el botón de play.
 */
function Cover({ onPlay }: { onPlay: () => void }) {
  const card = 'rgba(246,245,240,0.055)'
  const line = 'rgba(246,245,240,0.11)'

  return (
    <button
      type="button"
      onClick={onPlay}
      aria-label={videoTitle}
      className="group absolute inset-0 w-full h-full block cursor-pointer"
    >
      <svg viewBox="0 0 640 360" className="absolute inset-0 w-full h-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id="cover-area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={color.red} stopOpacity="0.34" />
            <stop offset="1" stopColor={color.red} stopOpacity="0" />
          </linearGradient>
          <radialGradient id="cover-glow" cx="0.5" cy="0.46" r="0.6">
            <stop offset="0" stopColor={color.red} stopOpacity="0.2" />
            <stop offset="1" stopColor={color.red} stopOpacity="0" />
          </radialGradient>
          <radialGradient id="cover-shade" cx="0.5" cy="0.5" r="0.62">
            <stop offset="0" stopColor={INK} stopOpacity="0.86" />
            <stop offset="1" stopColor={INK} stopOpacity="0.2" />
          </radialGradient>
        </defs>
        {[36, 62, 88, 114, 140, 166, 192].map((y, i) => (
          <rect key={y} x="24" y={y} width={i % 3 === 0 ? 62 : 48} height="7" rx="3.5" fill={line} />
        ))}
        <rect x="112" y="0" width="1" height="360" fill={line} />
        {[132, 256, 380, 504].map(x => (
          <g key={x}>
            <rect x={x} y="30" width="112" height="62" rx="8" fill={card} />
            <rect x={x + 12} y="43" width="42" height="6" rx="3" fill={line} />
            <rect x={x + 12} y="62" width="70" height="13" rx="4" fill="rgba(246,245,240,0.17)" />
          </g>
        ))}
        <rect x="132" y="106" width="340" height="230" rx="10" fill={card} />
        <path d="M150 304 C190 298 214 278 246 274 S300 262 330 232 S392 214 414 176 S444 152 456 146 L456 318 L150 318 Z" fill="url(#cover-area)" />
        <path d="M150 304 C190 298 214 278 246 274 S300 262 330 232 S392 214 414 176 S444 152 456 146" fill="none" stroke={color.red} strokeWidth="2.5" strokeOpacity="0.8" strokeLinecap="round" />
        <rect x="486" y="106" width="130" height="230" rx="10" fill={card} />
        {[126, 162, 198, 234, 270, 306].map(y => (
          <g key={y}>
            <circle cx="503" cy={y + 6} r="7" fill={line} />
            <rect x="518" y={y} width="56" height="5" rx="2.5" fill={line} />
            <rect x="518" y={y + 10} width="34" height="4" rx="2" fill={card} />
          </g>
        ))}
        <rect width="640" height="360" fill="url(#cover-shade)" />
        <rect width="640" height="360" fill="url(#cover-glow)" />
      </svg>

      <span className="relative flex flex-col items-center justify-center gap-3 sm:gap-5 h-full">
        <span
          className="flex items-center justify-center rounded-full w-16 h-16 sm:w-[92px] sm:h-[92px] transition-transform duration-300 group-hover:scale-110"
          style={{
            backgroundColor: color.red,
            boxShadow: '0 0 0 10px rgba(236,60,50,0.16), 0 18px 44px -10px rgba(236,60,50,0.8)',
          }}
        >
          <svg viewBox="0 0 24 24" className="w-7 h-7 sm:w-9 sm:h-9" aria-hidden="true">
            <path d="M8 5.5v13l11-6.5z" fill="#fff" />
          </svg>
        </span>
        <span
          className="text-[15px] sm:text-[20px]"
          style={{ fontWeight: 700, letterSpacing: '-0.015em', color: '#F6F5F0', marginTop: 4 }}
        >
          {videoLabel}
        </span>
      </span>
    </button>
  )
}
