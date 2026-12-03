/* =====================================================================
   THE DIVINE LOTUS GARDEN — original generative score
   ---------------------------------------------------------------------
   A soft instrumental soundscape synthesised live with the Web Audio API.
   No recordings, samples or third-party music: every note below was
   written for this invitation, so it is free to use.

   Instruments (all synthesised):
     • Tanpura   — a continuous Pa–Sa–Sa–Sa drone that ties every scene together
     • Bansuri   — breathy bamboo-flute phrases with meend (glides) and kan (grace notes)
     • Shehnai   — soft reed phrases for Bhaat and the Wedding
     • Ghanti    — temple bells, now and then
     • Tabla     — a restrained keherwa pulse, for Mehendi only
     • Strings   — a warm Sa–Pa pad under the Wedding and the closing blessings
     • Swarmandal— a gentle harp glide that carries one scene into the next

   Ragas: Bhupali (S R G P D) — bright and auspicious — and Yaman for the
   Wedding. Tonic (Sa) = D.

   API:  const score = LotusMusic.create(audioContext, { volume });
         score.start(sceneIndex);   score.setScene(i);   score.advance(untilTime);
         score.stop();              score.setVolume(v);
   advance() schedules notes ahead of time; call it regularly (≈ every 200 ms).
   ===================================================================== */
(() => {
  'use strict';

  const SA = 293.66; // D4 — flute register Sa
  const RATIO = { S: 1, r: 16 / 15, R: 9 / 8, g: 6 / 5, G: 5 / 4, m: 4 / 3, M: 45 / 32, P: 3 / 2, d: 8 / 5, D: 5 / 3, n: 16 / 9, N: 15 / 8 };
  const BHUPALI = ['S', 'R', 'G', 'P', 'D'];
  const YAMAN = ['S', 'R', 'G', 'M', 'P', 'D', 'N'];

  function parse(tok) {
    let o = 0, t = tok;
    while (t[0] === '.') { o--; t = t.slice(1); }
    while (t.endsWith("'")) { o++; t = t.slice(0, -1); }
    return { deg: t, oct: o };
  }
  const freqOf = (tok, sa = SA) => { const { deg, oct } = parse(tok); return sa * RATIO[deg] * Math.pow(2, oct); };
  function upperNeighbour(tok, raga) {
    const { deg, oct } = parse(tok);
    const i = raga.indexOf(deg);
    if (i < 0) return freqOf(tok) * 9 / 8;
    return i + 1 >= raga.length ? SA * Math.pow(2, oct + 1) : SA * RATIO[raga[i + 1]] * Math.pow(2, oct);
  }

  /* ------------------------------------------------------------------
     THE SCORE — phrases are [note, beats, flags]
     note: S R G M P D N (.lower  upper')   flags: ~ glide in, k grace note
     ------------------------------------------------------------------ */
  const SCENES = [
    { // 1 · Welcome — moonlit garden: slow bansuri alaap over the drone
      voice: 'bansuri', raga: BHUPALI, bpm: 54, rest: [2.6, 5.2], pad: 0, tabla: false,
      bells: { every: [16, 26], notes: ["S'", "P'"], gain: .045 },
      phrases: [
        [['.D', 1], ['S', 1.5], ['R', 1], ['G', 2.5, '~'], ['R', 1], ['S', 3]],
        [['G', 1], ['P', 1.5], ['D', 1, '~'], ['P', 2], ['G', 1], ['R', 1], ['S', 3]],
        [['S', 1], ['R', 1], ['G', 1], ['P', 1], ['D', 2, '~'], ["S'", 3], ['D', 1], ['P', 2.5]],
        [['P', 1], ['G', 1], ['R', .5], ['G', .5], ['R', 1], ['S', 1], ['.D', 1.5], ['S', 3]],
        [['.P', 1], ['.D', 1], ['S', 2, '~'], ['R', 1], ['G', 1, 'k'], ['R', 1], ['S', 3.5]],
      ],
    },
    { // 2 · Bhaat — golden afternoon: low shehnai, brass bell
      voice: 'shehnai', raga: BHUPALI, bpm: 60, rest: [2.2, 4.2], pad: .25, tabla: false,
      bells: { every: [11, 17], notes: ['S', 'P'], gain: .05, brass: true },
      phrases: [
        [['S', 1], ['R', .5], ['G', .5], ['R', 1], ['S', 1], ['.D', 1], ['.P', 1.5], ['.D', .5], ['S', 3]],
        [['G', 1], ['G', .5], ['P', .5], ['D', 1], ['P', 1], ['G', 1], ['R', 1], ['S', 3]],
        [['.D', 1], ['S', 1], ['R', 1, '~'], ['G', 2], ['P', 1], ['G', .5], ['R', .5], ['S', 3]],
        [['P', 1.5], ['D', .5], ['P', 1], ['G', 1, 'k'], ['R', 1], ['G', 1], ['S', 3]],
      ],
    },
    { // 3 · Teeka & Godh — morning mist: airy high flute, small temple bell
      voice: 'bansuri', raga: BHUPALI, bpm: 58, rest: [2.4, 4.6], pad: 0, tabla: false,
      bells: { every: [9, 15], notes: ["S'", "G'", "P'"], gain: .04 },
      phrases: [
        [['P', 1], ['D', 1], ["S'", 2, '~'], ["R'", 1], ["S'", 1], ['D', 1], ['P', 3]],
        [['G', 1], ['P', 1], ['D', 1], ['P', .5], ['G', .5], ['R', 1], ['G', 3]],
        [["S'", 1.5], ['D', .5], ['P', 1], ['G', 1], ['P', 1, '~'], ['D', 1], ['P', 3]],
        [['D', 1], ["S'", 1], ["R'", 1, 'k'], ["G'", 2, '~'], ["R'", 1], ["S'", 3]],
      ],
    },
    { // 4 · Mehendi — playful evening: lilting flute with a soft keherwa
      voice: 'bansuri', raga: BHUPALI, bpm: 83.33, rest: [1.4, 2.9], pad: 0, tabla: true,
      bells: { every: [18, 28], notes: ["S'"], gain: .03 },
      phrases: [
        [['S', .5], ['R', .5], ['G', .5], ['P', .5], ['D', 1], ['P', .5], ['G', .5], ['R', 1], ['S', 2]],
        [['G', .5], ['P', .5], ['D', .5], ["S'", .5], ['D', .5], ['P', .5], ['G', 1], ['P', .5], ['G', .5], ['R', 2]],
        [['P', .5], ['P', .5], ['D', 1], ['P', .5], ['G', .5], ['R', .5], ['G', .5], ['S', 2]],
        [['R', .5], ['G', .5], ['P', 1], ['G', .5], ['R', .5], ['S', .5], ['.D', .5], ['S', 2]],
        [['D', .5], ["S'", .5], ["R'", 1, 'k'], ["S'", .5], ['D', .5], ['P', 1], ['G', .5], ['R', .5], ['S', 2]],
      ],
    },
    { // 5 · Wedding — the sacred union: ascending shehnai in Yaman, strings, ceremonial bell
      voice: 'shehnai', raga: YAMAN, bpm: 56, rest: [2.2, 4], pad: .7, tabla: false,
      bells: { every: [12, 18], notes: ['S', 'P'], gain: .055, brass: true },
      phrases: [
        [['.N', 1], ['R', 1], ['G', 2, '~'], ['M', 1], ['G', 1], ['R', 1], ['S', 3]],
        [['G', 1], ['M', 1], ['D', 2, '~'], ['N', 1], ['D', 1], ['P', 2], ['M', 1], ['G', 2]],
        [['M', 1], ['D', 1], ['N', 1], ["S'", 3, '~'], ['N', 1], ['D', 1], ['P', 2.5]],
        [['N', 1], ['D', 1], ['P', 1], ['M', 1, 'k'], ['G', 1], ['R', 1], ['.N', 1], ['R', 1], ['S', 3]],
      ],
    },
    { // 6 · Blessings — sunrise: a resolving flute, warm drone, fading bell shimmer
      voice: 'bansuri', raga: BHUPALI, bpm: 50, rest: [3, 5.5], pad: .45, tabla: false,
      bells: { every: [10, 16], notes: ["S'", "P'", "S''"], gain: .035 },
      phrases: [
        [["S'", 2], ['D', 1], ['P', 1], ['G', 2, '~'], ['R', 1], ['S', 3]],
        [['G', 1], ['P', 1], ['D', 1], ['P', 1, '~'], ['G', 2], ['R', 1], ['G', 1], ['S', 4]],
        [['.D', 1], ['S', 1], ['R', 1], ['G', 1], ['P', 2], ['G', 1], ['R', 1], ['S', 4]],
      ],
    },
  ];

  const VOICES = {
    bansuri: { harm: [0, 1, .16, .05, .025, .012], lp: 3400, vibRate: 5.1, vibDepth: .0055, breath: .5, attack: .14, release: .55, level: .2 },
    shehnai: { harm: [0, 1, .8, .6, .48, .34, .24, .16, .1, .06, .04], lp: 2100, vibRate: 5.7, vibDepth: .0075, breath: .12, attack: .07, release: .35, level: .085, formant: { f: 1250, gain: 5, q: 1.1 }, detune: 6 },
  };

  // Keherwa (8 matras): Dha Ge Na Ti | Na Ka Dhi Na
  const KEHERWA = ['dha', 'ge', 'na', 'ti', 'na', 'ka', 'dhi', 'na'];
  const MATRA = .36;
  const CYCLE = MATRA * 8;
  // Tanpura: Pa(low) Sa Sa Sa(lower)
  const TANPURA = [[110, 1.15], [146.83, 1.15], [146.83, 1.15], [73.42, 1.7]];

  const LEVEL = { tan: .1, pad: .045, tabla: .5, bell: 1, gliss: .035 };

  function rngFactory(seed = 20270211) {
    let s = seed % 2147483647;
    return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  }

  function makeImpulse(ctx, seconds = 3.4, rng) {
    const rate = ctx.sampleRate, len = Math.floor(rate * seconds), pre = Math.floor(rate * .018);
    const buf = ctx.createBuffer(2, len, rate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      let lp = 0;
      for (let i = pre; i < len; i++) {
        const t = (i - pre) / (len - pre);
        const k = .55 + .4 * t;                       // darker as it decays
        lp += ((rng() * 2 - 1) - lp) * (1 - k);
        d[i] = lp * Math.pow(1 - t, 2.4) * 1.6;
      }
    }
    return buf;
  }

  function create(ctx, opts = {}) {
    const rng = rngFactory();
    const rand = (a, b) => a + (b - a) * rng();
    const volume = { v: opts.volume == null ? .6 : opts.volume };

    /* ---------- mixing desk ---------- */
    const out = ctx.createGain(); out.gain.value = 0;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16; comp.knee.value = 12; comp.ratio.value = 3; comp.attack.value = .02; comp.release.value = .3;
    out.connect(comp); comp.connect(opts.destination || ctx.destination);
    const dry = ctx.createGain(); dry.connect(out);
    const reverb = ctx.createConvolver(); reverb.buffer = makeImpulse(ctx, 3.4, rng);
    const wet = ctx.createGain(); wet.gain.value = .55; reverb.connect(wet); wet.connect(out);
    function bus(dryAmt, wetAmt, level = 1) {
      const g = ctx.createGain(); g.gain.value = level;
      const d = ctx.createGain(); d.gain.value = dryAmt; g.connect(d); d.connect(dry);
      const w = ctx.createGain(); w.gain.value = wetAmt; g.connect(w); w.connect(reverb);
      return g;
    }
    const leadBus = bus(.9, .5);
    const tanBus = bus(.9, .3, LEVEL.tan);
    const bellBus = bus(.45, .9);
    const tablaBus = bus(.9, .14, 0);
    const padBus = bus(.8, .6, 0);

    /* ---------- waveforms + noise ---------- */
    const wave = h => {
      const real = new Float32Array(h.length), imag = new Float32Array(h.length);
      h.forEach((a, i) => { imag[i] = a; });
      return ctx.createPeriodicWave(real, imag);
    };
    const waves = { bansuri: wave(VOICES.bansuri.harm), shehnai: wave(VOICES.shehnai.harm) };
    const tanH = [0]; for (let n = 1; n <= 28; n++) tanH.push(Math.pow(n, -.75) * (n > 4 && n < 14 ? 1.25 : 1));
    const tanWave = wave(tanH);
    const noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    { const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = rng() * 2 - 1; }

    /* ---------- strings pad (always running, faded by padBus) ---------- */
    const padLp = ctx.createBiquadFilter(); padLp.type = 'lowpass'; padLp.frequency.value = 760; padLp.Q.value = .4;
    const padGain = ctx.createGain(); padGain.gain.value = LEVEL.pad;
    padLp.connect(padGain); padGain.connect(padBus);
    const padLfo = ctx.createOscillator(); padLfo.frequency.value = .07;
    const padLfoG = ctx.createGain(); padLfoG.gain.value = 240; padLfo.connect(padLfoG); padLfoG.connect(padLp.frequency);
    const padOscs = [];
    [[146.83, -7], [146.83, 6], [220, -4], [220, 5], [293.66, 0]].forEach(([f, cents], i) => {
      const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = cents;
      const g = ctx.createGain(); g.gain.value = i === 4 ? .35 : .6;
      o.connect(g); g.connect(padLp); padOscs.push(o);
    });
    let padStarted = false;

    /* ---------- instruments ---------- */
    function pluck(freq, t, g = 1) {
      const env = ctx.createGain(); env.gain.value = 0;
      const body = ctx.createBiquadFilter(); body.type = 'lowpass'; body.frequency.value = Math.min(1800, freq * 9);
      const jaw = ctx.createBiquadFilter(); jaw.type = 'bandpass'; jaw.Q.value = 3;
      jaw.frequency.setValueAtTime(freq * 3, t);
      jaw.frequency.exponentialRampToValueAtTime(freq * 11, t + 1.7);
      jaw.frequency.exponentialRampToValueAtTime(freq * 4, t + 4.6);
      const jg = ctx.createGain(); jg.gain.value = .9;
      const oscs = [0, 4].map(c => { const o = ctx.createOscillator(); o.setPeriodicWave(tanWave); o.frequency.value = freq; o.detune.value = c + rand(-1.5, 1.5); return o; });
      oscs.forEach(o => { o.connect(body); o.connect(jaw); });
      body.connect(env); jaw.connect(jg); jg.connect(env);
      env.connect(tanBus);
      env.gain.setValueAtTime(0, t);
      env.gain.linearRampToValueAtTime(.55 * g, t + .03);
      env.gain.setTargetAtTime(.3 * g, t + .05, .6);
      env.gain.setTargetAtTime(0, t + 2.2, 1.1);
      oscs.forEach(o => { o.start(t); o.stop(t + 6.5); });
    }

    function bell(freq, t, gain, brass) {
      const partials = brass ? [[1, 1], [2, .55], [3.01, .3], [4.2, .14], [5.43, .08]] : [[1, 1], [2.01, .4], [2.76, .3], [5.4, .12], [8.9, .04]];
      const dur = brass ? 4 : 5.5;
      partials.forEach(([r, a], i) => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.frequency.value = freq * r * (1 + rand(-.001, .001));
        const d = dur / (1 + i * .5);
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(gain * a, t + .006);
        g.gain.exponentialRampToValueAtTime(.0001, t + d);
        o.connect(g); g.connect(bellBus);
        o.start(t); o.stop(t + d + .05);
      });
    }

    function gliss(t, raga) {
      // swarmandal: a soft upward strum through the raga
      const notes = raga.map(d => d + "'").concat(["S''"]);
      notes.forEach((tok, i) => {
        const tt = t + i * .085 + rand(0, .012);
        const f = freqOf(tok);
        [[1, 1], [2, .35], [3, .12]].forEach(([r, a]) => {
          const o = ctx.createOscillator(), g = ctx.createGain();
          o.type = 'triangle'; o.frequency.value = f * r;
          g.gain.setValueAtTime(0, tt);
          g.gain.linearRampToValueAtTime(LEVEL.gliss * a * (1 - i * .06), tt + .004);
          g.gain.exponentialRampToValueAtTime(.0001, tt + 2.2 / r);
          o.connect(g); g.connect(bellBus);
          o.start(tt); o.stop(tt + 2.3);
        });
      });
    }

    /* tabla bols */
    function drum(t, { f0, f1, bend = .08, decay, gain, partials = [[1, 1]] }) {
      partials.forEach(([r, a]) => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.frequency.setValueAtTime(f0 * r, t);
        if (f1) o.frequency.exponentialRampToValueAtTime(f1 * r, t + bend);
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(gain * a, t + .004);
        g.gain.exponentialRampToValueAtTime(.0001, t + decay * (r > 1 ? .7 : 1));
        o.connect(g); g.connect(tablaBus);
        o.start(t); o.stop(t + decay + .05);
      });
    }
    function click(t, gain, freq = 3000, dur = .012) {
      const s = ctx.createBufferSource(); s.buffer = noise;
      const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = .8;
      const g = ctx.createGain(); g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
      s.connect(f); f.connect(g); g.connect(tablaBus);
      s.start(t, rand(0, 1.5)); s.stop(t + dur + .01);
    }
    const DAYAN = SA; // dayan tuned to Sa
    const ge = (t, v) => drum(t, { f0: 78, f1: 104, bend: .09, decay: .55, gain: .5 * v });
    const na = (t, v) => { drum(t, { f0: DAYAN, decay: .32, gain: .2 * v, partials: [[1, 1], [2, .5], [3.01, .28], [4.1, .14]] }); click(t, .05 * v); };
    const tin = (t, v) => drum(t, { f0: DAYAN * 2, decay: .14, gain: .1 * v, partials: [[1, 1], [1.5, .3]] });
    const ka = (t, v) => { click(t, .09 * v, 700, .03); drum(t, { f0: 160, decay: .05, gain: .12 * v }); };
    function bol(name, t, v) {
      if (name === 'dha') { ge(t, v); na(t, v); }
      else if (name === 'dhi') { ge(t, v * .8); tin(t, v); }
      else if (name === 'ge') ge(t, v * .7);
      else if (name === 'na') na(t, v * .8);
      else if (name === 'ti') tin(t, v * .9);
      else if (name === 'ka') ka(t, v);
    }

    /* melodic phrase on bansuri / shehnai */
    function phrase(ph, t0, sc) {
      const V = VOICES[sc.voice], beat = 60 / sc.bpm, raga = sc.raga;
      const L = V.level;
      const osc = ctx.createOscillator(); osc.setPeriodicWave(waves[sc.voice]);
      let osc2 = null;
      const vib = ctx.createOscillator(); vib.frequency.value = V.vibRate * rand(.95, 1.05);
      const vibG = ctx.createGain(); vibG.gain.value = 0;
      vib.connect(vibG); vibG.connect(osc.frequency);
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = V.lp; lp.Q.value = .5;
      const amp = ctx.createGain(); amp.gain.value = 0;
      osc.connect(lp);
      if (V.detune) {
        osc2 = ctx.createOscillator(); osc2.setPeriodicWave(waves[sc.voice]); osc2.detune.value = V.detune;
        vibG.connect(osc2.frequency); osc2.connect(lp);
      }
      let tail = lp;
      if (V.formant) {
        const pk = ctx.createBiquadFilter(); pk.type = 'peaking';
        pk.frequency.value = V.formant.f; pk.gain.value = V.formant.gain; pk.Q.value = V.formant.q;
        lp.connect(pk); tail = pk;
      }
      tail.connect(amp);
      // breath
      const nz = ctx.createBufferSource(); nz.buffer = noise; nz.loop = true;
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 1.6;
      const bg = ctx.createGain(); bg.gain.value = V.breath * .12;
      nz.connect(bp); bp.connect(bg); bg.connect(amp);
      amp.connect(leadBus);

      const setF = (f, t, tc) => { osc.frequency.setTargetAtTime(f, t, tc); if (osc2) osc2.frequency.setTargetAtTime(f, t, tc); };
      let t = t0;
      amp.gain.setValueAtTime(0, t0);
      amp.gain.setTargetAtTime(L, t0, V.attack / 3);
      ph.forEach(([tok, beats, flags = ''], i) => {
        const dur = beats * beat * rand(.97, 1.03);
        const f = freqOf(tok);
        const glide = flags.includes('~');
        if (i === 0) {
          osc.frequency.setValueAtTime(f, t); if (osc2) osc2.frequency.setValueAtTime(f, t);
          bp.frequency.setValueAtTime(f * 2.3, t);
        } else if (glide) {
          setF(f, t, Math.min(.22, dur * .16));
        } else {
          amp.gain.setTargetAtTime(L * .55, t - .03, .012);
          amp.gain.setTargetAtTime(L, t + .02, .045);
          setF(f, t, .016);
        }
        const kan = flags.includes('k') || (i > 0 && !glide && beats >= 1 && rng() < .28);
        if (kan) {
          setF(upperNeighbour(tok, raga), t, .006);
          setF(f, t + .075, .02);
        }
        bp.frequency.setTargetAtTime(f * 2.3, t, .03);
        vibG.gain.setTargetAtTime(0, t, .04);
        if (dur > .5) vibG.gain.setTargetAtTime(f * V.vibDepth, t + Math.min(.4, dur * .35), .3);
        if (dur > 1.4) amp.gain.setTargetAtTime(L * .8, t + dur * .55, dur * .25);
        t += dur;
      });
      amp.gain.setTargetAtTime(0, t - .08, V.release / 3);
      const stopAt = t + V.release * 3 + .1;
      [osc, osc2, vib, nz].forEach(n => { if (n) { n.start(t0); n.stop(stopAt); } });
      return t;
    }

    /* ---------- scheduler ---------- */
    const S = {
      running: false, scene: 0,
      tanT: 0, tanI: 0,
      nextPhrase: 0, lastPhrase: -1,
      nextBell: 0,
      tablaOn: false, tablaT: 0, tablaI: 0, tablaSam: 0, tablaUntil: Infinity,
    };

    function pickPhrase(sc) {
      let k;
      do { k = Math.floor(rng() * sc.phrases.length); } while (sc.phrases.length > 1 && k === S.lastPhrase);
      S.lastPhrase = k;
      return sc.phrases[k];
    }

    function applySceneLayers(sc, at) {
      padBus.gain.setTargetAtTime(sc.pad, at, 1.4);
      if (sc.tabla && (!S.tablaOn || S.tablaUntil !== Infinity)) {
        if (!S.tablaOn || S.tablaT < at) {
          S.tablaSam = at + .9; S.tablaT = S.tablaSam; S.tablaI = 0;
        }
        S.tablaOn = true; S.tablaUntil = Infinity;
        tablaBus.gain.cancelScheduledValues(at);
        tablaBus.gain.setTargetAtTime(LEVEL.tabla, at + .4, .9);
      } else if (!sc.tabla && S.tablaOn) {
        tablaBus.gain.cancelScheduledValues(at);
        tablaBus.gain.setTargetAtTime(0, at, .5);
        S.tablaUntil = at + 2.6;
      }
    }

    const api = {
      get scene() { return S.scene; },
      start(i = 0, at = ctx.currentTime) {
        S.scene = i;
        const sc = SCENES[i];
        if (!padStarted) { padOscs.forEach(o => o.start(at)); padLfo.start(at); padStarted = true; }
        S.tanT = Math.max(S.tanT, at + .1);
        S.nextPhrase = Math.max(S.nextPhrase, at + 3.4);
        S.nextBell = Math.max(S.nextBell, at + rand(6, 10));
        S.tablaOn = false; S.tablaUntil = Infinity;
        tablaBus.gain.setValueAtTime(0, at);
        applySceneLayers(sc, at);
        out.gain.cancelScheduledValues(at);
        out.gain.setValueAtTime(out.gain.value, at);
        out.gain.setTargetAtTime(volume.v, at, 1.3);
        S.running = true;
      },
      stop(at = ctx.currentTime, fade = .35) {
        out.gain.cancelScheduledValues(at);
        out.gain.setValueAtTime(out.gain.value, at);
        out.gain.setTargetAtTime(0, at, fade);
        S.running = false;
      },
      setVolume(v, at = ctx.currentTime) {
        volume.v = v;
        if (S.running) out.gain.setTargetAtTime(v, at, .4);
      },
      setScene(i, at = ctx.currentTime) {
        if (i === S.scene && S.running) return;
        S.scene = i;
        const sc = SCENES[i];
        if (!S.running) return;
        applySceneLayers(sc, at);
        gliss(at + .05, sc.raga);
        // bring the next phrase in soon so the new character is heard
        if (S.nextPhrase > at + 3.2) S.nextPhrase = at + 2.4;
        S.nextBell = Math.min(S.nextBell, at + rand(5, 9));
      },
      advance(until) {
        if (!S.running) return;
        const sc = SCENES[S.scene];
        while (S.tanT < until) {
          const [f, gap] = TANPURA[S.tanI % TANPURA.length];
          pluck(f, S.tanT, S.tanI % 4 === 0 ? .9 : 1);
          S.tanT += gap * rand(.985, 1.02);
          S.tanI++;
        }
        if (S.tablaOn) {
          const lim = Math.min(until, S.tablaUntil);
          while (S.tablaT < lim) {
            const k = S.tablaI % 8;
            const v = (k === 0 ? 1 : k === 4 ? .8 : .7) * rand(.85, 1.05);
            bol(KEHERWA[k], S.tablaT + rand(-.006, .006), v);
            S.tablaT += MATRA; S.tablaI++;
          }
          if (S.tablaT >= S.tablaUntil) S.tablaOn = false;
        }
        while (S.nextPhrase < until) {
          let t = S.nextPhrase;
          if (sc.tabla && S.tablaOn && S.tablaUntil === Infinity) {
            const k = Math.ceil((t - S.tablaSam) / CYCLE - 1e-6);
            t = S.tablaSam + Math.max(0, k) * CYCLE;
          }
          const end = phrase(pickPhrase(sc), t, sc);
          S.nextPhrase = end + rand(sc.rest[0], sc.rest[1]);
        }
        while (S.nextBell < until) {
          const b = sc.bells;
          const tok = b.notes[Math.floor(rng() * b.notes.length)];
          bell(freqOf(tok) * (b.brass ? .5 : 1), S.nextBell, b.gain, b.brass);
          S.nextBell += rand(b.every[0], b.every[1]);
        }
      },
    };
    return api;
  }

  window.LotusMusic = { create, scenes: SCENES.length };
})();
