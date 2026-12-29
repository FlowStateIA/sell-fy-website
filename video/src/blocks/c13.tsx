import { useEffect, useState, type CSSProperties } from 'react'
import { AbsoluteFill, Easing, Img, cancelRender, continueRender, delayRender, interpolate, interpolateColors, staticFile, useCurrentFrame } from 'remotion'

import { Beam, Kicker, Sfx, Stage, Thread, Tilt, Title, clamp, ease, glass, useAt, type BlockProps } from '../kit'
import { C, FONT, MONO, PAPER } from '../theme'

/**
 * C13 · Marcas que ya manejan su operación comercial con SellNode.
 *
 * ┌──────────────────────────────────────────────────────────────────────────┐
 * │ DE DÓNDE SALEN LOS CLIENTES. El repositorio es público, así que ningún    │
 * │ nombre, usuario ni foto de cliente vive en el código. Todo se lee al      │
 * │ renderizar de  video/public/clientes/clientes.json  (carpeta fuera de     │
 * │ git), que es una lista con esta forma:                                    │
 * │   [{ "nombre": "…", "usuario": "@…", "seguidores": "1,5 M",               │
 * │      "verificado": true, "imagen": "clientes/cliente-1.png",              │
 * │      "tipo": "persona" }]                                                 │
 * │  · `imagen`: ruta dentro de public/ de la foto de perfil cuadrada         │
 * │    (660 px) con el círculo ya recortado sobre fondo oscuro. No se le      │
 * │    aplica ningún filtro; solo se deja fuera el filo del recorte.          │
 * │  · `tipo`: 'persona' o 'logo' (al logo se le respeta todo su margen).     │
 * │  · `seguidores`: el texto tal cual se quiere leer, sin la palabra         │
 * │    «seguidores» (la pone la ficha).                                       │
 * │  · `verificado`: dibuja el sello junto al nombre.                         │
 * │                                                                           │
 * │ CUÁNTOS CABEN. De 1 a 8; si la lista trae más, se muestran los primeros   │
 * │ 8 y el render avisa. La ficha cambia para que la letra nunca baje del     │
 * │ mínimo (nombre 44 px, mono 44 px):                                        │
 * │  · 1 a 3: ficha completa (foto, nombre, usuario y seguidores).            │
 * │  · 4: ficha estrecha (nombre hasta en dos renglones, seguidores en dos;   │
 * │    el usuario solo si cabe a 44 px).                                      │
 * │  · 5 a 8: dos filas trabadas de fichas compactas (foto, nombre y sello    │
 * │    sobre la foto), con los hilos de arriba bajando por los pasillos.      │
 * │                                                                           │
 * │ SI FALTA EL ARCHIVO (un clon nuevo no lo trae) el bloque muestra tres     │
 * │ fichas vacías, sin vistos ni hilos salvia, y avisa por consola. Si el     │
 * │ archivo existe pero está mal escrito o vacío, el render se detiene con    │
 * │ un mensaje: es preferible a publicar un muro vacío sin darse cuenta.      │
 * │ No pongas a nadie sin su permiso (ESTANDAR.md, § 6).                      │
 * └──────────────────────────────────────────────────────────────────────────┘
 *
 * Un solo escenario negro y una sola cámara; el nodo de SellNode es el mismo
 * objeto de principio a fin:
 *  1. «No tienes que creernos a nosotros.» El nodo de SellNode está solo bajo
 *     la luz y encima entra la tesis. Al decir «nosotros» la palabra toma el
 *     rojo de la marca y la luz baja: nos hacemos a un lado.
 *  2. «Estas son algunas de las marcas»: el nodo baja al pie del cuadro
 *     mientras sale la tesis, y cada cliente llega con su palabra, girado
 *     desde el fondo, y recibe una vuelta de brillo al posarse.
 *  3. «que ya manejan su operación comercial»: plano sostenido. De cada ficha
 *     baja un hilo apagado hasta el nodo, uno por palabra, guiado por una
 *     cabeza de luz.
 *  4. «con SellNode»: los hilos se encienden en salvia, nace una luz salvia
 *     alrededor del nodo (donde ocurre la conexión), el nodo late y recibe su
 *     vuelta de brillo, y cada ficha, su visto, del centro hacia fuera.
 *     Tres clientes, tres líneas que entran a un nodo: el símbolo de la marca.
 * Rojo: solo «nosotros» y el símbolo. Salvia: solo la conexión del final.
 */

type Cliente = { nombre: string; usuario: string; seguidores: string; verificado: boolean; imagen: string; tipo: 'persona' | 'logo' }

const MAX = 8
/** Sin archivo de clientes: cuántas fichas vacías se muestran. */
const VACIAS = 3
const ARCHIVO = 'clientes/clientes.json'

const texto = (v: unknown) => (typeof v === 'string' ? v.trim() : typeof v === 'number' && Number.isFinite(v) ? String(v) : '')

function leer(json: unknown): Cliente[] {
  if (!Array.isArray(json)) return []
  const lista = json
    .filter((c): c is Record<string, unknown> => typeof c === 'object' && c !== null)
    .map(c => ({ nombre: texto(c.nombre), usuario: texto(c.usuario), seguidores: texto(c.seguidores), verificado: c.verificado === true || c.verificado === 'true', imagen: texto(c.imagen), tipo: c.tipo === 'logo' ? ('logo' as const) : ('persona' as const) }))
    .filter(c => c.nombre !== '')
  if (lista.length > MAX) console.warn(`Bloque 13: ${ARCHIVO} trae ${lista.length} clientes; se muestran los primeros ${MAX}.`)
  return lista.slice(0, MAX)
}

/**
 * Lee la lista al renderizar. `undefined`: cargando (el render espera); `null`: no hay archivo (fichas vacías, con aviso).
 * Un archivo que existe pero no se puede leer, o sin ningún cliente con nombre, detiene el render con un mensaje.
 */
function useClientes() {
  const [handle] = useState(() => delayRender('clientes del bloque 13'))
  const [lista, setLista] = useState<Cliente[] | null | undefined>(undefined)
  useEffect(() => {
    let vivo = true
    const falta = () => {
      console.warn(`Bloque 13: falta public/${ARCHIVO}; se muestran fichas vacías.`)
      if (vivo) setLista(null)
      continueRender(handle)
    }
    fetch(staticFile(ARCHIVO)).then(
      r => {
        if (!r.ok) return falta()
        r.json()
          .then(json => {
            const l = leer(json)
            if (!l.length) throw new Error('no es una lista con al menos un cliente con nombre')
            if (vivo) setLista(l)
            continueRender(handle)
          })
          .catch(e => cancelRender(new Error(`Bloque 13: public/${ARCHIVO} inválido (${e instanceof Error ? e.message : String(e)})`)))
      },
      () => falta(),
    )
    return () => {
      vivo = false
    }
  }, [handle])
  return lista
}

/* ─────────────── Medidas ─────────────── */

type Modo = 'amplia' | 'estrecha' | 'compacta'
/** Las tres fichas. Ninguna se escala: cada una tiene su propia composición para que la letra no baje del mínimo. */
const FICHA = {
  amplia: { w: 536, h: 572, r: 36, pad: 36, top: 38, avatar: 240, visto: 26 },
  estrecha: { w: 399, h: 572, r: 32, pad: 26, top: 38, avatar: 216, visto: 24 },
  compacta: { w: 440, h: 272, r: 28, pad: 18, top: 0, avatar: 124, visto: 17 },
} as const
/** Zona de las fichas. */
const AREA = { w: 1680, h: 572, top: 84 }
/** El nodo de SellNode al pie, donde entran los hilos. */
const HUB = { x: 960, y: 918, size: 156 }
/** El nodo en la primera escena: solo en el centro, y luego bajo la tesis. */
const HERO = { y0: 548, size0: 300, y: 716, size: 256 }
const CX = 960

type Pt = [number, number]
type Cell = { x: number; y: number; cx: number; bottom: number; arriba: boolean }

/**
 * Reparte `n` fichas. Hasta 4, una fila. De 5 a 8, dos filas trabadas como ladrillos: el centro de cada ficha de
 * arriba cae sobre un pasillo de la fila de abajo (o justo fuera de ella), y por ahí baja su hilo sin esconderse.
 */
function reparto(n: number) {
  if (n <= 4) {
    const modo: Modo = n === 4 ? 'estrecha' : 'amplia'
    const { w, h } = FICHA[modo]
    const gap = n === 2 ? 84 : n === 3 ? 36 : 28
    const x0 = CX - (n * w + (n - 1) * gap) / 2
    const cells: Cell[] = Array.from({ length: n }, (_, i) => ({ x: x0 + i * (w + gap), y: AREA.top, cx: x0 + i * (w + gap) + w / 2, bottom: AREA.top + h, arriba: false }))
    return { modo, w, h, cells, pie: AREA.top + h }
  }
  const modo: Modo = 'compacta'
  const cols = Math.ceil(n / 2)
  const abajo = n - cols
  const gx = 56
  const gy = 28
  const h = (AREA.h - gy) / 2
  // Con filas iguales, una se corre a la izquierda y la otra a la derecha un cuarto de paso.
  const trabada = abajo === cols
  const w = Math.min(FICHA.compacta.w, trabada ? (AREA.w - (cols - 0.5) * gx) / (cols + 0.5) : (AREA.w - (cols - 1) * gx) / cols)
  const paso = w + gx
  const corre = trabada ? paso / 4 : 0
  const cells: Cell[] = []
  for (let i = 0; i < n; i++) {
    const arriba = i < cols
    const k = arriba ? i : i - cols
    const inRow = arriba ? cols : abajo
    const x = CX - (inRow * w + (inRow - 1) * gx) / 2 + k * paso + (arriba ? -corre : corre)
    const y = AREA.top + (arriba ? 0 : h + gy)
    cells.push({ x, y, cx: x + w / 2, bottom: y + h, arriba })
  }
  return { modo, w, h, cells, pie: AREA.top + AREA.h }
}

/** Dónde entra al nodo el hilo de una ficha: por el lado que le queda más cerca, o por arriba si la ficha está encima del nodo. */
function puerto(cx: number, desde: number): { b: Pt; via: Pt } {
  const half = HUB.size / 2 - 2
  const dx = cx - HUB.x
  if (Math.abs(dx) > half + 60) return { b: [HUB.x + Math.sign(dx) * half, HUB.y], via: [cx, HUB.y] }
  const top = HUB.y - half
  return { b: [HUB.x + dx * 0.35, top], via: [cx, Math.max(desde + 20, top - 40)] }
}

/* ─────────────── Hilos ─────────────── */

/** El recorrido de un hilo, con puntos de muestra para saber dónde va su punta. */
type Ruta = { a: Pt; b: Pt; via: Pt; tallo?: Pt; d: string; pts: Pt[]; acc: number[] }

/**
 * De la ficha al nodo: una curva y, para las fichas de la fila de arriba, antes un tallo recto que baja por el pasillo
 * hasta pasar la fila de abajo. (La cuenta por longitud es la de `alongCurve` de kit.tsx, que no se exporta.)
 */
function ruta(c: Cell, pie: number): Ruta {
  const a: Pt = [c.cx, c.bottom + 1]
  const tallo: Pt | undefined = c.arriba ? [c.cx, pie + 14] : undefined
  const p0 = tallo ?? a
  const { b, via } = puerto(c.cx, p0[1])
  const pts: Pt[] = tallo ? [a] : []
  const N = 48
  for (let i = 0; i <= N; i++) {
    const t = i / N
    pts.push([(1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * via[0] + t * t * b[0], (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * via[1] + t * t * b[1]])
  }
  const acc = [0]
  for (let i = 1; i < pts.length; i++) acc.push(acc[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]))
  return { a, b, via, tallo, d: `M${a[0]},${a[1]} ${tallo ? `L${tallo[0]},${tallo[1]} ` : ''}Q${via[0]},${via[1]} ${b[0]},${b[1]}`, pts, acc }
}

/** Punto del recorrido en la fracción `f` de su longitud. */
function enRuta(r: Ruta, f: number): Pt {
  const last = r.pts.length - 1
  const want = r.acc[last] * Math.max(0, Math.min(1, f))
  for (let i = 1; i <= last; i++) {
    if (r.acc[i] >= want) {
      const k = (want - r.acc[i - 1]) / Math.max(1e-6, r.acc[i] - r.acc[i - 1])
      return [r.pts[i - 1][0] + (r.pts[i][0] - r.pts[i - 1][0]) * k, r.pts[i - 1][1] + (r.pts[i][1] - r.pts[i - 1][1]) * k]
    }
  }
  return r.b
}

/** La cabeza de luz que guía al hilo apagado mientras se dibuja; se apaga al llegar al nodo. */
function Cabeza({ r, from, draw }: { r: Ruta; from: number; draw: number }) {
  const frame = useCurrentFrame()
  if (frame < from || frame > from + draw) return null
  const f = ease(frame, from, draw)
  const [x, y] = enRuta(r, f)
  const o = Math.min(1, (frame - from + 1) / 2) * interpolate(f, [0.9, 1], [1, 0], { ...clamp, easing: Easing.in(Easing.quad) })
  return (
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', pointerEvents: 'none' }}>
      <g opacity={o}>
        <circle cx={x} cy={y} r={16} fill={C.ivory} fillOpacity={0.2} />
        <circle cx={x} cy={y} r={7} fill={C.ivory} />
      </g>
    </svg>
  )
}

/**
 * Un hilo con tallo (solo con dos filas de fichas): `Thread` del kit dibuja una sola curva, y aquí hace falta bajar
 * recto por el pasillo antes de curvar. Mismo trazo, mismo halo salvia y mismo pulso que `Thread`.
 */
function HiloConTallo({ r, from, draw, sage, pulse, period = 54, phase = 0, dots }: { r: Ruta; from: number; draw: number; sage?: boolean; pulse?: boolean; period?: number; phase?: number; dots?: boolean }) {
  const frame = useCurrentFrame()
  if (frame < from) return null
  const drawn = ease(frame, from, draw)
  const line = { d: r.d, fill: 'none' as const, pathLength: 1 }
  const seg = (s: number, e: number) => ({ strokeDasharray: `${Math.max(0, e - s)} 3`, strokeDashoffset: -s })
  const L = 0.07
  let head = -1
  if (pulse && frame >= from + draw) {
    const tt = (((frame - (from + draw - phase)) % period) + period) % period
    head = (tt / (period * 0.6)) * (1 + L)
    if (head > 1 + L) head = -1
  }
  const ps = Math.max(0, head - L)
  const pe = Math.min(head, 1)
  const dot = sage ? C.sage : PAPER.soft
  return (
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', pointerEvents: 'none' }}>
      <path {...line} stroke="#fff" strokeOpacity={0.3} strokeWidth={2.5} {...seg(0, drawn)} />
      {sage && (
        <g>
          <path {...line} stroke={C.sage} strokeOpacity={0.3} strokeWidth={10} {...seg(0, drawn)} />
          <path {...line} stroke={C.sage} strokeWidth={3.5} {...seg(0, drawn)} />
        </g>
      )}
      {head >= 0 && pe > ps && (
        <g>
          <path {...line} stroke={sage ? C.sage : C.ivory} strokeOpacity={sage ? 0.55 : 0.15} strokeWidth={9} strokeLinecap="round" {...seg(ps, pe)} />
          <path {...line} stroke={C.ivory} strokeWidth={3} strokeLinecap="round" {...seg(ps, pe)} />
        </g>
      )}
      {dots && (
        <>
          <circle cx={r.a[0]} cy={r.a[1]} r={6} fill={dot} opacity={Math.min(1, drawn * 8)} />
          <circle cx={r.b[0]} cy={r.b[1]} r={6} fill={dot} opacity={drawn >= 1 ? 1 : 0} />
        </>
      )}
    </svg>
  )
}

/* ─────────────── Letra ─────────────── */

/** Ancho aproximado de un texto en DejaVu Sans negrita, en em (para que un nombre largo no se salga de la ficha). */
const EM: Record<string, number> = { ' ': 0.35, i: 0.34, j: 0.34, l: 0.34, f: 0.44, t: 0.48, r: 0.49, c: 0.59, s: 0.6, z: 0.58, m: 1.04, w: 0.92, M: 1, W: 1.1, I: 0.37, J: 0.37, '.': 0.38, ',': 0.38, '-': 0.42, '&': 0.87 }
const emNegrita = (s: string) => Array.from(s).reduce((a, ch) => a + (EM[ch] ?? (ch >= 'A' && ch <= 'Z' ? 0.77 : 0.7)), 0)
const MONO_EM = 0.602
/** Letra más pequeña que se admite en un nombre. */
const NOMBRE_MIN = 44

/**
 * El nombre en uno o dos renglones. Va en uno, hasta `max` px, si cabe con al menos `corte` px; si no, se parte por
 * el espacio que deja los renglones más parejos (hasta `max2` px). Nunca baja de 44 px: lo que no quepa lleva puntos suspensivos.
 */
function renglones(nombre: string, ancho: number, max: number, corte: number, max2: number): { lineas: string[]; size: number } {
  const cabe = (s: string) => Math.floor(ancho / Math.max(0.1, emNegrita(s) - 0.03 * s.length))
  const uno = cabe(nombre)
  const palabras = nombre.split(/\s+/)
  if (uno >= corte || palabras.length < 2) return { lineas: [nombre], size: Math.max(NOMBRE_MIN, Math.min(max, uno)) }
  let mejor = 1
  let dif = Infinity
  for (let k = 1; k < palabras.length; k++) {
    const d = Math.abs(emNegrita(palabras.slice(0, k).join(' ')) - emNegrita(palabras.slice(k).join(' ')))
    if (d < dif) {
      dif = d
      mejor = k
    }
  }
  const lineas = [palabras.slice(0, mejor).join(' '), palabras.slice(mejor).join(' ')]
  return { lineas, size: Math.max(NOMBRE_MIN, Math.min(max2, cabe(lineas[0]), cabe(lineas[1]))) }
}

/* ─────────────── Piezas ─────────────── */

/** Sello de verificado: roseta marfil con visto en tinta. Es un dato del perfil, no la marca de SellNode (esa es el visto salvia del final). */
function Sello({ size }: { size: number }) {
  const N = 96
  const pts: string[] = []
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2
    const r = 20.6 + 1.9 * Math.cos(a * 10)
    pts.push(`${(24 + r * Math.cos(a)).toFixed(2)},${(24 + r * Math.sin(a)).toFixed(2)}`)
  }
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" style={{ flex: 'none' }}>
      <polygon points={pts.join(' ')} fill={C.ivory} />
      <path d="M15.2 24.6 L21.4 30.6 L33 18.4" fill="none" stroke={C.black} strokeWidth={4.6} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/** El visto salvia que recibe cada ficha al quedar unida a SellNode. Va sobre el borde de abajo, donde nace su hilo. */
function Visto({ x, y, r, from }: { x: number; y: number; r: number; from: number }) {
  const frame = useCurrentFrame()
  if (frame < from) return null
  const p = ease(frame, from, 12)
  const draw = ease(frame, from + 3, 10)
  const ring = ease(frame, from, 20)
  return (
    <svg width={r * 6} height={r * 6} viewBox="-60 -60 120 120" style={{ position: 'absolute', left: x - r * 3, top: y - r * 3, overflow: 'visible' }}>
      {/* Una onda que se abre una vez, en lugar de un rebote */}
      <circle r={20 + 26 * ring} fill="none" stroke={C.sage} strokeWidth={2.5} opacity={0.7 * (1 - ring)} />
      <g transform={`scale(${0.5 + 0.5 * p})`} opacity={Math.min(1, p * 2)}>
        <circle r={23} fill="#121415" />
        <circle r={19.5} fill={C.sage} />
        <path d="M-8.4 0.6 L-2.6 6.4 L8.8 -5.6" fill="none" stroke="#fff" strokeWidth={4.4} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - draw} />
      </g>
    </svg>
  )
}

const cardBase: CSSProperties = { ...glass, backgroundColor: 'rgba(19,21,22,0.95)', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', alignItems: 'center', fontFamily: FONT }

/** La foto de perfil, tal cual, recortada en círculo. Si la imagen no carga, queda la inicial. `sello`: el verificado va montado sobre la foto (ficha compacta). */
function Foto({ c, d, sello }: { c: Cliente; d: number; sello?: boolean }) {
  const [rota, setRota] = useState(false)
  // La imagen trae el círculo ya recortado sobre fondo oscuro, con un filo en el borde. A la foto de una persona se le
  // deja fuera un 2 % por lado; a un logo, solo el filo (0,75 %), para no comerle el margen que rodea su dibujo.
  const zoom = c.tipo === 'logo' ? 101.5 : 104
  const aro = Math.round(d * 0.0375)
  return (
    <div style={{ position: 'relative', width: d, height: d, flex: 'none' }}>
      {/* Aro fino, separado de la foto */}
      <div style={{ position: 'absolute', inset: -aro, borderRadius: '50%', border: '2px solid rgba(255,255,255,0.16)' }} />
      <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', overflow: 'hidden', backgroundColor: '#1D2022', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {c.imagen && !rota ? (
          <Img src={staticFile(c.imagen)} onError={() => setRota(true)} style={{ position: 'absolute', left: `${(100 - zoom) / 2}%`, top: `${(100 - zoom) / 2}%`, width: `${zoom}%`, height: `${zoom}%`, objectFit: 'cover' }} />
        ) : (
          <span style={{ fontWeight: 700, fontSize: d * 0.47, letterSpacing: '-0.04em', color: PAPER.soft }}>{Array.from(c.nombre)[0]?.toUpperCase()}</span>
        )}
      </div>
      {sello && (
        <div style={{ position: 'absolute', right: -8, bottom: -6, width: 48, height: 48, borderRadius: '50%', backgroundColor: '#131516', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Sello size={40} />
        </div>
      )}
    </div>
  )
}

type Letra = { lineas: string[]; size: number }

/** Cómo se escribe el nombre de un cliente en cada ficha (ancho útil, tamaños y sitio para el sello). */
function letraDe(c: Cliente, modo: Modo, w: number): Letra {
  const inner = w - FICHA[modo].pad * 2
  if (modo === 'compacta') return renglones(c.nombre, inner, 56, 50, 50)
  if (modo === 'estrecha') return renglones(c.nombre, inner - (c.verificado ? 40 + 12 : 0), 58, 50, 56)
  return renglones(c.nombre, inner - (c.verificado ? 44 + 12 : 0), 60, 48, 52)
}

/** El nombre, en uno o dos renglones, centrado en un bloque de alto fijo (el mismo en todas las fichas); el sello, si va, al final del último. */
function Nombre({ n, sello, ancho, alto }: { n: Letra; sello: number; ancho: number; alto: number }) {
  return (
    <div style={{ height: alto, display: 'flex', flexDirection: 'column', justifyContent: 'center', flex: 'none' }}>
      {n.lineas.map((l, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, maxWidth: ancho, height: Math.round(n.size * 1.12), flex: 'none' }}>
          <span style={{ fontWeight: 700, fontSize: n.size, lineHeight: 1.1, letterSpacing: '-0.03em', color: PAPER.strong, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{l}</span>
          {sello > 0 && i === n.lineas.length - 1 && <Sello size={sello} />}
        </div>
      ))}
    </div>
  )
}

/**
 * La ficha de un cliente. Completa: foto, nombre (con sello si está verificado), usuario y seguidores. Estrecha (4
 * clientes): lo mismo, con el nombre hasta en dos renglones y los seguidores en dos. Compacta (5 a 8): foto, nombre
 * y sello. Sin cliente, una ficha vacía y discreta.
 */
function Ficha({ c, modo, w, dos, conUsuario }: { c: Cliente | null; modo: Modo; w: number; dos: boolean; conUsuario: boolean }) {
  const F = FICHA[modo]
  const inner = w - F.pad * 2
  const base: CSSProperties = { ...cardBase, width: w, height: F.h, borderRadius: F.r, padding: `${F.top}px ${F.pad}px 0`, justifyContent: modo === 'compacta' ? 'center' : 'flex-start' }
  const raya = (mt: number) => <div style={{ width: inner, height: 1, backgroundColor: 'rgba(255,255,255,0.12)', marginTop: mt, flex: 'none' }} />
  if (!c) {
    const bar = (k: number, h: number, o: number, mt: number): CSSProperties => ({ width: inner * k, height: h, borderRadius: h / 2, backgroundColor: `rgba(255,255,255,${o})`, marginTop: mt, flex: 'none' })
    return (
      <div style={base}>
        <div style={{ width: F.avatar, height: F.avatar, borderRadius: '50%', border: '2px solid rgba(255,255,255,0.14)', backgroundColor: 'rgba(255,255,255,0.04)', boxSizing: 'border-box', flex: 'none' }} />
        <div style={bar(0.65, modo === 'compacta' ? 24 : 30, 0.13, modo === 'compacta' ? 26 : 50)} />
        {modo !== 'compacta' && (
          <>
            <div style={bar(0.47, 20, 0.08, 30)} />
            <div style={{ width: inner, height: 1, backgroundColor: 'rgba(255,255,255,0.1)', marginTop: 40, flex: 'none' }} />
            <div style={bar(0.56, 20, 0.08, 36)} />
          </>
        )}
      </div>
    )
  }
  const mono: CSSProperties = { display: 'flex', alignItems: 'center', fontFamily: MONO, fontWeight: 700, lineHeight: 1, whiteSpace: 'pre', flex: 'none' }

  const n = letraDe(c, modo, w)

  if (modo === 'compacta') {
    return (
      <div style={base}>
        <Foto c={c} d={F.avatar} sello={c.verificado} />
        <div style={{ height: dos ? 12 : 20, flex: 'none' }} />
        <Nombre n={n} sello={0} ancho={inner} alto={dos ? 112 : 64} />
      </div>
    )
  }

  if (modo === 'estrecha') {
    return (
      <div style={base}>
        <Foto c={c} d={F.avatar} />
        <div style={{ height: 26, flex: 'none' }} />
        <Nombre n={n} sello={c.verificado ? 40 : 0} ancho={inner} alto={dos ? 126 : 68} />
        {conUsuario && <div style={{ ...mono, marginTop: 4, height: 54, fontSize: 44, color: PAPER.soft }}>{c.usuario}</div>}
        {raya(18)}
        {c.seguidores && (
          <>
            <div style={{ ...mono, marginTop: 18, height: 58, fontSize: Math.max(44, Math.min(56, Math.floor(inner / (c.seguidores.length * MONO_EM)))), color: PAPER.strong, letterSpacing: '-0.02em' }}>{c.seguidores}</div>
            <div style={{ ...mono, height: 50, fontSize: 44, color: PAPER.soft, letterSpacing: '-0.02em' }}>seguidores</div>
          </>
        )}
      </div>
    )
  }

  // Un usuario de más de 17 letras no cabe a 44 px: se achica hasta 34 y, si aun así no cabe, se corta.
  const userSize = Math.max(34, Math.min(44, Math.floor(inner / (Math.max(1, c.usuario.length) * MONO_EM))))
  const fans = c.seguidores ? `${c.seguidores} seguidores` : ''
  const fansSize = Math.max(34, Math.min(44, Math.floor(inner / (Math.max(1, fans.length) * (MONO_EM - 0.02)))))
  return (
    <div style={base}>
      <Foto c={c} d={F.avatar} />
      <div style={{ height: dos ? 14 : 28, flex: 'none' }} />
      <Nombre n={n} sello={c.verificado ? 44 : 0} ancho={inner} alto={dos ? 116 : 68} />
      <div style={{ ...mono, marginTop: 4, height: dos ? 48 : 54, fontSize: userSize, color: PAPER.soft, maxWidth: inner }}>
        <span style={{ minWidth: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{c.usuario}</span>
      </div>
      {raya(dos ? 10 : 18)}
      {fans && (
        <div style={{ ...mono, marginTop: dos ? 10 : 16, height: 54, fontSize: fansSize, letterSpacing: '-0.02em', color: PAPER.soft }}>
          <span style={{ color: PAPER.strong }}>{c.seguidores}</span> seguidores
        </div>
      )}
    </div>
  )
}

/** Curva de viaje para una pieza que ya está en cuadro y cambia de sitio: arranca suave (la de `Pointer`). `EASE` queda para lo que entra. */
const VIAJE = Easing.bezier(0.3, 0, 0.1, 1)

export function C13({ words, dur }: BlockProps) {
  const frame = useCurrentFrame()
  const at = useAt(words)
  const lista = useClientes()

  /* ── Tiempos, todos tomados de la voz ── */
  const tNo = at('no')
  const tCre = at('creernos')
  const tNos = at('nosotros')
  const tEstas = at('estas')
  const tAlg = at('algunas')
  const tMar = at('marcas')
  const tMan = at('manejan')
  const tOpe = at('operación')
  const tCom = at('comercial')
  const tCon = at('con')
  const tSell = at('sellnode')
  /** La tesis se va y el nodo baja: termina «nosotros» y vienen las marcas. */
  const tPaso = tEstas - 13

  /** Hay clientes de verdad: sin ellos (falta el archivo) no hay nada que dar por conectado. */
  const hay = Array.isArray(lista)
  const fichas: (Cliente | null)[] = lista ?? Array.from({ length: VACIAS }, () => null)
  const n = fichas.length
  const { modo, w, h, cells, pie } = reparto(n)
  const F = FICHA[modo]
  const rutas = cells.map(c => ruta(c, pie))
  // Todas las fichas comparten composición: si un nombre necesita dos renglones, todas reservan ese alto, y en la
  // ficha estrecha el usuario va en todas o en ninguna (solo cabe a 44 px con nombres de un renglón y usuarios cortos).
  const dos = fichas.some(c => c !== null && letraDe(c, modo, w).lineas.length > 1)
  const conUsuario = modo !== 'estrecha' || (!dos && fichas.every(c => c === null || (c.usuario !== '' && c.usuario.length * MONO_EM * 44 <= w - F.pad * 2)))
  /** Reparte `n` momentos entre las palabras dadas: con tres, uno por palabra. */
  const entre = (ts: number[], i: number) => {
    if (n === 1) return ts[0]
    const f = (i / (n - 1)) * (ts.length - 1)
    const k = Math.min(ts.length - 2, Math.floor(f))
    return Math.round(ts[k] + (ts[k + 1] - ts[k]) * (f - k))
  }
  const llega = (i: number) => entre([tEstas, tAlg, tMar], i) - 4
  const hilo = (i: number) => entre([tMan, tOpe, tCom], i)
  const HILO = 24
  // Los vistos salen del centro hacia fuera: el barrido de izquierda a derecha ya lo hicieron las fichas y los hilos.
  const lejos = Math.max(1, ...cells.map(c => Math.abs(c.cx - CX)))
  const visto = (i: number) => tSell + 2 + Math.round((6 * Math.abs(cells[i].cx - CX)) / lejos)
  // Una vuelta de brillo por ficha con hasta tres; con más, solo la primera, la del medio y la última (nunca tres a la vez).
  const conBrillo = (i: number) => n <= 3 || i === 0 || i === n - 1 || i === Math.floor((n - 1) / 2)

  /* ── Cámara y luz ── */
  const push = 1 + (0.03 * frame) / (dur + 18)
  // La luz deja al nodo al decir «nosotros» y vuelve con la primera marca.
  const light = 1 - 0.65 * ease(frame, tNos + 6, 16) + 0.65 * ease(frame, llega(0), 22)
  // La luz salvia nace alrededor del nodo con el golpe de «SellNode» y se queda hasta el cierre.
  const salvia = hay ? interpolate(frame, [tSell - 2, tSell + 4, tSell + 34], [0, 1, 0.6], { ...clamp, easing: Easing.out(Easing.cubic) }) : 0

  /* ── El nodo de SellNode: solo en el centro, bajo la tesis, y al pie ── */
  const k1 = interpolate(frame, [tNo - 12, tNo + 10], [0, 1], { ...clamp, easing: VIAJE })
  const k2 = interpolate(frame, [tPaso - 2, tPaso + 22], [0, 1], { ...clamp, easing: VIAJE })
  const nodeY = HERO.y0 + (HERO.y - HERO.y0) * k1 + (HUB.y - HERO.y) * k2
  const nodeSize = HERO.size0 + (HERO.size - HERO.size0) * k1 + (HUB.size - HERO.size) * k2
  const latido = 1 + 0.1 * interpolate(frame, [tSell - 1, tSell + 2, tSell + 16], [0, 1, 0], { ...clamp, easing: Easing.out(Easing.cubic) })
  const colorNosotros = interpolateColors(frame, [tNos, tNos + 6], [C.ivory, C.red])

  return (
    <AbsoluteFill style={{ backgroundColor: C.black, fontFamily: FONT }}>
      <Stage tone="neutral" light={light} horizon={728}>
        <AbsoluteFill style={{ transform: `scale(${push})` }}>
          {/* ── 4 · La luz salvia, donde ocurre la conexión (la única luz de color del plano) ── */}
          {salvia > 0 && <AbsoluteFill style={{ background: `radial-gradient(ellipse 1100px 560px at 50% ${HUB.y}px, rgba(79,122,94,${0.22 * salvia}) 0%, rgba(79,122,94,${0.1 * salvia}) 36%, rgba(79,122,94,0) 74%)` }} />}

          {/* ── 1 · La tesis ── */}
          {frame < tPaso + 16 && (
            <div style={{ position: 'absolute', left: 0, right: 0, top: 92, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <Kicker from={-14} out={tPaso - 2} color={C.ivory}>
                Clientes
              </Kicker>
              <Title
                style={{ marginTop: 44 }}
                align="center"
                size={128}
                from={[tNo - 6, tCre - 2]}
                out={tPaso}
                lines={[
                  'No tienes que',
                  <>
                    creernos a <span style={{ color: colorNosotros }}>nosotros.</span>
                  </>,
                ]}
              />
            </div>
          )}

          {/* ── 3 y 4 · Los hilos: apagados primero, con su cabeza de luz; en salvia con «con SellNode». Van por detrás de las fichas. ── */}
          {rutas.map((r, i) => {
            const tSalvia = tCon - 1 + (n > 1 ? Math.round((i * 3) / (n - 1)) : 0)
            const fase = (i * 15) % 42
            return (
              <div key={`h${i}`}>
                {r.tallo ? <HiloConTallo r={r} from={hilo(i)} draw={HILO} dots={frame < tCon + 6 || !hay} /> : <Thread a={r.a} b={r.b} via={r.via} from={hilo(i)} draw={HILO} pulse={false} dots={frame < tCon + 6 || !hay} />}
                {hay && (r.tallo ? <HiloConTallo r={r} from={tSalvia} draw={9} sage pulse period={42} phase={fase} dots /> : <Thread a={r.a} b={r.b} via={r.via} from={tSalvia} draw={9} tone="resuelto" period={42} phase={fase} dots />)}
                <Cabeza r={r} from={hilo(i)} draw={HILO} />
              </div>
            )
          })}

          {/* ── 2 · Las fichas: una por palabra, giradas desde el fondo ── */}
          {cells.map((c, i) => {
            const t0 = llega(i)
            if (frame < t0) return null
            const p = ease(frame, t0, 20)
            const lado = Math.max(-1, Math.min(1, (c.cx - CX) / 560))
            return (
              <Tilt key={`f${i}`} rx={9 * (1 - p) + Math.sin(frame / 38 + i * 1.7) * 0.45} ry={-lado * 17 * (1 - p) + Math.cos(frame / 44 + i * 1.1) * 0.7} z={0.84 + 0.16 * p} y={(1 - p) * 70} style={{ left: c.x, top: c.y, width: w, height: h }}>
                <div style={{ position: 'absolute', left: 0, top: 0, opacity: ease(frame, t0, 8) }}>
                  <Ficha c={fichas[i]} modo={modo} w={w} dos={dos} conUsuario={conUsuario} />
                </div>
                {conBrillo(i) && <Beam w={w} h={h} r={F.r} from={t0 + 3} frames={18} len={0.2} start={0.02 + i * 0.07} />}
              </Tilt>
            )
          })}

          {/* ── 4 · Los vistos, del centro hacia fuera ── */}
          {hay && cells.map((c, i) => <Visto key={`v${i}`} x={c.cx} y={c.bottom} r={F.visto} from={visto(i)} />)}

          {/* ── El nodo de SellNode ── */}
          <div style={{ ...glass, position: 'absolute', left: HUB.x - nodeSize / 2, top: nodeY - nodeSize / 2, width: nodeSize, height: nodeSize, borderRadius: nodeSize * 0.27, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${latido})` }}>
            <Img src={staticFile('brand/sellnode-simbolo.svg')} style={{ width: nodeSize * 0.58, display: 'block' }} />
            <Beam w={nodeSize} h={nodeSize} r={nodeSize * 0.27} from={-8} frames={46} len={0.22} />
            <Beam w={nodeSize} h={nodeSize} r={nodeSize * 0.27} from={tSell} frames={40} len={0.24} color={hay ? C.sage : C.ivory} start={0.02} />
          </div>
        </AbsoluteFill>
      </Stage>

      {/* ── Sonido: un sonido por gesto ── */}
      <Sfx at={tPaso + 6} name="barrido-s" volume={0.24} />
      {cells.map((_, i) => (n <= 3 || i % 2 === 0 ? <Sfx key={`p${i}`} at={llega(i) + 7} name="pop" volume={0.22} pitch={[1, 1.122, 1.26, 1.335][Math.min(3, n <= 3 ? i : i / 2)]} /> : null))}
      <Sfx at={tSell - 1} name="subida-corta" volume={0.26} />
      <Sfx at={tSell} name="golpe" volume={0.45} />
      <Sfx at={tSell + 2} name="brillo" volume={0.3} />
    </AbsoluteFill>
  )
}
