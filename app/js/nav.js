/* POP-WORD — finding your way.
   Home: a search field, a "Go to" button, "Continue reading", and filter chips (testament,
   reading status, group) that narrow both the Old Testament scroll and the New Testament
   shelf. The Go-to picker (#/goto, #/goto/<book>) is a bottom sheet on phones: tap a book,
   then a chapter. Journey pages get a chapter grid; study pages a "Chapters" button.
   Journey pages can also save a whole book for offline reading (installed app / https). */
window.POPNav = (function () {
  var ico = function (n) { return window.POPIcons ? POPIcons.get(n) : ''; };
  var esc = function (s) { return POPRender.esc(s); };
  /* nav.js loads before app.js, so it reads storage itself (it may be unavailable on some file:// setups) */
  function lsGet(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* session only */ } }
  function progress() { try { return JSON.parse(lsGet('popword-progress', '{}')); } catch (e) { return {}; } }
  function book(id) { return POP.books.find(function (b) { return b.id === id; }); }
  function sorted(list) { return list.slice().sort(function (a, b) { return a.order - b.order; }); }

  var GROUPS = [
    ['law', 'Law', 'OT'], ['history', 'History', 'OT'], ['poetry', 'Poetry & Wisdom', 'OT'], ['prophets', 'Prophets', 'OT'],
    ['gospels', 'Gospels & Acts', 'NT'], ['letters', 'Letters', 'NT'], ['prophecy', 'Revelation', 'NT']
  ];
  var STATUS = [['all', 'All books'], ['ready', 'Ready to read'], ['progress', 'In progress'], ['mastered', 'Mastered']];
  function groupOf(b) { return b.section === 'major' || b.section === 'minor' ? 'prophets' : b.section; }

  /* ── Home ─────────────────────────────────────────────────── */
  var F = { t: 'all', s: 'all', g: '' };
  try { var saved = JSON.parse(lsGet('popword-filter', '{}')); if (saved && typeof saved === 'object') { F.t = saved.t || 'all'; F.s = saved.s || 'all'; F.g = saved.g || ''; } } catch (e) { /* defaults */ }

  function continueCard() {
    var last;
    try { last = JSON.parse(lsGet('popword-last', 'null')); } catch (e) { last = null; }
    if (!last || !last.book) return '';
    var b = book(last.book);
    if (!b || !b.available) return '';
    return '<button class="continue-card rise" data-continue="#/read/' + esc(last.book) + '/' + esc(last.key) + '">' +
      '<span class="cc-ico">' + ico('play') + '</span><span class="cc-body"><span class="cc-kicker">Continue reading</span>' +
      '<span class="cc-title">' + esc(b.name) + ' · ' + esc(last.title || last.key) + '</span></span>' +
      '<span class="cc-go">' + ico('arrowRight') + '</span></button>';
  }

  function toolsHtml() {
    var h = continueCard();
    h += '<div class="home-tools rise" role="region" aria-label="Find a book">';
    h += '<div class="ht-bar"><button class="ht-search" data-open-search="1" aria-label="Search books, verses and words">' + ico('search') +
      '<span>Search a book, verse or word…</span><kbd>/</kbd></button>' +
      '<button class="ht-goto" data-open-goto="1" aria-label="Go to a book and chapter">' + ico('grid') + '<span>Go to</span></button></div>';
    h += '<div class="ht-filters">';
    h += '<div class="seg" role="group" aria-label="Testament">' + [['all', 'All'], ['OT', 'Old Testament'], ['NT', 'New Testament']].map(function (x) {
      return '<button type="button" data-ft="' + x[0] + '">' + x[1] + '</button>';
    }).join('') + '</div>';
    h += '<div class="chip-row" role="group" aria-label="Reading status">' + STATUS.map(function (x) {
      return '<button type="button" class="chip-f" data-fs="' + x[0] + '">' + x[1] + '<i></i></button>';
    }).join('') + '</div>';
    h += '<div class="chip-row groups" role="group" aria-label="Group">' + GROUPS.map(function (x) {
      return '<button type="button" class="chip-f" data-fg="' + x[0] + '" data-gt="' + x[2] + '">' + x[1] + '</button>';
    }).join('') + '</div>';
    h += '</div><div class="ht-summary" aria-live="polite"></div></div>';
    return h;
  }

  var homeView = null;
  function mountHome(view) {
    homeView = view;
    var slot = view.querySelector('#home-tools');
    if (!slot) return;
    slot.innerHTML = toolsHtml();
    applyFilter(false);
  }

  function matches(el) {
    var t = el.getAttribute('data-testament'), st = el.getAttribute('data-status'), sec = el.getAttribute('data-section');
    if (F.t !== 'all' && t !== F.t) return false;
    if (F.s === 'ready' && st === 'sealed') return false;
    if (F.s === 'progress' && st !== 'progress') return false;
    if (F.s === 'mastered' && st !== 'mastered') return false;
    if (F.g) { var g = sec === 'major' || sec === 'minor' ? 'prophets' : sec; if (g !== F.g) return false; }
    return true;
  }

  function applyFilter(user) {
    var view = homeView;
    if (!view || !view.querySelector('#home-tools')) return;
    /* a group chip from the other testament no longer applies */
    var gDef = GROUPS.filter(function (x) { return x[0] === F.g; })[0];
    if (gDef && F.t !== 'all' && gDef[2] !== F.t) F.g = '';
    lsSet('popword-filter', JSON.stringify(F));

    var items = view.querySelectorAll('.scroll-book, .book-card');
    var shown = 0, total = items.length, counts = { all: 0, ready: 0, progress: 0, mastered: 0 };
    items.forEach(function (el) {
      var ok = matches(el);
      el.classList.toggle('filtered-out', !ok);
      if (ok) shown++;
      /* status counts honour the testament and group, not the status itself */
      var keep = F.s; F.s = 'all';
      if (matches(el)) {
        counts.all++;
        var st = el.getAttribute('data-status');
        if (st !== 'sealed') counts.ready++;
        if (st === 'progress') counts.progress++;
        if (st === 'mastered') counts.mastered++;
      }
      F.s = keep;
    });
    view.querySelectorAll('.scroll-sec').forEach(function (sec) {
      sec.classList.toggle('filtered-out', !sec.querySelector('.scroll-book:not(.filtered-out)'));
    });
    var ot = view.querySelector('.ot-scroll'), nt = view.querySelector('.nt-shelf');
    if (ot) ot.classList.toggle('filtered-out', !ot.querySelector('.scroll-book:not(.filtered-out)'));
    if (nt) nt.classList.toggle('filtered-out', !nt.querySelector('.book-card:not(.filtered-out)'));

    var tools = view.querySelector('.home-tools');
    tools.querySelectorAll('[data-ft]').forEach(function (b) { var on = b.getAttribute('data-ft') === F.t; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    tools.querySelectorAll('[data-fs]').forEach(function (b) {
      var k = b.getAttribute('data-fs'), on = k === F.s;
      b.classList.toggle('on', on); b.setAttribute('aria-pressed', on);
      b.querySelector('i').textContent = counts[k];
    });
    tools.querySelectorAll('[data-fg]').forEach(function (b) {
      var on = b.getAttribute('data-fg') === F.g;
      b.classList.toggle('on', on); b.setAttribute('aria-pressed', on);
      b.hidden = F.t !== 'all' && b.getAttribute('data-gt') !== F.t;
    });
    var filtered = F.t !== 'all' || F.s !== 'all' || F.g;
    var sum = tools.querySelector('.ht-summary');
    var empty = view.querySelector('.filter-empty');
    if (empty) empty.remove();
    if (filtered) {
      sum.innerHTML = 'Showing ' + shown + ' of ' + total + ' books · <button class="sr-link" data-fclear="1">Clear filters</button>';
      if (!shown) {
        var d = document.createElement('div');
        d.className = 'filter-empty';
        d.innerHTML = '<p>No books match these filters' + (F.s === 'progress' ? ' — start any finished book and it will appear here' : F.s === 'mastered' ? ' yet — mark studies “Walked Out” to master a book' : '') + '.</p><button class="btn-ghost" data-fclear="1">Show all books</button>';
        tools.parentNode.insertBefore(d, tools.nextSibling);
      }
    } else sum.textContent = '';
    view.classList.toggle('is-filtered', !!filtered);
    if (user) {
      if (window.POPSound) POPSound.tick();
      /* the scroll re-measures its unroll after the list changed height */
      if (window.POPScroll) POPScroll.mount(view);
      view.querySelectorAll('.reveal:not(.seen)').forEach(function (r) {
        var rect = r.getBoundingClientRect();
        if (rect.top < window.innerHeight) r.classList.add('seen');
      });
    }
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target;
    if (!t) return;
    var x;
    if ((x = t.closest('[data-open-search]'))) { if (window.POPSearch) POPSearch.openFromUI(); return; }
    if ((x = t.closest('[data-open-goto]'))) { openGoto(x.getAttribute('data-open-goto') === '1' ? '' : x.getAttribute('data-open-goto')); return; }
    if ((x = t.closest('[data-continue]'))) { if (window.POPGo) POPGo(x.getAttribute('data-continue')); return; }
    if ((x = t.closest('[data-ft]'))) { F.t = x.getAttribute('data-ft'); applyFilter(true); return; }
    if ((x = t.closest('[data-fs]'))) { F.s = x.getAttribute('data-fs'); applyFilter(true); return; }
    if ((x = t.closest('[data-fg]'))) { var g = x.getAttribute('data-fg'); F.g = F.g === g ? '' : g; applyFilter(true); return; }
    if ((x = t.closest('[data-fclear]'))) { F = { t: 'all', s: 'all', g: '' }; applyFilter(true); return; }
    if ((x = t.closest('[data-save-offline]'))) { saveOffline(x.getAttribute('data-save-offline'), x); return; }
  });

  /* ── Go-to picker ─────────────────────────────────────────── */
  var sheet = null, lastFocus = null;
  function buildSheet() {
    if (sheet) return;
    sheet = document.createElement('div');
    sheet.id = 'goto-layer';
    sheet.innerHTML = '<div class="gt-scrim" data-gt-close="1"></div>' +
      '<div class="gt-sheet" role="dialog" aria-modal="true" aria-labelledby="gt-title">' +
      '<div class="gt-grip" aria-hidden="true"></div>' +
      '<div class="gt-head"><button class="gt-back" data-gt-books="1" aria-label="Back to all books" hidden>' + ico('arrowLeft') + '</button>' +
      '<h2 id="gt-title">Go to</h2><button class="gt-close" data-gt-close="1" aria-label="Close">' + ico('x') + '</button></div>' +
      '<div class="gt-body"></div></div>';
    document.body.appendChild(sheet);
    sheet.addEventListener('click', function (e) {
      var t;
      if ((t = e.target.closest('[data-gt-close]'))) { closeGoto(); return; }
      if ((t = e.target.closest('[data-gt-books]'))) { swapGoto(''); return; }
      if ((t = e.target.closest('[data-gt-book]'))) { swapGoto(t.getAttribute('data-gt-book')); return; }
      if ((t = e.target.closest('[data-gt-doc]'))) {
        if (window.POPSound) POPSound.pageTurn();
        location.hash = '#/read/' + t.getAttribute('data-gt-for') + '/' + t.getAttribute('data-gt-doc');
        return;
      }
      if ((t = e.target.closest('[data-gt-journey]'))) { location.hash = '#/book/' + t.getAttribute('data-gt-journey'); }
    });
    sheetKeys(sheet, closeGoto);
  }

  /* What every bottom sheet does (the picker and the music panel): Escape closes it,
     Tab stays inside it, and on phones a swipe down closes it. */
  function sheetKeys(layer, close) {
    layer.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); close(); }
      if (e.key === 'Tab') {
        var f = Array.prototype.filter.call(layer.querySelectorAll('button:not([disabled]), input[type="range"]'), function (x) { return !x.hidden && x.offsetParent !== null; });
        if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    });
    var y0 = null, panel = layer.querySelector('.gt-sheet'), body = layer.querySelector('.gt-body');
    panel.addEventListener('touchstart', function (e) { y0 = body.scrollTop <= 0 && !e.target.closest('input') ? e.touches[0].clientY : null; }, { passive: true });
    panel.addEventListener('touchmove', function (e) {
      if (y0 == null) return;
      var dy = e.touches[0].clientY - y0;
      if (dy > 0) panel.style.transform = 'translateY(' + dy + 'px)';
    }, { passive: true });
    panel.addEventListener('touchend', function (e) {
      if (y0 == null) return;
      var dy = (e.changedTouches[0] || {}).clientY - y0;
      panel.style.transform = '';
      y0 = null;
      if (dy > 90) close();
    });
  }

  function booksGrid() {
    var p = progress();
    var h = '<p class="gt-hint">Tap a book, then a chapter. Sealed books open as they are written.</p>';
    [['OT', 'Old Testament', POP.otSections], ['NT', 'New Testament', POP.ntSections]].forEach(function (T) {
      h += '<h3 class="gt-test">' + T[1] + '</h3>';
      (T[2] || []).forEach(function (sec) {
        var list = sorted(POP.books.filter(function (b) { return b.testament === T[0] && b.section === sec.id; }));
        if (!list.length) return;
        h += '<div class="gt-sec"><span class="gt-sec-name">' + esc(sec.title) + '</span><div class="gt-grid books">';
        h += list.map(function (b) {
          var st = POPRender.status(b, p);
          return '<button class="gt-cell ' + st + '" ' + (b.available ? 'data-gt-book="' + b.id + '"' : 'disabled aria-disabled="true"') +
            ' title="' + esc(b.name) + (b.available ? '' : ' — sealed, coming soon') + '">' +
            '<b>' + esc(abbr(b)) + '</b><small>' + esc(b.name) + '</small></button>';
        }).join('');
        h += '</div></div>';
      });
    });
    return h;
  }
  var ABBR = {
    genesis: 'Gen', exodus: 'Exod', leviticus: 'Lev', numbers: 'Num', deuteronomy: 'Deut', joshua: 'Josh', judges: 'Judg',
    ruth: 'Ruth', '1samuel': '1 Sam', '2samuel': '2 Sam', '1kings': '1 Kgs', '2kings': '2 Kgs', '1chronicles': '1 Chr',
    '2chronicles': '2 Chr', ezra: 'Ezra', nehemiah: 'Neh', esther: 'Esth', job: 'Job', psalms: 'Ps', proverbs: 'Prov',
    ecclesiastes: 'Eccl', songofsolomon: 'Song', isaiah: 'Isa', jeremiah: 'Jer', lamentations: 'Lam', ezekiel: 'Ezek',
    daniel: 'Dan', hosea: 'Hos', joel: 'Joel', amos: 'Amos', obadiah: 'Obad', jonah: 'Jonah', micah: 'Mic', nahum: 'Nah',
    habakkuk: 'Hab', zephaniah: 'Zeph', haggai: 'Hag', zechariah: 'Zech', malachi: 'Mal', matthew: 'Matt', mark: 'Mark',
    luke: 'Luke', john: 'John', acts: 'Acts', romans: 'Rom', '1corinthians': '1 Cor', '2corinthians': '2 Cor',
    galatians: 'Gal', ephesians: 'Eph', philippians: 'Phil', colossians: 'Col', '1thessalonians': '1 Thess',
    '2thessalonians': '2 Thess', '1timothy': '1 Tim', '2timothy': '2 Tim', titus: 'Titus', philemon: 'Phlm',
    hebrews: 'Heb', james: 'Jas', '1peter': '1 Pet', '2peter': '2 Pet', '1john': '1 John', '2john': '2 John',
    '3john': '3 John', jude: 'Jude', revelation: 'Rev'
  };
  function abbr(b) { return ABBR[b.id] || b.name.slice(0, 4); }
  /* the numbered cells, with a heading where a part begins (the five Books of Psalms) */
  function numberCells(b, cell) {
    var h = '';
    for (var i = 1; i <= b.chapters; i++) {
      (b.parts || []).forEach(function (p) { if (p[0] === i) h += '<span class="gt-part">' + esc(p[1]) + '</span>'; });
      h += cell(String(i), String(i));
    }
    return h;
  }
  function chaptersGrid(id) {
    var b = book(id), p = progress();
    var c = POP.catalog && POP.catalog.books[id];
    var titles = {};
    if (c) c.docs.forEach(function (d) { titles[d[0]] = d[2] || ''; });
    var cell = function (key, label, cls) {
      var done = p[id + ':' + key];
      return '<button class="gt-cell ch ' + (cls || '') + (done ? ' done' : '') + '" data-gt-for="' + id + '" data-gt-doc="' + key + '" title="' + esc(titles[key] || label) + '">' +
        '<b>' + label + '</b>' + (done ? '<span class="gt-done">' + ico('check') + '</span>' : '') + '</button>';
    };
    var h = '<p class="gt-hint">' + esc(b.tagline) + '</p>';
    h += '<div class="gt-grid docs">' + cell('intro', 'Intro', 'wide');
    h += numberCells(b, cell);
    h += cell('review', 'Review', 'wide') + '</div>';
    h += '<button class="btn-ghost gt-journey" data-gt-journey="' + id + '">' + ico('route') + ' See every ' + POP.unit(id).toLowerCase() + ' with its title</button>';
    return h;
  }

  function swapGoto(id) {
    if (id) { if (window.POPOverlay) POPOverlay.pushed('#/goto/' + id); }
    else try { history.replaceState(history.state, '', '#/goto'); } catch (e) { /* file:// */ }
    showGoto(id);
    var first = sheet.querySelector(id ? '.gt-cell' : '.gt-cell:not([disabled])');
    if (first) first.focus({ preventScroll: true });
  }

  function showGoto(id) {
    buildSheet();
    var b = id && book(id);
    if (b && !b.available) b = null;
    sheet.querySelector('#gt-title').textContent = b ? b.name : 'Go to a book';
    sheet.querySelector('.gt-back').hidden = !b;
    var body = sheet.querySelector('.gt-body');
    body.innerHTML = b ? chaptersGrid(b.id) : booksGrid();
    body.scrollTop = 0;
    var wasOpen = sheet.classList.contains('open');
    sheet.classList.add('open');
    sheet.setAttribute('data-book', b ? b.id : '');
    document.documentElement.classList.add('goto-open');
    if (!wasOpen) {
      lastFocus = document.activeElement;
      setTimeout(function () { var f = sheet.querySelector('.gt-close'); if (f && !sheet.contains(document.activeElement)) f.focus({ preventScroll: true }); }, 60);
    }
  }
  function hideGoto() {
    if (!sheet || !sheet.classList.contains('open')) return;
    sheet.classList.remove('open');
    document.documentElement.classList.remove('goto-open');
    if (lastFocus && lastFocus.focus && document.body.contains(lastFocus)) try { lastFocus.focus({ preventScroll: true }); } catch (e) { /* gone */ }
  }
  function gotoOpen() { return !!(sheet && sheet.classList.contains('open')); }
  function closeGoto() { if (window.POPOverlay) POPOverlay.close(); else hideGoto(); }
  /* opened by a tap: show at once, then record it in history */
  function openGoto(id) {
    if (window.POPSearch && POPSearch.isOpen()) POPSearch.hide();
    showGoto(id || '');
    if (window.POPOverlay) POPOverlay.pushed('#/goto' + (id ? '/' + id : ''));
  }

  /* Escape closes the picker wherever the focus is */
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && gotoOpen() && !(sheet && sheet.contains(e.target))) { e.preventDefault(); closeGoto(); }
  });

  /* ── Journey page: chapter grid + save for offline ────────── */
  function mountJourney(view, b) {
    var head = view.querySelector('.journey-head');
    if (!head) return;
    var p = progress();
    var box = document.createElement('div');
    box.className = 'jump-box rise';
    var cell = function (key, label, cls) {
      return '<button class="gt-cell ch ' + (cls || '') + (p[b.id + ':' + key] ? ' done' : '') + '" data-goto="' + key + '"><b>' + label + '</b></button>';
    };
    var h = '<div class="jump-head"><span>' + ico('grid') + ' Jump to a ' + POP.unit(b.id).toLowerCase() + '</span>' + offlineButton(b) + '</div><div class="gt-grid docs' + (b.parts ? ' parted' : '') + '">' + cell('intro', 'Intro', 'wide');
    h += numberCells(b, cell);
    h += cell('review', 'Review', 'wide') + '</div>';
    if (b.chapters > 16) {
      box.classList.add('clip');
      h += '<button class="btn-ghost jump-more" data-jump-all="1">Show all ' + b.chapters + ' ' + POP.unit(b.id).toLowerCase() + 's</button>';
    }
    box.innerHTML = h;
    var more = box.querySelector('[data-jump-all]');
    if (more) more.addEventListener('click', function () { box.classList.remove('clip'); more.remove(); });
    head.parentNode.insertBefore(box, head.nextSibling);
    paintOffline(b.id);
  }

  function mountDoc(view, b, key) {
    var nav = view.querySelector('.doc-nav');
    if (!nav) return;
    var btn = document.createElement('button');
    btn.setAttribute('data-open-goto', b.id);
    btn.className = 'doc-nav-goto';
    btn.innerHTML = '<span class="nav-ico">' + ico('grid') + '</span> ' + (POP.unit(b.id) === 'Psalm' ? 'All ' + b.chapters : POP.unit(b.id) + 's');
    nav.insertBefore(btn, nav.lastChild);
  }

  /* ── Save a whole book for offline reading (service worker present) ── */
  function swReady() { return 'serviceWorker' in navigator && navigator.serviceWorker.controller && location.protocol !== 'file:'; }
  function offlineButton(b) {
    if (!swReady()) return '';
    return '<button class="save-offline" data-save-offline="' + b.id + '">' + ico('download') + '<span>Save for offline</span></button>';
  }
  function savedKey(id) { return 'popword-saved-' + id; }
  function paintOffline(id) {
    var btn = document.querySelector('[data-save-offline="' + id + '"]');
    if (!btn) return;
    var c = POP.catalog && POP.catalog.books[id];
    if (c && lsGet(savedKey(id), '') === c.docs.map(function (d) { return d[1]; }).join('').slice(0, 64)) {
      btn.classList.add('saved');
      btn.innerHTML = ico('check') + '<span>Saved offline</span>';
    }
  }
  function saveOffline(id, btn) {
    if (btn.classList.contains('busy') || btn.classList.contains('saved')) return;
    var c = POP.catalog && POP.catalog.books[id];
    if (!c) return;
    btn.classList.add('busy');
    var docs = c.docs.map(function (d) { return d[0]; });
    var done = 0, total = docs.length + 2;
    var paint = function () { btn.innerHTML = '<span class="so-bar" style="--p:' + (done / total) + '"></span><span>Saving… ' + Math.round(100 * done / total) + '%</span>'; };
    paint();
    var step = function (p) { return p.then(function () { done++; paint(); }); };
    /* documents first (they bring the word ids), then every lexicon and concordance shard the book uses */
    var i = 0, fails = 0;
    function next() {
      if (i >= docs.length) return Promise.resolve();
      var k = docs[i++];
      return step(POPLoad.doc(id, k).catch(function () { fails++; })).then(next);
    }
    Promise.all([next(), next(), next()]).then(function () {
      var ids = {};
      var content = POP.content[id] || { chapters: [] };
      (content.chapters || []).forEach(function (ch) {
        if (!ch) return;
        (ch.scripture || []).forEach(function (v) { (v.words || []).forEach(function (w) { POPLoad.idsOf(w.strongs).forEach(function (x) { ids[x] = 1; }); }); });
        (ch.lexicon || []).forEach(function (w) { POPLoad.idsOf(w.strongs).forEach(function (x) { ids[x] = 1; }); });
      });
      var list = Object.keys(ids);
      return step(POPLoad.families().then(function () {
        return Promise.all([POPLoad.lex(list.concat(POPRender.familiesOf(list))), POPLoad.conc(list)]);
      }).catch(function () { fails++; })).then(function () {
        return step(POPLoad.verses(id).catch(function () { fails++; }));
      });
    }).then(function () {
      btn.classList.remove('busy');
      if (fails) { btn.innerHTML = ico('refresh') + '<span>Some parts didn’t save — tap to retry</span>'; return; }
      lsSet(savedKey(id), c.docs.map(function (d) { return d[1]; }).join('').slice(0, 64));
      btn.classList.add('saved');
      btn.innerHTML = ico('check') + '<span>Saved offline</span>';
      if (window.POPSound) POPSound.chime();
    });
  }

  return {
    mountHome: mountHome, mountJourney: mountJourney, mountDoc: mountDoc,
    openGoto: openGoto, showGoto: showGoto, hideGoto: hideGoto, gotoOpen: gotoOpen, sheetKeys: sheetKeys,
    filter: F, applyFilter: applyFilter
  };
})();
