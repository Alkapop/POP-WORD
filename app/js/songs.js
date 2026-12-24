/* POP-WORD music — the reader's choice of what plays while they read: the built-in flute track
   (js/music.js) or their own song files. Songs are chosen with the phone's file picker, kept
   on the phone in IndexedDB and played by one audio element. Nothing is ever uploaded.
   The panel opens over the page (#/music), so the phone's Back button closes it. */
window.POPSongs = (function () {
  function lsGet(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* session-only */ } }
  var ico = function (n) { return window.POPIcons.get(n); };
  var EXT = /\.(mp3|m4a|m4b|aac|ogg|oga|opus|wav|flac|weba|webm|mp4)$/i;

  var on = lsGet('popword-music', 'off') === 'on';
  var source = lsGet('popword-music-source', 'built-in') === 'songs' ? 'songs' : 'built-in';   // 'score', saved before, reads as built-in
  var repeatOne = lsGet('popword-songs-repeat', 'all') === 'one';
  var shuffle = lsGet('popword-songs-shuffle', '0') === '1';
  var volume = parseFloat(lsGet('popword-songs-volume', '0.8'));
  if (!(volume >= 0 && volume <= 1)) volume = 0.8;

  var list = [];            // {id, name, size, blob, temp}
  var loaded = false;       // the stored songs have been read
  var blocked = false;      // this browser will not keep them
  var audio = null, url = '', current = null, heard = false, errors = 0, tempId = 0;
  var played = [];          // for 'previous' while shuffling
  var note = '';            // a plain message shown in the panel

  /* ── Storage ──────────────────────────────────────────────── */
  var dbp = null;
  function db() {
    if (dbp) return dbp;
    dbp = new Promise(function (resolve, reject) {
      var q = window.indexedDB.open('popword-songs', 1);
      q.onupgradeneeded = function () { q.result.createObjectStore('songs', { keyPath: 'id', autoIncrement: true }); };
      q.onsuccess = function () { resolve(q.result); };
      q.onerror = function () { reject(q.error); };
    });
    return dbp;
  }
  function store(mode, fn) {
    return db().then(function (d) {
      return new Promise(function (resolve, reject) {
        var t = d.transaction('songs', mode), q = fn(t.objectStore('songs'));
        t.oncomplete = function () { resolve(q.result); };
        t.onerror = t.onabort = function () { reject(t.error); };
      });
    });
  }
  var ready = new Promise(function (resolve) {
    try { store('readonly', function (s) { return s.getAll(); }).then(resolve, function () { resolve(null); }); }
    catch (e) { resolve(null); }
  }).then(function (rows) {
    if (rows) list = rows.concat(list);
    else { blocked = true; note = 'This browser won’t let the page keep songs. You can still add them for this visit.'; }
    loaded = true;
    paint();
  });

  function find(id) { return list.filter(function (r) { return r.id === id; })[0] || null; }
  function indexOf(id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return i; return -1; }

  function add(files) {
    var bad = [], dup = 0, unsaved = 0, fresh = [];
    var chosen = Array.prototype.filter.call(files, function (f) {
      var music = /^audio\//.test(f.type) || EXT.test(f.name);
      if (!music) bad.push(f.name);
      return music;
    });
    note = chosen.length ? 'Adding…' : '';
    paint();
    var step = ready;
    chosen.forEach(function (f) {
      step = step.then(function () {
        var name = f.name.replace(/\.[^.]+$/, '') || f.name;
        if (list.some(function (r) { return r.name === name && r.size === f.size; })) { dup++; return; }
        var rec = { name: name, size: f.size, blob: f };
        var keep = function () { list.push(rec); fresh.push(rec); paint(); };
        var lose = function () { rec.id = --tempId; rec.temp = true; unsaved++; keep(); };
        try {
          return store('readwrite', function (s) { return s.add(rec); }).then(function (id) { rec.id = id; keep(); }, lose);
        } catch (e) { lose(); }
      });
    });
    return step.then(function () {
      var say = [];
      if (bad.length) say.push((bad.length === 1 ? '“' + bad[0] + '” isn’t' : bad.length + ' files aren’t') + ' music, so ' + (bad.length === 1 ? 'it was' : 'they were') + ' left out.');
      if (dup) say.push(dup === 1 ? 'One song was already here.' : dup + ' songs were already here.');
      if (unsaved) say.push((blocked ? 'This browser won’t let the page keep ' : 'There was no room on this phone to keep ') +
        (unsaved === 1 ? 'that song; it plays' : unsaved + ' of those songs; they play') + ' until you close the page.');
      note = say.join(' ');
      if (!fresh.length) { paint(); return; }
      /* ask the browser not to clear them when space runs low */
      try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { /* optional */ }
      var idle = !(audio && !audio.paused);
      setSource('songs');
      if (idle) { load(fresh[0]); setOn(true); } else paint();
    });
  }

  function remove(id) {
    var i = indexOf(id);
    if (i < 0) return;
    var rec = list[i];
    list.splice(i, 1);
    if (!rec.temp) try { store('readwrite', function (s) { return s.delete(id); }).catch(function () {}); } catch (e) { /* gone at next load */ }
    if (current === id) {
      current = null;
      if (audio) { audio.pause(); audio.removeAttribute('src'); audio.load(); }
      if (url) { URL.revokeObjectURL(url); url = ''; }
      if (list.length && on && source === 'songs') { load(list[i % list.length]); playCurrent(); }
    }
    paint();
  }

  /* ── Playing ──────────────────────────────────────────────── */
  function player() {
    if (audio) return audio;
    audio = new Audio();
    audio.preload = 'auto';
    audio.volume = volume;
    audio.addEventListener('playing', function () { heard = true; errors = 0; paint(); });
    audio.addEventListener('pause', paint);
    audio.addEventListener('ended', function () { step(1, true); });
    audio.addEventListener('error', function () {
      var rec = find(current);
      if (!rec) return;
      note = '“' + rec.name + '” couldn’t be played. This phone may not support that kind of file.';
      if (++errors < list.length && on) step(1);
      else paint();
    });
    return audio;
  }
  function load(rec) {
    var a = player();
    if (url) URL.revokeObjectURL(url);
    url = URL.createObjectURL(rec.blob);
    a.src = url;
    current = rec.id;
    lsSet('popword-songs-last', String(rec.id));
    session(rec);
  }
  function playCurrent() {
    var rec = find(current) || find(+lsGet('popword-songs-last', '0')) || list[0];
    if (!rec) return;
    if (current !== rec.id) load(rec);
    var p = player().play();
    if (p) p.catch(function () { paint(); });   // the browser wants a tap first
  }
  function step(dir, auto) {
    if (!list.length) return;
    if (auto && repeatOne) { audio.currentTime = 0; playCurrent(); return; }
    var i = indexOf(current), n = list.length, next;
    if (shuffle && dir < 0 && played.length) next = find(played.pop());
    if (!next && shuffle && n > 1) {
      var j = Math.floor(Math.random() * (n - 1));
      next = list[j >= i && i >= 0 ? j + 1 : j];
      if (dir > 0 && current != null) played.push(current);
    }
    if (!next) next = list[((i < 0 ? 0 : i + dir) + n) % n];
    load(next);
    if (on) playCurrent();
    paint();
  }

  function setOn(v) {
    on = !!v;
    lsSet('popword-music', on ? 'on' : 'off');
    if (on && source === 'built-in') {
      if (audio) audio.pause();
      window.POPMusic.play();
    } else {
      window.POPMusic.stop();
      if (on) playCurrent();
      else if (audio) audio.pause();
    }
    paint();
  }
  function setSource(s) {
    if (s === source) return;
    source = s;
    lsSet('popword-music-source', s);
    setOn(on);
  }

  /* Audio may only start from a tap or key. Returns true once there is nothing left to start. */
  function sounding() {
    if (!on) return true;
    if (source === 'built-in') return window.POPMusic.sounding();
    return loaded && (!list.length || heard);
  }
  function prime() {
    if (sounding()) return true;
    if (source === 'built-in') window.POPMusic.play();
    else if (loaded) playCurrent();
    return sounding();
  }

  /* lock-screen and headset controls, where the phone has them */
  function session(rec) {
    var ms = navigator.mediaSession;
    if (!ms || !window.MediaMetadata) return;
    ms.metadata = new window.MediaMetadata({ title: rec.name, artist: 'POP·WORD', artwork: [{ src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' }] });
    [['play', function () { setOn(true); }], ['pause', function () { setOn(false); }],
      ['nexttrack', function () { step(1); }], ['previoustrack', function () { step(-1); }]].forEach(function (h) {
      try { ms.setActionHandler(h[0], h[1]); } catch (e) { /* not on this phone */ }
    });
  }

  /* ── The panel ────────────────────────────────────────────── */
  var layer = null, lastFocus = null, listSig = '';
  function canSetVolume() {
    var a = new Audio();
    try { a.volume = 0.5; } catch (e) { return false; }
    return a.volume === 0.5;          // iPhones ignore volume set by a page
  }
  function btn(cls, act, icon, label) {
    return '<button class="' + cls + '" data-mu="' + act + '" title="' + label + '" aria-label="' + label + '">' + ico(icon) + '</button>';
  }
  function build() {
    if (layer) return;
    layer = document.createElement('div');
    layer.id = 'music-layer';
    layer.innerHTML = '<div class="gt-scrim" data-mu="close"></div>' +
      '<div class="gt-sheet" role="dialog" aria-modal="true" aria-labelledby="mu-title">' +
      '<div class="gt-grip" aria-hidden="true"></div>' +
      '<div class="gt-head"><h2 id="mu-title">Music</h2>' + btn('gt-close', 'close', 'x', 'Close') + '</div>' +
      '<div class="gt-body">' +
      '<button class="mu-power" data-mu="power" role="switch"><span>Music while you read</span><span class="mu-state"></span></button>' +
      '<div class="mu-sources" role="group" aria-label="What plays">' +
      '<button data-mu="built-in">' + window.POPMusic.name + '</button><button data-mu="songs">My songs</button></div>' +
      '<p class="gt-hint mu-about">A quiet flute instrumental, made on your phone as you read. No files and no streaming.</p>' +
      '<div class="mu-songs">' +
      '<p class="mu-now" aria-live="polite"></p>' +
      '<div class="mu-transport">' + btn('mu-btn', 'shuffle', 'shuffle', 'Shuffle') + btn('mu-btn', 'prev', 'skipBack', 'Previous song') +
      btn('mu-btn mu-play', 'play', 'play', 'Play') + btn('mu-btn', 'next', 'skipNext', 'Next song') + btn('mu-btn', 'repeat', 'repeat', 'Repeat') + '</div>' +
      (canSetVolume() ? '<label class="mu-volume">' + ico('volume') + '<input type="range" min="0" max="1" step="0.05" aria-label="Song volume"></label>' : '') +
      '<ol class="mu-list"></ol>' +
      '<button class="btn-gold mu-add" data-mu="add">' + ico('plus') + ' Add songs</button>' +
      '<input class="mu-file" type="file" accept="audio/*,.mp3,.m4a,.aac,.ogg,.opus,.wav,.flac" multiple hidden>' +
      '<p class="mu-note" role="status"></p>' +
      '<p class="mu-fine">Pick songs or instrumentals saved on your phone. They stay on your phone: nothing is uploaded. Streaming apps such as Spotify or Apple Music can’t be opened from here.</p>' +
      '</div></div></div>';
    document.body.appendChild(layer);

    var file = layer.querySelector('.mu-file');
    var range = layer.querySelector('.mu-volume input');
    if (range) {
      range.value = volume;
      range.addEventListener('input', function () {
        volume = +range.value;
        if (audio) audio.volume = volume;
        lsSet('popword-songs-volume', String(volume));
      });
    }
    file.addEventListener('change', function () { add(file.files).then(function () { file.value = ''; }); });
    layer.addEventListener('click', function (e) {
      var t = e.target.closest('[data-mu]');
      if (!t) return;
      var act = t.getAttribute('data-mu'), id = +t.getAttribute('data-id');
      if (act === 'close') close();
      else if (act === 'power') setOn(!on);
      else if (act === 'built-in' || act === 'songs') setSource(act);
      else if (act === 'add') file.click();
      else if (act === 'play') setOn(!(on && audio && !audio.paused));
      else if (act === 'prev') step(-1);
      else if (act === 'next') step(1);
      else if (act === 'shuffle') { shuffle = !shuffle; played = []; lsSet('popword-songs-shuffle', shuffle ? '1' : '0'); paint(); }
      else if (act === 'repeat') { repeatOne = !repeatOne; lsSet('popword-songs-repeat', repeatOne ? 'one' : 'all'); paint(); }
      else if (act === 'pick') { errors = 0; note = ''; load(find(id)); setOn(true); }
      else if (act === 'remove') { remove(id); layer.querySelector('.mu-add').focus(); }
    });
    window.POPNav.sheetKeys(layer, close);
  }

  function label(el, text, icon) {
    el.title = text;
    el.setAttribute('aria-label', text);
    if (el.getAttribute('data-icon') !== icon) { el.innerHTML = ico(icon); el.setAttribute('data-icon', icon); }
  }
  function paint() {
    var button = document.getElementById('btn-music');
    if (button) button.classList.toggle('off', !(on && (source === 'built-in' || !loaded || list.length)));
    var playing = !!(on && source === 'songs' && audio && !audio.paused);
    var ms = navigator.mediaSession;
    if (ms) ms.playbackState = playing ? 'playing' : (current != null ? 'paused' : 'none');
    if (!layer) return;
    var q = function (s) { return layer.querySelector(s); };
    q('.mu-power').setAttribute('aria-checked', on ? 'true' : 'false');
    q('.mu-state').textContent = on ? 'On' : 'Off';
    ['built-in', 'songs'].forEach(function (s) { q('.mu-sources [data-mu="' + s + '"]').setAttribute('aria-pressed', source === s ? 'true' : 'false'); });
    q('.mu-about').hidden = source !== 'built-in';
    q('.mu-songs').hidden = source !== 'songs';
    label(q('.mu-play'), playing ? 'Pause' : 'Play', playing ? 'pause' : 'play');
    label(q('[data-mu="repeat"]'), repeatOne ? 'Repeating this song' : 'Repeating all songs', repeatOne ? 'repeatOne' : 'repeat');
    q('[data-mu="repeat"]').setAttribute('aria-pressed', repeatOne ? 'true' : 'false');
    q('[data-mu="shuffle"]').setAttribute('aria-pressed', shuffle ? 'true' : 'false');
    var rec = find(current);
    q('.mu-transport').hidden = !list.length;
    if (q('.mu-volume')) q('.mu-volume').hidden = !list.length;
    q('.mu-now').textContent = rec ? rec.name : (list.length ? 'Choose a song' : (loaded ? 'No songs yet' : 'Opening your songs…'));
    q('.mu-note').textContent = note;
    /* the list is redrawn only when songs come or go, so focus stays put */
    var sig = list.map(function (r) { return r.id; }).join();
    if (sig !== listSig) {
      listSig = sig;
      var esc = window.POPRender.esc;
      q('.mu-list').innerHTML = list.map(function (r) {
        return '<li><button class="mu-track" data-mu="pick" data-id="' + r.id + '">' + esc(r.name) + '</button>' +
          '<button class="mu-del" data-mu="remove" data-id="' + r.id + '" title="Remove" aria-label="Remove ' + esc(r.name) + '">' + ico('x') + '</button></li>';
      }).join('');
    }
    Array.prototype.forEach.call(layer.querySelectorAll('.mu-track'), function (t) {
      if (+t.getAttribute('data-id') === current) t.setAttribute('aria-current', 'true');
      else t.removeAttribute('aria-current');
    });
  }

  function show() {
    build();
    var was = layer.classList.contains('open');
    layer.classList.add('open');
    document.documentElement.classList.add('music-open');
    paint();
    if (!was) {
      lastFocus = document.activeElement;
      setTimeout(function () { if (!layer.contains(document.activeElement)) layer.querySelector('.gt-close').focus({ preventScroll: true }); }, 60);
    }
  }
  function hide() {
    if (!isOpen()) return;
    layer.classList.remove('open');
    document.documentElement.classList.remove('music-open');
    if (lastFocus && lastFocus.focus && document.body.contains(lastFocus)) try { lastFocus.focus({ preventScroll: true }); } catch (e) { /* gone */ }
  }
  function isOpen() { return !!(layer && layer.classList.contains('open')); }
  function close() { if (window.POPOverlay) window.POPOverlay.close(); else hide(); }
  /* opened by a tap: show at once, then record it in history */
  function open() {
    show();
    if (window.POPOverlay) window.POPOverlay.pushed('#/music');
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && isOpen() && !layer.contains(e.target)) { e.preventDefault(); close(); }
  });

  paint();

  return {
    open: open, show: show, hide: hide, isOpen: isOpen, prime: prime, ready: ready,
    state: function () {
      return { on: on, source: source, count: list.length, current: find(current) && find(current).name, playing: !!(audio && !audio.paused), shuffle: shuffle, repeatOne: repeatOne };
    }
  };
})();
