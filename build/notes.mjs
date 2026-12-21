/**
 * Shared note composition for OT chapter studies (used by expand-draft.mjs and audit-book.mjs).
 *
 * House style of a verse's understanding note:
 *   <Hebrew phrase>, “<the WEB verse>” — [יְהֹוָה, from the god-names family: Yahweh; ]<note>;
 *   <lemma> (<tr>), from the Hebrew <fam> family: <english>; it differs from its sibling <lemma>, <gloss>; …
 * One family clause per tagged word whose Strong's id is a member of a Hebrew family.
 *
 * House style of a lexicon insight:
 *   Strong's: “<strongs_def>” [<family clause>.] <insight body>
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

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

/** Strong's id → { fam, members } for every Hebrew family (first family wins). */
export function loadFamilies(root) {
  const fam = JSON.parse(readFileSync(join(root, 'sources', 'word-families.json'), 'utf8'));
  const byId = new Map();
  for (const f of fam.families) {
    if (f.lang !== 'Hebrew') continue;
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

/** “לֵבָב (levav) — the heart (fuller form): the same inner person; …” → “the heart (fuller form): the same inner person”. */
export function gloss(sense) {
  let s = String(sense || '').replace(/^[\u0590-\u05FF\s־]+\s*\([^)]*\)\s*—\s*/, '');
  s = s.split(/ — |; |\. /)[0].replace(/[.;\s]+$/, '');
  if (/^[A-Z](?![A-Z])/.test(s)) s = s.charAt(0).toLowerCase() + s.slice(1);
  return s;
}

export function famLabel(f) { return f.id.replace(/-hebrew$/, ''); }

const tr = (dict, id) => simpleTr(dict[id].xlit ?? dict[id].translit);
const COUNT = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven'];

/** Family of a tagged id, or null (the god-names family only gets the Yahweh lead-in). */
export function famOf(id, fams) {
  const f = fams.get(id);
  return f && f.id !== 'god-names' ? f : null;
}

/** Clauses for a verse's tagged words: one per lone family member; one “meet here” clause per
 *  family with two or more members tagged (the contrast is the point). */
export function familyClauses(words, dict, fams) {
  const groups = new Map();
  for (const w of words) {
    const f = famOf(w.strongs, fams);
    if (!f) continue;
    if (!groups.has(f.id)) groups.set(f.id, { f, ws: [] });
    const g = groups.get(f.id);
    if (!g.ws.some(x => x.strongs === w.strongs)) g.ws.push(w);
  }
  return [...groups.values()].map(({ f, ws }) => {
    if (ws.length === 1) return familyClause(ws[0].strongs, ws[0].english, dict, fams);
    const parts = ws.map(w => `${dict[w.strongs].lemma} (${tr(dict, w.strongs)}), ${w.english}`);
    return `${parts.join(' and ')}: ${COUNT[ws.length] || ws.length} members of the Hebrew ${famLabel(f)} family meet here`;
  });
}

/** The clause for one tagged word, or null when its id is in no Hebrew family. */
export function familyClause(id, english, dict, fams) {
  const f = famOf(id, fams);
  if (!f) return null;
  const e = dict[id];
  const sib = f.members.find(m => m.strongs !== id);
  const s = dict[sib.strongs];
  return `${e.lemma} (${simpleTr(e.xlit ?? e.translit)}), from the Hebrew ${famLabel(f)} family: ${english}; ` +
    `it differs from its sibling ${s.lemma}, ${gloss(sib.sense)}`;
}

/** Already named? (the lemma followed by its family phrase, or the god-names lead-in) */
export function hasClause(note, id, dict, fams) {
  if (id === 'H3068') return note.includes('from the god-names family');
  const f = famOf(id, fams);
  if (!f) return true;
  // Generated clause, “meet here” clause, or a hand-written “(…: the Hebrew X family)” aside.
  return note.includes(`Hebrew ${famLabel(f)} family`);
}

/** Compose a draft note “<Hebrew phrase> | <note>” into the house style. */
export function composeNote(raw, verseText, words, dict, fams) {
  const m = /^([\u0590-\u05FF][^|]*?)\s*\|\s*([\s\S]+)$/.exec(raw);
  if (!m) return raw;
  const [, heb, body0] = m;
  const yah = words.some(w => w.strongs === 'H3068');
  const clauses = familyClauses(words.filter(w => !body0.includes(`${dict[w.strongs].lemma} (`)), dict, fams);
  const body = body0.trim().replace(/[.;]\s*$/, '');
  const tail = clauses.length ? `; ${clauses.join('; ')}.` : '.';
  return `${heb.trim()}, “${verseText}” — ${yah ? 'יְהֹוָה, from the god-names family: Yahweh; ' : ''}${body}${tail}`;
}

/** Prefix a lexicon insight with its Strong's definition (and family clause), unless already done. */
export function composeInsight(insight, id, english, dict, fams) {
  if (String(insight).startsWith("Strong's: “")) return insight;
  const e = dict[id];
  const def = String(e.strongs_def || '').trim().replace(/^\{|\}$/g, '').replace(/[.;]\s*$/, '');
  const c = familyClause(id, english, dict, fams);
  return `Strong's: “${def}” ${c ? c + '. ' : ''}${insight}`;
}
