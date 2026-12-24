/**
 * The exact WEB text of any verses we hold, for quoting and for checking a reference.
 *   node build/verse.mjs "james 5:11" "1peter 5:8-10" "psalms 51:0"      (a psalm's title is verse 0)
 *   node build/verse.mjs --find "steadfast love" [bookId]                 where a phrase stands
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'sources', 'bible');
const flat = s => s.replace(/\s+/g, ' ').trim();
const load = f => JSON.parse(readFileSync(join(DIR, f), 'utf8')).verses;
const args = process.argv.slice(2);
if (args[0] === '--find') {
  const want = flat(args[1]).toLowerCase().replace(/[’']/g, "'");
  let n = 0;
  for (const f of readdirSync(DIR)) {
    if (args[2] && !f.startsWith(args[2] + '-')) continue;
    for (const v of load(f)) if (flat(v.text).toLowerCase().replace(/[’']/g, "'").includes(want) && ++n <= 40)
      console.log(`${f.replace(/-(\d+)\.json$/, ' $1')}:${v.verse}  ${flat(v.text)}`);
  }
  console.log(`${n} verse(s)`);
} else for (const r of args) {
  const m = /^((?:[123] ?)?[a-z ]+?) (\d+):(\d+)(?:-(\d+))?$/i.exec(r.trim());
  if (!m) { console.log('not a reference:', r); continue; }
  const id = m[1].toLowerCase().replace(/ /g, '').replace(/^psalm$/, 'psalms');
  try {
    const vs = load(`${id}-${m[2]}.json`).filter(v => v.verse >= +m[3] && v.verse <= +(m[4] || m[3]));
    if (!vs.length) console.log('no such verse:', r);
    for (const v of vs) console.log(`${id} ${m[2]}:${v.verse}  ${flat(v.text)}`);
  } catch { console.log('not held:', r); }
}
