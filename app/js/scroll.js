/* POP-WORD — scroll effects.
   Home: the Old Testament scroll unrolls with the page (--reveal on .scroll-sheet).
   Old Testament reading (#view[data-testament="OT"]): sections unroll, verses ink in,
   a progress rod runs down the edge, and the page title drifts (parallax).
   New Testament pages are left as they are. Reduced motion turns it all off. */
window.POPScroll = (function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var raf = 0, onScroll = null, rod = null;

  function unmount() {
    if (onScroll) {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    }
    onScroll = null;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    if (rod) { rod.remove(); rod = null; }
  }

  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }

  function mount(view) {
    unmount();
    var scroller = view.querySelector('.ot-scroll');
    var sheet = scroller && scroller.querySelector('.scroll-sheet');
    var ot = view.getAttribute('data-testament') === 'OT';
    if (!sheet && !ot) return;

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
    if (reduce) {
      if (scroller) scroller.classList.add('unrolled');
      if (rod) rod.style.setProperty('--p', 1);
      return;
    }
    if (scroller) scroller.classList.add('rolling');
    var title = ot ? view.querySelector('.journey-head, .doc-title') : null;

    function frame() {
      raf = 0;
      var vh = window.innerHeight || 800;
      if (sheet) {
        var r = sheet.getBoundingClientRect();
        /* the parchment shows down to a line 88% of the way down the screen,
           never less than its first 14rem, and fully once its end is in view */
        var line = vh * 0.88 - r.top;
        var px = clamp(line, 224, r.height);
        if (r.bottom <= vh) px = r.height;
        scroller.style.setProperty('--reveal', px.toFixed(1) + 'px');
        scroller.classList.toggle('unrolled', px >= r.height - 1);
      }
      if (rod) {
        var max = document.documentElement.scrollHeight - vh;
        rod.style.setProperty('--p', max > 0 ? clamp(window.scrollY / max, 0, 1).toFixed(4) : 1);
      }
      if (title) {
        var y = window.scrollY;
        title.style.setProperty('--py', Math.min(y * 0.22, 90).toFixed(1) + 'px');
        title.style.setProperty('--pf', clamp(1 - y / 520, 0.25, 1).toFixed(3));
      }
    }
    onScroll = function () { if (!raf) raf = requestAnimationFrame(frame); };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    frame();
  }

  return { mount: mount, unmount: unmount, reduced: reduce };
})();
