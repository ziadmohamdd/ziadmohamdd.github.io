// Quiet generative ambience, made live with Web Audio (no audio files).
// Slow pad chords, a low drone, sparse soft bells, faint room tone,
// and soft key and mouse clicks while you use the computer.

const n = (midi) => 440 * Math.pow(2, (midi - 69) / 12);
const CHORDS = [
  [50, 57, 60, 64],   // D A C E
  [46, 53, 57, 62],   // Bb F A D
  [43, 50, 53, 57],   // G D F A
  [45, 52, 55, 60],   // A E G C
];
const BELLS = [74, 77, 79, 81, 84, 86]; // D minor pentatonic, high and soft
const LEVEL = 0.55;
const KEY = "zm-sound";

export function createAmbience() {
  let ctx, master, bus, verb, started = false;
  let muted = localStorage.getItem(KEY) === "off";
  const timers = [];

  function impulse(seconds) {
    const len = ctx.sampleRate * seconds, buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
    }
    return buf;
  }

  function osc(type, freq, detune = 0) {
    const o = ctx.createOscillator(); o.type = type; o.frequency.value = freq; o.detune.value = detune; return o;
  }

  function chord(notes) {
    const t = ctx.currentTime, life = 22;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(1, t + 6);
    g.gain.setValueAtTime(1, t + life - 8);
    g.gain.linearRampToValueAtTime(0, t + life);
    g.connect(bus);
    notes.forEach((m) => {
      [["sine", -6], ["triangle", 5]].forEach(([type, det]) => {
        const o = osc(type, n(m), det), v = ctx.createGain();
        v.gain.value = type === "sine" ? 0.032 : 0.012;
        o.connect(v).connect(g); o.start(t); o.stop(t + life + 0.1);
      });
    });
  }

  function bell() {
    const t = ctx.currentTime, f = n(BELLS[(Math.random() * BELLS.length) | 0]);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.03, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 4.5);
    const pan = ctx.createStereoPanner(); pan.pan.value = Math.random() * 1.2 - 0.6;
    g.connect(pan).connect(verb);
    const dry = ctx.createGain(); dry.gain.value = 0.25; pan.connect(dry).connect(master);
    [[f, 1], [f * 2.01, 0.25]].forEach(([fr, a]) => {
      const o = osc("sine", fr), v = ctx.createGain(); v.gain.value = a;
      o.connect(v).connect(g); o.start(t); o.stop(t + 4.6);
    });
  }

  function noiseBuffer(seconds) {
    const buf = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate), d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < d.length; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.5; }
    return buf;
  }

  function build() {
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -24; comp.ratio.value = 3;
    master = ctx.createGain(); master.gain.value = 0;
    master.connect(comp).connect(ctx.destination);

    verb = ctx.createConvolver(); verb.buffer = impulse(5);
    const wet = ctx.createGain(); wet.gain.value = 0.7;
    verb.connect(wet).connect(master);

    const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 900; lp.Q.value = 0.4;
    const lfo = osc("sine", 0.03), lfoAmt = ctx.createGain(); lfoAmt.gain.value = 350;
    lfo.connect(lfoAmt).connect(lp.frequency); lfo.start();
    bus = ctx.createGain(); bus.connect(lp);
    lp.connect(master); lp.connect(verb);

    // low drone with a slow swell
    const drone = osc("sine", n(38)), dg = ctx.createGain(); dg.gain.value = 0.05;
    const trem = osc("sine", 0.07), tremAmt = ctx.createGain(); tremAmt.gain.value = 0.02;
    trem.connect(tremAmt).connect(dg.gain); drone.connect(dg).connect(lp); drone.start(); trem.start();

    // room tone: the hum of a computer in a quiet room
    const hiss = ctx.createBufferSource(); hiss.buffer = noiseBuffer(4); hiss.loop = true;
    const hlp = ctx.createBiquadFilter(); hlp.type = "lowpass"; hlp.frequency.value = 380;
    const hg = ctx.createGain(); hg.gain.value = 0.05;
    hiss.connect(hlp).connect(hg).connect(master); hiss.start();

    let ci = 0;
    const nextChord = () => { chord(CHORDS[ci++ % CHORDS.length]); };
    nextChord();
    timers.push(setInterval(nextChord, 14000));
    const nextBell = () => { bell(); timers.push(setTimeout(nextBell, 3500 + Math.random() * 6500)); };
    timers.push(setTimeout(nextBell, 5000));

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) ctx.suspend(); else ctx.resume();
    });
  }

  function fade(to, seconds) {
    const t = ctx.currentTime;
    master.gain.cancelScheduledValues(t);
    master.gain.setValueAtTime(master.gain.value, t);
    master.gain.linearRampToValueAtTime(to, t + seconds);
  }

  // a soft click: keys and mouse buttons
  function tick(kind = "key") {
    if (!started || muted) return;
    const t = ctx.currentTime;
    const src = ctx.createBufferSource(); src.buffer = clickBuf;
    const bp = ctx.createBiquadFilter(); bp.type = "bandpass";
    bp.frequency.value = (kind === "key" ? 1800 : 2600) * (0.9 + Math.random() * 0.2); bp.Q.value = 1.2;
    const g = ctx.createGain(); g.gain.value = kind === "key" ? 0.22 : 0.16;
    src.connect(bp).connect(g).connect(master); src.start(t);
  }
  let clickBuf;

  return {
    get muted() { return muted; },
    get started() { return started; },
    start() {
      if (started) return;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC(); started = true;
      clickBuf = ctx.createBuffer(1, ctx.sampleRate * 0.03, ctx.sampleRate);
      const d = clickBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 4);
      build();
      if (!muted) fade(LEVEL, 6);
    },
    toggle() {
      muted = !muted;
      localStorage.setItem(KEY, muted ? "off" : "on");
      if (!started) { if (!muted) this.start(); return muted; }
      fade(muted ? 0 : LEVEL, muted ? 0.8 : 2.5);
      return muted;
    },
    tick,
  };
}
