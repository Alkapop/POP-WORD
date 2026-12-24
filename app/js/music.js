/* POP-WORD background music — an original instrumental made entirely in WebAudio: a slow warm
   pad under a flute melody written for this app. No audio files, no streaming, nothing
   copyrighted: it runs fully offline and never repeats exactly.

   Character: reverent and calm — the pad breathes underneath a sparse, breathy flute that
   drifts through a gentle chord progression, bathed in synthesized reverb. Low volume by
   design, meant to sit under reading, not over it. */
window.POPMusic = (function () {
  var ctx = null, master = null, verb = null, noise = null, running = false;
  var timers = [];
  var step = 0;
  var melodyAt = 0;                  // where the melody was last, so each bar moves on from it
  var BAR = 7.5;                     // seconds — slow and unhurried
  var NAME = 'Psalm 42 · flute, original';

  // A slow, hymn-like progression (frequencies, A-based just-ish major).
  // Each chord has its pad voicing, and the melody notes (indexes into MELODY) that suit it.
  var A = 55; // low A
  function n(semi) { return A * Math.pow(2, semi / 12); }
  // Progression in D major feel: D  A/C#  Bm  G   (I  V  vi  IV) — warm, resolved.
  var prog = [
    { pad: [n(5), n(9), n(12), n(17)], tones: [0, 2, 3, 5] },   // D: D F# A
    { pad: [n(4), n(9), n(12), n(16)], tones: [1, 3] },          // A/C#: E A
    { pad: [n(2), n(9), n(14), n(17)], tones: [0, 2, 4] },       // Bm: D F# B
    { pad: [n(10), n(14), n(17), n(21)], tones: [0, 4, 5] }      // G: D B D
  ];
  // The flute's notes: D major pentatonic (D E F# A B), from D4 up to D5.
  var MELODY = [n(29), n(31), n(33), n(36), n(38), n(41)];

  function makeReverb() {
    var len = ctx.sampleRate * 3.2;
    var buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (var ch = 0; ch < 2; ch++) {
      var d = buf.getChannelData(ch);
      for (var i = 0; i < len; i++) {
        var t = i / len;
        // exponential decay noise → smooth hall tail
        d[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, 2.6);
      }
    }
    var c = ctx.createConvolver();
    c.buffer = buf;
    return c;
  }

  function ensure() {
    if (ctx) return true;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.0001;
    verb = makeReverb();
    var verbGain = ctx.createGain();
    verbGain.gain.value = 0.85;
    verb.connect(verbGain);
    verbGain.connect(master);
    master.connect(ctx.destination);
    noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);   // the breath of the flute
    var nd = noise.getChannelData(0);
    for (var i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    POPMusic._verb = verb;
    return true;
  }

  // A soft pad voice: detuned sines through a slow lowpass swell.
  function pad(freqs, dur) {
    var t0 = ctx.currentTime;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(0.05, t0 + dur * 0.4);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    var lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(500, t0);
    lp.frequency.linearRampToValueAtTime(1400, t0 + dur * 0.5);
    lp.frequency.linearRampToValueAtTime(600, t0 + dur);
    lp.connect(g);
    g.connect(master);
    g.connect(verb);
    freqs.forEach(function (f, i) {
      [0, 1].forEach(function (d) {
        var o = ctx.createOscillator();
        o.type = 'sine';
        o.frequency.value = f * (d ? 1.004 : 0.997);
        var og = ctx.createGain();
        og.gain.value = 0.5 / freqs.length;
        o.connect(og); og.connect(lp);
        o.start(t0); o.stop(t0 + dur + 0.1);
      });
    });
  }

  // A flute-like voice: a soft sine with a little second harmonic, slow vibrato, and a breath of
  // band-passed noise at the start. It fades in and out, so notes do not click.
  function flute(freq, when, dur, vel) {
    var t0 = ctx.currentTime + when, end = t0 + dur;
    var peak = 0.1 * (vel || 1);
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(peak, t0 + 0.22);
    g.gain.setValueAtTime(peak, Math.max(t0 + 0.23, end - 0.35));
    g.gain.exponentialRampToValueAtTime(0.0001, end + 0.45);
    g.connect(master);
    g.connect(verb);

    var tone = ctx.createOscillator();
    tone.type = 'sine';
    tone.frequency.value = freq;
    var vib = ctx.createOscillator();
    vib.frequency.value = 5.2;
    var vibDepth = ctx.createGain();
    vibDepth.gain.value = freq * 0.006;
    vib.connect(vibDepth);
    vibDepth.connect(tone.frequency);
    tone.connect(g);

    var air = ctx.createOscillator();
    air.type = 'sine';
    air.frequency.value = freq * 2;
    var airGain = ctx.createGain();
    airGain.gain.value = 0.12;
    air.connect(airGain);
    airGain.connect(g);

    var breath = ctx.createBufferSource();
    breath.buffer = noise;
    var band = ctx.createBiquadFilter();
    band.type = 'bandpass';
    band.frequency.value = freq * 3;
    band.Q.value = 1.5;
    var breathGain = ctx.createGain();
    breathGain.gain.setValueAtTime(0.0001, t0);
    breathGain.gain.exponentialRampToValueAtTime(0.02, t0 + 0.1);
    breathGain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.6);
    breath.connect(band);
    band.connect(breathGain);
    breathGain.connect(g);

    var stopAt = end + 0.5;
    [tone, vib, air, breath].forEach(function (s) { s.start(t0); s.stop(stopAt); });
  }

  // A bell-like note for the low root: two partials with fast attack, long decay.
  function pluck(freq, when, vel) {
    var t0 = ctx.currentTime + when;
    [1, 2.01].forEach(function (mult, idx) {
      var o = ctx.createOscillator();
      o.type = idx === 0 ? 'triangle' : 'sine';
      o.frequency.value = freq * mult;
      var g = ctx.createGain();
      var peak = (idx === 0 ? 0.10 : 0.035) * (vel || 1);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(peak, t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 2.6);
      o.connect(g); g.connect(master); g.connect(verb);
      o.start(t0); o.stop(t0 + 2.7);
    });
  }

  // One bar of melody: three or four flute notes, moving mostly by step, with a chord tone now and then.
  function phrase(chord) {
    var count = 3 + Math.floor(Math.random() * 2);
    var slot = (BAR - 0.8) / count;
    for (var k = 0; k < count; k++) {
      var idx;
      if (Math.random() < 0.3) idx = chord.tones[Math.floor(Math.random() * chord.tones.length)];
      else idx = Math.min(MELODY.length - 1, Math.max(0, melodyAt + (Math.random() < 0.5 ? -1 : 1)));
      melodyAt = idx;
      var last = k === count - 1;
      flute(MELODY[idx], 0.4 + k * slot, slot * (last ? 1.3 : 0.92), 0.9 + 0.2 * Math.random());
    }
  }

  // One bar: lay the pad, sing the melody over the chord, and now and then a low root for warmth.
  function bar() {
    if (!running) return;
    var chord = prog[step % prog.length];
    pad(chord.pad, BAR);
    phrase(chord);
    if (step % 2 === 0) pluck(chord.pad[0] / 2, 0.05, 0.5);
    step++;
    timers = [setTimeout(bar, BAR * 1000)];
  }

  function start() {
    if (!ensure()) return;
    if (ctx.state === 'suspended') ctx.resume();   // also on a later tap, if the first did not count
    if (running) return;
    running = true;
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setValueAtTime(Math.max(master.gain.value, 0.0001), ctx.currentTime);
    master.gain.exponentialRampToValueAtTime(0.5, ctx.currentTime + 3.5); // gentle fade-in
    bar();
  }

  function stop() {
    if (!running) return;
    running = false;
    timers.forEach(clearTimeout); timers = [];
    if (master && ctx) {
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
      master.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 2.0);
    }
  }

  /* whether it is on or off is the reader's choice, kept by js/songs.js */
  return {
    name: NAME,
    play: start,
    stop: stop,
    sounding: function () { return !!(running && ctx && ctx.state === 'running'); }
  };
})();
