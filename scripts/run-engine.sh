#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
[ -f ".env" ] || { echo "Copy .env.example -> .env"; exit 1; }
node src/index.js
