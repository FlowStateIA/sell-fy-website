#!/bin/bash
# Captura cada vista del estudio del VSL cuadro por cuadro (reloj virtual, 30 fps)
# y la deja en video/public/clips/<id>.mp4, a 1920x1080.
# Antes: el sitio corriendo en local (npx vite --port 5173, desde la raíz del repo).
# Uso: SECS=20 video/capture/clips.sh [id ...]
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
ROOT=$(cd "$HERE/../.." && pwd)
OUT=${OUT:-$ROOT/video/public/clips}
TMP=$(mktemp -d)
mkdir -p "$OUT"
IDS=${@:-$(grep -o "{ id: '[^']*'" "$ROOT/src/content/vslStudio.ts" | sed "s/{ id: '//;s/'//")}
for id in $IDS; do
  [ -f "$OUT/$id.mp4" ] && [ -z "$FORCE" ] && continue
  NODE_PATH=$(npm root -g) node "$HERE/frames.js" http://localhost:5173 "$id" "${SECS:-20}" "$TMP/$id" 30 1.2
  ffmpeg -loglevel error -y -framerate 30 -i "$TMP/$id/f%05d.png" -c:v libx264 -crf 17 -preset medium -pix_fmt yuv420p -vf "scale=1920:1080" "$OUT/$id.mp4"
  rm -rf "$TMP/$id"
  echo "listo $id"
done
