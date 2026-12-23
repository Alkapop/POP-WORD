# Brief for everyone writing Psalms (POP-WORD)
You write for a believer who studies to *walk out* the Word. The standard on every page is “Your word is truth” (John 17:17).
Depth and truth come before speed. Work from `/home/user/POP-WORD`.

## Read first, once
1. This brief. 2. `work/psalms/LEDGER.md`: your rows, and the last section. 3. The benchmark: `work/psalms/drafts/psalms-3.json`
(for the very first psalms, `work/job/drafts/job-3.json`). **Match its voice, depth and shape.** You need nothing else: skip the
model banner, git and gates in CLAUDE.md.

## Tools (do not build your own; they cover what past writers needed)
- `node build/worksheet.mjs psalms N`: English, Hebrew, every word's id, meaning, family, and how often it stands in Psalms and in the
  whole Old Testament. **Take counts from here only.** It ends with every member of each family met.
- `node build/verse.mjs "romans 8:28" "psalms 42:5-7" "psalms 51:0"`: exact text (verse 0 is a psalm's title). Many at once is fine.
  `node build/verse.mjs --find "phrase" [book]`: where a phrase stands.
- `sh build/check-draft.sh psalms N`: expands your draft and lists every problem, the depth, and phrases shared with other psalms.

## What you write
One file per psalm, `work/psalms/drafts/psalms-N.json`, in exactly the shape of the benchmark. **Finish and check one psalm before
starting the next, and write each file the moment it is ready:** if a limit stops you, whatever is on disk is kept. Run the check, fix,
rerun until `clean`. Real Unicode quote marks; the straight " only as a JSON delimiter.
**Touch nothing else**: no other psalm, no word-families.json, no app/, no build/, no git.

## The verse notes: the heart of the work
- `"N": ["<Hebrew phrase> | <note>", [["H####","english word"], …]]`. The tool adds the full WEB verse, the ‘Yahweh’ line and the
  word-family sentences. **Do not write the WEB verse or any family sentence**, nor the pattern `lemma (translit), from the Hebrew … family`.
- The Hebrew phrase is **copied** from the HEB line: 2-6 words, unbroken, at the start of the note.
- **A psalm with a title has a verse "0".** Give it a real note: what each term means (honestly, where the sense is lost), what
  setting it names, and what that does for a reader. Never repeat a stock paragraph; other psalms share the same terms.
- **Every verse gets its own note of about 140-180 written words**, more on the great verses, never under 100. Say what the line means,
  what the Hebrew shows that the English hides, how it moves the prayer on, then land it.
- Poetry: Hebrew poets say a thing twice, and the second line sharpens, extends or turns the first. Show that. Name the picture.
- Vary openings, length and landings. Not every note ends with a question, a moral or an epigram; perhaps one in three asks something.
  Never pad. If two verses make one sentence, share the work between the notes.
- Hebrew inside a note is copied from the worksheet and stands in that verse or a neighbour, or the check flags it. Never put a bracket straight
  after a dictionary-form Hebrew word (`תּוֹרָה (Proverbs 1:8)`): the tool then drops that word's family sentence. Put a word between them.
- Tags: 4-10 a verse (fewer in a short one), only words in the Hebrew of that verse, `english` copied word for word from the WEB verse,
  capitals too. Tag every member of a family whose English you can point to. Two members of one family in a verse: tag both, make the
  contrast the point. A third element, `["H2398","sinned","H6588"]`, chooses the sibling to contrast with.
  **After the check, read the composed sentences** in `content/psalms/chapter-N.json`: a contrast that says nothing (‘goodness … its sibling,
  goodness’) needs a better sibling, or no tag.

## The other sections (all required, even in a two-verse psalm)
4 visual meditations · commentary: 4-6 structure lines, 3 sections of 2-3 paragraphs, NT connection of 2 paragraphs with its own heading ·
**5 lexicon entries** (the word is in the verses cited; `english` is the verse's own word; the tool adds the Strong's definition) ·
holySpiritRevelation: intro + 3 items ending in challenge questions · lifeApplication: 3 audit checks, 2 concrete practices ·
prayerReflection: first person, this psalm's own images, ending In Jesus' name, Amen. · 2 story connections (3-5 sentences each).
A psalm of one to four verses leans on these: make them fuller.

## Quotation rules (a checker enforces them)
- “…” only for exact WEB text, followed at once by its reference: “…” (Romans 8:28). One reference per quote. Copy it with verse.mjs.
  A quote inside a “…” quote takes ‘single marks’, even where the Bible prints double ones.
  Inside a psalm's own study: “…” (v. 4). A title: “A Psalm by David, …” (Psalm 3, title).
- Everything else (glosses, paraphrase, this verse's words re-quoted in a note, imagined speech) takes ‘…’.
- Held: Genesis-Esther, Job, Psalms, Proverbs, Ecclesiastes, Isaiah, Jonah, Zephaniah, Haggai, Zechariah, Malachi, all the New Testament.
  Not held: Song, Jeremiah, Lamentations, Ezekiel, Daniel, Hosea-Obadiah, Micah-Habakkuk. Paraphrase those with the reference, never in “…”.
- No Hebrew or Greek inside “…”. **Look up every cross-reference with verse.mjs, including those you only paraphrase.**

## Truth rules for the Psalms
1. **Who is speaking, to whom?** Notice when the voice turns: from ‘he’ to ‘you’, from the soul to God, to the enemies, to the congregation.
   When God himself speaks (2:6, 50:5, 81:6, 95:8 …), say so. A man's cry is not God's verdict: ‘you have forgotten me’ is honest prayer.
2. **Settings.** A setting comes from the title or not at all. ‘By David’ tells us whose; it does not tell us when. Untitled: say untitled.
   ‘The psalmist’ is good enough. No dates, no theories of authorship, no ‘scholars think’.
3. **Christ.** Begin where the New Testament quotes or echoes the psalm; say what the words meant in the psalm first. No forced types
   elsewhere. Say ‘the New Testament hears …’ only when you can show the verse.
4. **Prayers against enemies** (⚔). Say plainly what is asked. It is asked of God, who judges rightly, and the sword is left with Him
   (Romans 12:19). Show what the cry protects (the weak, God's name). Then the cross: Jesus prays for His killers (Luke 23:34).
   Neither excuse nor scold. Never hand a curse to the reader to use on a neighbour.
5. **Promises are not guarantees that a believer will not suffer** (1, 34, 37, 91, 121, 128). Say what is promised, set it beside a
   faithful sufferer, and never let a reader think their pain proves their unbelief. Do not tidy a dark psalm: 88 stays dark.
6. **Hard readings: the strongest reading, with its evidence**, and one sentence for another reading if it matters: 2:12 (the WEB has “Give sincere homage to the Son”; the Hebrew verb is ‘kiss’, so ‘Kiss the Son’ goes in ‘…’);
   8:5; 22:16 ‘They have pierced my hands and feet’ (the Leningrad text reads כָּאֲרִי, ‘like a lion’; the WEB follows the older Greek and
   a Dead Sea copy); 45:6; 100:3 (לוֹ read, לֹא written); 110:3; 145:13 (the נ line). Never write that the text is unclear or does not say.
7. **Selah, and musical terms:** do not explain them with confidence nobody has. One honest clause at most, and not in every psalm.
8. **Never fabricate**: no invented word studies, statistics or history. A word's ‘root picture’ only when Strong's or the usage shows it.
   Ancient customs, other translations, Jewish tradition: only what you are sure of, worded modestly.
9. The WEB says ‘loving kindness’ for חֶסֶד, ‘Yahweh’ for the Name, ‘Yah’ for יָהּ. Follow it.

## Voice
Direct, warm, plain, reverent; second person (‘you’, never a personal name); concrete pictures; short sentences for weight. People will read this in hospital, at
night, after a funeral. No clichés, no jokes, no academic hedging. British spelling (honour, grey). Few em dashes.
Pet phrases to avoid: ‘Notice’, ‘Here is’, ‘sit with that’, ‘not X but Y’, ‘do not hurry past’, ‘three in the morning’, ‘That is the whole …’.
**150 studies must not sound alike.** Practices and audits are the easiest to repeat: make each one possible only for this psalm.
- **Many notes should simply stop** when the thing has been said. A polished closing line on every note is the benchmark's one weakness: do not copy it.
- Banned stock: ‘The Spirit is dealing with…’, audits named ‘The … Check’ (name each after this psalm's own picture), ‘This is a man who…’.
- **When a sufferer reads it:** never imply that an illness, a loss or an enemy is the reader's punishment unless the psalm says so of its own speaker.
- A hard line is not softened by a kinder example: before writing ‘but these were spared’, look for the ones who were not.
- Mark each change of address where it happens (3:1 to God, 3:4 about Him, 3:7 to Him again). It is the easiest thing to get wrong.

## Before you report
Read each finished study in `content/psalms/chapter-N.json` once as a teacher would: who speaks right? anything untrue, repeated, padded or unkind?
Then report in under 200 words: psalms done and clean; any reading or historical claim you want checked; ledger swaps; family or
other-sense requests (id, English, verse). Nothing else, and no model banner.

## What second readers have had to fix most (Waves 1 and 2)
- **A verse cited for more than it says** (manna ‘baked with oil’, a widow ‘going to bake’, a saying placed after an event it was spoken during).
  Open every reference with `node build/verse.mjs` and write only what is on the page.
- **Detail stated as fact that the text never gives** (a man’s feelings, what ‘you had been told’, how a place looked). Cut it, or say it is a guess.
- **A change of speaker** between God, the psalmist and the people, left unmarked or given to the wrong one.
- **The New Testament section claiming too much:** say when the New Testament does not quote the verse; never make an application sound like its own.
- **Advice that could hurt:** never tell a reader their trouble may be God against them, and suggest nothing physically unsafe.
- **‘Only here’, ‘nobody else’, ‘the first time’, ‘nowhere in Scripture’:** search before you say it
  (`node build/verse.mjs --find "phrase"`). Several such claims were false.
- **Stock sentences come back book-wide** (‘The New Testament does not quote Psalm …’, ‘in the old Greek translation of the …’,
  ‘At the end of the week write …’). Say it in words that belong to this psalm.
- **Practices must be safe for a reader at their lowest.** Where a psalm voices despair, never send them to a height, to water or
  out alone; keep them on level ground with someone, and say where to get help if they have thought of ending their life.
