import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion'

/**
 * El acabado de todo el metraje: grano de película y viñeta. Va encima de los
 * bloques y de las costuras, y debajo de los subtítulos (src/Vsl.tsx); el banco
 * de pruebas (src/harness.tsx) lo monta igual para que un bloque suelto se vea
 * como en el video.
 *
 * Grano: public/brand/ruido.png es una baldosa de 256x256 que se repite sin
 * costura. Cada píxel es blanco o negro con alfa, no gris: así la capa no vela
 * la imagen (sobre negro solo aclara, sobre marfil solo oscurece, y los granos
 * oscuros van al 60 % porque sobre marfil se notan más). Se desplaza
 * a saltos cada cuadro, que es lo que la hace hervir como película. Une los
 * planos claros con los oscuros y evita las bandas en los degradados de luz al
 * comprimir. Es una imagen repetida: no cuesta render. Sí pesa en el archivo,
 * porque el codificador tiene que guardar un ruido distinto en cada cuadro: en
 * un tramo de prueba (C4, cuadros 200 a 259) el video pasa de 4,1 a 18,4 Mbit/s
 * con el CRF por defecto (18), y de 2,4 a 3,9 Mbit/s con `--crf 23`, donde el
 * grano se conserva casi entero. El render final va con `--crf 23`; si hay que
 * aligerar más, GRAIN 0,04 baja ese tramo a 3,1 Mbit/s. La baldosa se hizo con
 * numpy: ruido normal, un desenfoque de 3 px que da la vuelta por los bordes
 * (grano de ~1,5 px, sin costura) y alfa = |ruido| / 2,6.
 *
 * Viñeta: un degradado radial de tinta, muy suave, que cierra las esquinas.
 * Sobre negro no se ve (es tinta sobre tinta): solo actúa en las escenas
 * claras, y ahí cae sobre la interfaz de la app y las tarjetas blancas. Por eso
 * va baja: a 0,2 las esquinas de una vista de la app bajaban 33 niveles y se
 * veían sucias; a 0,1 la esquina baja unos 15 y los bordes laterales, nada.
 */
export const GRAIN = 0.06
export const VIGNETTE = 0.1

const TILE = 256

export function Finish({ grain = GRAIN, vignette = VIGNETTE }: { grain?: number; vignette?: number }) {
  const frame = useCurrentFrame()
  // Saltos primos entre sí con 256: la baldosa no repite posición en 256 cuadros.
  const x = (frame * 73) % TILE
  const y = (frame * 139) % TILE
  const src = staticFile('brand/ruido.png')
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {vignette > 0 && <AbsoluteFill style={{ background: `radial-gradient(ellipse 78% 82% at 50% 48%, rgba(11,12,13,0) 62%, rgba(11,12,13,${vignette}) 100%)` }} />}
      {grain > 0 && (
        <>
          {/* Fuera de cuadro: hace que el render espere a que la baldosa esté cargada antes de pintar. */}
          <Img src={src} style={{ position: 'absolute', width: 1, height: 1, opacity: 0 }} />
          <AbsoluteFill style={{ backgroundImage: `url(${src})`, backgroundSize: `${TILE}px ${TILE}px`, backgroundPosition: `${x}px ${y}px`, opacity: grain }} />
        </>
      )}
    </AbsoluteFill>
  )
}
