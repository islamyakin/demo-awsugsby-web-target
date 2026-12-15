#!/bin/sh
# Every start is a fresh shop: wait for the target's own database, seed it (drop and recreate), then serve.
set -e
i=0
until node scripts/seed.mjs; do
  i=$((i + 1))
  [ "$i" -ge 30 ] && echo "database not reachable" >&2 && exit 1
  sleep 2
done
exec node server.js
