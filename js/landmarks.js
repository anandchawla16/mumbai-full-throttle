// Twenty landmarks. Each entry: beacon position, name, Marathi name, one true fact, and a builder.
// Local space: +z is the front; ry turns it to face the street.
const SPIN = []; // things that move every frame: fn(dt, t)
const clockFace = (k, x, y, z, r, ry) => k.at(x, y, z, ry, q => { q.cyl(0, 0, 0, r, .3, '#fff1cf', { rx: PI / 2, seg: 24, glow: .9 }); q.cyl(0, 0, -.05, r * 1.15, .25, '#4a3a28', { rx: PI / 2, seg: 24 }); q.box(0, 0, .3, r * .1, r * .8, .1, '#15110c'); q.box(r * .25, -.05, .3, r * .6, r * .1, .1, '#15110c'); });
const spire = (k, x, y, z, r, h, c) => { k.cone(x, y, z, r, h, c, { seg: 8 }); k.cyl(x, y + h * .97, z, .08, h * .2, '#caa64a', { seg: 5 }); k.ball(x, y + h * 1.02, z, .25, '#caa64a'); };
const LANDMARKS = [
  { id: 'gateway', r: 10, name: 'Gateway of India', hi: 'गेटवे ऑफ इंडिया', x: 148, z: 1195, fact: 'Finished in 1924. The last British troops marched out through this arch in 1948.',
    b() { S(165, 1195, PI / 2, k => {
      const c = '#b39a72', d = '#94795a', l = '#c4ad86';
      k.arch(0, 0, 0, 30, 17, 11, [{ x: 0, w: 8, h: 9, point: 1 }, { x: -10.6, w: 4.4, h: 6, point: 1 }, { x: 10.6, w: 4.4, h: 6, point: 1 }], c);
      k.box(0, 17, 0, 31, .8, 12, l); k.box(0, 17.8, 0, 16, 4.2, 10.5, c); k.box(0, 22, 0, 17, .7, 11.4, l);
      for (const s of [-1, 1]) { for (const z of [-5.4, 5.4]) { k.cyl(s * 7.2, 0, z, 1.35, 23, d, { seg: 8 }); k.cyl(s * 7.2, 23, z, 1.7, .5, l, { seg: 8 }); for (let i = 0; i < 8; i++) k.cyl(s * 7.2 + Math.cos(i * PI / 4) * 1.2, 23.5, z + Math.sin(i * PI / 4) * 1.2, .14, 1.8, l, { seg: 5 }); k.onion(s * 7.2, 25.3, z, 1.5, 2.5, d); k.cyl(s * 7.2, 27.6, z, .06, 1.6, '#caa64a', { seg: 4 }); }
        for (const z of [-5.75, 5.75]) { k.box(s * 5.3, 9, z, .5, 7, .4, l); k.wins(s * 10.6 - 2, s * 10.6 + 2, 4, 12.3, 0, 1, z, .7, 2.2, '#5b431f', { arch: 1 }); }
        k.solid(s * 6.5, 0, 3.6, 11, 17); k.solid(s * 14, 0, 2.4, 11, 17); }
      for (let y = 2; y < 16; y += 2.4) for (const z of [-5.62, 5.62]) for (const x of [-14, -7.2, 7.2, 14]) k.box(x, y, z, 1.6, .18, .25, l);
      for (const z of [-5.5, 5.5]) k.box(0, 16.1, z, 29, .5, .5, d);
      k.dome(0, 22.6, 0, 5.2, d, { k: .55 });
    }); S(165, 1195, 0, k => { k.box(16, .03, 0, 30, .08, 70, '#c4b59b'); k.cyl(-8, 0, 30, 1.6, 2.6, '#8a8174', { seg: 8 }); k.box(-8, 2.6, 30, 3.4, .6, 1.4, '#4a4438'); k.box(-8, 3.2, 30, 1, 2.6, .8, '#4a4438'); k.solid(-8, 30, 3.4, 3.4, 6); }); } },
  { id: 'taj', name: 'Taj Mahal Palace', hi: 'ताजमहाल पॅलेस', x: 113, z: 1222, fact: 'Opened in 1903, two decades before the Gateway was built in front of it.',
    b() { S(66, 1212, PI / 2, k => {
      const c = '#b7a596', w = '#ece2d2', r = '#a5402c';
      k.box(0, 0, 0, 82, 25, 24, c); k.solid(0, 0, 84, 26, 30);
      for (let f = 0; f < 6; f++) k.box(0, 4 + f * 4, 0, 83, .5, 25, w);
      k.wins(-38, 38, 20, 5, 4, 5, 12.05, 1.9, 2.5, '#3a3530', { arch: 1 }); k.arch(0, 0, 12.6, 82, 4.2, 1, [...Array(13)].map((_, i) => ({ x: -36 + i * 6, w: 3.6, h: 1.6 })), w);
      for (let i = -3; i <= 3; i++) if (i) { k.box(i * 11, 4, 12.8, 4, 19, 1.8, c); k.wins(i * 11 - .9, i * 11 + .9, 2, 5, 4, 5, 13.75, 1.1, 2.4, '#3a3530'); k.gable(i * 11, 25, 12.4, 5, 3.4, 3, r); }
      k.gable(0, 25, 0, 24, 5, 80, r, { ry: PI / 2, s: [1, 1, .98] });
      k.cyl(0, 25, 0, 8.5, 5, c, { seg: 16 }); for (let i = 0; i < 16; i++) k.box(Math.cos(i * PI / 8) * 8.5, 26, Math.sin(i * PI / 8) * 8.5, 1.3, 3, 1.3, w); k.dome(0, 30, 0, 8.6, r, { k: 1.15 }); k.cyl(0, 39.5, 0, 1.6, 2.4, w, { seg: 8 }); k.dome(0, 41.9, 0, 1.7, r); spire(k, 0, 43, 0, .5, 3, w);
      for (const s of [-1, 1]) for (const z of [-10, 10]) { k.cyl(s * 39, 0, z, 4, 28, c, { seg: 12 }); for (let f = 1; f < 7; f++) k.cyl(s * 39, f * 4, z, 4.3, .4, w, { seg: 12 }); k.dome(s * 39, 28, z, 4.2, r, { k: 1.1 }); spire(k, s * 39, 32, z, .4, 2.5, w); }
    }); S(48, 1158, PI / 2, k => { }); } },
  { id: 'museum', name: 'CSMVS Museum', hi: 'छत्रपती शिवाजी महाराज वस्तुसंग्रहालय', x: 66, z: 1092, fact: 'Opened to the public in 1922. The dome borrows from Bijapur\'s Gol Gumbaz.',
    b() { S(66, 1122, PI, k => {
      const c = '#8c7a68', b = '#c8a878', w = '#eee7d8';
      k.box(0, 0, 0, 54, 13, 15, c); k.solid(0, 0, 56, 17, 20); k.arch(0, 0, 8, 54, 6.2, 1.6, [...Array(11)].map((_, i) => ({ x: -24 + i * 4.8, w: 3.2, h: 3, point: 1 })), b); k.arch(0, 6.4, 7.8, 54, 5.6, 1, [...Array(11)].map((_, i) => ({ x: -24 + i * 4.8, w: 2.8, h: 2.6, point: 1 })), b); k.wins(-24, 24, 11, 7, 0, 1, 7.4, 2.4, 3.4, '#2f2a26', { lit: 1 }); k.box(0, 6.1, 0, 55, .6, 17, w); k.box(0, 13, 0, 55, .8, 17, w);
      k.box(0, 0, 2, 16, 17, 16, c); k.arch(0, 0, 10.4, 16, 16, 1.4, [{ x: 0, w: 7, h: 8, point: 1 }], b); k.box(0, 17, 2, 17, .8, 17, w); k.cyl(0, 17.8, 2, 7, 4, b, { seg: 12 }); k.onion(0, 21.8, 2, 7.4, 11, w, { seg: 28 }); spire(k, 0, 32.3, 2, .5, 3, w);
      for (const [x, z] of [[-7.4, 9.6], [7.4, 9.6], [-7.4, -5], [7.4, -5], [-26, 7], [26, 7]]) { k.cyl(x, 0, z, 1.3, 19, b, { seg: 8 }); k.cyl(x, 19, z, 1.6, .4, w, { seg: 8 }); k.onion(x, 19.4, z, 1.4, 2.8, w); }
    }); } },
  { id: 'bse', name: 'Bombay Stock Exchange', hi: 'मुंबई शेअर बाजार', x: 80, z: 1050, fact: 'Founded in 1875 under a banyan tree, it is the oldest stock exchange in Asia.',
    b() { S(80, 1018, 0, k => {
      k.box(0, 0, 0, 30, 9, 26, '#b9b4a9'); k.solid(0, 0, 30, 26, 9); k.solid(0, 0, 21, 21, 100);
      for (let f = 0; f < 27; f++) { k.box(0, 9 + f * 3.3, 0, 19 - f * .05, 2.2, 19 - f * .05, f % 2 ? '#6d7b86' : '#64727d', { glow: R() < .6 ? .35 : .05 }); k.box(0, 11.2 + f * 3.3, 0, 21 - f * .05, 1.1, 21 - f * .05, '#ddd8cc'); }
      k.box(0, 98, 0, 12, 5, 12, '#c9c4b8'); k.cyl(0, 103, 0, .2, 14, '#c44', { seg: 6 });
      k.at(9, 0, 17, .5, q => { q.box(0, 0, 0, 5, 1, 2.6, '#55504a'); q.ball(0, 2.6, 0, 1, '#7a5226', { s: [1.9, 1.05, .9] }); q.ball(2, 3, 0, .8, '#7a5226'); for (const s of [-1, 1]) { q.beam([2.3, 3.5, s * .4], [3, 4.2, s * .8], .12, '#e0d3b0'); q.beam([1, 2, s * .5], [1.4, 1, s * .5], .22, '#6a4520'); q.beam([-1.2, 2, s * .5], [-1.3, 1, s * .5], .22, '#6a4520'); } });
    });
      const t = textTex(2048, 64, (g, w, h) => { g.fillStyle = '#080a08'; g.fillRect(0, 0, w, h); g.font = '700 46px Mukta,sans-serif'; g.fillStyle = '#58ff8a'; g.fillText('BULLS ▲  VADA PAV ▲  LOCAL TRAINS ▲  CUTTING CHAI ▲  MONSOON ▲  ', 10, 49); g.fillStyle = '#ff5a4a'; g.fillText('PARKING ▼  TRAFFIC ▼  ', 1530, 49); }); t.wrapS = THREE.RepeatWrapping; t.repeat.x = .5;
      for (const a of [0, 1, 2, 3]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(a % 2 ? 26 : 30, 1.9), new THREE.MeshBasicMaterial({ map: t })); m.position.set(80 + [0, 15.1, 0, -15.1][a], 7.4, 1018 + [13.1, 0, -13.1, 0][a]); m.rotation.y = a * PI / 2; scene.add(m); } SPIN.push(dt => { t.offset.x += dt * .06; }); } },
  { id: 'rajabai', name: 'Rajabai Clock Tower', hi: 'राजाबाई टॉवर', x: -60, z: 1032, fact: 'Completed in 1878 and styled on Big Ben. It stands 85 metres over the university lawns.',
    b() { S(-40, 1005, 0, k => {
      const c = '#c9ab7e', d = '#a98a5e', w = '#e6d2a8';
      k.box(0, 0, 0, 11, 34, 11, c); k.solid(0, 0, 12, 12, 70); for (const r of [0, 1, 2, 3]) k.at(0, 0, 0, r * PI / 2, q => { q.arch(0, 0, 5.7, 11, 9, .8, [{ x: 0, w: 5, h: 4, point: 1 }], w); q.wins(-2.6, 2.6, 3, 12, 7, 3, 5.5, 1.2, 3.8, '#3a2f22', { arch: 1 }); clockFace(q, 0, 38.5, 5.4, 2.9, 0); q.gable(0, 43, 4.6, 8, 5, 1.2, w); for (const y of [10, 17.5, 25, 33.4]) q.box(0, y, 5.6, 11.6, .6, .6, w); });
      k.box(0, 34, 0, 10, 9, 10, c); for (const x of [-5.4, 5.4]) for (const z of [-5.4, 5.4]) { k.cyl(x, 0, z, 1, 44, d, { seg: 8 }); spire(k, x, 44, z, 1.1, 5, w); }
      k.cyl(0, 43, 0, 4.4, 9, c, { seg: 8 }); for (let i = 0; i < 8; i++) { const a = i * PI / 4; k.box(Math.cos(a) * 4.2, 45, Math.sin(a) * 4.2, .9, 5, .9, '#4a3a28', { ry: -a, glow: .7 }); spire(k, Math.cos(a + .39) * 4.4, 52, Math.sin(a + .39) * 4.4, .5, 3, w); } spire(k, 0, 52, 0, 4, 15, d);
      k.at(-19, 0, -2, 0, q => { q.box(0, 0, 0, 24, 12, 11, c); q.solid(0, 0, 26, 13, 18); q.gable(0, 12, 0, 11.6, 6, 25, '#8a4a34', { ry: PI / 2 }); q.arch(0, 0, 6.1, 24, 6, 1.2, [-9, -4.5, 0, 4.5, 9].map(x => ({ x, w: 3, h: 2.8, point: 1 })), w); q.wins(-9, 9, 5, 7, 0, 1, 5.6, 1.6, 2.6, '#3a2f22', { arch: 1 }); });
    }); } },
  { id: 'csmt', name: 'CSMT Station', hi: 'छत्रपती शिवाजी महाराज टर्मिनस', x: 56, z: 895, fact: 'Finished in 1888 as Victoria Terminus. A UNESCO World Heritage Site since 2004.',
    b() { S(98, 895, -PI / 2, k => {
      const c = '#c6975d', d = '#9c6a3e', w = '#ead2a2', r = '#7d3b2a';
      k.box(0, 0, -6, 66, 17, 18, c); k.solid(0, -6, 68, 20, 30); for (const s of [-1, 1]) { k.box(s * 26, 0, 6, 13, 19, 18, c); k.solid(s * 26, 6, 14, 19, 30);
        k.arch(s * 14, 0, 4, 13, 7, 1.6, [-4.3, 0, 4.3].map(x => ({ x, w: 3, h: 3.2, point: 1 })), w); k.arch(s * 14, 7, 3.6, 13, 6, 1, [-4.3, 0, 4.3].map(x => ({ x, w: 2.6, h: 2.6, point: 1 })), w); k.wins(s * 14 - 4.3, s * 14 + 4.3, 3, 7.6, 0, 1, 3.05, 2.2, 3.6, '#3b2c1c', { lit: 1 });
        k.gable(s * 26, 19, 6, 13.6, 7.5, 18.6, r); k.gable(s * 26, 19, 15.6, 11, 6.6, .8, w); k.wins(s * 26 - 3.6, s * 26 + 3.6, 3, 3, 5.6, 3, 15.1, 1.7, 3.2, '#3b2c1c', { arch: 1 }); k.cyl(s * 26, 21.5, 15.8, 1.5, .5, '#fff1cf', { rx: PI / 2, glow: .8 });
        for (const x of [-6.6, 6.6]) { k.cyl(s * 26 + x, 0, 15, 1.2, 24, d, { seg: 8 }); spire(k, s * 26 + x, 24, 15, 1.4, 6.5, w); } k.gable(s * 13, 17, -6, 18.4, 6, 26, r, { ry: PI / 2 }); for (const x of [7, 14, 21]) spire(k, s * x, 17, 3.4, .6, 4.5, w); }
      k.box(0, 0, 2, 15, 24, 15, c); k.solid(0, 2, 16, 16, 40); k.arch(0, 0, 10.2, 15, 12, 1.6, [{ x: 0, w: 6, h: 5.5, point: 1 }], w); k.wins(-4, 4, 3, 13, 5.4, 2, 9.6, 1.9, 3.4, '#3b2c1c', { arch: 1 }); clockFace(k, 0, 23, 10.4, 2.1, 0); k.gable(0, 24, 9.6, 11, 6, 1.4, w);
      for (const x of [-7.6, 7.6]) for (const z of [-5, 9.4]) { k.cyl(x, 0, z, 1.4, 30, d, { seg: 8 }); spire(k, x, 30, z, 1.6, 7.5, w); }
      k.cyl(0, 24, 2, 6.6, 6, c, { seg: 8 }); for (let i = 0; i < 8; i++) { const a = i * PI / 4 + PI / 8; k.box(Math.cos(a) * 6.2, 25, Math.sin(a) * 6.2, .9, 3.8, 2, '#3b2c1c', { ry: -a, glow: .8 }); } k.lathe(0, 30, 2, [[6.8, 0], [6.6, 2.5], [5.6, 5.6], [3.9, 8.2], [1.7, 10], [.7, 10.6]], '#8d8f86', { seg: 8, ry: PI / 8 }); for (let i = 0; i < 8; i++) { const a = i * PI / 4; k.beam([Math.cos(a) * 6.8, 30, 2 + Math.sin(a) * 6.8], [Math.cos(a) * 3.9, 38.2, 2 + Math.sin(a) * 3.9], .3, w); }
      k.cyl(0, 40.4, 2, .8, 1.6, w, { seg: 8 }); k.cyl(0, 42, 2, .45, 2.6, '#d8cdb4', { rt: .6, seg: 8 }); k.ball(0, 44.9, 2, .4, '#d8cdb4'); k.beam([.3, 44, 2], [1, 45.9, 2], .13, '#d8cdb4');
      for (let i = 0; i < 6; i++) k.lathe(-20 + i * 8, 0, -24, [[3.9, 0], [3.9, 6], [2.8, 8.4], [0, 9.2]], '#7d8a92', { seg: 16 }); k.solid(0, -24, 50, 9, 9);
    }); } },
  { id: 'crawford', name: 'Crawford Market', hi: 'क्रॉफर्ड मार्केट', x: 56, z: 806, fact: 'Opened in 1869. Rudyard Kipling\'s father designed the friezes over its doors.',
    b() { S(92, 797, -PI / 2, k => {
      const c = '#b79a72', d = '#8f7350', r = '#a8452e', w = '#e2cfa8';
      for (const s of [-1, 1]) { k.box(s * 16, 0, 0, 18, 9, 34, c); k.solid(s * 16, 0, 18, 34, 14); k.gable(s * 16, 9, 0, 19, 6.5, 35, r); k.arch(s * 16, 0, 17.3, 18, 9, .8, [-5.4, 0, 5.4].map(x => ({ x, w: 3.4, h: 4 })), w); k.wins(s * 16, s * 16, 1, 10.4, 0, 1, 17.6, 2.4, 1.8, '#3b2c1c', { arch: 1 }); for (const z of [-12, -4, 4, 12]) k.box(s * 16, 14.6, z, 3, 1.6, 4, d); }
      k.box(0, 0, 4, 14, 14, 18, c); k.solid(0, 4, 14, 18, 40); k.arch(0, 0, 13.6, 14, 12, 1.2, [-4.2, 0, 4.2].map((x, i) => ({ x, w: 3, h: i === 1 ? 6 : 4.4, point: 1 })), w); k.gable(0, 14, 13.4, 14.4, 6, 1.4, w); k.box(0, 9.6, 14.3, 10, 1.6, .3, '#efe2c0');
      k.box(-4, 14, 3, 7, 19, 7, c); for (const a of [0, 1, 2, 3]) k.at(-4, 0, 3, a * PI / 2, q => { clockFace(q, 0, 29, 3.7, 1.9, 0); q.wins(-1.5, 1.5, 2, 18, 0, 1, 3.5, 1.2, 4.6, '#3b2c1c', { arch: 1 }); q.gable(0, 33, 3.2, 6.6, 3.6, .8, w); }); k.cone(-4, 33, 3, 5.2, 13, r, { seg: 4, ry: PI / 4 }); for (const x of [-7.6, -.4]) for (const z of [-.6, 6.6]) spire(k, x, 33, z, .7, 4.5, w);
    }); const u = new Kit(); for (let i = 0; i < 9; i++) stall(u, 57, 815 - i * 4.5, -PI / 2, i); u.solids.forEach(addSolid); } },
  { id: 'wankhede', name: 'Wankhede Stadium', hi: 'वानखेडे स्टेडियम', x: -98, z: 865, fact: 'India won the 2011 Cricket World Cup final here, sealed with a six.',
    b() { buildStadium(); for (let i = 0; i < 679; i++) R(); } }, // keeps the city's random layout as it was

  { id: 'marine', name: 'Marine Drive', hi: 'मरीन ड्राइव्ह', x: -217, z: 962, fact: 'Locals call the curve of lights the Queen\'s Necklace. It runs about 3.6 kilometres.',
    b() { PARAPET.forEach(([x, z, ry], i) => { const g = i % 9, n = g === 1 ? 2 : g === 3 ? 1 : g === 6 ? 2 + (i >> 3) % 2 : 0; seawall(x, .02, z, (i * 5 >> 2) % 5 < 3 ? ry : ry + PI, n, i); }); } },
  { id: 'chowpatty', name: 'Girgaon Chowpatty', hi: 'गिरगाव चौपाटी', x: -312, z: 675, fact: 'The city beach for bhel puri, and where giant Ganesh idols are carried into the sea.',
    b() { const k = new Kit(); for (let i = 0; i < 9; i++) stall(k, -296 - i * 7, 690 - i * 4.6, 2.6, i); for (let i = 0; i < 14; i++) umbrella(k, -300 - R() * 75, 712 + R() * 26 - 4, i); k.solids.forEach(addSolid);
      k.at(-352, 0, 700, .6, q => q.solid(0, 0, 11.6, 5.4, 9)); k.solids.forEach(addSolid); BEACH.wheel = [-352, 0, 700, .6];
      for (const [x, z, r] of [[-391, 690, .35], [-398, 688, .1], [-306, 728, 2.5]]) koli(x, z, r); BEACH.solids.solids.forEach(addSolid); BEACH.solids.solids = []; } },
  { id: 'antilia', name: 'Antilia', hi: 'अँटिलिया', x: -468, z: 455, fact: 'One family\'s home: 27 storeys, 173 metres, and several floors of parking.',
    b() { S(-425, 455, -PI / 2, k => {
      k.solid(0, 0, 30, 24, 130); const g = '#7f97a6', w = '#d9dcda'; let y = 0; const D = [[26, 20, 14, 0], [22, 17, 5, 1], [31, 21, 13, 0], [20, 18, 6, 2], [33, 19, 10, 0], [25, 22, 14, 0], [19, 15, 6, 1], [30, 22, 10, 0], [21, 19, 13, 0], [28, 17, 9, 0], [17, 14, 6, 2]];
      D.forEach(([a, b, h, t], i) => { const ox = (i % 3 - 1) * 2; if (t === 1) { for (let j = -2; j <= 2; j++) { k.beam([j * 5 - 2, y, 6], [j * 5, y + h, 6], .4, w); k.beam([j * 5 + 2, y, 6], [j * 5, y + h, 6], .4, w); } k.box(0, y, 0, a * .5, h, b * .5, '#59666e', { glow: .5 }); } else if (t === 2) { k.box(0, y, 0, a * .6, h, b * .6, '#4d5a50'); for (let j = 0; j < 14; j++) k.ball((R() - .5) * a * 1.1, y + 1 + R() * 1.5, (R() - .5) * b * 1.1, 1.4, pick(['#4f7a34', '#5d8c3c', '#416a2b'], R)); } else for (let f = 0; f < h; f += 3.3) { k.box(ox, y + f, 0, a, 2.6, b, g, { glow: R() < .7 ? .4 : .08 }); k.box(ox, y + f + 2.6, 0, a + 1, .7, b + 1, w); } y += h; k.box(0, y, 0, a + 2, .8, b + 2, w); y += .8; });
      k.cyl(0, y, 0, 6, .6, '#555', { seg: 20 }); k.box(0, y + .6, 0, 1, .1, 5, '#fff');
    }); } },
  { id: 'hajiali', name: 'Haji Ali Dargah', hi: 'हाजी अली दर्गा', x: -676, z: 300, fact: 'A shrine from 1431 on an islet. High tide covers the causeway that leads to it.',
    b() { S(-708, 300, PI / 2, k => {
      const w = '#f2efe6', g = '#d8d2c0', b = '#7fb0a8';
      k.box(0, 0, -4, 44, .9, 36, g); k.box(0, .9, -8, 17, 9, 14, w); k.solid(0, -8, 18, 15, 20); k.arch(0, .9, -.6, 17, 9.4, .9, [-5.4, 0, 5.4].map((x, i) => ({ x, w: 3.4, h: i === 1 ? 4.6 : 3.6, point: 1 })), w); k.box(0, 10, -8, 18.4, .7, 15.4, b); k.cyl(0, 10.6, -8, 5, 2, w, { seg: 16 }); k.onion(0, 12.6, -8, 5.4, 8, w, { seg: 24 }); spire(k, 0, 20.2, -8, .3, 2.4, '#caa64a');
      for (const x of [-8.6, 8.6]) for (const z of [-14.8, -1.2]) { k.cyl(x, .9, z, .8, 11.5, w, { seg: 8 }); k.onion(x, 12.4, z, 1, 1.9, b); }
      k.at(16, .9, 4, 0, q => { q.cyl(0, 0, 0, 1.7, 20, w, { rt: .75, seg: 12 }); for (const y of [7, 13.4, 19]) { q.cyl(0, y, 0, 2.2, .5, b, { seg: 12 }); q.cyl(0, y + .5, 0, 2.1, .7, w, { seg: 12 }); } q.onion(0, 21, 0, 1.6, 3.2, w); q.solid(0, 0, 3.4, 3.4, 24); });
      for (const x of [-21, 21]) { k.box(x, .9, -4, .8, 3.4, 36, w); k.solid(x, -4, 1, 36, 4); } k.box(0, .9, -21.6, 43, 3.4, .8, w); k.solid(0, -21.6, 43, 1, 4); for (const s of [-1, 1]) { k.box(s * 14, .9, 13.6, 14, 3.4, .8, w); k.solid(s * 14, 13.6, 14, 1, 4); } k.arch(0, .9, 13.6, 14, 8.6, 1.4, [{ x: 0, w: 7, h: 3, point: 1 }], w); k.onion(-6, 9.5, 13.6, .9, 1.8, b); k.onion(6, 9.5, 13.6, .9, 1.8, b);
    }); const k = new Kit(); for (const s of [-1, 1]) for (let x = -668; x < -535; x += 6) { k.box(x, 0, 300 + s * 4.8, .3, .8, .3, '#e8e2d2'); k.box(x + 3, .7, 300 + s * 4.8, 6, .14, .2, '#e8e2d2'); } k.box(-600, .02, 300, 150, .05, 8, '#b5ab98'); scene.add(k.mesh(MAT.lit)); } },
  { id: 'dhobi', name: 'Dhobi Ghat', hi: 'महालक्ष्मी धोबी घाट', x: -215, z: 263, fact: 'An open-air laundry from 1890, with rows of concrete pens where the city\'s clothes are washed.',
    b() { S(-215, 308, 0, k => {
      k.box(0, .02, 0, 88, .08, 74, '#a79f90'); const cl = ['#f4f2ea', '#3f7fd0', '#e2463c', '#f0c330', '#46a06a', '#f4f2ea', '#8c5ab0', '#f08a3a', '#9fd0e8'];
      for (let r = 0; r < 6; r++) { const z = -28 + r * 11; for (let c = 0; c < 8; c++) { const x = -24 + c * 5 + (c > 3 ? 13 : 0); k.box(x, 0, z, 4, 1, .3, '#c0b7a6'); k.box(x, 0, z + 3.4, 4, 1, .3, '#c0b7a6'); k.box(x - 2, 0, z + 1.7, .3, 1, 3.6, '#c0b7a6'); k.box(x, .3, z + 1.7, 3.7, .2, 3.1, '#6fa7b5'); k.box(x + 1.1, .3, z + 1.7, .8, 1, 1.6, '#9c9484', { rx: .25 }); } for (const s of [-1, 1]) { k.solid(s * 16.5, z + 1.7, 19.5, 3.8, 1.2); for (const x of [7, 17, 27]) k.cyl(s * x, 0, z + 6.6, .08, 5, '#7a6a52', { seg: 5 }); k.beam([s * 7, 4.9, z + 6.6], [s * 27, 4.9, z + 6.6], .03, '#ddd'); k.beam([s * 7, 3, z + 6.6], [s * 27, 3, z + 6.6], .03, '#ddd'); for (let i = 0; i < 17; i++) for (const y of [4.9, 3]) if (R() < .85) { const h = 1 + R() * .7; k.box(s * (7.8 + i * 1.15), y - h, z + 6.6, 1.1, h, .05, pick(cl, R), { rx: (R() - .5) * .3 }); } } }
      for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { k.box(s * 34, 0, -30 + i * 12, 6, 3.6, 9, pick(HUES[4], R)); k.box(s * 34, 3.6, -30 + i * 12, 7, .2, 10, '#2a6fc0', { rz: s * .08 }); k.solid(s * 34, -30 + i * 12, 6, 9, 4); }
    }); } },
  { id: 'planetarium', name: 'Nehru Planetarium', hi: 'नेहरू तारांगण', x: -430, z: 150, fact: 'Worli\'s white dome opened in 1977, wrapped in a triangular concrete lattice.',
    b() { S(-430, 110, 0, k => {
      k.box(0, 0, 0, 46, .8, 46, '#cfc9bb'); k.cyl(0, .8, 0, 15, 12, '#5c7484', { seg: 32, glow: .35 }); k.solid(0, 0, 30, 30, 30); const n = 24, r = 16.2; for (let i = 0; i < n; i++) { const a = i / n * TAU, b = (i + .5) / n * TAU, c = (i - .5) / n * TAU, P = (t, y) => [Math.cos(t) * r, y, Math.sin(t) * r]; k.beam(P(a, .8), P(b, 7), .32, '#f4f1e8'); k.beam(P(a, .8), P(c, 7), .32, '#f4f1e8'); k.beam(P(b, 7), P(a, 13), .32, '#f4f1e8'); k.beam(P(c, 7), P(a, 13), .32, '#f4f1e8'); }
      k.cyl(0, 13, 0, 17, 1, '#f4f1e8', { seg: 32 }); k.dome(0, 14, 0, 14.4, '#f7f4ec', { k: .8 }); k.put(new THREE.TorusGeometry(19, .3, 8, 48), '#c9b25a', 0, 18, 0, { rx: PI / 2 + .35 }); k.ball(17.6, 11.6, 6, 1, '#d0673a'); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4; k.beam([Math.cos(a) * 20, 0, Math.sin(a) * 20], [Math.cos(a) * 19, 18 - Math.sin(a) * 6.6, Math.sin(a) * 18], .2, '#c9b25a'); }
    }); } },
  { id: 'siddhi', name: 'Siddhivinayak Temple', hi: 'सिद्धिविनायक मंदिर', x: -450, z: -100, fact: 'Consecrated in 1801. On Tuesdays the queue for Ganesh stretches down the road.',
    b() { S(-450, -64, PI, k => {
      const c = '#e6c7a6', w = '#f6ead2', d = '#c98f68'; let y = 0; const T = [[24, 7], [21, 5], [18, 5], [15, 4.6], [12, 4.4], [9, 4]];
      k.solid(0, 0, 26, 26, 40); T.forEach(([r, h], i) => { k.cyl(0, y, 0, r * .56, h, i % 2 ? c : '#e9d2b4', { seg: 6, ry: PI / 6 }); k.cyl(0, y + h, 0, r * .6, .7, w, { seg: 6, ry: PI / 6 }); for (let j = 0; j < 6; j++) k.at(0, y, 0, j * PI / 3, q => { const z = r * .56 * .87; q.arch(0, 0, z + .3, r * .46, h, .7, [{ x: 0, w: r * .2, h: h * .35, point: 1 }], w); q.box(0, .3, z - .05, r * .19, h * .6, .4, '#5a3a24', { glow: .9 }); q.onion(r * .29, h + .7, z, .7, 2, '#e0a92e'); }); y += h + .7; });
      k.cyl(0, y, 0, 4.4, 1, w, { seg: 12 }); k.arch(0, 0, 14.6, 12, 9, 2, [{ x: 0, w: 5.4, h: 4, point: 1 }], w); k.gable(0, 9, 14.6, 13, 4, 2.4, d); for (let i = 0; i < 26; i++) { const x = -6 + i * .48; k.ball(x, 6.6 - Math.sin(i / 25 * PI * 3) ** 2 * 1.1 + 1.6, 15.8, .26, i % 2 ? '#ff9a1e' : '#ffcf2e'); } k.box(0, 0, 18, 14, .5, 6, w);
      for (const s of [-1, 1]) { k.cyl(s * 9, 0, 17, .1, 13, '#888', { seg: 5 }); k.box(s * 9 + 1.2, 11, 17, 2.4, 1.6, .06, '#ff7a14'); }
    }); const g = new Kit(); g.onion(-450, 34.6, -64, 4.6, 8, '#e0a92e', { seg: 20 }); g.cyl(-450, 42, -64, .25, 4, '#e0a92e', { seg: 6 }); g.ball(-450, 43, -64, .7, '#e0a92e'); scene.add(g.mesh(MAT.gold)); } },
  { id: 'sealink', name: 'Bandra-Worli Sea Link', hi: 'वांद्रे-वरळी सागरी सेतू', x: -725, z: -400, r: 14, fact: 'Opened in 2009, 5.6 km long. Bikes are banned here in real life, so enjoy it.',
    b() { const k = new Kit(), half = BR.w / 2, c = '#cfd3d3';
      BR.S.forEach((p, i) => { if (!i) return; const a = BR.S[i - 1], ry = Math.atan2(p.x - a.x, p.z - a.z), rx = -Math.atan2(p.y - a.y, 6), y = (p.y + a.y) / 2; if (y < .15) return; k.at((p.x + a.x) / 2, y, (p.z + a.z) / 2, ry, q => { q.box(0, -1.25, 0, half * 2 + 2, 1.2, 6.5, '#a9adac', { rx }); q.box(0, -2.6, 0, half * 1.2, 1.5, 6.5, '#8f9493', { rx }); for (const s of [-1, 1]) { q.box(s * (half + .4), 0, 0, .4, .9, 6.5, '#e6e4dc', { rx }); q.box(s * (half + .4), 1.25, 0, .1, .1, 6.5, '#dcdcdc', { rx }); } }); if (i % 7 === 3 && y > 3) k.box((p.x + a.x) / 2, -3, (p.z + a.z) / 2, half * 1.3, y + .8, 2, '#999d9b', { ry }); });
      const L = BR.S.length; for (const t of [.38, .62]) { const i = Math.round(L * t), p = BR.S[i], ry = Math.atan2(p.tx, p.tz); k.at(p.x, 0, p.z, ry, q => { const H = 74; for (const s of [-1, 1]) { q.beam([s * (half + 5), -3, 0], [s * (half + 2.2), 16, 0], 1.7, c, { seg: 8 }); q.beam([s * (half + 2.2), 16, 0], [s * 1.2, 52, 0], 1.45, c, { seg: 8 }); } q.box(0, 50, 0, 4.6, H - 50, 3, c); q.box(0, 11.6, 0, half * 2 + 6, 1.7, 2.4, c); q.box(0, H, 0, 1, 1, 1, '#ff3020', { glow: 3 }); q.box(0, 52, 1.6, .5, 20, .3, '#4fc3ff', { glow: 2 }); q.box(0, 52, -1.6, .5, 20, .3, '#4fc3ff', { glow: 2 }); });
        for (let j = 1; j <= 12; j++) for (const d of [-1, 1]) { const o = BR.S[i + d * j]; if (!o || o.y < 1.5) continue; for (const s of [-1, 1]) k.beam([p.x, 52 + j * 1.6, p.z], [o.x + o.tz * s * (half + .4), o.y + .9, o.z - o.tx * s * (half + .4)], .085, '#f3f1ea', { seg: 4, glow: 1.12 }); } }
      scene.add(k.mesh(MAT.stone)); } },
  { id: 'mountmary', name: 'Mount Mary Basilica', hi: 'माउंट मेरी चर्च', x: -664, z: -884, fact: 'The present church dates from 1904. Bandra Fair fills these lanes every September.',
    b() { S(-628, -886, -PI / 2, k => {
      const c = '#c9c0ae', d = '#9d9484', r = '#7c4a3c', w = '#efe8d8'; for (let i = 0; i < 6; i++) k.box(0, 0, 19 - i * .7, 22 - i, .3 + i * .3, 3, w);
      k.box(0, 0, -3, 15, 13, 32, c); k.solid(0, -2, 20, 34, 30); k.gable(0, 13, -3, 16, 9, 33, r); k.arch(0, 1.6, 13.6, 13, 13, 1.2, [{ x: 0, w: 4.4, h: 4.6, point: 1 }], c); k.gable(0, 14.6, 13.6, 13, 8, 1.2, c); k.cyl(0, 13.6, 14.1, 2.3, .4, '#7fb4e0', { rx: PI / 2, seg: 20, glow: .9 }); for (let i = 0; i < 8; i++) k.beam([0, 13.6, 14.6], [Math.cos(i * PI / 4) * 2.3, 13.6 + Math.sin(i * PI / 4) * 2.3, 14.6], .13, w);
      for (const s of [-1, 1]) { k.box(s * 8.6, 0, 12.5, 5, 23, 5, c); for (const y of [7, 14, 22.6]) k.box(s * 8.6, y, 12.5, 5.6, .5, 5.6, w); for (const a of [0, 1, 2, 3]) k.at(s * 8.6, 0, 12.5, a * PI / 2, q => { q.wins(0, 0, 1, 9, 7, 2, 2.45, 1.4, 3.4, '#3a352e', { arch: 1, lit: 1 }); }); k.cone(s * 8.6, 23, 12.5, 3.5, 14, d, { seg: 8 }); k.box(s * 8.6, 36.6, 12.5, .2, 2.6, .2, w); k.box(s * 8.6, 38, 12.5, 1.4, .2, .2, w); for (const x of [-2.3, 2.3]) for (const z of [-2.3, 2.3]) spire(k, s * 8.6 + x, 23, 12.5 + z, .5, 3.6, w); for (let i = 0; i < 6; i++) { k.at(s * 7.6, 0, 6 - i * 4.4, s * PI / 2, q => { q.wins(0, 0, 1, 4, 0, 1, 0, 1.6, 4, '#5a86b8', { arch: 1, lit: 1 }); }); k.box(s * 8.2, 0, 8.2 - i * 4.4, 1.4, 10, .9, d); } }
    }); } },
  { id: 'juhu', name: 'Juhu Beach', hi: 'जुहू बीच', x: -768, z: -1240, r: 20, fact: 'Six kilometres of sand, sunset cricket and pav bhaji.',
    b() { const k = new Kit(); for (let i = 0; i < 12; i++) stall(k, -752, -1175 - i * 7.5 - (i > 6 ? 32 : 0), -PI / 2, i); for (let i = 0; i < 22; i++) umbrella(k, -795 + R() * 26, -1160 - R() * 210, i);
      for (let i = 0; i < 5; i++) { koli(-796 - (i % 2) * 3, -1128 - i * 55, 1.3 + R() * .5); if (i % 2 === 0) koli(-795, -1133.5 - i * 55, 1.15 + R() * .4); } BEACH.solids.solids.forEach(addSolid); BEACH.solids.solids = [];
      const sc = new Kit(); sc.at(-784, 0, -1240, -PI / 2, q => { q.cone(-9, 0, 0, 3, 2.4, '#d3b27a', { seg: 9 }); q.cyl(-9, 1.4, 0, .9, 2, '#d8b981', { seg: 8 }); q.cone(-9, 3.4, 0, 1, 1.2, '#d3b27a', { seg: 8 }); }); scene.add(sc.mesh(groundMat)); k.solids.forEach(addSolid);
      const t = textTex(1024, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.font = '200px "Yatra One",serif'; g.textAlign = 'center'; g.lineWidth = 18; g.strokeStyle = '#fff6df'; g.strokeText('JUHU जुहू', w / 2, 190, 980); g.fillStyle = '#e8322a'; g.fillText('JUHU जुहू', w / 2, 190, 980); }); const m = new THREE.Mesh(new THREE.PlaneGeometry(26, 6.5), new THREE.MeshStandardMaterial({ map: t, transparent: true, alphaTest: .4, side: THREE.DoubleSide, emissiveMap: t, emissive: '#fff', emissiveIntensity: .35 })); m.position.set(-788, 4.4, -1262); m.rotation.y = PI / 2; scene.add(m); } },
  { id: 'pagoda', name: 'Global Vipassana Pagoda', hi: 'विश्व विपश्यना पॅगोडा', x: -664, z: -1735, fact: 'Opened in 2009. Its meditation hall sits under the largest stone dome built without pillars.',
    b() { S(-585, -1735, -PI / 2, k => {
      const w = '#efe6d0', r = '#b5552e'; k.cyl(0, 0, 0, 52, 1.4, w, { seg: 8, ry: PI / 8 }); k.cyl(0, 1.4, 0, 44, 4, '#e3d3ae', { seg: 8, ry: PI / 8 }); k.solid(0, 0, 76, 76, 60); k.solid(0, 0, 76, 76, 60, PI / 4);
      for (let i = 0; i < 8; i++) k.at(0, 0, 0, i * PI / 4, q => { q.arch(0, 1.4, 41, 32, 4.4, .8, [-12, -7, -2.4, 2.4, 7, 12].map(x => ({ x, w: 2.8, h: 1.7 })), w); });
      for (const a of [-.5, .5]) k.at(Math.sin(a) * 56, 0, Math.cos(a) * 56, 0, q => { q.box(0, 0, 0, 5, 5, 5, w); q.cone(0, 5, 0, 4, 3, r, { seg: 4, ry: PI / 4 }); q.cone(0, 7, 0, 2.6, 4, '#d9a32c', { seg: 4, ry: PI / 4 }); q.solid(0, 0, 5, 5, 9); }); k.arch(0, 0, 58, 14, 11, 2.4, [{ x: 0, w: 6, h: 5, point: 1 }], r); for (const x of [-5, 0, 5]) k.cone(x, 11, 58, 1.5, 6, '#e0a92e', { seg: 8 });
    }); const g = new Kit(); g.lathe(-585, 5, -1735, [[42, 0], [41, 3], [36, 4], [35, 8], [30.5, 9], [30, 13], [27.5, 14], [27, 19], [25, 26], [20, 34], [13, 41], [9.4, 46], [9.8, 47], [7.6, 50], [7.9, 51], [6, 54], [6.2, 55], [4.6, 58.5], [4.8, 59.5], [3.2, 64], [3.6, 66], [1.6, 74], [.5, 84], [.05, 92]], '#e3a92f', { seg: 48 }); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; g.cone(-585 + Math.cos(a) * 38, 9, -1735 + Math.sin(a) * 38, 1.6, 7, '#e3a92f', { seg: 8 }); } scene.add(g.mesh(MAT.gold)); } },
  { id: 'elephanta', name: 'Elephanta Caves', hi: 'घारापुरी लेणी', x: 752, z: 1000, fact: 'Rock-cut temples from around the 5th to 6th centuries. The three-faced Shiva is over 5 metres tall.',
    b() { S(778, 1000, -PI / 2, k => {
      const c = '#77695a', d = '#5c5146', l = '#8d7d6a'; k.box(0, 0, -16, 60, 15, 4, '#2c2620'); k.box(0, 10.5, -4, 62, 9, 24, c); for (const s of [-1, 1]) { k.box(s * 29, 0, -4, 8, 14, 24, c); k.solid(s * 29, -4, 8, 24, 20); } k.solid(0, -15, 60, 4, 20); for (let i = 0; i < 34; i++) { k.put(GEO.ico, pick([c, d, l], R), (R() - .5) * 68, 15.5 + R() * 5, 6.5 - R() * 18, { s: [4 + R() * 5, 2.4 + R() * 2.4, 3 + R() * 3], ry: R() * 6 }); }
      for (const z of [6, -3]) for (let i = 0; i < 6; i++) { const x = -20 + i * 8; if (z < 0 && (i === 2 || i === 3)) continue; k.box(x, 0, z, 2.4, 3.6, 2.4, l); k.cyl(x, 3.6, z, 1.05, 4.8, l, { seg: 14 }); k.ball(x, 8.7, z, 1, l, { s: [1.5, .6, 1.5] }); k.box(x, 9.2, z, 2.6, 1.4, 2.6, l); k.solid(x, z, 2.4, 2.4, 11); }
      k.at(0, 0, -12, 0, q => { const s = '#c9ad86'; q.box(0, 0, 0, 14, 1.6, 3, l); q.ball(0, 2.7, 0, 1, s, { s: [5.2, 1.6, 1.6] }); for (const [x, a, m] of [[0, 0, 1], [-2.9, -.95, .92], [2.9, .95, .92]]) q.at(x, 5.3, x ? -.4 : .5, a, f => { f.ball(0, 0, 0, 1, s, { s: [1.55, 2, 1.5] }); f.cyl(0, 1, -.2, 1.55, 2.6, '#a08865', { rt: .62, seg: 12 }); f.ball(0, 3.7, -.2, .9, '#a08865'); f.box(0, -.55, 1.38, .42, .95, .4, s); f.box(0, -1.05, 1.35, .85, .22, .24, '#8a7050'); for (const e of [-1, 1]) { f.ball(e * .58, .2, 1.28, .3, '#8f7655', { s: [.36, .13, .2] }); f.ball(e * 1.5, -.5, .1, .4, s, { s: [.25, .8, .35] }); } }, m); for (const x of [-6, 6]) q.box(x, 1.6, .6, .5, .9, .5, '#ff9a30', { glow: 3 }); }, 1.02);
    }); S(728, 1016, -.8, k => { const g = '#8d8579'; k.ball(0, 3, 0, 1, g, { s: [1.8, 1.8, 2.8] }); k.ball(0, 3.8, 3, 1, g, { s: [1.3, 1.4, 1.2] }); k.beam([0, 3.5, 4], [0, 1, 4.6], .42, g); k.beam([0, 1, 4.6], [0, .6, 5.4], .32, g); for (const s of [-1, 1]) { k.ball(s * 1.5, 4, 2.6, 1, g, { s: [.25, 1.3, 1] }); k.beam([s * .7, 3.2, 4], [s * .9, 2.7, 5.2], .14, '#e8dfc8'); for (const z of [-1.7, 1.7]) k.cyl(s * 1.1, 0, z, .62, 2.6, g, { seg: 9 }); } k.solid(0, .5, 4, 7, 6); }); } }
];
function S(x, z, ry, fn) { const k = new Kit(); k.at(x, 0, z, ry, fn); if (k.p.length) scene.add(k.mesh(MAT.stone)); k.solids.forEach(addSolid); }
const BEACH = { stall: [], umb: [], koli: [], wall: [], sit: { man: [], sari: [], girl: [], lad: [] }, solids: new Kit() }; // placed as detailed models in traffic.js
function stall(k, x, z, ry, i) { BEACH.stall.push([x, .02, z, ry - PI / 2]); k.at(x, 0, z, ry, q => q.solid(0, 0, 3.2, 2, 3)); }
function umbrella(k, x, z, i) { if (landAt(x - 2, z) && landAt(x + 2, z) && landAt(x, z + 2)) BEACH.umb.push([x, .02, z, i * 2.4, ['#b03028', '#2a6a9c', '#c98a1e', '#3c7a4e', '#a8487a', '#c05a24'][i % 6]]); }
function koli(x, z, ry) { const i = BEACH.koli.length; BEACH.koli.push([x, -.1, z, ry, ['#1f5c8a', '#a03a26', '#2c6e54', '#b8862c', '#3d4f96'][i % 5], (i % 3 - 1) * .07]); BEACH.solids.solid(x, z, 2.1, 7.4, 1.7, ry); } // Koli fishing boat pulled up on the sand
// three metres of parapet with n people on it, looking along +z of the wall's right
function seawall(x, y, z, ry, n, i) { { BEACH.wall.push([x, y, z, ry - PI / 2]); const k = new Kit(); k.solid(x, z, 3, .8, n ? 1.5 : .6, ry); k.solids.forEach(addSolid); } const L = ['man', 'girl', 'lad', 'sari'], c = ['#7f8ea0', '#a8472e', '#38617e', '#b08a3a', '#556b4a', '#8a3a5c', '#cfc8ba']; for (let q = 0; q < n; q++) { const o = n === 1 ? .3 : (q - (n - 1) / 2) * .68, h = L[(i * 3 + q) % 4]; BEACH.sit[h].push([x + Math.cos(ry) * o + Math.sin(ry) * .16, y + .5, z - Math.sin(ry) * o + Math.cos(ry) * .16, ry + (q % 2 ? -.2 : .16) + (i % 5 - 2) * .05, c[(i * 2 + q) % 7]]); } }
LANDMARKS.forEach(l => { l.b(); l.r ||= 13; });

// Ferry jetties: Gateway <-> Elephanta
const FERRY = [{ x: 190, z: 1195, to: 'Elephanta Island', yaw: PI / 2 }, { x: 662, z: 1000, to: 'Gateway of India', yaw: -PI / 2 }];
{ const g = wheelGeo(PROPS.jetty), m = wheelMat(PROPS.jetty, 0, PTEX.props); for (const [x, z] of [[207, 1195], [636, 1000]]) { const j = new THREE.Mesh(g, m); j.position.set(x, .02, z); j.castShadow = j.receiveShadow = true; scene.add(j); } }
{ const B = [], m = inst(wheelGeo(PROPS.ferry), wheelMat(PROPS.ferry, 0, PTEX.props, .5), 24); scene.add(m); for (let i = 0; i < 24; i++) { m.setColorAt(i, _c.set(['#2c6c9c', '#7c2f24', '#94702a', '#2b6b54'][i % 4])); B.push({ m, i, a: Math.random() * TAU, x: B.length % 3 ? 440 + Math.random() * 120 : -560 + Math.random() * 60, z: B.length % 3 ? 900 + Math.random() * 380 : 1020 + Math.random() * 160, r: 25 + Math.random() * 45, v: (.03 + Math.random() * .04) * (Math.random() < .5 ? 1 : -1) }); }
  SPIN.push((dt, t) => { for (const b of B) { b.a += b.v * dt; const x = b.x + Math.cos(b.a) * b.r, z = b.z + Math.sin(b.a) * b.r; setI(b.m, b.i, x, -2.12 + Math.sin(t * 1.3 + b.i) * .12, z, -b.a + (b.v > 0 ? 0 : PI), 1, Math.sin(t + b.i) * .04, Math.cos(t * 1.1 + b.i) * .06); b.m.instanceMatrix.needsUpdate = true; } }); }

// Beacons
const beacons = LANDMARKS.map(l => {
  const g = new THREE.Group(), y = l.id === 'sealink' ? 15 : 0;
  const m = new THREE.Mesh(new THREE.CylinderGeometry(l.r * .3, l.r * .3, 3.4, 40, 1, true), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { time: U.time, c: { value: C('#ffb300') } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform float time;uniform vec3 c;void main(){float a=pow(1.-u.y,1.7)*(.62+.1*sin(time*2.5));gl_FragColor=vec4(c*a*.75,1.);}' }));
  m.position.y = 1.85; g.add(m); g.position.set(l.x, y, l.z); scene.add(g); l.beam = m; l.y = y; return g;
});
