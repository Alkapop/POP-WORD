/**
 * A writer's worksheet: each verse in English and Hebrew, every word with its Strong's id, meaning, family, and
 * how often it occurs, so nothing has to be counted or looked up by hand.
 *
 *   node build/worksheet.mjs <bookId> <chapter> [firstVerse-lastVerse]      e.g. psalms 3 · psalms 119 1-88
 *
 * ‘×71/74’ = 71 times in this book, 74 in the whole Hebrew Bible (every word tagged with that number, titles and written forms (ketiv) included).
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadDict, loadFamilies, isAramaic } from './notes.mjs';
import { OT, hebrewBook } from './hebrew.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'), TEXTS = join(ROOT, '.texts');
const [book, ch, range] = process.argv.slice(2);
if (!OT[book] || !+ch) { console.error('usage: node build/worksheet.mjs <bookId> <chapter> [from-to]'); process.exit(2); }
const [from, to] = range ? range.split('-').map(Number) : [0, 999];
const D = loadDict(ROOT), F = loadFamilies(ROOT), heb = hebrewBook(TEXTS, book);
const web = JSON.parse(readFileSync(join(ROOT, 'sources', 'bible', `${book}-${ch}.json`), 'utf8'));

const here = {}, all = {};
for (const f of readdirSync(join(TEXTS, 'wlc'))) {
  const x = readFileSync(join(TEXTS, 'wlc', f), 'utf8').replace(/<note[\s\S]*?<\/note>/g, '');
  for (const m of x.matchAll(/<w [^>]*?lemma="([^"]*)"/g)) for (const n of m[1].match(/\d+/g) || []) {
    all['H' + n] = (all['H' + n] || 0) + 1;
    if (f === OT[book] + '.xml') here['H' + n] = (here['H' + n] || 0) + 1;
  }
}
const SMALL = new Set(['H853', 'H3808', 'H5921', 'H413', 'H3588', 'H4480', 'H518', 'H3605']);
const plain = s => s.replace(/[\u0591-\u05AF\u05BD]/g, '');
const seen = new Map();
console.log(`${web.reference.toUpperCase()} — WEB text, Hebrew, and each word: form = Strong's id, dictionary form, meaning [family] ×in this book/in the Old Testament`);
for (const v of web.verses) {
  if (v.verse < from || v.verse > to) continue;
  if (web.headings?.[v.verse]) console.log(`\n—— ${web.headings[v.verse]} ——`);
  const ws = heb.words(`${ch}:${v.verse}`) ?? [];
  console.log(`\n## ${ch}:${v.verse}${v.verse ? '' : '  (THE TITLE: verse "0" of the draft)'}\nWEB: ${v.text.replace(/\s+/g, ' ').trim()}`);
  console.log(`HEB: ${ws.filter(w => !w.qere).map(w => plain(w.surface)).join(' ')}`);
  if (ws.some(w => w.qere)) console.log(`READ (qere, in place of the written form): ${ws.filter(w => w.qere).map(w => plain(w.surface)).join(' ')}`);
  for (const w of ws) for (const id of w.ids) {
    const e = D[id];
    if (!e || SMALL.has(id)) continue;
    const f = F.get(id), m = f?.members.find(x => x.strongs === id);
    if (f) seen.set(f.id, f);
    const others = [m?.other].flat().filter(Boolean).flatMap(o => o.en);
    console.log(`  ${plain(w.surface)} = ${id} ${e.lemma}, ${String(e.strongs_def || e.kjv_def || '').trim().slice(0, 90)}` +
      `${f ? ` [${f.id}${others.length ? `; other sense: ${others.join(', ')}` : ''}]` : ''}${isAramaic(id, e) ? ' ARAMAIC' : ''} ×${here[id] || 0}/${all[id] || 0}`);
  }
}
console.log('\n—— Families met here, with every member (to choose a sibling to contrast with) ——');
for (const f of seen.values()) console.log(`${f.id}: ${f.members.filter(m => D[m.strongs]).map(m => `${m.strongs} ${D[m.strongs].lemma} ${String(m.sense).split(/[;:.]/)[0].slice(0, 44)}`).join(' | ')}`);
