/**
 * Reference and Strong's-pair check.
 *
 *   node build/check-refs.mjs [bookId...]     (exit 1 on any flag)
 *
 *   ref    every ‘Book C:V’ names a chapter that exists, and a verse that exists when we hold the book
 *   pair   a Greek or Hebrew word printed beside a Strong's number is that number's word
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadDict } from './notes.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const only = process.argv.slice(2);
const DICT = loadDict(ROOT);
const read = p => JSON.parse(readFileSync(p, 'utf8'));

const CHAPTERS = Object.fromEntries(('genesis 50,exodus 40,leviticus 27,numbers 36,deuteronomy 34,joshua 24,judges 21,ruth 4,' +
  '1samuel 31,2samuel 24,1kings 22,2kings 25,1chronicles 29,2chronicles 36,ezra 10,nehemiah 13,esther 10,job 42,psalm 150,psalms 150,' +
  'proverbs 31,ecclesiastes 12,songofsolomon 8,isaiah 66,jeremiah 52,lamentations 5,ezekiel 48,daniel 12,hosea 14,joel 3,amos 9,' +
  'obadiah 1,jonah 4,micah 7,nahum 3,habakkuk 3,zephaniah 3,haggai 2,zechariah 14,malachi 4,matthew 28,mark 16,luke 24,john 21,' +
  'acts 28,romans 16,1corinthians 16,2corinthians 13,galatians 6,ephesians 6,philippians 4,colossians 4,1thessalonians 5,' +
  '2thessalonians 3,1timothy 6,2timothy 4,titus 3,philemon 1,hebrews 13,james 5,1peter 5,2peter 3,1john 5,2john 1,3john 1,' +
  'jude 1,revelation 22').split(',').map(x => x.split(' ')).map(([b, n]) => [b, +n]));

const VERSES = new Map();                        // ‘book ch’ → last verse, for the books we hold
for (const f of readdirSync(join(ROOT, 'sources', 'bible'))) {
  const m = f.match(/^(.+)-(\d+)\.json$/);
  if (m) VERSES.set(`${m[1]} ${+m[2]}`, Math.max(...(read(join(ROOT, 'sources', 'bible', f)).verses).map(v => v.verse)));
}

const NAMES = 'Genesis|Exodus|Leviticus|Numbers|Deuteronomy|Joshua|Judges|Ruth|Samuel|Kings|Chronicles|Ezra|Nehemiah|Esther|Job|Psalms?|' +
  'Proverbs|Ecclesiastes|Song of Solomon|Isaiah|Jeremiah|Lamentations|Ezekiel|Daniel|Hosea|Joel|Amos|Obadiah|Jonah|Micah|Nahum|' +
  'Habakkuk|Zephaniah|Haggai|Zechariah|Malachi|Matthew|Mark|Luke|John|Acts|Romans|Corinthians|Galatians|Ephesians|Philippians|' +
  'Colossians|Thessalonians|Timothy|Titus|Philemon|Hebrews|James|Peter|Jude|Revelation';
const REF = new RegExp(`\\b((?:[1-3] )?(?:${NAMES})) (\\d+):(\\d+)`, 'g');
const WORD = '[\\u0370-\\u03FF\\u1F00-\\u1FFF\\u0591-\\u05F4\\u05BE]+';
const PAIR = new RegExp(`(${WORD}(?: ${WORD}){0,3})[’'”]?\\s*(?:\\(|,\\s*)(?:[^()]{0,40}?[,;]\\s*)?([GH]\\d{1,4})\\b`, 'gu');

const letters = w => w.normalize('NFD').replace(/[^\u0391-\u03C9\u05D0-\u05EA]/g, '').toLowerCase().replace(/ς/g, 'σ');
const same = (word, lemma) => {
  const a = letters(word), b = letters(lemma ?? '');
  if (!a || !b) return false;
  if (a === b || a.replace(/[וי]/g, '') === b.replace(/[וי]/g, '')) return true;
  let k = 0;
  while (k < a.length && a[k] === b[k]) k++;
  return k >= Math.max(3, Math.min(a.length, b.length) - 2);        // an inflected or prefixed form
};

function* strings(o, path = '') {
  if (typeof o === 'string') yield [path, o];
  else if (Array.isArray(o)) for (const [i, x] of o.entries()) yield* strings(x, `${path}[${i}]`);
  else if (o && typeof o === 'object') for (const [k, x] of Object.entries(o)) yield* strings(x, `${path}.${k}`);
}

let flags = 0;
const flag = msg => { flags++; console.log(msg); };
const books = readdirSync(join(ROOT, 'content'), { withFileTypes: true })
  .filter(e => e.isDirectory() && e.name !== 'schemas' && (!only.length || only.includes(e.name))).map(e => e.name);

for (const book of books) for (const file of readdirSync(join(ROOT, 'content', book)).filter(f => f.endsWith('.json'))) {
  const d = read(join(ROOT, 'content', book, file));
  const where = `${book}/${file}`;
  for (const [path, s] of strings(d)) {
    if (/^\.scripture\[\d+\]\.text$/.test(path)) continue;
    for (const [all, name, ch, v] of s.matchAll(REF)) {
      const b = name.toLowerCase().replace(/ /g, '');
      if (!CHAPTERS[b]) continue;                                    // ‘Second Samuel 17:25’
      const last = VERSES.get(`${b} ${+ch}`);
      // the doxology many Bibles print as Romans 16:25-27 is named that way once, on purpose
      if (all === 'Romans 16:25') continue;
      if (+ch > CHAPTERS[b] || +ch < 1 || +v < 1 || (last && +v > last)) flag(`ref  ${where} ${path}  ${all}`);
    }
    for (const [, word, id] of s.matchAll(PAIR)) {
      if (!word.split(/[ \u05BE]/).some(w => same(w, DICT[id]?.lemma))) {
        if (/family|flight|related/.test(s.slice(Math.max(0, s.indexOf(id) - 90), s.indexOf(id)))) continue;
        if (word.includes('\u05BE') && same(word.replace(/\u05BE/g, ''), DICT[id]?.lemma?.replace(/[ \u05BE]/g, ''))) continue;
        flag(`pair ${where} ${path}  ${word} ${id} is ${DICT[id]?.lemma ?? 'not a Strong’s number'}`);
      }
    }
  }
  for (const l of d.lexicon ?? []) {
    const words = String(l.hebrew ?? l.greek ?? '').split(/\s*[/,+]\s*|[\s\u05BE]+/).filter(Boolean);
    for (const id of String(l.strongs).split('(')[0].match(/[GH]\d+/g) ?? [])
      if (!words.some(w => same(w, DICT[id]?.lemma)) && !same(words.join(''), DICT[id]?.lemma?.replace(/[ \u05BE]/g, '')))
        flag(`pair ${where} lexicon ‘${l.english}’  ${words.join(' ')} ${id} is ${DICT[id]?.lemma}`);
  }
}
console.log(`check-refs: ${books.length} books, ${flags} flag(s)`);
process.exit(flags ? 1 : 0);
