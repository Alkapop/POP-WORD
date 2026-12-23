/**
 * The Hebrew text of a book, verse by verse, under the WEB's own numbering.
 * Used by check-words.mjs (tags and phrases) and worksheet.mjs (Hebrew beside English for writers).
 *
 *   const heb = hebrewBook(textsDir, 'psalms')
 *   heb.refs        ['1:1', '1:2', …] in order; a psalm's title is verse 0 (‘3:0’)
 *   heb.words(ref)  [{ surface, ids, qere? }]; a written form (ketiv) is followed by the form that is read (qere)
 *
 * Most books are matched by position, because the Hebrew numbers some chapters differently. Psalms is matched
 * by the text's own ‘KJV:Ps.51.1’ markers: its titles are often counted as verses, and 13:5–6 is one verse.
 */
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const OT = { genesis: 'Gen', exodus: 'Exod', leviticus: 'Lev', numbers: 'Num', deuteronomy: 'Deut', joshua: 'Josh',
  judges: 'Judg', ruth: 'Ruth', '1samuel': '1Sam', '2samuel': '2Sam', '1kings': '1Kgs', '2kings': '2Kgs',
  '1chronicles': '1Chr', '2chronicles': '2Chr', ezra: 'Ezra', nehemiah: 'Neh', esther: 'Esth', job: 'Job', psalms: 'Ps',
  proverbs: 'Prov', ecclesiastes: 'Eccl', songofsolomon: 'Song', isaiah: 'Isa', jeremiah: 'Jer', lamentations: 'Lam', ezekiel: 'Ezek',
  daniel: 'Dan', hosea: 'Hos', joel: 'Joel', amos: 'Amos', obadiah: 'Obad', jonah: 'Jonah', micah: 'Mic', nahum: 'Nah',
  habakkuk: 'Hab', zephaniah: 'Zeph', haggai: 'Hag', zechariah: 'Zech', malachi: 'Mal' };

/* Hebrew verses that the WEB counts as part of the verse before. */
const JOINED = new Set(['Num.26.1', '1Sam.21.1', '1Kgs.22.44', '1Chr.12.5']);
/* A Hebrew verse that the WEB counts as two: the second begins at the word with this id.
 * Isaiah 63:19 ends with ‘Oh that you would tear the heavens’, which is the WEB’s 64:1. */
const SPLIT = { 'Isa.63.19': 'H3863' };
/* A verse the WEB has and this manuscript lacks, taken from its parallel: Nehemiah 7:68 (the horses and mules)
 * stands in other Hebrew copies and in Ezra 2:66, but not in the Leningrad text we check against. */
const MISSING = { 'Neh.7.67': ['Ezra', 'Ezra.2.66'] };

const verseXml = (texts, book) => [...readFileSync(join(texts, 'wlc', `${book}.xml`), 'utf8')
  .matchAll(/<verse osisID="([^"]*)">([\s\S]*?)<\/verse>/g)];
const wordsOf = xml => {
  const note = [...xml.matchAll(/<note[\s\S]*?<\/note>/g)].map(m => [m.index, m.index + m[0].length]);
  return [...xml.matchAll(/<w ([^>]*)>([\s\S]*?)<\/w>/g)].map(w => {
    const out = { surface: w[2].replace(/<[^>]*>|\//g, ''),
      ids: (/lemma="([^"]*)"/.exec(w[1])?.[1].match(/\d+/g) || []).map(n => 'H' + n) };
    if (note.some(([a, b]) => w.index > a && w.index < b)) out.qere = true;
    return out;
  });
};

/** The WEB verses of a book in order, from sources/bible: ['1:1', …]. */
export function webRefs(bookId) {
  const out = [];
  for (let c = 1; existsSync(join(ROOT, 'sources', 'bible', `${bookId}-${c}.json`)); c++)
    for (const v of JSON.parse(readFileSync(join(ROOT, 'sources', 'bible', `${bookId}-${c}.json`), 'utf8')).verses) out.push(`${c}:${v.verse}`);
  return out;
}

function byMarkers(texts) {
  const at = new Map(), add = (ref, words) => { if (words.length) at.set(ref, [...(at.get(ref) ?? []), ...words]); };
  const all = verseXml(texts, 'Ps'), marked = new Set();
  for (const [, id, xml] of all) if (/KJV:Ps\./.test(xml)) marked.add(id.split('.')[1]);
  const begun = new Set();                                 // psalms whose first marked verse has been reached
  let last = '';
  for (const [, id, xml] of all) {
    const [, c, v] = id.split('.');
    const parts = xml.split(/<note>KJV:Ps\.(\d+)\.(\d+)<\/note>/);
    const title = marked.has(c) && !begun.has(c);
    if (parts.length === 1) { add(last = title ? `${c}:0` : `${c}:${v}`, wordsOf(xml)); continue; }
    add(title ? `${c}:0` : last, wordsOf(parts[0]));
    for (let i = 1; i < parts.length; i += 3) add(last = `${+parts[i]}:${+parts[i + 1]}`, wordsOf(parts[i + 2]));
    begun.add(c);
  }
  return at;
}

function byPosition(texts, book, refs) {
  const flat = [];
  for (const v of verseXml(texts, book)) {
    const words = wordsOf(v[2]);
    if (JOINED.has(v[1])) flat.at(-1).push(...words);
    else if (SPLIT[v[1]]) {
      const cut = words.findIndex(w => w.ids.includes(SPLIT[v[1]]));
      flat.push(words.slice(0, cut), words.slice(cut));
    } else flat.push(words);
    if (MISSING[v[1]]) {
      const [from, id] = MISSING[v[1]];
      flat.push(wordsOf(verseXml(texts, from).find(x => x[1] === id)[2]));
    }
  }
  return new Map(refs.map((r, i) => [r, flat[i]]));
}

export function hebrewBook(texts, bookId) {
  const refs = webRefs(bookId);
  const at = bookId === 'psalms' ? byMarkers(texts) : byPosition(texts, OT[bookId], refs);
  const index = new Map(refs.map((r, i) => [r, i]));
  return { refs, words: r => at.get(r), near: r => [-1, 0, 1].flatMap(k => at.get(refs[index.get(r) + k]) ?? []) };
}
