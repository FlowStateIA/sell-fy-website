# Estándar de los bloques del VSL

El bloque 1 (`src/blocks/c1.tsx`) es la vara de calidad. Todo bloque debe cumplir
lo que sigue. Sale de la crítica cuadro a cuadro del bloque 1 y de lo que pidió
el dueño: que se vea y venda como high ticket, que sea dinámico, que lo que se
ve coincida con lo que se dice, y que no haya dos textos a la vez.

> Desde el borrador 7 se suma la última sección, «Lenguaje de lanzamiento»: donde
> una regla de las secciones 1 a 7 choque con ella, manda la última sección.

## 1. Todo se amarra a la voz

- Cada texto y cada movimiento entra con la palabra que lo nombra: `useAt(words)`
  da el cuadro de una palabra; `Say` muestra las palabras cuando se dicen.
- Nada se adelanta ni se atrasa más de 0,3 s. Un texto completo que aparece de
  golpe antes de que la voz lo diga está mal: se revela palabra por palabra.
- No hay barra de subtítulos. El texto en pantalla es parte de la escena.
- No se escribe en pantalla una frase que la voz no dice, salvo rótulos cortos
  de una vista (etiqueta + dato) y nombres de cosas.

## 2. Nada quieto, nada repetido

- Ningún tramo de más de 1,2 s sin que entre algo nuevo. Ningún cuadro casi vacío.
- El primer cuadro del bloque ya está compuesto (el bloque recibe 0,8 s antes de
  la voz: úsalos; `Say` con `ghost` deja el titular puesto desde el inicio).
- No uses la misma entrada más de dos veces seguidas. Alterna: `Say` (palabra
  con golpe), `MaskUp` (sube por una ranura), deslizar desde un borde con
  `Easing.out(Easing.back())`, dibujar un trazo (`strokeDashoffset`), golpe de
  escala.
- Cada corte es una transición nacida de lo que hay en pantalla y distinta de
  la anterior: `Reveal` (se destapa con borde rojo), un iris, un apagón, una
  ficha que se vuelve la escena siguiente, la cámara que entra en algo. El
  `Wipe` rojo a pantalla completa, como mucho una vez por bloque.
- Usa `Scene` con `cut` cuando otra cosa tapa el corte o los dos lados son del
  mismo tono (si no, parpadea en negro).
- Todo `interpolate` lleva `easing`. Nada lineal salvo contadores.
- Las vistas de la app llevan cámara (`AppShot` con `keys`): la cámara va a lo
  que la voz nombra, con `marks` que lo resaltan y un `Caption` con el dato.
  `segs` elige qué tramo de la captura se ve, para que lo que pasa en la app
  coincida con la frase. No dejes una vista entera quieta.
- No todo son vistas de la app: entre vistas, escenas gráficas propias.

## 3. Retícula y letra (`src/theme.ts`)

- `TYPE = { slam: 210, display: 150, headline: 124, title: 104, body: 68, label: 56, micro: 44 }`.
  Todo en negrita. Nada que haya que leer por debajo de 56 px (en un celular el
  cuadro se ve cinco veces más pequeño). `micro` solo dentro de tarjetas.
- La jerarquía sale del tamaño y del color (`INK` sobre marfil, `PAPER` sobre
  negro), no del peso.
- `GRID = { marginX: 120, marginY: 78, maxText: 1600 }`. Titulares alineados a
  la izquierda en x = 120. Centrado solo para una frase sola en una
  composición simétrica.
- Cada salto de línea es forzado: un `Say` por renglón (`flexWrap: 'nowrap'`).
  Nada de viudas ni de confiar en `maxWidth`.
- Ningún bloque de texto de más de 1600 px de ancho (la escena crece hasta 1,085
  con el empuje de cámara y los golpes). Calcula ~0,515 em por letra en negrita
  y compruébalo en un cuadro.

## 4. Color

- Marfil `#F3F1EC`, tinta `#151718`, rojo `#EC3C32`, verde salvia `#4F7A5E`.
- Rojo: solo para dolor, dinero perdido o la palabra que carga la escena (un
  marcador por frase). No es decoración.
- Verde salvia: para lo resuelto y el dinero que sí entró (bloques 2 a 14).
- Sin degradados de colores ni tonos fuera de la paleta. Los creativos de
  anuncios van en grises.
- Tarjetas: blancas, sin borde, radio 32, sombra en dos capas
  (`0 2px 6px rgba(21,23,24,0.06), 0 36px 80px rgba(21,23,24,0.14)`).

## 5. Sonido

- `Sfx`: `pop` (0,2 a 0,25) cuando algo aterriza, con tono que sube en una serie
  (`pitch` 1, 1,06, 1,12…); `click` para marcas y tachones; `impact` solo en el
  remate; `riser` 12 cuadros antes de un remate; `ding` para dinero que entra o
  algo resuelto; `whoosh` bajo (0,1 a 0,2) en transiciones.
- `Impact`: como mucho cinco sacudidas por bloque (`soft`, `hits`, `strong`), y
  una sola fuerte. `punches` para acercamientos secos sin sacudida.

## 6. Contenido (no negociable)

- La voz no cambia: el guion está en `script.json` y los tiempos en `src/timeline.json`.
- Sin precios de SellNode. Sin resultados, testimonios ni marcas de clientes inventados.
- Solo Meta para anuncios. Nada «según Meta»: ventas, cobrado y ROAS los calcula SellNode.
- Calend-Fy crea Google Meet (no Zoom) y recuerda por WhatsApp. No se nombra ni
  se muestra ningún calendario de la competencia al presentarlo.
- Venta (lo acordado) no es cobro (lo que entró).
- «Avatar real», nunca «perfil psicológico». Sin atributos sensibles.
- Las cifras que se muestren fuera de una vista deben ser las de esa vista
  (datos inventados, en `src/content/**` del sitio). No inventes cifras nuevas.
- Logos de terceros solo de herramientas que la voz nombra o que el producto
  integra de verdad (Meta, WhatsApp, Google Meet, Stripe, Excel).
- Dentro de las vistas quedan restos de «Academia Norte» y `sell-fy.app`: no
  acerques la cámara a esos textos.

## 7. Cómo se trabaja un bloque

1. Mira el bloque 1 y `src/kit.tsx`. Mira la captura de cada vista que vayas a
   usar, cuadro a cuadro, para saber qué muestra en cada segundo y dónde está
   cada cosa (en fracciones de la ventana, de 0 a 1).
2. Escribe `src/blocks/c<N>.tsx` (exporta `C<N>`) y `src/wip/entry<N>.ts`.
3. Comprueba tipos: `npx tsc -p tsconfig.json 2>&1 | grep -E "blocks/c<N>|wip/entry<N>"`.
4. Saca cuadros y míralos: `ENTRY=src/wip/entry<N>.ts node capture/stills.mjs C<N> out/t<N> <cuadros…>`.
   Revisa al menos un cuadro cada 0,8 s y cada transición.
5. No toques `kit.tsx`, `theme.ts`, `logos.tsx`, `converge.tsx`, `Vsl.tsx` ni
   los bloques de otros. Lo que te falte, defínelo dentro de tu archivo.

## 8. Lenguaje de lanzamiento (desde el borrador 7)

El dueño pidió que el video se sienta como la película de lanzamiento de una
herramienta de Silicon Valley. Este es el lenguaje visual de esa película. Las
piezas están en `src/kit.tsx` (sección «Lenguaje de lanzamiento») y se ven todas
juntas en la composición de prueba «Kit»:
`ENTRY=src/wip/entrykit.ts node capture/stills.mjs Kit out/kit 0 30 64 110 131 150 200`.

Reglas anteriores que quedan relajadas: §1 «se revela palabra por palabra», §2 «desliza con `Easing.out(Easing.back())`» y «golpe de escala» como entradas, §3 «todo en negrita» (entra la mono), §4 «sin degradados» y «tarjetas blancas» (sobre negro van de vidrio) y §7 punto 5 «no toques `kit.tsx`» (solo para la ampliación de abajo). Lo demás sigue en pie.

### 8.1 Cambios de regla

- **El negro es el fondo por defecto.** El escenario es `Stage` (negro `#0B0C0D`
  con luz y suelo) y la interfaz clara es lo que ilumina. El marfil a pantalla
  completa queda para momentos de «papel» (listas, comparaciones).
- **Degradados de luz, sí; de color a color, no.** Se permite un degradado de un
  solo color de la paleta hacia transparente, con estos límites: sobre negro,
  alfa máximo en el centro de 0,22 para rojo y salvia y de 0,10 para marfil;
  radio mínimo de 500 px, forma elíptica y sin borde visible; una sola luz de
  color por plano; rojo solo en escenas de dolor y salvia solo en lo resuelto
  (la misma semántica del texto), y el resto del tiempo luz marfil neutra; sobre
  marfil no hay luz de color, solo sombra suave y brillo blanco; siempre con el
  grano encima (`src/finish.tsx`) para que no haga bandas. `Stage` ya cumple
  estos límites: no los subas a mano.
- **Una frase tesis por escena.** Se prefiere un `Title` de 5 palabras o menos,
  que entra por líneas cuando empieza su primera palabra, y que el resto de la
  narración se ilustre con interfaz y gráficos en vez de escribirse. `Say`
  palabra por palabra sigue permitido; resérvalo para el remate. Sigue valiendo
  que nada se adelante ni se atrase más de 0,3 s.
- **Fuente mono para rótulos, cifras y texto de interfaz.** `MONO` de
  `src/theme.ts` (DejaVu Sans Mono, siempre negrita): `Kicker`, contadores y
  relojes (`Roll`), paletas, fichas «COPIAR / PEGAR», títulos de ventana.
  Mínimo 44 px, mayúsculas con `letterSpacing` de 0,12 a 0,14 em en los rótulos.
  Estos textos de contexto pueden no decirse en la voz, siempre que no formen
  una frase de venta.
- **Una sola curva de entrada: `EASE`** (`Easing.bezier(0.16, 1, 0.3, 1)`), con
  los ayudantes `ease` y `useEase`. Todo lo que entra, entra con ella.
- **Nada de rebote, salvo en cursor y botones.** `Easing.back` y los resortes
  con damping menor de 14 solo en microinteracciones (`Pointer`, `usePress`).
- **Nada de neón.** Prohibido el resplandor fijo pegado a un borde (`box-shadow`
  de color con alfa mayor de 0,35). El brillo de borde es un destello que
  recorre el contorno una vez (`Beam`). El acento es color de texto, subrayado
  dibujado o luz: uno solo por plano.
- **El kit se amplía una sola vez y en un solo sitio.** Las piezas de abajo
  viven en `kit.tsx` y no se redefinen en los bloques (habría 14 versiones
  distintas). Las piezas anteriores no cambiaron de firma. Lo que le falte a un
  bloque y sea solo suyo, sigue yendo en su archivo.

### 8.2 Las piezas y cuándo usar cada una

| Pieza | Qué es | Cuándo |
| --- | --- | --- |
| `EASE`, `ease(frame, from, frames, a, b)`, `useEase(from, frames, a, b)` | La curva de entrada y su interpolación corta. | Toda entrada, toda cámara, toda luz que cambia. |
| `Stage` (`tone`, `light`, `floor`, `prev`, `mix`, `horizon`) | Escenario negro con luz cenital, horizonte y suelo en perspectiva que avanza. | Fondo por defecto de titulares y de todo lo que flota. `tone="tension"` en dolor, `"resuelto"` en lo resuelto; `prev` + `mix` para pasar de un tono a otro. |
| `glass`, `glassLight`, `Glass` (`light`, `pad`, `r`) | Tarjeta de vidrio oscuro (o clara) sin `backdrop-filter`. | Todo lo que flota sobre negro: tarjetas de dato, fichas, paletas. La clara, sobre marfil o sobre una ventana. |
| `Beam` (`w`, `h`, `r`, `from`, `frames`, `color`, `start`, `grow`) | Destello que recorre una vez el contorno. | Cuando una pieza se vuelve protagonista o algo se conecta o se cobra. Uno a la vez, nunca en bucle. Sobre una pieza clara, `grow={2}`. |
| `Thread` (`a`, `b`, `from`, `broken`, `connectAt`, `tone`, `bend`, `dots`) | Hilo de datos con pulso de luz. Roto: hueco, punto rojo y pulso que muere. Conectado: salvia. | El motivo de la marca: herramientas que no se hablan (roto) y datos que pasan (conectado). Va detrás de las piezas que une. |
| `Roll` (`text`, `from`, `frames`, `start`) y `rollEnd` | Cifra en odómetro; ocupa siempre su ancho final. | Toda cifra grande y todo contador. Sustituye a `Count` en lo nuevo. Una cifra rodando a la vez; la segunda espera 6 cuadros. |
| `Title` (`lines`, `from`, `accent`, `accentColor`, `mark`, `size`) | Titular por líneas con máscara. | La frase tesis de la escena. Tamaño de 96 a 132; una sola palabra de acento. |
| `Kicker` (`color`, `on`, `from`) | Rótulo mono en mayúsculas con cuadradito de color. | Decir dónde estamos («TU NEGOCIO · HOY») o rotular un dato («COBRADO»). |
| `Tilt` (`rx`, `ry`, `z`, `origin`) y `Float` (`lift`) | Contenedor con perspectiva que inclina a sus hijos; `Float` flota por delante. | Ventanas que entran giradas (ry 10 a 14, rx 4 a 6) y se enderezan a 3° o menos para leer. El dato flotante es hermano de la ventana, no hijo. |
| `Window` (`w`, `h`, `title`, `logo`, `dim`) | Ventana de interfaz genérica con cuerpo claro. | Herramientas dibujadas en React (hoja, CRM, chat, calendario). `dim` la apaga cuando manda el dato de delante. |
| `Pointer` (`stops`, `from`, `out`, `ripple`) y `usePress` | Cursor que viaja en arco y hace clic con hundimiento y dos ondas. | Cada vez que la voz describe una acción sobre piezas del escenario. `Cursor` sigue para las vistas con `AppShot`. |

También cambiaron tres piezas de antes, sin cambiar de firma: `Sfx` lee la tabla
de `src/sfx.ts` (ver 8.4); `Impact` suena con `golpe` (`hits`, `soft`) y `boom`
(`strong`) y su destello es una luz de 5 cuadros con alfa máximo de 0,10; y
`Backdrop tone="black"` lleva una luz cenital marfil de alfa 0,07.

### 8.3 Presupuesto de render

El video se renderiza en Chromium sin GPU y con 4 núcleos: son casi 10.000
cuadros.

- Prohibido: `backdrop-filter`, `filter: blur` a pantalla completa, WebGL,
  `feTurbulence` por cuadro, `feGaussianBlur` para halos y `@remotion/motion-blur`.
- `filter: blur` solo en elementos de menos de 800 px y durante 6 cuadros o menos.
- Como mucho 3 sombras de más de 48 px de desenfoque a la vez. La sombra de una
  ventana es una elipse de degradado (`Window` ya la trae).
- La luz se hace con `radial-gradient`; el brillo, con trazos apilados (`Beam`,
  `Thread`); la profundidad, con transformaciones 3D (`Tilt`). Todo eso es barato.
- No pongas `opacity` ni `filter` a un `Tilt`: aplana el 3D. Atenúa con `dim`.
- Monta solo lo que está en cuadro: una escena fuera del encuadre no se dibuja.

### 8.4 Los efectos de sonido (`src/sfx.ts`)

`<Sfx at name volume pitch />` hace caer el momento fuerte del sonido en el
cuadro `at`: cada efecto sabe cuánto adelantarse (`lead`), cuánto dura (`frames`)
y cuánto pesa (`gain`). Ya no hay que restar cuadros a mano.

| Nombre | Para qué | Volumen |
| --- | --- | --- |
| `boom` | Golpe grave de cine. Cambios de acto y remates mayores; como mucho el `strong` de un bloque. | 0,5 dentro de un bloque; 0,7 a 0,9 en los cambios de acto |
| `golpe` | Golpe corto y seco: un texto que cae con peso, los `hits` y `soft` de `Impact`. | 0,45 a 0,56 |
| `subcaida` | Caída de subgrave bajo el `boom` y en los momentos de dolor. | 0,6 a 0,8 |
| `barrido-l` | Barrido grande; el pico cae en `at`. Cambios de bloque (los pone `src/seams.tsx`). | 0,35 a 0,45 |
| `barrido-m` | Barrido mediano: cambio de escena, panel que entra, viaje largo de cámara. | 0,28 a 0,4 |
| `barrido-s` | Barrido pequeño: una ficha que se desliza, un acercamiento corto. | 0,22 a 0,3 |
| `subida-larga` | Subida de 4 s que termina en seco en `at`. Antes de un cambio de acto. | 0,3 a 0,56 |
| `subida-corta` | Subida de 1,2 s que termina en seco en `at`. Antes del remate de un bloque. | 0,28 a 0,4 |
| `clic` | Clic de ratón o de botón: el `click` de `Pointer` y `Cursor`. | 0,2 a 0,28 |
| `toque` | Marca, resaltado, casilla, dígito de `Roll` que se asienta. En serie, sube por notas de la escala (`pitch` 1, 1,122, 1,26, 1,335, 1,498). | 0,14 a 0,22 |
| `pop` | Algo aterriza: una ficha, un logo, una tarjeta. | 0,2 a 0,28 |
| `tecleo` | Texto que se escribe solo, búsquedas, datos que se rellenan. | 0,14 a 0,22 |
| `notif` | Notificación: recordatorio, lead nuevo, llamada agendada, auditoría lista. | 0,28 a 0,4 |
| `dinero` | Dinero que sí entró: cobro confirmado, cifra cobrada, comisión. Dos o tres por bloque. | 0,3 a 0,45 |
| `brillo` | El logo que aparece, la cifra clave en verde, un `Beam` importante. Uno por momento. | 0,28 a 0,4 |
| `error` | Fallo: herramientas que no se hablan, el hilo que se rompe, un tachón. | 0,25 a 0,4 |
| `campana` | Tono corto de «resuelto» o «conectado» (el `connectAt` de un `Thread`). | 0,2 a 0,3 |

Los seis nombres de antes siguen valiendo y apuntan a su reemplazo, con el
volumen ya corregido: `click` → `clic`, `whoosh` → `barrido-m`, `riser` →
`subida-corta`, `impact` → `golpe`, `ding` → `campana`, y `pop`. En lo nuevo usa
los nombres nuevos. Un sonido por gesto de cámara o de cursor, y silencio
alrededor de los remates. Un efecto de un bloque se corta cuando el bloque se
desmonta: lo que cruza un cambio de bloque lo pone la costura.

**Niveles medidos (no oídos).** Los volúmenes de la tabla son los que pide un
bloque; la mezcla real se midió con `capture/mezcla.py` y dejó tres ajustes en
`src/sfx.ts` y `src/music.ts`:

- `subcaida` y `error` llevan `gain` bajo (0,25 y 0,6): sus archivos son muy
  densos y a ganancia 1 tapaban la voz y saturaban la mezcla.
- Remotion mezcla la voz (mono) 3 dB por debajo de su archivo. Para conservar el
  balance, efectos y música bajan lo mismo: `SFX_MASTER` 0,71, `UNDER_VOICE`
  0,113 y `ALONE` 0,283. Así la música queda unos 14 dB bajo la voz y unos 6 dB
  cuando suena sola.
- La mezcla sale de Remotion cerca de -16 LUFS y con margen. El último paso del
  render es el máster: ganancia hasta -14 LUFS y limitador a -1,5 dB (ver
  README).

Antes de dar por buena una mezcla nueva: ningún golpe más de 5 dB por encima de
la voz, y cero muestras por encima de 0 dBFS.

### 8.5 Las costuras entre bloques

Entre un bloque y el siguiente ya no hay corte seco: `src/seams.tsx` los cruza
(el saliente deriva a la izquierda y el entrante llega por la derecha, o una
pieza pasa de uno a otro). Por eso **los primeros 12 cuadros y los últimos 16
de cada bloque se ven en movimiento y con el bloque vecino encima o debajo**:

- Ningún bloque hace fundido propio al final (ni a negro ni a transparente): su
  último cuadro compuesto se sostiene hasta que se desmonta.
- El primer cuadro ya está compuesto (regla de §2), y nada que haya que leer o
  entender depende solo de los cuadros 0 a 12 ni de los últimos 16.
- Los bucles del final (olas, puntos de «escribiendo») deben seguir bien hasta
  `dur + 18`.
- El banco de pruebas de un bloque suelto (`C<N>`) no enseña las costuras. Se
  revisan con `Vsl` y dos bloques:
  `npx remotion render Vsl out/costura.mp4 --props='{"from":6,"to":7,"subs":false,"music":true}'`.
- Las variantes ('viaje', 'telon', 'relevo', 'encoge', 'calce' y 'sigue') y
  todos sus campos están descritos en la cabecera de `src/seams.tsx`. Las
  coordenadas de cada corte se miden en cuadros reales: si cambia el final de un
  bloque o el principio del siguiente, hay que volver a medir esa costura.

