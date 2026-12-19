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
- `src/Vsl.tsx`: junta los bloques, la música (baja cuando hay voz) y, si se
  pide con `subs`, la barra de subtítulos. Va apagada: el texto en pantalla ya
  es parte de cada escena y no debe haber dos textos a la vez.

## Pasos

1. Captura las vistas (con el sitio corriendo en el puerto 5173):
   `capture/clips.sh`, y en alta resolución las que llevan cámara:
   `capture/clips_hd.sh recorrido atribucion`
2. Pon la voz en `public/audio/c<N>.mp3` con sus palabras en `c<N>.json`, y la
   música en `public/audio/musica.mp3` (sin voz, los tiempos se estiman a 2,9
   palabras por segundo). Los audios no están en el repositorio.
3. Arma la línea de tiempo: `python3 prep.py`
4. Mira o renderiza. Se trabaja por pedazos:
   - un bloque: `npx remotion render C3 out/c3.mp4`
   - la parte 1 (bloques 1 a 4): `npx remotion render Parte1 out/parte1.mp4`
   - todo: `npm run render`
   - cuadros sueltos para revisar: `node capture/stills.mjs Parte1 out/t 108 330`

Antes de usar el video en pauta, revisa la licencia de Remotion para empresas.
