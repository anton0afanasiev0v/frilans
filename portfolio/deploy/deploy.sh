#!/usr/bin/env bash
set -euo pipefail

: "${HOST:?Set HOST, e.g. HOST=203.0.113.10}"
: "${DEPLOY_USER:?Set DEPLOY_USER, e.g. DEPLOY_USER=deploy}"
TARGET="${TARGET:-/var/www/portfolio}"
PORT="${PORT:-22}"

echo "→ Building static export"
npm run build

echo "→ Uploading out/ to ${DEPLOY_USER}@${HOST}:${TARGET}"
rsync -az --delete --human-readable \
  -e "ssh -p ${PORT}" \
  out/ "${DEPLOY_USER}@${HOST}:${TARGET}/"

echo "✓ Deployed. Reload nginx if the config changed:"
echo "  ssh -p ${PORT} ${DEPLOY_USER}@${HOST} 'sudo nginx -t && sudo systemctl reload nginx'"
