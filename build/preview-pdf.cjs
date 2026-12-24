/* Finished studies of an unpublished book as one PDF, every note open, for the owner to read.
   NODE_PATH=$(npm root -g) node build/preview-pdf.cjs <bookId> <out.pdf> <chapter>...
   Works in a throwaway copy, so the real app stays as it is. Missing studies are filled with the first one given, only in that copy. */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), os = require('os'), { execFileSync } = require('child_process');
const [book, out, ...chs] = process.argv.slice(2), ROOT = path.resolve(__dirname, '..');
(async () => {
  const T = fs.mkdtempSync(path.join(os.tmpdir(), 'pop-pdf-'));
  for (const d of ['app', 'build', 'content', 'sources']) fs.cpSync(path.join(ROOT, d), path.join(T, d), { recursive: true });
  const C = path.join(T, 'content', book), read = f => JSON.parse(fs.readFileSync(f, 'utf8'));
  const total = fs.readdirSync(path.join(ROOT, 'sources/bible')).filter(f => new RegExp(`^${book}-\\d+\\.json$`).test(f)).length;
  const base = read(path.join(C, `chapter-${chs[0]}.json`));
  for (let n = 1; n <= total; n++) {
    const f = path.join(C, `chapter-${n}.json`); if (fs.existsSync(f)) continue;
    const src = read(path.join(T, 'sources/bible', `${book}-${n}.json`));
    fs.writeFileSync(f, JSON.stringify({ ...base, chapter: n, scripture: src.verses.map(v => ({ v: v.verse, text: v.text.replace(/\s+/g, ' ').trim(), understanding: '-', words: base.scripture[0].words })) }));
  }
  for (const k of ['master-introduction', 'final-review']) {
    const f = path.join(C, k + '.json');
    if (!fs.existsSync(f)) fs.writeFileSync(f, JSON.stringify({ ...read(path.join(T, 'content/job', k + '.json')), book: base.book }));
  }
  execFileSync('node', ['build/build-data.mjs'], { cwd: T, stdio: ['ignore', 'ignore', 'inherit'] });
  const b = await chromium.launch(), page = await b.newPage({ viewport: { width: 820, height: 1100 }, reducedMotion: 'reduce' }), parts = [];
  await page.addInitScript(() => localStorage.setItem('popword-theme', 'light'));
  for (const c of chs) {
    await page.goto('file://' + path.join(T, 'app/index.html') + `#/read/${book}/${c}`); await page.waitForSelector(`#view[data-ready][data-doc="${c}"]`);
    await page.addStyleTag({ content: `#topbar,.doc-nav,.next-steps,.complete-bar,footer,#unroll,body::before,body::after,.scroll-rod,[class*="rod"]{display:none!important}
      .verse-x{grid-template-rows:1fr!important;visibility:visible!important;opacity:1!important}.rise,.reveal{opacity:1!important;transform:none!important;animation:none!important}` });
    await page.waitForTimeout(300);
    const p = path.join(T, c + '.pdf'); await page.pdf({ path: p, format: 'A4', printBackground: true, margin: { top: '10mm', bottom: '12mm', left: '6mm', right: '6mm' } }); parts.push(p);
    if (process.env.SHOT) await page.screenshot({ path: `${process.env.SHOT}-${c}.png` });
  }
  await b.close();
  execFileSync('python3', ['-I', '-c', 'import sys\nfrom pypdf import PdfWriter\nw=PdfWriter()\nfor p in sys.argv[2:]: w.append(p)\nw.write(sys.argv[1])', path.resolve(out), ...parts]);
  fs.rmSync(T, { recursive: true, force: true });
  console.log('wrote ' + out);
})().catch(e => { console.error(e); process.exit(1); });
