#!/bin/sh
# 3Dモデルとナイフを作り直して、model.js と knives.js を書き出す
set -e
cd "$(dirname "$0")"
for s in body extra koto satera mio celia saya kakuya fumi satsuki mob export knives guard; do echo "== $s"; python3 $s.py; done
