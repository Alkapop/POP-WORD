/* POP-WORD app — hash router, interactions, progress, lexicon panel. */
(function () {
  var view = document.getElementById('view');
  var veil = document.getElementById('veil');
  var lexPanel = document.getElementById('lexicon-panel');
  var lexScrim = document.getElementById('lexicon-scrim');
  var lexBody = document.getElementById('lex-body');

  /* ── State (storage may be unavailable on some file:// setups) ── */
  function lsGet(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* session-only */ } }
  window.POPStore = { get: lsGet, set: lsSet };

  function progress() {
    try { return JSON.parse(lsGet('popword-progress', '{}')); }
    catch (e) { return {}; }
  }
  function setProgress(key, val) {
    var p = progress();
    if (val) p[key] = Date.now(); else delete p[key];
    lsSet('popword-progress', JSON.stringify(p));
  }

  var fontScale = parseFloat(lsGet('popword-font', '1'));
  function applyFont() {
    document.documentElement.style.setProperty('--size-body', (1.075 * fontScale) + 'rem');
    lsSet('popword-font', String(fontScale));
  }
  applyFont();

  var theme = lsGet('popword-theme', 'dark');
  document.body.setAttribute('data-theme', theme);

  /* ── Router ───────────────────────────────────────────────── */
  /* Every page first loads the one data file it needs (POPLoad), then renders exactly as
     before. A render token stops a slow load from painting over a newer page. */
  var renderToken = 0;
  var lastBook = '';
  function parseHash() {
    var hash = location.hash.replace(/^#\/?/, '');
    var q = '';
    var qi = hash.indexOf('?');
    if (qi >= 0) { q = hash.slice(qi + 1); hash = hash.slice(0, qi); }
    return { parts: hash.split('/').filter(Boolean), query: q };
  }

  function needFor(parts) {
    if (parts[0] === 'read' && parts[1] && parts[2] && getBook(parts[1]) && getBook(parts[1]).available) return POPLoad.doc(parts[1], parts[2]);
    return Promise.resolve();
  }

  /* ── Layers over the page: search (#/search?…), the Go-to picker (#/goto[/book]) and music (#/music) ──
     They open over whatever page is showing, without re-rendering it, and each has its own
     history entry so the phone's Back button closes it. */
  var pageHash = null;
  function bare(h) { return String(h || '').replace(/^#\/?/, '').replace(/\/$/, ''); }
  function isLayer(parts) { return parts[0] === 'search' || parts[0] === 'goto' || parts[0] === 'music'; }
  function layerOpen() { return !!((window.POPSearch && POPSearch.isOpen()) || (window.POPNav && POPNav.gotoOpen()) || (window.POPSongs && POPSongs.isOpen())); }
  function hideLayers() {
    if (window.POPSearch) POPSearch.hide();
    if (window.POPNav) POPNav.hideGoto();
    if (window.POPSongs) POPSongs.hide();
  }
  function showLayer(parts, query) {
    var which = parts[0];
    if (which !== 'search' && window.POPSearch) POPSearch.hide();
    if (which !== 'goto' && window.POPNav) POPNav.hideGoto();
    if (which !== 'music' && window.POPSongs) POPSongs.hide();
    if (which === 'search') { if (window.POPSearch) POPSearch.open(query); }
    else if (which === 'music') { if (window.POPSongs) POPSongs.show(); }
    else if (window.POPNav) POPNav.showGoto(parts[1] || '');
  }
  window.POPOverlay = {
    /* a layer opened by a tap: record it in history without re-rendering anything */
    pushed: function (hash) {
      if (bare(location.hash) === bare(hash)) return;
      var onLayer = isLayer(parseHash().parts);
      var depth = onLayer && history.state && history.state.popOverlay ? (history.state.popDepth || 1) + 1 : 1;
      try { history.pushState({ popOverlay: 1, popDepth: depth }, '', hash); }
      catch (e) { location.hash = hash; }
    },
    /* closing steps back past every layer entry, to the page underneath */
    close: function () {
      if (history.state && history.state.popOverlay) { history.go(-(history.state.popDepth || 1)); return; }
      hideLayers();
      var to = pageHash || '#/';
      try { history.replaceState(null, '', to); } catch (e) { location.replace(to); }
    }
  };

  function route() {
    var h = parseHash(), parts = h.parts;
    closeLexicon(); // a page change (including Back) never leaves the panel over the new page
    if (isLayer(parts) && pageHash !== null) { showLayer(parts, h.query); return; }
    if (!isLayer(parts) && layerOpen()) {
      hideLayers();
      if (bare(location.hash) === bare(pageHash)) return;  // Back from a layer: the page is already there
    }
    var token = ++renderToken;
    /* an Old Testament page rolls shut before the next page is drawn */
    var shut = view.getAttribute('data-testament') === 'OT' && view.getAttribute('data-view') === 'doc' ? POPScroll.closePage() : 0;
    if (!shut) POPScroll.uncover();
    veil.classList.remove('cut');
    veil.classList.add('on');
    var slow = setTimeout(function () { if (token === renderToken) veil.classList.add('loading'); }, 250);
    var settled = needFor(parts).then(function () { return null; }, function (e) { return e || new Error('load failed'); });
    var turn = new Promise(function (r) { setTimeout(r, Math.max(180, shut)); });
    Promise.all([settled, turn]).then(function (res) {
      if (token !== renderToken) return;
      clearTimeout(slow);
      veil.classList.remove('loading');
      ['data-book', 'data-doc', 'data-testament', 'data-ready', 'data-view'].forEach(function (a) { view.removeAttribute(a); });
      if (res[0]) renderLoadError(res[0], parts);
      else if (parts[0] === 'book' && parts[1]) renderJourney(parts[1]);
      else if (parts[0] === 'read' && parts[1] && parts[2]) renderDoc(parts[1], parts[2]);
      else renderHome();
      var unroll = view.getAttribute('data-testament') === 'OT' && view.getAttribute('data-view') === 'doc';
      if (unroll && !POPScroll.reduced) veil.classList.add('cut');   // the rolls hide the change themselves
      veil.classList.remove('on');
      if (!isLayer(parts)) view.focus({ preventScroll: true });
      if (unroll) document.documentElement.style.scrollBehavior = 'auto';   // start at the top before unrolling
      window.scrollTo(0, 0);
      document.documentElement.style.scrollBehavior = '';
      observeReveals();
      POPScroll.mount(view);
      if (parts[0] === 'read' && parts[3]) focusVerse(parts[3]);
      /* and an Old Testament page opens like one: slower the first time into a book */
      if (unroll) {
        var bk = view.getAttribute('data-book');
        POPScroll.openPage(bk === lastBook ? 600 : 900);
        lastBook = bk;
      } else POPScroll.uncover(true);
      view.setAttribute('data-ready', '1');
      pageHash = isLayer(parts) ? '#/' : (location.hash || '#/');
      if (isLayer(parts)) showLayer(parts, h.query);
      document.dispatchEvent(new CustomEvent('pop:rendered', { detail: { parts: parts } }));
    });
  }

  function go(hash) {
    if (window.POPSound) POPSound.pageTurn();
    if (location.hash === hash) route(); else location.hash = hash;
  }
  window.POPGo = go;

  function renderLoadError(err, parts) {
    var offline = err.offline || navigator.onLine === false;
    var name = (getBook(parts[1]) || {}).name || '';
    view.innerHTML = '<div class="load-error rise">' +
      '<div class="le-ico">' + icon(offline ? 'download' : 'refresh') + '</div>' +
      '<h2>' + (offline ? 'This page isn’t saved for offline yet' : 'This page didn’t arrive') + '</h2>' +
      '<p>' + (offline
        ? 'You’re offline. Reconnect once and open it again — or, on the ' + POPRender.esc(name || 'book') + ' page, tap “Save this book for offline”.'
        : 'The connection dropped while loading ' + POPRender.esc(name ? name + ' ' : '') + '. Please try again.') + '</p>' +
      '<div class="le-actions"><button class="btn-gold" data-retry="1">Try again</button>' +
      '<button class="btn-ghost" data-nav="home">Home</button></div></div>';
    view.setAttribute('data-view', 'error');
  }

  /* #/read/<book>/<chapter>/<verse> opens the chapter at that verse, unfolded. */
  function focusVerse(v) {
    if (!/^\d+$/.test(v)) return;
    var b = view.querySelector('.verse[data-verse="' + v + '"]');
    var x = view.querySelector('[data-verse-x="' + v + '"]');
    if (!b || !x) return;
    var sec = b.closest('.reveal');
    if (sec) sec.classList.add('seen');
    b.classList.add('open', 'flash');
    x.classList.add('open');
    b.scrollIntoView({ block: 'center' });
    setTimeout(function () { b.classList.remove('flash'); }, 2400);
  }

  /* ── Views ────────────────────────────────────────────────── */
  function renderHome() {
    view.innerHTML = POPRender.home(progress());
    view.setAttribute('data-view', 'home');
    if (window.POPNav) POPNav.mountHome(view);
  }

  function getBook(id) {
    return window.POP.books.find(function (b) { return b.id === id; });
  }

  /* Chapter titles and themes come from the catalog, so the journey page needs no book data. */
  function titlesOf(bookId) {
    var c = window.POP.catalog && window.POP.catalog.books[bookId];
    var chapters = [];
    if (c) c.docs.forEach(function (d) {
      if (/^\d+$/.test(d[0])) chapters[parseInt(d[0], 10) - 1] = { chapterTitle: d[2], themeTitle: d[3] };
    });
    return { chapters: chapters };
  }

  function renderJourney(bookId) {
    var b = getBook(bookId);
    if (!b || !b.available) return renderHome();
    view.innerHTML = POPRender.journey(b, titlesOf(bookId), progress());
    view.setAttribute('data-book', bookId);
    view.setAttribute('data-testament', b.testament || 'OT');
    view.setAttribute('data-view', 'journey');
    if (window.POPNav) POPNav.mountJourney(view, b);
  }

  function docSeq(b) {
    var t = titlesOf(b.id);
    var seq = [{ key: 'intro', title: 'Master Introduction' }];
    for (var i = 1; i <= b.chapters; i++) {
      var ch = t.chapters[i - 1];
      seq.push({ key: String(i), title: window.POP.unit(b.id) + ' ' + i + (ch ? ' — ' + ch.chapterTitle : '') });
    }
    seq.push({ key: 'review', title: 'The Final Masterclass Review' });
    return seq;
  }

  function renderDoc(bookId, docKey) {
    var b = getBook(bookId);
    var content = window.POP.content[bookId];
    if (!b || !content) return renderHome();
    var seq = docSeq(b);
    var idx = seq.findIndex(function (s) { return s.key === docKey; });
    if (idx < 0) return renderJourney(bookId);
    var opts = {
      backLabel: b.name,
      done: !!progress()[bookId + ':' + docKey],
      prev: idx > 0 ? seq[idx - 1] : null,
      next: idx < seq.length - 1 ? seq[idx + 1] : null
    };
    var data = docKey === 'intro' ? content.intro
      : docKey === 'review' ? content.review
      : content.chapters[parseInt(docKey, 10) - 1];
    if (!data) return renderJourney(bookId);
    var html;
    if (docKey === 'intro') html = POPRender.intro(data, opts);
    else if (docKey === 'review') html = POPRender.review(data, opts);
    else html = POPRender.chapter(data, opts);
    view.innerHTML = html;
    view.setAttribute('data-book', bookId);
    view.setAttribute('data-doc', docKey);
    view.setAttribute('data-testament', b.testament || 'OT');
    view.setAttribute('data-view', 'doc');
    lsSet('popword-last', JSON.stringify({ book: bookId, key: docKey, title: seq[idx].title, t: Date.now() }));
    if (window.POPNav) POPNav.mountDoc(view, b, docKey);
    /* the next study is fetched quietly so "Continue" opens at once */
    if (opts.next) POPLoad.prefetch(bookId, opts.next.key);
  }

  /* ── Reveal on scroll ─────────────────────────────────────── */
  var observer = null;
  function observeReveals() {
    if (observer) observer.disconnect();
    observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('seen'); observer.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px 8% 0px', threshold: 0 });   // any sliver counts: a very long section never shows 6% of itself
    view.querySelectorAll('.reveal').forEach(function (el) { observer.observe(el); });
  }

  /* ── Lexicon panel ────────────────────────────────────────── */
  /* The panel opens at once; the word's lexicon shard, its family and its concordance
     are loaded first (a few small files), then the entry is drawn. */
  var lexToken = 0;
  function openLexicon(strongsId, ctx) {
    var token = ++lexToken;
    var ids = POPLoad.idsOf(strongsId);
    var ready = ids.every(function (k) { return window.POP.lex[k]; }) && window.POP_FAMILIES &&
      POPRender.familiesOf(ids).every(function (k) { return window.POP.lex[k]; });
    if (!ready) lexBody.innerHTML = '<div class="lex-loading"><span class="quill"></span>Opening the lexicon…</div>';
    lexBody.scrollTop = 0;
    lexPanel.classList.add('open');
    lexScrim.classList.add('open');
    lexPanel.setAttribute('aria-hidden', 'false');
    lexPanel.removeAttribute('data-ready');
    if (window.POPSound) POPSound.tick();
    var need = ctx && ctx.book && ctx.ch ? POPLoad.doc(ctx.book, String(ctx.ch)).catch(function () {}) : Promise.resolve();
    Promise.all([POPLoad.word(ids.length ? ids : [strongsId]), need]).then(function () {
      if (token !== lexToken) return;
      lexBody.innerHTML = POPRender.lexEntry(strongsId, ctx);
      lexBody.scrollTop = 0;
      lexPanel.setAttribute('data-ready', '1');
    }, function (e) {
      if (token !== lexToken) return;
      lexBody.innerHTML = '<div class="lex-loading err">' + (e && e.offline || navigator.onLine === false
        ? 'You’re offline, and this word isn’t saved yet. Reconnect and tap it again.'
        : 'The lexicon didn’t load. Please tap the word again.') + '</div>';
      lexPanel.setAttribute('data-ready', '1');
    });
  }
  window.POPLexicon = { open: openLexicon, close: function () { closeLexicon(); } };
  function closeLexicon() {
    lexPanel.classList.remove('open');
    lexScrim.classList.remove('open');
    lexPanel.setAttribute('aria-hidden', 'true');
  }
  document.getElementById('lex-close').addEventListener('click', closeLexicon);
  lexScrim.addEventListener('click', closeLexicon);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeLexicon(); });

  /* Inside the panel: compare family words, open a reference, show the full concordance. */
  lexBody.addEventListener('click', function (e) {
    var t;
    if ((t = e.target.closest('[data-jump]'))) {
      e.preventDefault();
      closeLexicon();
      go(t.getAttribute('data-jump'));
      return;
    }
    if ((t = e.target.closest('[data-more]'))) {
      var c = t.closest('.ws-conc');
      if (c) c.classList.add('all');
      t.remove();
      return;
    }
    if ((t = e.target.closest('[data-strongs]'))) {
      var p = (t.getAttribute('data-ctx') || '').split('|');
      openLexicon(t.getAttribute('data-strongs'), p.length === 4 ? { book: p[0], ch: p[1], v: p[2], en: p[3] } : null);
    }
  });

  /* ── Delegated clicks ─────────────────────────────────────── */
  view.addEventListener('click', function (e) {
    var t;

    if ((t = e.target.closest('[data-strongs]'))) {
      e.stopPropagation();
      var vx = t.closest('[data-verse-x]');
      openLexicon(t.getAttribute('data-strongs'), vx ? {
        book: view.getAttribute('data-book'), ch: view.getAttribute('data-doc'),
        v: vx.getAttribute('data-verse-x'), en: t.getAttribute('data-en') || ''
      } : null);
      return;
    }
    if ((t = e.target.closest('.verse'))) {
      var v = t.getAttribute('data-verse');
      var x = view.querySelector('[data-verse-x="' + v + '"]');
      var isOpen = x.classList.contains('open');
      t.classList.toggle('open', !isOpen);
      x.classList.toggle('open', !isOpen);
      if (!isOpen && window.POPSound) POPSound.tick();
      return;
    }
    if ((t = e.target.closest('.book-card, .scroll-book.open')) && t.getAttribute('data-book')) {
      go('#/book/' + t.getAttribute('data-book'));
      return;
    }
    if ((t = e.target.closest('.station'))) {
      go('#/read/' + view.getAttribute('data-book') + '/' + t.getAttribute('data-doc'));
      return;
    }
    if ((t = e.target.closest('[data-goto]'))) {
      go('#/read/' + view.getAttribute('data-book') + '/' + t.getAttribute('data-goto'));
      return;
    }
    if ((t = e.target.closest('[data-retry]'))) { route(); return; }
    if ((t = e.target.closest('[data-nav]'))) {
      if (t.getAttribute('data-nav') === 'home') go('#/');
      else go('#/book/' + view.getAttribute('data-book'));
      return;
    }
    if ((t = e.target.closest('[data-complete]'))) {
      var key = view.getAttribute('data-book') + ':' + view.getAttribute('data-doc');
      var was = !!progress()[key];
      setProgress(key, !was);
      t.classList.toggle('done', !was);
      t.innerHTML = !was ? '<span class="btn-ico">' + icon('check') + '</span> Walked Out' : 'I Have Walked This Out';
      if (!was && window.POPSound) POPSound.chime();
      return;
    }
  });

  /* ── Static icon glyphs (rendered once from the offline icon set) ── */
  function icon(name) { return window.POPIcons ? POPIcons.get(name) : ''; }
  function setGlyph(id, name) { var el = document.getElementById(id); if (el) el.innerHTML = icon(name); }
  setGlyph('brand-mark', 'spark');
  setGlyph('btn-music', 'music');
  setGlyph('btn-sound', 'bell');
  setGlyph('btn-theme', 'contrast');
  setGlyph('lex-close', 'x');
  setGlyph('btn-search', 'search');
  var lexTitleEl = document.getElementById('lex-title');
  if (lexTitleEl) lexTitleEl.innerHTML = '<span class="lbl-ico">' + icon('glyph') + '</span> Lexicon';

  /* ── Top bar controls ─────────────────────────────────────── */
  document.getElementById('brand').addEventListener('click', function () { go('#/'); });
  document.getElementById('btn-theme').addEventListener('click', function () {
    theme = theme === 'dark' ? 'light' : 'dark';
    document.body.setAttribute('data-theme', theme);
    lsSet('popword-theme', theme);
  });
  document.getElementById('btn-font-plus').addEventListener('click', function () {
    fontScale = Math.min(1.35, fontScale + 0.07); applyFont();
  });
  document.getElementById('btn-font-minus').addEventListener('click', function () {
    fontScale = Math.max(0.8, fontScale - 0.07); applyFont();
  });
  var btnSound = document.getElementById('btn-sound');
  function paintSound() { btnSound.classList.toggle('off', !POPSound.isEnabled()); }
  btnSound.addEventListener('click', function () { POPSound.toggle(); paintSound(); });
  paintSound();

  document.getElementById('btn-music').addEventListener('click', function () { POPSongs.open(); });
  /* Browsers block audio until a user gesture — start the music (if the reader left it on) on
     the first tap or key, and keep trying until it is really sounding. */
  var GESTURES = ['pointerup', 'touchend', 'click', 'keydown'];
  function primeAudio(e) {
    if (e.target.closest && e.target.closest('#music-layer')) return;   // the panel's own buttons decide
    if (POPSongs.prime()) GESTURES.forEach(function (e) { window.removeEventListener(e, primeAudio); });
  }
  GESTURES.forEach(function (e) { window.addEventListener(e, primeAudio); });

  /* Touching or hovering a chapter on the journey page starts loading it before the tap lands. */
  function warm(e) {
    var t = e.target.closest && e.target.closest('.station[data-doc], [data-goto]');
    if (t && view.getAttribute('data-book')) POPLoad.prefetch(view.getAttribute('data-book'), t.getAttribute('data-doc') || t.getAttribute('data-goto'));
  }
  view.addEventListener('pointerover', warm, { passive: true });
  view.addEventListener('pointerdown', warm, { passive: true });

  window.addEventListener('hashchange', route);
  route();

  /* ── Installable, offline app ─────────────────────────────── */
  /* The service worker (sw.js) keeps the app and every page you open, so the site opens at
     once next time and works without a signal. It is never used from file://. */
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    var hadController = !!navigator.serviceWorker.controller;
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () { /* the site still works online */ });
    });
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (!hadController) { hadController = true; return; }   // first install: nothing to refresh
      toast('POP·WORD has been updated.', 'Refresh', function () { location.reload(); });
    });
  }
  function toast(msg, action, fn) {
    var t = document.getElementById('pop-toast');
    if (!t) { t = document.createElement('div'); t.id = 'pop-toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.innerHTML = '<span>' + msg + '</span>' + (action ? '<button class="btn-gold">' + action + '</button>' : '');
    if (action) t.querySelector('button').addEventListener('click', fn);
    requestAnimationFrame(function () { t.classList.add('show'); });
  }
})();
