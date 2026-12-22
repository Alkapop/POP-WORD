#!/bin/sh
# Every content check on every book. Run before publishing anything:  sh build/check-all.sh
# The Hebrew and Greek texts are fetched once into $TEXTS (default: .texts/, not committed).
cd "$(dirname "$0")/.." || exit 2
TEXTS=${TEXTS:-.texts}
fail=0
run() { out=$("$@" 2>&1); code=$?; if [ $code -ne 0 ]; then echo "FAIL ($code): $*"; echo "$out" | tail -20; fail=1; fi; }

mkdir -p "$TEXTS/wlc" "$TEXTS/byz"
for b in Gen Exod Lev Num Deut Josh Judg Ruth 1Sam 2Sam 1Kgs 2Kgs 1Chr 2Chr Ezra Neh Esth Job Ps Prov Eccl Song \
         Isa Jer Lam Ezek Dan Hos Joel Amos Obad Jonah Mic Nah Hab Zeph Hag Zech Mal; do
  [ -s "$TEXTS/wlc/$b.xml" ] || curl -sSf -o "$TEXTS/wlc/$b.xml" \
    "https://raw.githubusercontent.com/openscriptures/morphhb/master/wlc/$b.xml" || fail=1
done
for b in MAT MAR LUK JOH ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAM 1PE 2PE 1JO 2JO 3JO JUD REV; do
  [ -s "$TEXTS/byz/$b.csv" ] || curl -sSf -o "$TEXTS/byz/$b.csv" \
    "https://raw.githubusercontent.com/byztxt/byzantine-majority-text/master/editions/rp2018-2023/csv/strongs/with-parsing/$b.csv" || fail=1
done

run node build/build-data.mjs
for d in content/*/; do
  b=$(basename "$d"); [ "$b" = schemas ] && continue
  run node build/verify-content.mjs "$b" --strict
done
run node build/check-quotes.mjs
run node build/check-refs.mjs
run node build/check-words.mjs --texts "$TEXTS"
for d in content/*/; do                       # the house-layout audit: every book tagged with Hebrew words
  b=$(basename "$d")
  [ -f "$d/chapter-1.json" ] && grep -q '"strongs": *"H' "$d/chapter-1.json" && run node build/audit-book.mjs "$b"
done
[ $fail -eq 0 ] && echo "All content checks passed." || echo "Content checks FAILED."
exit $fail
