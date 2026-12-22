/* Optional G3 gate — needs Playwright + Chromium.
   Run: node build/render-check.cjs app <bookId> [screenshotDir] */
// G3 render gate: open every document of a book in the real app and check it renders fully.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const [appDir, bookId, shotDir] = process.argv.slice(2);
(async () => {
  const browser = await chromium.launch();
  const errors = [];
  const open = async () => {
    const p = await browser.newPage({ viewport: { width: 1200, height: 900 } });
    p.on('pageerror', e => errors.push('pageerror: ' + e.message));
    p.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
    return p;
  };
  const page = await open();
  const url = 'file://' + path.resolve(appDir, 'index.html');
  await page.goto(url);
  await page.waitForSelector('#view[data-ready]');
  const meta = await page.evaluate(id => {
    const b = window.POP.books.find(x => x.id === id); const c = window.POP.catalog && window.POP.catalog.books[id];
    return { available: b && b.available && !!c, chapters: b && b.chapters };
  }, bookId);
  const keys = ['intro', ...Array.from({ length: meta.chapters }, (_, i) => String(i + 1)), 'review'];
  const expectSecs = k => k === 'intro' ? 6 : k === 'review' ? 5 : 9;
  let fails = 0;
  const lines = {}, queue = keys.slice();
  const work = async page => { for (let k; (k = queue.shift());) {
    await page.goto(url + '#/read/' + bookId + '/' + k);
    await page.waitForSelector('#view[data-ready][data-doc="' + k + '"]', { timeout: 15000 }).catch(() => {});
    const r = await page.evaluate(([id, k]) => ({
      expVerses: /^\d+$/.test(k) ? (POP.content[id].chapters[+k - 1] || { scripture: [] }).scripture.length : 0,
      expChips: /^\d+$/.test(k) ? (POP.content[id].chapters[+k - 1] || { scripture: [] }).scripture.reduce((n, v) => n + (v.words || []).length, 0) : 0,
      title: (document.querySelector('.doc-title') || {}).textContent || '',
      secs: document.querySelectorAll('h2.sec-head').length,
      verses: document.querySelectorAll('button.verse').length,
      chips: document.querySelectorAll('button.chip').length,
      textLen: document.body.innerText.length
    }), [bookId, k]);
    let ok = r.secs === expectSecs(k) && r.title.length > 5;
    if (/^\d+$/.test(k)) ok = ok && r.verses > 0 && r.verses === r.expVerses && r.chips === r.expChips;
    if (!ok) fails++;
    lines[k] = (`${ok ? 'PASS' : 'FAIL'} ${k.padEnd(6)} secs=${r.secs}/${expectSecs(k)} verses=${r.verses} chips=${r.chips} chars=${r.textLen}  ${r.title.slice(0, 70)}`);
  } };
  // Three tabs share the documents: Psalms alone has 152.
  await Promise.all([page, ...await Promise.all([open(), open()])].map(async (p, i) => { if (i) await p.goto(url); await work(p); }));
  for (const k of keys) console.log(lines[k]);
  // Interaction: open the first tagged verse of chapter 1, then its first word chip ->
  // the lexicon panel must show that word's Strong's entry.
  await page.goto(url + '#/read/' + bookId + '/1'); await page.waitForSelector('#view[data-ready][data-doc="1"]');
  const vnum = await page.evaluate(() => { const c = document.querySelector('.verse-x button.chip'); return c && c.closest('.verse-x').dataset.verseX; });
  await page.click(`button.verse[data-verse="${vnum}"]`); await page.waitForTimeout(300);
  const sid = await page.getAttribute(`[data-verse-x="${vnum}"] button.chip`, 'data-strongs');
  await page.click(`[data-verse-x="${vnum}"] button.chip`);
  await page.waitForSelector('#lexicon-panel[data-ready]', { timeout: 15000 }).catch(() => {});
  const panel = await page.evaluate(id => document.querySelector('#lex-body').innerText.includes(id) && !!document.querySelector('#lex-body .lex-lemma'), sid);
  console.log(`${panel ? 'PASS' : 'FAIL'} interaction: verse ${vnum} tap + lexicon chip ${sid}`); if (!panel) fails++;
  if (shotDir) {
    await page.screenshot({ path: path.join(shotDir, `${bookId}-ch1.png`) });
    await page.goto(url + '#/book/' + bookId); await page.waitForSelector('#view[data-ready]'); await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(shotDir, `${bookId}-journey.png`) });
  }
  console.log(errors.length ? 'ERRORS:\n  ' + errors.join('\n  ') : 'No page/console errors.');
  console.log(fails || errors.length ? `G3 FAILED (${fails} doc failures)` : 'G3 PASSED');
  await browser.close();
  process.exit(fails || errors.length ? 1 : 0);
})();
