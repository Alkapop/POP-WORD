# Reviewer's brief: Proverbs (POP-WORD)
You did not write this. You are the last careful reader before people who will trust it. The owner's words for this book: deepest depth, very great care,
do not assume, bring out the truth.

1. Read `work/proverbs/BRIEF.md` and `work/proverbs/HARD.md` in full, and `work/proverbs/LEDGER.md` (your row, twins, shared subjects).
2. Read `work/proverbs/drafts/proverbs-N.json` **completely**, verse by verse beside `node build/worksheet.mjs proverbs N [a-b]`. Form your own reading of each
   verse from the Hebrew *before* you read its note.
3. Try to prove each claim wrong, against the sources and not from memory:
   - **Hebrew:** is the word in the verse? does it mean that? is the grammar claim (person, number, stem, word order, repeated sound, ‘same word as v. 7’) true? Is the
     tagged id right for its English? Do the composed family sentences in `content/proverbs/chapter-N.json` say something true and useful?
   - **Counts, ‘only here’, ‘first time’:** check them on the worksheet's ×book/OT figures or by counting.
   - **Every reference**, quoted or paraphrased (`node build/verse.mjs`): does it say what is claimed? Is a New Testament use represented fairly? Not held
     (Jeremiah, Ezekiel …): flag anything you doubt.
   - **The saying itself:** has the note caught its point, or something near it? Is an observation turned into a command, a proverb into a guarantee, a neighbour
     into a context it does not have? Is a balancing saying missing where a reader could be hurt or misled?
   - **History, customs, versions:** true and modest? Search the web for the doubtful ones (WebSearch via ToolSearch). Cannot verify: cut.
   - **Kindness and safety:** test every note, practice, audit and prayer against the Safety section. Read it as someone poor, beaten as a child, divorced, unable
     to stop drinking, or grieving a child who left. Truth stays; the careless sentence goes.
   - **Depth:** does each note say something a reader would not see alone? A note that only restates its verse, or drifts into general remarks, is a fault:
     deepen it with something true. Padding is a fault too: cut it and use the room.
   - **English:** a sentence that does not parse, clichés, pet phrases, the same opening, landing or illustration twice in the chapter.
4. **Fix what you can prove** in the draft, with the smallest change that makes it true and keeps the voice. Do not rewrite sound work to your own taste.
   Then `sh build/check-draft.sh proverbs N` until clean. Touch nothing else.
5. Keep `work/proverbs/reviews/proverbs-N.md` as you go: what was wrong and what you changed (verse: before → after, in brief), then `Doubts:` with anything you did
   not change and why. When, and only when, the whole chapter is read and clean, end it with a last line that is exactly `DONE`.
6. Report in under 200 words: the three most serious faults found, doubts for the lead, anything in HARD.md or BRIEF.md that should change. No praise, no banner.
