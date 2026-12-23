/** Record another sense of a word family member, so a tag with that English is not given a false family contrast.
 *   node build/other-sense.mjs H5749 "stand upright,upholds" "to stand firm, to hold up" */
import { readFileSync, writeFileSync } from 'node:fs';
const p = new URL('../sources/word-families.json', import.meta.url), raw = readFileSync(p, 'utf8'), J = JSON.parse(raw);
const [id, en, gloss] = process.argv.slice(2); let n = 0;
if (!gloss) { console.error('usage: other-sense.mjs <Strong’s id> "<english>,<english>" "<gloss>"'); process.exit(2); }
for (const f of J.families) for (const m of f.members) if (m.strongs === id) {
  const add = { en: en.split(',').map(s => s.trim()), gloss }, was = m.other ? [].concat(m.other) : [];
  m.other = was.length ? [...was, add] : add; n++; console.log(f.id, JSON.stringify(m.other));
}
if (!n) { console.error(id + ' is in no family'); process.exit(1); }
writeFileSync(p, JSON.stringify(J, null, 2) + (raw.endsWith('\n') ? '\n' : ''));
