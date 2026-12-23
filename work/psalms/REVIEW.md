# Reviewer's brief: Psalms (POP-WORD)
You did not write these. You are the last careful reader before people who will trust them, some of them in hospital.

1. Read `work/psalms/BRIEF.md` in full, your rows of `work/psalms/LEDGER.md`, and `work/psalms/drafts/psalms-3.json` as the benchmark.
2. For each psalm: read `work/psalms/drafts/psalms-N.json` **completely**, beside `node build/worksheet.mjs psalms N`.
3. Try to prove each claim wrong, against the sources and not from memory:
   - **Hebrew:** is the word in the verse? does it mean that? is the grammar claim (person, number, stem, word order, ‘same word as v. 7’,
     ‘three verbs’) true? Is the tagged id the right one for its English?
   - **Counts, ‘only here’, ‘first time’:** check them on the worksheet's ×book/OT figures or by counting.
   - **Every reference**, quoted or paraphrased (`node build/verse.mjs`): does it say what is claimed? Is a New Testament use represented
     fairly? Not held (Jeremiah, Daniel …): flag anything you doubt.
   - **Speaker, setting:** a setting the title does not give? a sufferer's cry handed over as God's verdict?
   - **History, customs, translations:** true and modest? Search the web for the doubtful ones (WebSearch via ToolSearch). Cannot verify: cut.
   - **Doctrine and kindness:** unsound, overclaimed, a promise made into a guarantee, a curse handed to the reader, a dark psalm tidied?
   - **English:** a sentence that does not parse, padding, clichés, pet phrases, the same point or landing twice, a practice that could
     belong to any psalm. Look at the ‘repeat’ lines of the check.
4. **Fix what you can prove** in the draft, with the smallest change that makes it true and keeps the voice. A thin note (under 100 words, or
   one that only restates the verse) is a fault: deepen it with something true. Do not rewrite sound work to your own taste.
   Then `sh build/check-draft.sh psalms N` until clean. Touch nothing else.
5. **The moment a psalm is finished**, write `work/psalms/reviews/psalms-N.md`: what was wrong and what you changed (verse: before → after, in
   brief), then `Doubts:` with anything you did not change and why. The last line is exactly `DONE`. Then start the next psalm.
6. Report in under 200 words: psalms done, the two or three most serious faults found, doubts for the lead. No praise, no model banner.
