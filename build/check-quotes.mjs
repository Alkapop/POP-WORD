/**
 * Quotation check: anything in double quotes “…” must be exact WEB wording.
 * G2 checks the quotes that carry a reference; this checks the ones that do not.
 *
 *   node build/check-quotes.mjs [bookId...]     (exit 1 on any flag)
 *
 * Allowed in “…” without being WEB text: a Strong's definition ("Strong's: “…”"),
 * a whole-field prayer or declaration, and themeTitle (the app adds those marks itself).
 * Fix a flag with the exact WEB wording and its reference, or use ‘single quotes’.
 *
 * It also flags ““ or ”” and a “ or ” with no partner: a quote inside a quote takes ‘single marks’
 * (embedVerse in notes.mjs does this for a verse).
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const only = process.argv.slice(2);
const loose = s => (s.toLowerCase().replace(/[‘’]/g, "'").match(/[\p{L}\p{N}]+(?:'[\p{L}\p{N}]+)*/gu) ?? []).join(' ');
const read = p => JSON.parse(readFileSync(p, 'utf8'));

const chapters = new Map();                 // book → [[chapter, text]]
for (const f of readdirSync(join(ROOT, 'sources', 'bible'))) {
  const m = f.match(/^(.+)-(\d+)\.json$/);
  if (!m) continue;
  const d = read(join(ROOT, 'sources', 'bible', f));
  const text = (d.verses ?? d).slice().sort((a, b) => a.verse - b.verse).map(v => v.text).join(' ');
  (chapters.get(m[1]) ?? chapters.set(m[1], []).get(m[1])).push([+m[2], loose(text)]);
}
const ALL = [...chapters.values()].flatMap(c => c.sort((a, b) => a[0] - b[0]).map(x => x[1])).join(' | ');

function* strings(o, path = '') {
  if (typeof o === 'string') yield [path, o];
  else if (Array.isArray(o)) for (const [i, x] of o.entries()) yield* strings(x, `${path}[${i}]`);
  else if (o && typeof o === 'object') for (const [k, x] of Object.entries(o)) yield* strings(x, `${path}.${k}`);
}
/** top-level “…” spans, as [start, end] */
function spans(s) {
  const out = [], open = [];
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '“') open.push(i);
    else if (s[i] === '”' && open.length) { const a = open.pop(); if (!open.length) out.push([a, i]); }
  }
  return out;
}
const esc = w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

let flags = 0;
const books = readdirSync(join(ROOT, 'content'), { withFileTypes: true })
  .filter(e => e.isDirectory() && e.name !== 'schemas' && (!only.length || only.includes(e.name))).map(e => e.name);

for (const book of books) for (const file of readdirSync(join(ROOT, 'content', book)).filter(f => f.endsWith('.json'))) {
  const d = read(join(ROOT, 'content', book, file));
  for (let [path, s] of strings(d)) {
    if (/^\.scripture\[\d+\]\.text$/.test(path) || path === '.themeTitle') continue;
    let open = 0;
    for (const c of s) if (c === '“') open++; else if (c === '”' && --open < 0) break;
    if (open || /““|””/.test(s)) { flags++; console.log(`${book}/${file} ${path}  doubled or unmatched quotation mark`); }
    const note = path.match(/^\.scripture\[(\d+)\]\.understanding$/);
    let verse = '';
    if (note) {                             // set aside quotes of the verse itself (WEB speech marks may not pair up)
      const text = d.scripture[note[1]].text;
      verse = loose(text);
      s = s.replace(new RegExp('“' + text.split(/\s+/).map(esc).join('\\s+') + '”', 'g'), '⟨V⟩');
      s = s.replace(/“([^“”]*“[^“”]*)”(?!”)/g, (all, q) => verse.includes(loose(q)) ? '⟨V⟩' : all);
    }
    for (const [a, b] of spans(s)) {
      const q = s.slice(a + 1, b);
      if (/^\s*\([^)]*\d/.test(s.slice(b + 1, b + 30))) continue;      // referenced: G2's job
      if (/(Strong[’']s(?: \w+)?:?|definition[,:]?) *$/.test(s.slice(Math.max(0, a - 60), a))) continue;
      if (/prayer|declaration/i.test(path)) continue;
      const parts = q.replace(/⟨V⟩/g, ' ').split(/…|\.\.\./).map(loose).filter(Boolean);
      if (parts.every(p => verse.includes(p)) || parts.every(p => ALL.includes(p))) continue;
      flags++;
      console.log(`${book}/${file} ${path}  “${q.slice(0, 90)}”`);
    }
  }
}
console.log(`check-quotes: ${books.length} books, ${flags} flag(s)`);
process.exit(flags ? 1 : 0);
