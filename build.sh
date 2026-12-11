#!/usr/bin/env bash
# Rebuilds js/app.js (Three.js + scene code) from src/. Needs Node 18+.
set -euo pipefail
cd "$(dirname "$0")"
[ -d node_modules ] || npm install --no-audit --no-fund
npx esbuild src/main.js --bundle --minify --format=iife --target=es2020 --outfile=js/app.js
