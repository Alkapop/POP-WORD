/* G5 — app behaviour test (Playwright + Chromium).
   Run: NODE_PATH=$(npm root -g) node build/app-test.cjs [shotDir]
   Covers the on-demand loading, search (parsing, filters, the study-notes switch, keyboard,
   Back), home filters, the Go-to picker, continue reading, the lexicon panel, the offline
   app (service worker, saving a book, update notice), the error card, layout at phone and
   desktop widths, reduced motion — on file:// and on a local http server. Exit code 1 on
   any failure. */
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path'), vm = require('vm');

const APP = path.resolve(__dirname, '..', 'app');
const ROOT = path.resolve(__dirname, '..');
const shotDir = process.argv[2];
let pass = 0, fail = 0;
const failures = [];
function ok(cond, name, extra) {
  if (cond) { pass++; console.log('PASS ' + name); }
  else { fail++; failures.push(name); console.log('FAIL ' + name + (extra !== undefined ? '  → ' + JSON.stringify(extra).slice(0, 300) : '')); }
}

/* ── a tiny static server (with a switch to serve a changed sw.js) ── */
let swSuffix = '';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.json': 'application/json' };
function serve() {
  return new Promise(res => {
    const srv = http.createServer((req, resp) => {
      let p = decodeURIComponent(req.url.split('?')[0]);
      if (p.endsWith('/')) p += 'index.html';
      const f = path.join(APP, p);
      if (!f.startsWith(APP) || !fs.existsSync(f)) { resp.writeHead(404); resp.end('not found'); return; }
      let body = fs.readFileSync(f);
      if (p === '/sw.js' && swSuffix) body = Buffer.concat([body, Buffer.from('\n// ' + swSuffix + '\n')]);
      resp.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
      resp.end(body);
    });
    srv.listen(0, '127.0.0.1', () => res(srv));
  });
}

/* ── 0. data check: the prebuilt concordance equals a fresh scan of the content ── */
function dataChecks() {
  const ctx = { window: {} }; ctx.window = ctx;
  vm.runInNewContext(fs.readFileSync(path.join(APP, 'data', 'registry.js'), 'utf8'), ctx);
  vm.runInNewContext(fs.readFileSync(path.join(APP, 'data', 'catalog.js'), 'utf8'), ctx);
  const cat = ctx.POP.catalog;
  const order = new Map(ctx.POP.books.map(b => [b.id, b.order]));
  const ids = s => String(s || '').toUpperCase().match(/[HG]\d+/g) || [];
  const fresh = {};
  const books = Object.keys(cat.books).sort((a, b) => order.get(a) - order.get(b));
  for (const id of books) {
    for (let n = 1; fs.existsSync(path.join(ROOT, 'content', id, `chapter-${n}.json`)); n++) {
      const ch = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', id, `chapter-${n}.json`), 'utf8'));
      for (const v of ch.scripture || []) for (const w of v.words || []) for (const x of ids(w.strongs)) (fresh[x] = fresh[x] || []).push([id, n, v.v, w.english || '']);
    }
  }
  for (const s of Object.keys(cat.conc)) vm.runInNewContext(fs.readFileSync(path.join(APP, 'data', 'conc', s + '.js'), 'utf8'), ctx);
  const keys = Object.keys(fresh);
  let bad = 0;
  for (const k of keys) if (JSON.stringify(fresh[k]) !== JSON.stringify(ctx.POP.conc[k])) bad++;
  ok(keys.length > 5000 && bad === 0 && Object.keys(ctx.POP.conc).length === keys.length, `data: concordance shards match a fresh scan (${keys.length} words)`, { bad });
  const docs = Object.values(cat.books).reduce((n, b) => n + b.docs.length, 0);
  let missing = 0;
  for (const id of books) for (const d of cat.books[id].docs) if (!fs.existsSync(path.join(APP, 'data', 'books', id, d[0] + '.js'))) missing++;
  ok(missing === 0 && docs > 400, `data: all ${docs} study documents exist`, { missing });
  const idx = fs.readFileSync(path.join(APP, 'index.html'), 'utf8');
  ok(!/data\/books\//.test(idx) && !/lexicon-(hebrew|greek)\.js/.test(idx), 'index.html loads no book or dictionary up front');
}

async function main() {
  dataChecks();
  const srv = await serve();
  const HTTP = `http://127.0.0.1:${srv.address().port}/`;
  const FILE = 'file://' + path.join(APP, 'index.html');
  const browser = await chromium.launch();
  const errors = [];
  const watch = (page, tag) => {
    page.on('pageerror', e => errors.push(tag + ' pageerror: ' + e.message));
    page.on('console', m => { if (m.type() === 'error' && !/net::ERR_INTERNET_DISCONNECTED|Failed to load resource|ERR_FAILED/.test(m.text())) errors.push(tag + ' console: ' + m.text()); });
  };
  const ready = (p, extra) => p.waitForSelector('#view[data-ready]' + (extra || ''), { timeout: 20000 });
  const searchDone = p => p.waitForSelector('#search-layer[data-done="1"]', { timeout: 30000 });
  const shot = async (p, name) => { if (shotDir) await p.screenshot({ path: path.join(shotDir, name + '.png') }); };

  /* ── 1. phone, file:// ── */
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
    const p = await ctx.newPage(); watch(p, 'phone');
    const reqs = [];
    p.on('request', r => reqs.push(r.url()));
    await p.goto(FILE + '#/'); await ready(p);
    ok(!reqs.some(u => /data\/(books|lexicon|conc|search)\//.test(u) || /word-families/.test(u)), 'home loads no study, lexicon or search data', reqs.filter(u => /data\//.test(u)).map(u => u.split('/app/')[1]));
    const home = await p.evaluate(() => ({
      ot: document.querySelectorAll('.scroll-book').length, open: document.querySelectorAll('.scroll-book.open').length,
      nt: document.querySelectorAll('.book-card').length, ntOpen: document.querySelectorAll('.book-card:not(.locked)').length,
      avail: POP.books.filter(b => b.available).length, cat: Object.keys(POP.catalog.books).length,
      overflow: document.documentElement.scrollWidth - window.innerWidth
    }));
    ok(home.ot === 39 && home.nt === 27 && home.open + home.ntOpen === home.cat && home.avail === home.cat, `home lists 66 books, ${home.cat} open`, home);
    ok(home.overflow <= 0, 'home: no horizontal overflow at 390px', home.overflow);
    await shot(p, 'home-phone');

    /* filters */
    await p.click('[data-ft="OT"]'); await p.waitForTimeout(150);
    let f = await p.evaluate(() => ({ nt: document.querySelector('.nt-shelf').classList.contains('filtered-out'), ot: document.querySelectorAll('.scroll-book:not(.filtered-out)').length }));
    ok(f.nt && f.ot === 39, 'filter Old Testament hides the NT shelf', f);
    await p.click('[data-fg="law"]'); await p.waitForTimeout(150);
    f = await p.evaluate(() => [...document.querySelectorAll('.scroll-book:not(.filtered-out) .sb-name')].map(x => x.textContent));
    ok(f.join() === 'Genesis,Exodus,Leviticus,Numbers,Deuteronomy', 'filter Law shows the five books of Moses', f);
    await p.click('[data-fs="ready"]'); await p.waitForTimeout(150);
    f = await p.evaluate(() => [...document.querySelectorAll('.scroll-book:not(.filtered-out) .sb-name')].map(x => x.textContent));
    ok(f.join() === 'Genesis,Exodus,Leviticus,Numbers,Deuteronomy', 'filter Ready to read hides sealed books', f);
    await p.click('[data-fs="mastered"]'); await p.waitForTimeout(150);
    ok(await p.isVisible('.filter-empty'), 'empty filter result explains itself');
    await p.reload(); await ready(p);
    f = await p.evaluate(() => ({ s: POPNav.filter.s, g: POPNav.filter.g, t: POPNav.filter.t }));
    ok(f.s === 'mastered' && f.g === 'law' && f.t === 'OT', 'filters are remembered', f);
    await p.click('.filter-empty [data-fclear]'); await p.waitForTimeout(150);
    f = await p.evaluate(() => document.querySelectorAll('.scroll-book:not(.filtered-out), .book-card:not(.filtered-out)').length);
    ok(f === 66, 'clear filters shows all 66 books', f);
    await p.click('[data-fg="letters"]'); await p.waitForTimeout(150);
    f = await p.evaluate(() => ({ cards: document.querySelectorAll('.book-card:not(.filtered-out)').length, ot: document.querySelector('.ot-scroll').classList.contains('filtered-out') }));
    ok(f.cards === 21 && f.ot, 'filter Letters shows the 21 letters', f);
    await p.click('[data-fg="letters"]'); await p.waitForTimeout(100);

    /* Go-to picker */
    await p.click('.ht-goto'); await p.waitForSelector('#goto-layer.open');
    ok(await p.evaluate(() => location.hash) === '#/goto', 'Go to opens the picker (#/goto)');
    const sealedDisabled = await p.evaluate(() => [...document.querySelectorAll('#goto-layer .gt-cell')].filter(b => b.disabled).length);
    ok(sealedDisabled === 66 - (await p.evaluate(() => Object.keys(POP.catalog.books).length)), 'picker: sealed books are disabled', sealedDisabled);
    await shot(p, 'goto-books');
    await p.click('#goto-layer [data-gt-book="genesis"]'); await p.waitForTimeout(150);
    const cells = await p.$$eval('#goto-layer .gt-cell', x => x.length);
    ok(cells === 52, 'picker: Genesis shows Intro, 1–50, Review', cells);
    await shot(p, 'goto-chapters');
    await p.click('#goto-layer [data-gt-doc="3"]'); await ready(p, '[data-doc="3"]');
    ok(!(await p.isVisible('#goto-layer.open')) && (await p.evaluate(() => location.hash)) === '#/read/genesis/3', 'picker: tapping 3 opens Genesis 3 and closes');
    await p.goBack(); await p.waitForSelector('#goto-layer.open');
    ok(true, 'Back from the chapter returns to the picker');
    await p.keyboard.press('Escape'); await p.waitForTimeout(400);
    await ready(p);
    let st = await p.evaluate(() => ({ h: location.hash, open: POPNav.gotoOpen(), view: document.querySelector('#view').getAttribute('data-view') }));
    ok(!st.open && st.view === 'home' && st.h === '#/', 'Escape closes the picker, back to the page it was opened from', st);
    await p.goto(FILE + '#/read/genesis/3'); await ready(p, '[data-doc="3"]');

    /* doc page: Chapters button, continue reading */
    await p.click('.doc-nav-goto'); await p.waitForSelector('#goto-layer.open');
    ok(await p.evaluate(() => document.querySelector('#goto-layer').getAttribute('data-book')) === 'genesis', 'doc page Chapters opens this book\'s chapters');
    await p.click('#goto-layer .gt-close'); await p.waitForTimeout(400);
    ok(!(await p.evaluate(() => POPNav.gotoOpen())), 'close button closes the picker');
    await p.goto(FILE + '#/'); await ready(p);
    const cont = await p.textContent('.continue-card').catch(() => '');
    ok(/Genesis/.test(cont) && /Chapter 3/.test(cont), 'home shows Continue reading', cont);
    await p.click('.continue-card'); await ready(p, '[data-doc="3"]');
    ok((await p.evaluate(() => location.hash)) === '#/read/genesis/3', 'Continue reading opens the last study');

    /* journey jump grid */
    await p.goto(FILE + '#/book/genesis'); await ready(p, '[data-view="journey"]');
    ok(await p.isVisible('.jump-box [data-jump-all]'), 'journey: long book folds the chapter grid');
    await p.click('.jump-box [data-jump-all]');
    await p.click('.jump-box [data-goto="50"]'); await ready(p, '[data-doc="50"]');
    ok((await p.evaluate(() => location.hash)) === '#/read/genesis/50', 'journey: jump grid opens chapter 50');

    /* lexicon panel loads its shards */
    await p.goto(FILE + '#/read/genesis/1'); await ready(p, '[data-book="genesis"][data-doc="1"]');
    await p.click('button.verse[data-verse="1"]');
    await p.click('[data-verse-x="1"] button.chip');
    await p.waitForSelector('#lexicon-panel[data-ready]');
    const lex = await p.evaluate(() => ({ lemma: !!document.querySelector('#lex-body .lex-lemma'), fam: document.querySelectorAll('#lex-body .ws-family').length, conc: document.querySelectorAll('#lex-body .ws-ref').length }));
    ok(lex.lemma && lex.fam > 0 && lex.conc > 0, 'lexicon: entry, word family and concordance', lex);
    await p.click('#lex-body .ws-member:not(.me)');
    await p.waitForSelector('#lexicon-panel[data-ready]');
    ok(await p.evaluate(() => !!document.querySelector('#lex-body .lex-lemma')), 'lexicon: tapping a family member opens its entry');
    await shot(p, 'lexicon');
    await p.keyboard.press('Escape');

    /* an opened note shows all of itself, however long: phone and desktop */
    for (const w of [360, 1280]) {
      await p.setViewportSize({ width: w, height: 800 });
      await p.goto(FILE + '#/read/job/19'); await ready(p, '[data-book="job"][data-doc="19"]');
      await p.evaluate(() => document.querySelectorAll('.verse-x').forEach(x => x.classList.add('open')));
      await p.waitForTimeout(800);
      const cut = await p.evaluate(() => [...document.querySelectorAll('.verse-x')].filter(x =>
        x.scrollHeight - x.clientHeight > 2 || x.firstElementChild.scrollHeight - x.firstElementChild.clientHeight > 2).length);
      ok(cut === 0, 'notes: no opened note is cut off at ' + w + 'px', cut);
    }

    /* deep link to a verse */
    await p.goto(FILE + '#/read/ephesians/1/19'); await ready(p, '[data-book="ephesians"][data-doc="1"]');
    ok(await p.evaluate(() => document.querySelector('.verse[data-verse="19"]').classList.contains('open')), 'deep link opens Ephesians 1:19 unfolded');
    await ctx.close();
  }

  /* ── 2. search, file:// ── */
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
    const p = await ctx.newPage(); watch(p, 'search');
    await p.goto(FILE + '#/'); await ready(p);
    const cases = [
      ['john 3:16', 'john', '3', 16], ['jn 3 16', 'john', '3', 16], ['Jn3:16', 'john', '3', 16], ['1 cor 13:4-7', '1corinthians', '13', 4],
      ['1co 13', '1corinthians', '13', undefined], ['I Corinthians 13', '1corinthians', '13', undefined], ['first john 4:8', '1john', '4', 8],
      ['gen 1', 'genesis', '1', undefined], ['Gn 1:1', 'genesis', '1', 1], ['Exod 20', 'exodus', '20', undefined], ['lev 19:18', 'leviticus', '19', 18],
      ['num 6:24-26', 'numbers', '6', 24], ['song of songs 2', 'songofsolomon', '2', undefined], ['ps 23', 'psalms', '23', undefined],
      ['rev 22:21', 'revelation', '22', 21], ['jude 3', 'jude', '1', 3], ['philem 1:6', 'philemon', '1', 6], ['phil 4:13', 'philippians', '4', 13],
      ['genesis intro', 'genesis', 'intro', undefined], ['numbers review', 'numbers', 'review', undefined], ['zech 9:9', 'zechariah', '9', 9],
      ['mal 3:10', 'malachi', '3', 10], ['heb 11', 'hebrews', '11', undefined], ['acts 2:38', 'acts', '2', 38], ['deut', 'deuteronomy', undefined, undefined]
    ];
    const parsed = await p.evaluate(cs => cs.map(c => { const r = POPSearch.parseRef(c[0]); return r ? [r.book, r.key, r.verse] : null; }), cases);
    cases.forEach((c, i) => ok(parsed[i] && parsed[i][0] === c[1] && parsed[i][1] === c[2] && parsed[i][2] === c[3], `parse “${c[0]}”`, parsed[i]));
    const notRefs = await p.evaluate(() => ['love', 'living water', 'H7225', 'grace', 'faith hope love', 'agape'].map(q => { const r = POPSearch.parseRef(q); return r && r.kind !== 'book' ? q : null; }).filter(Boolean));
    ok(notRefs.length === 0, 'plain words are not read as references', notRefs);
    const bad = await p.evaluate(() => [POPSearch.parseRef('genesis 51').kind, POPSearch.parseRef('john 3:99').kind]);
    ok(bad[0] === 'bad' && bad[1] === 'bad', 'out-of-range chapter / verse is caught', bad);

    /* open with "/" — no layer before */
    await p.keyboard.press('/'); await p.waitForSelector('#search-layer.open');
    ok(await p.evaluate(() => document.activeElement.id === 'search-input'), '“/” opens search with the field focused');
    ok(await p.isVisible('.sr-pick'), 'empty search shows suggestions');
    await p.keyboard.type('jn 3:16'); await searchDone(p);
    const ref = await p.textContent('.sr-ref');
    ok(/Open John 3:16/.test(ref) && /For God so loved the world/.test(ref), 'reference result shows the verse text', ref);
    await shot(p, 'search-ref');
    await p.keyboard.press('Enter'); await ready(p, '[data-book="john"][data-doc="3"]');
    let s = await p.evaluate(() => ({ h: location.hash, open: POPSearch.isOpen(), v: document.querySelector('.verse[data-verse="16"]').classList.contains('open') }));
    ok(s.h === '#/read/john/3/16' && !s.open && s.v, 'Enter opens John 3:16 unfolded', s);
    await p.goBack(); await p.waitForSelector('#search-layer.open');
    ok((await p.inputValue('#search-input')) === 'jn 3:16', 'Back returns to the search with its query');
    await p.click('[data-sl-close]'); await p.waitForTimeout(400);
    s = await p.evaluate(() => ({ open: POPSearch.isOpen(), doc: document.querySelector('#view').getAttribute('data-doc') }));
    ok(!s.open, 'Close shuts the search layer', s);

    /* text search with phrase ranking */
    await p.click('#btn-search'); await p.waitForSelector('#search-layer.open');
    await p.fill('#search-input', 'living water'); await searchDone(p);
    const first = await p.evaluate(() => { const v = document.querySelector('.sr-verse'); return v && v.textContent; });
    ok(/living water/i.test(first || ''), 'exact phrase ranks first (living water)', first);
    await shot(p, 'search-text');
    await p.fill('#search-input', '"in the beginning"'); await searchDone(p);
    const quoted = await p.$$eval('.sr-verse .sr-text', x => x.map(e => e.textContent));
    ok(quoted.length > 0 && quoted.every(t => /in the beginning/i.test(t)), 'quoted phrase matches exactly', quoted.slice(0, 3));

    /* filters */
    await p.fill('#search-input', 'love'); await searchDone(p);
    const all = await p.evaluate(() => +document.querySelector('[data-type="verses"] i').textContent.replace('+', ''));
    await p.click('#search-test [data-test="ot"]'); await searchDone(p);
    let refs = await p.$$eval('.sr-verse .sr-refname', x => x.map(e => e.textContent));
    const ot = await p.evaluate(() => POP.books.filter(b => b.testament === 'OT').map(b => b.name));
    ok(refs.length > 0 && refs.every(r => ot.some(n => r.startsWith(n + ' '))), 'testament filter: Old only', refs.slice(0, 4));
    await p.click('#search-test [data-test="all"]');
    await p.selectOption('#search-book', 'genesis'); await searchDone(p);
    refs = await p.$$eval('.sr-verse .sr-refname', x => x.map(e => e.textContent));
    ok(refs.length > 0 && refs.every(r => r.startsWith('Genesis ')), 'book filter: Genesis only', refs.slice(0, 4));
    await p.selectOption('#search-book', ''); await searchDone(p);
    await p.click('#search-types [data-type="words"]'); await p.waitForTimeout(150);
    const onlyWords = await p.evaluate(() => ({ v: document.querySelectorAll('.sr-verse').length, w: document.querySelectorAll('.sr-word').length }));
    ok(onlyWords.v === 0 && onlyWords.w > 0 && all > 50, 'type filter: Words only', onlyWords);
    ok(/type=words/.test(await p.evaluate(() => location.hash)), 'filters are kept in the link');

    /* words */
    await p.click('#search-types [data-type="all"]');
    for (const [q, id] of [['H7225', 'H7225'], ['agape', 'G26'], ['ἀγάπη', 'G26'], ['g26', 'G26'], ['chesed', 'H2617'], ['shalom', 'H7965'], ['torah', 'H8451'], ['logos', 'G3056']]) {
      await p.fill('#search-input', q); await searchDone(p);
      const ids = await p.$$eval('.sr-word', x => x.map(e => e.getAttribute('data-strongs')));
      ok(ids.includes(id), `word search “${q}” finds ${id}`, ids.slice(0, 5));
    }
    await p.fill('#search-input', 'H7225'); await searchDone(p);
    await p.click('.sr-word[data-strongs="H7225"]'); await p.waitForSelector('#lexicon-panel[data-ready]');
    ok(/H7225/.test(await p.textContent('#lex-body')), 'a word result opens the lexicon');
    await p.keyboard.press('Escape'); await p.waitForTimeout(200);
    ok(await p.evaluate(() => POPSearch.isOpen()), 'closing the lexicon leaves the search open');

    /* books, sealed books, bad refs */
    const sealed = await p.evaluate(() => (POP.books.filter(b => !POP.catalog.books[b.id])[0] || {}).name); // whichever book is not out yet
    if (sealed) { await p.fill('#search-input', sealed + ' 1'); await searchDone(p); }
    if (sealed) ok(/sealed/i.test(await p.textContent('.sr-ref')), 'sealed book reference says “coming soon”');
    await p.fill('#search-input', 'genesis 51'); await searchDone(p);
    ok(/50 chapters/.test(await p.textContent('.sr-ref')), 'bad chapter is explained');
    await p.fill('#search-input', 'phi'); await searchDone(p);
    const bk = await p.$$eval('.sr-book b', x => x.map(e => e.textContent));
    ok(bk.includes('Philippians') && bk.includes('Philemon'), 'book prefix finds Philippians and Philemon', bk);

    /* keyboard */
    await p.fill('#search-input', 'tabernacle'); await searchDone(p);
    await p.keyboard.press('ArrowDown'); await p.keyboard.press('ArrowDown');
    const act = await p.evaluate(() => { const a = document.querySelector('.sr-item.active'); return a && (a.getAttribute('data-href') || a.getAttribute('data-strongs')); });
    ok(!!act, 'arrow keys move through results', act);

    /* study-notes switch */
    ok(!(await p.isVisible('[data-type="notes"]')), 'notes are off by default');
    const desc0 = await p.textContent('#search-scope-desc');
    ok(/MB|KB/.test(desc0), 'switch explains what each choice downloads', desc0);
    await p.click('.sl-switch'); await searchDone(p);
    const notes = await p.evaluate(() => ({ n: document.querySelectorAll('.sr-note').length, chip: !!document.querySelector('[data-type="notes"]'), desc: document.querySelector('#search-scope-desc').textContent, saved: localStorage.getItem('popword-search-notes') }));
    ok(notes.n > 0 && notes.chip && notes.saved === '1', 'study notes switch searches the notes', notes);
    ok(/ready/i.test(notes.desc), 'switch shows study notes are ready', notes.desc);
    await shot(p, 'search-notes');
    await p.click('.sr-note'); await ready(p, '[data-view="doc"]');
    ok(/#\/read\//.test(await p.evaluate(() => location.hash)), 'a note result opens its study');
    await ctx.close();
  }

  /* ── 3. http + service worker: install, offline, save a book, update ── */
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'allow' });
    const p = await ctx.newPage(); watch(p, 'pwa');
    await p.goto(HTTP + '#/'); await ready(p);
    await p.evaluate(() => navigator.serviceWorker.ready);
    await p.reload(); await ready(p);
    ok(await p.evaluate(() => !!navigator.serviceWorker.controller), 'service worker installs and controls the page');
    const mf = await p.evaluate(() => fetch(document.querySelector('link[rel=manifest]').href).then(r => r.json()));
    ok(mf.display === 'standalone' && mf.icons.length === 3, 'web app manifest is valid');

    /* error card + retry */
    await ctx.route('**/data/books/exodus/2.js*', r => r.abort());
    await p.goto(HTTP + '#/read/exodus/2'); await ready(p, '[data-view="error"]');
    ok(await p.isVisible('.load-error [data-retry]'), 'a failed load shows the Try again card');
    await ctx.unroute('**/data/books/exodus/2.js*');
    await p.click('[data-retry]'); await ready(p, '[data-doc="2"]');
    ok(true, 'Try again loads the page');

    /* save a book for offline */
    await p.goto(HTTP + '#/book/numbers'); await ready(p, '[data-view="journey"]');
    await p.click('[data-save-offline="numbers"]');
    await p.waitForSelector('[data-save-offline="numbers"].saved', { timeout: 60000 });
    ok(true, 'Save for offline completes for Numbers');
    await p.goto(HTTP + '#/read/genesis/1'); await ready(p, '[data-book="genesis"][data-doc="1"]');
    await ctx.setOffline(true);
    await p.reload(); await ready(p);
    ok(await p.evaluate(() => !!document.querySelector('.doc-title')), 'offline: a page read before reopens');
    await p.goto(HTTP + '#/read/numbers/21'); await ready(p, '[data-book="numbers"][data-doc="21"]');
    ok(await p.evaluate(() => document.querySelectorAll('button.verse').length) > 20, 'offline: a saved book opens any chapter');
    await p.click('button.verse[data-verse="9"]'); await p.click('[data-verse-x="9"] button.chip');
    await p.waitForSelector('#lexicon-panel[data-ready]');
    ok(await p.evaluate(() => !!document.querySelector('#lex-body .lex-lemma')), 'offline: lexicon works in a saved book');
    await p.keyboard.press('Escape');
    await p.goto(HTTP + '#/read/leviticus/9'); await ready(p);
    ok(/offline/i.test(await p.textContent('#view')), 'offline: an unsaved page explains it is not saved yet');
    await ctx.setOffline(false);

    /* a new deploy: the page offers to refresh */
    swSuffix = 'update-' + Date.now();
    await p.goto(HTTP + '#/'); await ready(p);
    await p.evaluate(() => navigator.serviceWorker.getRegistration().then(r => r.update()));
    await p.waitForSelector('#pop-toast.show', { timeout: 20000 }).then(() => ok(true, 'new version shows a Refresh notice'), () => ok(false, 'new version shows a Refresh notice'));
    swSuffix = '';
    await ctx.close();
  }

  /* ── 4. layout at several widths, both themes, reduced motion ── */
  for (const [w, h] of [[360, 740], [390, 844], [768, 1024], [1280, 900]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h } });
    const p = await ctx.newPage(); watch(p, 'w' + w);
    const over = [];
    for (const r of ['#/', '#/book/genesis', '#/read/genesis/1', '#/read/john/1']) {
      await p.goto(FILE + r); await ready(p);
      const o = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      if (o > 0) over.push(r + ' +' + o);
    }
    await p.goto(FILE + '#/'); await ready(p);
    await p.click('#btn-search'); await p.fill('#search-input', 'grace'); await searchDone(p);
    let o = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (o > 0) over.push('search +' + o);
    if (w === 360 || w === 1280) await shot(p, 'search-' + w);
    await p.click('[data-sl-close]'); await p.waitForTimeout(300);
    await p.click('.ht-goto'); await p.waitForSelector('#goto-layer.open');
    o = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (o > 0) over.push('goto +' + o);
    if (w === 1280) await shot(p, 'goto-1280');
    const top = await p.evaluate(() => { const r = document.querySelector('.topbar-controls').getBoundingClientRect(); return r.right <= window.innerWidth + 0.5; });
    ok(over.length === 0 && top, `layout ${w}px: no overflow (home, journey, chapters, search, picker)`, over);
    await ctx.close();
  }
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
    const p = await ctx.newPage(); watch(p, 'reduced');
    await p.goto(FILE + '#/'); await ready(p);
    ok(await p.evaluate(() => document.querySelector('.ot-scroll').classList.contains('unrolled') && getComputedStyle(document.querySelector('.scroll-roll')).position === 'relative'), 'reduced motion: the scroll is simply open');
    await p.goto(FILE + '#/read/genesis/1'); await ready(p, '[data-book="genesis"][data-doc="1"]');
    ok(await p.evaluate(() => !document.getElementById('unroll')), 'reduced motion: a chapter opens without the unrolling');
    await ctx.close();
  }
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const p = await ctx.newPage(); watch(p, 'motion');
    await p.goto(FILE + '#/'); await ready(p);
    /* the two rolls, after scrolling to a point measured from the top of the scroll */
    const at = async (from, off) => {
      await p.evaluate(([from, off]) => {
        const r = document.querySelector('.ot-scroll').getBoundingClientRect();
        window.scrollTo({ top: r.top + window.scrollY + (from === 'end' ? r.height : 0) + off, behavior: 'instant' });
      }, [from, off]);
      await p.waitForTimeout(500);
      return p.evaluate(() => {
        const box = s => document.querySelector(s).getBoundingClientRect();
        const t = box('.scroll-roll.top .roll'), b = box('.scroll-roll.bottom .roll');
        return { bar: box('#topbar').bottom, top: t.top, th: t.height, bot: b.top, bend: b.bottom, bh: b.height, vh: window.innerHeight,
          blank: Array.from(document.querySelectorAll('.scroll-book')).filter(e => { const r = e.getBoundingClientRect(); return r.bottom > 0 && r.top < window.innerHeight && +getComputedStyle(e).opacity < 0.19; }).length };
      });
    };
    const arriving = await at('start', -760), early = await at('start', 700), late = await at('end', -1500), back = await at('start', 700), end = await at('end', -300);
    ok(arriving.bot - (arriving.top + arriving.th) < early.bot - (early.top + early.th) - 200, 'animation: the rolls part as you reach the scroll', [arriving, early]);
    ok(Math.abs(early.top - early.bar) < 2 && Math.abs(early.bend - early.vh) < 2 && Math.abs(late.top - late.bar) < 2 && Math.abs(late.bend - late.vh) < 2, 'animation: the rolls ride the screen edges while you read', [early, late]);
    ok(late.th > early.th + 8 && late.bh < early.bh - 8, 'animation: one roll fattens as the other thins', [early, late]);
    ok(Math.abs(back.th - early.th) < 1 && Math.abs(back.bh - early.bh) < 1, 'animation: scrolling back up rolls it back', [early, back]);
    ok(end.bend < end.vh - 300, 'animation: the scroll closes before the New Testament', end);
    ok(early.blank + late.blank + back.blank === 0, 'animation: no book is left blank on screen', [early.blank, late.blank, back.blank]);
    await at('start', 700);
    await p.click('.scroll-book.open[data-book="exodus"]'); await ready(p, '#view[data-view="journey"][data-book="exodus"]');
    ok(true, 'animation: a book on the scroll still opens with a tap');
    /* an Old Testament chapter unrolls, then leaves the whole screen to the text */
    await p.evaluate(() => { location.hash = '#/read/leviticus/16'; }); await p.waitForSelector('#unroll.opened', { state: 'attached' });
    const mid = await p.evaluate(() => ({ rolls: document.querySelectorAll('#unroll .roll').length, veil: getComputedStyle(document.getElementById('veil')).opacity,
      text: getComputedStyle(document.querySelector('.scripture-frame').closest('.reveal')).opacity }));
    ok(mid.rolls === 2 && mid.veil === '0' && mid.text === '1', 'animation: a chapter unrolls with its text already on it', mid);
    await p.waitForTimeout(1200);
    ok(await p.evaluate(() => !document.getElementById('unroll')), 'animation: the rolls leave the screen');
    ok(await p.evaluate(() => !!document.querySelector('#scroll-rod') && getComputedStyle(document.querySelector('.scripture-frame .verse')).getPropertyValue('--i') !== ''), 'animation: OT reading has the rod and ink-in verses');
    await p.evaluate(() => { location.hash = '#/read/leviticus/17'; }); await p.waitForSelector('#unroll', { state: 'attached' });
    ok(await p.evaluate(() => !!document.getElementById('unroll')), 'animation: the next chapter rolls shut and opens again');
    await ready(p, '[data-book="leviticus"][data-doc="17"]'); await p.keyboard.press('Shift');
    ok(await p.evaluate(() => !document.getElementById('unroll')), 'animation: a key or tap finishes the unrolling at once');
    await p.evaluate(() => { location.hash = '#/'; }); await ready(p, '#view[data-view="home"]'); await p.waitForTimeout(500);
    ok(await p.evaluate(() => !document.getElementById('unroll')), 'animation: leaving for home leaves no cover behind');
    await p.evaluate(() => { location.hash = '#/read/genesis/3/15'; }); await ready(p, '[data-book="genesis"][data-doc="3"]'); await p.waitForTimeout(1300);
    ok(await p.evaluate(() => { const r = document.querySelector('.verse[data-verse="15"]').getBoundingClientRect(); return r.top > 0 && r.top < window.innerHeight; }), 'animation: a link to a verse still lands on it');
    await p.evaluate(() => { location.hash = '#/read/john/1'; }); await ready(p, '[data-book="john"][data-doc="1"]');
    ok(await p.evaluate(() => !document.getElementById('unroll')), 'animation: New Testament pages are left as they are');
    await p.evaluate(() => localStorage.setItem('popword-theme', 'light')); await p.goto(FILE + '#/'); await p.reload(); await ready(p);
    await p.click('#btn-search'); await p.fill('#search-input', 'covenant'); await searchDone(p);
    await shot(p, 'search-light');
    await p.evaluate(() => localStorage.setItem('popword-theme', 'dark'));
    await ctx.close();
  }

  /* ── The reader's own music ── */
  const tone = (secs, hz) => {           // a small real .wav
    const rate = 8000, n = Math.round(rate * secs), b = Buffer.alloc(44 + n * 2);
    b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
    b.writeUInt32LE(rate, 24); b.writeUInt32LE(rate * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40);
    for (let i = 0; i < n; i++) b.writeInt16LE(Math.round(3000 * Math.sin(2 * Math.PI * hz * i / rate)), 44 + i * 2);
    return b;
  };
  const wav = (name, secs, hz) => ({ name, mimeType: 'audio/wav', buffer: tone(secs, hz) });
  const state = p => p.evaluate(() => POPSongs.state());
  const until = (p, fn, arg) => p.waitForFunction(fn, arg, { timeout: 8000 }).then(() => true, () => false);
  for (const [base, label] of [[FILE, 'music'], [HTTP, 'music-http']]) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const p = await ctx.newPage(); watch(p, label);
    await p.goto(base + '#/'); await ready(p);
    if (base === HTTP) await p.evaluate(() => navigator.serviceWorker.ready);
    await p.click('#btn-music'); await p.waitForSelector('#music-layer.open');
    ok(await p.evaluate(() => location.hash === '#/music'), label + ': the music button opens the panel');
    await p.click('.mu-power');
    ok(await until(p, () => POPSongs.state().on && POPMusic.sounding()), label + ': the built-in flute track still plays');
    ok(await p.evaluate(() => document.querySelector('.mu-sources [data-mu="built-in"]').textContent === POPMusic.name && POPMusic.name === 'Psalm 42 · flute, original'),
      label + ': the flute track is named on its button');
    await p.click('.mu-sources [data-mu="songs"]');
    ok(await p.evaluate(() => !POPMusic.sounding() && /No songs yet/.test(document.querySelector('.mu-now').textContent) && document.querySelector('#btn-music').classList.contains('off')),
      label + ': choosing my songs stops the flute and says there are none');
    await p.setInputFiles('.mu-file', [wav('Morning psalm.wav', 2.5, 330), wav('Still waters.wav', 2.5, 440), { name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('no') }]);
    ok(await until(p, () => POPSongs.state().playing && POPSongs.state().current === 'Morning psalm'), label + ': added songs start playing', await state(p));
    ok(await p.evaluate(() => document.querySelectorAll('.mu-track').length === 2 && /notes\.txt/.test(document.querySelector('.mu-note').textContent) && !document.querySelector('#btn-music').classList.contains('off')),
      label + ': a file that is not music is left out, and said so');
    await p.click('[data-mu="next"]');
    ok(await until(p, () => POPSongs.state().current === 'Still waters' && POPSongs.state().playing), label + ': next song');
    await p.click('[data-mu="prev"]');
    ok(await until(p, () => POPSongs.state().current === 'Morning psalm'), label + ': previous song');
    await p.click('.mu-play');
    ok(await until(p, () => !POPSongs.state().playing && !POPSongs.state().on), label + ': pause');
    await p.click('.mu-play');
    ok(await until(p, () => POPSongs.state().playing), label + ': play again');
    ok(await until(p, () => POPSongs.state().current === 'Still waters'), label + ': the next song follows on its own');
    await p.click('[data-mu="repeat"]');
    await p.waitForTimeout(3200);
    ok((await state(p)).current === 'Still waters' && (await state(p)).playing, label + ': repeat one keeps the same song', await state(p));
    await p.click('[data-mu="repeat"]'); await p.click('[data-mu="shuffle"]');
    ok(await p.evaluate(() => document.querySelector('[data-mu="shuffle"]').getAttribute('aria-pressed') === 'true'), label + ': shuffle is on');
    await p.click('[data-mu="next"]');
    ok(await until(p, () => POPSongs.state().current === 'Morning psalm'), label + ': shuffle picks another song');
    await p.click('[data-mu="shuffle"]');
    await shot(p, label + '-panel');
    await p.goBack();
    ok(await until(p, () => !POPSongs.isOpen()) && (await state(p)).playing, label + ': Back closes the panel and the song plays on');
    await p.evaluate(() => { location.hash = '#/read/john/1'; }); await ready(p, '[data-book="john"][data-doc="1"]');
    ok((await state(p)).playing, label + ': it plays on from page to page');
    if (base === HTTP) await ctx.setOffline(true);
    await p.reload(); await ready(p, '[data-book="john"][data-doc="1"]');
    if (base === HTTP) ok(true, 'offline: the app opens again after a single visit');
    ok(await until(p, () => POPSongs.state().count === 2), label + ': songs are still there next time' + (base === HTTP ? ', offline' : ''));
    await p.click('footer');
    ok(await until(p, () => POPSongs.state().playing), label + ': the music comes back on the first tap', await state(p));
    await p.click('#btn-music'); await p.waitForSelector('#music-layer.open');
    const cur = (await state(p)).current;
    await p.click(`.mu-del[aria-label="Remove ${cur}"]`);
    ok(await until(p, c => POPSongs.state().count === 1 && POPSongs.state().current !== c && POPSongs.state().playing, cur), label + ': removing the song that plays moves on', await state(p));
    await p.click('.mu-del');
    ok(await until(p, () => POPSongs.state().count === 0 && !POPSongs.state().playing), label + ': removing the last song stops');
    await p.setInputFiles('.mu-file', [{ name: 'broken.mp3', mimeType: 'audio/mpeg', buffer: Buffer.from('this is not sound at all') }]);
    ok(await until(p, () => /couldn’t be played/.test(document.querySelector('.mu-note').textContent)), label + ': a song that cannot be played is named');
    await p.keyboard.press('Escape');
    ok(await until(p, () => !POPSongs.isOpen() && !document.documentElement.classList.contains('music-open')), label + ': Escape closes the panel');
    if (base === HTTP) await ctx.setOffline(false);
    await ctx.close();
  }
  {
    // a reader who saved the old 'POP·WORD score' choice keeps the built-in track, now named
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    await ctx.addInitScript(() => {
      if (!localStorage.getItem('popword-seeded')) { localStorage.setItem('popword-music-source', 'score'); localStorage.setItem('popword-seeded', '1'); }
    });
    const p = await ctx.newPage(); watch(p, 'migrate');
    await p.goto(FILE + '#/music'); await ready(p); await p.waitForSelector('#music-layer.open');
    ok(await p.evaluate(() => POPSongs.state().source === 'built-in' && document.querySelector('.mu-sources [data-mu="built-in"]').getAttribute('aria-pressed') === 'true'),
      'music: a saved score choice becomes the built-in track');
    await ctx.close();
  }
  {
    const ctx = await browser.newContext({ viewport: { width: 360, height: 740 } });
    await ctx.addInitScript(() => { window.indexedDB.open = () => { throw new DOMException('blocked', 'SecurityError'); }; });
    const p = await ctx.newPage(); watch(p, 'no-storage');
    await p.goto(FILE + '#/music'); await ready(p); await p.waitForSelector('#music-layer.open');
    await p.click('.mu-sources [data-mu="songs"]'); await p.click('.mu-power');
    await p.setInputFiles('.mu-file', [wav('A very long name for an instrumental that must wrap on a narrow phone screen.wav', 3, 392)]);
    ok(await until(p, () => POPSongs.state().playing), 'music: with storage blocked, songs still play for this visit', await state(p));
    ok(await p.evaluate(() => /until you close the page/.test(document.querySelector('.mu-note').textContent)), 'music: and the reader is told they will not be kept');
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth && document.querySelector('#music-layer .gt-body').scrollWidth <= document.querySelector('#music-layer .gt-body').clientWidth), 'music: the panel fits a 360px phone');
    await shot(p, 'music-360');
    await ctx.close();
  }

  /* ── Psalms: titles, the five Books, Psalm 119's letters, ‘Psalm 23’ wording (once the book is published) ── */
  if (fs.existsSync(path.join(APP, 'data', 'books', 'psalms', '119.js'))) await Promise.all([360, 1280].map(async w => {
    const ctx = await browser.newContext({ viewport: { width: w, height: 800 } }), p = await ctx.newPage(), L = 'psalms ' + w + ': '; watch(p, 'psalms-' + w);
    const go = async (r, sel) => { await p.goto(FILE + r); await ready(p, sel); };
    const fits = () => p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
    await go('#/book/psalms', '[data-view="journey"]');
    ok((await p.$$eval('.path-part', a => a.map(x => x.textContent).join('|'))) === 'Book I · Psalms 1–41|Book II · Psalms 42–72|Book III · Psalms 73–89|Book IV · Psalms 90–106|Book V · Psalms 107–150', L + 'the five Books head the list');
    ok(await p.evaluate(() => { const g = document.querySelector('.jump-box .gt-grid'), c = g.querySelector('[data-goto="1"]'), a = g.getBoundingClientRect(), r = c.getBoundingClientRect(); return r.bottom <= a.top + a.height * 0.85; }), L + 'the first psalm numbers show before ‘Show all’');
    ok(await fits(), L + 'the list fits the screen');
    await p.evaluate(() => { const s = [...document.querySelectorAll('.station')]; s[s.length - 2].scrollIntoView(); });
    ok(await p.waitForFunction(() => { const s = [...document.querySelectorAll('.station')]; return +getComputedStyle(s[s.length - 2]).opacity > 0.95; }, null, { timeout: 3000 }).then(() => true, () => false), L + 'Psalm 150 does not wait to appear');
    await go('#/read/psalms/3', '[data-doc="3"]');
    ok(/^Psalm 3 — /.test(await p.textContent('.doc-title')) && !/Chapter/.test(await p.textContent('.doc-nav')), L + 'it says Psalm 3, not Chapter 3');
    ok((await p.$eval('.verse', x => x.className + '|' + x.textContent)).startsWith('verse psalm-title|A Psalm by David, when he fled from Absalom'), L + 'the title stands above verse 1, without a number');
    await go('#/read/psalms/51/0', '[data-doc="51"]');
    ok(await until(p, () => document.querySelector('.verse[data-verse="0"]').classList.contains('open')), L + 'a link opens a title’s note');
    await go('#/read/psalms/119', '[data-doc="119"]');
    ok(await p.evaluate(() => document.querySelectorAll('.stanza-head').length === 22 && document.querySelectorAll('.verse').length === 176) && await fits(), L + 'Psalm 119 has 22 letters and 176 verses, and fits');
    await p.click('#btn-search'); await p.fill('#search-input', 'Psalm 23:4');
    ok(await until(p, () => /Open Psalm 23:4/.test(document.querySelector('#search-layer').textContent)), L + 'search opens Psalm 23:4');
    await p.fill('#search-input', 'fled from Absalom');
    ok(await until(p, () => /Psalm 3, title/.test(document.querySelector('#search-layer').textContent)), L + 'search finds the words of a title');
    await ctx.close();
  }));

  ok(errors.length === 0, 'no page or console errors', errors.slice(0, 8));
  await browser.close();
  srv.close();
  console.log(`\nG5 ${fail ? 'FAILED' : 'PASSED'} — ${pass} passed, ${fail} failed` + (fail ? '\n  - ' + failures.join('\n  - ') : ''));
  process.exit(fail ? 1 : 0);
}
main().catch(e => { console.error(e); process.exit(1); });
