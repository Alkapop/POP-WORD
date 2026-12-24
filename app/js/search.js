/* POP-WORD — search.
   One field finds everything: a reference ("jn 3:16", "1 Cor 13:4-7", "Gen 1"), a book
   ("deut", "song of songs"), a chapter by its title or theme, any phrase in the Bible text
   of the finished books, a Hebrew or Greek word (Strong's number, original word,
   transliteration or English), and — when the reader switches it on — the study notes.
   It opens as a full-screen layer over the current page (#/search?q=…), so the phone's Back
   button closes it and results can be shared. Data is fetched only when a search needs it. */
window.POPSearch = (function () {
  var R = function () { return window.POPRender; };
  var esc = function (s) { return R().esc(s); };
  var ico = function (n) { return window.POPIcons ? POPIcons.get(n) : ''; };
  var store = function () {
    return window.POPStore || {
      get: function (k, d) { try { var v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } },
      set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) { /* session only */ } }
    };
  };

  /* ── Book names and abbreviations ─────────────────────────── */
  var ALIAS = {
    genesis: 'gen ge gn', exodus: 'exo ex exod', leviticus: 'lev le lv', numbers: 'num nu nm nb numb',
    deuteronomy: 'deut de dt deu', joshua: 'josh jos jsh', judges: 'judg jdg jg jdgs', ruth: 'rth ru',
    '1samuel': '1sam 1sa 1sm 1s', '2samuel': '2sam 2sa 2sm 2s', '1kings': '1kgs 1ki 1kg 1k', '2kings': '2kgs 2ki 2kg 2k',
    '1chronicles': '1chr 1ch 1chron', '2chronicles': '2chr 2ch 2chron', ezra: 'ezr', nehemiah: 'neh ne',
    esther: 'est esth', job: 'jb', psalms: 'ps psa psalm pss psm', proverbs: 'prov pro prv pr',
    ecclesiastes: 'eccl ecc ec qoh eccles', songofsolomon: 'song sos songofsongs canticles sng songs',
    isaiah: 'isa', jeremiah: 'jer je jr', lamentations: 'lam la', ezekiel: 'ezek eze ezk', daniel: 'dan da dn',
    hosea: 'hos ho', joel: 'jl joe', amos: 'am amo', obadiah: 'obad ob oba', jonah: 'jon jnh', micah: 'mic mi',
    nahum: 'nah na', habakkuk: 'hab hb', zephaniah: 'zeph zep zp', haggai: 'hag hg', zechariah: 'zech zec zc',
    malachi: 'mal ml', matthew: 'matt mt mat', mark: 'mk mrk mar', luke: 'lk luk', john: 'jn jhn joh',
    acts: 'ac act', romans: 'rom ro rm', '1corinthians': '1cor 1co', '2corinthians': '2cor 2co',
    galatians: 'gal ga', ephesians: 'eph ephes', philippians: 'phil php pp', colossians: 'col',
    '1thessalonians': '1thess 1th 1thes', '2thessalonians': '2thess 2th 2thes', '1timothy': '1tim 1ti 1tm',
    '2timothy': '2tim 2ti 2tm', titus: 'tit', philemon: 'philem phm phlm', hebrews: 'heb', james: 'jas jm jam',
    '1peter': '1pet 1pe 1pt 1p', '2peter': '2pet 2pe 2pt 2p', '1john': '1jn 1jo 1jhn 1joh',
    '2john': '2jn 2jo 2jhn 2joh', '3john': '3jn 3jo 3jhn 3joh', jude: 'jud jd', revelation: 'rev re rv revelations apocalypse'
  };
  var aliasMap = null;
  function key(s) {
    return String(s || '').toLowerCase()
      .replace(/^\s*(iii|third|3rd)\b\.?\s*/, '3').replace(/^\s*(ii|second|2nd)\b\.?\s*/, '2').replace(/^\s*(i|first|1st)\b\.?\s+(?=[a-z])/, '1')
      .replace(/[^a-z0-9]/g, '');
  }
  function aliases() {
    if (aliasMap) return aliasMap;
    aliasMap = {};
    POP.books.forEach(function (b) {
      aliasMap[key(b.name)] = b.id;
      aliasMap[b.id] = b.id;
      String(ALIAS[b.id] || '').split(' ').filter(Boolean).forEach(function (a) { aliasMap[a] = b.id; });
    });
    return aliasMap;
  }
  function book(id) { return POP.books.find(function (b) { return b.id === id; }); }
  function bookCat(id) { return POP.catalog && POP.catalog.books[id]; }
  function verseCount(id, ch) {
    var c = bookCat(id);
    if (!c) return 0;
    for (var i = 0; i < c.docs.length; i++) if (c.docs[i][0] === String(ch)) return c.docs[i][4] || 0;
    return 0;
  }

  /* Resolve a book from the start of a query: exact alias first, then a unique name prefix. */
  function resolveBook(s) {
    var k = key(s);
    if (!k) return null;
    var m = aliases();
    if (m[k]) return m[k];
    var hits = POP.books.filter(function (b) { return key(b.name).indexOf(k) === 0; });
    if (hits.length === 1 && k.length >= 2) return hits[0].id;
    return null;
  }

  /* "John 3:16", "jn 3 16", "1 Cor 13:4-7", "Gen 1", "genesis intro", "Numbers review" */
  function parseRef(q) {
    var s = String(q || '').trim().replace(/[–—]/g, '-');
    var m = s.match(/^((?:[123]|i{1,3}|first|second|third|1st|2nd|3rd)?\s*[a-z][a-z .]*?)\.?\s*(\d+|intro(?:duction)?|review)?(?:\s*[:.,\s]\s*(\d+)(?:\s*-\s*(\d+))?)?\s*$/i);
    if (!m) return null;
    var id = resolveBook(m[1]);
    if (!id) return null;
    var b = book(id);
    var r = { book: id, name: b.name, available: !!b.available };
    if (!m[2]) { r.kind = 'book'; return r; }
    if (/^intro/i.test(m[2])) { r.kind = 'doc'; r.key = 'intro'; r.label = b.name + ' · Master Introduction'; return r; }
    if (/^review/i.test(m[2])) { r.kind = 'doc'; r.key = 'review'; r.label = b.name + ' · Final Masterclass Review'; return r; }
    var ch = parseInt(m[2], 10);
    if (b.chapters === 1 && m[2] && !m[3] && ch > 1) { m[3] = m[2]; ch = 1; } // "Jude 3" → verse 3
    if (ch < 1 || ch > b.chapters) { r.kind = 'bad'; r.label = b.name + ' has ' + b.chapters + ' ' + POP.unit(id).toLowerCase() + (b.chapters > 1 ? 's' : ''); return r; }
    r.kind = 'doc'; r.key = String(ch); r.label = POP.place(id, ch);
    if (m[3]) {
      var v = parseInt(m[3], 10), max = verseCount(id, ch);
      if (max && (v < 1 || v > max)) { r.kind = 'bad'; r.label = POP.place(id, ch) + ' has ' + max + ' verses'; return r; }
      r.verse = v; r.label += ':' + v;
      if (m[4]) { r.to = parseInt(m[4], 10); r.label += '–' + r.to; }
    }
    return r;
  }

  /* ── Text matching ────────────────────────────────────────── */
  function norm(s) {
    return String(s || '').normalize('NFD').replace(/[̀-֑ͯ-ׇ]/g, '')
      .toLowerCase().replace(/[’‘ʼ`]/g, "'").replace(/[“”]/g, '"');
  }
  /* transliterations as people type them: chêçêd → chesed, tôwrâh → torah, shâlôwm → shalom */
  function loose(s) {
    return norm(String(s || '').replace(/ç/g, 's').replace(/Ç/g, 'S')).replace(/[ʼʻ'`\-\s]/g, '').replace(/ow/g, 'o').replace(/iy/g, 'i');
  }
  /* tokens: words, or "an exact phrase" in quotes */
  function tokens(q) {
    var out = [], s = norm(q).trim(), m, re = /"([^"]+)"|(\S+)/g;
    while ((m = re.exec(s))) {
      var t = (m[1] || m[2]).replace(/^[^\w֐-׿Ͱ-Ͽἀ-῿']+|[^\w֐-׿Ͱ-Ͽἀ-῿']+$/g, '');
      if (t) out.push(t);
    }
    return out;
  }
  function allIn(hay, toks) { for (var i = 0; i < toks.length; i++) if (hay.indexOf(toks[i]) < 0) return false; return true; }
  function reEsc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  /* escape, then wrap each token in <mark> (case-insensitive, on the original text) */
  function hi(text, toks) {
    var out = esc(text);
    var list = toks.filter(function (t) { return t.length > 1 || toks.length === 1; })
      .map(function (t) { return reEsc(esc(t)); }).sort(function (a, b) { return b.length - a.length; });
    if (!list.length) return out;
    try { return out.replace(new RegExp('(' + list.join('|') + ')', 'gi'), '<mark>$1</mark>'); } catch (e) { return out; }
  }
  function snippet(text, toks, width) {
    width = width || 170;
    var low = text.toLowerCase(), at = -1;
    for (var i = 0; i < toks.length && at < 0; i++) at = low.indexOf(toks[i]);
    if (at < 0 || text.length <= width) return text.length > width ? text.slice(0, width) + '…' : text;
    var start = Math.max(0, at - Math.round(width / 3));
    var sp = text.lastIndexOf(' ', start);
    start = sp > 0 && start - sp < 20 ? sp + 1 : start;
    var end = Math.min(text.length, start + width);
    return (start > 0 ? '…' : '') + text.slice(start, end) + (end < text.length ? '…' : '');
  }

  /* normalized copies, made once per data set */
  var normCache = {};
  function normRows(name, col) {
    if (normCache[name]) return normCache[name];
    var rows = POP.search[name] || [];
    normCache[name] = rows.map(function (r) { return norm(r[col]); });
    return normCache[name];
  }

  /* ── State ────────────────────────────────────────────────── */
  var S = { q: '', type: 'all', test: 'all', book: '', notes: store().get('popword-search-notes', '0') === '1', active: -1 };
  var el = null, input = null, resultsEl = null, statusEl = null, runToken = 0, debounce = 0;
  var MAX = { books: 12, chapters: 30, verses: 60, words: 30, notes: 40 };
  var showAll = {};

  function availableBooks() {
    return POP.books.filter(function (b) { return b.available; }).sort(function (a, b) { return a.order - b.order; });
  }
  function inScope(b) {
    if (S.book && b.id !== S.book) return false;
    if (S.test === 'ot' && b.testament !== 'OT') return false;
    if (S.test === 'nt' && b.testament !== 'NT') return false;
    return true;
  }
  function mb(bytes) { return bytes >= 1048576 ? (bytes / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(bytes / 1024)) + ' KB'; }
  function sizes() {
    var c = POP.catalog || { books: {} }, quick = c.words ? c.words[1] : 0, notes = 0;
    Object.keys(c.books).forEach(function (id) { quick += c.books[id].verses[1]; notes += c.books[id].notes[1]; });
    return { quick: quick, notes: notes };
  }
  function notesReady() {
    return availableBooks().every(function (b) { return POP.search['notes:' + b.id]; });
  }

  /* ── Layer ────────────────────────────────────────────────── */
  function build() {
    if (el) return;
    el = document.createElement('div');
    el.id = 'search-layer';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', 'Search');
    el.innerHTML =
      '<div class="sl-panel">' +
      '<div class="sl-head" role="search">' +
      '<span class="sl-ico">' + ico('search') + '</span>' +
      '<input id="search-input" type="search" inputmode="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" ' +
      'placeholder="Book, verse, word or phrase…" aria-label="Search books, references, verses and words" aria-controls="search-results">' +
      '<button class="sl-clear" type="button" aria-label="Clear" hidden>' + ico('x') + '</button>' +
      '<button class="sl-close" type="button" data-sl-close="1">Close</button>' +
      '</div>' +
      '<div class="sl-scope">' +
      '<label class="sl-switch"><input type="checkbox" id="search-notes"><span class="sw-track"><span class="sw-knob"></span></span>' +
      '<span class="sw-text"><b>Include study notes</b><span class="sw-desc" id="search-scope-desc"></span></span></label>' +
      '</div>' +
      '<div class="sl-filters">' +
      '<div class="chip-row" role="tablist" aria-label="Result type" id="search-types"></div>' +
      '<div class="sl-row2">' +
      '<div class="seg" role="group" aria-label="Testament" id="search-test">' +
      '<button type="button" data-test="all">Both</button><button type="button" data-test="ot">Old</button><button type="button" data-test="nt">New</button></div>' +
      '<label class="sl-select"><span class="sr-only">Limit to one book</span><select id="search-book" aria-label="Limit to one book"></select></label>' +
      '</div></div>' +
      '<div class="sl-status" id="search-status" aria-live="polite"></div>' +
      '<div class="sl-results" id="search-results"></div>' +
      '</div>';
    document.body.appendChild(el);
    input = el.querySelector('#search-input');
    resultsEl = el.querySelector('#search-results');
    statusEl = el.querySelector('#search-status');

    var sel = el.querySelector('#search-book');
    sel.innerHTML = '<option value="">All finished books</option>' + availableBooks().map(function (b) {
      return '<option value="' + b.id + '">' + esc(b.name) + '</option>';
    }).join('');

    input.addEventListener('input', function () {
      S.q = input.value;
      el.querySelector('.sl-clear').hidden = !S.q;
      el.setAttribute('data-done', '0');
      syncHash();
      clearTimeout(debounce);
      debounce = setTimeout(run, 140);
    });
    input.addEventListener('keydown', keys);
    el.querySelector('.sl-clear').addEventListener('click', function () {
      input.value = ''; S.q = ''; this.hidden = true; syncHash(); run(); input.focus();
    });
    el.querySelector('#search-notes').addEventListener('change', function () {
      S.notes = this.checked;
      store().set('popword-search-notes', S.notes ? '1' : '0');
      if (!S.notes && S.type === 'notes') S.type = 'all';
      paintScope(); run();
    });
    el.querySelector('#search-test').addEventListener('click', function (e) {
      var b = e.target.closest('[data-test]'); if (!b) return;
      S.test = b.getAttribute('data-test');
      if (S.book && !inScope(book(S.book))) { S.book = ''; sel.value = ''; }
      paintFilters(); syncHash(); run();
    });
    sel.addEventListener('change', function () { S.book = sel.value; syncHash(); run(); });
    el.querySelector('#search-types').addEventListener('click', function (e) {
      var b = e.target.closest('[data-type]'); if (!b) return;
      S.type = b.getAttribute('data-type'); paintFilters(); syncHash(); render(last);
    });
    el.addEventListener('click', click);
    el.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !document.querySelector('#lexicon-panel.open')) { e.preventDefault(); close(); }
      if (e.key === 'Tab') trap(e);
    });
  }

  function trap(e) {
    var f = Array.prototype.filter.call(el.querySelectorAll('button, input, select, [tabindex="0"]'), function (x) { return !x.hidden && x.offsetParent !== null && !x.disabled; });
    if (!f.length) return;
    var first = f[0], lastEl = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); lastEl.focus(); }
    else if (!e.shiftKey && document.activeElement === lastEl) { e.preventDefault(); first.focus(); }
  }

  function paintScope() {
    var z = sizes();
    var cb = el.querySelector('#search-notes');
    cb.checked = S.notes;
    el.querySelector('#search-scope-desc').innerHTML = S.notes
      ? 'Searching the Bible text, words <i>and</i> every verse note, commentary, prayer and life application. ' +
        (notesReady() ? '<span class="ok">' + ico('check') + ' Study notes ready</span>' : 'First use downloads about <b>' + mb(z.notes) + '</b> (saved for next time).')
      : 'Searching references, books, chapter titles, the Bible text and Hebrew, Aramaic &amp; Greek words · about <b>' + mb(z.quick) + '</b> the first time. Turn on to also search the study notes (about ' + mb(z.notes) + ').';
    el.classList.toggle('with-notes', S.notes);
  }
  function paintFilters() {
    el.querySelectorAll('#search-test [data-test]').forEach(function (b) {
      b.classList.toggle('on', b.getAttribute('data-test') === S.test);
      b.setAttribute('aria-pressed', b.getAttribute('data-test') === S.test ? 'true' : 'false');
    });
    el.querySelector('#search-book').value = S.book;
    Array.prototype.forEach.call(el.querySelector('#search-book').options, function (o) {
      if (o.value) { var b = book(o.value); o.disabled = (S.test === 'ot' && b.testament !== 'OT') || (S.test === 'nt' && b.testament !== 'NT'); }
    });
  }

  function syncHash() {
    var p = [];
    if (S.q) p.push('q=' + encodeURIComponent(S.q));
    if (S.type !== 'all') p.push('type=' + S.type);
    if (S.test !== 'all') p.push('t=' + S.test);
    if (S.book) p.push('book=' + S.book);
    var h = '#/search' + (p.length ? '?' + p.join('&') : '');
    if (location.hash !== h) try { history.replaceState(history.state, '', h); } catch (e) { /* file:// on some browsers */ }
  }

  function readQuery(qs) {
    var o = {};
    String(qs || '').split('&').forEach(function (kv) {
      var i = kv.indexOf('='); if (i < 0) return;
      try { o[kv.slice(0, i)] = decodeURIComponent(kv.slice(i + 1).replace(/\+/g, ' ')); } catch (e) { /* ignore */ }
    });
    return o;
  }

  /* open (or refresh) the layer; qs is the part after '?' in #/search?… */
  function open(qs) {
    build();
    var o = readQuery(qs);
    var wasOpen = isOpen();
    if (!wasOpen || o.q !== undefined) {
      S.q = o.q || (wasOpen ? S.q : '');
      S.type = o.type || 'all';
      S.test = o.t || 'all';
      S.book = o.book && book(o.book) && book(o.book).available ? o.book : '';
    }
    input.value = S.q;
    el.querySelector('.sl-clear').hidden = !S.q;
    if (S.type === 'notes' && !S.notes) S.type = 'all';
    paintScope(); paintFilters();
    el.classList.add('open');
    document.documentElement.classList.add('search-open');
    if (!wasOpen) { S.active = -1; showAll = {}; run(); }
    if (document.activeElement !== input && !document.querySelector('#lexicon-panel.open')) {
      try { input.focus({ preventScroll: true }); } catch (e) { input.focus(); }
    }
  }
  function isOpen() { return !!(el && el.classList.contains('open')); }
  function hide() {
    if (!el) return;
    el.classList.remove('open');
    document.documentElement.classList.remove('search-open');
    if (input) input.blur();
  }
  /* close from inside: step back to the page underneath */
  function close() { if (window.POPOverlay) POPOverlay.close(); else hide(); }

  /* ── Searching ────────────────────────────────────────────── */
  var last = null;
  function run() {
    var token = ++runToken;
    if (el) el.setAttribute('data-done', '0');
    var q = S.q.trim();
    S.active = -1;
    if (!q) { last = null; renderEmpty(); el.setAttribute('data-done', '1'); return; }
    var toks = tokens(q);
    var res = { q: q, toks: toks, ref: parseRef(q), books: [], chapters: [], verses: [], words: [], notes: [], pending: 0, loaded: 0, total: 0 };
    last = res;

    /* books */
    var k = key(q), nq = norm(q).trim();
    POP.books.slice().sort(function (a, b) { return a.order - b.order; }).forEach(function (b) {
      if (S.test === 'ot' && b.testament !== 'OT') return;
      if (S.test === 'nt' && b.testament !== 'NT') return;
      var name = norm(b.name), score = 0;
      if (aliases()[k] === b.id) score = 100;
      else if (k && key(b.name).indexOf(k) === 0) score = 80;
      else if (nq.length >= 2 && name.indexOf(nq) >= 0) score = 60;
      else if (toks.length && allIn(norm(b.tagline), toks) && nq.length >= 3) score = 20;
      if (score) res.books.push({ b: b, score: score });
    });
    if (res.ref) res.books = res.books.filter(function (x) { return x.b.id === res.ref.book || x.score < 100; });
    res.books.sort(function (a, b) { return b.score - a.score || a.b.order - b.b.order; });

    /* chapters (titles and themes from the catalog) */
    if (toks.length && nq.length >= 2) availableBooks().filter(inScope).forEach(function (b) {
      bookCat(b.id).docs.forEach(function (d) {
        if (!/^\d+$/.test(d[0])) return;
        var hay = norm(d[2] + ' ' + d[3]);
        if (allIn(hay, toks)) res.chapters.push({ b: b, key: d[0], title: d[2], theme: d[3] });
      });
    });

    res.setup = true;   /* jobs not counted yet: don't report "done" */
    render(res);
    res.setup = false;

    /* the bigger searches need their data first */
    var wantText = nq.length >= 2 && !(res.ref && res.ref.kind !== 'book' && toks.length <= 3 && /\d/.test(q));
    var books = availableBooks().filter(inScope);
    var jobs = [];
    if (wantText) {
      jobs.push(function () { return POPLoad.words().then(function () { if (token === runToken) searchWords(res); }); });
      books.forEach(function (b) {
        jobs.push(function () { return POPLoad.verses(b.id).then(function () { if (token === runToken) searchVerses(res, b); }); });
      });
      if (S.notes) books.forEach(function (b) {
        jobs.push(function () { return POPLoad.notes(b.id).then(function () { if (token === runToken) searchNotes(res, b); }); });
      });
    }
    /* a reference to a verse shows the verse itself */
    if (res.ref && res.ref.kind === 'doc' && res.ref.available && res.ref.verse) {
      jobs.push(function () { return POPLoad.verses(res.ref.book); });
    }
    res.total = jobs.length;
    if (!jobs.length) { res.done = true; render(res); return; }
    /* run a few at a time so results stream in and the page stays smooth */
    var i = 0, inflight = 0, failed = 0;
    function pump() {
      if (token !== runToken) return;
      while (inflight < 4 && i < jobs.length) {
        inflight++;
        jobs[i++]().catch(function () { failed++; }).then(function () {
          inflight--; res.loaded++;
          if (token !== runToken) return;
          res.failed = failed;
          if (res.loaded === res.total) res.done = true;
          schedule(res);
          pump();
        });
      }
    }
    pump();
  }
  var paintQueued = 0;
  function schedule(res) {
    if (paintQueued) return;
    paintQueued = requestAnimationFrame(function () { paintQueued = 0; if (res === last) render(res); });
  }

  function searchWords(res) {
    var rows = POP.search.words || [];
    var q = res.q.trim(), nq = norm(q).trim(), toks = res.toks;
    var idq = q.toUpperCase().replace(/\s+/g, '');
    var ids = q.toUpperCase().match(/\b[HG]\d+\b/g) || [];
    rows.forEach(function (r) {
      var id = r[0];
      if (S.test === 'ot' && id[0] !== 'H') return;
      if (S.test === 'nt' && id[0] !== 'G') return;
      var score = 0;
      if (/^[HG]\d+$/.test(idq)) { if (id === idq) score = 100; else return; }
      else if (ids.length) { if (ids.indexOf(id) >= 0) score = 100; else return; }
      else {
        var lemma = norm(r[1]), tr = norm(r[2]), trL = loose(r[2]), nqL = loose(nq), renders = r[3].map(norm), fam = norm(r[6].join(' '));
        if (lemma === nq || tr === nq || (nqL.length >= 3 && trL === nqL)) score = 90;
        else if (nqL.length >= 4 && trL.indexOf(nqL) === 0) score = 65;
        else if (renders.indexOf(nq) >= 0) score = 70;
        else if (nq.length >= 2 && (lemma.indexOf(nq) === 0 || tr.indexOf(nq) === 0)) score = 60;
        else if (renders.some(function (x) { return allIn(x, toks); }) && nq.length >= 3) score = 40;
        else if (nq.length >= 4 && allIn(fam, toks)) score = 25;
        else if (nq.length >= 4 && allIn(norm(r[5]), toks)) score = 15;
      }
      if (score) res.words.push({ r: r, score: score + Math.min(r[4], 50) / 10 });
    });
    res.words.sort(function (a, b) { return b.score - a.score; });
  }

  function searchVerses(res, b) {
    var name = 'verses:' + b.id, rows = POP.search[name] || [], ns = normRows(name, 2), toks = res.toks;
    for (var i = 0; i < rows.length; i++) {
      if (allIn(ns[i], toks)) res.verses.push({ b: b, ch: rows[i][0], v: rows[i][1], text: rows[i][2] });
    }
    var phrase = res.toks.length > 1 ? res.toks.join(' ') : '';
    res.verses.forEach(function (x) { if (x.exact == null) x.exact = phrase && norm(x.text).indexOf(phrase) >= 0 ? 1 : 0; });
    res.verses.sort(function (x, y) { return y.exact - x.exact || x.b.order - y.b.order || x.ch - y.ch || x.v - y.v; });
  }

  function searchNotes(res, b) {
    var name = 'notes:' + b.id, rows = POP.search[name] || [], ns = normRows(name, 3), toks = res.toks;
    for (var i = 0; i < rows.length; i++) {
      if (allIn(ns[i], toks)) res.notes.push({ b: b, key: rows[i][0], label: rows[i][1], v: rows[i][2], text: rows[i][3] });
    }
    var phrase = res.toks.length > 1 ? res.toks.join(' ') : '';
    res.notes.forEach(function (x) { if (x.exact == null) x.exact = phrase && norm(x.text).indexOf(phrase) >= 0 ? 1 : 0; });
    res.notes.sort(function (x, y) { return y.exact - x.exact || x.b.order - y.b.order || docOrder(x.key) - docOrder(y.key); });
    if (S.notes) paintScope();
  }
  function docOrder(k) { return k === 'intro' ? 0 : k === 'review' ? 9999 : parseInt(k, 10); }

  /* ── Rendering ────────────────────────────────────────────── */
  var TYPES = [['all', 'All'], ['books', 'Books'], ['chapters', 'Chapters'], ['verses', 'Verses'], ['words', 'Words'], ['notes', 'Study notes']];

  function renderEmpty() {
    paintTypes(null);
    statusEl.textContent = '';
    var recent = recentList();
    var h = '';
    if (recent.length) {
      h += '<div class="sr-group"><div class="sr-head"><span>' + ico('clock') + ' Recent</span><button class="sr-link" data-clear-recent="1">Clear</button></div><div class="sr-picks">' +
        recent.map(function (r) { return '<button class="sr-pick" data-q="' + esc(r) + '">' + esc(r) + '</button>'; }).join('') + '</div></div>';
    }
    var picks = ['John 3:16', 'Genesis 1', 'Romans 8', '1 Cor 13', 'love', 'grace', 'faith', 'agape', 'H7225', 'covenant'];
    h += '<div class="sr-group"><div class="sr-head"><span>' + ico('spark') + ' Try</span></div><div class="sr-picks">' +
      picks.map(function (r) { return '<button class="sr-pick" data-q="' + esc(r) + '">' + esc(r) + '</button>'; }).join('') + '</div></div>';
    h += '<div class="sr-help"><p><b>Find anything.</b> Type a book (<i>gen</i>, <i>1 cor</i>, <i>song</i>), a reference (<i>jn 3:16</i>, <i>Num 6:24-26</i>), ' +
      'a word or phrase from the Bible (<i>“living water”</i> in quotes for an exact phrase), or a Hebrew, Aramaic or Greek word — by Strong’s number (<i>H430</i>), ' +
      'the original (<i>ἀγάπη</i>), its transliteration (<i>chesed</i>) or its English (<i>mercy</i>).</p>' +
      '<p>Use the filters to narrow to books, chapters, verses or words, to one testament, or to one book.</p>' +
      '<button class="btn-ghost sr-goto" data-open-goto="1">' + ico('grid') + ' Browse all books &amp; chapters</button></div>';
    resultsEl.innerHTML = h;
  }

  function paintTypes(res) {
    var counts = res ? { books: res.books.length, chapters: res.chapters.length, verses: res.verses.length, words: res.words.length, notes: res.notes.length } : {};
    var total = res ? counts.books + counts.chapters + counts.verses + counts.words + (S.notes ? counts.notes : 0) : 0;
    if (res && res.ref && res.ref.kind === 'doc' && res.ref.available) total++;
    counts.all = total;
    el.querySelector('#search-types').innerHTML = TYPES.filter(function (t) { return t[0] !== 'notes' || S.notes; }).map(function (t) {
      var on = S.type === t[0];
      return '<button type="button" role="tab" aria-selected="' + on + '" class="chip-f' + (on ? ' on' : '') + '" data-type="' + t[0] + '">' + t[1] +
        (res ? '<i>' + (counts[t[0]] > 999 ? '999+' : counts[t[0]]) + '</i>' : '') + '</button>';
    }).join('');
  }

  function render(res) {
    if (!res) return renderEmpty();
    paintTypes(res);
    var toks = res.toks, h = '', shown = 0;
    var want = function (t) { return S.type === 'all' || S.type === t; };

    /* the parsed reference goes first, big and obvious */
    var ref = res.ref;
    if (ref && ref.kind !== 'book' && (S.type === 'all')) {
      if (ref.kind === 'bad') h += '<div class="sr-ref bad">' + ico('compass') + '<span><b>' + esc(ref.label) + '</b><small>Check the chapter or verse number</small></span></div>';
      else if (!ref.available) h += '<div class="sr-ref sealed">' + R().SEAL + '<span><b>' + esc(ref.label) + '</b><small>' + esc(ref.name) + ' is sealed — coming soon</small></span></div>';
      else {
        var href = '#/read/' + ref.book + '/' + ref.key + (ref.verse ? '/' + ref.verse : '');
        h += '<button class="sr-ref sr-item" data-href="' + href + '" data-remember="1">' + ico('bookOpen') + '<span><b>Open ' + esc(ref.label) + '</b><small>' +
          (ref.verse ? 'Opens the chapter at verse ' + ref.verse + ', unfolded' : ref.key === 'intro' || ref.key === 'review' ? 'Study document' : 'Chapter study' + chapterTitle(ref)) + '</small>' +
          refPreview(ref) + '</span><span class="sr-go">' + ico('arrowRight') + '</span></button>';
        shown++;
      }
    }

    if (want('books') && res.books.length) {
      h += group('Books', res.books.length, 'books', res.books.map(function (x) {
        var b = x.b, c = bookCat(b.id);
        if (!b.available) return '<div class="sr-item sr-book sealed" aria-disabled="true"><span class="sr-seal">' + R().SEAL + '</span><span class="sr-main"><b>' + hi(b.name, toks) + '</b><small>Book ' + b.order + ' · ' + b.chapters + ' chapters · sealed, coming soon</small></span></div>';
        return '<button class="sr-item sr-book" data-href="#/book/' + b.id + '" data-remember="1"><span class="sr-badge">' + ico('book') + '</span><span class="sr-main"><b>' + hi(b.name, toks) + '</b><small>' +
          esc(b.tagline) + '</small></span><span class="sr-meta">' + (c ? c.docs.length - 2 : b.chapters) + ' ch</span></button>';
      }));
    }
    if (want('chapters') && res.chapters.length) {
      h += group('Chapters', res.chapters.length, 'chapters', res.chapters.map(function (x) {
        return '<button class="sr-item" data-href="#/read/' + x.b.id + '/' + x.key + '" data-remember="1"><span class="sr-badge num">' + x.key + '</span><span class="sr-main"><b>' + esc(POP.place(x.b.id, x.key)) + ' — ' + hi(x.title, toks) + '</b><small>‘' + hi(String(x.theme || '').replace(/^[“"'‘]+|[”"'’]+$/g, ''), toks) + '’</small></span></button>';
      }));
    }
    if (want('verses') && res.verses.length) {
      h += group('Verses', res.verses.length, 'verses', res.verses.map(function (x) {
        return '<button class="sr-item sr-verse" data-href="#/read/' + x.b.id + '/' + x.ch + '/' + x.v + '" data-remember="1"><span class="sr-main"><b class="sr-refname">' + esc(POP.place(x.b.id, x.ch, x.v)) + '</b><span class="sr-text">' + hi(x.text, toks) + '</span></span></button>';
      }));
    }
    if (want('words') && res.words.length) {
      h += group('Hebrew, Aramaic &amp; Greek words', res.words.length, 'words', res.words.map(function (x) {
        var r = x.r;
        return '<button class="sr-item sr-word" data-strongs="' + r[0] + '" data-remember="1"><span class="sr-lemma heb">' + esc(r[1]) + '</span><span class="sr-main"><b>' + esc(r[2]) + ' <span class="strong-id">' + r[0] + '</span></b><small>' +
          (r[3].length ? 'Translated ' + r[3].slice(0, 4).map(function (e) { return '‘' + hi(e, toks) + '’'; }).join(', ') + ' · tagged ' + r[4] + '×' : hi(r[5], toks)) +
          (r[6].length ? ' · ' + esc(r[6].join(', ')) : '') + '</small></span></button>';
      }));
    }
    if (S.notes && want('notes') && res.notes.length) {
      h += group('Study notes', res.notes.length, 'notes', res.notes.map(function (x) {
        return '<button class="sr-item sr-note" data-href="#/read/' + x.b.id + '/' + x.key + (x.v ? '/' + x.v : / \d+, title · /.test(x.label) ? '/0' : '') + '" data-remember="1"><span class="sr-badge">' + ico('notes') + '</span><span class="sr-main"><b>' + esc(x.label) + '</b><span class="sr-text">' + hi(snippet(x.text, toks), toks) + '</span></span></button>';
      }));
    }

    var any = h.length > 0;
    var busy = !res.done && res.total > 0;
    if (!any && !busy) {
      h = '<div class="sr-none"><b>Nothing found for “' + esc(res.q) + '”.</b><p>' +
        (S.book || S.test !== 'all' || S.type !== 'all' ? 'Filters are on — <button class="sr-link" data-reset="1">search everything</button>. ' : '') +
        (!S.notes ? 'Try switching on <b>Include study notes</b>, or ' : 'Try ') + 'fewer or shorter words. Only finished books can be searched; sealed books open as they are written.</p></div>';
    }
    resultsEl.innerHTML = h;
    S.active = -1;
    var n = res.books.length + res.chapters.length + res.verses.length + res.words.length + (S.notes ? res.notes.length : 0) + (ref && ref.kind === 'doc' && ref.available ? 1 : 0);
    statusEl.innerHTML = busy
      ? '<span class="quill"></span> Searching ' + (S.notes ? 'the Bible text and study notes' : 'the Bible text') + '… ' + Math.round(100 * res.loaded / res.total) + '%'
      : (res.failed ? 'Some books could not be searched (offline?). ' : '') + (n ? n + ' result' + (n === 1 ? '' : 's') : '');
    el.setAttribute('data-done', res.done || (!res.total && !res.setup) ? '1' : '0');
  }

  function chapterTitle(ref) {
    var c = bookCat(ref.book);
    if (!c) return '';
    for (var i = 0; i < c.docs.length; i++) if (c.docs[i][0] === ref.key && c.docs[i][2]) return ' · ' + esc(c.docs[i][2]);
    return '';
  }
  function refPreview(ref) {
    if (!ref.verse) return '';
    var rows = POP.search['verses:' + ref.book];
    if (!rows) return '';
    var to = ref.to && ref.to > ref.verse ? Math.min(ref.to, ref.verse + 5) : ref.verse;
    var text = rows.filter(function (r) { return r[0] === parseInt(ref.key, 10) && r[1] >= ref.verse && r[1] <= to; })
      .map(function (r) { return (to > ref.verse ? r[1] + ' ' : '') + r[2]; }).join(' ');
    return text ? '<span class="sr-preview">“' + esc(text) + '”</span>' : '';
  }

  function group(title, count, kind, items) {
    var max = showAll[kind] ? items.length : (S.type === kind ? Math.max(MAX[kind] * 4, 200) : MAX[kind]);
    var h = '<div class="sr-group" data-kind="' + kind + '"><div class="sr-head"><span>' + title + '</span><span class="sr-count">' + count + '</span></div>';
    h += items.slice(0, max).join('');
    if (items.length > max) h += '<button class="sr-more" data-more-kind="' + kind + '">Show all ' + items.length + ' ' + title.replace(/&amp;/g, '&').toLowerCase() + '</button>';
    return h + '</div>';
  }

  /* ── Interaction ──────────────────────────────────────────── */
  function recentList() {
    try { return JSON.parse(store().get('popword-recent', '[]')) || []; } catch (e) { return []; }
  }
  function remember(q) {
    q = String(q || '').trim(); if (!q) return;
    var list = recentList().filter(function (x) { return x.toLowerCase() !== q.toLowerCase(); });
    list.unshift(q);
    store().set('popword-recent', JSON.stringify(list.slice(0, 8)));
  }

  function click(e) {
    var t;
    if ((t = e.target.closest('[data-sl-close]'))) { close(); return; }
    if ((t = e.target.closest('[data-q]'))) { input.value = t.getAttribute('data-q'); S.q = input.value; el.querySelector('.sl-clear').hidden = false; syncHash(); run(); input.focus(); return; }
    if ((t = e.target.closest('[data-clear-recent]'))) { store().set('popword-recent', '[]'); renderEmpty(); return; }
    if ((t = e.target.closest('[data-reset]'))) { S.type = 'all'; S.test = 'all'; S.book = ''; paintFilters(); syncHash(); run(); return; }
    if ((t = e.target.closest('[data-more-kind]'))) { showAll[t.getAttribute('data-more-kind')] = 1; render(last); return; }
    if ((t = e.target.closest('[data-open-goto]'))) { if (window.POPNav) POPNav.openGoto(''); return; }
    if ((t = e.target.closest('.sr-item[data-strongs]'))) {
      remember(S.q);
      if (window.POPLexicon) POPLexicon.open(t.getAttribute('data-strongs'), null);
      return;
    }
    if ((t = e.target.closest('.sr-item[data-href]'))) {
      if (t.getAttribute('data-remember')) remember(S.q);
      if (window.POPSound) POPSound.pageTurn();
      location.hash = t.getAttribute('data-href');
    }
  }

  function keys(e) {
    var items = resultsEl.querySelectorAll('.sr-item:not([aria-disabled]), .sr-pick');
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      if (!items.length) return;
      e.preventDefault();
      S.active = e.key === 'ArrowDown' ? Math.min(items.length - 1, S.active + 1) : Math.max(-1, S.active - 1);
      items.forEach(function (x, i) { x.classList.toggle('active', i === S.active); });
      if (S.active >= 0) items[S.active].scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter') {
      e.preventDefault();
      clearTimeout(debounce);
      if (S.q.trim() && (!last || last.q !== S.q.trim())) run();
      var pick = S.active >= 0 ? items[S.active] : resultsEl.querySelector('.sr-item:not([aria-disabled])');
      if (pick) pick.click();
    }
  }

  /* "/" or Ctrl+K anywhere opens search; the top-bar magnifier too */
  document.addEventListener('keydown', function (e) {
    var tag = (e.target.tagName || '').toLowerCase();
    var typing = tag === 'input' || tag === 'textarea' || tag === 'select' || e.target.isContentEditable;
    if ((e.key === '/' && !typing) || ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K'))) {
      e.preventDefault();
      openFromUI();
    }
  });
  /* Opening is done inside the tap itself, so phones raise the keyboard at once. */
  function openFromUI(q) {
    if (window.POPNav) POPNav.hideGoto();
    if (window.POPSongs) POPSongs.hide();
    open(q ? 'q=' + encodeURIComponent(q) : '');
    if (window.POPOverlay) POPOverlay.pushed('#/search' + (q ? '?q=' + encodeURIComponent(q) : ''));
  }
  var btn = document.getElementById('btn-search');
  if (btn) {
    btn.innerHTML = ico('search');
    btn.addEventListener('click', function () { openFromUI(); });
  }

  return { render: function () {}, open: open, hide: hide, isOpen: isOpen, openFromUI: openFromUI, parseRef: parseRef, tokens: tokens, norm: norm, resolveBook: resolveBook, run: run, state: S };
})();
