#!/bin/bash
# 이미 구운 것만 합치고 찍기
set -e; python art/webp.py; node build.mjs; CH=$(IFS=,;echo "$*") timeout 280 node tools/shot.mjs tools/s_art.mjs shots 1100 900 2>&1 | grep -v "^shot" | cut -c1-700; python tools/sheet3.py "$@"
