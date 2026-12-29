import { FONT } from './theme'

/**
 * Creativos de los anuncios, dibujados en grises: se ven como piezas reales y
 * no como un cuadro vacío con un botón de reproducir. Cada variante es una pieza
 * distinta; los titulares son los nombres de los anuncios de la vista.
 * `text={false}` para miniaturas, donde un titular no se alcanza a leer.
 */
type Tone = 'dark' | 'light'

const PALETTE = {
  dark: { bg: ['#2B2F32', '#34383B', '#26292C', '#303437', '#2B2F32'], shape: '#565B5E', shape2: '#777D80', ink: '#F3F1EC', panel: '#1F2224' },
  light: { bg: ['#E3E0D8', '#D9D6CE', '#E8E5DE', '#DEDBD3', '#E3E0D8'], shape: '#B4B2AC', shape2: '#8A8D8C', ink: '#151718', panel: '#FFFFFF' },
}

const TITLES = [['Escalar', 'sin caos'], ['Tu primer', 'equipo'], ['Del Excel', 'al control'], ['Caso', 'real'], ['Clase', 'en vivo']]

/** Una persona de medio cuerpo: cabeza y hombros. `y` es la base. */
function Person({ x, y, s, fill }: { x: number; y: number; s: number; fill: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill={fill}>
      <circle cx="0" cy="-92" r="30" />
      <path d="M-58 0 C-58 -40 -34 -56 0 -56 C34 -56 58 -40 58 0 Z" />
    </g>
  )
}

export function AdArt({ v, tone = 'dark', text = true }: { v: number; tone?: Tone; text?: boolean }) {
  const k = v % 5
  const p = PALETTE[tone]
  const title = (x: number, y: number, size: number, anchor: 'start' | 'middle' = 'start') =>
    text && (
      <text x={x} y={y} textAnchor={anchor} fill={p.ink} fontFamily={FONT} fontWeight={700} fontSize={size} letterSpacing="-0.03em">
        {TITLES[k].map((line, i) => (
          <tspan key={line} x={x} dy={i ? size * 1.08 : 0}>{line}</tspan>
        ))}
      </text>
    )
  return (
    <svg width="100%" height="100%" viewBox="0 0 300 220" preserveAspectRatio="xMidYMid slice" style={{ display: 'block' }} aria-hidden>
      <rect width="300" height="220" fill={p.bg[k]} />
      {k === 0 && (
        <>
          <circle cx="222" cy="128" r="92" fill={p.shape} opacity="0.55" />
          <Person x={222} y={222} s={1.35} fill={p.shape2} />
          {title(20, 62, 34)}
          {text && <rect x="20" y="118" width="86" height="11" rx="5.5" fill={p.ink} />}
        </>
      )}
      {k === 1 && (
        <>
          <Person x={72} y={222} s={0.82} fill={p.shape} />
          <Person x={228} y={222} s={0.82} fill={p.shape} />
          <Person x={150} y={226} s={1.05} fill={p.shape2} />
          {title(150, 48, 31, 'middle')}
        </>
      )}
      {k === 2 && (
        <>
          <g transform="translate(22 108)">
            <rect width="112" height="88" rx="10" fill={p.shape} opacity="0.5" />
            <path d="M0 22H112M0 44H112M0 66H112M37 0V88M75 0V88" stroke={p.bg[k]} strokeWidth="4" />
          </g>
          <path d="M142 152h22m-9 -11l11 11l-11 11" fill="none" stroke={p.ink} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          <g transform="translate(174 94)">
            <rect width="108" height="112" rx="14" fill={p.panel} />
            {[34, 52, 70, 88].map((h, i) => <rect key={h} x={14 + i * 22} y={100 - h} width="15" height={h} rx="4" fill={i === 3 ? p.ink : p.shape2} />)}
          </g>
          {title(22, 42, 29)}
        </>
      )}
      {k === 3 && (
        <>
          <circle cx="214" cy="112" r="68" fill={p.shape} />
          <clipPath id={`face-${tone}`}><circle cx="214" cy="112" r="68" /></clipPath>
          <g clipPath={`url(#face-${tone})`}><Person x={214} y={184} s={1.12} fill={p.shape2} /></g>
          <path d="M24 52c0-16 9-26 24-28v11c-7 2-11 6-12 12h12v26H24Zm34 0c0-16 9-26 24-28v11c-7 2-11 6-12 12h12v26H58Z" fill={p.shape2} />
          {title(24, 122, 40)}
          {text && <rect x="24" y="186" width="130" height="10" rx="5" fill={p.shape2} />}
        </>
      )}
      {k === 4 && (
        <>
          <rect x="112" y="62" width="168" height="112" rx="14" fill={p.panel} />
          <path d="M132 90h92M132 112h128M132 134h74" stroke={p.shape2} strokeWidth="10" strokeLinecap="round" />
          <circle cx="66" cy="166" r="46" fill={p.shape} />
          <Person x={66} y={206} s={0.7} fill={p.shape2} />
          {title(20, 40, 28)}
        </>
      )}
    </svg>
  )
}
