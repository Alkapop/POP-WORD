# Psalms: working log
**To continue:** run `node build/book-status.mjs psalms` and do what it prints. It reads the files, so it is right even if this log is behind.
Writers and reviewers run on Opus (the owner's choice, 2026-12-22). Nothing goes live until all 150, the introduction and the review are done,
and the owner says ‘merge’. In a fresh container first run `sh build/check-all.sh genesis` (it fetches the Hebrew and Greek texts).

## Decisions
- A psalm's title is verse 0 of its source file, draft and study. It is quoted as (Psalm 3, title).
- Hebrew verses are matched by the text's own markers (`build/hebrew.mjs`), not by position.
- Depth: at least 130 written words a note on average (Job's average was 132) and 3,500 words a study; `node build/depth.mjs psalms`.
- `content/psalms` is always made from `work/psalms/drafts`: correct the draft, then `sh build/check-draft.sh psalms N`.
- Psalm 119: before launching, make one outline of the 22 letters (what each stanza adds), save it here as `119-OUTLINE.md`. Writer A: verses
  1-88 in `drafts/part-119a.json`; writer B: verses 89-176 and every other section in `drafts/part-119b.json`; the lead joins them.
- Last: Master Introduction (bridge from Job), Final Review (Road Ahead: Proverbs, Ecclesiastes), one agent reading across all 150.

## For the owner to judge
- 3:8: ‘your people’ is read as including Absalom's followers. The psalm makes no exception, but does not say so outright.

- 22:16: ‘pierced’ kept (Greek, and a Dead Sea copy); the ‘like a lion’ reading is stated. Scholars still dispute it.
- 23:6: ‘I will dwell’ kept (Psalm 27:4 and the Greek); the note says that the written vowels give ‘I will come back’.
- 7:4: ‘delivered’ kept, following the WEB; many modern versions read ‘plundered’, and the grammar leans that way. The note gives both.
- 16:10: ‘your holy one’ is singular in our Hebrew text; many printed Bibles note a written plural. The study does not mention it.
- 17:14: the filled belly is read as the worldly men's; a reading as a threat of judgement is left out.
- 28:8: the note says a few Hebrew copies share the Greek ‘strength of his people’; that rests on web sources, not on texts held here.
- 24:4: ‘my soul’ kept from our Hebrew text. ‘His soul’ in other copies rests on one published note.
- 26, prayer: ‘You were counted with sinners so that I need not be gathered with them’ is the study's own application of Luke 22:37 to verse 9; the New Testament does not quote the verse.
- 34, title: ‘Abimelech’ is read as a throne name. Some take it as a slip for Achish; the study does not say so.
- 36:1: our copy of the WEB reads ‘An inner sanctuary’ (and so at 2 Samuel 16:23); some online copies read ‘An oracle’. The study quotes our copy and says the Hebrew word means ‘oracle’.
- 45:6: ‘Your throne, God’ kept, addressed to the king. One older commentary prefers ‘your throne is of God’; the note names that reading and answers it.
- 48:14: some take the last two words as a musical direction; the study does not say so.
- 51:18-19: read as David’s own words; some hold these lines were added later, and the study does not say so.
- 53:5: the fear is read as the besiegers’; some give it to Israel.
- 55:17: the Hebrew can also be heard as ‘and he heard’; the note does not say so.
- 56:7: read as a question (‘Shall they escape’). Some translations correct the verb to ‘weigh out’ or ‘repay’; the note does not say so.
- 68:22: the study reads God as bringing back the enemies, against the ‘you’ the WEB supplies, and says so.
- 75:4-5, 10: read as God’s own voice; the notes name the other readings.
- 75:6: ‘exaltation’ kept, following the WEB; the vowels of our Hebrew text lean toward ‘mountains’ more than the note admits. The note gives both.
- 76:10: the second line is read as said to God (‘you will gird on’), against the WEB’s ‘are restrained’. The note gives both.
- 81:5: the unknown language is read as Egyptian; many modern versions hear God’s own voice. The note gives both.
- 82:1, 6: the ‘gods’ are read as human judges (John 10:35); many careful scholars hold that they are heavenly beings. The study states that view and answers it.
- 84:9: ‘our shield’ is read as God; the Hebrew parallel leans more to the king than the note says.
- 89:37: the moon is read as the witness, following the WEB; the Hebrew could mean another witness, and the note does not say so.
- Psalm 88 (story note): ‘thirty men’ at Jeremiah 38:10 kept from the Hebrew; some translations read ‘three’.
- 90:5: ‘sleep’ is not read as the sleep of death, though it may be; the note does not say so.
- 92:10: ‘I am anointed’ follows the WEB; the Hebrew verb is disputed and the note does not say so.
- 94:20: ‘by statute’ follows the WEB; ‘against statute’ is also possible, and the note does not say so.
- 99:8: ‘their doings’ is read as the sins of Moses, Aaron, Samuel and the people; some take it as wrongs done to the three.
- 100 and 102:25: the remarks on the old Greek (‘sacrifice of praise’, ‘Lord’ in Hebrews 1:10) rest on web sources, not on texts held here.
- 102:23: the written Hebrew is ‘his strength’, the form read is ‘my strength’; the note does not mention it.
- 109:22: the hunted man of verse 16 is taken to be David; that is an inference.
- 110:3: the dew is read as the king’s own youth; the reading of volunteers coming to him is at least as widely held.
- 122:6 and the practice ‘Three Askings for the City’: the prayer is applied to Jerusalem today, for Jews, Arabs and those of both who follow Jesus, without taking a side.
- 129:5: the note says that Christians have ploughed Jewish backs through the centuries.
- 132:6: ‘it’ is read as the ark, though the Hebrew word for ‘it’ is feminine and ‘ark’ is usually masculine (feminine at 1 Samuel 4:17); the note does not mention the grammar.
- 139:16: the written ‘not’ is followed, as the WEB does; the note names the read form ‘and for him’.
- 145:13: the נ line is treated as original; scholars are divided, and the note gives the other view one sentence.
- 149, commentary: the case of Thomas Müntzer and the revolt of 1525 rests on two secondary web sources (one citing Franz Delitzsch). Cut the passage if you want a primary source.
- Introduction: Athanasius’s letter was checked only through search extracts; ‘through David’ (Hebrews 4:7) may mean only ‘in the Psalms’.
- Final Review: that Books Four and Five answer Psalm 89 is a reader’s hearing; no verse says it.
- 119: the notes run about 190 words, over the outline’s 130-160.
- 58, practice ‘In the Public Seats’: praying outside a court could upset a victim; the practice offers doing it at home with someone.
- 98, practice ‘Clap for Somebody Else’: the examples of good news include a baby and a clear scan; a gentler way out was added.

## Checked before the merge (2026-12-24)
- Every reference in the Psalms documents to a book with no English text in `sources/bible/` (Jeremiah, Ezekiel, Daniel, Hosea and the
  rest; 89 distinct references) read beside the WEB from bible-api.com, and the rare-word counts beside them counted in the Hebrew.
- The claims that rested on web sources were searched again and held: Delitzsch on Müntzer (Psalm 149), the ESV footnote at 28:8,
  the old Greek at 100 and 102:25, Athanasius’s mirror (excerpts only, not the whole letter).

## Journal
- 2026-12-22 Groundwork: titles, verse map, tools, families, ledger, briefs. Also fixed: notes cut off on phones; Psalm and Isaiah quotes now checked.
- 2026-12-23 Pilot: 1 and 3 written and reviewed (benchmark: Psalm 3). 22 and 23 written, in review. 26 bare family meanings sharpened. The brief gained:
  no closing line on every note, banned stock phrases, no implied blame for a sufferer, mark every change of address. Wave 1 launched, five writers.
- 2026-12-23 Pilot finished: 1, 3, 22, 23 reviewed and sent to the owner as PDFs (`build/preview-pdf.cjs`).
- 2026-12-23 The 5-hour limit cut off six agents at once (12 finished, 25 drafted; all saved). Wave 2 writing had overlapped Wave 1 reviews.
  From now: at most 4 agents, and a wave is second-read before the next is written. About 8-10 more limits for the book.
  Resumed: reviews of 6-9, 10-14, 17-18, and a new one for 27 and 30.
- 2026-12-23 Wave 1 finished (Psalms 1-23 all second-read). Several other senses I added had left 7 older books failing the audit; 15 sentences rewritten, all books clean again.
  Run `node build/audit-book.mjs` on every book after any change to word-families.json.
- 2026-12-23 09:45 UTC: Wave 2 finished (Psalms 24-41 all second-read). verify --strict clean (1054 quotations), one repeat (WEB text at 2:12 / 18:30), 41 psalms render in Chromium (G3 passed). Wave 3 writers next.
- 2026-12-23 14:35 UTC: Wave 3 finished (42-58 all second-read). verify --strict clean (1428 quotations), no thin study, 58 psalms render (G3 passed). check-repeats lists 20 ordinary phrases shared across the book: for the whole-book repetition reader. Wave 4 writers next.
- 2026-12-23 14:55 UTC: Wave 4 finished (59-72 all second-read). verify --strict clean (1742 quotations), no thin study, 72 psalms render (G3 passed), practices searched for risky advice (Psalm 61 fixed by its reviewer; none other). Wave 5 writers next.
- 2026-12-23 19:45 UTC: Wave 5 finished (73-89 all second-read; 73-77 reviewed again after the session cut). Three second senses added (H2490 ‘dance’, H5564 ‘lies’, H6697 ‘edge’).
- 2026-12-23 20:25 UTC: Wave 6 finished (90-106 all second-read; 106 of 150). verify --strict, audits, quotes, refs, words and the render check all pass. More second senses added. Found: build/hebrew.mjs read Isaiah 64-66 one verse out (fixed; Isaiah is not written yet). Wave 7 next.
- 2026-12-24: Wave 7 finished (107-126 but 119, all second-read; 125 of 150). check-all psalms passes. Render check, in a throwaway copy with the source verses standing in for 119: the 125 and the stand-in pass. check-repeats lists 33 ordinary phrases, left for the whole-book repetition reader. The writers’ family requests are answered in the families; 116:3 keeps the ‘cord’ sense, as 18:4-5 do. Lead sample read: the notes on 122:6 and 125:3 and their practices. Next: Psalm 119 (the outline is saved).
- 2026-12-24: Introduction and Final Review written and second-read. Then the repetition read across all 150 (`reviews/repeats.md`), and a second reading of its changes (`reviews/repeats-second.md`, 27 studies corrected). check-all passes on every book. Next: gates G3-G5, then draft PRs for the owner.
- 2026-12-24: Last comparisons: what the introduction and review say about Psalms 145 and 148-150 matches them; one count corrected (חֵסֵד in Psalms 107-145 is 59, not 60). Fixed the clipped number grid on the Psalms page. The book is finished on the branch; on the owner's ‘merge’, copy app/ to POP-WORD-PAGES (G4) and merge.
