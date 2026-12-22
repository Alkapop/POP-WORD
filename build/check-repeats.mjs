/**
 * The same words used in two studies: phrases of 7 or more words, and note endings, that stand in more than one draft.
 *   node build/check-repeats.mjs <bookId> [chapter...]        (advice: exits 0)
 * Scripture quotations are left out; they are meant to repeat. With chapters named, only phrases in those are shown.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const [book, ...only] = process.argv.slice(2), N = 7;
const strings = (o, at = '') => typeof o === 'string' ? [[at, o]] : Array.isArray(o) ? o.flatMap((x, i) => strings(x, at ? `${at}.${i}` : String(i)))
  : o && typeof o === 'object' ? Object.entries(o).flatMap(([k, x]) => strings(x, at ? `${at}.${k}` : k)) : [];
const tokens = s => s.replace(/“[^”]*”/g, ' ¶ ').replace(/[\u0590-\u05FF]+/g, ' ').toLowerCase().replace(/[’']/g, "'").match(/[a-z0-9]+(?:'[a-z]+)?|¶/g) ?? [];
const STOCK = /in jesus' name amen/;
const at = new Map(), ends = new Map();
const files = readdirSync(join(ROOT, 'work', book, 'drafts')).filter(f => /-\d+\.json$/.test(f));
for (const f of files) {
  const ch = /-(\d+)\.json$/.exec(f)[1];
  let d; try { d = JSON.parse(readFileSync(join(ROOT, 'work', book, 'drafts', f), 'utf8')); } catch { continue; }
  for (const [path, s] of strings(d)) {
    const t = tokens(s), where = path.replace(/^verses\.(\d+)\..*/, 'v. $1');
    for (let i = 0; i + N <= t.length; i++) {
      const g = t.slice(i, i + N);
      if (g.includes('¶')) continue;
      const k = g.join(' ');
      (at.get(k) ?? at.set(k, []).get(k)).push([ch, where, i]);
    }
    if (/^verses\.\d+\.0$/.test(path) && t.length > 5) { const k = t.slice(-5).join(' '); if (!k.includes('¶')) (ends.get(k) ?? ends.set(k, []).get(k)).push([ch, where]); }
  }
}
const wanted = l => new Set(l.map(x => x[0])).size > 1 && (!only.length || l.some(x => only.includes(x[0])));
const places = l => [...new Set(l.map(x => `${x[0]} ${x[1]}`))].slice(0, 6).join(' · ');
// neighbouring matches between the same places are one longer phrase
const runs = [];
for (const [k, l] of at) {
  if (!wanted(l) || STOCK.test(k)) continue;
  const last = runs.at(-1);
  if (last && last.l.length === l.length && last.l.every((x, i) => x[0] === l[i][0] && x[1] === l[i][1] && x[2] + last.n === l[i][2])) { last.k += ' ' + k.split(' ').at(-1); last.n++; }
  else runs.push({ k, l, n: 1 });
}
runs.sort((a, b) => b.l.length - a.l.length || b.n - a.n);
for (const r of runs.slice(0, 40)) console.log(`repeat ${book} ‘${r.k}’ — ${places(r.l)}`);
for (const [k, l] of ends) if (wanted(l)) console.log(`ending ${book} ‘… ${k}’ — ${places(l)}`);
console.log(`check-repeats: ${files.length} drafts, ${runs.length} repeated phrase(s)`);
