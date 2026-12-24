// Every sound is synthesised here. No samples, no recorded music.
const SFX = (() => {
  let ac = null, master, fxBus, musBus, comp, noiseBuf, eng, amb = {}, muted = false, station = 0, step = 0, nextT = 0;
  const STATIONS = ['Dhol 93.5', 'Radio Filmi', 'Marine Drive lo-fi', 'Radio off'];
  const now = () => ac.currentTime;
  const G = (v, to) => { const g = ac.createGain(); g.gain.value = v; g.connect(to); return g; };
  const F = (type, f, q, to) => { const b = ac.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; b.connect(to); return b; };
  function init() {
    if (ac) { ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; ac = new AC();
    comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.connect(ac.destination); master = G(muted ? 0 : .8, comp); fxBus = G(1, master); musBus = G(.42, master);
    noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    // engine
    const ws = ac.createWaveShaper(), c = new Float32Array(512); for (let i = 0; i < 512; i++) { const x = i / 256 - 1; c[i] = Math.tanh(x * 3.2) * .8; } ws.curve = c;
    const out = G(0, fxBus), lp = F('lowpass', 800, 1.1, out); ws.connect(lp); const mk = (type, g) => { const o = ac.createOscillator(); o.type = type; o.connect(G(g, ws)); o.start(); return o; };
    eng = { out, lp, a: mk('sawtooth', .42), b: mk('square', .2), c: mk('sawtooth', .24), d: mk('triangle', .5) }; const lfo = ac.createOscillator(); lfo.frequency.value = 23; lfo.connect(G(3, eng.a.frequency)); lfo.start();
    const loop = (f, type, q) => { const s = ac.createBufferSource(); s.buffer = noiseBuf; s.loop = true; const g = G(0, fxBus), b = F(type, f, q, g); s.connect(b); s.start(0, Math.random()); return { g, b }; };
    amb.wind = loop(700, 'bandpass', .6); amb.sea = loop(420, 'lowpass', .3); amb.rain = loop(3200, 'highpass', .3); amb.city = loop(180, 'lowpass', .8); amb.skid = loop(1500, 'bandpass', 5);
    const so = ac.createOscillator(); so.type = 'square'; amb.siren = { o: so, g: G(0, fxBus) }; so.connect(F('lowpass', 1600, 1, amb.siren.g)); so.start();
    nextT = now() + .1; setInterval(tick, 40);
  }
  const tone = (f, t, dur, type = 'sine', vol = .2, to = fxBus, slide = 0, att = .005) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, slide), t + dur); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + att); g.gain.exponentialRampToValueAtTime(.0008, t + dur); o.connect(g); g.connect(to); o.start(t); o.stop(t + dur + .03); return o; };
  const hiss = (t, dur, f, type = 'bandpass', vol = .3, to = fxBus, q = 1, slide = 0) => { const s = ac.createBufferSource(); s.buffer = noiseBuf; const g = ac.createGain(), b = ac.createBiquadFilter(); b.type = type; b.frequency.setValueAtTime(f, t); if (slide) b.frequency.exponentialRampToValueAtTime(slide, t + dur); b.Q.value = q; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + dur); s.connect(b); b.connect(g); g.connect(to); s.start(t, Math.random() * 1.5); s.stop(t + dur + .03); };
  // music
  const mt = n => 220 * 2 ** (n / 12); let motif = [], bar = 0;
  const SC = [[0, 2, 3, 5, 7, 8, 10], [0, 1, 4, 5, 7, 8, 11], [0, 2, 4, 7, 9, 11, 14]];
  const newMotif = s => { let n = 3; motif = [...Array(16)].map((_, i) => { if (Math.random() < (i % 2 ? .45 : .2)) return null; n = clamp(n + Math.round((Math.random() - .5) * 4), 0, 6); return SC[s][n]; }); };
  function tick() {
    if (ac.state !== 'running') return; if (nextT < now() - .5) nextT = now() + .05;
    while (nextT < now() + .16) { const t = nextT, s = step % 16; if (s === 0) { bar++; if (bar % 4 === 1 || !motif.length) newMotif(Math.min(station, 2)); } if (station < 3) play(station, s, t); nextT += 60 / [106, 122, 78][Math.min(station, 2)] / 4 * (station === 1 ? 1 : (s % 2 ? .88 : 1.12)); step++; }
  }
  function play(st, s, t) {
    const M = musBus;
    if (st === 0) { if ([0, 6, 8, 11, 14].includes(s)) { tone(118, t, .3, 'sine', .75, M, 52); hiss(t, .03, 900, 'bandpass', .2, M); } if ([2, 3, 5, 7, 10, 12, 13, 15].includes(s)) { tone(420, t, .07, 'triangle', .22, M, 300); hiss(t, .05, 2600, 'bandpass', s % 4 === 2 ? .5 : .22, M, 2); } if (s % 8 === 4) for (const o of [0, .012, .022]) hiss(t + o, .1, 1500, 'bandpass', .35, M, 1.4); const n = motif[s]; if (n != null) { tone(mt(n + 12), t, .22, 'sawtooth', .16, F('lowpass', 2600, 6, M), 0, .002); tone(mt(n + 24), t, .1, 'square', .04, M); } if (s === 0 || s === 10) tone(mt((bar % 4 === 3 ? 5 : 0) - 24), t, .4, 'triangle', .5, M); if (bar % 8 === 0 && s % 4 === 0) tone(mt(7 + s / 4), t, .3, 'square', .07, M); }
    if (st === 1) { const ch = [[0, 4, 7], [5, 8, 12], [1, 5, 8], [0, 4, 7]][bar % 4], r = [0, 5, 1, 0][bar % 4]; if (s % 4 === 0) tone(130, t, .22, 'sine', .8, M, 44); if (s % 8 === 4) { hiss(t, .16, 1800, 'highpass', .28, M); tone(210, t, .1, 'triangle', .3, M, 140); } if (s % 4 === 2) hiss(t, .09, 8000, 'highpass', .2, M); else if (s % 2) hiss(t, .03, 9000, 'highpass', .08, M); if (s % 2 === 0) tone(mt(r - 24 + (s % 4 ? 12 : 0)), t, .16, 'sawtooth', .24, F('lowpass', 700, 4, M)); if (s === 0 || s === 6) for (const n of ch) for (const d of [-4, 4]) { const o = tone(mt(n + 12), t, 1, 'sawtooth', .035, F('lowpass', 2600, 1, M), 0, .08); o.detune.value = d; } const n = motif[s]; if (n != null && bar % 8 > 1) { const o = tone(mt(n + 12), t, .34, 'sawtooth', .1, F('bandpass', 1900, 3, M), 0, .002); o.frequency.setValueAtTime(mt(n + 11), t); o.frequency.linearRampToValueAtTime(mt(n + 12), t + .06); } }
    if (st === 2) { const ch = [[0, 4, 7, 11], [-3, 0, 4, 7], [5, 9, 12, 16], [-5, -1, 2, 5]][bar % 4]; if (s === 0 || s === 9) ch.forEach((n, i) => { tone(mt(n), t + i * .012, 2, 'sine', .15, M, 0, .01); tone(mt(n + 12), t + i * .012, .7, 'triangle', .045, M); }); if (s === 0 || s === 7 || s === 10) tone(95, t, .3, 'sine', .6, M, 42); if (s === 4 || s === 12) hiss(t, .15, 1400, 'bandpass', .3, M, .7); if (s % 2 === 0) hiss(t, .04, 7000, 'highpass', .06, M); if (s === 0) tone(mt(ch[0] - 24), t, 1.2, 'triangle', .4, M); hiss(t, .2, 5000, 'highpass', .008, M); const n = motif[s]; if (n != null && s % 2 === 0 && bar % 4 > 0) { const o = tone(mt(n + 12), t, .7, 'sine', .13, M, 0, .06), v = ac.createOscillator(); v.frequency.value = 5.2; v.connect(G(6, o.frequency)); v.start(t); v.stop(t + .75); } }
  }
  const pan = (x, z) => { const P = window.player; if (!P) return { v: 1, to: fxBus }; const d = Math.hypot(x - P.x, z - P.z), v = clamp(1 - d / 130) ** 2, p = ac.createStereoPanner ? ac.createStereoPanner() : ac.createGain(); if (p.pan) { const a = Math.atan2(x - P.x, z - P.z) - P.yaw; p.pan.value = clamp(-Math.sin(a) * .8, -1, 1); } p.connect(fxBus); return { v, to: p }; };
  const guard = f => (...a) => { if (ac && ac.state === 'running' && !muted) f(...a); };
  return {
    init, STATIONS, get station() { return station; }, get muted() { return muted; },
    next() { station = (station + 1) % 4; motif = []; step = 0; if (ac) hiss(now(), .25, 2400, 'bandpass', .2, musBus, .5, 900); return STATIONS[station]; },
    mute(m) { muted = m; if (ac) master.gain.setTargetAtTime(m ? 0 : .8, now(), .03); }, suspend(s) { if (ac) s ? ac.suspend() : ac.resume(); },
    frame(P, e) {
      if (!ac) return; const t = now(), au = P.mode === 'auto', r = au ? .1 + e.rpm * .34 : e.rpm, f = 42 + r * 165; eng.a.frequency.setTargetAtTime(f, t, .025); eng.b.frequency.setTargetAtTime(f * 1.503, t, .025); eng.c.frequency.setTargetAtTime(f * 2.01, t, .025); eng.d.frequency.setTargetAtTime(f * .5, t, .025);
      eng.lp.frequency.setTargetAtTime(260 + r * 1500 + e.throttle * 1700 + (e.nitro ? 1500 : 0), t, .05); eng.out.gain.setTargetAtTime(e.on ? .055 + r * .06 + e.throttle * .055 : .0, t, .06);
      amb.city.b.frequency.setTargetAtTime(P.mode === 'train' ? 260 : 180, t, .3); amb.wind.g.gain.setTargetAtTime(clamp(P.v / 70) ** 2 * .34, t, .1); amb.wind.b.frequency.setTargetAtTime(500 + P.v * 22, t, .1); amb.sea.g.gain.setTargetAtTime(e.sea * (.10 + .06 * Math.sin(t * .7)), t, .3); amb.rain.g.gain.setTargetAtTime(e.rain * .16, t, .4); amb.city.g.gain.setTargetAtTime(P.mode === 'train' ? .1 + P.v * .016 : .10, t, .5); amb.skid.g.gain.setTargetAtTime(e.skid * .16, t, .04);
      amb.siren.g.gain.setTargetAtTime(e.siren * .06, t, .1); amb.siren.o.frequency.value = 640 + 260 * (Math.sin(t * 5.5) > 0 ? 1 : 0) + 60 * Math.sin(t * 5.5);
    },
    foot: guard((p = .5) => { const t = now(); hiss(t, .07, 520 + Math.random() * 260, 'bandpass', .22 * p, fxBus, .9); tone(95, t, .06, 'sine', .16 * p, fxBus, 55); }),
    doors: guard(() => { const t = now(); [[880, 0], [698, .22], [880, .44]].forEach(([f, d]) => tone(f, t + d, .3, 'sine', .11)); hiss(t + .5, .5, 1400, 'bandpass', .14, fxBus, .7, 500); }),
    horn: guard(() => { const t = now(); [[523, 0], [659, .11], [784, .22], [659, .33], [784, .44]].forEach(([f, d]) => { tone(f, t + d, .13, 'sawtooth', .16); tone(f * 1.26, t + d, .13, 'square', .07); }); }),
    honk: guard((x, z, k) => { const { v, to } = pan(x, z), t = now(), f = { bus: 220, truck: 185, auto: 520, taxi: 410, car: 370 }[k] || 400, n = 1 + Math.floor(Math.random() * 3); for (let i = 0; i < n; i++) { tone(f, t + i * .2, .16, 'sawtooth', .13 * v, to); tone(f * 1.25, t + i * .2, .16, 'square', .07 * v, to); } }),
    yelp: guard((x, z) => { const { v, to } = pan(x, z), f = 380 + Math.random() * 380; tone(f, now(), .22, 'sawtooth', .1 * v, F('bandpass', 1100, 2, to), f * 1.7); }),
    coin: guard(() => { const t = now(); tone(988, t, .08, 'square', .07); tone(1319, t + .07, .25, 'square', .07); }),
    chai: guard(() => { const t = now(); tone(1800, t, .3, 'sine', .12); tone(2700, t + .04, .3, 'sine', .07); hiss(t, .25, 900, 'bandpass', .12, fxBus, 1, 3000); }),
    found: guard(() => { const t = now();[0, 4, 7, 11, 12, 16].forEach((n, i) => { tone(mt(n + 12), t + i * .085, .9, 'triangle', .16); tone(mt(n + 24), t + i * .085, .5, 'sine', .07); }); tone(mt(-12), t, 1.4, 'sine', .3); }),
    surprise: guard(() => { const t = now(); for (let i = 0; i < 9; i++) { tone(150 - (i % 2) * 40, t + i * .075, .16, 'sine', .4, fxBus, 60); hiss(t + i * .075, .04, 2400, 'bandpass', .22, fxBus, 2); } [0, 3, 7].forEach(n => tone(mt(n + 12), t + .68, .8, 'sawtooth', .08)); }),
    win: guard(() => { const t = now();[0, 4, 7, 12, 7, 12, 16].forEach((n, i) => tone(mt(n + 12), t + i * .1, .32, 'square', .07)); }),
    lose: guard(() => { const t = now();[7, 6, 5, 0].forEach((n, i) => tone(mt(n), t + i * .17, .3, 'sawtooth', .08)); }),
    crash: guard(p => { const t = now(); hiss(t, .5 * p + .15, 900, 'lowpass', .8 * p, fxBus, 1, 120); hiss(t, .3, 3800, 'bandpass', .35 * p, fxBus, 3); tone(90, t, .3, 'sine', .7 * p, fxBus, 34); for (let i = 0; i < 5; i++) tone(900 + Math.random() * 2600, t + Math.random() * .25, .18, 'square', .035 * p); }),
    boom: guard((x, z, p = 1) => { const { v, to } = x == null ? { v: 1, to: fxBus } : pan(x, z), t = now(); tone(110, t, .8, 'sine', .8 * p * v, to, 26); hiss(t, .9, 700, 'lowpass', .6 * p * v, to, 1, 80); }),
    pop: guard(() => { const t = now() + Math.random() * .1; hiss(t, .5, 1200, 'lowpass', .2, fxBus, 1, 200); for (let i = 0; i < 6; i++) hiss(t + .15 + Math.random() * .5, .03, 5000, 'highpass', .07); }),
    thunder: guard(() => { const t = now() + .3 + Math.random() * .5; hiss(t, 2.8, 380, 'lowpass', .8, fxBus, 1, 50); hiss(t, .3, 1800, 'lowpass', .5); }),
    splash: guard(() => { const t = now(); hiss(t, .9, 2600, 'lowpass', .7, fxBus, .5, 300); hiss(t + .1, .6, 5000, 'highpass', .2); }),
    land: guard(p => { tone(80, now(), .18, 'sine', .5 * p, fxBus, 40); hiss(now(), .14, 700, 'bandpass', .3 * p); }),
    nitro: guard(() => { hiss(now(), .7, 500, 'bandpass', .35, fxBus, .8, 4200); }), beep: guard((f = 660, d = .12) => tone(f, now(), d, 'square', .08)),
    bell: guard((x, z) => { const { v, to } = pan(x, z), t = now(); for (const [m, g] of [[1, .2], [2.01, .12], [2.76, .09], [5.4, .04]]) tone(620 * m, t, 2.4, 'sine', g * v, to); }), moo: guard((x, z) => { const { v, to } = pan(x, z); tone(150, now(), .9, 'sawtooth', .3 * v, F('lowpass', 620, 3, to), 105, .12); }),
    bat: guard(() => { hiss(now(), .06, 1700, 'bandpass', .7, fxBus, 3); tone(330, now(), .08, 'triangle', .3, fxBus, 200); }), ferry: guard(() => { tone(165, now(), 1.2, 'sawtooth', .16, F('lowpass', 700, 1, fxBus), 0, .08); tone(208, now(), 1.2, 'sawtooth', .1, F('lowpass', 700, 1, fxBus), 0, .08); })
  };
})();
