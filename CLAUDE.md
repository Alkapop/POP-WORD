# POP-WORD — working notes for every session

POP-WORD is an offline Bible study app. This repo is where development happens.
**Alkapop/POP-WORD-PAGES** is the live GitHub Pages site (served from `master`): it gets a
copy of `app/` after every change here.
**Design, code and content craft guide:** `../POP-WORD-PAGES/CLAUDE.md` (palette, fonts, spacing,
breakpoints, A−/A+ scaling, JS/CSS conventions, lexicon shape). Read it before touching `app/`.

## Writing a book
- Follow `MASTER-FORMAT-PROMPT.md` exactly: Master Introduction, **every** chapter, Final
  Masterclass Review. Each introduction bridges from the previous book's Road Ahead.
- Content lives in `content/<book>/` (`master-introduction.json`, `chapter-N.json`,
  `final-review.json`). Chapters are usually drafted compactly and expanded with
  `node build/expand-draft.mjs <bookId> "<Book Name>" <draft.json>`.
  - In an OT draft, write each verse note as `"<Hebrew phrase> | <note>"`. `build/notes.mjs` then
    composes the house style: the Hebrew phrase, then “the WEB verse”, then the Yahweh lead-in,
    the note, and one family clause per tagged family member. It also puts the Strong's definition
    in front of each Hebrew lexicon insight.
  - Then run `node build/audit-book.mjs <bookId>`. It checks English-in-verse, the family audit,
    the Strong's definition, note shape and Cyrillic, and exits 1 on any failure; `kin` is only advice.
  - The family clause pairs each word with a sibling: the same root if one exists (אִשָּׁה→אִישׁ),
    never itself. To choose the sibling, give the tag a third element, `["H8435","generations","H1755"]`,
    or a lexicon entry `"vs": "H1755"`.
  - A member whose id also carries an unrelated sense (חָלַל ‘began’ vs ‘profane’) has
    `"other": {"en": [...], "gloss": "..."}` in `word-families.json`; a tag whose English starts with one of
    those words gets an "other sense" clause instead of a false family contrast. A member with several such senses
    takes a list; `"not"` words the family meaning to set aside when the member's own gloss would not read well.
    G1 validates the field.
  - The audit also fails `selfsib` (a word contrasted with itself) and `homonym` (an other-sense tag given
    the family contrast), and advises on `hedge`: a hard passage gets the strongest textual reading with its
    evidence ('Ner named his son Kish…' with the verses), never 'the text does not settle it'.
- Scripture is the exact WEB text from `sources/bible/<book>-<ch>.json`.

## Depth from Job onward (the owner's standing instruction)
These books are critical: depth and quality come before speed. Job is the yardstick, counted in English words:
- **Chapter study:** about 7,000, with verse notes of about 180 (short chapters come out nearer 4,000).
- **Master Introduction:** 2,500 or more. Besides the format's sections: the book's shape, its voices, how to read
  it, and where a reader in trouble should turn.
- **Final Review:** 3,500 or more, with the map walking through the argument, five themes and five steps.
- **Every document gets a second reader** who did not write it, introductions and reviews included.
Depth means more that is true and useful, never padding. Say what was measured and checked.

## A book in progress: how to continue
When the owner says ‘continue Psalms’ (or any book with a `work/<book>/` folder): read `work/<book>/LOG.md`, run
`node build/book-status.mjs <book>`, and do what it prints. The folder holds the briefs, the ledger, every draft and every review, so
nothing depends on memory or on temporary files. Drafts are the source: correct the draft, then `sh build/check-draft.sh <book> <chapter>`.
Run `sh work/autosave.sh <book> &` while agents write. Launch 4 to 6 writers at a time, then their reviewers, so that a limit stops little.
- `node build/worksheet.mjs <book> <ch>`: Hebrew beside English with ids, families and counts · `node build/verse.mjs "job 1:1"`: exact WEB
  text (`--find "phrase"`) · `node build/depth.mjs <book>` · `node build/check-repeats.mjs <book>`: the same phrase in two studies.
- **Psalms:** a title is verse 0, quoted as (Psalm 3, title). The app says ‘Psalm 23’, never ‘Psalms Chapter 23’ (`POP.unit`, `POP.place`).

## Quotation rules (the verifier enforces them)
- Double quotes “…” are only for **exact WEB text**, each followed by its own reference
  `(Book C:V)` or `(C:V)` / `(v. N)`. Split combined references (“Ephesians 2:1, 5” → two quotes).
- Paraphrases, glosses and prompts use single quotes ‘…’. No Greek or Hebrew inside “…”.
- A quote inside a “…” quote takes ‘single marks’, never ““ or ””. `embedVerse` in `build/notes.mjs` does this for
  a verse, and `check-quotes.mjs` fails on a doubled or unmatched mark.
- Only quote books that exist in `sources/bible/`; otherwise paraphrase in single quotes.

## Word families — always say WHICH original word
English hides several original words behind one word: power (δύναμις, ἐνέργεια, κράτος,
ἰσχύς, ἐξουσία, ἀρχή), time (χρόνος, καιρός, ὥρα, αἰών, ἡμέρα), love (ἀγαπάω, φιλέω…),
signs & wonders, godliness, know, word, life, new, another, world, servant, work, sin, evil,
pray, good,
see, appear / reveal, rise, sleep, sober / self-control, image / form, pattern / shadow, rest,
perfect / complete, hold fast, offering, author, discipline,
test / temptation, endurance / patience, gift, wisdom, humble / meek, resist, sick / heal, mercy / compassion,
born / birth, redeem / ransom, suffer, darkness, children,
witness / testimony, crown, book / scroll, lamb, wrath / anger, sword, judge / judgement, holy,
and the Hebrew families (names of God, create, image, earth, bless, sin, evil, love, power, time, life, spirit, rest,
holy, work, servant, fear, anger, kill, keep, judge, law, oath & covenant, witness, praise, mourn, gather, salvation, redeem,
tribe, harden, sign, glory, priest, atone, dwell & tabernacle, ark, veil, garment, offering, burn, idol, firstborn, enemy,
afflict & oppress, good, laugh, willing, near, accept, anoint, steal & rob, vow, naked & uncover, free & liberty,
discipline, tithe, count & visit, separate & Nazirite, camp & journey, prophet, humble, vision & dream, spy,
rebel, gift, rock, avenge, refuge, hear, heart, teach & learn, choose, cling, circumcise, rain, hide, riddle, sleep & waking, return & turn, bitter, ask, exalt, despise, news, forsake, small, reproach, vain, fool, wait, spoil, bow & worship, relent, see, war, break, lame, devise, weary, sprout & branch, tear and more).
The list is `sources/word-families.json`.
- Tag the word with its Strong's id and the exact English it renders (`english`).
  `english` must appear word for word in the WEB verse (no glosses like ‘set / place’).
- The verse's understanding note names which word it is and how it differs from its siblings.
- A verse with two or more members of one family: tag them all and make the contrast the point.
- Meet a new English word that hides several originals? Add a family to
  `sources/word-families.json` (the build validates ids and anchor verses).
- In the app, tapping a word shows the verse with the word highlighted, its family (with
  anchor verses), and every place it is tagged across the site, with how it was translated.

## Aramaic (Ezra 4:8–6:18, 7:12–26; parts of Daniel)
- An Aramaic word is always called Aramaic. It belongs to an **Aramaic family** (`lang: "Aramaic"`,
  ids `…-aramaic`), never a Hebrew one. A member with a true Hebrew cousin names it:
  `"cousin": {"strongs": "H4428", "gloss": "a king"}`. Read both entries before adding one; a same-looking
  root with another meaning (שְׁכַח ‘find’ / שָׁכַח ‘forget’) is no cousin, so say that in the sense.
- The composer writes ‘…, from the Aramaic rule family: king; …; its Hebrew cousin is מֶלֶךְ, a king’. The app
  labels the word, the lexicon heading and the family from the dictionary (`isAramaic` in `build/notes.mjs`).

## How the app loads (keep it fast)
- `node build/build-data.mjs` validates the content, then `build/emit-app.mjs` writes small on-demand files:
  `app/data/catalog.js` (finished books, titles, file versions), `app/data/books/<id>/<key>.js` (one study
  each), `app/data/lexicon/*` and `app/data/conc/*` (Strong's and concordance shards), `app/data/search/*`
  (words, verses, study notes), stamps `?v=` hashes into `app/index.html` and writes `app/sw.js`.
- A finished book appears automatically (no `index.html` script tag to add). Never load data in
  `index.html` directly; the page fetches what it needs through `app/js/loader.js`.
- Search (`app/js/search.js`), home filters / Go-to picker / offline save (`app/js/nav.js`) and the
  service worker (`build/sw-template.js`) read the catalog, so new books are searchable at once.
- Music: `app/js/music.js` is the built-in flute track (an original melody over a pad); `app/js/songs.js` decides what plays and holds the panel for the
  reader's own song files (IndexedDB, never uploaded). The Old Testament scroll is `app/js/scroll.js`.

## Lessons from the 2026-12-22 clean-up — follow these when writing a book
Every one of these went wrong in published books. `sh build/check-all.sh` now catches them; run it after each
batch of chapters, not only at the end.
- **Tag only words that are in that verse.** Look at the Hebrew or Greek of the verse itself, not the English and
  not memory. A word the WEB supplies (‘it is’, ‘thing’) gets no tag.
- **New Testament Greek is the Byzantine text**, which the WEB follows. Opening phrases, tags and word studies
  come from it; a reading from other manuscripts is mentioned as such (‘others read …’).
- **“…” means exact WEB, nothing else.** Glosses, paraphrases, questions, fill-in-the-blank prompts and ‘what it
  does not say’ phrases take ‘single quotes’. Never put a Greek or Hebrew insertion inside a “…” quote.
- **A word study’s `english` is the verse’s own word** (a short gloss may follow in brackets), its word is the one
  in the verses it lists, and a related form is said to be one: ‘v. 2 (the noun in v. 8)’.
- **Every note opens with the original phrase copied from the source text**, then the WEB verse (whole, or in exact
  pieces), then the commentary. Every Hebrew lexicon insight opens with the Strong’s definition.
- **Copy, never retype, any Greek or Hebrew phrase** you go on to translate, anywhere in a note: word order, case
  endings and small words differ from what memory gives.
- **Look before saying something about the text** (‘the WEB breaks off here’, ‘the last word is …’, ‘plural’).
  Both such claims found in Malachi were wrong.
- **No shrugging** at a hard passage, and no claim without a verse.
- **Exceptions are written down**, with the reason, in `build/check-words-keep.json`. Never silence a check.
- **What no check can do:** judge the commentary’s interpretation and history. Read it as a teacher would, and
  never say a book is ‘100% correct’; say what was checked.

## Verification gates — run all before publishing
`sh build/check-all.sh` runs G1, G2, the quotation, reference, word and layout checks on every book (under half
a minute on four cores; it fetches the source texts into `.texts/` on first run). Name books to check only
those: `sh build/check-all.sh ezra`. G3–G5 are still run by hand.
1. **G1** `node build/build-data.mjs` — structure, exact WEB text, Strong's ids, word families; writes the app data.
2. **G2** `node build/verify-content.mjs <bookId> --strict` — lemmas, every referenced quote
   against the WEB (NOT-IN-WEB, WRONG-REF, reference-before-quote, and quotes marked “(v. N)”).
   Check its exit code, not just its last line. It cannot catch a wrong Strong's id (the lemma
   is filled from the id), so look each id up before using it.
3. **G3** `NODE_PATH=$(npm root -g) node build/render-check.cjs app <bookId> [shotDir]` —
   every document renders in Chromium, verse tap + lexicon panel work, no console errors.
   Mid-book (no intro/review yet): `build/preview-check.sh <bookId> <chaptersWritten>`, which runs it in a throwaway copy.
4. **G4** copy `app/` into POP-WORD-PAGES with stale files removed
   (`find ../POP-WORD-PAGES -mindepth 1 -maxdepth 1 ! -name .git ! -name LICENSE ! -name README.md ! -name .nojekyll ! -name CLAUDE.md -exec rm -rf {} +`
   then `cp -r app/. ../POP-WORD-PAGES/`), then `diff -rq app ../POP-WORD-PAGES` — only `.git`, LICENSE,
   README.md, `.nojekyll` and CLAUDE.md may differ.
5. **G5** `NODE_PATH=$(npm root -g) node build/app-test.cjs [shotDir]` — loading, search, filters, Go-to,
   lexicon, offline app, layout at 360–1280px, reduced motion. Speed: `node build/perf-check.cjs <old app> app`.
Log each book in `CHECKPOINTS.md`. Known backlog in older books: `FIXES-TODO.md`.

## Git
- Work on a feature branch in both repos; open draft PRs; merge only when the owner asks.
- Never put model names in commits, PRs or files.

## Mandatory Model-Switching Reminder Protocol (permanent)
At the end of EVERY response, judge the next logical step and end the reply with this banner:
```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
▶ NEXT STEP: <one-line description>
▶ USE: /model <opusplan | sonnet | haiku>   (or: Claude Pro Web Chat)
▶ WHY: <one short reason>
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```
- `/model opusplan` — starting a new page, designing new architecture, solving a complex UI/state bug.
- `/model sonnet` — implementing an approved plan, building standard layouts, writing responsive CSS/JS.
- `/model haiku` — adding scripture/lexicon entries, fixing typos, tweaking colours/spacing.
- **Claude Pro Web Chat** — drafting or proofreading large blocks of theological/lexicon text, so API
  credits aren't wasted.
(Same rule as section 4 of `../POP-WORD-PAGES/CLAUDE.md`.)
