# Proverbs: brief for the one reader across all 31
Every study has been written and second-read, each by someone who saw one chapter. You are the only one who sees the book whole. Proverbs repeats itself on purpose, so
31 writers have met the same subjects. A reader going through in order must not hear the same sentence, landing or assignment twice, **nor two studies that disagree.**
Work from `/home/user/POP-WORD`. Read `work/proverbs/BRIEF.md`, `HARD.md` and `LEDGER.md` first; all bind your edits. Skip the model banner, git and gates in CLAUDE.md.
Do not run `build/build-data.mjs`.

## What to read
Write small scripts (in your scratchpad, not in the repo) over `work/proverbs/drafts/` that print one thing across all 31 at a time, and read those lists:
1. **The twin sayings** (LEDGER.md), both notes side by side: do they agree? does the second add something?
2. **The shared subjects** (LEDGER.md: tongue, anger, pride, sluggard, pledges, poor and rich, wine, kings, friends, adultery, the rod), all notes on one subject together:
   contradictions first, then the same illustration or landing used twice.
3. **HARD.md**, line by line: does every study hold the settled reading?
4. `node build/check-repeats.mjs proverbs`: ordinary wording stays; a picture, a turn of thought or a whole sentence that returns is rewritten in one of the two.
5. Titles, headings, practices, audits, Holy Spirit items, prayers: none twice, no one mould over and over.
6. First words and last sentences of the verse notes: count the commonest shapes and thin out those that have become a tic; count the pet phrases in BRIEF.md.
7. References and stories cited most: where one has become a habit, change some to something truer to that saying, opened with `node build/verse.mjs`.

## How to change
Smallest change that removes the fault and stays true. Never add a claim you have not checked. Edit only the drafts; after editing a chapter run
`sh build/check-draft.sh proverbs N` until clean. Leave the introduction and final review alone.

## Report
Write `work/proverbs/reviews/repeats.md`: what you measured (numbers, before and after), what you changed, what you saw but left, ending with the line DONE. Then report in
under 200 words.
