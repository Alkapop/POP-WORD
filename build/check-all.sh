#!/bin/sh
# Every content check. Run before publishing anything:   sh build/check-all.sh
# One or more books only (quicker, while writing):        sh build/check-all.sh nehemiah esther
# The Hebrew and Greek texts are fetched once into $TEXTS (default: .texts/, not committed).
# The build runs first; the other checks are independent and run $JOBS at a time (default 4).
cd "$(dirname "$0")/.." || exit 2
TEXTS=${TEXTS:-.texts}
JOBS=${JOBS:-4}
fail=0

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

if [ $# -gt 0 ]; then books=$*
else books=$(for d in content/*/; do b=$(basename "$d"); [ "$b" = schemas ] || echo "$b"; done); fi

# one checker run per line; a line that fails prints its own report
if ! out=$(node build/build-data.mjs 2>&1); then echo "FAIL: node build/build-data.mjs"; echo "$out" | tail -30; fail=1; fi
{
  for b in $books; do
    echo "node build/verify-content.mjs $b --strict"
    # the house-layout audit: every book tagged with Hebrew words
    [ -f "content/$b/chapter-1.json" ] && grep -q '"strongs": *"H' "content/$b/chapter-1.json" &&
      echo "node build/audit-book.mjs $b"
  done
  if [ $# -gt 0 ]; then only=$books; else only=; fi
  echo "node build/check-words.mjs --texts $TEXTS $only"
  echo "node build/check-quotes.mjs $only"
  echo "node build/check-refs.mjs $only"
} | xargs -d '\n' -P "$JOBS" -I{} sh -c 'out=$({} 2>&1); c=$?; [ $c -eq 0 ] || { echo "FAIL ($c): {}"; echo "$out" | tail -20; exit 1; }' || fail=1

[ $fail -eq 0 ] && echo "All content checks passed." || echo "Content checks FAILED."
exit $fail
