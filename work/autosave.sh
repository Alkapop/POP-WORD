#!/bin/sh
# Commit and push a book's work every 5 minutes, so a usage limit or a lost machine costs minutes, not hours.
#   sh work/autosave.sh psalms &        runs for up to 2 hours; starting it again replaces the old one
# Saves only work/<book> and content/<book>, only on a feature branch, and never forces a push.
cd "$(dirname "$0")/.." || exit 2
B=${1:?book}; PIDF=.git/autosave.pid
BR=$(git branch --show-current)
case "$BR" in main|master|'') echo "autosave: not on a feature branch"; exit 1;; esac
[ -f $PIDF ] && kill "$(cat $PIDF)" 2>/dev/null
echo $$ > $PIDF
i=0
while [ $i -lt 24 ]; do
  sleep 300; i=$((i + 1))
  [ "$(cat $PIDF 2>/dev/null)" = $$ ] || exit 0
  [ "$(git branch --show-current)" = "$BR" ] || exit 0
  mkdir -p "content/$B"
  git add -A "work/$B" "content/$B" 2>/dev/null || continue
  if ! git diff --cached --quiet -- "work/$B" "content/$B"; then
    git commit -q -m "$B: work saved ($(ls work/$B/drafts | wc -l) drafts, $(ls work/$B/reviews | grep -c '\.md$') reviews)" \
      -m "Claude-Session: https://claude.ai/code/session_01UhsF1Kj5ZurCD6ELeembju" -- "work/$B" "content/$B"
  fi
  git push -q origin "$BR" 2>/dev/null
done
