/* POP-WORD — on-demand data loader.
   The site no longer downloads every book up front. Each page asks for what it needs:
   one study document, a few lexicon shards, a book's verses for search. Files are added
   as <script> tags (this works from file:// as well as https), each URL is fetched once,
   and its ?v= version comes from the catalog so cached copies are always current. */
window.POPLoad = (function () {
  var cache = {};          // url → Promise
  var base = 'data/';

  function cat() { return window.POP && window.POP.catalog; }

  function script(path, ver) {
    var url = base + path + (ver ? '?v=' + ver : '');
    if (cache[url]) return cache[url];
    var p = new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = url;
      s.async = true;
      var t = setTimeout(function () { fail('timeout'); }, 30000);
      function done() { clearTimeout(t); resolve(url); }
      function fail(why) {
        clearTimeout(t);
        delete cache[url];             // let a later Retry try again
        if (s.parentNode) s.parentNode.removeChild(s);
        var e = new Error('Could not load ' + url + (why ? ' (' + why + ')' : ''));
        e.offline = typeof navigator !== 'undefined' && navigator.onLine === false;
        reject(e);
      }
      s.onload = done;
      s.onerror = function () { fail(''); };
      document.head.appendChild(s);
    });
    cache[url] = p;
    return p;
  }

  function idsOf(s) { return String(s || '').toUpperCase().match(/[HG]\d+/g) || []; }
  function shardOf(id) { return id.charAt(0) + Math.floor(parseInt(id.slice(1), 10) / 500); }

  function bookCat(id) { var c = cat(); return c && c.books[id]; }
  function docVer(book, key) {
    var b = bookCat(book);
    if (!b) return null;
    for (var i = 0; i < b.docs.length; i++) if (b.docs[i][0] === key) return b.docs[i][1];
    return null;
  }
  function hasDoc(book, key) {
    var c = window.POP.content[book];
    if (!c) return false;
    if (key === 'intro') return !!c.intro;
    if (key === 'review') return !!c.review;
    return !!c.chapters[parseInt(key, 10) - 1];
  }

  /* one study document: 'intro', 'review' or '1'…'N' */
  function doc(book, key) {
    if (hasDoc(book, key)) return Promise.resolve();
    var v = docVer(book, key);
    if (!v) return Promise.reject(new Error('No such document: ' + book + ' ' + key));
    return script('books/' + book + '/' + key + '.js', v);
  }

  /* lexicon entries (and optionally their concordance) for a list of Strong's ids */
  function shards(kind, ids) {
    var c = cat(), need = {};
    idsOf(ids.join(' ')).forEach(function (id) {
      var s = shardOf(id);
      if (c && c[kind][s]) need[s] = c[kind][s];
    });
    return Promise.all(Object.keys(need).map(function (s) { return script((kind === 'lex' ? 'lexicon/' : 'conc/') + s + '.js', need[s]); }));
  }
  function lex(ids) { return shards('lex', ids); }
  function conc(ids) { return shards('conc', ids); }

  function families() {
    if (window.POP_FAMILIES) return Promise.resolve();
    var c = cat();
    return script('word-families.js', c && c.families);
  }

  /* everything the lexicon panel needs for one word: its entry, its family members'
     entries, and where it is tagged across the site */
  function word(ids) {
    return families().then(function () {
      var all = idsOf(ids.join(' '));
      var fam = window.POPRender && POPRender.familiesOf ? POPRender.familiesOf(all) : [];
      return Promise.all([lex(all.concat(fam)), conc(all)]);
    });
  }

  function words() {
    if (window.POP.search.words) return Promise.resolve();
    var c = cat();
    return script('search/words.js', c && c.words && c.words[0]);
  }
  function verses(book) {
    if (window.POP.search['verses:' + book]) return Promise.resolve();
    var b = bookCat(book);
    return b ? script('search/verses/' + book + '.js', b.verses[0]) : Promise.resolve();
  }
  function notes(book) {
    if (window.POP.search['notes:' + book]) return Promise.resolve();
    var b = bookCat(book);
    return b ? script('search/notes/' + book + '.js', b.notes[0]) : Promise.resolve();
  }

  /* quiet background fetch (next chapter etc.) — never shows an error */
  function prefetch(book, key) {
    if (!book || !key || hasDoc(book, key) || !docVer(book, key)) return;
    var run = function () { doc(book, key).catch(function () {}); };
    if (window.requestIdleCallback) requestIdleCallback(run, { timeout: 2500 }); else setTimeout(run, 600);
  }

  /* every file a book needs, for "Save this book for offline" */
  function bookUrls(book) {
    var b = bookCat(book), c = cat();
    if (!b) return [];
    var urls = b.docs.map(function (d) { return base + 'books/' + book + '/' + d[0] + '.js?v=' + d[1]; });
    urls.push(base + 'search/verses/' + book + '.js?v=' + b.verses[0]);
    urls.push(base + 'word-families.js?v=' + c.families);
    return urls;
  }
  function url(path, ver) { return base + path + (ver ? '?v=' + ver : ''); }

  return {
    script: script, doc: doc, hasDoc: hasDoc, lex: lex, conc: conc, word: word, families: families,
    words: words, verses: verses, notes: notes, prefetch: prefetch, bookUrls: bookUrls, url: url,
    shardOf: shardOf, idsOf: idsOf
  };
})();
