/**
 * Word check: every tag against the tagged original text of its own verse.
 *
 *   node build/check-words.mjs --texts <dir> [--show] [bookId...]
 *
 *   word     the tag's Strong's id (or its dictionary form) is in the Hebrew / Greek of the verse
 *            (Greek: the Robinson-Pierpont Byzantine text, which the WEB New Testament follows)
 *   english  the tag's `english` appears word for word in the WEB verse
 *   opening  the Hebrew or Greek phrase a note opens with stands in the verse
 *   quoted   a Greek or Hebrew phrase given inside a note with its translation stands in that verse or a neighbour
 *   lexicon  an entry's `english` and word are in the verses it cites
 *
 * Exits 1 on any flag not listed, with its reason, in build/check-words-keep.json.
 * The texts are not kept in the repo: <dir>/wlc/*.xml (morphhb) and <dir>/byz/*.csv (Robinson-Pierpont).
 * `sh build/check-all.sh` fetches them and runs every content check.
 */
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadDict } from './notes.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const at = args.indexOf('--texts');
if (at < 0) { console.error('usage: node build/check-words.mjs --texts <dir> [--show] [bookId...]'); process.exit(2); }
const TEXTS = args.splice(at, 2)[1];
const show = args.includes('--show');
const books = args.filter(a => a !== '--show');

const OT = { genesis: 'Gen', exodus: 'Exod', leviticus: 'Lev', numbers: 'Num', deuteronomy: 'Deut', joshua: 'Josh',
  judges: 'Judg', ruth: 'Ruth', '1samuel': '1Sam', '2samuel': '2Sam', '1kings': '1Kgs', '2kings': '2Kgs',
  '1chronicles': '1Chr', '2chronicles': '2Chr', ezra: 'Ezra', nehemiah: 'Neh', esther: 'Esth', job: 'Job', psalms: 'Ps', psalm: 'Ps',
  proverbs: 'Prov', ecclesiastes: 'Eccl', songofsolomon: 'Song', isaiah: 'Isa', jeremiah: 'Jer', lamentations: 'Lam', ezekiel: 'Ezek',
  daniel: 'Dan', hosea: 'Hos', joel: 'Joel', amos: 'Amos', obadiah: 'Obad', jonah: 'Jonah', micah: 'Mic', nahum: 'Nah',
  habakkuk: 'Hab', zephaniah: 'Zeph', haggai: 'Hag', zechariah: 'Zech', malachi: 'Mal' };
const NT = { matthew: 'MAT', mark: 'MAR', luke: 'LUK', john: 'JOH', acts: 'ACT', romans: 'ROM', '1corinthians': '1CO',
  '2corinthians': '2CO', galatians: 'GAL', ephesians: 'EPH', philippians: 'PHP', colossians: 'COL',
  '1thessalonians': '1TH', '2thessalonians': '2TH', '1timothy': '1TI', '2timothy': '2TI', titus: 'TIT',
  philemon: 'PHM', hebrews: 'HEB', james: 'JAM', '1peter': '1PE', '2peter': '2PE', '1john': '1JO', '2john': '2JO',
  '3john': '3JO', jude: 'JUD', revelation: 'REV' };

/* One word carried under two numbers: the tagged id is accepted when the text has its partner. */
const PAIRS = [['H1980', 'H3212'], ['H7122', 'H7125'], ['H2671', 'H2678'], ['H3083', 'H3129'], ['H3082', 'H3122'], ['H4763', 'H7226'], ['H3415', 'H7489'], ['H582', 'H376'], ['H2421', 'H2425'], ['H7462', 'H7473'],
  // aorist, comparative and spelling forms that Strong's numbers apart from, or with, the main word
  ['G1492', 'G3708'], ['G3415', 'G3403'], ['G2036', 'G3004'], ['G4119', 'G4183'], ['G3187', 'G3173'],
  ['G3176', 'G3173'], ['G3186', 'G3173'], ['G2909', 'G2908'], ['G4055', 'G4053'], ['G5305', 'G5306'],
  ['G4413', 'G4412'], ['G4236', 'G4240'], ['G567', 'G568'], ['G4656', 'G4654'], ['G39', 'G40'],
  ['G4280', 'G4302'], ['G4277', 'G4302'], ['G2249', 'G1473'], ['G1847', 'G1848'], ['G3391', 'G1520'],
  ['G5224', 'G5225'], ['G4567', 'G4566'],
  ['G3700', 'G3708'], ['G4056', 'G4057']];

const DICT = loadDict(ROOT);
const keepFile = join(ROOT, 'build', 'check-words-keep.json');
const KEEP = existsSync(keepFile) ? JSON.parse(readFileSync(keepFile, 'utf8')) : {};

const bareHeb = s => String(s || '').normalize('NFD').replace(/־/g, ' ').replace(/[^\u05D0-\u05EA ]/g, '').replace(/\s+/g, ' ').trim();
const bareGrk = s => String(s || '').normalize('NFD').replace(/[^\p{Script=Greek}]/gu, '').replace(/\p{M}/gu, '').toLowerCase().replace(/ς/g, 'σ');
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const inVerse = (en, text) => new RegExp(`(^|[^\\p{L}])${esc(en)}($|[^\\p{L}])`, 'u').test(text);

/** The verses of one Hebrew book, in order: [{ surface, ids }] with vowel points; a written form (ketiv) is
 *  followed by the form that is read (qere). */
/* Hebrew verses that the WEB counts as part of the verse before. */
const JOINED = new Set(['Num.26.1', '1Sam.21.1', '1Kgs.22.44', '1Chr.12.5']);
/* A verse the WEB has and this manuscript lacks, taken from its parallel: Nehemiah 7:68 (the horses and mules)
 * stands in other Hebrew copies and in Ezra 2:66, but not in the Leningrad text we check against. */
const MISSING = { 'Neh.7.67': ['Ezra', 'Ezra.2.66'] };
const verseXml = book => [...readFileSync(join(TEXTS, 'wlc', `${book}.xml`), 'utf8')
  .matchAll(/<verse osisID="([^"]*)">([\s\S]*?)<\/verse>/g)];
const wordsOf = xml => [...xml.matchAll(/<w ([^>]*)>([\s\S]*?)<\/w>/g)].map(w => ({ surface: w[2].replace(/<[^>]*>|\//g, ''),
  ids: (/lemma="([^"]*)"/.exec(w[1])?.[1].match(/\d+/g) || []).map(n => 'H' + n) }));
function hebrewBook(book) {
  const out = [];
  for (const v of verseXml(book)) {
    const words = wordsOf(v[2]);
    if (JOINED.has(v[1])) out.at(-1).push(...words); else out.push(words);
    if (MISSING[v[1]]) {
      const [from, id] = MISSING[v[1]];
      out.push(wordsOf(verseXml(from).find(x => x[1] === id)[2]));
    }
  }
  return out;
}

/** The words of one Greek verse: { surface, ids }. */
const greekBooks = new Map();
function greekVerse(book, ch, v) {
  if (!greekBooks.has(book)) {
    const rows = readFileSync(join(TEXTS, 'byz', `${book}.csv`), 'utf8').split('\n').slice(1);
    greekBooks.set(book, new Map(rows.map(r => /^(\d+),(\d+),(.*)$/.exec(r.trim())).filter(Boolean)
      .map(m => [`${m[1]}:${m[2]}`, [...m[3].matchAll(/(\p{Script=Greek}+)((?:\s+\d+)+)/gu)]
        .map(w => ({ surface: w[1], ids: w[2].trim().split(/\s+/).map(n => 'G' + n) }))])));
  }
  return greekBooks.get(book).get(`${ch}:${v}`) ?? null;
}

function inText(id, words, greek) {
  const want = [id, ...PAIRS.filter(p => p.includes(id)).flat()];
  if (words.some(w => w.ids.some(x => want.includes(x)))) return true;
  // the Hebrew text files מִצְרַיִם, when it means the people, under ‘Egyptian’: the word is still Mitsrayim
  if (id === 'H4714' && words.some(w => w.ids.includes('H4713')
    && /ר[\u05B7\u05B8]י\u05B4?ם/.test(w.surface.replace(/[\u0591-\u05AF\u05BD]/g, '')))) return true;
  const lemma = DICT[id]?.lemma;
  if (!lemma) return false;
  if (greek) return words.some(w => w.surface === bareGrk(lemma));
  return words.some(w => w.ids.some(x => bareHeb(DICT[x]?.lemma) === bareHeb(lemma)));
}

/** Candidates worth showing beside a flag: words whose dictionary form looks like the tagged one. */
function alike(id, ids, greek) {
  const a = greek ? bareGrk(DICT[id]?.lemma) : bareHeb(DICT[id]?.lemma);
  return ids.some(x => {
    const b = greek ? bareGrk(DICT[x]?.lemma) : bareHeb(DICT[x]?.lemma);
    if (!b) return false;
    return greek ? a.slice(0, 4) === b.slice(0, 4) : [...new Set(b)].filter(c => a.includes(c)).length >= 2;
  });
}

/** Does the opening phrase stand in the verse? Vowel letters ו/י and a leading ‘and’ are ignored, and the
 *  text holds both the written form and its reading, so one of such a pair may be stepped over. */
function stands(phrase, words) {
  const skel = s => s.replace(/(?<=.)[וי]/g, '');
  const V = words.flatMap(w => bareHeb(w.surface).split(' ')).map(skel);
  const same = (a, b) => a === b || 'ו' + a === b || a === 'ו' + b;
  const pair = (a, b) => a !== undefined && b !== undefined
    && [...a].filter(c => b.includes(c)).length >= Math.max(1, Math.min(a.length, b.length) - 1);
  return phrase.split(/…|,|;|\.|\?|!/).map(bareHeb).filter(Boolean).every(part => {
    const P = part.split(' ').map(skel);
    return V.some((_, start) => {
      let i = start;
      for (let k = 0; k < P.length; k++) {
        while (k && V[i] !== undefined && !same(V[i], P[k]) && (pair(V[i - 1], V[i]) || pair(V[i], V[i + 1]))) i++;
        if (V[i] === undefined || !same(V[i], P[k])) return false;
        i++;
        if (pair(V[i - 1], V[i]) && V[i] !== P[k + 1]) i++;
      }
      return true;
    });
  });
}

/** The verses a lexicon entry claims for its own word: notes in brackets, other chapters and anything after ‘;’
 *  are annotations. A range (v. 2-6) needs the word somewhere in it; a list needs it in every verse. */
function cited(field) {
  const own = String(field ?? '').replace(/\([^)]*\)/g, '').split(/(?:[1-3] )?(?:[A-Z][a-z]+ )?\d+:\d+|;|—/)[0];
  const list = [...own.matchAll(/(\d+)(?:\s*[-–]\s*(\d+))?/g)]
    .flatMap(m => Array.from({ length: +(m[2] ?? m[1]) - +m[1] + 1 }, (_, i) => +m[1] + i));
  return { list, range: /\d\s*[-–]\s*\d/.test(own) };
}

/** Does a note's opening Greek stand in its verse (or across into the next or last)? One word alone may be
 *  the dictionary form. */
const LEMMAS = new Set(Object.entries(DICT).filter(([id]) => id[0] === 'G').map(([, e]) => bareGrk(e.lemma)));
function greekStands(phrase, words) {
  const bare = w => bareGrk(w).replace(/[^\p{L}]/gu, '');                    // drops the elision mark of δι᾽
  const V = words.map(w => bare(w.surface));
  const parts = phrase.split(/…|[,.;·]/).map(p => p.split(/\s+/).map(bare).filter(Boolean)).filter(p => p.length);
  if (parts.length === 1 && parts[0].length === 1 && LEMMAS.has(parts[0][0])) return true;
  return parts.every(P => V.some((_, i) => P.every((w, k) => V[i + k] === w)));
}

/** Phrases of two words or more that a note goes on to translate: ‘<original>, “…”’. */
const GW = '[\\u0370-\\u03FF\\u1F00-\\u1FFF\\u0300-\\u036F᾽’\']+', HW = '[\\u0591-\\u05F4\\u034F]+';
const QUOTED = { greek: new RegExp(`(?=[\\u0370-\\u03FF\\u1F00-\\u1FFF])${GW}(?:[,·;]? ${GW})+(?=\\s*[,:—]?\\s*“)`, 'g'),
  hebrew: new RegExp(`(?=[\\u05D0-\\u05EA])${HW}(?:[ ־]${HW})+(?=\\s*[,:—]?\\s*“)`, 'g') };

const total = { word: 0, english: 0, opening: 0, quoted: 0, lexicon: 0, kept: 0 };
const written = readdirSync(join(ROOT, 'content')).filter(b => OT[b] || NT[b]);
for (const book of books.length ? books : written) {
  const greek = !OT[book];
  const dir = join(ROOT, 'content', book);
  const chapters = readdirSync(dir).filter(f => /^chapter-\d+\.json$/.test(f))
    .map(f => JSON.parse(readFileSync(join(dir, f), 'utf8'))).sort((a, b) => a.chapter - b.chapter);
  // The Hebrew text numbers some chapters differently, so its verses are matched by position in the book.
  const flat = greek ? null : hebrewBook(OT[book]);
  const n = { word: 0, english: 0, opening: 0, quoted: 0, lexicon: 0, kept: 0 };
  let pos = 0, tags = 0;
  const flag = (kind, key, msg) => {
    if (KEEP[book]?.[key]) { n.kept++; return; }
    n[kind]++;
    if (show) console.log(`${book} ${msg}`.replace(/\s*\n\s*/g, ' '));
  };
  const at = new Map();                     // ‘ch:v’ → { words, text }, for the lexicon check
  for (const d of chapters) for (const v of d.scripture) {
    const ref = `${d.chapter}:${v.v}`;
    const words = greek ? greekVerse(NT[book], d.chapter, v.v) : flat[pos++];
    at.set(ref, { words, text: v.text.replace(/’/g, "'").toLowerCase() });
    const tagged = new Set((v.words ?? []).flatMap(w => w.strongs.match(/[HG]\d+/g) || []));
    for (const w of v.words ?? []) {
      tags++;
      if (!inVerse(w.english, v.text)) flag('english', `${ref} english ${w.english}`, `${ref} english ${w.strongs} ‘${w.english}’ :: ${v.text}`);
      for (const id of w.strongs.match(/[HG]\d+/g) || []) {
        if (words && inText(id, words, greek)) continue;
        const free = (words ?? []).filter(x => !x.ids.some(i => tagged.has(i)) && !(greek && x.ids.every(i => ['G3588', 'G2532', 'G1161'].includes(i))))
          .map(x => `${x.surface}=${x.ids.join('+')}`);
        const near = free.filter(x => alike(id, x.split('=')[1].split('+'), greek));
        flag('word', `${ref} ${id}`, `${ref} word ${id} ${w.hebrew ?? w.greek} ‘${w.english}’ || ${(near.length ? near : free).join(' ')}`);
      }
    }
    const open = !greek && /^[\u0590-\u05FF][\u0590-\u05FF\u034F\u200C-\u200F\s…,;.?!־]*/.exec(v.understanding || '');
    if (open && words && !stands(open[0], words))
      flag('opening', `${ref} opening`, `${ref} opening [${open[0].trim()}] || ${words.map(w => w.surface).join(' ')}`);
    const gk = greek && /^[\u0370-\u03FF\u1F00-\u1FFF\u0300-\u036F][\u0370-\u03FF\u1F00-\u1FFF\u0300-\u036F\s,.;·…’'᾽]*/.exec(v.understanding || '');
    if (gk && !greekStands(gk[0], [-1, 0, 1].flatMap(k => greekVerse(NT[book], d.chapter, v.v + k) ?? [])))
      flag('opening', `${ref} opening`, `${ref} opening [${gk[0].trim()}] || ${(words ?? []).map(w => w.surface).join(' ')}`);
    const note = v.understanding || '';
    const near = greek ? [-1, 0, 1].flatMap(k => greekVerse(NT[book], d.chapter, v.v + k) ?? [])
      : [pos - 2, pos - 1, pos].flatMap(i => flat[i] ?? []);
    for (const m of note.matchAll(QUOTED[greek ? 'greek' : 'hebrew'])) {
      if (!m.index) continue;                                              // the opening, checked above
      if (greek && m[0].split(/\s+/).every(w => LEMMAS.has(bareGrk(w)))) continue;   // a list of dictionary forms
      if (!(greek ? greekStands(m[0], near) : stands(m[0], near)))
        flag('quoted', `${ref} quoted ${m[0]}`, `${ref} quoted [${m[0]}] || ${(words ?? []).map(w => w.surface).join(' ')}`);
    }
  }
  for (const d of chapters) for (const l of d.lexicon ?? []) {
    const ids = l.strongs.split('(')[0].match(/[HG]\d+/g) ?? [];
    const { list, range } = cited(l.verses);
    if (!ids.length || !list.length) continue;
    const verses = list.map(v => at.get(`${d.chapter}:${v}`));
    const has = verses.map(x => !!x?.words && ids.some(id => inText(id, x.words, greek)));
    // a gloss in brackets may follow the verse’s own word: ‘Rich (heavy)’
    const heads = l.english.replace(/\([^)]*\)/g, '').split(/\s*[/,]\s*/).map(h => h.trim().replace(/’/g, "'").toLowerCase()).filter(Boolean);
    const bad = verses.some(x => !x) ? 'cites a verse the chapter does not have'
      : !(range ? has.some(Boolean) : has.every(Boolean)) ? `the word is not in v. ${list.filter((_, i) => !has[i]).join(', ')}`
        : !heads.some(h => verses.some(x => x.text.includes(h))) ? 'its english is not in those verses' : '';
    if (bad) flag('lexicon', `${d.chapter} lexicon ${ids[0]}`, `${d.chapter} lexicon ${ids.join('/')} ‘${l.english}’ ‘${l.verses}’: ${bad}`);
  }
  for (const k in n) total[k] += n[k];
  console.log(`${book}: ${tags} tags — word ${n.word} · english ${n.english} · opening ${n.opening} · quoted ${n.quoted} · lexicon ${n.lexicon} · kept ${n.kept}`);
}
console.log(`TOTAL word ${total.word} · english ${total.english} · opening ${total.opening} · quoted ${total.quoted} · lexicon ${total.lexicon} · kept ${total.kept}`);
process.exit(total.word + total.english + total.opening + total.quoted + total.lexicon ? 1 : 0);
