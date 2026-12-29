# POP-WORD — Checkpoint Log

Every milestone is logged here with the verification that proved it. A checkpoint is
only marked ✅ when its checks actually ran and passed.

**Verification gates**

| Gate | Command | What it proves |
|------|---------|----------------|
| G1 Build | `node build/build-data.mjs` | Every section present; every verse present with exact WEB text; every Strong's id exists |
| G2 Deep | `node build/verify-content.mjs <book> --strict` | Every printed Greek/Hebrew word matches its Strong's lemma; every quotation tagged with a reference exists in the WEB text |
| G3 Render | headless Chromium opens the app, every chapter of the book renders with all 9 sections | The app actually displays it |
| G4 Sync | rebuilt `app/` copied to POP-WORD-PAGES and byte-compared | The live site gets exactly what was verified |

---

## 2026-11-21 — Session: learn the site, sync, continue with 1 Corinthians

### CP-01 ✅ Source repo re-synced with the live site
- Found: POP-WORD-PAGES (live) had 13 built books; this repo only had source JSON for 5
  (Matthew stopped at ch. 15). Reconstructed `content/` for Matthew 16–28, Mark, Luke, John,
  Acts, Romans, 2 Corinthians, Galatians, Ephesians from the deployed build; took the live
  (verifier-corrected) Matthew 1–15.
- Fixed: stray space in fetched WEB Matthew 21:30 (`I’ m` → `I’m`); validator now accepts an
  editorial note on verses the WEB omits (Luke 17:36, Acts 15:34, 24:7, Romans 16:25).
- G1 ✅ all validations passed, 13 books. G4 ✅ rebuilt `app/data/books/*.js` byte-identical to live.

### CP-02 ✅ Deep verifier + draft expander added
- `build/verify-content.mjs` — lemma and quotation checks (G2).
- `build/expand-draft.mjs` — fills verse text, lemmas and transliterations from the offline
  sources so they cannot be mistyped.
- Baseline on the 13 existing books (advisory, not yet fixed): 32 LEMMA notes (mostly inflected
  forms printed instead of the dictionary lemma — John 20, Matthew 27, Luke 11) and ~25
  NOT-IN-WEB quotations (paraphrases/KJV wording printed as WEB quotations, e.g. Mark 7 → Acts
  10:15 “call common” where WEB reads “call unclean”). Backlog item: correct these.

### Book queue (canonical order)
| # | Book | Status |
|---|------|--------|
| 36–39 | Zephaniah, Haggai, Zechariah, Malachi | ✅ live |
| 40–45 | Matthew, Mark, Luke, John, Acts, Romans | ✅ live |
| 46 | **1 Corinthians** (16 ch.) | ✅ built & verified this session |
| 47–49 | 2 Corinthians, Galatians, Ephesians | ✅ live |
| 50 | Philippians (4 ch.) | next |

### CP-03 Gate hardening
- Build now validates an in-progress book file by file (was: skipped silently until complete).
- Verifier reports how many quotations it checked; minimum quote length lowered 25 → 14 chars
  after a negative test showed a short misquote slipping through. Three injected misquotes
  (Matthew 9:16, Matthew 11:25, Ephesians 4:3) are all now caught.

### CP-04 1 Corinthians — per-document log
| Doc | Size | Verses | G1 Build | G2 Deep (quotes checked) | Notes |
|-----|------|--------|----------|--------------------------|-------|
| Master Introduction | 18KB | — | ✅ | ✅ (0 issues) | Bridge from Romans; core theme 1:23–24 |
| Chapter 1 | 53KB | 31/31 | ✅ | ✅ (38) | Caught & fixed: “mending their nets” is Matthew 4:21, not Mark 1:19 |
| Chapter 2 | 41KB | 16/16 | ✅ | ✅ (48 total) | Caught & fixed: Colossians 2:15 wording (“stripped”, not “disarmed”); 1 Peter 1:10 ref
| Chapter 3 | 46KB | 23/23 | ✅ | ✅ (59 total) | Purgatory reading of 3:15 addressed honestly |
| Chapter 4 | 46KB | 21/21 | ✅ | ✅ (68 total) | |
| Chapter 5 | 39KB | 13/13 | ✅ | ✅ (79 total) | |
| Chapter 6 | 47KB | 20/20 | ✅ | ✅ (91 total) | Paraphrase in quote marks flagged & reworded (v. 4); 6:9 terms handled per the strongest textual reading |
| Chapter 7 | 60KB | 40/40 | ✅ | ✅ (104 total) | Debated texts (7:15, 7:21, 7:36) given one honest sentence each |
| Chapter 8 | 37KB | 13/13 | ✅ | ✅ (116 total) | Ambiguous quote/ref order flagged & reworded |
| Chapter 9 | 49KB | 27/27 | ✅ | ✅ (131 total) | |
| Chapter 10 | 53KB | 33/33 | ✅ | ✅ (145 total) | Bracketed edit inside James 1:14 quote flagged & restored to exact WEB |
| Chapter 11 | 55KB | 34/34 | ✅ | ✅ (157 total) | Caught & fixed: Galatians 3:28 paraphrase in quote marks; Exodus 13:8 set to WEB wording |
| Chapter 12 | 50KB | 31/31 | ✅ | ✅ (166 total) | Clean first pass |
| Chapter 13 | 40KB | 13/13 | ✅ | ✅ (179 total) | “The perfect” (v. 10) read from v. 12 (Christ’s return), per strongest textual reading |
| Chapter 14 | 61KB | 40/40 | ✅ | ✅ (193 total) | 14:34–35 handled with the reading consistent with 11:5; two quote fixes |
| Chapter 15 | 72KB | 58/58 | ✅ | ✅ (208 total) | Firstfruits-day claim softened to match the calendar dispute; 15:29 handled honestly |
| Chapter 16 | 46KB | 24/24 | ✅ | ✅ (231 total) | Caught & fixed: 2 Corinthians 8:21 was in non-WEB wording |
| Final Masterclass Review | 25KB | — | ✅ | ✅ (272 total) | Road Ahead → 2 Corinthians, Galatians (consistent with their existing bridges) |

**Book total:** 16 chapters, 437/437 verses, 1,590 Greek word tags (every lemma from Strong's), 80 lexicon entries, 272 referenced quotations verified against the WEB. Compiled `app/data/books/1corinthians.js` = 888KB.

### CP-05 ⚠️ Data bug found: single-chapter books fetched as one verse
- `sources/bible/{philemon,2john,3john,jude}-1.json` each hold only verse 1 (bible-api read
  “jude 1” as Jude 1:1). Not yet affecting the site (none of these books is written), but the
  build would have accepted a one-verse chapter.
- Fixed `build/fetch-nt.mjs` to request the full verse range and to re-fetch these four files.
- **Blocked here:** bible-api.com is not allowed by this cloud environment's network policy.
  Run `node build/fetch-nt.mjs` on a machine with internet (or allow bible-api.com) before
  writing Philemon, 2 John, 3 John or Jude.

### CP-06 ✅ G3 render gate — 1 Corinthians in a real browser
- Headless Chromium opened all 18 documents: every section present (6/9/5), all 437 verses and
  1,590 word chips rendered, verse tap + Greek lexicon panel work, zero page/console errors.
  Saved as `build/render-check.cjs`.

### CP-07 ✅ Renderer fix — doubled quotation marks (affected the live site)
- The app wraps theme titles and prayers in quotation marks; most content already included
  them, so 122 of 197 live chapters showed ““…””. `render.js` now strips existing outer quotes
  (`unq`). Verified on all 239 pages of all 14 books: zero doubled quotes, zero errors.

### CP-08 ✅ G4 sync
- `app/` copied to POP-WORD-PAGES; `diff -rq` byte-identical; G3 re-run against the Pages
  folder itself: PASSED.

### Next session
1. Philippians (book 50, 4 ch.). Bridge from Ephesians; Road Ahead → Colossians, 1 Thessalonians.
2. Re-fetch single-chapter books (CP-05) before Philemon / 2–3 John / Jude.
3. Backlog: correct the ~25 NOT-IN-WEB quotations and 32 inflected-lemma tags in older books
   (`node build/verify-content.mjs` lists every one).

---

## 2026-11-21 — Philippians

| Doc | Size | Verses | G1 Build | G2 Deep | Notes |
|-----|------|--------|----------|---------|-------|
| Master Introduction | 18KB | — | ✅ | ✅ | Bridge from Ephesians (matches its Road Ahead) |
| Chapter 1 | 50KB | 30/30 | ✅ | ✅ | |
| Chapter 2 | 52KB | 30/30 | ✅ | ✅ | John 1:1 and 1:14 split into separate references |
| Chapter 3 | 47KB | 21/21 | ✅ | ✅ | Four reference placements corrected |
| Chapter 4 | 49KB | 23/23 | ✅ | ✅ | Caught & fixed: 1 Timothy 1:12 word order; 1 Peter 1:5 misquote |
| Final Masterclass Review | 21KB | — | ✅ | ✅ (119 quotes) | Road Ahead → Colossians, 1 Thessalonians |

- **G3** ✅ all 6 documents render; verse tap + lexicon panel work; no errors.
  Whole site: 246 pages, 15 books, no errors, no doubled quotes.
- **Verifier improved:** a quotation whose reference is written *before* it is now checked too
  (the 1 Peter 1:5 slip had passed the old check). It also found two non-Scripture phrases in
  quotation marks in 1 Corinthians (9:20 note, ch. 14 meditation), now in single quotes.
- `build/render-check.cjs` now works for any book (the interaction step was tied to 1 Cor 13).
- `FIXES-TODO.md` regenerated: 33 / 32 / 29 open items, all in older books.

### Book queue
| # | Book | Status |
|---|------|--------|
| 46 | 1 Corinthians | ✅ live |
| 50 | Philippians | ✅ live |
| 51 | Colossians | ✅ built & verified |

---

## 2026-11-21 — Colossians

| Doc | Size | Verses | G1 Build | G2 Deep | Notes |
|-----|------|--------|----------|---------|-------|
| Master Introduction | 16KB | — | ✅ | ✅ | Bridge from Philippians (matches its Road Ahead) |
| Chapter 1 | 53KB | 29/29 | ✅ | ✅ | |
| Chapter 2 | 50KB | 23/23 | ✅ | ✅ | Caught & fixed: 1 Timothy 4:3 (“commanding to abstain”); Ephesians 2:1 and 2:5 split |
| Chapter 3 | 49KB | 25/25 | ✅ | ✅ | Caught & fixed: Colossians 2:23 (“aren’t of any value against…”) |
| Chapter 4 | 40KB | 18/18 | ✅ | ✅ | Caught & fixed: Philippians 1:13 (“palace guard”). Philemon quoted only in paraphrase (local source still 1 verse, see FIXES-TODO) |
| Final Masterclass Review | 18KB | — | ✅ | ✅ (138 quotes) | Road Ahead → 1 Thessalonians, 2 Thessalonians |

- **Book total:** 4 chapters, 95/95 verses, 498 Greek word tags, 20 lexicon entries,
  138 referenced quotations checked against the WEB. Compiled `app/data/books/colossians.js` = 241KB.
- **G3** ✅ all 6 documents render (intro, ch. 1–4, review); verse tap + lexicon panel work; no errors.
- Backlog in older books unchanged: 33 NOT-IN-WEB / 32 LEMMA / 29 WRONG-REF (`FIXES-TODO.md`).

### Book queue
| # | Book | Status |
|---|------|--------|
| 51 | Colossians | ✅ live |
| 52 | 1 Thessalonians | ✅ built & verified |

---

## 2026-11-21 — CP-09 Word study: verse context, word families, site concordance

Why: one English word often hides several original words (Ephesians 1:19 uses four Greek
words for ‘power’). Tapping a word now shows exactly which one it is and how it is used.

- **Data:** `sources/word-families.json` — 19 families (14 Greek, 5 Hebrew), 77 words. Every
  Strong's id checked against the dictionary; 74 anchor verses embedded from the WEB, and the
  build fails if an anchor verse does not contain the English word it is meant to show.
  (Genesis 17:1, Psalm 32:5 and Psalm 46:1 show as references until those books are on disk.)
  Negative test: changing Acts 1:8's word to ‘authority’ is rejected by the build.
- **Panel:** In this verse (rendering highlighted, other family words in the same verse) ·
  Strong's entry · Word family (sense + anchor verse for each member) · Across POP·WORD
  (how often it is tagged, every English rendering with counts, every reference — tap to
  open that verse). Deep links `#/read/<book>/<ch>/<verse>` open the verse unfolded.
- **Fix found while testing:** the panel stayed open over a new page after Back; it now closes
  on every page change.
- **Rule recorded:** `MASTER-FORMAT-PROMPT.md` grounding rule 6 and the new `CLAUDE.md` — every
  future chapter names which original word stands behind power/time/love/word/sin etc.
- **Gates:** G1 ✅ · G2 ✅ (backlog unchanged 33/32/29) · G3 ✅ all 16 books · feature test
  20/20 (Ephesians 1:19 siblings, family, concordance, show-all, sibling tap, jump to Acts 19:20,
  Zechariah 4:6 Hebrew family, phone width with no overflow, no console errors).

---

## 2026-11-22 — 1 Thessalonians (first book under the word-family rule)

| Doc | Size | Verses | G1 Build | G2 Deep | Notes |
|-----|------|--------|----------|---------|-------|
| Master Introduction | 12KB | — | ✅ | ✅ (20 quotes) | Bridge from Colossians (matches its Road Ahead) |
| Chapter 1 | 32KB | 10/10 | ✅ | ✅ | 1:3 ἔργον / κόπος; 1:5 λόγος / δύναμις. New **work** family |
| Chapter 2 | 41KB | 20/20 | ✅ | ✅ | 2:9 three work words; 2:13 ἐνεργέω added to **power**; 2:7 ἤπιοι/νήπιοι and 2:14–16 handled honestly |
| Chapter 3 | 33KB | 13/13 | ✅ | ✅ | 3:10 δέομαι added to **pray**; ‘exceedingly’ left untagged (no single Strong's entry) |
| Chapter 4 | 39KB | 18/18 | ✅ | ✅ | 4:9 φιλαδελφία / ἀγαπάω; new **rise** and **sleep** families. Caught & fixed: Greek inside a quote (v. 17) |
| Chapter 5 | 45KB | 28/28 | ✅ | ✅ | 5:1 χρόνος / καιρός; 5:6 καθεύδω / γρηγορέω; 5:15 ἀγαθός vs 5:21 καλός; new **evil** family |
| Final Masterclass Review | 16KB | — | ✅ | ✅ (251 quotes) | Road Ahead → 2 Thessalonians, 1 Timothy |

- **Book total:** 5 chapters, 89/89 verses, 25 lexicon entries, 251 referenced quotations checked.
- **Word families:** 19 → 23 families, 77 → 93 words (work, rise, sleep, evil; ἐνεργέω, δέομαι, κοπιάω).
- **Verifier improved:** quotations followed by “(v. N)” were being skipped or paired with a later
  reference. They are now checked against the WEB. This found 14 more misquotes site-wide; the 5 in
  1 Corinthians, Philippians and Colossians were fixed, the rest are in `FIXES-TODO.md`
  (now 42 NOT-IN-WEB / 32 LEMMA / 28 WRONG-REF).
- **G3** ✅ all 7 documents render; 1 Corinthians, Philippians and Colossians re-rendered after fixes.
  Word-panel spot checks 7/7 (5:1, 4:9, 2:9, 5:6, 4:14, 5:22); word-study regression test 20/20.

### Book queue
| # | Book | Status |
|---|------|--------|
| 52 | 1 Thessalonians | ✅ live |
| 53 | 2 Thessalonians | ✅ built & verified |

---

## 2026-11-23 — 2 Thessalonians

| Doc | Size | Verses | G1 Build | G2 Deep | Notes |
|-----|------|--------|----------|---------|-------|
| Master Introduction | 10KB | — | ✅ | ✅ (19 quotes) | Bridge from 1 Thessalonians (matches its Road Ahead) |
| Chapter 1 | 33KB | 12/12 | ✅ | ✅ | 1:9 judgment stated plainly; new **signs & wonders** family. Caught & fixed: a Strong's quote paired with the next reference. Caught by hand: G1460 (ἐγκατοικέω) → G2744 καυχάομαι |
| Chapter 2 | 42KB | 17/17 | ✅ | ✅ | 2:3 ἁμαρτία / ἀνομία variant; the restrainer's main views given without speculation; 2:9 δύναμις + σημεῖον + τέρας; ἀδικία added to **sin** |
| Chapter 3 | 36KB | 18/18 | ✅ | ✅ | 3:8 work triple; 3:11 ἐργάζομαι / περιεργάζομαι (added to **work**); 3:9 ἐξουσία ‘right’; 3:17 σημεῖον |
| Final Masterclass Review | 14KB | — | ✅ | ✅ (168 quotes) | Road Ahead → 1 Timothy, 2 Timothy |

- **Book total:** 3 chapters, 47/47 verses, 15 lexicon entries, 168 referenced quotations checked (exit 0).
- **Word families:** 23 → 24 families, 93 → 98 words.
- **G3** ✅ all 5 documents; word-panel spot checks 8/8 (2:9 ×2, 2:7, 3:8, 3:11, 3:9, 3:3).
  Word-study regression 21/21 (now checks that δύναμις shows both of its families).
- Backlog unchanged: 42 NOT-IN-WEB / 32 LEMMA / 28 WRONG-REF.

### Book queue
| # | Book | Status |
|---|------|--------|
| 53 | 2 Thessalonians | ✅ live |
| 54 | 1 Timothy | ✅ built & verified |

---

## 2026-11-23 — 1 Timothy

| Doc | Size | Verses | G1 Build | G2 Deep | Notes |
|-----|------|--------|----------|---------|-------|
| Master Introduction | 11KB | — | ✅ | ✅ (22 quotes) | Bridge from 2 Thessalonians (matches its Road Ahead) |
| Chapter 1 | 42KB | 20/20 | ✅ | ✅ | New **godliness** family; ἐνδυναμόω (power), ἑτεροδιδασκαλέω (another); 1:10 ἀρσενοκοίτης stated plainly, with 1:15 |
| Chapter 2 | 36KB | 15/15 | ✅ | ✅ | 2:1 four prayer words (pray family +3); 2:11–15 strongest reading + one honest sentence; 2:15 readings set out. **Verifier fix:** WEB text with parentheses (2:10) no longer flagged; negative test still catches a bracketed misquote |
| Chapter 3 | 37KB | 16/16 | ✅ | ✅ | ‘one-woman man’; 3:11 wives / women deacons; 3:16 θεός / ὅς variant; διάβολος = devil & slanderers |
| Chapter 4 | 37KB | 16/16 | ✅ | ✅ | γυμνασία vs εὐσέβεια; ἔντευξις as ‘prayer’. Caught & fixed: Mark 7:19 wording; a self-quote without its (v. N) |
| Chapter 5 | 45KB | 25/25 | ✅ | ✅ | 5:10 καλός + ἀγαθός; 5:18 Luke 10:7 called Scripture; εὐσεβέω, ἐργάτης, περίεργος added |
| Chapter 6 | 47KB | 21/21 | ✅ | ✅ | 6:1–2 slavery read honestly (1:10; 1 Cor 7:21); 6:10 ‘a root of all kinds of’ κακά; δυνάστης, κράτος, αἰών, ἀγαθοεργέω |
| Final Masterclass Review | 14KB | — | ✅ | ✅ (261 quotes) | Road Ahead → 2 Timothy, Titus |

- **Book total:** 6 chapters, 113/113 verses, 30 lexicon entries, 261 referenced quotations checked (exit 0).
  Every quoted Strong's definition compared with the dictionary text (two corrected: G5179 truncation, G4306 comma).
- **Word families:** 24 → 25 families, 98 → 111 words.
- **G3** ✅ all 8 documents; word-panel spot checks 9/9. Word-study regression 21/21 — it now reads the
  expected family size from the data instead of a hard-coded number.
- Backlog unchanged: 42 NOT-IN-WEB / 32 LEMMA / 28 WRONG-REF.

### Book queue
| # | Book | Status |
|---|------|--------|
| 54 | 1 Timothy | ✅ built & verified |
| 55 | 2 Timothy (4 ch.) | ✅ built & verified (below) |

## 2026-11-23 — 2 Timothy

| Doc | Size | Verses | G1 Build | G2 Deep | Notes |
|-----|------|--------|----------|---------|-------|
| Master Introduction | 10KB | — | ✅ | ✅ (22 quotes) | Bridge from 1 Timothy (matches its Road Ahead) |
| Chapter 1 | 38KB | 18/18 | ✅ | ✅ | 1:7 δύναμις + ἀγάπη + σωφρονισμός; 1:10 ἐπιφάνεια of the first coming. Caught by hand: G3093 (Magdala) → G3090 Λωΐς |
| Chapter 2 | 47KB | 26/26 | ✅ | ✅ | Soldier, athlete, farmer, workman; 2:12 ‘deny’ kept out of “…”. Caught & fixed: a Strong's quote paired with the next reference; G2689 → G2675 |
| Chapter 3 | 39KB | 17/17 | ✅ | ✅ | 3:2–4 five φιλ- ‘lover’ words added to the **love** family; 3:5 form of εὐσέβεια, denied δύναμις; εὐσεβῶς added to **godliness**; 3:6 and 3:8 (Jannes, Jambres) read honestly; 3:16 θεόπνευστος and its two readings. Caught & fixed: 3 quote/reference pairings |
| Chapter 4 | 44KB | 22/22 | ✅ | ✅ | 4:2 εὐκαίρως / ἀκαίρως added to the **time** family; 4:8 and 4:10 ἀγαπάω — ‘loved his appearing’ vs ‘loved this present’ αἰών; 4:8 / 4:14 ἀποδίδωμι ‘give’ and ‘repay’; 4:14 κακός vs 4:18 πονηρός |
| Final Masterclass Review | 14KB | — | ✅ | ✅ (26 quotes) | Road Ahead → Titus, Philemon. Philemon is quoted only from 1:1, the one verse on disk. Caught & fixed: 1:6 wording |

- **Book total:** 4 chapters, 83/83 verses, 20 lexicon entries, 198 referenced quotations checked (exit 0).
  Every quoted Strong's definition compared with the dictionary text.
- **Word families:** 25 families, 111 → 120 words (love +5 φιλ- compounds; godliness +2, ἀσέβεια and εὐσεβῶς; time +2, εὐκαίρως and ἀκαίρως). Every anchor verse checked by G1 against the WEB.
- **G3** ✅ all 6 documents; word-panel spot checks 9/9. Word-study regression 21/21. Cyrillic scan: 0.
- Backlog unchanged: 42 NOT-IN-WEB / 32 LEMMA / 28 WRONG-REF.

### Book queue
| # | Book | Status |
|---|------|--------|
| 55 | 2 Timothy | ✅ built & verified |
| 56 | Titus (3 ch.) | ✅ built & verified (below) |
| 57 | Philemon (1 ch.) | needs the FIXES-TODO §1 re-fetch first (only 1:1 is on disk) |

## 2026-11-23 — Titus

| Doc | Size | Verses | G1 Build | G2 Deep | Notes |
|-----|------|--------|----------|---------|-------|
| Master Introduction | 10KB | — | ✅ | ✅ | Bridge from 2 Timothy (matches its Road Ahead); notes that Titus was probably written before 2 Timothy |
| Chapter 1 | 39KB | 16/16 | ✅ | ✅ | 1:2 χρόνος vs 1:3 καιρός; ἀψευδής vs the Cretans' ψεῦσται; 1:8 φιλόξενος + φιλάγαθος (love) and σώφρων + ἐγκρατής (new **self-control** family); 1:6 ‘children who believe’ and 1:12 Epimenides read honestly. Caught & fixed before G2: two nested-quote forms (Acts 17:28, 1 John 2:4) |
| Chapter 2 | 36KB | 15/15 | ✅ | ✅ | Every age group called to the σώφρων life; φίλανδρος / φιλότεκνος; 2:8 φαῦλος added to **evil**; 2:11 / 2:13 ἐπιφαίνω / ἐπιφάνεια (new **appear** family); 2:12 ἀσέβεια + εὐσεβῶς; 2:13 ‘our great God and Savior’ (Granville Sharp, 2 Peter 1:1); 2:15 ἐπιταγή added to **power** (WEB ‘authority’, not ἐξουσία) |
| Chapter 3 | 37KB | 15/15 | ✅ | ✅ | 3:1 ἀρχή + ἐξουσία; 3:2 ‘speak evil’ = βλασφημέω; 3:4 φιλανθρωπία; 3:5 not by works / 3:8 for works; λουτρόν, παλιγγενεσία, ἀνακαίνωσις (added to **new**); 3:15 φιλέω. Caught & fixed: a combined Ephesians 2:8–9 quote split in two; a self-quote paired with (v. 5) |
| Final Masterclass Review | 13KB | — | ✅ | ✅ | Road Ahead → Philemon (quoted only from 1:1, the one verse on disk), Hebrews |

- **Book total:** 3 chapters, 46/46 verses, 15 lexicon entries, 183 referenced quotations checked (exit 0).
  Every quoted Strong's definition compared with the dictionary text.
- **Word families:** 25 → 27 families, 120 → 145 words. New: **self-control** (νήφω, νηφάλιος, σώφρων, σωφρονέω,
  σωφρόνως, σωφροσύνη, σωφρονισμός, σωφρονίζω, ἐγκράτεια, ἐγκρατής) and **appear** (ἐπιφαίνω, ἐπιφάνεια, φανερόω,
  φαίνω, ὁράω/ὀπτάνομαι, ἀποκαλύπτω). Love +5 (φιλάγαθος, φιλόξενος, φίλανδρος, φιλότεκνος, φιλανθρωπία),
  good +1 (καλοδιδάσκαλος), evil +1 (φαῦλος), power +1 (ἐπιταγή), new +1 (ἀνακαίνωσις). `CLAUDE.md` list updated.
- **G3** ✅ all 5 documents; word-panel spot checks 15/15. Word-study regression 21/21. Cyrillic scan: 0.
- Backlog unchanged: 42 NOT-IN-WEB / 32 LEMMA / 28 WRONG-REF.

### Book queue
| # | Book | Status |
|---|------|--------|
| 56 | Titus | ✅ built & verified |
| 57 | Philemon (1 ch.) | blocked — only 1:1 is on disk; needs the FIXES-TODO §1 re-fetch |
| 58 | Hebrews (13 ch.) | ✅ built & verified (below) |

## 2026-11-23 — Hebrews

| Doc | Size | Verses | G1 Build | G2 Deep | Notes |
|-----|------|--------|----------|---------|-------|
| Master Introduction | 10KB | — | ✅ | ✅ | Bridge from Titus (its Road Ahead); authorship stated as unknown; Philemon noted as pending |
| Chapter 1 | 34KB | 14/14 | ✅ | ✅ | ῥῆμα (1:3) vs λόγος; χαρακτήρ vs εἰκών (new **image** family); αἰών / οἰκουμένη; LXX of Deut 32:43 stated honestly |
| Chapter 2 | 38KB | 18/18 | ✅ | ✅ | παράβασις + παρακοή; σημεῖα, τέρατα, δυνάμεις together; ὁράω vs βλέπω (2:8–9); 2:9 variant; κράτος of death; τελειόω (new **perfect** family) |
| Chapter 3 | 35KB | 19/19 | ✅ | ✅ | θεράπων (servant); σήμερον; κατέχω (new **hold** family); ἀπιστία = ἀπείθεια. Caught & fixed: G570 definition wording |
| Chapter 4 | 36KB | 16/16 | ✅ | ✅ | κατάπαυσις / καταπαύω / σαββατισμός (new **rest** family); λόγος living and ἐνεργής; κρατέω; εὔκαιρος help |
| Chapter 5 | 32KB | 14/14 | ✅ | ✅ | δέησις + ἱκετηρία; εὐλάβεια; αἴτιος vs ἀρχηγός (new **author** family); τέλειος; new **offering** family. Caught & fixed: a nested-quote paraphrase |
| Chapter 6 | 42KB | 20/20 | ✅ | ✅ | 6:4–6 warning: text's force plus the main readings named; two ‘impossibles’; ἄγκυρα, πρόδρομος. **Audit fix:** 6:1 ‘teaching’ re-tagged λόγος (was διδαχή) |
| Chapter 7 | 47KB | 28/28 | ✅ | ✅ | ἕτερος ‘another priest’ ×3; τελείωσις / τελειόω ×3; ἐντυγχάνω; ἐφάπαξ; ἀναφέρω (offering). Caught & fixed: a Strong's quote paired with the next reference |
| Chapter 8 | 33KB | 13/13 | ✅ | ✅ | ὑπόδειγμα / σκιά / τύπος (new **pattern** family); λατρεύω; γινώσκω vs οἶδα (8:11); ἀδικία / ἁμαρτία / ἀνομία (8:12) |
| Chapter 9 | 54KB | 28/28 | ✅ | ✅ | καιρός ‘present age’ vs αἰών ‘end of the ages’; three appearings: φανερόω, ἐμφανίζω (added), ὁράω; ἀγνόημα (sin); διαθήκη covenant / will |
| Chapter 10 | 59KB | 39/39 | ✅ | ✅ | θυσία, προσφορά, ὁλοκαύτωμα (10:5–8); σκιά vs εἰκών; πρόσφατος (new); 10:26–31 stated plainly; LXX ‘a body’ noted |
| Chapter 11 | 66KB | 40/40 | ✅ | ✅ | ὑπόστασις; ῥῆμα; ἐπίσταμαι (know); πρόσκαιρος (time); δυναμόω, ἰσχυρός (power); 11:11 and 11:21 readings. Caught & fixed: G3406 quoted exactly as the dictionary spells it |
| Chapter 12 | 53KB | 29/29 | ✅ | ✅ | ἀρχηγὸς καὶ τελειωτής; παιδεία (new **discipline** family); νέος vs καινός; Haggai 2:6 quoted directly; 12:28 reading noted. Caught & fixed: two Strong's quotes, the Greek of 12:28 |
| Chapter 13 | 44KB | 25/25 | ✅ | ✅ | φιλαδελφία, φιλοξενία, ἀφιλάργυρος; σήμερον + αἰών (13:8); ἀγρυπνέω (sleep); εὐποιΐα (good); καταρτίζω |
| Final Masterclass Review | 13KB | — | ✅ | ✅ | Road Ahead → James, 1 Peter |

- **Book total:** 13 chapters, 303/303 verses, 65 lexicon entries, 588 referenced quotations checked (exit 0).
- **Word families:** 27 → 35 families, 145 → 223 words. New: image, pattern, rest, perfect, hold, offering, author, discipline.
  Additions across see, sin, servant, power, time, pray, godliness, appear, new, know, love, sleep, good, life.
- **Family-claim audit (new):** every ‘from the X family’ in 2 Timothy, Titus and Hebrews verse notes now matches a tagged
  member, except five deliberate root references (e.g. ἄκακος ‘κακός negated’). The audit found that σήμερον, δύναμαι,
  ζάω, ἁμαρτάνω and several servant-family verbs were described as family words but were not members — added (with
  ἄνομος and ἐπιγινώσκω for 1 Timothy).
- **G3** ✅ all 15 documents (and 2 Timothy, Titus re-checked); word-panel spot checks 20/20; word-study regression 21/21; Cyrillic scan 0.
- Backlog unchanged: 42 NOT-IN-WEB / 32 LEMMA / 28 WRONG-REF.

### Book queue
| # | Book | Status |
|---|------|--------|
| 57 | Philemon (1 ch.) | blocked — only 1:1 is on disk; needs the FIXES-TODO §1 re-fetch |
| 58 | Hebrews | ✅ built & verified |
| 59 | James (5 ch.) | next — bridge from Hebrews; Road Ahead → 1 Peter, 2 Peter |

## 2026-11-23 — Backlog cleared; one-chapter books filled

- **FIXES-TODO §1 (stand-in):** `sources/bible/{philemon,2john,3john,jude}-1.json` filled from the WEB in the
  `world-english-bible` npm package 1.0.1 (25 / 13 / 14 / 25 verses), because bible-api.com is blocked from the cloud
  session. That is a newer WEB revision: about 70–85% of verses match the bible-api text word for word and the rest
  differ by small edits, and it has 14 verses in 3 John (bible-api has 15). Each file's `source` field says
  `npm:world-english-bible@1.0.1`, and `build/fetch-nt.mjs` now re-fetches any such stand-in from bible-api when it can.
- **§3 LEMMA (32):** each printed Greek/Hebrew word set to its Strong's dictionary lemma (John 2/10/18/20, Luke 11,
  Matthew 27, Romans 5, Ephesians 3, Zechariah 13).
- **§2 NOT-IN-WEB (42) and §4 WRONG-REF (28):** every quotation set to the exact WEB wording and placed directly before its
  own reference; combined references split; Old Testament books not on disk (2 Samuel, Jonah, Genesis, Isaiah)
  changed to single-quote paraphrase. Books touched: 2 Corinthians, Acts, Ephesians, Luke, Malachi, Galatians, Mark,
  John, Matthew, Romans.
- **G2 all books `--strict`:** exit 0 — 3521 referenced quotations, 0 lemma, 0 quote issues. **G1** exit 0.
- Backlog now: 0 NOT-IN-WEB / 0 LEMMA / 0 WRONG-REF.

### Book queue
| # | Book | Status |
|---|------|--------|
| 57 | Philemon (1 ch.) | next — text now on disk (npm WEB stand-in); bridge from Titus; Road Ahead → Hebrews, James |
| 58 | Hebrews | ✅ built & verified |
| 59 | James (5 ch.) | after Philemon |

## 2026-11-23 — James

Philemon, 2 John, 3 John and Jude are set aside for now (their text is the npm WEB stand-in; they will be written
once bible-api.com can be reached for the standard edition), so the queue moves on to James.

| Doc | Size | Verses | G1 Build | G2 Deep | Notes |
|-----|------|--------|----------|---------|-------|
| Master Introduction | 11KB | — | ✅ | ✅ | Bridge from Hebrews (its Road Ahead): ὑπομονή (Hebrews 10:36 → James 1:3–4), Abraham and Rahab in both letters, Hebrews 13:16 → James 1:27, the Lord's brother. James and Paul on justification stated honestly; Luther's ‘epistle of straw’ |
| Chapter 1 | 49KB | 27/27 | ✅ | ✅ | πειρασμός trial vs temptation (vv. 2, 13–14), δοκίμιον / δόκιμος (new **test** family); ὑπομονή (new **endurance** family); δόσις + δώρημα in 1:17 (new **gift** family); κατανοέω vs παρακύπτω (see); θρησκός / θρησκεία added to godliness; κατεργάζομαι vs ἐργάζομαι (work) |
| Chapter 2 | 46KB | 26/26 | ✅ | ✅ | προσωποληψία; πονηρός (2:4) vs κακός (1:13); τελέω (2:8) vs τελειόω (2:22) vs πληρόω (2:23) in the perfect family; φίλος θεοῦ (love); 2:20 νεκρά / ἀργή reading noted; James and Paul on δικαιόω. Caught & fixed: an Ephesians 2:8 ellipsis quote; ἐργάζομαι (2:9) tagged after the family audit |
| Chapter 3 | 40KB | 18/18 | ✅ | ✅ | The tongue; γέεννα; ὁμοίωσις (3:9) added to image; καλός (3:13) vs ἀγαθός (3:17); κακός / φαῦλος (evil); σοφός + ἐπιστήμων (new **wisdom** family, with φρόνησις, φρόνιμος, σύνεσις). Caught & fixed: James 4:8 wording in a forward quote |
| Chapter 4 | 40KB | 17/17 | ✅ | ✅ | φιλία τοῦ κόσμου (love); 4:4 μοιχαλίδες reading; 4:5 two readings stated; ἀντιτάσσομαι (God resists, 4:6) vs ἀνθίστημι (you resist, 4:7) — new **resist** family; ταπεινός / πραΰτης (new **humble** family); σήμερον, αὔριον, ἐνιαυτός (time); φαίνω vs ἀφανίζω (appear) |
| Chapter 5 | 48KB | 20/20 | ✅ | ✅ | κύριος σαβαώθ; μακροθυμία vs ὑπομονή (both ‘perseverance’ in the WEB, 5:10–11); πολύσπλαγχνος + οἰκτίρμων (new **mercy** family); ἀσθενέω, κάμνω, σῴζω, ἰάομαι (new **heal** family); εὐχή, εὔχομαι, δέησις, προσευχή (pray) and ἐνεργέω + ἰσχύω (power) in 5:15–17; 5:12 ὑπόκρισιν / ὑπὸ κρίσιν reading; 5:16 παραπτώματα reading. Caught & fixed: 1 Timothy 5:6 wording |
| Final Masterclass Review | 14KB | — | ✅ | ✅ | Road Ahead → 1 Peter, 2 Peter (ἀργός in 2 Peter 1:8 = the 2:20 reading; μακροθυμέω in 2 Peter 3:9). Caught & fixed: two quote capitals (1:17, 1:18); markdown bold removed (the app does not render it) |

- **Book total:** 5 chapters, 108/108 verses, 638 tagged words, 25 lexicon entries, 319 referenced quotations checked (exit 0).
  Every quoted Strong's definition compared with the dictionary text.
- **Word families:** 35 → 43 families, 223 → 288 words. New: **test**, **endurance**, **gift**, **wisdom**, **humble**,
  **resist**, **heal**, **mercy**. Added members: work +κατεργάζομαι +συνεργέω; love +ἀγαπητός +φίλος +φιλία; see
  +κατανοέω +παρακύπτω; godliness +θρησκός +θρησκεία; perfect +τελέω +πληρόω +τέλος; good +καλῶς; sin +παραβάτης
  +ἁμαρτωλός; image +ὁμοίωσις; time +ἐνιαυτός +αὔριον; appear +ἀφανίζω; evil +κακῶς; pray +εὐχή +εὔχομαι; power
  +ἰσχύω. `CLAUDE.md` list updated.
- **Family-claim audit** (new script): every ‘from the X family’ in a James note matches a tagged member, and every
  tagged family word has its family named in the note — 0 / 0.
- **G2 all books `--strict`:** exit 0, 3840 referenced quotations. **G3** ✅ all 7 documents; word-panel spot checks
  20/20. Word-study regression 21/21. Cyrillic scan: 0.

### Book queue
| # | Book | Status |
|---|------|--------|
| 57 | Philemon (1 ch.) | waiting for the standard WEB text (bible-api.com) — text on disk is the npm stand-in |
| 59 | James | ✅ built & verified |
| 60 | 1 Peter (5 ch.) | next — bridge from James; Road Ahead → 2 Peter, 1 John |

## 2026-11-24 — 1 Peter

| Doc | Size | Verses | G1 Build | G2 Deep | Notes |
|-----|------|--------|----------|---------|-------|
| Master Introduction | 10KB | — | ✅ | ✅ | Bridge from James (its Road Ahead): διασπορά in both openings, faith tested by fire (James 1:3 → 1 Peter 1:7), Proverbs 3:34 in both, good works the world sees; Silvanus and ‘Babylon’ introduced |
| Chapter 1 | 52KB | 25/25 | ✅ | ✅ | ἀναγεννάω (new **birth** family); τηρέω (1:4) vs φρουρέω (1:5) in hold; καιρός (1:5, 11) vs χρόνος (1:17, 20); λυτρόω (new **redeem** family); φιλαδελφία + ἀγαπάω (1:22); λόγος (1:23) vs ῥῆμα (1:25); ἀποκαλύπτω vs φανερόω; 1:8 εἰδότες / ἰδόντες reading. Caught & fixed: a combined vv. 18–19 quote split |
| Chapter 2 | 52KB | 25/25 | ✅ | ✅ | Living stones and πέτρα; χρηστός (good); ἀποδοκιμάζω (test); ὑπογραμμός vs τύπος (pattern); πάσχω (new **suffer** family); οἰκέτης vs δοῦλος (servant); ἰάομαι (heal); slavery addressed honestly. Caught & fixed: a quote paired with James 5:19; two Strong's definitions quoted word for word |
| Chapter 3 | 51KB | 22/22 | ✅ | ✅ | κόσμος as ‘adorning’; λόγος / ἄνευ λόγου; συμπαθής + εὔσπλαγχνος (mercy), φιλάδελφος + φιλόφρων (love); 3:8, 3:13, 3:15, 3:18 readings; the spirits in prison (3:19) — strongest reading plus the alternatives; baptism and ἐπερώτημα; ἐξουσία + δύναμις (3:22) |
| Chapter 4 | 43KB | 19/19 | ✅ | ✅ | βιόω vs ζάω (life); χρόνος (4:2–3) vs καιρός (4:17); 4:6 ‘preached to the dead’ read honestly; χάρισμα + οἰκονόμος; λόγιον (word); ἰσχύς + κράτος (4:11); παρατίθημι = Luke 23:46. Caught & fixed: a ‘(James 5:12)’ pairing |
| Chapter 5 | 39KB | 14/14 | ✅ | ✅ | ποιμαίνω (John 21:16); κατακυριεύω (Mark 10:42); ἐγκομβόομαι (John 13:4); ταπεινοφροσύνη / ταπεινός; ἀνθίστημι (James 4:7); καταρτίζω, στηρίζω (Luke 22:32); Babylon = Rome stated with alternatives; φίλημα + ἀγάπη. Caught & fixed: two Strong's definitions; a quote paired with Acts 12:12 |
| Final Masterclass Review | 14KB | — | ✅ | ✅ | Road Ahead → 2 Peter, 1 John |

- **Book total:** 5 chapters, 105/105 verses, 737 tagged words, 25 lexicon entries, 263 referenced quotations checked (exit 0).
  Every quoted Strong's definition compared with the dictionary text.
- **Word families:** 43 → 46 families, 288 → 330 words. New: **birth**, **redeem**, **suffer**. Added members include hold
  +φρουρέω; appear +ἀποκάλυψις; perfect +τελείως +ἐπιτελέω; image +συσχηματίζω; good +χρηστός +ἀγαθοποιέω +ἀγαθοποιός
  +ἀγαθοποιΐα; test +ἀποδοκιμάζω; see +ἐποπτεύω; pattern +ὑπογραμμός; evil +κακοποιός +κακόω +κακοποιέω; love +φιλάδελφος
  +φιλόφρων +φίλημα; mercy +συμπαθής +εὔσπλαγχνος; life +ζωοποιέω +βιόω; servant +οἰκονόμος; word +λόγιον; power +κραταιός
  +σθενόω; time +αἰώνιος. James notes updated to name the birth and suffer families. `CLAUDE.md` list updated.
- **Family-claim audit:** 1 Peter 0 / 0; James re-checked 0 / 0.
- **G2 all books `--strict`:** exit 0, 4103 referenced quotations. **G3** ✅ all 7 documents (James re-checked); word-panel
  spot checks 20/20. Word-study regression 21/21. Cyrillic scan: 0.

### Book queue
| # | Book | Status |
|---|------|--------|
| 57 | Philemon (1 ch.) | waiting for the standard WEB text (bible-api.com) |
| 60 | 1 Peter | ✅ built & verified |
| 61 | 2 Peter (3 ch.) | next — bridge from 1 Peter; Road Ahead → 1 John, 2 John |

## 2026-11-24 — 2 Peter

| Doc | Size | Verses | G1 Build | G2 Deep | Notes |
|-----|------|--------|----------|---------|-------|
| Master Introduction | 11KB | — | ✅ | ✅ | Bridge from 1 Peter (its Road Ahead): persecution → deception, new birth → divine nature, witness of the sufferings → eyewitnesses of the majesty, Noah. Authorship debate stated honestly |
| Chapter 1 | 46KB | 21/21 | ✅ | ✅ | ἐπίγνωσις vs γνῶσις (know); the ladder of 1:5–7 with ἐγκράτεια (self-control), ὑπομονή (endurance), εὐσέβεια (godliness), φιλαδελφία + ἀγάπη (love); δωρέομαι (gift); ἐπιχορηγέω (1:5, 11); ἀρετή rendered ‘virtue’ and ‘moral excellence’; ἔξοδος (Luke 9:31); ἐπόπτης (see); φέρω ×4 (1:17–21). Caught & fixed: a ‘(James 2:10)’ pairing; Strong's definition of φέρω word for word |
| Chapter 2 | 52KB | 22/22 | ✅ | ✅ | ἀγοράζω (redeem) and the ‘Master who bought them’ debate; Tartarus; τηρέω vs φυλάσσω (hold); ἰσχύς + δύναμις (2:11); γυμνάζω (discipline); δοῦλος + δουλόω; Jude parallel noted; 2:13 ἀπάταις / ἀγάπαις reading. Caught & fixed: four quotes paired with nearby references (a failed patch had let one commit through; fixed in the next commit) |
| Chapter 3 | 48KB | 18/18 | ✅ | ✅ | ῥῆμα (3:2) vs λόγος (3:5, 7); γῆ vs κόσμος (3:5–6); ἡμέρα + ἔτος (3:8); μακροθυμέω / μακροθυμία (endurance); 3:9 honestly; 3:10 κατακαήσεται / εὑρεθήσεται; σπεύδω; καινός (new); Paul's letters as Scripture. Caught & fixed: καινός definition quoted from the derivation field |
| Final Masterclass Review | 14KB | — | ✅ | ✅ | Road Ahead → 1 John, 2 John (2 John quoted from the npm WEB stand-in now on disk) |

- **Book total:** 3 chapters, 61/61 verses, 500 tagged words, 15 lexicon entries, 177 referenced quotations checked (exit 0).
- **Word families:** 46 families, 330 → 340 words: gift +δωρέομαι; see +ἐπόπτης +βλέμμα; sleep +νυστάζω; godliness +ἀσεβέω +εὐσεβής;
  power +κυριότης; discipline +ἔλεγξις; sin +παρανομία; time +ἔτος.
- **Family-claim audit:** 2 Peter 0 / 0; James and 1 Peter re-checked 0 / 0.
- **G2 all books `--strict`:** exit 0, 4280 referenced quotations. **G3** ✅ all 5 documents; word-panel spot checks 17/17.
  Word-study regression 21/21. Cyrillic scan: 0.
- Process note: the stop-on-fail pattern (`set -e`, and G2 failure exits before commit) is now used for every patch-and-commit step.

### Book queue
| # | Book | Status |
|---|------|--------|
| 57 | Philemon (1 ch.) | waiting for the standard WEB text (bible-api.com) |
| 61 | 2 Peter | ✅ built & verified |
| 62 | 1 John (5 ch.) | next — bridge from 2 Peter; Road Ahead → 2 John, 3 John (both on the npm stand-in) |

## 2026-11-24 — 1 John

| Doc | Size | Verses | G1 Build | G2 Deep | Notes |
|-----|------|--------|----------|---------|-------|
| Master Introduction | 9KB | — | ✅ | ✅ | Bridge from 2 Peter (its Road Ahead): eyewitness → eyewitness, false teachers foretold → gone out, knowledge → fellowship; authorship (unnamed; church reading of John) stated honestly |
| Chapter 1 | 36KB | 10/10 | ✅ | ✅ | ὁράω / θεάομαι (see) and ψηλαφάω; new **darkness** family (σκοτία 1:5 vs σκότος 1:6); κοινωνία; ὁμολογέω; ἀφίημι + καθαρίζω; 1:8 vs 3:9 explained by the present tense |
| Chapter 2 | 68KB | 29/29 | ✅ | ✅ | New **children** family (τεκνίον 2:1 vs παιδίον 2:18); παράκλητος; ἱλασμός added to **offering**; γινώσκω vs οἶδα (know); ὥρα ‘final hour’ (time); κόσμος (world); χρῖσμα; antichrists who ‘went out’; ‘for the whole world’ (2:2) read honestly. Caught & fixed: Strong's definition of χρῖσμα word for word |
| Chapter 3 | 61KB | 24/24 | ✅ | ✅ | τέκνον (children); φανερός / φανερόω (appear); ἀνομία + ἁμαρτία (sin); σπέρμα; ζωή / ψυχή / βίος (life); σπλάγχνον added to **mercy**. Caught & fixed: Strong's definitions of ποταπός, ἀνομία and σπέρμα quoted word for word |
| Chapter 4 | 53KB | 21/21 | ✅ | ✅ | δοκιμάζω (test the spirits); ἀγάπη / ἀγαπάω (love); μονογενής; τέλειος / τελειόω (perfect) and φόβος; ‘God is love’ (4:8, 16) |
| Chapter 5 | 55KB | 21/21 | ✅ | ✅ | γεννάω (birth); νίκη / νικάω; water and blood (5:6) and the late addition at 5:7 (absent from the WEB) stated honestly; αἰτέω / αἴτημα / ἐρωτάω (pray, αἴτημα new); sin leading to death (5:16) read in context with the alternatives; τηρέω 5:18 vs φυλάσσω 5:21 (hold); the 5:18 ‘himself / him’ reading; ‘This is the true God’ (5:20) |
| Final Masterclass Review | 14KB | — | ✅ | ✅ | Road Ahead → 2 John, 3 John (both quoted from the npm WEB stand-in now on disk) |

- **Book total:** 5 chapters, 105/105 verses, 581 tagged words, 25 lexicon entries, 279 referenced quotations checked (exit 0).
  Every lexicon Strong's quote checked word for word against `strongs_def` / `derivation` (0 mismatches).
- **Word families:** 46 → 48 families, 340 → 351 words: new **darkness** (σκοτία, σκότος, ζόφος, σκοτεινός) and **children**
  (τέκνον, τεκνίον, παιδίον); offering +ἱλασμός; appear +φανερός; mercy +σπλάγχνον; pray +αἴτημα.
- **Family-claim audit:** 1 John 0 / 0.
- **G2 all books `--strict`:** exit 0, 4559 referenced quotations. **G3** ✅ all 7 documents; word-panel spot checks 19/19.
  Word-study regression 21/21. Cyrillic scan: 0.

### Book queue
| # | Book | Status |
|---|------|--------|
| 57 | Philemon (1 ch.) | waiting for the standard WEB text (bible-api.com) |
| 62 | 1 John | ✅ built & verified |
| 63 | 2 John (1 ch.) | waiting for the standard WEB text (npm stand-in on disk); bridge from 1 John |
| 64 | 3 John (1 ch.) | waiting for the standard WEB text (npm stand-in on disk) |
| 65 | Jude (1 ch.) | waiting for the standard WEB text (npm stand-in on disk) |
| 66 | Revelation (22 ch.) | next on disk — its introduction would normally bridge from Jude's Road Ahead; owner to choose: write it now (bridging from 1 John) or wait for the one-chapter books |

## 2026-11-24 — Revelation

The owner asked to write Revelation next and then pause. 2 John, 3 John and Jude are still waiting for the standard WEB text, so the
introduction carries on from the 1 John Road Ahead instead.

| Doc | Size | Verses | G1 Build | G2 Deep | Notes |
|-----|------|--------|----------|---------|-------|
| Master Introduction | 10KB | — | ✅ | ✅ | Bridge from 1 John (overcome, antichrists → beast, ‘keep yourselves from idols’ → ‘Worship God’, ‘we will see him’ → ‘they will see his face’). Authorship, date and the four ways of reading stated honestly |
| Chapter 1 | 61KB | 20/20 | ✅ | ✅ | ἀποκάλυψις (appear); new **witness** family (μάρτυς, μαρτυρία, μαρτύριον, μαρτυρέω); καιρός; κράτος / δύναμις (‘brightest’ = δύναμις); Zechariah 12:10 quoted directly. Caught & fixed: Matthew 17:2 and Hebrews 7:25 quoted word for word |
| Chapter 2 | 74KB | 29/29 | ✅ | ✅ | New **crown** family (στέφανος vs διάδημα); κρατέω vs τηρέω (hold); ἔργον / κόπος / κοπιάω (work); χρόνος vs καιρός (2:21). Caught & fixed: James 1:12 wording |
| Chapter 3 | 64KB | 22/22 | ✅ | ✅ | New **book** family (βίβλος, βιβλίον, βιβλαρίδιον); φιλέω (3:19) vs ἀγαπάω (3:9); ἀρχή ‘Beginning’ (power); ἐλέγχω + παιδεύω (discipline); γρηγορεύω (sleep); 3:10 ‘keep you from’ stated honestly |
| Chapter 4 | 41KB | 11/11 | ✅ | ✅ | Throne; ζῷον vs θηρίον; ἀνάπαυσις (rest); ‘our Lord and God’ (Domitian) |
| Chapter 5 | 51KB | 14/14 | ✅ | ✅ | New **lamb** family (ἀρνίον, ἀμνός, ἀρήν); δύναμις + ἰσχύς (5:12); ᾠδὴ καινή; ἀγοράζω (redeem) |
| Chapter 6 | 59KB | 17/17 | ✅ | ✅ | New **wrath** (ὀργή vs θυμός), **sword** (ῥομφαία vs μάχαιρα) and **judge** (κρίνω, κρίσις, κρίμα) families; the white rider read honestly |
| Chapter 7 | 55KB | 17/17 | ✅ | ✅ | 144,000 and the great multitude (heard vs seen) stated with the alternatives; λατρεύω (servant); σκηνόω |
| Chapter 8 | 47KB | 13/13 | ✅ | ✅ | Silence; prayers and the censer; darkness +σκοτίζω; Zephaniah 1:7 and Zechariah 2:13 quoted directly |
| Chapter 9 | 64KB | 21/21 | ✅ | ✅ | Darkness +σκοτόω; time +μήν (9:15: ὥρα, ἡμέρα, μήν, ἐνιαυτός in one phrase); ὁμοίωμα (image); Apollyon |
| Chapter 10 | 42KB | 11/11 | ✅ | ✅ | βιβλαρίδιον; χρόνος ‘delay’; τελέω (perfect); wrath +ὀργίζω. Caught & fixed: Matthew 4:4 nested quote |
| Chapter 11 | 68KB | 19/19 | ✅ | ✅ | Two witnesses (church vs two prophets) stated honestly; WEB ‘day’ = ὥρα (11:13); ὀργίζω + ὀργή (11:18); pray +εὐχαριστέω |
| Chapter 12 | 62KB | 17/17 | ✅ | ✅ | Woman (people of God / Mary); δύναμις + ἐξουσία (12:10); θυμός (12:12); ἄλλος (another) |
| Chapter 13 | 64KB | 18/18 | ✅ | ✅ | Beasts; εἰκών (image); 666 (Nero gematria, 616 variant, and the symbolic reading) stated honestly; mark read honestly |
| Chapter 14 | 72KB | 20/20 | ✅ | ✅ | θυμός + ὀργή (14:10); κρίσις; κόπος + ἔργον (14:13); two harvests |
| Chapter 15 | 37KB | 8/8 | ✅ | ✅ | New **holy** family (ἅγιος, ὅσιος, ἁγιάζω), named in James–Revelation 14 notes; song of Moses and the Lamb |
| Chapter 16 | 67KB | 21/21 | ✅ | ✅ | κακός + πονηρός (16:2); ψυχή ζωῆς; WEB ‘Megiddo’ = Ἁρμαγεδών, read honestly; θυμός + ὀργή (16:19) |
| Chapter 17 | 62KB | 18/18 | ✅ | ✅ | Babylon = Rome and every Babylon; seven kings stated honestly; κρίμα; δύναμις + ἐξουσία (17:13) |
| Chapter 18 | 78KB | 24/24 | ✅ | ✅ | WEB ‘abundance’ = δύναμις (18:3); σῶμα + ψυχή (slaves, 18:13); κρίνω + κρίμα (18:20) |
| Chapter 19 | 71KB | 21/21 | ✅ | ✅ | Hallelujah; λόγος ‘The Word of God’; θυμός + ὀργή (19:15); 19:13 blood read both ways |
| Chapter 20 | 59KB | 15/15 | ✅ | ✅ | The millennium: premillennial, amillennial and postmillennial readings set out without forcing one; ἔτος (time); ἀνάστασις (rise) |
| Chapter 21 | 80KB | 27/27 | ✅ | ✅ | καινός vs νέος (new); σκηνή / σκηνόω; ἀρχή + τέλος. Caught & fixed: 21:6 quoted as the WEB reads it |
| Chapter 22 | 64KB | 21/21 | ✅ | ✅ | δοῦλος + λατρεύω (22:3); ἅγιος + ἁγιάζω (22:11); φιλέω (22:15); ταχύ |
| Final Masterclass Review | 16KB | — | ✅ | ✅ | Road Ahead → Genesis and Exodus, described in our own words since neither is on disk; the owner may change this later |

- **Book total:** 22 chapters, 404/404 verses, 3723 tagged words, 110 lexicon entries, 707 referenced quotations checked (exit 0).
  Every lexicon Strong's quote checked word for word against `strongs_def` / `derivation` (0 mismatches).
- **Word families:** 48 → 56 families, 351 → 379 words. New: **witness**, **crown**, **book**, **lamb**, **wrath**, **sword**, **judge**,
  **holy**. New members: darkness +σκοτίζω +σκοτόω; time +μήν; wrath +ὀργίζω; pray +εὐχαριστέω.
  Each new family is named in the notes of every verse that tags a member, in James, 1 Peter, 2 Peter, 1 John and Revelation.
- **Family-claim audit:** James, 1 Peter, 2 Peter, 1 John and Revelation all 0 / 0.
- **G2 all books `--strict`:** exit 0, 5266 referenced quotations. **G3** ✅ all 24 Revelation documents, and James, 1 Peter, 2 Peter and
  1 John re-rendered after their notes changed. Word-panel spot checks 24/24. Word-study regression 21/21. Cyrillic scan: 0.

### Book queue
| # | Book | Status |
|---|------|--------|
| 57 | Philemon (1 ch.) | waiting for the standard WEB text (bible-api.com) |
| 63 | 2 John (1 ch.) | waiting for the standard WEB text (npm stand-in on disk) |
| 64 | 3 John (1 ch.) | waiting for the standard WEB text (npm stand-in on disk) |
| 65 | Jude (1 ch.) | waiting for the standard WEB text (npm stand-in on disk) |
| 66 | Revelation | ✅ built & verified |
| — | — | **Paused by the owner after Revelation.** Changes to come later (e.g. the Revelation Road Ahead, the bridges around the one-chapter books) |

## 2026-11-29 — Philemon, 2 John, 3 John, Jude

The standard WEB text for the four one-chapter books was fetched from bible-api.com (the owner allowed the host)
and replaced the partial/stand-in files: Philemon 25, 2 John 13, 3 John 14, Jude 25 verses. Every existing quotation
of these books still verifies. `build/fetch-nt.mjs` now asks for the right verse ranges.

| Book | Document | Size | Tagged | G2 | G3 | Notes |
|------|----------|------|--------|----|----|-------|
| Philemon | Master Introduction | 8KB | — | ✅ | ✅ | Bridge from Titus (its Road Ahead) |
| Philemon | Chapter 1 | 61KB | 25/25 | ✅ | ✅ | 156 words; εὐχαριστέω + προσευχή (pray); ὥρα + αἰώνιος (time); σπλάγχνα (mercy) |
| Philemon | Final Masterclass Review | 11KB | — | ✅ | ✅ | Road Ahead → Hebrews, James |
| 2 John | Master Introduction | 7KB | — | ✅ | ✅ | Bridge from 1 John |
| 2 John | Chapter 1 | 42KB | 13/13 | ✅ | ✅ | 98 words; καινός (new); πονηρός (evil); the 'chosen lady' read both ways |
| 2 John | Final Masterclass Review | 9KB | — | ✅ | ✅ | Road Ahead → 3 John, Jude |
| 3 John | Master Introduction | 7KB | — | ✅ | ✅ | Bridge from 2 John |
| 3 John | Chapter 1 | 45KB | 14/14 | ✅ | ✅ | 100 words; κακός / ἀγαθός, κακοποιέω / ἀγαθοποιέω (v. 11); witness family |
| 3 John | Final Masterclass Review | 8KB | — | ✅ | ✅ | Road Ahead → Jude, Revelation |
| Jude | Master Introduction | 8KB | — | ✅ | ✅ | Bridge from 3 John |
| Jude | Chapter 1 | 81KB | 25/25 | ✅ | ✅ | 237 words; τηρέω vs φυλάσσω (hold); ἀΐδιος vs αἰώνιος (time); ζόφος + σκότος; οἶδα vs ἐπίσταμαι; ἀσεβής / ἀσέβεια / ἀσεβέω; κράτος + ἐξουσία. Michael and Moses' body, the Enoch quotation and the angels of v. 6 treated honestly |
| Jude | Final Masterclass Review | 9KB | — | ✅ | ✅ | Road Ahead → Revelation, Genesis |

- **Bridges fixed:** Hebrews now carries on from Philemon (its Road Ahead), and Revelation from Jude, so the canon
  runs Titus → Philemon → Hebrews and 1 John → 2 John → 3 John → Jude → Revelation.
- **Quotations:** Philemon 65, 2 John 66, 3 John 58, Jude 71 (exit 0). Lexicon Strong's quotes checked word for word (0 mismatches).
- **Word families:** 56 families, 380 words. New member: time +ἀΐδιος (everlasting, Jude 1:6).
- **Family-claim audit:** all four books 0 / 0. Older books' notes listed in FIXES-TODO §5.
- **G1** exit 0. **G2 all books `--strict`:** exit 0, 5526 referenced quotations. **G3** ✅ all documents of the four books, Hebrews
  and Revelation. Word-panel spot checks 16/16. Word-study regression passed. Cyrillic scan: 0.

### Book queue
| # | Book | Status |
|---|------|--------|
| 40–66 | Matthew – Revelation | ✅ the whole New Testament is built & verified |
| — | Haggai, Zechariah, Zephaniah, Malachi | ✅ on disk and built |
| — | Other Old Testament books | waiting for their WEB text; the Revelation and Jude Road Ahead point to Genesis |

## 2026-11-29 — Word-family names in the older books (FIXES-TODO §5)

Philemon–Jude merged (POP-WORD b0a0d57, Pages 30aaeec; Pages deploy ✅). Then, as the owner asked, the older books were
brought up to the family rule used since James: every tagged family word's note names its family.

- **Added:** 2,251 family sentences across Matthew – Hebrews and Haggai, Zechariah, Zephaniah, Malachi (Titus 42; the rest
  2,209). Each gives the word's sense from `sources/word-families.json`; where two or three members of one family meet in
  a verse, the sentence sets them side by side (‘Two words from the love family meet here: …’).
- **Hebrew families** are written ‘the Hebrew love / sin / power / time family’.
- **Six unbacked claims reworded:** 2 Corinthians 1:4, 2 Thessalonians 3:13, Hebrews 7:26, Hebrews 13:7, Luke 2:39, John 19:27.
- **Family-claim audit:** 0 / 0 in every book (31 books).
- **G1** exit 0. **G2 all books `--strict`:** exit 0. **G3** ✅ every document of the 22 changed books. Word-study regression passed.
  Cyrillic scan: 0.

## 2026-11-30 — Genesis

The first Old Testament book written at full MASTER-FORMAT depth, on branch `ccr-e5575242-rt9hz3`.

| Document | Size | Notes |
|---|---|---|
| Master Introduction | 9KB | bridges from Revelation's Road Ahead (tree of life, God dwelling with people) |
| Chapters 1–50 | 3.6MB in all (37–80KB each) | every verse tagged; 3 visual meditations, commentary, 5 lexicon entries, Holy Spirit revelation, life application, prayer, 3 story connections per chapter |
| Final Masterclass Review | 15KB | Road Ahead → Exodus (quoted exactly) and Leviticus (single quotes; not on disk yet) |

- **Hard passages** get the strongest reading plus one honest sentence: the days of creation, the sons of God, the flood,
  Babel, Melchizedek, the binding of Isaac, Jacob and Esau, the stolen blessing, the peeled rods, Jacob's wrestling, Dinah,
  Tamar, the 70 vs 75 count, Joseph's famine policy, Shiloh (49:10), and 50:20.
- **Hebrew word families:** 65 Hebrew families (116 families in all, 618 words). Genesis added the families create, image,
  earth, rule, spirit, life, bless, rest, holy, work, know, man, desire, pain, wisdom, offering, anger, kill, keep, destroy,
  righteous, fear, servant, divide, nation, language, sojourn, strife, word, judge, afflict, whole, cry, pray, children,
  oath, witness, test, lamb, mourn, maiden, law, jealous, deceive, hate, wine, assembly, gather, praise, wages, wrestle,
  clean, harlot, forget, remnant, sick, redeem, salvation, tribe and evil. It also extended sin, love, power, time and
  god-names. Earlier Genesis notes were patched whenever a word they already tagged joined a new family. `name-fams.py`
  named the new families in Haggai, Zechariah, Zephaniah and Malachi.
- **New gate — English in the verse:** every tag's `english` must appear in its WEB verse.
  - Genesis has 0 mismatches.
  - The four older OT books had 120 gloss-style values (e.g. ‘paneled / ceiled’). Each now names the exact WEB word.
  - Malachi 2:2 is retagged as the noun בְּרָכָה ‘blessings’.
  - 12,076 tags across the five OT books, 0 bad.
- **Gate results:**
  - G1 exit 0.
  - G2 `--strict` on all 32 books: exit 0, 6,543 referenced quotations.
  - G3 ✅ all 52 Genesis documents, plus Haggai, Zechariah, Zephaniah and Malachi.
  - Scroll test 23/23 (5 OT books open, 34 sealed).
  - Word-study regression passed.
  - Cyrillic scan 0. Family audit 0 / 0 and Strong's-definition check 0 in all five OT books.
- **Licence:** MIT (`LICENSE`, “Copyright (c) 2026 Alkapop”); the WEB text is public domain.

### Book queue
| # | Book | Status |
|---|------|--------|
| 1 | Genesis | ✅ built & verified |
| 2 | Exodus | next — WEB text already on disk |
| 40–66 | Matthew – Revelation | ✅ the whole New Testament is built & verified |
| — | Haggai, Zechariah, Zephaniah, Malachi | ✅ on disk and built |

## 2026-11-30 — Exodus

The second Old Testament book at full MASTER-FORMAT depth, on branch `ccr-e5575242-rt9hz3`.

| Document | Size | Notes |
|---|---|---|
| Master Introduction | 12KB | bridges from Genesis' Road Ahead (the names of the sons of Israel, the Pharaoh who didn't know Joseph, God remembering His covenant) |
| Chapters 1–40 | 3.0MB in all (36–124KB each) | every verse tagged; 3 visual meditations, commentary, 5 lexicon entries, Holy Spirit revelation, life application, prayer, 3 story connections per chapter. The building chapters (35–39) point back to the command verses of 25–31 and note what is new |
| Final Masterclass Review | 16KB | Road Ahead → Leviticus and Numbers, both quoted exactly from the WEB (fetched this session) |

- **Hard passages** get the strongest reading plus one honest sentence: the date of the exodus, the midwives, the bridegroom
  of blood (4:24–26), the hardening of Pharaoh's heart (with Romans 9), the name not known (6:3), the death of the firstborn,
  600,000 men and the 430 years, the Yam Suph, 17:16, the iniquity of the fathers (20:5; 34:7), the slavery laws and
  ‘eye for eye’ (21), the unborn child (21:22–23), the sorceress (22:18), the kid in its mother's milk, the conquest of
  Canaan (23), ‘they saw God’ (24:10–11), the Levites at the golden calf (32:27–29), God relenting (32:14) and ‘you will see
  my back’ (33:23).
- **Hebrew word families:** 102 Hebrew families (153 in all, 845 words). Exodus added multiply, remember, sign, harden,
  believe, joy, flee, feast, magic, serpent, plague, darkness & light, leaven, passover, glory, silence, song, deep, inherit,
  grumble, book, help, priest, cloud, trumpet, idol, atone, enemy, firstborn, dwell, ark, veil, garment, burn, laugh, good
  and willing. It extended many others (oath + covenant, afflict + oppress, love + mercy, law + yarah, time + toledot …).
  Earlier Genesis and Exodus notes were patched whenever a word they already tagged joined a family; `name-fams.py` named
  the new families in Haggai, Zechariah, Zephaniah and Malachi.
- **Quote references:** the verifier now checks Old Testament references too (all 39 OT book names). New check `noref`:
  commentary quotes in “…” must carry a reference. 24 older NT/OT quotes and 70 Genesis commentary quotes were fixed
  (reference added, or single quotes for a paraphrase).
- **Text fetched:** Leviticus 1–27 and Numbers 1–36 (WEB), ready for the next books.
- **Gate results:**
  - G1 exit 0.
  - G2 `--strict` on all 34 books: exit 0, 7,453 referenced quotations.
  - G3 ✅ all 42 Exodus documents and all 52 Genesis documents, plus Zechariah, Malachi and Zephaniah.
  - Scroll test 23/23 (6 OT books open, 33 sealed). Word-study regression 21/21.
  - English-in-verse: 22,071 tags across the six OT books, 0 bad. Cyrillic scan 0.
  - Family audit 0 / 0 and Strong's-definition check 0 in all six OT books.

### Book queue
| # | Book | Status |
|---|------|--------|
| 1 | Genesis | ✅ built & verified |
| 2 | Exodus | ✅ built & verified |
| 3 | Leviticus | ✅ built & verified |
| 4 | Numbers | ✅ built & verified |
| 5 | Deuteronomy | ✅ built & verified — the Torah is complete |
| 6 | Joshua | ✅ built & verified |
| 7 | Judges | ✅ built & verified |
| 8 | Ruth | ✅ built & verified |
| 9 | 1 Samuel | ✅ built & verified |
| 10 | 2 Samuel | ✅ built & verified |
| 11–12 | 1 and 2 Kings | next — WEB text already on disk |
| 40–66 | Matthew – Revelation | ✅ the whole New Testament is built & verified |
| — | Haggai, Zechariah, Zephaniah, Malachi | ✅ on disk and built |

## 2026-12-01 — Leviticus

The third Old Testament book at full MASTER-FORMAT depth, on branch `ccr-e5575242-rt9hz3`.

| Document | Size | Notes |
|---|---|---|
| Master Introduction | 9KB | bridges from Exodus' Road Ahead: the door Moses could not enter (Exodus 40:35), God calling from the tent (Leviticus 1:1) |
| Chapters 1–27 | 2.2MB in all | every verse tagged; 3 visual meditations, commentary, 5 lexicon entries, Holy Spirit revelation, life application, prayer, 3 story connections per chapter. Repeated ritual passages (1–7, 11–15) point back to the first occurrence |
| Final Masterclass Review | 12KB | Road Ahead → Numbers and Deuteronomy, both quoted exactly (Deuteronomy fetched this session) |

- **Hard passages** get the strongest reading plus one honest sentence: Nadab and Abihu's strange fire (10), clean and
  unclean food (11, with Mark 7:19 and Acts 10), childbirth impurity and the doubled period for a daughter (12), skin
  disease (13–14), bodily discharges (15), Azazel (16), the blood prohibition (17), the sexual laws including 18:22 / 20:13
  (with pastoral care and 1 Corinthians 6:11), the death penalties (20, 24), disability and the priesthood (21), the
  blasphemer and ‘eye for eye’ (24), slavery and the Jubilee (25), the curses including 26:29 (26), and the valuations and
  devoted persons of 27.
- **Hebrew word families:** 110 Hebrew families (162 in all, 928 words). Leviticus added near, accept, anoint, steal & rob,
  vow, naked & uncover, free & liberty, discipline and tithe, and extended many others (sin + guilt / trespass, clean +
  abomination / niddah / defile, holy + common / profane, sick + leprosy / boil, magic + mediums, glory + hadar,
  destroy + desolate, afflict + harshness, redeem + geullah, dwell + sukkah, assembly, trumpet, darkness + luminary …).
  Earlier Genesis and Exodus notes were patched (re-expanded after every patch); `name-fams.py` named the new families
  in Haggai, Zechariah and Malachi.
- **Text fetched:** Deuteronomy 1–34 (WEB). With it on disk, three NT quotations of Deuteronomy (1 Timothy 5,
  2 Corinthians 13, Hebrews 12) became checkable and were re-referenced to the NT verse they quote.
- **Gate results:**
  - G1 exit 0.
  - G2 `--strict` on all 35 books: exit 0 (559 referenced quotations in Leviticus).
  - G3 ✅ all 29 Leviticus documents, verse tap + lexicon panel, no console errors.
  - Scroll test (7 OT books open, 32 sealed) and word-study regression: 0 failures.
  - English-in-verse: 29,139 tags across the seven OT books, 0 bad. Cyrillic scan 0.
  - Family audit 0 / 0 and Strong's-definition check 0 in all seven OT books.

## 2026-12-02 — Numbers

The fourth Old Testament book at full MASTER-FORMAT depth, on branch `ccr-e5575242-rt9hz3`.

| Document | Size | Notes |
|---|---|---|
| Master Introduction | 8KB | bridges from Leviticus' Road Ahead: Numbers 1:1 in the Tent of Meeting, the cloud (9:15), the priestly blessing (6:24–26) |
| Chapters 1–36 | 3.1MB in all | every verse tagged; 3 visual meditations, commentary, 5 lexicon entries, Holy Spirit revelation, life application, prayer, 3 story connections per chapter. List chapters (1–4, 7, 26, 28–29, 33–34) are generated verse by verse with brief notes that still name every family |
| Final Masterclass Review | 12KB | Road Ahead → Deuteronomy and Joshua, both quoted exactly (Joshua fetched this session) |

- **Hard passages** get the strongest reading plus one honest sentence: the large census numbers (1, 26), the jealousy
  ordeal (5), quail and plague (11), Miriam's skin disease (12), the spies and the forty years (13–14), the
  Sabbath-breaker (15), Korah and the earth opening (16), the red heifer (19), Moses striking the rock (20), the bronze
  serpent (21), Balaam and the donkey (22–24), Baal Peor and Phinehas (25), women's vows (30), the Midianite war (31),
  Reuben and Gad east of the Jordan (32), driving out the inhabitants (33), the cities of refuge (35) and the daughters
  of Zelophehad (27, 36).
- **Hebrew word families:** 123 Hebrew families (174 in all, 998 words). Numbers added count / visit, separate &
  Nazirite, camp & journey, prophet, humble & meek, vision & dream, spy, rebel, gift, rock, avenge and refuge, and
  extended many others (anger, jealous, believe, trumpet + blow / alarm, assembly + meet, grumble, desire, gather, love +
  ‘for nothing’, good, harlot, sin + err / stray, create + creation, burn + burning, inherit + portion / possession,
  serpent + fiery serpent, remnant + fugitive, sign + banner, bless + Balaam's curse words, enemy + adversary (satan) /
  hostility, magic + divination / enchantment, deceive + lie / wiles, evil + iniquity, vow + bond, multiply, hate).
  Earlier Genesis, Exodus and Leviticus notes were patched (Leviticus via the `lvN.py` generators, each re-run with a
  clean diff) and re-expanded; `name-fams.py` named the new families in Zephaniah and Zechariah.
- **Text fetched:** Joshua 1–24 (WEB), for the Road Ahead.
- **Gate results:**
  - G1 exit 0.
  - G2 `--strict` on all 36 books: exit 0 (8,880 referenced quotations in all; 812 in Numbers).
  - G3 ✅ all 38 Numbers documents, verse tap + lexicon panel, no console errors.
  - Scroll test (8 OT books open, 31 sealed) 23/23 and word-study regression 21/21.
  - English-in-verse: 39,785 tags across the eight OT books, 0 bad. Cyrillic scan 0.
  - Family audit 0 / 0 and Strong's-definition check 0 in all eight OT books.

## 2026-12-02 — Speed, offline app, search & filters

The owner reported slow loading and that finding a book was hard on phones. Deuteronomy waits until this is done.

**Cause:** `index.html` loaded every finished book and both Strong's dictionaries up front. That was 26 MB raw, about 7 MB over the wire, before anything showed.

**Loading on demand**
- `build/emit-app.mjs` splits the data into one file per study document (506 files, median 41 KB).
- It also writes lexicon and concordance shards (500 Strong's numbers each), a search word list, per-book verse and study-note search files, and a catalog. The catalog holds titles, themes and content-hash file versions.
- `app/js/loader.js` fetches only what a page needs, as script files, so `file://` still works.
- The next chapter is fetched in the background. A load that fails shows a "Try again" card.
- Finished books appear automatically; there is no longer an `index.html` script tag to add.

**Speed** (`build/perf-check.cjs`: a phone on slow 4G with a 4× slower processor, gzip as on GitHub Pages)

| Page | Before | After |
|---|---|---|
| Home | 36.8 s to show, 7.12 MB | 1.3 s, 87 KB (29× faster, 84× less data) |
| A link to Genesis 1 | 37.0 s, 7.12 MB | 1.5 s, 103 KB (24× faster) |

**Search** (`app/js/search.js`)
- Opens from the top-bar button, the field on home, `/` or Ctrl+K. It covers the page as its own layer (`#/search?q=…`), so the phone's Back button closes it.
- It understands references and book abbreviations ("jn 3:16", "1 Cor 13:4-7", "song of songs 2"), book names, and chapter titles and themes.
- It searches the Bible text, with exact phrases first and "quoted" phrases matched exactly.
- It finds Hebrew and Greek words by Strong's number, the original word, a loose transliteration (chesed, shalom, torah, logos) or the English.
- Filters: result type, testament and one book.
- The **Include study notes** switch says how much each choice downloads (≈ 0.8 MB, or ≈ 4.8 MB with the notes the first time), and then shows "Study notes ready".
- Also: recent searches, suggestions and arrow-key navigation.

**Finding a book** (`app/js/nav.js`)
- **Home:** a Continue reading card, a search field and a Go-to button. Filter chips cover testament, reading status (Ready, In progress, Mastered) and group (Law … Revelation); they act on both the scroll and the shelf, and are remembered.
- **Go-to picker:** a bottom sheet on phones. Tap a book, then a chapter; sealed books are dimmed. Swipe down, Esc or Back closes it.
- **Journey pages** get a "Jump to a chapter" grid; study pages get a Chapters button.

**Offline app**
- `manifest.webmanifest` and icons make the site installable.
- `sw.js` is generated from `build/sw-template.js`. It precaches the app, keeps every page that has been read, opens without a connection, and shows a "Refresh" notice after a new deploy.
- Journey pages offer "Save for offline", which saves every study, the lexicon, the concordance and the verses of that book.

**Animations:** unchanged — the scroll unroll, ink-in verses, progress rod, parallax, reveals and the veil.

**Checks**
- G1 passes; G2 `--strict` passes on all 35 books.
- G3 passes on all 506 documents (35 books, with the interaction check).
- New G5 `build/app-test.cjs`: 104/104 checks pass, on both `file://` and http. It covers:
  - the concordance shards matching a fresh scan;
  - parsing and search, filters and Back;
  - the picker and continue reading;
  - the lexicon;
  - the service worker, offline mode, saving a book, the update notice and the error card;
  - layout at 360, 390, 768 and 1280 px;
  - reduced motion and the animations.
- Scroll test 23/23 and word-study regression 21/21 pass unchanged.

## 2026-12-02 — Deuteronomy (the Torah complete)

The fifth Old Testament book at full MASTER-FORMAT depth, on branch `ccr-e5575242-rt9hz3`. With it the five books of Moses are finished.

| Document | Size | Notes |
|---|---|---|
| Master Introduction | 12KB | bridges from Numbers' Road Ahead: Deuteronomy 1:1 beyond the Jordan, remember the wilderness (8:2-3), the Shema (6:4-5), choose life (30:19) |
| Chapters 1–34 | 2.5MB in all | every verse tagged (8,766 word tags); 3 visual meditations, commentary, 5 lexicon entries, Holy Spirit revelation, life application, prayer, 3 story connections per chapter. Retelling chapters (1–3, 5, 9–10) point back to Exodus and Numbers and say what Moses adds |
| Final Masterclass Review | 12KB | Road Ahead → Joshua and Judges, both quoted exactly (Judges fetched this session); also sums up all five books of Moses |

- **Hard passages** get the strongest reading plus one honest sentence: the herem / destruction of the Canaanites
  (2, 7, 20), the stubborn son (21), the captive wife (21), the hanged man's curse (21; Galatians 3:13), the marriage and
  sexual laws (22, 24; Matthew 19), the exclusions from the assembly (23), the severe penalty of 25:11-12, Amalek (25),
  the curses including the siege famine (28), the 'sons of God' reading of 32:8, the Divine Warrior imagery (32), and
  who wrote the account of Moses' death (34).
- **Hebrew word families:** 130 Hebrew families (181 in all, 1,063 words). Deuteronomy added hear, heart, teach & learn,
  choose, cling, circumcise and rain, and extended fear, grumble, anger, harden, inherit, wisdom, test, sick, idol,
  righteous (+ condemn, injustice), deceive, dwell, desire, rebel, free, joy, magic, harlot, silence, bless (+ cursing,
  'how happy'), clean (+ detestable thing), god-names (+ Eloah), wine (+ drunk), assembly and love. Earlier Genesis and
  Exodus drafts and the Leviticus, Numbers and Deuteronomy generator scripts were patched and re-expanded with clean
  diffs; `name-fams.py` named the new families in Haggai and Zechariah.
- **Text fetched:** Judges 1–21 (WEB), for the Road Ahead.
- **Tests updated:** `build/app-test.cjs` now expects Deuteronomy in the "Ready to read" filter; the scroll test expects
  9 OT books open and 30 sealed.
- **Gate results:**
  - G1 exit 0.
  - G2 `--strict` on all 37 books: exit 0 (9,511 referenced quotations in all; 631 in Deuteronomy).
  - G3 ✅ all 36 Deuteronomy documents, verse tap + lexicon panel, no console errors.
  - G5 app test 104/104; scroll test 23/23; word-study regression 21/21.
  - English-in-verse: 48,551 tags across the nine OT books, 0 bad. Cyrillic scan 0.
  - Family audit 0 / 0 and Strong's-definition check 0 in all nine OT books.

## 2026-12-07 — Joshua

The sixth Old Testament book and the first history book, at full MASTER-FORMAT depth, on branch `ccr-e5575242-rt9hz3`.

| Document | Size | Notes |
|---|---|---|
| Master Introduction | 7KB | bridges from Deuteronomy's Road Ahead: Moses' death (Deuteronomy 34), Joshua 1:1-9 |
| Chapters 1–24 | 1.8MB in all | every verse tagged; 3 visual meditations, commentary, 5 lexicon entries, Holy Spirit revelation, life application, prayer, 3 story connections per chapter. Allotment and list chapters (12–21) are generated verse by verse with brief notes that still name every family |
| Final Masterclass Review | 10KB | Road Ahead → Judges and Ruth, both quoted exactly (Ruth fetched this session) |

- **Hard passages** get the strongest reading plus one honest sentence: Rahab's lie (2), the herem and the destruction
  of Jericho and Ai (6–8), Achan's family (7), the Gibeonite treaty (9), the sun standing still (10), the extent of the
  conquest against Judges 1 and the towns not taken (13, 15:63, 16:10, 17:12-13), the town-count mismatches in the
  allotment lists, ‘Judah at the Jordan’ (19:34), Gath Rimmon repeated in 21:25, 21:45 beside the unconquered towns,
  the altar of witness (22), and mixed marriage as a matter of faith, not race (23:12).
- **Hebrew word families:** 182 families in all, 1,078 words. Joshua added the hide family (and named it in earlier
  Genesis–Deuteronomy notes and Zephaniah 2:3), and extended hide, man (+ gever), remnant (+ sarid), rest, love,
  rebel (+ mered), jealous (+ qanno) and darkness (+ maaphel).
- **Text fetched:** Ruth 1–4 (WEB), for the Road Ahead.
- **Tests updated:** the scroll test expects 10 OT books open and 29 sealed. The app test's "Ready to read" check runs
  with the Law group selected, so it still expects the five books of Moses.
- **Gate results:**
  - G1 exit 0.
  - G2 `--strict` on all 38 content folders: exit 0 (9,926 referenced quotations in all; 415 in Joshua).
  - G3 ✅ all 26 Joshua documents, verse tap + lexicon panel, no console errors.
  - G5 app test 104/104; scroll test 0 failures; word-study regression 0 failures.
  - English-in-verse: 0 bad in all ten OT books. Cyrillic scan 0.
  - Family audit 0 / 0 and Strong's-definition check 0 in all ten OT books.

## 2026-12-07 — Judges

The seventh Old Testament book at full MASTER-FORMAT depth, on branch `ccr-e5575242-rt9hz3`.

| Document | Size | Notes |
|---|---|---|
| Master Introduction | 7KB | bridges from Joshua's Road Ahead: Joshua's death, the generation that did not know Yahweh (2:10-12), the cycle of sin, oppression, crying out and deliverance |
| Chapters 1–21 | 1.7MB in all | every verse tagged; 3 visual meditations, commentary, 5 lexicon entries, Holy Spirit revelation, life application, prayer, 3 story connections per chapter |
| Final Masterclass Review | 10KB | Road Ahead → Ruth and 1 Samuel, both quoted exactly (1 and 2 Samuel fetched this session) |

- **Hard passages** get the strongest reading plus one honest sentence: the incomplete conquest (1), Ehud and Eglon (3),
  Jael and Sisera (4–5), Gideon's fleece and ephod (6–8), Abimelech (9), Jephthah's vow and his daughter (11),
  Samson's character, the Spirit's power on a flawed man, and his death as a warrior's act rather than a pattern (13–16),
  Micah's household idol (17), Dan's theft and Moses' grandson with the suspended-nun 'Manasseh' (18), Gibeah handled
  pastorally beside Sodom, with a word to survivors of abuse (19), the civil war where justice became slaughter (20),
  and the rash oaths, Jabesh Gilead and the Shiloh abductions, named as wrong (21).
- **Hebrew word families:** 184 families in all, 1,102 words. Judges added the Hebrew riddle family (חִידָה, חוּד,
  מָשָׁל) and extended steal, song, help, test, fear, sign, salvation (+ teshuah), sleep (renamed 'Sleep, Deep Sleep &
  Waking', + yaqats), laugh (+ sachaq), deceive (+ kazav), righteous (+ yashar), oath (+ alah), wages (+ sakar),
  silence (+ chashah) and evil (+ beliyyaal). Earlier notes were patched to name them (Genesis 9, 30, 41;
  Numbers 12, 21, 23, 24; Deuteronomy 13, 15, 23, 28; Malachi 3).
- **Text fetched:** 1 Samuel 1–31 and 2 Samuel 1–24 (WEB), for the Road Ahead. `build/fetch-nt.mjs` now maps the
  numbered OT books and Song of Solomon.
- **Fixed:** an old Malachi 1 quote of 2 Samuel 24:24 ('that which costs me nothing') is now the exact WEB text, which
  the verifier can check now that 2 Samuel is on disk.
- **Tests updated:** the scroll test expects 11 OT books open and 28 sealed. The app test's "Ready to read" check runs
  with the Law group selected, so it still expects the five books of Moses.
- **Gate results:**
  - G1 exit 0.
  - G2 `--strict` on all 38 content folders: exit 0 (10,318 referenced quotations in all; 390 in Judges).
  - G3 ✅ all 23 Judges documents, verse tap + lexicon panel, no console errors.
  - G5 app test 104/104 (one run hit a timing flake on the picker's Escape check; the rerun passed). Scroll test 0
    failures; word-study regression 0 failures.
  - English-in-verse: 0 bad in every Judges chapter. Cyrillic scan 0.
  - Family audit 0 / 0 and Strong's-definition check 0 in all eleven OT books.

## 2026-12-07 — Ruth

The eighth Old Testament book at full MASTER-FORMAT depth, on branch `ccr-e5575242-rt9hz3`.

| Document | Size | Notes |
|---|---|---|
| Master Introduction | 8KB | bridges from Judges' Road Ahead: ‘in the days when the judges judged’, the same town of Bethlehem, ‘right in whose eyes?’, and the missing king |
| Chapters 1–4 | 167KB in all | every verse tagged; 3 visual meditations, commentary, 5 lexicon entries, Holy Spirit revelation, life application, prayer, 3 story connections per chapter |
| Final Masterclass Review | 8KB | Road Ahead → 1 and 2 Samuel, both quoted exactly |

- **Hard passages** get the strongest reading plus one honest sentence: Elimelech's move to Moab and the sons' Moabite
  marriages (1), Naomi's bitter lament against the Almighty (1:20-21), the midnight scene at the threshing floor read as
  a bold but pure marriage proposal, with the suggestive vocabulary named honestly (3), the redeemer and husband's-brother
  laws and the sandal custom (4), and the Moabite in Yahweh's assembly (Deuteronomy 23:3).
- **Hebrew word families:** 186 families in all, 1115 words. Ruth added the Hebrew return family (שׁוּב, סוּר, פָּנָה,
  הָפַךְ) and the Hebrew bitter family (מָרַר, מַר, מְרֹר, מָרָה, מָרָא), and extended know (+ נָכַר, מוֹדַע, מוֹדַעַת)
  and work (+ פֹּעַל). `name-fams.py` named the new families in about 130 earlier Old Testament notes (391 sentences,
  now written as ‘lemma (translit) is from the X family: sense’). These sentences live only in `content/`, so after
  re-expanding any older chapter, re-run `name-fams.py` on that book.
- **Tests updated:** the scroll test expects 12 OT books open and 27 sealed.
- **Gate results:**
  - G1 exit 0.
  - G2 `--strict` on all 39 content folders: exit 0 (10,438 referenced quotations in all; 120 in Ruth).
  - G3 ✅ all 6 Ruth documents, verse tap + lexicon panel, no console errors.
  - G5 app test 104/104; scroll test 0 failures; word-study regression 0 failures.
  - English-in-verse: 0 bad in every Ruth chapter. Cyrillic scan 0.
  - Family audit 0 / 0 and Strong's-definition check 0 in all twelve OT books.

## 2026-12-08 — 1 Samuel

The ninth Old Testament book at full MASTER-FORMAT depth, on branch `ccr-e5575242-rt9hz3`.

| Document | Size | Notes |
|---|---|---|
| Master Introduction | 8KB | bridges from Ruth's Road Ahead: David's name at the end of Ruth, Elkanah of the hill country of Ephraim, Shiloh when Yahweh's word was rare, and ‘give us a king’ |
| Chapters 1–31 | 2.3MB in all | every verse tagged; 3 visual meditations, commentary, 5 lexicon entries, Holy Spirit revelation, life application, prayer, 3 story connections per chapter |
| Final Masterclass Review | 12KB | Road Ahead → 2 Samuel and 1 Kings, both quoted exactly |

- **Hard passages** get the strongest reading plus one honest sentence:
  - Eli's sons (2);
  - the ark among the Philistines, and Beth Shemesh (5–6);
  - whether asking for a king was a sin (8–12);
  - Saul's rejection and the ban on Amalek (13, 15);
  - God ‘regretting’ Saul's kingship (15:11 versus 15:29);
  - the evil spirit from Yahweh (16:14);
  - Goliath's height (17);
  - David and Jonathan read honestly as covenant friendship;
  - David's lies at Nob and the slaughter of the priests (21–22);
  - respect for Yahweh's anointed (24, 26), which is not a rule that abuse must be hidden;
  - Abigail, and polygamy (25);
  - David's raids among the Philistines (27);
  - the medium of Endor (28);
  - Saul's death, compared with the Amalekite's story in 2 Samuel 1 (31), and treated pastorally.
- **Hebrew word families:** 201 families in all, 1229 words.
  - **New in 1 Samuel (15):** ask, exalt, despise, news, forsake, small, reproach, vain, fool, wait, spoil, bow & worship, relent, see and war.
  - **Extended:** 66 new members in older families, including rule +מֶלֶךְ (king), idol +עָצָב and afflict +יָצַר.
  - `name-fams.py` named them in earlier OT notes.
- **Also fixed:**
  - Luke 9 quoted 2 Kings 4 in an older wording; it now quotes the exact WEB of 2 Kings 4:44, which is now on disk.
  - Search set `data-done` too early, before the loading jobs were counted. The first render now waits for them, which fixes a race in the G5 phrase-ranking test.
- **Tests updated:** the scroll test expects 13 OT books open and 26 sealed.
- **Gate results:**
  - G1 exit 0.
  - G2 `--strict` on all 40 content folders: exit 0 (710 referenced quotations in 1 Samuel).
  - G3 ✅ all 33 1 Samuel documents, verse tap + lexicon panel, no console errors.
  - G5 app test 104/104; scroll test 0 failures; word-study regression 21/21.
  - English-in-verse: 0 bad in every 1 Samuel chapter. Cyrillic scan 0.
  - Family audit 0 / 0 and Strong's-definition check 0 in all thirteen OT books.

## 2026-12-08 — 2 Samuel

The tenth Old Testament book at full MASTER-FORMAT depth, on branch `ccr-e5575242-rt9hz3`.

| Document | Size | Notes |
|---|---|---|
| Master Introduction | 8KB | bridges from the 1 Samuel Road Ahead: the same days at Ziklag, Judah anointing David, Jabesh Gilead, all Israel anointing him, and the promise of 7:16 |
| Chapters 1–24 | 2.0MB in all | every verse tagged; 3 visual meditations, commentary, 5 lexicon entries, Holy Spirit revelation, life application, prayer, 3 story connections per chapter |
| Final Masterclass Review | 16KB | Road Ahead → 1 and 2 Kings, both quoted exactly |

- **Hard passages** get the strongest reading plus one honest sentence:
  - the Amalekite's story against 1 Samuel 31 (1);
  - Joab's murders of Asahel's killer Abner, and later Amasa (3, 20);
  - Uzzah (6);
  - David and Bathsheba and the murder of Uriah, with Bathsheba not blamed (11–12);
  - the death of the child (12);
  - Amnon and Tamar, handled pastorally, with Tamar's voice heard (13);
  - Absalom's revolt and David's concubines (15–16, 20), read as victims;
  - Shimei's pardon, with 1 Kings 2 later (16, 19);
  - the Gibeonite execution weighed against Deuteronomy 24:16 (21);
  - ‘my righteousness’ in David's song read in context (22);
  - the census: Yahweh or Satan inciting (24, with 1 Chronicles 21 paraphrased), and the number and price differences.
- **Hebrew word families:** 206 families in all, 1293 words.
  - **New in 2 Samuel (5):** break, lame, devise, weary, and sprout & branch.
  - **Extended:** dozens of new members in older families, including rule +שַׂר, sleep +שָׁכַב, dwell +יָשַׁב, salvation +יֶשַׁע, refuge +מִשְׂגָּב and count +מָנָה.
  - `name-fams.py` named them in earlier OT notes.
- **Tests updated:** the scroll test expects 14 OT books open and 25 sealed.
- **Gate results:**
  - G1 exit 0.
  - G2 `--strict` on all 41 content folders: exit 0 (657 referenced quotations in 2 Samuel).
  - G3 ✅ all 26 2 Samuel documents, verse tap + lexicon panel, no console errors.
  - G5 app test 104/104; scroll test 0 failures; word-study regression 21/21.
  - English-in-verse: 0 bad in every 2 Samuel chapter. Cyrillic scan 0.
  - Family audit 0 / 0 and Strong's-definition check 0 in all fourteen OT books.

## 2026-12-14 — 1 Kings

The eleventh Old Testament book at full MASTER-FORMAT depth, on branch `ccr-e5575242-rt9hz3`.
The WEB text of 1 and 2 Chronicles was fetched first, so parallel passages and the Road Ahead quote it exactly.

| Document | Size | Notes |
|---|---|---|
| Master Introduction | 6KB | bridges from the 2 Samuel Road Ahead: David's oath (1:30), his charge (2:2), Solomon's throne established (2:12), the prayer for wisdom (3:9), 8:27 and 11:4 |
| Chapters 1–22 | 2.2MB in all | every verse tagged; 3 visual meditations, commentary, 5 lexicon entries, Holy Spirit revelation, life application, prayer, 3 story connections per chapter |
| Final Masterclass Review | 11KB | Road Ahead → 2 Kings and 1 Chronicles, both quoted exactly |

- **Hard passages** get the strongest reading plus one honest sentence:
  - the executions of Adonijah, Joab and Shimei (2);
  - Pharaoh's daughter, and Solomon's 700 wives (3, 11);
  - the two prostitutes (3);
  - forced labour (5, 9);
  - 'will God in very deed dwell on the earth?' (8);
  - the deceived man of God and the lion (13);
  - the good child's death, the coarse idiom, and cult prostitutes (14–15, 22);
  - Hiel's sons: foundation sacrifice or curse (16);
  - Elijah's killing of the Baal prophets, set beside Deuteronomy 13 and Luke 9:54–56 (18);
  - Elijah's despair (19);
  - the prophet's companion killed by a lion; Ahab sparing Ben Hadad (20);
  - judgment delayed to Ahab's son (21);
  - the lying spirit (22), with God's own truthfulness (Numbers 23:19, Hebrews 6:18).
- **Hebrew word families:** 207 families in all, 1318 words.
  - **New in 1 Kings (1):** tear & rend (קָרַע, קְרָעִים, פָּרַע, טָרַף, נָתַשׁ, פָּרַק).
  - **Extended:** desire +חֵשֶׁק +חָפֵץ +מַחְמָד; rule; gift +שֹׁחַד; return +סָבַב; garment +אַדֶּרֶת; silence +דְּמָמָה; anger +זָעֵף; clean +תָּעַב; devise +בָּדָא; and others.
  - `name-fams.py` named them in earlier OT notes.
- **Tests updated:** the scroll test expects 15 OT books open and 24 sealed.
- **Gate results:**
  - G1 exit 0.
  - G2 `--strict` on all 42 content folders: exit 0 (602 referenced quotations in 1 Kings).
  - G3 ✅ all 24 1 Kings documents, verse tap + lexicon panel, no console errors.
  - G5 app test 104/104; scroll test 0 failures; word-study regression 0 failures.
  - English-in-verse: 0 bad in every 1 Kings chapter. Cyrillic scan 0.
  - Family audit 0 / 0 and Strong's-definition check 0 in all fifteen OT books.
- **Next in the queue:** 2 Kings (its WEB text is on disk).

## 2026-12-21 — 2 Kings

The twelfth Old Testament book at full MASTER-FORMAT depth, on branch `2kings-draft`.

| Document | Notes |
|---|---|
| Master Introduction | bridges from the 1 Kings Road Ahead: Elijah's anointing commission (1 Kings 19:16), Ahab's house under judgment (1 Kings 21:21), the heart that drifted |
| Chapters 1–25 | 719 verses, every verse tagged; 3–5 visual meditations, commentary, 5 lexicon entries, Holy Spirit revelation, life application, prayer, 3 story connections per chapter |
| Final Masterclass Review | Road Ahead → 1 Chronicles and 2 Chronicles, both quoted exactly |

- **Depth:** 2,760 characters per verse on average (content metric), every chapter at or above 2,700. 1 Kings is about 1,880; Ephesians about 2,710.
- **Hard passages** get the strongest reading plus one honest sentence: the fire on the captains (1), the bears (2), Moab's king sacrificing his son (3), Elisha and Gehazi (5), the famine mothers (6), Jehu and Athaliah (9–11), Elisha's bones (13), Ahaz (16), the angel at Jerusalem (19), Hezekiah's pride (20), Manasseh (21), Josiah's death (23), the fall of Jerusalem (24–25).
- **Quoting limit:** Psalms, Isaiah, Proverbs, Jeremiah, Hosea, Amos, Jonah and Ezra are not in `sources/bible/`, so they appear only as single-quoted paraphrase.
- **Gate results:**
  - G1 exit 0 (43 books, 707 documents).
  - G2 `--strict` exit 0 (859 referenced quotations in 2 Kings).
  - G4 app copied into POP-WORD-PAGES; the only real changes are the 2 Kings files, catalog, concordance and search shards, index.html hashes and sw.js.
  - G3 (render check) and G5 (app test) not run: Playwright and Chromium are not installed on this machine.
- **Human-check follow-up (done):**
  - Chapter 25 dates and archaeology corrected: siege start 588 BC given as the usual reckoning with the 587/586 debate noted; the siege length (about eighteen months) no longer contradicts the dates; four named commanders (not five); the Jaazaniah seal is from Tell en-Nasbeh, not Lachish; the Babylonian ration tablets date from about 592 BC, before the release; the 561 BC date is hedged.
  - Hebrew name etymologies in chapters 2-5 (Gehazi, Jehoram, Naaman, sneeze, Elisha's double portion and others) checked against the offline Strong's dictionary and standard glosses: no change needed.
  - Word tags in chapters 10-19 audited against Strong's: five fixes (Rezin 16:5 H7276 to H7526; Jews 16:6 H3063 to H3064; 17:7 children to Israel; duplicate Lord removed 19:23; Edomites 8:21 H130 to H123).
- **Next in the queue:** 1 Chronicles (parallel to Samuel and Kings; its WEB text is on disk).

### 2 Kings brought into the house style (2026-12-21, branch `ccr-e5575242-rt9hz3`)
2 Kings was written on `main` before `build/notes.mjs` and `build/audit-book.mjs` existed, so after merging it:
- **Verse notes (all 719):** each now opens with its Hebrew phrase and the WEB verse in “…”, then the Yahweh
  lead-in and one family clause per tagged member, composed by `composeNote()`.
  - 63 notes that began in English got their first Hebrew phrase as the lead.
  - 171 opening ‘…’ renderings that repeated at least 80% of the now-quoted WEB verse's words were dropped. About
    30 of them differed from the WEB by three or more words; each was re-read, and the note itself still gives
    any literal wording it discusses.
  - Family asides already written by hand were not repeated.
- **Lexicon (125 insights):** each opens with its Strong's definition and family clause (`composeInsight()`).
  The `"H1875 (ask שָׁאַל, …, H7592)"` sibling form stays, as in every other book.
- **Tags:** four given English that is word for word in the verse: 23:18 ‘no one’, 23:34 ‘took’, 24:20 ‘cast’, 25:6 ‘carried’.
- **Hard passages:** 26 shrugs replaced with the strongest reading and its evidence. Examples:
  - 3:27, whose wrath: קֶצֶף is most often God's, with v. 14 (offered as a reading);
  - 6:25, the dove's dung, read literally: the softened marginal reading, and vv. 28–29;
  - 8:4, Gehazi before the king: still ‘the servant of the man of God’, so before 5:27;
  - 12:6–8, money and duty in the same hands, and 12:18 with 2 Chronicles 24:17–24;
  - 21:16, whose blood: an inference from v. 10, and called one;
  - 21:23, the coup: v. 24;
  - 22:14, why Huldah: v. 14.
- **Two notes reworded** so that a book reference no longer follows the verse quotation (21:11, 23:13); G2 had
  paired them as WRONG-REF.
- **Checks:**
  - `audit-book.mjs 2kings`: english, family, shape, strongs, cyrillic, selfsib, homonym and hedge all 0
    (`kin` 145 is advice only);
  - G2 `--strict` exits 0 (860 quotations);
  - G3 ✅ all 27 documents, with verse tap and lexicon panel, and no console errors. This is its first G3 run.

## 2026-12-21 — 1 Chronicles

The thirteenth Old Testament book at full MASTER-FORMAT depth, on branch `ccr-e5575242-rt9hz3` (POP-WORD PR #31).

| Document | Size | Notes |
|---|---|---|
| Master Introduction | 8KB | bridges from the 2 Kings Road Ahead: Jehoiachin lifted up (2 Kings 25:27, 29), Jeconiah's line to Zerubbabel (3:17, 19), the exile's verdict (9:1) and Saul's (10:13), the house fire cannot burn (17:14) |
| Chapters 1–29 | 2.3MB in all | every verse tagged; visual meditations, commentary, 5 lexicon entries, Holy Spirit revelation, life application, prayer, 3 story connections per chapter |
| Final Masterclass Review | 13KB | Road Ahead → 2 Chronicles, quoted exactly, and Ezra, paraphrased because Ezra is not in `sources/bible/` |

- **Written with the new tools from the start:**
  - drafts as `Hebrew | note`, composed by `expand-draft.mjs`;
  - checked by `audit-book.mjs` chapter by chapter;
  - mid-book G3 run by `preview-check.sh`.
- **Name-list verses (1–9)** each give a name meaning, from the Strong's derivation or a checked Scripture link,
  and one line the reader can act on.
- **Hard passages** get the strongest reading with its evidence:
  - Saul's death and God's verdict (10:13–14);
  - Satan and 2 Samuel 24:1 (21:1);
  - the census totals, an unfinished count (21:5; 27:24);
  - ‘a man of war’ (22:8; 28:3);
  - the Levite ages (23:24–27);
  - Asahel's division (27:7);
  - Solomon made king ‘the second time’ (29:22).
- **Word families:** 207 families, 1319 words.
  - The pain family gains עֹצֶב (H6090), and the H4686 refuge sense is reworded.
  - The engine now picks root-sharing siblings and never contrasts a word with itself.
  - Four `other` senses: H2490 ‘began’, H2491 ‘slain’, H3885 ‘lodge’, H1540 ‘exile’.
- **Gate results:**
  - G1 exit 0: 44 books, 738 documents.
  - G2 `--strict` exits 0 on all content folders (645 referenced quotations in 1 Chronicles).
  - `audit-book.mjs 1chronicles`: every check 0 (`kin` 78 is advice only).
  - G3 ✅ all 31 1 Chronicles documents and all 27 2 Kings documents, with verse tap and lexicon panel, and no
    console errors.
  - G5 app test 104/104.
  - `perf-check.cjs` against `main`: home 1.1 s and Genesis 1 1.6 s, unchanged.
- **Next in the queue:** 2 Chronicles (its WEB text is on disk).

## 2026-12-22 — 2 Chronicles

The fourteenth Old Testament book at full MASTER-FORMAT depth, on branch `ccr-e5575242-rt9hz3` (POP-WORD PR #32).

| Document | Size | Notes |
|---|---|---|
| Master Introduction | 10KB | bridges from the 1 Chronicles Road Ahead: the plans and the house, the charge (1 Chronicles 28:9 with 15:2), the song and the cloud, the promise and the lamp (21:7) |
| Chapters 1–36 | 3.7MB in all | 822 verses, each with a full note (chapter averages about 1,130–1,260 characters of original prose); 8,812 tags |
| Final Masterclass Review | 14KB | Road Ahead → Ezra and Nehemiah, both quoted exactly |

- **Sources added:** WEB text of Ezra and Nehemiah in `sources/bible/`.
- **New check, kept outside the repo:** every tag's Strong's id was compared with the numbered Hebrew text of its own
  verse (Open Scriptures Hebrew Bible). 2 Chronicles has 0 mismatches. The same check on 2 Kings and 1 Chronicles
  found ids to correct; they were fixed the same day (see the next entry).
- **Hard passages** get the strongest reading with its evidence, and an inference is called one:
  - numbers that differ from Kings (2:2; 3:15; 4:5; 9:25) and the army lists (13:3, 17; 14:8–9);
  - the high places (14:5 with 15:17) and the years of Asa (15:19; 16:1);
  - the lying spirit (18:18–22); Elijah's letter (21:12);
  - Ahaziah's age (22:2 with 2 Kings 8:26) and death (22:9);
  - Zechariah stoned (24:20–22); the ten thousand (25:12); Uzziah's leprosy (26:19–21);
  - Ahaz's age (28:1); Hezekiah's tribute (32:2) and test (32:31);
  - Manasseh's prayer, which Kings does not tell (33:12–13 with 2 Kings 23:26; 24:3–4);
  - Josiah's death (34:28; 35:20–24);
  - Jehoiachin's age (36:9 with 2 Kings 24:8), Zedekiah ‘his brother’ (36:10), the seventy years (36:21).
- **Word families:** unchanged, 207 families, 1319 words.
- **Gate results:**
  - G1 exit 0: 45 books, 776 documents.
  - G2 `--strict` exits 0 on all content folders (297 referenced quotations in 2 Chronicles).
  - `audit-book.mjs 2chronicles`: every check 0 (`kin` 195 is advice only).
  - G3 ✅ all 38 documents, with verse tap and lexicon panel, and no console errors.
  - G5 app test 104/104.
  - Speed unchanged: the home page appears at about 1.09 s in both the old and the new build (8 interleaved runs each).
    `perf-check.cjs` itself prints either 1.1 s or 1.5 s for both builds, because of how it polls the page.
- **Next in the queue:** Ezra (its WEB text is on disk).

## 2026-12-22 — Corrections: 2 Kings, 1 Chronicles and 14 quotations

The errors logged while writing 2 Chronicles, corrected on branch `ccr-e5575242-rt9hz3`. Details and the short list of
tags kept on purpose are in `FIXES-TODO.md`.

| Work | 2 Kings | 1 Chronicles |
|---|---|---|
| Tags corrected | 206 | 72 |
| Tags removed (no Hebrew word behind the English, or already tagged) | 50 | 31 |
| Opening Hebrew phrases corrected | 184 | 69 |
| Tags still flagged, each explained in `FIXES-TODO.md` | 3 | 5 |

- **Notes rewritten where they explained the wrong word**, among them 2 Kings 5 (‘heal’ is אָסַף, to take away), 5:21
  (Naaman ‘fell’ from his chariot), 9:24 (Jehu ‘filled his hand with the bow’), 10:30, 12:21 (Jozacar and Jozabad),
  16:5 and 20:4 (which reading says ‘city’ and which says ‘court’; the note had them reversed).
- **Quotations:** the 14 “…” quotes from books we do not hold, in 1 Corinthians, Acts, Colossians, Deuteronomy, John,
  Luke, Romans and Zechariah, now quote a New Testament verse we hold or are paraphrases.
- **Gate results:**
  - G1 exit 0: 45 books, 776 documents. G2 `--strict` exits 0 on all content folders.
  - `audit-book.mjs`: every check 0 in 2 Kings and 1 Chronicles (`kin` is advice only).
  - G3 ✅ 2 Kings, 1 Chronicles and the eight older books. G5 app test 104/104.
- **Next in the queue:** Ezra (its WEB text is on disk).

## 2026-12-22 — Corrections: word tags in all 45 books

The same word check, now kept in the repo as `build/check-words.mjs`, run on every book. Details are in `FIXES-TODO.md`.

- **Old Testament:** wrong Strong's ids corrected and tags removed where the Hebrew has no such word, from Genesis to
  1 Kings and in Haggai and Malachi, with their notes, family clauses and lexicon entries; opening phrases follow the
  verse; hedged passages give the strongest reading with its evidence.
- **New Testament:** ids follow the Byzantine text and every tag's English is the verse's own words.
- **Also:** a stray word in 107 notes of 1 Samuel; a wrong ‘army’ / Yahweh contrast; a typo in one Strong's definition.
- The older note layout was brought into line in the second sweep (next entry).

## 2026-12-22 — Second sweep: quotations, Greek openings, word studies, older layout

Details in `FIXES-TODO.md`. New: `build/check-quotes.mjs`, `build/check-refs.mjs`, `build/check-all.sh`, two more
rules in `build/check-words.mjs`, and the lessons section in `CLAUDE.md`.


## 2026-12-22 — Ezra, part one: Master Introduction and chapters 1–3 (book in progress)

Ezra is **not finished and not in the app**: the build validates `content/ezra/` and does not compile it until the
Master Introduction, all ten chapters and the Final Review are there.

- **Written:** the Master Introduction and chapters 1–3 (94 verses, a note on each, all nine sections per chapter).
- **Word families:** added captivity/exile (גּוֹלָה, שְׁבִי, שִׁבְיָה, שָׁבָה, שְׁבוּת) and foundation/base
  (יָסַד, יְסוֹד, מָכוֹן, מְכוֹנָה), now 209 families. 86 notes in 12 older books gained the one family sentence.
- **Composer:** a note ending on a question or exclamation no longer gains ‘?;’ or ‘?.’. Older published notes still
  have it; they are unchanged.
- **Gate results:** `check-all.sh` exit 0. `audit-book.mjs ezra`: every check 0 (`kin` is advice only).
  `preview-check.sh ezra 3` G3 ✅ (intro and chapters 1–3, verse tap and word panel, no console errors).
  G5 app test 104/104.
- **Not checked by any tool:** the commentary's interpretation and history.
- **Before chapter 4:** Ezra 4:8–6:18 and 7:12–26 are Aramaic. The app would label those words ‘Hebrew’ and there are
  no Aramaic word families yet; the owner chooses how to handle it.

## 2026-12-22 — Ezra finished; Nehemiah and Esther written (48 books)

- **Ezra:** chapters 4–10 and the Final Review. 280 verses, a note on each.
- **Nehemiah:** Master Introduction, 13 chapters, Final Review. 406 verses, a note on each.
- **Esther:** Master Introduction, 10 chapters, Final Review. 167 verses, a note on each.
- **Aramaic:** its own word families, labelled Aramaic, with a Hebrew cousin line where a true cognate exists.
- **Word families:** new crown family; sceptre, light, joy, authority and deliverance words added to theirs;
  ‘other sense’ entries for H5800 ‘fortified’, H4427 ‘consulted’ and H219 ‘herbs’.
- **Gate results:** `check-all.sh` exit 0 (48 books). `render-check.cjs` G3 ✅ ezra, nehemiah, esther, genesis,
  2chronicles. G4 done. `app-test.cjs` 104/104. `perf-check.cjs`: no slowdown against the live site.
  Aramaic and Hebrew word panels and the H4430 search checked at 360px and 1280px in both themes.
- **Reading:** every Nehemiah and Esther note and section was read before merging.
- **Not checked by any tool or against any outside source:** history, tradition and interpretation. Proofread these first:
  - *Nehemiah:* 1:3 recent wall damage; 2:1 autumn reckoning; 2:10, 2:19 Sanballat and Geshem in non-biblical records;
    3:8 the broad wall; 3:13–15 measures and Siloam; 5:11 the hundredth as monthly interest; 6:15 the date and Josephus;
    7:70 weights; 8:8 oral Aramaic translation; 10:2, 16, 20 name identifications; 12:11, 16, 22 identifications and the
    Elephantine letter; 13:4 which Eliashib; 13:25 the penalty.
  - *Esther:* Xerxes identification and Herodotus (1:1–14, 3:9, 4:11, 6:3–8); Josephus on Haman (3:1); name origins
    (2:5–7); Greek additions (chapters 3, 4, 6); Talmud and custom (1:1, 4:17, 8:16, 9:7–31, 10:3); 8:11 and 9:5–16.
  - *Ezra:* the historical dates and Persian background come from general knowledge.

## 2026-12-22 — Quote marks, word senses and history check

- **Quote marks:** verses with speech inside them showed ““ and ””, often unmatched. About 4,100 verse notes now nest
  the inner marks. `check-quotes.mjs` fails if this returns.
- **Word senses:** about 200 tags explained with a family meaning the word does not have there now have their own
  ‘other sense’ sentence.
- **History (Ezra, Nehemiah, Esther), checked by web search.** These are search results and their summaries, not a
  reading of the primary texts or specialist literature.
  - **Supported, left as written:** the Elephantine letter of 407 BC (Sanballat, Johanan); Josephus on the wall and on
    Haman; Herodotus on the Persian court, the benefactors, the assembly before the Greek war, the yearly tribute and
    the refusal to bow; the Cyrus Cylinder and Marduk; the Xerxes and Darius II reign dates; Darius’s revolts; India
    and Cush in Xerxes’ inscription; the Greek additions and readings (Esther, Ezra 8, Nehemiah 9:6); Talmud and custom
    (Megillah 2a, 3a, 10b, 12b, 15a, 15b, 16b, Chullin 139b, Havdalah, the fast of Esther); the daric and talent; the
    origins of the names Esther and Mordecai; Nehemiah 5:11 as monthly interest (most common reading, some dissent).
    Esther 8:9 as the longest verse and 8:16 as six words were counted in the Hebrew text here.
  - **Changed:** Ezra 1 (what the Cylinder does and does not say); Ezra 6:15 and 7:1 (515 BC, and the two notes now
    agree); Nehemiah 2:19 (the bowl names Geshem as father of the king of Qedar); 3:15 (the Siloam identification is
    disputed); 7:71 (weight of a mina); Esther 1:1 (‘best taken as’); 1:14 (what Herodotus says about access).
  - **Not checked against an outside source:** cubit conversions; the other regnal years worked out from the reign
    dates; name identifications in Nehemiah 10 and 12:16; which Eliashib in 13:4; the readings of Nehemiah 1:3, 2:1,
    3:8, 13:25 and Esther 8:11, 9:5–16, which are interpretation and are for the owner to judge.

## 2026-12-22 — Proofread of the unchecked items

- **Read against the WEB text:** the notes on Nehemiah 1:1, 1:3, 2:1, 3:1, 3:8, 3:13–15, 10:1–29, 12:10–23, 13:4,
  13:25, 13:28 and Esther 8:11–13, 9:1–16; the dates and intervals in the three books.
- **Checked by web search:** the cubit (about 44.5 cm) and the broad wall on the western hill.
- **Corrected:** Nehemiah 3:13 (a thousand cubits is the only length chapter 3 gives, not the longest of several);
  Esther 8:11 (chapter 9 does not say the 75,000 were all men).
- **Still interpretation, for the owner to judge:** Nehemiah 1:3 (fresh damage), 2:1 (autumn reckoning), 12:11
  (Jonathan as Johanan), 13:4 (a second Eliashib), 13:25 (the curse and penalty), Esther 8:11 (whose ‘little ones and
  women’). Each is already worded as a reading, except 13:25, which states it directly.

## 2026-12-22 — Second proofread

- **Checked against the WEB text:** Esther 8:11–13, 9:1–16; Nehemiah 2:1, 12:11, 12:22, 13:4, 13:25, 13:28; the
  cross-references (Deuteronomy 23:5, 25:2–3, 25:19, 32:35, 21:22–23; Nehemiah 13:2; Galatians 6:1; Romans 12:19;
  Matthew 5:44; Genesis 14:23; 1 Samuel 15:19; Joshua 21:44; Ezra 9:3; 2 Chronicles 36:19). All match.
- **Corrected:** Esther 8:11 said the WEB reads ‘little ones and women’ as the attackers’ families. The WEB’s ‘their’
  can point either way. Nehemiah 2:1 stated that Judah reckoned regnal years from autumn; that is now a suggestion.
- **Not checked, and kept as readings:** the Jonathan and Johanan identification (12:11), and whether Eliashib in 13:4
  is the high priest of 13:28.

## 2026-12-22 — Job (42 chapters, 1,070 verses)

- **Written:** Master Introduction, every chapter with a note on each verse, Final Review. Road Ahead: Psalms and
  Proverbs, whose WEB text is now in `sources/bible/`.
- **Read a second time:** all 42 chapters, by a reader other than the writer (chapters 1–2 by the session that ran
  the writers). Every batch needed corrections. The Master Introduction and Final Review were then deepened (about
  2,750 and 3,600 words) and read by a second reader, who corrected both.
- **Passed:** `check-all.sh` on all 49 books.
- **Also changed:** new families (death, grave, lion, gold, path, snare, worm) and many other-sense entries;
  `build/backfill-families.mjs` added a family sentence to older notes; five older quote references reworded;
  Esther's Road Ahead now quotes Job and Psalms.
- **No tool can check, for the owner to judge:**
  - Readings where translators differ: 13:15, 19:25–27, 24:18–25, 26:12, 24:22, 27:13–23, 34:18, 40:19, 42:6.
  - The notes argue that chapters 24 and 27 are Job's own words throughout.
  - History and ancient translations resting on search results or memory, not the sources themselves: Philippians
    1:19 matching the old Greek of 13:16; the scribal tradition at 7:20; the old Greek at 2:8 and 23:2, and ‘dragon’
    at 41:1; the Daniel 3 idiom at 19:22; ostrich, ibex and raptor behaviour in chapter 39.
  - Babylon's sea myth and the habits of deer: a web search returned nothing either way.
- **Left as they are:** where a family's description has its own quote marks, an other-sense sentence nests them
  (38:37), as in older books. H995 at 30:20 and 31:1, and H6213 ‘do’ at 31:14, sit loosely in their families.

## 2026-12-24 — Psalms (150 psalms, 2,461 verses)

- **Written:** Master Introduction (about 4,500 words, bridging from Job), every psalm with a note on each verse and
  title, Final Review (about 5,500). About 1.21 million words in the studies; they average about 8,000, none under 3,500.
- **Read a second time:** every psalm, the introduction and the review, by a reader other than the writer. Then one
  reader across all 150 for repetition (134 studies changed; it worked from lists, not line by line), and a second
  reader over those changes (27 studies corrected).
- **Passed:** `check-all.sh` on all books; G3 (150 psalms and the review); G4; G5 (186 of 186). The Psalms book page clipped its first row of numbers to blank stubs; fixed, with a test. First load is as fast
  as before. The app grew from 86 MB to 102 MB.
- **Before the merge:** 89 references to books with no English text here were read beside the WEB from bible-api.com; three
  sentences reworded (Psalms 59, 132, 145). `check-all.sh`, G3 on the 27 changed books, G5 and offline saving rechecked.
- **No tool can check, for the owner to judge:** listed in `work/psalms/LOG.md`, ‘For the owner to judge’.

## 2026-12-28 — Proverbs (31 chapters, 915 verses)

- **Written:** Master Introduction (about 5,500 words, bridging from Psalms), every chapter with a note on each verse,
  Final Review (about 5,600). About 521,000 words in the studies; they average about 16,800, none under 12,100.
- **Read a second time:** every chapter, the introduction and the review, by a reader other than the writer. Then one
  reader across all 31 for repetition and disagreement (27 studies changed), and a second reader over those changes
  (16 studies corrected).
- **Word families:** other senses added for the words the writers and readers found; five older tags in Psalms and
  2 Kings reworded to match.
- **Passed:** G1, G2 (2,158 quotations), `check-all.sh` on all books, G3 (Proverbs, Psalms, 2 Kings), G5 (189 of 189).
  First load is as fast as before. The app grew from 102 MB to 109 MB.
- **Then:** all 93 commentary sections read in full for repetition (15 studies changed), and that reading checked.
- **No tool can check, for the owner to judge:** listed in `work/proverbs/LOG.md`, ‘For the owner to judge’.

## 2026-12-29 — Ecclesiastes (12 chapters, 222 verses) and Song of Solomon (8 chapters, 117 verses)

- **Written:** for each, a Master Introduction, every chapter with a note on each verse, and a Final Review. Ecclesiastes
  bridges from Proverbs, the Song from Ecclesiastes. Ecclesiastes: about 165,000 words in the studies (average 13,700,
  none under 10,400), introduction 5,600, review 6,300. Song: about 85,000 (average 10,700, none under 9,400),
  introduction 5,000, review 6,300.
- **Read a second time:** every chapter, introduction and review, by a reader other than the writer. Then one reader
  across each book for repetition and disagreement, and a second reader over those changes.
- **Source text:** speaker labels had run into the Song's verses at 1:4, 5:1 and 6:13; removed, and checked on screen.
- **Word families:** new ones (gain, chasing, chance, beauty, bride, garden, fragrance, sweet, shadow) and new members;
  older notes in published books gained their family sentence.
- **Passed:** `check-all.sh` on all books (861 quotations in the two new ones), G3 on the 24 books whose content
  changed, G4, G5 (189 of 189). First load is as fast as before. The app is 112 MB.
- **No tool can check, for the owner to judge:** listed in `work/ecclesiastes/LOG.md` and `work/songofsolomon/LOG.md`.
