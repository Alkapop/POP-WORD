/**
 * House-style audit for one book's chapter studies (run after G1/G2, before publishing).
 *
 *   node build/audit-book.mjs <bookId> [chapter...]
 *
 * Checks, each reported with a count (exit 1 if any is non-zero):
 *   english   every tag's `english` appears word for word in the WEB verse
 *   family    every tagged member of a Hebrew word family is named in the verse note
 *   kin       (advice, not a failure) a tag whose English a family lists, but whose id is in no family
 *   shape     note opens with a Hebrew phrase and quotes the whole verse “…”
 *   strongs   every Hebrew lexicon insight opens with Strong's: “<the dictionary definition>”
 *   cyrillic  no Cyrillic look-alike letters anywhere
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadDict, loadFamilies, hasClause } from './notes.mjs';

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
const inVerse = (en, text) => new RegExp(`(^|[^\\p{L}])${esc(en)}($|[^\\p{L}])`, 'u').test(text);

const dir = join(ROOT, 'content', bookId);
const files = readdirSync(dir).filter(f => /^chapter-\d+\.json$/.test(f))
  .filter(f => !only.length || only.includes(f.match(/\d+/)[0]))
  .sort((a, b) => parseInt(a.match(/\d+/)) - parseInt(b.match(/\d+/)));

const n = { english: 0, family: 0, kin: 0, shape: 0, strongs: 0, cyrillic: 0 };
const say = (k, msg) => { n[k]++; if (n[k] <= 25) console.log(`  ${k.padEnd(8)} ${msg}`); };
let tags = 0;

for (const f of files) {
  const raw = readFileSync(join(dir, f), 'utf8');
  const d = JSON.parse(raw);
  const ch = d.chapter;
  if (/[\u0400-\u04FF]/.test(raw)) say('cyrillic', `${f}`);
  for (const v of d.scripture) {
    const u = v.understanding;
    if (!/^[\u0590-\u05FF]/.test(u) || !u.includes(`“${v.text}”`)) say('shape', `${ch}:${v.v}`);
    for (const w of v.words ?? []) {
      tags++;
      if (!inVerse(w.english, v.text)) say('english', `${ch}:${v.v} ${w.strongs} ‘${w.english}’`);
      if (!hasClause(u, w.strongs, DICT, FAMS)) say('family', `${ch}:${v.v} ${w.strongs} ${w.hebrew} ‘${w.english}’`);
      const fl = famEnglish.get(w.english.toLowerCase());
      if (fl && !FAMS.has(w.strongs) && w.strongs !== 'H3068')
        say('kin', `${ch}:${v.v} ${w.strongs} ${w.hebrew} ‘${w.english}’ — English listed by ${fl.join(', ')}`);
    }
  }
  for (const l of d.lexicon) {
    const id = l.strongs.split(' ')[0];
    if (!id.startsWith('H')) continue;
    const def = String(DICT[id]?.strongs_def ?? '').trim().replace(/^\{|\}$/g, '').replace(/[.;]\s*$/, '');
    if (!l.insight.startsWith(`Strong's: “${def}”`)) say('strongs', `${ch} lexicon ${id} ${l.hebrew}`);
  }
}

const bad = Object.entries(n).reduce((a, [k, c]) => a + (k === 'kin' ? 0 : c), 0);
console.log(`${bookId}: ${files.length} chapters, ${tags} tags — ` +
  Object.entries(n).map(([k, c]) => `${k} ${c}`).join(' · '));
process.exit(bad ? 1 : 0);
