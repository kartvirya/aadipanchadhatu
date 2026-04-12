#!/bin/sh
# Railway / Docker entry: repo root → real startup in scripts/start.sh
set -e
ROOT="$(cd "$(dirname "$0")" && pwd)"
cd "$ROOT" || exit 1
exec sh "$ROOT/scripts/start.sh"
