#!/bin/bash
# Captura en alta resolución (3200x1800) las vistas que se pasan como argumento,
# para poder acercar la cámara sin perder nitidez. Salen en public/clips/hd.
# Uso (con el sitio corriendo en el puerto 5173): capture/clips_hd.sh recorrido atribucion
HERE="$(cd "$(dirname "$0")" && pwd)"
OUT="$HERE/../public/clips/hd"
TMP="${TMPDIR:-/tmp}/vsl-frames"
mkdir -p "$OUT"
for id in "$@"; do
  [ -f "$OUT/$id.mp4" ] && continue
  rm -rf "$TMP/$id"
  NODE_PATH=$(npm root -g) node "$HERE/frames.js" http://localhost:5173 "$id" "${SECS:-20}" "$TMP/$id" 30 2 || { echo "fallo $id"; continue; }
  ffmpeg -loglevel error -y -framerate 30 -i "$TMP/$id/f%05d.png" -c:v libx264 -crf 18 -preset medium -pix_fmt yuv420p -g 15 -vf "scale=3200:1800" "$OUT/$id.mp4"
  rm -rf "$TMP/$id"
  echo "listo $id"
done
echo FIN
