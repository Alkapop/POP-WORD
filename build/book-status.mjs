/**
 * Where a book stands, worked out from the files themselves, and what to do next. Safe to run at any time.
 *   node build/book-status.mjs <bookId> [--quick]        --quick skips the content checks
 *
 * Reads work/<book>/plan.json (waves and batches), drafts/<book>-N.json and reviews/<book>-N.md (last line DONE).
 *   · not written   ✗ written, needs fixing   ○ written and clean   ● reviewed and clean
 */
import { readFileSync, existsSync } from 'node:fs';
import { execFile } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { depthOf } from './depth.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const [book] = process.argv.slice(2).filter(a => !a.startsWith('--')), quick = process.argv.includes('--quick');
const W = join(ROOT, 'work', book), plan = JSON.parse(readFileSync(join(W, 'plan.json'), 'utf8'));
const run = (...a) => new Promise(ok => execFile('node', a, { cwd: ROOT, maxBuffer: 1 << 28 }, (e, out) => ok(out)));

const bad = new Map(), flag = (c, why) => bad.set(+c, [...(bad.get(+c) ?? []), why]);
const state = new Map();
for (let c = 1; c <= plan.chapters; c++) {
  const p = join(W, 'drafts', `${book}-${c}.json`), r = join(W, 'reviews', `${book}-${c}.md`);
  if (!existsSync(p)) { state.set(c, 'todo'); continue; }
  try { JSON.parse(readFileSync(p, 'utf8')); } catch { state.set(c, 'written'); flag(c, 'draft is not valid JSON (cut off?)'); continue; }
  state.set(c, existsSync(r) && /\nDONE\s*$/.test('\n' + readFileSync(r, 'utf8')) ? 'reviewed' : 'written');
  if (!existsSync(join(ROOT, 'content', book, `chapter-${c}.json`))) { flag(c, 'not expanded into content/ yet'); continue; }
  for (const l of depthOf(book, c).low) flag(c, l);
}
const written = [...state].filter(([, s]) => s !== 'todo').map(([c]) => c);
if (!quick && written.length) {
  const out = await Promise.all([run('build/audit-book.mjs', book), run('build/check-words.mjs', '--texts', '.texts', '--show', book),
    run('build/check-quotes.mjs', book), run('build/check-refs.mjs', book), run('build/verify-content.mjs', book, '--strict')]);
  for (const l of out[0].split('\n')) { const m = /^  (?!kin|hedge)\w+\s+(\d+)[: ]/.exec(l); if (m) flag(m[1], l.trim().slice(0, 90)); }
  for (const l of out.slice(1).join('\n').split('\n')) {
    const m = new RegExp(`^${book} (\\d+)(?::| lexicon)`).exec(l) ?? (/^\s*ch\d+:/.test(l) ? null : /chapter-(\d+)\.json/.exec(l));
    if (m) flag(m[1], l.trim().slice(0, 110));
  }
}

const mark = c => state.get(c) === 'todo' ? '·' : bad.has(c) ? '✗' : state.get(c) === 'reviewed' ? '●' : '○';
const done = c => mark(c) === '●';
const n = m => [...state.keys()].filter(c => mark(c) === m).length;
console.log(`${plan.name}: ${n('●')} of ${plan.chapters} finished · ${n('○')} waiting for a reviewer · ${n('✗')} need fixing · ${n('·')} not written`);
for (const w of plan.waves) console.log(`  ${w.name.padEnd(10)} ${w.batches.map(b => b.map(c => mark(c) + c).join(' ')).join('  |  ')}`);
for (const [c, l] of bad) console.log(`  ✗ ${c}: ${l.slice(0, 3).join(' · ')}${l.length > 3 ? ` · and ${l.length - 3} more` : ''}`);

const next = plan.waves.find(w => !w.batches.flat().every(done));
if (!next) console.log('\nNEXT: every study is written, reviewed and clean. Write the Master Introduction and Final Review (see LOG.md).');
else {
  console.log(`\nNEXT: ${next.name}.${next.note ? ' ' + next.note : ''} Start autosave (sh work/autosave.sh ${book} &), then launch one agent per line:`);
  for (const b of next.batches) {
    const write = b.filter(c => state.get(c) === 'todo'), review = b.filter(c => state.get(c) !== 'todo' && !done(c));
    if (write.length) console.log(`  WRITE  ${write.join(', ')}:  “Work in ${ROOT}. Read work/${book}/BRIEF.md and follow it. Write ${plan.name} ${write.join(', ')}.”`);
    if (review.length) console.log(`  REVIEW ${review.join(', ')}:  “Work in ${ROOT}. Read work/${book}/REVIEW.md and follow it. Review ${plan.name} ${review.join(', ')}.”`);
  }
  console.log('  A reviewer must not be the agent that wrote the study. Afterwards: family requests, checks, a sample read, LOG.md, commit, push.');
}
