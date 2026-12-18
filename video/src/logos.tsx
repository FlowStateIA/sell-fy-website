import type { ReactNode } from 'react'
import { siGoogleforms } from 'simple-icons'

/**
 * Logos de las herramientas que se nombran en el video. Los del sitio se
 * reutilizan tal cual (src/components/BrandLogos.tsx); el resto sale de Simple
 * Icons. Las marcas son de sus dueños.
 */
export { AirtableLogo, CalendlyLogo, ExcelLogo, GoHighLevelLogo, GoogleMeetLogo, MetaLogo, NotionLogo, StripeLogo, WhatsAppLogo } from '../../src/components/BrandLogos'

export function GoogleFormsLogo({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <path d={siGoogleforms.path} fill={`#${siGoogleforms.hex}`} />
    </svg>
  )
}

/** Alguien sin nombre: para «la memoria de alguien». */
export function SomeoneLogo({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <circle cx="12" cy="12" r="12" fill="#DEDBD3" />
      <circle cx="12" cy="9.2" r="3.9" fill="#8A8D8C" />
      <path d="M4.6 19.6c1.3-3.3 4.1-5 7.4-5s6.100 1.700 7.400 5a11.900 11.900 0 0 1-14.800 0z" fill="#8A8D8C" />
    </svg>
  )
}

/** Recuadro con el logo adentro, para que se lea sobre fondo oscuro o claro. `flat`: marfil y sin sombra, para ir dentro de una tarjeta blanca. */
export function LogoTile({ children, size = 64, flat }: { children: ReactNode; size?: number; flat?: boolean }) {
  return (
    <span style={{ width: size, height: size, borderRadius: size * 0.24, backgroundColor: flat ? '#F3F1EC' : '#fff', border: flat ? 'none' : '1px solid rgba(0,0,0,0.08)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flex: 'none', boxShadow: flat ? 'none' : '0 4px 14px rgba(0,0,0,0.12)' }}>
      {children}
    </span>
  )
}

/* ── Glifos dibujados: para lo que no es una marca concreta ── */

/** Un CRM cualquiera: tres columnas de tarjetas. */
export function CrmGlyph({ size = 22 }: { size?: number }) {
  const cells: [number, number, number, boolean][] = [
    [3, 4, 7, false], [3, 13, 5, true], [10.5, 4, 5, false], [10.5, 11, 8, false], [18, 4, 9, false], [18, 15, 4, false],
  ]
  return (
    <svg width={size} height={size} viewBox="0 0 26 24" aria-hidden>
      {cells.map(([x, y, h, fill], i) => (
        <rect key={i} x={x} y={y} width={5} height={h} rx={1.4} fill={fill ? '#151718' : 'none'} stroke="#151718" strokeWidth={1.5} />
      ))}
    </svg>
  )
}

/** La memoria de alguien: un globo de pensamiento con tres puntos. `beat` (0 a 1) los hace latir en fila. */
export function ThoughtGlyph({ size = 22, beat = 0 }: { size?: number; beat?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 26 24" aria-hidden>
      <path d="M7 16.5a5 5 0 0 1-1.6-9.4 6 6 0 0 1 11-1.6 4.600 4.600 0 0 1 4.800 7.200 4.200 4.200 0 0 1-4.400 3.800z" fill="none" stroke="#151718" strokeWidth={1.6} strokeLinejoin="round" />
      <circle cx={6.5} cy={20} r={1.5} fill="none" stroke="#151718" strokeWidth={1.4} />
      <circle cx={3.4} cy={22.4} r={0.9} fill="#151718" />
      {[9.5, 13, 16.5].map((x, i) => (
        <circle key={i} cx={x} cy={10.6} r={1.25 + Math.max(0, 1 - Math.abs(((beat * 3) % 3) - i - 0.5) * 2) * 0.6} fill="#151718" />
      ))}
    </svg>
  )
}

/** Iconos de línea que se dibujan solos (`p` de 0 a 1): teléfono, pantalla con play y play. */
export function LineIcon({ name, size = 64, p = 1, color = '#151718' }: { name: 'call' | 'webinar' | 'play'; size?: number; p?: number; color?: string }) {
  const paths = {
    call: ['M6.500 3.500h3l1.600 4.200-2.100 1.500a11 11 0 0 0 5.800 5.800l1.500-2.100 4.200 1.600v3a2 2 0 0 1-2.200 2A16.500 16.500 0 0 1 4.500 5.700a2 2 0 0 1 2-2.200z'],
    webinar: ['M3 5h18v11.500H3z', 'M8.500 20.500h7', 'M12 16.500v4', 'M10.200 8.300v5l4.300-2.500z'],
    play: ['M12 3a9 9 0 1 1 0 18a9 9 0 0 1 0-18z', 'M10 8.200v7.600l6-3.800z'],
  }[name]
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden style={{ flex: 'none' }}>
      {paths.map((d, i) => (
        <path key={i} d={d} fill="none" stroke={color} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} />
      ))}
    </svg>
  )
}
