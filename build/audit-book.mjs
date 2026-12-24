/**
 * House-style audit for one book's chapter studies (run after G1/G2, before publishing).
 *
 *   node build/audit-book.mjs <bookId> [chapter...]
 *
 * Checks, each reported with a count (exit 1 if any is non-zero):
 *   english   every tag's `english` appears word for word in the WEB verse
 *   family    every tagged member of a Hebrew word family is named in the verse note
 *   kin       (advice, not a failure) a tag whose English a family lists, but whose id is in no family
 *   shape     note opens with a Hebrew phrase and quotes its verse “…”, whole or in exact pieces
 *   strongs   every Hebrew lexicon insight opens with Strong's: “<the dictionary definition>”
 *   cyrillic  no Cyrillic look-alike letters anywhere
 *   selfsib   no family clause contrasts a word with a sibling of the same lemma (שִׁיר vs שִׁיר)
 *   homonym   a tag in a family member's second sense (`other` in word-families.json) is explained
 *             as that sense, not given the family contrast
 *   hedge     (advice, not a failure) a shrug at a hard passage ('the text does not settle it');
 *             give the strongest reading with its evidence instead
 *   mark      no ‘?;’ or ‘?.’ where a question or cry meets the composer's family clause or the end
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadDict, loadFamilies, hasClause, otherSense, STRAY_MARK } from './notes.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const [bookId, ...only] = process.argv.slice(2);
if (!bookId) { console.error('usage: node build/audit-book.mjs <bookId> [chapter...]'); process.exit(2); }

const DICT = loadDict(ROOT);
const FAMS = loadFamilies(ROOT);
const famJson = JSON.parse(readFileSync(join(ROOT, 'sources', 'word-families.json'), 'utf8'));
const famEnglish = new Map();               // lower-case English → family ids that list it
for (const f of famJson.families) if (f.lang === 'Hebrew') for (const e of f.english) {
  const k = e.toLowerCase();
  famEnglish.set(k, [...(famEnglish.get(k) ?? []), f.id]);
}

const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** The note quotes its verse: whole, or in exact pieces (a long verse is often taken phrase by phrase). */
const words = s => s.toLowerCase().replace(/[‘’]/g, "'").match(/[\p{L}\p{N}]+(?:'[\p{L}\p{N}]+)*/gu)?.join(' ') ?? '';
const quotesVerse = (note, text) => {
  const verse = ` ${words(text)} `;
  return [...note.matchAll(/“/g)].some(m => {
    for (let j = note.indexOf('”', m.index + 1); j > 0 && j - m.index <= text.length + 40; j = note.indexOf('”', j + 1)) {
      const q = words(note.slice(m.index + 1, j));
      if (q && verse.includes(` ${q} `)) return true;
    }
    return false;
  });
};
const inVerse = (en, text) => new RegExp(`(^|[^\\p{L}])${esc(en)}($|[^\\p{L}])`, 'u').test(text);

const dir = join(ROOT, 'content', bookId);
const files = readdirSync(dir).filter(f => /^chapter-\d+\.json$/.test(f))
  .filter(f => !only.length || only.includes(f.match(/\d+/)[0]))
  .sort((a, b) => parseInt(a.match(/\d+/)) - parseInt(b.match(/\d+/)));

const n = { english: 0, family: 0, kin: 0, shape: 0, strongs: 0, cyrillic: 0, selfsib: 0, homonym: 0, hedge: 0, mark: 0 };
const ADVICE = new Set(['kin', 'hedge']);
const HEDGE = /[^.;:]*\b(text (?:does not|doesn['’]t) (?:say|settle|explain)|does not settle|gives no reason|some think|better not to invent|leaves? the gap|no more detail)\b[^.;:]*/gi;
const SELFSIB = /([\u0590-\u05FF][\u0590-\u05FF־]*) \([^)]*\), from the (?:Hebrew|Aramaic) [\w -]+? family: [^;]+; it differs from its sibling ([\u0590-\u05FF][\u0590-\u05FF־]*),/g;
const strings = o => typeof o === 'string' ? [o] : Array.isArray(o) ? o.flatMap(strings)
  : o && typeof o === 'object' ? Object.values(o).flatMap(strings) : [];
const say = (k, msg) => { n[k]++; if (n[k] <= 25) console.log(`  ${k.padEnd(8)} ${msg}`); };
let tags = 0;

for (const f of files) {
  const raw = readFileSync(join(dir, f), 'utf8');
  const d = JSON.parse(raw);
  const ch = d.chapter;
  if (/[\u0400-\u04FF]/.test(raw)) say('cyrillic', `${f}`);
  for (const t of strings(d)) for (const m of t.matchAll(HEDGE)) say('hedge', `${ch}: ${m[0].trim().slice(0, 110)}`);
  for (const t of strings(d)) for (const m of t.matchAll(SELFSIB)) if (m[1] === m[2]) say('selfsib', `${ch}: ${m[1]}`);
  for (const v of d.scripture) {
    const u = v.understanding;
    if (!/^[\u0590-\u05FF]/.test(u) || !quotesVerse(u, v.text)) say('shape', `${ch}:${v.v}`);
    if (STRAY_MARK.test(u)) say('mark', `${ch}:${v.v}`);
    for (const w of v.words ?? []) {
      tags++;
      if (!inVerse(w.english, v.text)) say('english', `${ch}:${v.v} ${w.strongs} ‘${w.english}’`);
      if (!hasClause(u, w.strongs, DICT, FAMS)) say('family', `${ch}:${v.v} ${w.strongs} ${w.hebrew} ‘${w.english}’`);
      if (otherSense(w.strongs, w.english, FAMS) && u.split('; ').some((c, i, all) =>      // this word's own clause: a verse may
        c.startsWith(`${w.hebrew} (`) || c.includes(` ${w.hebrew} (`) ?                       // say one English word for two Hebrew ones
          c.endsWith(` family: ${w.english}`) && /^it differs from its sibling/.test(all[i + 1] ?? '') : false))
        say('homonym', `${ch}:${v.v} ${w.strongs} ${w.hebrew} ‘${w.english}’`);
      const fl = famEnglish.get(w.english.toLowerCase());
      if (fl && !FAMS.has(w.strongs) && w.strongs !== 'H3068')
        say('kin', `${ch}:${v.v} ${w.strongs} ${w.hebrew} ‘${w.english}’ — English listed by ${fl.join(', ')}`);
    }
  }
  for (const l of d.lexicon) {
    const id = l.strongs.split(' ')[0];
    if (!id.startsWith('H')) continue;
    const def = String(DICT[id]?.strongs_def ?? '').trim().replace(/^\{|\}$/g, '').replace(/[.;]\s*$/, '');
    if (!['', '.', ';'].some(end => l.insight.startsWith(`Strong's: “${def}${end}”`))) say('strongs', `${ch} lexicon ${id} ${l.hebrew}`);
  }
}

const bad = Object.entries(n).reduce((a, [k, c]) => a + (ADVICE.has(k) ? 0 : c), 0);
console.log(`${bookId}: ${files.length} chapters, ${tags} tags — ` +
  Object.entries(n).map(([k, c]) => `${k} ${c}`).join(' · '));
process.exit(bad ? 1 : 0);
