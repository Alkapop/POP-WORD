/* Speed check: how long a phone on a slow connection waits, and how much it downloads.
   Run: NODE_PATH=$(npm root -g) node build/perf-check.cjs <appDirA> [appDirB]
   Each app folder is served over http with gzip (as GitHub Pages does) and loaded in Chromium
   with "slow 4G" throttling (≈1.6 Mbps down, 150 ms latency) and a 4× slower CPU.
   Reports, for the home page and for a deep link to Genesis 1: bytes over the wire and the
   time until the page is on screen. */
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path'), zlib = require('zlib');

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
function serve(dir) {
  return new Promise(res => {
    const srv = http.createServer((req, resp) => {
      let p = decodeURIComponent(req.url.split('?')[0]);
      if (p.endsWith('/')) p += 'index.html';
      const f = path.join(dir, p);
      if (!f.startsWith(dir) || !fs.existsSync(f)) { resp.writeHead(404); resp.end(); return; }
      let body = fs.readFileSync(f);
      const type = TYPES[path.extname(f)] || 'application/octet-stream';
      const headers = { 'Content-Type': type, 'Cache-Control': 'no-store' };
      if (/gzip/.test(req.headers['accept-encoding'] || '') && !/png/.test(type)) { body = zlib.gzipSync(body, { level: 6 }); headers['Content-Encoding'] = 'gzip'; }
      resp.writeHead(200, headers); resp.end(body);
    });
    srv.listen(0, '127.0.0.1', () => res(srv));
  });
}

async function measure(browser, base, hash, readySel) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6 * 1024 * 1024 / 8, uploadThroughput: 750 * 1024 / 8 });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  let bytes = 0, requests = 0;
  cdp.on('Network.loadingFinished', e => { bytes += e.encodedDataLength; requests++; });
  const t0 = Date.now();
  await page.goto(base + hash, { waitUntil: 'commit', timeout: 300000 });
  await page.waitForSelector(readySel, { timeout: 300000 });
  const shown = Date.now() - t0;
  await page.waitForLoadState('load', { timeout: 300000 }).catch(() => {});
  await page.waitForTimeout(300);
  await ctx.close();
  return { shown, bytes, requests };
}

(async () => {
  const dirs = process.argv.slice(2).map(d => path.resolve(d));
  if (!dirs.length) { console.log('usage: perf-check.cjs <appDirA> [appDirB]'); process.exit(2); }
  const browser = await chromium.launch();
  const rows = [];
  for (const dir of dirs) {
    const srv = await serve(dir);
    const base = `http://127.0.0.1:${srv.address().port}/`;
    const home = await measure(browser, base, '#/', '#view .hero');
    const gen = await measure(browser, base, '#/read/genesis/1', '#view .doc-title');
    rows.push({ dir, home, gen });
    srv.close();
  }
  await browser.close();
  const kb = b => (b / 1024 >= 1024 ? (b / 1048576).toFixed(2) + ' MB' : (b / 1024).toFixed(0) + ' KB');
  const sec = ms => (ms / 1000).toFixed(1) + ' s';
  for (const r of rows) {
    console.log(`\n${r.dir}`);
    console.log(`  Home page     : ${sec(r.home.shown).padStart(7)} to show · ${kb(r.home.bytes).padStart(9)} in ${r.home.requests} requests`);
    console.log(`  Genesis 1 link: ${sec(r.gen.shown).padStart(7)} to show · ${kb(r.gen.bytes).padStart(9)} in ${r.gen.requests} requests`);
  }
  if (rows.length === 2) {
    const [a, b] = rows;
    console.log(`\nHome: ${(a.home.shown / b.home.shown).toFixed(1)}× faster, ${(a.home.bytes / b.home.bytes).toFixed(0)}× less data`);
    console.log(`Genesis 1: ${(a.gen.shown / b.gen.shown).toFixed(1)}× faster, ${(a.gen.bytes / b.gen.bytes).toFixed(0)}× less data`);
  }
})().catch(e => { console.error(e); process.exit(1); });
