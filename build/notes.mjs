/**
 * Shared note composition for OT chapter studies (used by expand-draft.mjs and audit-book.mjs).
 *
 * House style of a verse's understanding note:
 *   <Hebrew phrase>, “<the WEB verse>” — [יְהֹוָה, from the god-names family: Yahweh. ]<note>.
 *   <lemma> (<tr>), from the Hebrew <fam> family: <english>; it differs from its sibling <lemma>, <gloss>; …
 * One family clause per tagged word whose Strong's id is a member of a Hebrew family.
 *   - The sibling is chosen: a tag's own `vs` id if given; else a member sharing the root
 *     (≥2 root consonants in order: אִשָּׁה → אִישׁ); else the family's first member. Never a sibling
 *     with the same lemma.
 *   - A member may carry `other: { en: [...], gloss }`, a second sense of the same word (חָלַל ‘began’ is
 *     not ‘profane’). A tag whose English starts with one of `other.en` gets an other-sense clause instead
 *     of the family contrast: <lemma> (<tr>), <english>: here in its other sense, <gloss>, not the Hebrew
 *     <fam> family’s ‘<member gloss>’.
 *
 * Aramaic words (parts of Ezra and Daniel) sit in families of their own (`lang: "Aramaic"`), are always called
 * Aramaic, and a member with a true Hebrew cousin adds: ‘; its Hebrew cousin is <lemma>, <gloss>’.
 *
 * House style of a lexicon insight:
 *   Strong's: “<strongs_def>” [<family clause>.] <insight body>
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const HEB = '[\\u0590-\\u05FF][\\u0590-\\u05FF־ ]*';
/** A question or cry followed by the composer's own ‘;’ or ‘.’ (‘…this week?; עָשָׂה (asah), from …’ or ‘…?.’). */
export const STRAY_MARK = new RegExp(`[?!][’”']?(?:[;.] (?=${HEB} \\([^()]*\\)(?:, from the |, [^;:]*?: here in its other sense|` +
  `(?:, [^;:]*?)? and ${HEB} \\([^()]*\\)[^:]*?: \\w+ members of the ))|\\.$)`);

export function loadDict(root) {
  const load = (file, varName) => {
    const src = readFileSync(join(root, 'sources', 'lexicon', file), 'utf8')
      .replace(/module\.exports\s*=\s*\w+\s*;?/g, '');
    return new Function(`${src}; return ${varName};`)();
  };
  return {
    ...load('strongs-greek-dictionary.js', 'strongsGreekDictionary'),
    ...load('strongs-hebrew-dictionary.js', 'strongsHebrewDictionary')
  };
}

/** Words the dictionary does not mark ‘(Aramaic)’ although they are (names are left alone). */
const ALSO_ARAMAIC = new Set(['H2819', 'H2869', 'H3679']);
/** Marked ‘(Aramaic)’ by the dictionary although the Hebrew text uses them (שִׁלְטוֹן, Ecclesiastes 8:4, 8). */
const NOT_ARAMAIC = new Set(['H7983']);
export function isAramaic(id, entry) {
  return !NOT_ARAMAIC.has(id) && (ALSO_ARAMAIC.has(id) || /^\s*\(Aramaic\)/.test(String(entry?.derivation || '')));
}

/** Strong's id → { fam, members } for every Hebrew and Aramaic family (first family wins). */
export function loadFamilies(root) {
  const fam = JSON.parse(readFileSync(join(root, 'sources', 'word-families.json'), 'utf8'));
  const byId = new Map();
  for (const f of fam.families) {
    if (f.lang !== 'Hebrew' && f.lang !== 'Aramaic') continue;
    for (const m of f.members) if (!byId.has(m.strongs)) byId.set(m.strongs, f);
  }
  return byId;
}

/** ʼishshâh → ishshah, gôwy → goy, nâbîyʼ → nabi, çâbab → sabab. */
export function simpleTr(x) {
  return String(x || '')
    .replace(/[ʼʻ'’`]/g, '').replace(/ᵉ/g, 'e').replace(/ç/g, 's')
    .replace(/îy/g, 'i').replace(/ôw/g, 'o').replace(/ûw/g, 'u')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC')
    .toLowerCase();
}

/** “לֵבָב (levav) — the heart (fuller form): the same inner person; …” → “the heart (fuller form): the same inner person”.
 *  “עֵצָה (etsah): counsel, advice, a plan” → “counsel, advice, a plan”. */
export function gloss(sense) {
  let s = String(sense || '').replace(/^[\u0590-\u05FF\s־]+\s*\([^)]*\)\s*[—:]\s*/, '');
  // cut at the first ‘ — ’, ‘; ’ or ‘. ’ that is not inside brackets, so ‘(v. 7)’ stays whole
  let depth = 0, end = s.length;
  for (let i = 0; i < s.length && end === s.length; i++) {
    if (s[i] === '(') depth++;
    else if (s[i] === ')') depth--;
    else if (!depth && /^( — |; |\. )/.test(s.slice(i, i + 3))) end = i;
  }
  s = s.slice(0, end).replace(/[.;\s]+$/, '');
  if (/^[A-Z](?![A-Z])/.test(s) && !/^(God|Lord|Levite)\b/.test(s)) s = s.charAt(0).toLowerCase() + s.slice(1);
  return s;
}

export function famLabel(f) { return f.id.replace(/-(hebrew|aramaic)$/, ''); }

const tr = (dict, id) => simpleTr(dict[id].xlit ?? dict[id].translit);
const COUNT = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven'];

/** Family of a tagged id, or null (the god-names family only gets the Yahweh lead-in). */
export function famOf(id, fams) {
  const f = fams.get(id);
  return f && f.id !== 'god-names' ? f : null;
}

/** The member record of a tagged id inside its family. */
function memberOf(id, f) { return f.members.find(m => m.strongs === id); }

/** The family member's other sense, when the tagged English is that sense (else null).
 *  A member's "other" is one {en, gloss} or a list of them; "not" names the contrast when the sense's gloss would repeat it. */
export function otherSense(id, english, fams) {
  const f = famOf(id, fams);
  const en = String(english || '').toLowerCase();
  const o = f && [memberOf(id, f)?.other ?? []].flat().find(s => s.en.some(x => en.startsWith(x.toLowerCase())));
  return o ? { f, other: o } : null;
}

/** Root-ish skeleton of a pointed lemma: no points, final forms normalised, no vowel letters ו/י, and
 *  (for words longer than three letters) no noun prefix מ/ת or feminine ending ה/ת. */
export function skeleton(lemma) {
  const FIN = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' };
  let k = [...String(lemma).normalize('NFD').replace(/[\u0591-\u05C7]/g, '')]
    .filter(c => /[\u05D0-\u05EA]/.test(c)).map(c => FIN[c] ?? c).filter(c => c !== 'ו' && c !== 'י').join('');
  if (k.length > 2 && /[הת]$/.test(k)) k = k.slice(0, -1);
  if (k.length > 3 && /^[מת]/.test(k)) k = k.slice(1);
  return k;
}

function lcs(a, b) {
  const t = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    t[i][j] = a[i - 1] === b[j - 1] ? t[i - 1][j - 1] + 1 : Math.max(t[i - 1][j], t[i][j - 1]);
  return t[a.length][b.length];
}

/** The sibling a word is contrasted with (see the header). */
export function pickSibling(id, f, dict, vs) {
  const own = dict[id].lemma;
  const pool = f.members.filter(m => m.strongs !== id && dict[m.strongs] && dict[m.strongs].lemma !== own);
  if (!pool.length) return null;
  if (vs) { const m = pool.find(x => x.strongs === vs); if (m) return m; }
  const sk = skeleton(own);
  let best = null, score = 1;
  for (const m of pool) { const n = lcs(sk, skeleton(dict[m.strongs].lemma)); if (n > score) { best = m; score = n; } }
  return best ?? pool[0];
}

/** Clauses for a verse's tagged words: one per lone family member; one “meet here” clause per
 *  family with two or more members tagged (the contrast is the point). Other-sense tags stand alone. */
export function familyClauses(words, dict, fams) {
  const groups = new Map();
  const out = [];
  for (const w of words) {
    const f = famOf(w.strongs, fams);
    if (!f) continue;
    if (otherSense(w.strongs, w.english, fams)) {
      if (!out.some(c => c.id === w.strongs)) out.push({ id: w.strongs, text: familyClause(w.strongs, w.english, dict, fams, w.vs) });
      continue;
    }
    if (!groups.has(f.id)) { groups.set(f.id, { f, ws: [] }); out.push({ group: f.id }); }
    const g = groups.get(f.id);
    if (!g.ws.some(x => x.strongs === w.strongs)) g.ws.push(w);
  }
  return out.map(c => {
    if (c.text) return c.text;
    const { f, ws } = groups.get(c.group);
    if (ws.length === 1) return familyClause(ws[0].strongs, ws[0].english, dict, fams, ws[0].vs);
    const parts = ws.map(w => `${dict[w.strongs].lemma} (${tr(dict, w.strongs)}), ${w.english}`);
    return `${parts.join(' and ')}: ${COUNT[ws.length] || ws.length} members of the ${f.lang} ${famLabel(f)} family meet here`;
  });
}

/** The clause for one tagged word, or null when its id is in no Hebrew family. */
export function familyClause(id, english, dict, fams, vs) {
  const f = famOf(id, fams);
  if (!f) return null;
  const e = dict[id];
  const head = `${e.lemma} (${simpleTr(e.xlit ?? e.translit)})`;
  const os = otherSense(id, english, fams);
  if (os) return `${head}, ${english}: here in its other sense, ${os.other.gloss}, ` +
    `not the ${f.lang} ${famLabel(f)} family’s ‘${os.other.not ?? gloss(memberOf(id, f).sense)}’`;
  const sib = pickSibling(id, f, dict, vs);
  const c = memberOf(id, f).cousin;
  const kin = c ? `; its Hebrew cousin is ${dict[c.strongs].lemma}, ${c.gloss}` : '';
  if (!sib) return `${head}, from the ${f.lang} ${famLabel(f)} family: ${english}${kin}`;
  return `${head}, from the ${f.lang} ${famLabel(f)} family: ${english}; ` +
    `it differs from its sibling ${dict[sib.strongs].lemma}, ${gloss(sib.sense)}${kin}`;
}

/** Already named? (the lemma followed by its family phrase, or the god-names lead-in) */
export function hasClause(note, id, dict, fams) {
  if (id === 'H3068') return note.includes('from the god-names family');
  const f = famOf(id, fams);
  if (!f) return true;
  // Generated clause, “meet here” clause, or a hand-written “(…: the Hebrew X family)” aside.
  return note.includes(`${f.lang} ${famLabel(f)} family`);
}

/** A verse, or an exact piece of one, as it sits inside a note's own “…”. The excerpt is made to stand on
 *  its own: marks nest ‘ “ ‘ by depth, a speech that began before it is opened at the front and one that
 *  runs on is closed at the end, so a note never shows ““, ”” or a mark with no partner. No words change.
 *  A ’ closes a quote only after punctuation or another mark, or when a quote is open and the letter before
 *  it is not the s of a possessive (fathers’). */
export function embedVerse(text) {
  const chars = [...String(text)];
  const marks = new Map();                        // index → opens?
  let singles = 0;
  chars.forEach((c, i) => {
    if (c === '“' || c === '‘') { marks.set(i, true); if (c === '‘') singles++; return; }
    if (c === '”') { marks.set(i, false); return; }
    if (c !== '’' || /\p{L}/u.test(chars[i + 1] ?? '')) return;
    const before = chars[i - 1] ?? '', after = chars[i + 1] ?? '';
    const oneWord = !/\s/u.test(chars.slice(chars.lastIndexOf('‘', i) + 1, i).join(''));      // ‘Yes’
    if (!/[.,!?;:—’”…)]/u.test(before) && !(singles > 0 && (before !== 's' || !/\s/u.test(after) || oneWord))) return;
    marks.set(i, false); singles--;
  });
  const stack = [], again = new Set();            // again: a paragraph re-opening the speech it is in
  let earlier = 0;                                // speeches already open when the excerpt starts
  for (const [i, opens] of marks) {
    if (!opens) { if (stack.length) stack.pop(); else earlier++; }
    else if (stack.at(-1) === chars[i]) again.add(i);
    else stack.push(chars[i]);
  }
  const open = d => (d % 2 ? '‘' : '“'), close = d => (d % 2 ? '’' : '”');
  let level = earlier, out = '';
  for (let d = 1; d <= earlier; d++) out += open(d);
  chars.forEach((c, i) => { out += !marks.has(i) ? c : again.has(i) ? open(level) : marks.get(i) ? open(++level) : close(level--); });
  let tail = '';
  for (; level > 0; level--) tail += close(level);
  return out.replace(/\s*$/, m => tail + m);
}

/** Compose a draft note “<Hebrew phrase> | <note>” into the house style. */
export function composeNote(raw, verseText, words, dict, fams) {
  const m = /^([\u0590-\u05FF][^|]*?)\s*\|\s*([\s\S]+)$/.exec(raw);
  if (!m) return raw;
  const [, heb, body0] = m;
  const yah = words.some(w => w.strongs === 'H3068');
  const clauses = familyClauses(words.filter(w => !body0.includes(`${dict[w.strongs].lemma} (`)), dict, fams);
  const body = body0.trim().replace(/[.;]\s*$/, '');
  const asks = /[?!][’”']?$/.test(body);          // a note ending on a question or a cry keeps its own mark
  const tail = (asks ? '' : '.') + (clauses.length ? ` ${clauses.join('; ')}.` : '');   // the note ends; then the words
  return `${heb.trim()}, “${embedVerse(verseText)}” — ${yah ? 'יְהֹוָה, from the god-names family: Yahweh. ' : ''}${body}${tail}`;
}

/** Prefix a lexicon insight with its Strong's definition (and family clause), unless already done. */
export function composeInsight(insight, id, english, dict, fams, vs) {
  if (String(insight).startsWith("Strong's: “")) return insight;
  const e = dict[id];
  const def = String(e.strongs_def || '').trim().replace(/^\{|\}$/g, '').replace(/[.;]\s*$/, '');
  const c = familyClause(id, english, dict, fams, vs);
  return `Strong's: “${def}” ${c ? c + '. ' : ''}${insight}`;
}
