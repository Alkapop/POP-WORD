#!/bin/bash
# G3 for a book still being written (no intro/review yet, so build-data does not compile it).
# Builds a throwaway copy of the repo with placeholder intro/review taken from 1 Kings, trims the
# registry to the chapters written so far, and runs render-check on it. Nothing in the repo changes.
#
#   build/preview-check.sh <bookId> <chaptersWritten> [previewDir]
set -euo pipefail
B=${1:?bookId}; N=${2:?chapters written}
ROOT=$(cd "$(dirname "$0")/.." && pwd)
P=${3:-$(mktemp -d)}
rm -rf "$P" && mkdir -p "$P"
(cd "$ROOT" && tar --exclude=.git -cf - .) | tar -xf - -C "$P"
cd "$P"
for f in master-introduction.json final-review.json; do
  [ -f "content/$B/$f" ] || sed 's/"book": *"[^"]*"/"book": "PLACEHOLDER"/' "content/1kings/$f" > "content/$B/$f"
done
node build/build-data.mjs > /dev/null
sed -i "s/\['$B', \('[^']*'\), \([0-9]*\), [0-9]*,/['$B', \1, \2, $N,/" app/data/registry.js
NODE_PATH=$(npm root -g) node build/render-check.cjs app "$B"
