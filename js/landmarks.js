// Twenty landmarks. Each entry: beacon position, name, Marathi name, one true fact, and a builder.
// Local space: +z is the front; ry turns it to face the street.
const SPIN = []; // things that move every frame: fn(dt, t)
const clockFace = (k, x, y, z, r, ry) => k.at(x, y, z, ry, q => { q.cyl(0, 0, 0, r, .3, '#fff1cf', { rx: PI / 2, seg: 24, glow: .9 }); q.cyl(0, 0, -.05, r * 1.15, .25, '#4a3a28', { rx: PI / 2, seg: 24 }); q.box(0, 0, .3, r * .1, r * .8, .1, '#15110c'); q.box(r * .25, -.05, .3, r * .6, r * .1, .1, '#15110c'); });
const spire = (k, x, y, z, r, h, c) => { k.cone(x, y, z, r, h, c, { seg: 8 }); k.cyl(x, y + h * .97, z, .08, h * .2, '#caa64a', { seg: 5 }); k.ball(x, y + h * 1.02, z, .25, '#caa64a'); };
const LANDMARKS = [
  { id: 'gateway', r: 10, name: 'Gateway of India', hi: 'गेटवे ऑफ इंडिया', x: 148, z: 1195, fact: 'Finished in 1924. The last British troops marched out through this arch in 1948.',
    b() { ownRandom(139, 139, () => { S(165, 1195, PI / 2, MON.gateway); S(165, 1195, 0, k => { k.box(16, .03, 0, 30, .08, 70, '#c4b59b'); k.cyl(-8, 0, 30, 1.6, 2.6, '#8a8174', { seg: 8 }); k.box(-8, 2.6, 30, 3.4, .6, 1.4, '#4a4438'); k.box(-8, 3.2, 30, 1, 2.6, .8, '#4a4438'); k.solid(-8, 30, 3.4, 3.4, 6); }); }); } },
  { id: 'taj', name: 'Taj Mahal Palace', hi: 'ताजमहाल पॅलेस', x: 113, z: 1222, fact: 'Opened in 1903, two decades before the Gateway was built in front of it.',
    b() { ownRandom(366, 366, () => { S(66, 1212, PI / 2, MON.taj); }); } },
  { id: 'museum', name: 'CSMVS Museum', hi: 'छत्रपती शिवाजी महाराज वस्तुसंग्रहालय', x: 66, z: 1092, fact: 'Opened to the public in 1922. The dome borrows from Bijapur\'s Gol Gumbaz.',
    b() { ownRandom(53, 53, () => { S(66, 1122, PI, MON.museum); }); } },
  { id: 'bse', name: 'Bombay Stock Exchange', hi: 'मुंबई शेअर बाजार', x: 80, z: 1050, fact: 'Founded in 1875 under a banyan tree, it is the oldest stock exchange in Asia.',
    b() { ownRandom(66, 66, () => { S(80, 1018, 0, MON.bse);
      const t = textTex(2048, 64, (g, w, h) => { g.fillStyle = '#080a08'; g.fillRect(0, 0, w, h); g.font = '700 46px Mukta,sans-serif'; g.fillStyle = '#58ff8a'; const up = 'BULLS ▲  VADA PAV ▲  LOCAL TRAINS ▲  CUTTING CHAI ▲  MONSOON ▲  '; g.fillText(up, 10, 49, 1500); g.fillStyle = '#ff5a4a'; g.fillText('PARKING ▼  TRAFFIC ▼  ', 1530, 49, 508); }); t.wrapS = THREE.RepeatWrapping; t.repeat.x = .5;
      for (const a of [0, 1, 2, 3]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(a % 2 ? 26 : 30, 1.9), new THREE.MeshBasicMaterial({ map: t })); m.position.set(80 + [0, 15.1, 0, -15.1][a], 7.4, 1018 + [13.1, 0, -13.1, 0][a]); m.rotation.y = a * PI / 2; scene.add(m); } SPIN.push(dt => { t.offset.x += dt * .06; }); }); } },
  { id: 'rajabai', name: 'Rajabai Clock Tower', hi: 'राजाबाई टॉवर', x: -60, z: 1032, fact: 'Completed in 1878 and styled on Big Ben. It stands 85 metres over the university lawns.',
    b() { ownRandom(160, 160, () => { S(-40, 1005, 0, MON.rajabai); }); } },
  { id: 'csmt', name: 'CSMT Station', hi: 'छत्रपती शिवाजी महाराज टर्मिनस', x: 56, z: 895, fact: 'Finished in 1888 as Victoria Terminus. A UNESCO World Heritage Site since 2004.',
    b() { ownRandom(144, 144, () => { S(98, 895, -PI / 2, MON.csmt); }); } },
  { id: 'crawford', name: 'Crawford Market', hi: 'क्रॉफर्ड मार्केट', x: 56, z: 806, fact: 'Opened in 1869. Rudyard Kipling\'s father designed the friezes over its doors.',
    b() { ownRandom(65, 65, () => { S(92, 797, -PI / 2, MON.crawford); const u = new Kit(); for (let i = 0; i < 9; i++) stall(u, 57, 815 - i * 4.5, -PI / 2, i); u.solids.forEach(addSolid); }); } },
  { id: 'wankhede', name: 'Wankhede Stadium', hi: 'वानखेडे स्टेडियम', x: -98, z: 865, fact: 'India won the 2011 Cricket World Cup final here, sealed with a six.',
    b() { buildStadium(); for (let i = 0; i < 679; i++) R(); } }, // keeps the city's random layout as it was

  { id: 'marine', name: 'Marine Drive', hi: 'मरीन ड्राइव्ह', x: -217, z: 962, fact: 'Locals call the curve of lights the Queen\'s Necklace. It runs about 3.6 kilometres.',
    b() { PARAPET.forEach(([x, z, ry], i) => { const g = i % 9, n = g === 1 ? 2 : g === 3 ? 1 : g === 6 ? 2 + (i >> 3) % 2 : 0; seawall(x, .02, z, (i * 5 >> 2) % 5 < 3 ? ry : ry + PI, n, i); }); } },
  { id: 'chowpatty', name: 'Girgaon Chowpatty', hi: 'गिरगाव चौपाटी', x: -312, z: 675, fact: 'The city beach for bhel puri, and where giant Ganesh idols are carried into the sea.',
    b() { const k = new Kit(); for (let i = 0; i < 9; i++) stall(k, -296 - i * 7, 690 - i * 4.6, 2.6, i); for (let i = 0; i < 14; i++) umbrella(k, -300 - R() * 75, 712 + R() * 26 - 4, i); k.solids.forEach(addSolid);
      k.at(-352, 0, 700, .6, q => q.solid(0, 0, 11.6, 5.4, 9)); k.solids.forEach(addSolid); BEACH.wheel = [-352, 0, 700, .6];
      for (const [x, z, r] of [[-391, 690, .35], [-398, 688, .1], [-306, 728, 2.5]]) koli(x, z, r); BEACH.solids.solids.forEach(addSolid); BEACH.solids.solids = []; } },
  { id: 'antilia', name: 'Antilia', hi: 'अँटिलिया', x: -468, z: 455, fact: 'One family\'s home: 27 storeys, 173 metres, and several floors of parking.',
    b() { ownRandom(233, 233, () => { S(-425, 455, -PI / 2, MON.antilia); }); } },
  { id: 'hajiali', name: 'Haji Ali Dargah', hi: 'हाजी अली दर्गा', x: -676, z: 300, fact: 'A shrine from 1431 on an islet. High tide covers the causeway that leads to it.',
    b() { ownRandom(126, 126, () => { S(-708, 300, PI / 2, MON.hajiali); const k = new Kit(); for (const s of [-1, 1]) for (let x = -668; x < -535; x += 6) { k.box(x, 0, 300 + s * 4.8, .3, .8, .3, '#e8e2d2'); k.box(x + 3, .7, 300 + s * 4.8, 6, .14, .2, '#e8e2d2'); } k.box(-600, .02, 300, 150, .05, 8, '#b5ab98'); scene.add(k.mesh(MAT.lit)); }); } },
  { id: 'dhobi', name: 'Dhobi Ghat', hi: 'महालक्ष्मी धोबी घाट', x: -215, z: 263, fact: 'An open-air laundry from 1890, with rows of concrete pens where the city\'s clothes are washed.',
    b() { S(-215, 308, 0, k => {
      k.box(0, .02, 0, 88, .08, 74, '#a79f90'); const cl = ['#f4f2ea', '#3f7fd0', '#e2463c', '#f0c330', '#46a06a', '#f4f2ea', '#8c5ab0', '#f08a3a', '#9fd0e8'];
      for (let r = 0; r < 6; r++) { const z = -28 + r * 11; for (let c = 0; c < 8; c++) { const x = -24 + c * 5 + (c > 3 ? 13 : 0); k.box(x, 0, z, 4, 1, .3, '#c0b7a6'); k.box(x, 0, z + 3.4, 4, 1, .3, '#c0b7a6'); k.box(x - 2, 0, z + 1.7, .3, 1, 3.6, '#c0b7a6'); k.box(x, .3, z + 1.7, 3.7, .2, 3.1, '#6fa7b5'); k.box(x + 1.1, .3, z + 1.7, .8, 1, 1.6, '#9c9484', { rx: .25 }); } for (const s of [-1, 1]) { k.solid(s * 16.5, z + 1.7, 19.5, 3.8, 1.2); for (const x of [7, 17, 27]) k.cyl(s * x, 0, z + 6.6, .08, 5, '#7a6a52', { seg: 5 }); k.beam([s * 7, 4.9, z + 6.6], [s * 27, 4.9, z + 6.6], .03, '#ddd'); k.beam([s * 7, 3, z + 6.6], [s * 27, 3, z + 6.6], .03, '#ddd'); for (let i = 0; i < 17; i++) for (const y of [4.9, 3]) if (R() < .85) { const h = 1 + R() * .7; k.box(s * (7.8 + i * 1.15), y - h, z + 6.6, 1.1, h, .05, pick(cl, R), { rx: (R() - .5) * .3 }); } } }
      for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { k.box(s * 34, 0, -30 + i * 12, 6, 3.6, 9, pick(HUES[4], R)); k.box(s * 34, 3.6, -30 + i * 12, 7, .2, 10, '#2a6fc0', { rz: s * .08 }); k.solid(s * 34, -30 + i * 12, 6, 9, 4); }
    }); } },
  { id: 'planetarium', name: 'Nehru Planetarium', hi: 'नेहरू तारांगण', x: -430, z: 150, fact: 'Worli\'s white dome opened in 1977, wrapped in a triangular concrete lattice.',
    b() { ownRandom(105, 105, () => { S(-430, 110, 0, MON.planetarium); }); } },
  { id: 'siddhi', name: 'Siddhivinayak Temple', hi: 'सिद्धिविनायक मंदिर', x: -450, z: -100, fact: 'Consecrated in 1801. On Tuesdays the queue for Ganesh stretches down the road.',
    b() { ownRandom(121, 121, () => { S(-450, -64, PI, MON.siddhi); }); } },
  { id: 'sealink', name: 'Bandra-Worli Sea Link', hi: 'वांद्रे-वरळी सागरी सेतू', x: -725, z: -400, r: 14, fact: 'Opened in 2009, 5.6 km long. Bikes are banned here in real life, so enjoy it.',
    b() { const k = new Kit(), half = BR.w / 2, c = '#cfd3d3';
      BR.S.forEach((p, i) => { if (!i) return; const a = BR.S[i - 1], ry = Math.atan2(p.x - a.x, p.z - a.z), rx = -Math.atan2(p.y - a.y, 6), y = (p.y + a.y) / 2; if (y < .15) return; k.at((p.x + a.x) / 2, y, (p.z + a.z) / 2, ry, q => { q.box(0, -1.25, 0, half * 2 + 2, 1.2, 6.5, '#a9adac', { rx }); q.box(0, -2.6, 0, half * 1.2, 1.5, 6.5, '#8f9493', { rx }); for (const s of [-1, 1]) { q.box(s * (half + .4), 0, 0, .4, .9, 6.5, '#e6e4dc', { rx }); q.box(s * (half + .4), 1.25, 0, .1, .1, 6.5, '#dcdcdc', { rx }); } }); if (i % 7 === 3 && y > 3) k.box((p.x + a.x) / 2, -3, (p.z + a.z) / 2, half * 1.3, y + .8, 2, '#999d9b', { ry }); });
      const L = BR.S.length; for (const t of [.38, .62]) { const i = Math.round(L * t), p = BR.S[i], ry = Math.atan2(p.tx, p.tz); k.at(p.x, 0, p.z, ry, q => { const H = 74; for (const s of [-1, 1]) { q.beam([s * (half + 5), -3, 0], [s * (half + 2.2), 16, 0], 1.7, c, { seg: 8 }); q.beam([s * (half + 2.2), 16, 0], [s * 1.2, 52, 0], 1.45, c, { seg: 8 }); } q.box(0, 50, 0, 4.6, H - 50, 3, c); q.box(0, 11.6, 0, half * 2 + 6, 1.7, 2.4, c); q.box(0, H, 0, 1, 1, 1, '#ff3020', { glow: 3 }); q.box(0, 52, 1.6, .5, 20, .3, '#4fc3ff', { glow: 2 }); q.box(0, 52, -1.6, .5, 20, .3, '#4fc3ff', { glow: 2 }); });
        for (let j = 1; j <= 12; j++) for (const d of [-1, 1]) { const o = BR.S[i + d * j]; if (!o || o.y < 1.5) continue; for (const s of [-1, 1]) k.beam([p.x, 52 + j * 1.6, p.z], [o.x + o.tz * s * (half + .4), o.y + .9, o.z - o.tx * s * (half + .4)], .085, '#f3f1ea', { seg: 4, glow: 1.12 }); } }
      scene.add(k.mesh(MAT.stone)); } },
  { id: 'mountmary', name: 'Mount Mary Basilica', hi: 'माउंट मेरी चर्च', x: -664, z: -884, fact: 'The present church dates from 1904. Bandra Fair fills these lanes every September.',
    b() { ownRandom(124, 124, () => { S(-628, -886, -PI / 2, MON.mountmary); }); } },
  { id: 'juhu', name: 'Juhu Beach', hi: 'जुहू बीच', x: -768, z: -1240, r: 20, fact: 'Six kilometres of sand, sunset cricket and pav bhaji.',
    b() { const k = new Kit(); for (let i = 0; i < 12; i++) stall(k, -752, -1175 - i * 7.5 - (i > 6 ? 32 : 0), -PI / 2, i); for (let i = 0; i < 22; i++) umbrella(k, -795 + R() * 26, -1160 - R() * 210, i);
      for (let i = 0; i < 5; i++) { koli(-796 - (i % 2) * 3, -1128 - i * 55, 1.3 + R() * .5); if (i % 2 === 0) koli(-795, -1133.5 - i * 55, 1.15 + R() * .4); } BEACH.solids.solids.forEach(addSolid); BEACH.solids.solids = [];
      const sc = new Kit(); sc.at(-784, 0, -1240, -PI / 2, q => { q.cone(-9, 0, 0, 3, 2.4, '#d3b27a', { seg: 9 }); q.cyl(-9, 1.4, 0, .9, 2, '#d8b981', { seg: 8 }); q.cone(-9, 3.4, 0, 1, 1.2, '#d3b27a', { seg: 8 }); }); scene.add(sc.mesh(groundMat)); k.solids.forEach(addSolid);
      const t = textTex(1024, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.font = '200px "Yatra One",serif'; g.textAlign = 'center'; g.lineWidth = 18; g.strokeStyle = '#fff6df'; g.strokeText('JUHU जुहू', w / 2, 190, 980); g.fillStyle = '#e8322a'; g.fillText('JUHU जुहू', w / 2, 190, 980); }); const m = new THREE.Mesh(new THREE.PlaneGeometry(26, 6.5), new THREE.MeshStandardMaterial({ map: t, transparent: true, alphaTest: .4, side: THREE.DoubleSide, emissiveMap: t, emissive: '#fff', emissiveIntensity: .35 })); m.position.set(-788, 4.4, -1262); m.rotation.y = PI / 2; scene.add(m); } },
  { id: 'pagoda', name: 'Global Vipassana Pagoda', hi: 'विश्व विपश्यना पॅगोडा', x: -664, z: -1735, fact: 'Opened in 2009. Its meditation hall sits under the largest stone dome built without pillars.',
    b() { ownRandom(37, 37, () => { S(-585, -1735, -PI / 2, MON.pagoda); }); } },
  { id: 'elephanta', name: 'Elephanta Caves', hi: 'घारापुरी लेणी', x: 752, z: 1000, fact: 'Rock-cut temples from around the 5th to 6th centuries. The three-faced Shiva is over 5 metres tall.',
    b() { ownRandom(391, 391, () => { S(778, 1000, -PI / 2, MON.elephanta); S(728, 1016, -.8, MON.elephant); }); } },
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
