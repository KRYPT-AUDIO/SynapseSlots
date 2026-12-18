/* Synapse Originals: sound effects made live with the Web Audio API (no audio files).
   Each game has its own key, scale and tone. Nothing plays until the visitor presses a button,
   and there is a mute button. The choice is kept in this browser. */
(function (root) {
  const KEY = "synapse-slots-originals-sound";

  function create(profile) {
    const p = Object.assign({ root: 220, scale: [0, 3, 5, 7, 10], wave: "triangle", decay: 0.35 }, profile || {});
    let ctx = null, master = null;
    let on = true;
    try { on = localStorage.getItem(KEY) !== "off"; } catch { /* default on */ }

    function ensure() {
      if (!on) return null;
      if (!ctx) {
        const AC = root.AudioContext || root.webkitAudioContext;
        if (!AC) return null;
        ctx = new AC();
        master = ctx.createGain();
        master.gain.value = 0.22;
        master.connect(ctx.destination);
      }
      if (ctx.state === "suspended") ctx.resume();
      return ctx;
    }
    const freq = step => {
      const n = p.scale.length;
      const octave = Math.floor(step / n);
      return p.root * Math.pow(2, (p.scale[((step % n) + n) % n] + 12 * octave) / 12);
    };
    function tone(f, at, dur, o = {}) {
      const c = ctx; if (!c) return;
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = o.wave || p.wave;
      osc.frequency.setValueAtTime(f, at);
      if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, at + dur);
      const peak = o.gain == null ? 0.5 : o.gain;
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(peak, at + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
      osc.connect(g); g.connect(master);
      osc.start(at); osc.stop(at + dur + 0.05);
    }
    function noise(at, dur, from, to, gain) {
      const c = ctx; if (!c) return;
      const len = Math.max(1, Math.floor(c.sampleRate * dur));
      const buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      const src = c.createBufferSource(); src.buffer = buf;
      const f = c.createBiquadFilter(); f.type = "bandpass"; f.Q.value = 1.2;
      f.frequency.setValueAtTime(from, at); f.frequency.exponentialRampToValueAtTime(to, at + dur);
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(gain, at + dur * 0.2);
      g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
      src.connect(f); f.connect(g); g.connect(master);
      src.start(at);
    }
    const arpeggio = (steps, gap, from, len) => steps.forEach((s, i) => tone(freq(s + from), ctx.currentTime + i * gap, len, { gain: 0.4 }));

    const effects = {
      click() { const t = ctx.currentTime; tone(freq(7), t, 0.06, { wave: "square", gain: 0.18 }); },
      spin() { const t = ctx.currentTime; noise(t, 0.55, 300, 2200, 0.5); tone(freq(-5), t, 0.3, { wave: "sine", to: freq(0), gain: 0.35 }); },
      stop(i) { const t = ctx.currentTime; tone(110 + i * 22, t, 0.12, { wave: "sine", to: 55, gain: 0.55 }); noise(t, 0.05, 1800, 900, 0.25); },
      expand() { const t = ctx.currentTime; tone(freq(0), t, 0.5, { wave: "sawtooth", to: freq(10), gain: 0.25 }); tone(freq(5), t + 0.1, 0.4, { gain: 0.3 }); },
      win(level) {
        const n = 3 + level * 2, t0 = ctx.currentTime;
        for (let i = 0; i < n; i++) tone(freq(4 + i), t0 + i * 0.085, p.decay + 0.15, { gain: 0.38 });
        if (level >= 2) tone(freq(4), t0 + n * 0.085, 0.7, { gain: 0.3 });
      },
      bigwin() {
        const t = ctx.currentTime;
        arpeggio([0, 2, 4, 5, 7, 9, 10, 12, 14], 0.1, 3, 0.5);
        [0, 2, 4].forEach(s => tone(freq(s + 12), t + 1, 1.3, { gain: 0.3 }));
      },
      bonus() {
        const t = ctx.currentTime;
        arpeggio([0, 1, 2, 3, 4, 5, 6, 7, 8, 10], 0.07, 2, 0.35);
        for (let i = 0; i < 6; i++) tone(freq(14 + (i % 3)), t + 0.7 + i * 0.06, 0.25, { wave: "sine", gain: 0.2 });
      },
      end() { arpeggio([7, 5, 3, 0], 0.14, 2, 0.45); }
    };

    return {
      get enabled() { return on; },
      toggle() {
        on = !on;
        try { localStorage.setItem(KEY, on ? "on" : "off"); } catch { /* not saved */ }
        if (on) { ensure(); if (ctx) effects.click(); } else if (ctx) ctx.suspend();
        return on;
      },
      play(name, arg) {
        if (!ensure()) return;
        try { effects[name](arg); } catch { /* sound is optional */ }
      },
      pause() { if (ctx && ctx.state === "running") ctx.suspend(); }
    };
  }
  root.SynapseSound = { create };
})(window);
