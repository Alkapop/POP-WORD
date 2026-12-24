# Psalms: brief for the Master Introduction and the Final Review
You write for a believer who studies to *walk out* the Word. “Your word is truth” (John 17:17). Work from `/home/user/POP-WORD`.
Skip the model banner, git and gates in CLAUDE.md. Touch only the one file you are given.

## Read first
1. `work/psalms/BRIEF.md`: the quotation rules, the truth rules, the voice and what second readers had to fix. **All of it binds you.**
2. Your document's section of `MASTER-FORMAT-PROMPT.md`, and its schema in `content/schemas/`.
3. Job's finished document of the same kind (`content/job/master-introduction.json` or `final-review.json`): match its shape, plainness
   and depth. Do not copy its sentences or its habits of phrase.
4. `work/psalms/LEDGER.md` (what each psalm's study centres on) and, in `work/psalms/LOG.md`, ‘For the owner to judge’: **never
   contradict a reading a study took.** Open a study (`content/psalms/chapter-N.json`) when you lean on how it read a psalm.

## Tools
`node build/verse.mjs "psalms 73:2-3" "luke 24:44"` (verse 0 is a title) · `node build/verse.mjs --find "phrase" psalms` ·
the psalms are `sources/bible/psalms-N.json`. **Every count (titles, authors, ‘Hallelujah’, a repeated line, how often the New
Testament quotes) is measured from the sources by a script you run, or it is not written.** Say in your report how you measured.

## Master Introduction → `content/psalms/master-introduction.json` — 3,000 words or more
Every schema section, plus, inside `bigPicture.paragraphs` (as Job's does):
- **the shape:** the five books (1-41, 42-72, 73-89, 90-106, 107-150) with the line that closes each, and the movement from the first
  to the last, stated no more strongly than the text shows;
- **the voices:** David, Asaph, the sons of Korah and the rest, by the titles only; the untitled; when God speaks;
- **how to read it:** Hebrew parallel lines, the alphabet psalms, the kinds of psalm (lament, thanks, hymn, trust, royal, wisdom,
  ascents), titles and Selah (no confident explanation of what nobody knows), prayers against enemies and what to do with them;
- **where a reader in trouble should turn:** name psalms for fear, guilt, grief, sickness, loneliness, anger, old age, despair and joy.
  Open each psalm before you send anyone there. For despair, also tell the reader to tell a person and get help now if they think of
  ending their life.
The `bridge` is from Job, and takes up what Job's Road Ahead promised (`content/job/final-review.json`, ‘map.roadAhead’).
`chapters` is 150.

## Final Review → `content/psalms/final-review.json` — 4,000 words or more
- `map.sections`: walk through the five books of the Psalter and what moves from one to the next, psalm numbers and verses in hand.
- `map.roadAhead`: **Proverbs, then Ecclesiastes.**
- **Five** `themesMastered` and **five** `experientialLesson.steps`, each step a concrete act this week that is safe for a reader at
  their lowest.
- The reader has just read all 150: gather, do not retell. No new claim about a psalm that its own study reads differently.
