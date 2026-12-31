/**
 * How deep each study is, in English words, from the drafts (so only what the writer wrote is counted).
 *   node build/depth.mjs <bookId> [chapter...]
 */
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const english = s => (String(s).replace(/[\u0590-\u05FF\u0370-\u03FF\u1F00-\u1FFF]+/g, ' ').match(/[A-Za-z0-9]+(?:[’'-][A-Za-z0-9]+)*/g) ?? []).length;
const strings = o => typeof o === 'string' ? [o] : Array.isArray(o) ? o.flatMap(strings) : o && typeof o === 'object' ? Object.values(o).flatMap(strings) : [];

/** Isaiah, by the owner's choice: the call, the royal child, ‘Comfort’ and the Servant deepest; the nations and the Hezekiah history lighter. */
const ISAIAH_GREAT = [6, 7, 9, 11, 40, 42, 49, 50, 52, 53, 55, 61];
const isaiah = ch => {
  const [note, shortest] = ISAIAH_GREAT.includes(+ch) ? [300, 150] : (ch >= 13 && ch <= 23) || (ch >= 36 && ch <= 39) ? [200, 100] : [240, 120];
  const short = [4, 12, 15, 17, 20].includes(+ch); // ten verses or fewer
  return { note, shortest, study: short ? 3500 : 5500 };
};

/** What a study must reach. Psalm 119's 176 verses share one subject, so its notes are shorter by plan; Proverbs, Ecclesiastes and the
 *  Song go deeper by the owner's wish (the Song's short chapters have a lower whole-study floor). */
export const least = (book, ch) => book === 'isaiah' ? isaiah(ch) : book === 'proverbs' || book === 'ecclesiastes' ? { note: 240, shortest: 120, study: 6500 }
  : book === 'songofsolomon' ? { note: 240, shortest: 120, study: 5500 }
  : { note: book === 'psalms' && ch === 119 ? 105 : 130, shortest: 60, study: 3500 };

export function depthOf(book, ch) {
  const p = join(ROOT, 'work', book, 'drafts', `${book}-${ch}.json`), c = join(ROOT, 'content', book, `chapter-${ch}.json`);
  if (!existsSync(p)) return null;
  const d = JSON.parse(readFileSync(p, 'utf8'));
  const notes = Object.entries(d.verses).map(([v, n]) => [v, english(String(n[0]).replace(/^[^|]*\|/, ''))]);
  const verses = notes.filter(([v]) => v !== '0');
  const study = existsSync(c) ? JSON.parse(readFileSync(c, 'utf8')) : null;
  const whole = study ? strings({ ...study, scripture: study.scripture.map(v => v.understanding) }).reduce((a, s) => a + english(s), 0) : 0;
  const { verses: _, ...rest } = d;
  const mean = Math.round(verses.reduce((a, [, n]) => a + n, 0) / verses.length), need = least(book, ch);
  const thin = notes.filter(([, n]) => n < need.shortest).map(([v]) => v);
  return { ch, verses: verses.length, mean, thin, rest: strings(rest).reduce((a, s) => a + english(s), 0), whole,
    low: [mean < need.note && `notes average ${mean}, under ${need.note}`, thin.length && `short notes: v. ${thin.join(', ')}`,
      whole && whole < need.study && `study ${whole} words, under ${need.study}`].filter(Boolean) };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [book, ...only] = process.argv.slice(2);
  const dir = join(ROOT, 'work', book, 'drafts');
  const chs = only.length ? only.map(Number) : readdirSync(dir).map(f => +/-(\d+)\.json$/.exec(f)?.[1]).filter(Boolean).sort((a, b) => a - b);
  for (const c of chs) {
    const x = depthOf(book, c);
    if (x) console.log(`depth ${book} ${c}: ${x.verses} verses, notes average ${x.mean} words, other sections ${x.rest}, whole study ${x.whole}${x.low.length ? '  ← ' + x.low.join('; ') : ''}`);
  }
}
