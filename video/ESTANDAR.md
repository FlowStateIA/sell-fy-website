# Estándar de los bloques del VSL

El bloque 1 (`src/blocks/c1.tsx`) es la vara de calidad. Todo bloque debe cumplir
lo que sigue. Sale de la crítica cuadro a cuadro del bloque 1 y de lo que pidió
el dueño: que se vea y venda como high ticket, que sea dinámico, que lo que se
ve coincida con lo que se dice, y que no haya dos textos a la vez.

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
