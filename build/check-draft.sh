#!/bin/sh
# Expand the drafts of these chapters into content/ and show every problem in them. Changes nothing else, so several
# writers may run it at once, each on their own chapters.        sh build/check-draft.sh psalms 3 4 5
# Drafts: work/<book>/drafts/<book>-N.json. Exits 1 if anything needs fixing.
cd "$(dirname "$0")/.." || exit 2
B=$1; shift
[ -n "$1" ] || { echo "usage: sh build/check-draft.sh <bookId> <chapter>..."; exit 2; }
N=$(node -e "const p={};globalThis.window=p;eval(require('fs').readFileSync('app/data/registry.js','utf8').replace(/popBook/g,'pb'));console.log(p.POP.books.find(b=>b.id==='$B').name)")
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
bad=0
for c in "$@"; do node build/expand-draft.mjs "$B" "$N" "work/$B/drafts/$B-$c.json" || bad=1; done
[ $bad = 0 ] || { echo "The draft could not be expanded: fix the message above first."; exit 1; }
pat=$(echo "$*" | tr ' ' '|')
node build/audit-book.mjs "$B" "$@" > "$T/a" &
node build/check-words.mjs --texts .texts --show "$B" > "$T/b" &
node build/check-quotes.mjs "$B" > "$T/c" &
node build/check-refs.mjs "$B" > "$T/d" &
node build/verify-content.mjs "$B" --strict > "$T/e" &
wait
grep -vE "^  kin|^$B:" "$T/a" > "$T/out"
cat "$T/b" "$T/c" "$T/d" "$T/e" | grep -E "(^| )$B ($pat)(:| lexicon)|chapter-($pat)\.json" | cut -c1-600 >> "$T/out"
cat "$T/out"
node build/depth.mjs "$B" "$@"
node build/check-repeats.mjs "$B" "$@"
if [ -s "$T/out" ]; then echo "--- $(grep -c . "$T/out") line(s) to look at above"; exit 1; else echo "--- clean"; fi
