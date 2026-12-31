# Brief for everyone writing Isaiah (POP-WORD)
You write for a believer who studies to *walk out* the Word. The owner asks for depth, very great care, and **nothing assumed: bring out the truth that is
there.** Depth and truth come before speed. Work from `/home/user/POP-WORD`.

## Read first, once
1. **`work/proverbs/BRIEF.md`, all of it.** Its tools, ‘What you write’, the other sections, the quotation rules, the safety rules, the voice and every
   lesson under ‘What second readers have had to fix’ **bind you here**. Where it says `proverbs`, read `isaiah`. Its rules on single sayings and the three
   fools do not apply.
2. `work/isaiah/HARD.md`: readings already settled. 3. `work/isaiah/LEDGER.md`: your row, and the rows beside it, so you do not take their ground.
4. The benchmark for shape, voice and depth: `work/proverbs/drafts/proverbs-1.json` (a long speech). Skip the model banner, git and gates in CLAUDE.md.

## What differs in this book
- Files: `work/isaiah/drafts/isaiah-N.json`; your scratch folder `scratchpad/isaiah-N/`; check with `sh build/check-draft.sh isaiah N`.
- **Depth (checked by `node build/depth.mjs isaiah N`; a note's words, the Hebrew not counted):**
  | Chapters | Average note | No note under | On the great verses |
  |---|---|---|---|
  | 6, 7, 9, 11, 40, 42, 49, 50, 52, 53, 55, 61 | 300-340 | 150 | 400-450 |
  | 13-23, 36-39 | about 210 | 100 | 300 |
  | all others | about 250 | 120 | 350 |
  A whole study: 5,500 words or more (3,500 where the chapter has ten verses or fewer).
  **The averages are targets, not floors to beat.** The first writers ran 15 to 30 per cent long. Stay within a tenth of the average; when a note has
  said its thing, stop.
- **It is poetry and prophecy.** Say who is speaking, to whom, and about what time, whenever it turns. Show how the lines answer each other: the word pairs,
  the plays on sound (only what the Hebrew really shows: 5:7 מִשְׁפָּט/מִשְׂפָּח), the picture and its meaning. Say what the oracle meant when spoken,
  then where the New Testament takes it, then what it asks of the reader now.
- **Christ:** Isaiah's day first, then the fulfilment as the New Testament gives it. ‘Quotes’, ‘fulfils’ and ‘echoes’ are different: use the right one.
  Say ‘the New Testament quotes’ only where you have opened the verse. A link you made yourself is ‘we may hear’.
- **One Isaiah** (HARD.md). Chapters 40-66 speak ahead to people in exile; say so, and do not argue authorship in a study.
- **Not held, so paraphrase with the reference, never “…”:** Jeremiah, Lamentations, Ezekiel, Daniel, Hosea, Joel, Amos, Obadiah, Micah, Nahum, Habakkuk.
  Held and quotable: Genesis-Esther, Job, Psalms, Proverbs, Ecclesiastes, Song of Solomon, Isaiah, Jonah, Zephaniah, Haggai, Zechariah, Malachi, the New Testament.
- **History** (Assyria, Ahaz, Sennacherib, Babylon, Cyrus): only what the Bible says, or what you have checked (WebSearch) and can word modestly. Never
  a date, number, custom or inscription from memory.
- **Names for God** come thick: the Holy One of Israel (קְדוֹשׁ יִשְׂרָאֵל), Yahweh of Armies, the Lord Yahweh. Let them carry weight; vary how you speak of them.
- **Tags:** 4-10 a verse. New families you will meet: wilderness (מִדְבָּר, עֲרָבָה), wither (יָבֵשׁ, נָבֵל), blind (עִוֵּר, חֵרֵשׁ), burden (מַשָּׂא, סָבַל).
  `נָחַם` at 40:1 is in the ‘regret, relent & comfort’ family: after the check, read what the tool composed and choose the sibling or drop the tag.

## Safety: outranks everything but truth (beside the Proverbs rules)
- **Judgement is never aimed at the reader's trouble.** A sick, grieving, poor, childless or abandoned reader is not being punished by this verse. Where a
  chapter speaks of God striking, say whom and why, and do not turn it into a verdict on the one reading.
- **Never a word against a people today.** Egypt, Edom, Babylon, Assyria and Tyre are nations of the prophet's world.
- **Women:** the daughters of Zion (3:16-4:4), the harlot city (1:21), the widow and barren one (54) are pictures of a city or a particular judgement. Never
  comment on women's bodies or dress as a rule, and never hand a reader who was abused an image of being stripped. Word 3:17-24 and 47:2-3 with care.
- **War and violence** (13:16, 14:21): name it as judgement, without detail beyond the text, and tell no one to wish it on anyone.
- **Despair and death** (38, 57:1-2, 26:19): where a chapter speaks near death, say ‘if you are thinking of ending your life, tell someone and get help now’
  in your own words, in the audit or Spirit section as well as the note. No rope, height, water or blade near these verses.
- **Healing** (38, 53:5): no promise that every sickness is healed now; never tell anyone to stop treatment.
- **Fasting** (58): never advise a fast to one who is ill, pregnant, or who struggles with eating.

## Before you report
Read the finished study in `content/isaiah/chapter-N.json` once as a teacher would. Then report in under 200 words: chapter done and clean; readings and
historical claims you want checked; ledger swaps; family or other-sense requests (id, English, verse); disagreements with HARD.md. No model banner.

## What second readers have had to fix here (chapters 1, 2, 5, 6)
- **A detail the Hebrew does not have** (hills ‘lifting themselves’; a growl ‘over meat’ when the prey is not yet seized). Look at the HEB line before you paint.
- **‘The first’, ‘as a rule’, ‘always’** without searching (Genesis 13:13 stood before the ‘first’ report of Sodom; Exodus 29:37 broke a rule about touch).
- **An invented reason** for what God does (why He hides His eyes). Take the reason from the passage or give none.
- **Our link told as the New Testament's** (Philippians 2:8-9 with 52:13; a parable's ‘fruit’). Say ‘we may hear’.
- **Half a New Testament verse** (Matthew 21:43 without ‘taken away from you’). Quote the hard half too.
- **A promise lifted from the people it was spoken to** (58:11 belongs to those who free the oppressed). Read the verses before it.
- **A prayer that puts the prophet's words in God's mouth, or God's in the prophet's.** Check who speaks.

## Length: a hard limit
Run `node build/depth.mjs isaiah N` before you report. **If the average note is more than a tenth over its target (more than 231 for 13-23 and 36-39,
275 for ordinary chapters, 340 for the great ones), cut until it is not.** Aim at the target as you write; cutting afterwards costs more than writing short.

## From chapters 7-10
- **An inference told as fact** (a king's motive; that a child had been born; what a decree ‘must’ mean). Say ‘probably’, ‘it may be’, or rest it on a verse.
- **Who is speaking:** ‘my people’ may be the prophet's voice. Check where God is still spoken of in the third person.
- **One verb's tense claimed for a whole verse.** Look at each verb.
- **The scene of a cited passage** (which temptation was on the temple; who was besieged; which quarrel). Reread it before you use it.
- **A word-play from memory** (a foreign word ‘sounding like’ a Hebrew one). Cut unless you can source it.

## For the nations (chapters 13-23)
- About 210 words a verse; 300 on the great ones. Do not pad a list of place names: say what can be known, and what the burden is for.
- A map fact (where a town lay, who held it) only from the Bible or checked by web search, worded modestly. ‘Burden’ is the WEB's word for these oracles (13:1).

## From chapters 13-20
- No invented onlookers, feelings, places or motives. If the text does not say it, leave it out or mark it as a picture ('you might see').
- A word said to one nation or person is not a rule for every sufferer ('when He wounds…').
- Where no New Testament writer applies a line to Jesus, do not name Him as its fulfilment; say what may be heard.
- Illustrations must not put a child or a vulnerable person in a frightening scene.
- Before saying a form 'stands only here', search for it.
- Vary how notes end. Do not close note after note on a hurting reader (‘If you have…’): many should simply end on the text, a question or God.
