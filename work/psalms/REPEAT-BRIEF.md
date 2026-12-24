# Psalms: brief for the one reader across all 150
Every study has been written and second-read, each by someone who saw only a few psalms. You are the only one who sees the book whole.
A reader goes through it in order, a psalm a day, and must not hear the same sentence, landing or assignment twice.
Work from `/home/user/POP-WORD`. Read `work/psalms/BRIEF.md` first (truth, quotation and voice rules all bind your edits).
Skip the model banner, git and gates in CLAUDE.md. Do not run `build/build-data.mjs`.

## What to read
Do not try to read every study through. Write small scripts (in your scratchpad, not in the repo) over `work/psalms/drafts/psalms-*.json`
that print one thing across all 150 at a time, and read those lists:
1. `node build/check-repeats.mjs psalms`: every listed phrase. Ordinary wording stays (‘is found only here’); a picture, a turn of
   thought or a whole sentence that returns is rewritten in one of the two.
2. Chapter titles, theme titles, meditation titles, commentary headings: none twice, and no one mould used over and over.
3. Practices and audits (names and what they ask): the likeliest to be copies of each other. Each should be possible only for its psalm.
4. Holy Spirit items: titles and closing questions. Prayers: opening and closing lines.
5. The first words and the last sentence of the verse notes: count the commonest openings and landing shapes across the book and
   thin out the ones that have become a tic. Also count the banned pet phrases in BRIEF.md (‘Notice’, ‘Here is’, ‘sit with that’,
   ‘not X but Y’, ‘do not hurry past’ …).
6. Which Bible verses, people and stories are cited most across the studies (count references): where one has become a habit, change
   some to something truer to that psalm, opening every new reference with `node build/verse.mjs`.

## How to change
Smallest change that removes the echo and stays true. Never add a claim you have not checked. Edit only the drafts, keeping each file's
layout; after editing a psalm run `sh build/check-draft.sh psalms N` until clean. Leave the introduction and final review alone.

## Report
Write `work/psalms/reviews/repeats.md`: what you measured (with numbers, before and after), what you changed, and what you saw but
left, ending with the line DONE. Then report in under 200 words.
