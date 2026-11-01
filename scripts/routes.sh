#!/usr/bin/env bash
# Verify the built Worker on the apex, API, and product redirect hosts before publication.
set -euo pipefail
route_log=$(mktemp)
set -m
node scripts/preview.mjs --port 8787 > "$route_log" 2>&1 &
preview_pid=$!
cleanup() {
  kill -- -"$preview_pid" 2>/dev/null || true
  wait "$preview_pid" 2>/dev/null || true
}
trap cleanup EXIT

ready=false
for attempt in {1..30}; do
  if curl --fail --silent http://localhost:8787/ > /dev/null; then
    ready=true
    break
  fi
  if ! kill -0 "$preview_pid" 2>/dev/null; then
    cat "$route_log"
    exit 1
  fi
  sleep 1
done

if [[ "$ready" != true ]]; then
  cat "$route_log"
  exit 1
fi

if ! npm run test:routes; then
  cat "$route_log"
  exit 1
fi
