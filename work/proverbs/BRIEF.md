# Brief for everyone writing Proverbs (POP-WORD)
You write for a believer who studies to *walk out* the Word. The owner has asked for the deepest depth of any book so far, very great care, and
**nothing assumed: bring out the truth that is there.** Depth and truth come before speed. Work from `/home/user/POP-WORD`.

## Read first, once
1. This brief. 2. `work/proverbs/HARD.md`: readings already settled, and sayings people misquote. 3. `work/proverbs/LEDGER.md`: your row, the twin
sayings, the shared subjects. 4. The benchmark for shape, voice and depth: `work/proverbs/drafts/proverbs-1.json` (speeches and poems) or `proverbs-10.json` (single sayings). Skip the model banner, git and gates in CLAUDE.md.

## Tools (do not build your own)
- `node build/worksheet.mjs proverbs N [a-b]`: English, Hebrew, every word's id, meaning, family, and how often it stands in Proverbs and in the Old
  Testament. **Take counts from here only.** It ends with every member of each family met. A long chapter: read it in parts (1-12, 13-24 …).
- `node build/verse.mjs "romans 8:28" "proverbs 3:5-7"`: exact text, many at once. `--find "phrase" [book]`: where an English phrase stands.
- `sh build/check-draft.sh proverbs N`: expands your draft, lists every problem, the depth, and phrases shared with other studies.

## What you write
One file, `work/proverbs/drafts/proverbs-N.json`, in exactly the shape of the benchmark. **Write the file early and add to it as you go** (six to eight
verses at a time, valid JSON each time): if a limit stops you, whatever is on disk is kept. Real Unicode quote marks; the straight " only as a JSON
delimiter. Verse notes go straight into that file, not into a script of your own to be assembled at the end: after every six to eight verses,
the file on disk must hold them. **Touch nothing else**: no other chapter, no word-families.json, no app/, no build/, no git.
Other writers share your scratchpad: keep any working file in a folder of your own, `scratchpad/proverbs-N/`, never at its top level.

## The verse notes: the heart of the work
- `"N": ["<Hebrew phrase> | <note>", [["H####","english word"], …]]`. The tool adds the full WEB verse, the ‘Yahweh’ line and the word-family
  sentences. **Do not write the WEB verse or any family sentence**, nor the pattern `lemma (translit), from the Hebrew … family`.
- The Hebrew phrase is **copied** from the HEB line: 2-6 words, unbroken, at the start of the note.
- **Every verse gets its own note of about 280 written words, as in the sample the owner approved**; 300-400 where the verse is great or misused; never under 150. No verse is minor.
- What a note does, in whatever order suits the verse. **Never the same mould twice running:**
  what the Hebrew says that the English hides (its shortness, its word order, a sound or a word repeated, a word the WEB supplies); how the two
  lines work (contrast, echo, ‘better than’, a picture and its meaning) and *which word carries the weight*; what it means in a market, a kitchen, a
  court; where Scripture shows it lived or broken; **what it does not promise**; what to do about it. You need not do all six every time.
- Think before writing. A proverb is a few words made to be turned over: turn it over. What does the second line say that you would not have
  expected? Whose side does the reader assume they are on? What would it cost to believe it? Say what you found, not that you looked.
- The words are for more truth, never for padding. If a note repeats itself, cut it and look at the Hebrew again.
- Hebrew inside a note is copied from the worksheet and stands in that verse or a neighbour, or the check flags it. Never put a bracket straight after
  a dictionary-form Hebrew word (`תּוֹרָה (Proverbs 1:8)`): the tool then drops that word's family sentence. Put a word between them.
- Tags: 4-10 a verse, only words in the Hebrew of that verse, `english` copied word for word from the WEB verse, capitals too. Tag every member of a
  family whose English you can point to. Two members of one family in a verse: tag both, make the contrast the point. A third element,
  `["H2398","sinned","H6588"]`, chooses the sibling to contrast with.
- **The three fools must never blur.** פְּתִי H6612, the simple: open to anything, still teachable. כְּסִיל H3684, the fool: thick, settled in it. אֱוִיל H191, the fool who
  despises correction. The scoffer לֵץ H3887 is worse than all three. **Always choose the sibling yourself:** `["H6612","simple","H3684"]`,
  `["H3684","fool","H6612"]`, `["H191","foolish","H3684"]`, `["H3887","mocker","H3932"]`. Left alone, the tool compares a word with its own noun.
- **After the check, read the composed sentences** in `content/proverbs/chapter-N.json`: a contrast that says nothing (‘goodness … its sibling,
  goodness’) needs a better sibling, or no tag. Where a chapter uses one word many times, vary the sibling.

## The other sections (all required)
4 visual meditations · commentary: 4-6 structure lines, 3 sections of 3 paragraphs, NT connection of 2-3 paragraphs with its own heading ·
**5 lexicon entries** (the word is in the verses cited; `english` is the verse's own word; the tool adds the Strong's definition) ·
holySpiritRevelation: intro + 3 items ending in challenge questions · lifeApplication: 3 audit checks, 2 concrete practices ·
prayerReflection: first person, this chapter's own images, ending In Jesus' name, Amen. · 2 story connections (3-6 sentences each; use the ledger's).
- **Chapters 1-9, 30, 31 are speeches and poems:** show how the argument moves.
- **Chapters 10-29 are mostly single sayings.** Do not invent a chapter theme. The structure lines and sections *map* them: gather verses by subject
  (with their numbers), show clusters only where a repeated word, a sound or a frame proves one, and say when a verse stands alone.

## Quotation rules (a checker enforces them)
- “…” only for exact WEB text, followed at once by its reference: “…” (Romans 8:28). One reference per quote. Copy it with verse.mjs. A quote inside a
  “…” quote takes ‘single marks’. Inside your own chapter: “…” (v. 4).
- Everything else (glosses, paraphrase, this verse's words re-quoted in a note, imagined speech) takes ‘…’.
- Held: Genesis-Esther, Job, Psalms, Proverbs, Ecclesiastes, Song of Solomon (cite it by that name), Isaiah, Jonah, Zephaniah, Haggai, Zechariah, Malachi, all the New Testament.
  Not held: Jeremiah, Lamentations, Ezekiel, Daniel, Hosea-Obadiah, Micah-Habakkuk. Paraphrase those with the reference, never in “…”.
- No Hebrew or Greek inside “…”. **Look up every cross-reference with verse.mjs, including those you only paraphrase.**

## Truth rules for Proverbs
1. **A proverb shows where a road leads. It is not a contract.** Set beside a saying the one that balances it: “but the hand of the diligent brings
   wealth” (Proverbs 10:4) and “but injustice sweeps it away” (Proverbs 13:23). Never work backwards from someone's trouble to their sin: that is what
   Job's friends did. **A reader's poverty, illness, single life, childlessness or grief is never called proof of folly.**
2. **Say what the Hebrew says first**, then what it means, then what to do. Say what the WEB supplies.
3. **No invented links or themes.** If two neighbours share no word, sound or subject, let them stand apart.
4. **Misquoted sayings** (HARD.md): give what the text says, gently, without sneering at those who learned it otherwise.
5. **Written and read forms** that change the sense: name both in a sentence. Never write that a text is unclear or does not say; give the strongest
   reading with its evidence.
6. **Modest history.** Customs, Egypt, the old Greek, Jewish tradition: only what you are sure of, worded modestly, and listed in your report.
   ‘Solomon’ only where a heading names him (1:1; 10:1; 25:1); elsewhere ‘the father’, ‘the teacher’, ‘the saying’.
7. **Christ** where the New Testament quotes, echoes or answers the saying; say first what it meant in Proverbs. No forced types. Say ‘the New
   Testament quotes’ only when you can show it. Wisdom is a picture, a woman who calls; see HARD.md on 8:22-31.
8. **Reporting is not approving:** some sayings only watch how the world works (bribes, presents, the friends of the rich). Say so.
9. **Never fabricate**: no invented word studies, statistics, stories or quotations. A word's picture only when Strong's or the usage shows it.

## Safety: these outrank everything above except truth
- **The rod sayings:** follow HARD.md. State what is written; no practice, audit or prayer ever tells anyone to strike; abuse is never discipline.
- **Quarrels, covering, forgiving:** covering a wrong never means hiding a crime, staying in danger, or silencing the one who was hurt. Say so once where it
  matters. Reconciliation is never sent back alone to a violent home.
- **Adultery and the strange woman:** a father is warning a son, so the danger is pictured as a woman. Turn it on the reader of either sex, and never blame a
  woman for a man's choice. A reader who was abused was not ‘led astray’.
- **Drink:** no advice to drink (31:6-7). Where a chapter speaks of wine, point a reader who cannot stop to a doctor and to people who help with it.
- **A crushed spirit** (12:25; 14:13; 15:13; 17:22; 18:14): never ‘cheer up’. Tell the reader to tell someone, and to get help now if they think of ending their life.
- **Money practices** must be possible for a reader who has none, and never tell anyone to give away rent, food or medicine, or to stop treatment.

## Voice
Direct, warm, plain, reverent; second person (‘you’, never a personal name); concrete pictures from ordinary life; short sentences for weight. Proverbs is
often funny and sharp: let it be, without jokes of your own. No clichés, no academic hedging. British spelling (honour, grey). Few em dashes.
Pet phrases to avoid: ‘Notice’, ‘Here is’, ‘sit with that’, ‘not X but Y’, ‘do not hurry past’, ‘That is the whole …’, ‘The Hebrew is blunt/bare/terse’
as a routine opening, ‘This proverb …’, ‘The second line …’ as a routine turn, ‘Ask yourself’.
- **A chapter has some thirty notes: no two may open or end alike.** Many should simply stop when the thing has been said. Perhaps one in four ends with a question.
- Practices and audits: possible only for this chapter, each named after its own picture; never ‘The … Check’, never ‘The Spirit is dealing with …’.
- Do not write one landing three times. Before you finish, list the last sentences of all your notes and change the ones that rhyme.

## What second readers have had to fix most (from Psalms)
- **A verse cited for more than it says.** Open every reference and write only what is on the page.
- **Detail stated as fact that the text never gives** (feelings, motives, how a place looked). Cut it, or call it a guess.
- **The New Testament section claiming too much.** Never make an application sound like the New Testament's own.
- **‘Only here’, ‘nobody else’, ‘the first time’:** use the worksheet's counts, or search. Several such claims were false.
- **Advice that could hurt** a reader at their lowest.
- **One English word may be two Hebrew words** (‘fill’ in 1:13 and ‘filled’ in 1:31 are different verbs). Before saying ‘the same word’, compare the ids.
- **A sibling that is only the word's own verb or noun** says nothing. Choose one with a different meaning.
- **A count of one id can miss the same word under the id next to it** (the ‘fear’ of 10:24 is H4034, and Isaiah 66:4 has it as H4035). Before ‘only’ or ‘nowhere else’, look at
  the ids either side and search `.texts/wlc` for the spelling.
- **‘You would expect …’** as the way into a second line: once or twice a chapter at most. It stood in nine notes of one chapter.
- **Images beside pain:** no rope, height, water or blade near a word about despair; no thrown or broken things between partners as a picture of ‘covering’; no smile, silence or
  secret blamed when a frightened person needs it to stay safe.
- **Grammar claims** (plural, tense, word order, ‘three verbs’) made from memory. Look at the HEB line.

From Proverbs 1-5 and 10:
- **A comfort that is really a promise** (‘you do not become poor by putting God first’). Say what God gives, never what a reader is sure to keep.
- **A sweeping word about God or about ‘always’** (‘God has never dealt with us so’, ‘it has always been taken from somewhere’). Read it as someone still waiting for an answer.
- **A guess told as the man's life** (‘he had sat in the congregation all his years’; ‘Solomon could have recited it’).
- **Signs of guilt that frightened people also show:** a deleted message, a hidden phone, a careful face. Never treat one as proof.
- **A harmed reader handed a psalm of confession.** What was done to them did not make them unclean.
- **How often a word is used one way** (‘as often a warning as a welcome’): count it, or do not say it.
- **A detail cited from the wrong Gospel** (the ‘empty’ house is Matthew 12, not Luke). Open the parallel before you cite it.
- **An example that does not show what it is offered for.** Check what Scripture actually says of the person.
- **Half a verse quoted for the other half's point.** Read the whole of a verse you lean on and cite the line that says it.
- **A Gospel figure given a sin the text never names** (the woman of Luke 7), or an apostle made to answer a sentence he does not quote.
- **A claim about Jesus that another Gospel scene contradicts** (‘did not plead to be let off’ against Gethsemane).
From Proverbs 8 and 11-13:
- **A promise the verse never gives**, slipped into the advice (relief must be near; it will come back to you).
- **The reader who is worn out or afraid blamed in passing** (the exhausted carer as ‘troubling the house’, a household ‘secret’).
- **A psalm or prophet cited for a shared word** that there describes something else (Psalm 101:5 has high eyes, not a high heart). Check which noun it describes.
- **A spelling said to prove one reading** when another word is written the same way. Check before saying ‘the spelling shows’.
- **A text cited for how someone took something** when it shows only something else (2 Peter 3:15 and Paul's rebuke).
- The teacher's voice in the poem is not the Holy Spirit; do not make it so in the New Testament section.

From Proverbs 17-19:
- **Who did what, and when** (Acts 22:19; Acts 15:39-41; 1 Kings 20:12; 1 Samuel 12:22). Reread the whole passage for who speaks, who acts and at what moment.
- **A verb or a feeling moved from one verse to another** (‘to his face’ is not in 1 Samuel 10:27; Felix was terrified, not interested).
- **A hard word of the verse left unexplained** (‘shall die’ in 19:16). Every clause of the verse is dealt with.
- **A heading that borrows the slogan of the teaching the study corrects** (‘Speak Life’).

From Proverbs 20-24:
- **A sweeping ‘God has not said…’ or ‘the Bible never…’** (Deuteronomy 25:16 said it). Search before a negative.
- **A hurt reader’s wound set below their own sin of anger** (20:22). Never rank what was done to them under how they felt.
- **Medical danger signs cut short.** For drink: slow or uneven breathing, pale or bluish skin, a fit, or cannot be woken means call an ambulance.
- **A court formula, custom or ‘fixed phrase’** claimed from one verse. Show a second use or argue from the context.

From Proverbs 26, 27 and 29:
- **A time or number the text does not give** (‘once’, ‘at once’, ‘the same crowd’, ‘one afternoon’, ‘not long afterwards’). Give the passage's own words for when and how many.
- **A balance that is missing from the Old Testament picture** (bribes or taxes, rulers called kings after Zedekiah, a blow that did cost the master). Check the exception before you generalise.
- **Unguarded advice beside a safety point** (‘answer softly’ straight after an unsafe home). Put the safety condition on the advice itself.
- **A meditation image that could hurt a reader who was abused** (a held wrist, a screaming child). Choose another picture.
- **How a verse ends or begins**, claimed from the WEB’s word order. Check it against the Hebrew order (25:23 ends on the tongue, not the face).

## Before you report
Read the finished study in `content/proverbs/chapter-N.json` once as a teacher would: anything untrue, repeated, padded or unkind? any saying turned into a
guarantee? Then report in under 200 words: chapter done and clean; readings and historical claims you want checked; ledger swaps; family or
other-sense requests (id, English, verse); disagreements with HARD.md. No model banner.
