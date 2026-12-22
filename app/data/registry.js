/* POP-WORD data registry — every book is listed here; content arrives in small files.
   The app runs fully offline (file:// or the installed app). Nothing is loaded until a
   page needs it: catalog.js says which books are finished and what each file is called;
   app/js/loader.js fetches one study document, lexicon shard or search file at a time. */
window.POP = { books: [], content: {}, lex: {}, conc: {}, search: {}, catalog: null };

window.POP_REGISTER_BOOK = function (meta) {
  window.POP.books.push(meta);
};

function popBook(id) {
  for (var i = 0; i < window.POP.books.length; i++) if (window.POP.books[i].id === id) return window.POP.books[i];
  return null;
}

/* catalog = { build, books: { id: { docs: [[key, ver, title?, theme?, verses?], ...], verses, notes } },
               lex: { shard: ver }, conc: { shard: ver }, words: [ver, gz], families: ver } */
window.POP_CATALOG = function (cat) {
  window.POP.catalog = cat;
  Object.keys(cat.books).forEach(function (id) {
    var b = popBook(id);
    if (b) b.available = true;
  });
};

/* One study document: key is 'intro', 'review' or a chapter number ('1', '2', …). */
window.POP_REGISTER_DOC = function (bookId, key, data) {
  var c = window.POP.content[bookId] || (window.POP.content[bookId] = { intro: null, chapters: [], review: null });
  if (key === 'intro') c.intro = data;
  else if (key === 'review') c.review = data;
  else c.chapters[parseInt(key, 10) - 1] = data;
};

/* How a place is named. The Psalms are psalms, not chapters: ‘Psalm 23’, ‘Psalm 23:4’, and verse 0 is the
   psalm's own title: ‘Psalm 23, title’. */
window.POP.unit = function (bookId) { return bookId === 'psalms' ? 'Psalm' : 'Chapter'; };
window.POP.place = function (bookId, ch, v) {
  var b = popBook(bookId);
  var s = (bookId === 'psalms' ? 'Psalm' : b ? b.name : bookId) + ' ' + ch;
  return v === undefined || v === null || v === '' ? s : String(v) === '0' ? s + ', title' : s + ':' + v;
};

/* Whole-book registration (kept for older data files and tools). */
window.POP_REGISTER_CONTENT = function (bookId, content) {
  window.POP.content[bookId] = content;
  var b = popBook(bookId);
  if (b) b.available = true;
};

window.POP_REGISTER_LEX = function (entries) {
  for (var k in entries) window.POP.lex[k] = entries[k];
};
window.POP_REGISTER_CONC = function (entries) {
  for (var k in entries) window.POP.conc[k] = entries[k];
};
window.POP_REGISTER_SEARCH = function (name, rows) {
  window.POP.search[name] = rows;
};

/* ── The Old Testament — one scroll, five sections ────────────
   Every book is listed from the start; a book stays sealed until the
   catalog lists it as finished (POP_CATALOG sets available). */
[
  ['genesis', 'Genesis', 1, 50, 'law', 'In the beginning — creation, the fall, and the promise to Abraham.'],
  ['exodus', 'Exodus', 2, 40, 'law', 'Out of Egypt — the God who redeems, gives His law, and comes to dwell.'],
  ['leviticus', 'Leviticus', 3, 27, 'law', 'Be holy, for I am holy — the way into the presence of God.'],
  ['numbers', 'Numbers', 4, 36, 'law', 'Forty years in the wilderness — unbelief, faithfulness, and the road home.'],
  ['deuteronomy', 'Deuteronomy', 5, 34, 'law', 'Hear, O Israel — love the LORD your God with all your heart.'],
  ['joshua', 'Joshua', 6, 24, 'history', 'Be strong and courageous — the land of promise is taken.'],
  ['judges', 'Judges', 7, 21, 'history', 'Everyone did what was right in his own eyes — and God still raised deliverers.'],
  ['ruth', 'Ruth', 8, 4, 'history', 'Your people shall be my people — the kinsman-redeemer.'],
  ['1samuel', '1 Samuel', 9, 31, 'history', 'From the last judge to the first kings — the LORD looks at the heart.'],
  ['2samuel', '2 Samuel', 10, 24, 'history', 'David’s throne — a covenant forever, and the cost of sin.'],
  ['1kings', '1 Kings', 11, 22, 'history', 'Solomon’s glory, a divided kingdom, and Elijah on Carmel.'],
  ['2kings', '2 Kings', 12, 25, 'history', 'Kings who turned away, prophets who called back — and exile.'],
  ['1chronicles', '1 Chronicles', 13, 29, 'history', 'The line of promise and David’s preparation for the house of God.'],
  ['2chronicles', '2 Chronicles', 14, 36, 'history', 'If My people humble themselves and pray — the temple and its kings.'],
  ['ezra', 'Ezra', 15, 10, 'history', 'Return and rebuild — the altar, the temple, and the Law restored.'],
  ['nehemiah', 'Nehemiah', 16, 13, 'history', 'The joy of the LORD is your strength — the walls rise again.'],
  ['esther', 'Esther', 17, 10, 'history', 'For such a time as this — the hidden hand of God.'],
  ['job', 'Job', 18, 42, 'poetry', 'Where were you when I laid the foundations of the earth?'],
  ['psalms', 'Psalms', 19, 150, 'poetry', 'The prayer book of God’s people — every cry, every song.'],
  ['proverbs', 'Proverbs', 20, 31, 'poetry', 'The fear of the LORD is the beginning of wisdom.'],
  ['ecclesiastes', 'Ecclesiastes', 21, 12, 'poetry', 'Vanity under the sun — fear God and keep His commandments.'],
  ['songofsolomon', 'Song of Solomon', 22, 8, 'poetry', 'Love as strong as death — the song of songs.'],
  ['isaiah', 'Isaiah', 23, 66, 'major', 'Holy, holy, holy — the Servant who was pierced for our transgressions.'],
  ['jeremiah', 'Jeremiah', 24, 52, 'major', 'The weeping prophet and the promise of a new covenant.'],
  ['lamentations', 'Lamentations', 25, 5, 'major', 'His mercies are new every morning — grief over a fallen city.'],
  ['ezekiel', 'Ezekiel', 26, 48, 'major', 'Dry bones live — the glory departs and returns.'],
  ['daniel', 'Daniel', 27, 12, 'major', 'Faithful in Babylon — the kingdom that will never be destroyed.'],
  ['hosea', 'Hosea', 28, 14, 'minor', 'A faithful husband and an unfaithful bride — the LORD’s relentless love.'],
  ['joel', 'Joel', 29, 3, 'minor', 'I will pour out My Spirit on all flesh — the Day of the LORD.'],
  ['amos', 'Amos', 30, 9, 'minor', 'Let justice roll down like waters.'],
  ['obadiah', 'Obadiah', 31, 1, 'minor', 'The pride of Edom brought low — the kingdom shall be the LORD’s.'],
  ['jonah', 'Jonah', 32, 4, 'minor', 'A runaway prophet and a God who relents over a repentant city.'],
  ['micah', 'Micah', 33, 7, 'minor', 'Do justly, love mercy, walk humbly — a ruler from Bethlehem.'],
  ['nahum', 'Nahum', 34, 3, 'minor', 'The LORD is slow to anger — and Nineveh falls.'],
  ['habakkuk', 'Habakkuk', 35, 3, 'minor', 'The righteous will live by faith — waiting on the watchtower.'],
  ['zephaniah', 'Zephaniah', 36, 3, 'minor', 'The Day of the LORD — and the God who sings over His remnant.'],
  ['haggai', 'Haggai', 37, 2, 'minor', 'Consider your ways — build the house of the LORD.'],
  ['zechariah', 'Zechariah', 38, 14, 'minor', 'Visions in the night — your King is coming to you.'],
  ['malachi', 'Malachi', 39, 4, 'minor', 'The final burden — before four hundred years of silence.']
].forEach(function (b) {
  window.POP_REGISTER_BOOK({
    id: b[0], name: b[1], order: b[2], testament: 'OT', chapters: b[3],
    section: b[4], tagline: b[5], available: false
  });
});

/* The Psalms are five books in one. */
popBook('psalms').parts = [[1, 'Book I · Psalms 1–41'], [42, 'Book II · Psalms 42–72'], [73, 'Book III · Psalms 73–89'],
  [90, 'Book IV · Psalms 90–106'], [107, 'Book V · Psalms 107–150']];

/* The five sections of the Old Testament scroll, in canonical order. */
window.POP.otSections = [
  { id: 'law', title: 'The Law', sub: 'Torah · the five books of Moses' },
  { id: 'history', title: 'History', sub: 'From the conquest to the return' },
  { id: 'poetry', title: 'Poetry & Wisdom', sub: 'Songs, prayers and the fear of the LORD' },
  { id: 'major', title: 'The Major Prophets', sub: 'The great scrolls of the prophets' },
  { id: 'minor', title: 'The Minor Prophets', sub: 'The Book of the Twelve' }
];

/* ── The New Testament ─────────────────────────────────────── */
[
  ['matthew', 'Matthew', 40, 28, 'The promised King steps out of four centuries of silence.'],
  ['mark', 'Mark', 41, 16, 'The Servant who never stops moving — immediately, immediately.'],
  ['luke', 'Luke', 42, 24, 'The Son of Man who seeks and saves the lost.'],
  ['john', 'John', 43, 21, 'The Word made flesh — that you may believe and have life.'],
  ['acts', 'Acts', 44, 28, 'The Spirit falls and the church is born, from Jerusalem to Rome.'],
  ['romans', 'Romans', 45, 16, 'The gospel unfolded — the righteous will live by faith.'],
  ['1corinthians', '1 Corinthians', 46, 16, 'Order, love, and resurrection for a divided church.'],
  ['2corinthians', '2 Corinthians', 47, 13, 'Strength made perfect in weakness — the ministry of a broken vessel.'],
  ['galatians', 'Galatians', 48, 6, 'It is for freedom Christ has set you free — do not go back.'],
  ['ephesians', 'Ephesians', 49, 6, 'Seated with Christ — the riches of your inheritance in Him.'],
  ['philippians', 'Philippians', 50, 4, 'Joy in every circumstance, from a prison cell.'],
  ['colossians', 'Colossians', 51, 4, 'Christ preeminent — in Him all the fullness dwells.'],
  ['1thessalonians', '1 Thessalonians', 52, 5, 'Living ready for the coming of the Lord.'],
  ['2thessalonians', '2 Thessalonians', 53, 3, 'Standing firm until the Day arrives.'],
  ['1timothy', '1 Timothy', 54, 6, 'How to conduct yourself in the household of God.'],
  ['2timothy', '2 Timothy', 55, 4, 'Paul’s last words — I have fought the good fight.'],
  ['titus', 'Titus', 56, 3, 'Sound doctrine that produces good works.'],
  ['philemon', 'Philemon', 57, 1, 'A runaway slave welcomed back as a beloved brother.'],
  ['hebrews', 'Hebrews', 58, 13, 'Jesus is better — the greater priest of a greater covenant.'],
  ['james', 'James', 59, 5, 'Faith that works — the wisdom that comes from above.'],
  ['1peter', '1 Peter', 60, 5, 'Living hope for exiles in the fire of trial.'],
  ['2peter', '2 Peter', 61, 3, 'Guarding the truth until the Day dawns.'],
  ['1john', '1 John', 62, 5, 'That you may know you have eternal life — God is love.'],
  ['2john', '2 John', 63, 1, 'Walking in truth and love, watching for deceivers.'],
  ['3john', '3 John', 64, 1, 'Hospitality to the truth, a warning against pride.'],
  ['jude', 'Jude', 65, 1, 'Contend for the faith — kept by Him who keeps you from falling.'],
  ['revelation', 'Revelation', 66, 22, 'The unveiling of Jesus Christ — and the Lamb wins.']
].forEach(function (b) {
  window.POP_REGISTER_BOOK({
    id: b[0], name: b[1], order: b[2], testament: 'NT', chapters: b[3],
    section: b[2] <= 44 ? 'gospels' : b[2] === 66 ? 'prophecy' : 'letters',
    tagline: b[4], available: false
  });
});

/* The New Testament groups (used by the home filters and the Go-to picker). */
window.POP.ntSections = [
  { id: 'gospels', title: 'Gospels & Acts', sub: 'The life of Jesus and the birth of the church' },
  { id: 'letters', title: 'The Letters', sub: 'Paul and the apostles write to the churches' },
  { id: 'prophecy', title: 'Prophecy', sub: 'The unveiling of Jesus Christ' }
];
