#!/bin/bash
# Downloads the open-licence fonts the layouts use into fonts/ (not committed).
set -e
cd "$(dirname "$0")"
mkdir -p fonts && cd fonts
for pkg in roboto dm-serif-display noto-sans-bengali; do
  [ -d "$pkg" ] && continue
  tgz=$(npm pack "@fontsource/$pkg" --silent)
  mkdir "$pkg" && tar xzf "$tgz" -C "$pkg" --strip-components=1 && rm "$tgz"
done
