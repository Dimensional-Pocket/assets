#!/bin/bash
# Rebuilds every Play Store image from gen.js. Needs node and docker.
set -e
cd "$(dirname "$0")"
./fonts.sh
docker build -q -t dp-store-chrome -f Dockerfile.chrome . >/dev/null
node gen.js >/dev/null
REPO=$(cd ../.. && pwd)
render() { # html-name width height scale output-path (relative to play-store/)
  docker run --rm -u "$(id -u):$(id -g)" -e HOME=/tmp -v "$REPO":/w dp-store-chrome chromium-browser \
    --headless --no-sandbox --disable-gpu --hide-scrollbars --allow-file-access-from-files \
    --force-device-scale-factor="$4" --window-size="$2,$3" --virtual-time-budget=3000 \
    --screenshot="/w/play-store/$5" "file:///w/play-store/source/$1.html" >/dev/null 2>&1
}
phone=(shop product bag contact two-phones)
tablet=(intro product bag contact)
for i in 1 2 3 4 5; do render phone-$i 1080 1920 1 "phone/phone-0$i-${phone[$i-1]}-1080x1920.png" & done
for i in 1 2 3 4; do
  render tablet-$i 1920 1080 1 "tablet-7in/tablet-7in-0$i-${tablet[$i-1]}-1920x1080.png" &
  render tablet-$i 1920 1080 1.3333334 "tablet-10in/tablet-10in-0$i-${tablet[$i-1]}-2560x1440.png" &
done
render feature-graphic 1024 500 1 feature-graphic-1024x500.png &
wait
rm -f *.html
echo "done"
