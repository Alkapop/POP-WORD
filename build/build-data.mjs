/**
 * POP-WORD data build.
 * 1. Prepares the offline Strong's lexicons for the browser.
 * 2. Validates every content JSON (structure, exact WEB scripture, Strong's IDs).
 * 3. Compiles content into small on-demand app files (build/emit-app.mjs).
 *
 * Run: node build/build-data.mjs
 * Exits non-zero if any content fails validation.
 */
import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { emitApp } from './emit-app.mjs';
import { isAramaic } from './notes.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const errors = [];
const warnings = [];

/* ── 1. Lexicons ──────────────────────────────────────────────── */
// The two offline Strong's dictionaries; emit-app.mjs shards them for the browser.
function loadLexicon(srcName, varName) {
  const src = readFileSync(join(ROOT, 'sources', 'lexicon', srcName), 'utf8');
  const ctx = { module: {} };
  vm.runInNewContext(src.replace(/module\.exports\s*=\s*\w+\s*;?/g, '') + `\n;this.__d = ${varName};`, ctx);
  return ctx.__d;
}
const hebDict = loadLexicon('strongs-hebrew-dictionary.js', 'strongsHebrewDictionary');
const grkDict = loadLexicon('strongs-greek-dictionary.js', 'strongsGreekDictionary');
const hebIds = new Set(Object.keys(hebDict));
const grkIds = new Set(Object.keys(grkDict));
console.log(`Lexicons ready — ${hebIds.size} Hebrew, ${grkIds.size} Greek entries embedded.`);

/* ── 2 + 3. Content validation and compilation ───────────────── */
const norm = s => String(s ?? '').replace(/\s+/g, ' ').trim();

function need(obj, path, file) {
  const parts = path.split('.');
  let cur = obj;
  for (const p of parts) {
    if (cur == null || cur[p] == null || cur[p] === '') {
      errors.push(`${file}: missing required field "${path}"`);
      return undefined;
    }
    cur = cur[p];
  }
  if (Array.isArray(cur) && cur.length === 0) errors.push(`${file}: "${path}" is empty`);
  return cur;
}

function checkStrongs(id, where) {
  // An entry may cite a compound idiom ("H7760 / H3824") — every cited ID must exist.
  // Hebrew (H####) checks the Hebrew dictionary, Greek (G####) the Greek one.
  const ids = String(id).match(/[HG]\d+/g);
  if (!ids || !ids.length) { errors.push(`${where}: malformed Strong's id "${id}"`); return; }
  for (const one of ids) {
    const set = one[0] === 'G' ? grkIds : hebIds;
    if (!set.has(one)) errors.push(`${where}: Strong's id "${one}" not in offline dictionary`);
  }
}

function validateIntro(d, file) {
  ['book', 'bigPicture.subtitle', 'bigPicture.paragraphs', 'bridge.fromBook', 'bridge.intro',
    'bridge.points', 'coreTheme.title', 'coreTheme.paragraphs', 'truths.intro', 'truths.items',
    'preparation.intro', 'preparation.items', 'prayerOfActivation'].forEach(p => need(d, p, file));
}

function validateChapter(d, file, bookId) {
  ['book', 'chapter', 'chapterTitle', 'themeTitle', 'scripture', 'visualMeditations',
    'commentary.structure', 'commentary.sections', 'commentary.ntConnection.paragraphs',
    'lexicon', 'holySpiritRevelation.intro', 'holySpiritRevelation.items',
    'lifeApplication.audit', 'lifeApplication.practices', 'prayerReflection',
    'storyConnections'].forEach(p => need(d, p, file));
  if (!d.lifeApplication) return;
  d.lifeApplication.auditIntro ??= 'Ask yourself deeply and honestly:';
  d.lifeApplication.practicesIntro ??= 'Live this chapter by:';

  // Scripture fidelity against the fetched WEB source
  const srcPath = join(ROOT, 'sources', 'bible', `${bookId}-${d.chapter}.json`);
  if (existsSync(srcPath)) {
    const src = JSON.parse(readFileSync(srcPath, 'utf8'));
    const srcVerses = new Map(src.verses.map(v => [v.verse, norm(v.text)]));
    const gotVerses = new Map((d.scripture ?? []).map(v => [v.v, norm(v.text)]));
    for (const [vn, txt] of srcVerses) {
      if (!gotVerses.has(vn)) errors.push(`${file}: verse ${vn} missing from scripture array`);
      // A verse the WEB omits (empty in the source) may carry an editorial note instead.
      else if (txt === '') warnings.push(`${file}: verse ${vn} omitted by WEB — editorial note shown`);
      else if (gotVerses.get(vn) !== txt) errors.push(`${file}: verse ${vn} text differs from WEB source`);
    }
    for (const vn of gotVerses.keys()) {
      if (!srcVerses.has(vn)) errors.push(`${file}: verse ${vn} not in WEB source (extra verse?)`);
    }
    for (const v of d.scripture ?? []) {
      if (!norm(v.understanding)) errors.push(`${file}: verse ${v.v} has no understanding note`);
      for (const w of v.words ?? []) checkStrongs(w.strongs, `${file} v${v.v}`);
    }
  } else {
    warnings.push(`${file}: no WEB source at ${srcPath} — scripture fidelity unchecked`);
  }
  for (const w of d.lexicon ?? []) checkStrongs(w.strongs, `${file} lexicon "${w.english}"`);
}

function validateReview(d, file) {
  ['book', 'titleEmojis', 'bigPicture.subtitle', 'bigPicture.thesis', 'bigPicture.paragraphs',
    'map.intro', 'map.sections', 'map.roadAhead.intro', 'map.roadAhead.books',
    'themesMastered', 'experientialLesson.intro', 'experientialLesson.steps',
    'finalDeclaration'].forEach(p => need(d, p, file));
  if (d.map?.roadAhead?.books && d.map.roadAhead.books.length < 2)
    errors.push(`${file}: roadAhead must cover the NEXT TWO books`);
}

const contentDir = join(ROOT, 'content');
const bookDirs = readdirSync(contentDir, { withFileTypes: true })
  .filter(e => e.isDirectory() && e.name !== 'schemas').map(e => e.name);

const built = [];
const compiled = [];
let families = null;

for (const bookId of bookDirs) {
  const dir = join(contentDir, bookId);
  const read = f => {
    const p = join(dir, f);
    if (!existsSync(p)) return null;
    try { return JSON.parse(readFileSync(p, 'utf8')); }
    catch (e) { errors.push(`${bookId}/${f}: INVALID JSON — ${e.message}`); return null; }
  };

  const intro = read('master-introduction.json');
  const review = read('final-review.json');
  const chapters = [];
  for (let n = 1; existsSync(join(dir, `chapter-${n}.json`)); n++) chapters.push(read(`chapter-${n}.json`));

  if (!intro || !review || chapters.length === 0 || chapters.some(c => !c)) {
    // Still validate whatever has been written, so a book can be checked chapter by chapter.
    if (intro) validateIntro(intro, `${bookId}/master-introduction.json`);
    chapters.forEach((c, i) => c && validateChapter(c, `${bookId}/chapter-${i + 1}.json`, bookId));
    if (review) validateReview(review, `${bookId}/final-review.json`);
    warnings.push(`${bookId}: in progress (intro:${!!intro} chapters:${chapters.length} review:${!!review}) — validated, not compiled`);
    continue;
  }

  validateIntro(intro, `${bookId}/master-introduction.json`);
  chapters.forEach((c, i) => validateChapter(c, `${bookId}/chapter-${i + 1}.json`, bookId));
  validateReview(review, `${bookId}/final-review.json`);

  compiled.push({ id: bookId, intro, chapters, review });
  built.push(`${bookId} (${chapters.length} chapters)`);
}

/* ── 4. Word families (one English word, several original words) ── */
// sources/word-families.json → app/data/word-families.js. Every member's Strong's id must
// exist, and where the WEB text of its anchor verse is on disk, that verse must contain the
// member's English word (so the example really shows the word translated that way).
{
  const famPath = join(ROOT, 'sources', 'word-families.json');
  const where = 'sources/word-families.json';
  let fam = null;
  try { fam = JSON.parse(readFileSync(famPath, 'utf8')); }
  catch (e) { errors.push(`${where}: ${existsSync(famPath) ? 'INVALID JSON — ' + e.message : 'missing'}`); }
  if (fam) {
    const slug = name => name.toLowerCase().replace(/\s+/g, '').replace(/^psalm$/, 'psalms');
    const ids = new Set();
    let members = 0, withText = 0;
    for (const f of fam.families ?? []) {
      const tag = `${where} [${f.id}]`;
      if (!f.id || !f.name || !f.intro) errors.push(`${tag}: needs id, name and intro`);
      if (ids.has(f.id)) errors.push(`${tag}: duplicate family id`);
      ids.add(f.id);
      if (!Array.isArray(f.members) || f.members.length < 2) { errors.push(`${tag}: a family needs at least two members`); continue; }
      for (const m of f.members) {
        members++;
        checkStrongs(m.strongs, `${tag} ${m.strongs}`);
        if (!m.sense) errors.push(`${tag} ${m.strongs}: missing "sense"`);
        if (m.cousin !== undefined) {   // an Aramaic word's Hebrew cousin; the app shows its lemma
          const c = m.cousin;
          if (f.lang !== 'Aramaic') errors.push(`${tag} ${m.strongs}: "cousin" belongs only in an Aramaic family`);
          if (!c || !/^H\d+$/.test(c.strongs) || !hebDict[c.strongs] || isAramaic(c.strongs, hebDict[c.strongs]))
            errors.push(`${tag} ${m.strongs}: "cousin.strongs" must be a Hebrew id in the dictionary`);
          else c.lemma = hebDict[c.strongs].lemma;
          if (!c || typeof c.gloss !== 'string' || !c.gloss.trim()) errors.push(`${tag} ${m.strongs}: "cousin.gloss" is missing`);
        }
        if (f.lang === 'Aramaic' && hebDict[m.strongs] && !isAramaic(m.strongs, hebDict[m.strongs]))
          errors.push(`${tag} ${m.strongs}: not an Aramaic word`);
        for (const o of [m.other ?? []].flat()) {
          if (!o || !Array.isArray(o.en) || !o.en.length || !o.en.every(e => typeof e === 'string' && e.trim()))
            errors.push(`${tag} ${m.strongs}: "other.en" must be a non-empty list of English words`);
          if (!o || typeof o.gloss !== 'string' || !o.gloss.trim())
            errors.push(`${tag} ${m.strongs}: "other.gloss" must be a string`);
          if (o?.not !== undefined && typeof o.not !== 'string') errors.push(`${tag} ${m.strongs}: "other.not" must be a string`);
        }
        const r = String(m.anchor ?? '').match(/^(.+?)\s+(\d+):(\d+)$/);
        if (!r) { errors.push(`${tag} ${m.strongs}: anchor "${m.anchor}" is not "Book C:V"`); continue; }
        const src = join(ROOT, 'sources', 'bible', `${slug(r[1])}-${r[2]}.json`);
        if (!existsSync(src)) { m.text = ''; continue; } // book not on disk yet: reference shown without text
        const v = JSON.parse(readFileSync(src, 'utf8')).verses.find(x => x.verse === +r[3]);
        if (!v) { errors.push(`${tag} ${m.strongs}: anchor ${m.anchor} not found in WEB source`); continue; }
        m.text = norm(v.text);
        withText++;
        if (m.en && !new RegExp(`\\b${m.en}\\b`, 'i').test(m.text))
          errors.push(`${tag} ${m.strongs}: anchor ${m.anchor} does not contain “${m.en}” in the WEB`);
      }
    }
    families = fam.families;
    console.log(`Word families — ${ids.size} families, ${members} members, ${withText} anchor verses embedded from the WEB.`);
  }
}

/* ── Report ──────────────────────────────────────────────────── */
console.log(`\nBuilt: ${built.length ? built.join(', ') : '(nothing complete yet)'}`);
if (warnings.length) console.log(`\nWarnings:\n  - ${warnings.join('\n  - ')}`);
if (!errors.length) emitApp({ ROOT, books: compiled, hebDict, grkDict, families });
if (errors.length) {
  console.error(`\nERRORS (${errors.length}):\n  - ${errors.join('\n  - ')}`);
  process.exit(1);
}
console.log('\nAll validations passed.');
