/**
 * Give older notes the family sentence for words that have since joined a word family.
 *
 *   node build/backfill-families.mjs [bookId...]     (default: every book)
 *
 * Run after adding a family or a member to sources/word-families.json: audit-book.mjs then fails (`family`)
 * on every older note that tags the word without naming its family. This appends the sentence the composer
 * would have written (familyClauses in notes.mjs) and changes nothing else. Safe to run twice.
 */
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadDict, loadFamilies, familyClauses, hasClause } from './notes.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DICT = loadDict(ROOT);
const FAMS = loadFamilies(ROOT);
const content = join(ROOT, 'content');
const books = process.argv.length > 2 ? process.argv.slice(2) : readdirSync(content).filter(b => b !== 'schemas');

let total = 0;
for (const book of books) {
  let n = 0;
  if (!existsSync(join(content, book))) { console.error(`no such book: ${book}`); process.exit(2); }
  for (const f of readdirSync(join(content, book)).filter(f => /^chapter-\d+\.json$/.test(f))) {
    const path = join(content, book, f);
    const raw = readFileSync(path, 'utf8');
    const d = JSON.parse(raw);
    let changed = 0;
    for (const v of d.scripture) {
      if (!/^[\u0590-\u05FF]/.test(v.understanding)) continue;
      const missing = (v.words ?? []).filter(w => w.strongs.startsWith('H') && !hasClause(v.understanding, w.strongs, DICT, FAMS));
      const clauses = familyClauses(missing, DICT, FAMS);
      if (!clauses.length) continue;
      const note = v.understanding.trimEnd();
      const asks = /[?!][’”']?$/.test(note);
      v.understanding = `${asks ? note : note.replace(/[.;]$/, '')}${asks ? ' ' : '; '}${clauses.join('; ')}.`;
      changed++;
    }
    if (!changed) continue;
    writeFileSync(path, JSON.stringify(d, null, 2) + (raw.endsWith('\n') ? '\n' : ''), 'utf8');
    n += changed;
  }
  if (n) console.log(`${book}: ${n} notes`);
  total += n;
}
console.log(`${total} notes gained a family sentence.`);
