#!/bin/bash
# 굽고 → 합치고 → 찍는다: bash tools/art.sh bron ragna
set -e; node art/bake.mjs "$@"; python art/webp.py; node build.mjs; CH=$(IFS=,;echo "$*") timeout 250 node tools/shot.mjs tools/s_art.mjs shots 1100 900 2>&1 | grep -v "^shot" | cut -c1-700; python tools/sheet3.py "$@"
