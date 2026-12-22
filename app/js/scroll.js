/* POP-WORD — scroll effects.
   Home: the Old Testament scroll. Two rolls of parchment are held by position: sticky, so they
   part as the reader reaches the scroll, ride the top and bottom of the screen, and meet again
   at its end. This file only turns them: the roll that has taken up more parchment grows fatter.
   Old Testament reading: the page unrolls from the middle when it opens and rolls shut when the
   reader leaves; a progress rod runs down the edge and the title drifts (parallax).
   New Testament pages are left as they are. Reduced motion turns it all off. */
window.POPScroll = (function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var raf = 0, onScroll = null, rod = null, seen = null;
  var cover = null, coverTimer = 0, opening = false;

  /* one roll: a wooden rod with gold knobs, parchment wound round it */
  function roll() {
    return '<div class="roll"><span class="roll-rod"></span><span class="roll-paper"></span>' +
      '<span class="knob"></span><span class="knob"></span></div>';
  }

  function unmount() {
    if (onScroll) {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    }
    onScroll = null;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    if (seen) { seen.disconnect(); seen = null; }
    if (rod) { rod.remove(); rod = null; }
  }

  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }

  /* the seals break a little before their section comes on screen, so nothing is blank */
  function watchSections(scroller) {
    var secs = scroller.querySelectorAll('.scroll-sec');
    if (reduce || !window.IntersectionObserver) {
      Array.prototype.forEach.call(secs, function (s) { s.classList.add('seen'); });
      return;
    }
    seen = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('seen'); seen.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px 30% 0px', threshold: 0 });
    Array.prototype.forEach.call(secs, function (s) { seen.observe(s); });
  }

  function mount(view) {
    unmount();
    var scroller = view.querySelector('.ot-scroll');
    var ot = view.getAttribute('data-testament') === 'OT';
    if (!scroller && !ot) return;

    if (ot) {
      /* verses ink in one after another, in small waves */
      view.querySelectorAll('.scripture-frame .verse').forEach(function (v, i) {
        v.style.setProperty('--i', i % 14);
      });
      rod = document.createElement('div');
      rod.id = 'scroll-rod';
      rod.setAttribute('aria-hidden', 'true');
      rod.innerHTML = '<span class="rod-track"><span class="rod-fill"></span></span><span class="rod-knob"></span>';
      document.body.appendChild(rod);
    }
    if (scroller) watchSections(scroller);
    if (reduce) {
      if (scroller) scroller.classList.add('unrolled');
      if (rod) rod.style.setProperty('--p', 1);
      return;
    }
    var top = scroller && scroller.querySelector('.scroll-roll.top');
    var bot = scroller && scroller.querySelector('.scroll-roll.bottom');
    var bar = document.getElementById('topbar');
    if (scroller) scroller.classList.add('rolling');
    var title = ot ? view.querySelector('.journey-head, .doc-title') : null;
    var wasOpen = null;

    function turn(el, d, y) {
      el.style.setProperty('--d', d.toFixed(1) + 'px');
      el.style.setProperty('--turn', (-y).toFixed(1) + 'px');
      el.style.setProperty('--angle', (y * 0.6 % 360).toFixed(1) + 'deg');
    }

    function frame() {
      raf = 0;
      var vh = window.innerHeight || 800;
      var y = window.scrollY;
      if (scroller && scroller.offsetParent !== null) {
        var barH = bar ? bar.offsetHeight : 0;
        scroller.style.setProperty('--bar', barH + 'px');
        var r = scroller.getBoundingClientRect();
        var css = getComputedStyle(scroller);
        var min = parseFloat(css.getPropertyValue('--dmin')) || 26;
        var max = parseFloat(css.getPropertyValue('--dmax')) || 52;
        /* how much of the parchment has passed from the lower roll to the upper one */
        var run = r.height - (vh - barH);
        var p = run > 0 ? clamp((barH - r.top) / run, 0, 1) : 0;
        /* wound parchment: the roll's area, not its width, grows with the length taken up */
        var wound = max * max - min * min;
        turn(top, Math.sqrt(min * min + wound * p), y);
        turn(bot, Math.sqrt(min * min + wound * (1 - p)), y);
        var isOpen = r.top < vh * 0.6 && r.bottom > vh * 0.4;
        if (isOpen && wasOpen === false && window.POPSound) POPSound.rustle();
        wasOpen = isOpen;
      }
      if (rod) {
        var span = document.documentElement.scrollHeight - vh;
        rod.style.setProperty('--p', span > 0 ? clamp(y / span, 0, 1).toFixed(4) : 1);
      }
      if (title) {
        title.style.setProperty('--py', Math.min(y * 0.22, 90).toFixed(1) + 'px');
        title.style.setProperty('--pf', clamp(1 - y / 520, 0.25, 1).toFixed(3));
      }
    }
    onScroll = function () { if (!raf) raf = requestAnimationFrame(frame); };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    frame();
  }

  /* ── Unrolling a page ─────────────────────────────────────────
     Two halves of the screen, each edged with a roll, part from the middle (and later meet). */
  var SKIP = ['pointerdown', 'keydown', 'wheel', 'touchmove'];
  /* take the cover away; soft: let closed rolls fade instead of vanishing */
  function uncover(soft) {
    clearTimeout(coverTimer);
    opening = false;
    SKIP.forEach(function (e) { window.removeEventListener(e, skip, true); });
    var c = cover;
    cover = null;
    if (!c) return;
    if (soft !== true) { c.remove(); return; }
    c.classList.add('gone');
    setTimeout(function () { c.remove(); }, 300);
  }
  function skip() { uncover(); }
  function makeCover(open) {
    uncover();
    cover = document.createElement('div');
    cover.id = 'unroll';
    cover.setAttribute('aria-hidden', 'true');
    if (open) cover.className = 'opened';
    cover.innerHTML = '<div class="half top">' + roll() + '</div><div class="half bot">' + roll() + '</div>';
    document.body.appendChild(cover);
  }
  function move(open, ms) {
    cover.style.setProperty('--t', ms + 'ms');
    void cover.offsetHeight;                 // start from where it stands
    cover.classList.toggle('opened', open);
  }
  /* open the page that has just been drawn; ms: how long it takes */
  function openPage(ms) {
    if (reduce) { uncover(); return; }
    if (!cover || cover.classList.contains('opened')) makeCover(false);
    /* what is on screen is already written on the parchment as it unrolls */
    Array.prototype.forEach.call(document.querySelectorAll('#view .reveal'), function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) el.classList.add('now', 'seen');
    });
    move(true, ms);
    opening = true;
    SKIP.forEach(function (e) { window.addEventListener(e, skip, true); });
    coverTimer = setTimeout(skip, ms + 60);
  }
  /* roll the current page shut; returns how long to wait before drawing the next one */
  function closePage() {
    if (reduce) return 0;
    if (opening) uncover();
    makeCover(true);
    move(false, 300);
    return 320;
  }

  return { mount: mount, unmount: unmount, reduced: reduce, roll: roll, openPage: openPage, closePage: closePage, uncover: uncover };
})();
