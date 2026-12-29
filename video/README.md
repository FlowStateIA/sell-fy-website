# VSL de SellNode (Remotion)

Video de ventas. Las vistas de la app salen del estudio del sitio
(`/estudio-vsl`), capturadas cuadro por cuadro con datos de demostración; la voz
y la música son de ElevenLabs.

## Cómo está armado

- `script.json`: el guion, un bloque por parte (C1 a C14).
- `prep.py` → `src/timeline.json`: cuándo empieza cada bloque y el tiempo de
  cada palabra de la voz.
- `src/kit.tsx`: las piezas de animación. Todo se amarra a la voz: `useAt` da
  el cuadro en que se dice una palabra; con eso entran los textos (`Say`), se
  mueve la cámara sobre la app (`AppShot`) y cambian las escenas (`Scene`).
- `src/blocks/c<N>.tsx`: un archivo por bloque, con textos y cámara amarrados
  a la voz. Las reglas que cumplen todos están en `ESTANDAR.md`.
- `src/harness.tsx` y `src/wip/entry<N>.ts`: banco de pruebas para trabajar un
  bloque suelto sin depender de los demás.
- `src/seams.tsx`: las costuras, es decir, cómo se pasa de un bloque al
  siguiente (un punto de luz que viaja, una ficha que cambia de forma, un
  telón). La tabla `SEAMS` tiene una entrada por corte; `ENDS` y `STARTS` dicen
  con qué fondo cierra y abre cada bloque.
- `src/music.ts`: la banda sonora. `CUES` son las piezas, ancladas a un bloque
  o a una palabra de la voz; `HITS` son los golpes largos (el de «SellNode»).
  La música baja sola cuando hay voz.
- `src/sfx.ts`: la tabla de efectos de sonido, con el adelanto y el volumen de
  cada uno. Los bloques los piden por nombre con `Sfx`.
- `src/finish.tsx`: el acabado común (grano de película y viñeta).
- `src/Vsl.tsx`: junta los bloques, las costuras, la música y, si se pide con
  `subs`, la barra de subtítulos. Va apagada: el texto en pantalla ya es parte
  de cada escena y no debe haber dos textos a la vez.

## Pasos

1. Captura las vistas (con el sitio corriendo en el puerto 5173):
   `capture/clips.sh`, y en alta resolución las que llevan cámara:
   `capture/clips_hd.sh recorrido atribucion`
2. Pon la voz original en `public/audio/orig/c<N>.mp3` con sus palabras en
   `c<N>.json` (sin voz, los tiempos se estiman a 2,9 palabras por segundo), la
   música en `public/audio/m-*.mp3` y los efectos en `public/audio/sfx-*.mp3`.
   Los audios no están en el repositorio.
3. Arma la línea de tiempo: `python3 prep.py`. Además nivela cada voz al mismo
   volumen y la deja en `public/audio/c<N>.mp3`.
4. Mira o renderiza. Se trabaja por pedazos:
   - un bloque: `npx remotion render C3 out/c3.mp4`
   - la parte 1 (bloques 1 a 4): `npx remotion render Parte1 out/parte1.mp4`
   - todo: `npm run render -- --crf 23` (el grano de película hace pesar mucho
     el archivo si se deja la calidad por defecto)
   - el máster de audio, al final: se mide la sonoridad del render
     (`ffmpeg -i out/vsl.mp4 -af ebur128 -f null -`), se sube hasta -14 LUFS con
     `volume` y se pasa por `alimiter=limit=0.82`; el video se copia sin tocar.
   - medir la mezcla sin oírla: `capture/mezcla.py` (dónde la música o un
     efecto tapan la voz, y si satura)
   - cuadros sueltos para revisar: `node capture/stills.mjs Parte1 out/t 108 330`
   - una costura: `PROPS='{"from":3,"to":4}' node capture/stills.mjs Vsl out/s <cuadros>`

El bloque 13 lee los clientes de `public/clientes/clientes.json` y sus fotos de
esa misma carpeta. No está en el repositorio: son datos de clientes reales.

Antes de usar el video en pauta, revisa la licencia de Remotion para empresas.
