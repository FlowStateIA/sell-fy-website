# VSL de SellNode (Remotion)

Borrador del video de ventas. Las vistas de la app salen del estudio del sitio
(`/estudio-vsl`), capturadas cuadro por cuadro con datos de demostración; la voz
es de ElevenLabs.

1. Captura las vistas (con el sitio corriendo en el puerto 5173):
   `video/capture/clips.sh`
2. Pon la voz en `public/audio/c<N>.mp3` con sus palabras en `c<N>.json`
   (sin voz, los tiempos se estiman a 2,9 palabras por segundo).
3. Arma la línea de tiempo: `python3 prep.py`
4. Mira o renderiza: `npm run studio` / `npm run render`

El guion está en `script.json`; qué se ve en cada bloque, en `src/shots.ts`.

Antes de usar el video en pauta, revisa la licencia de Remotion para empresas.
