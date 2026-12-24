// Street life: taxis, rickshaws, BEST buses, trucks, cars, metro, walkers
const T = { matte: { glow: -1 } };
const VSPEC = { taxi: { n: 46, l: 4, w: 1.6, v: 13 }, auto: { n: 24, l: 2.6, w: 1.3, v: 10 }, bus: { n: 13, l: 9.4, w: 2.5, v: 10 }, truck: { n: 9, l: 7, w: 2.3, v: 10 }, car: { n: 14, l: 4.1, w: 1.7, v: 15 }, suv: { n: 9, l: 4.2, w: 1.84, v: 15 } };
const PAINTC = ['#dcdcd8', '#a4a9ae', '#6a1214', '#13284a', '#141517', '#8d7f62', '#2d4a40', '#c9c9c4', '#54585c'];
const cars = []; const TR = ROADS.filter(r => r.S.length > 40);
const VG = {}, VL = {}, VM = {}; for (const t of ['taxi', 'auto', 'bus', 'truck', 'car', 'suv', 'scoot', 'moto']) { VG[t] = wheelGeo(WHEELS[t + '_hi']); VL[t] = wheelGeo(WHEELS[t + '_lo']); VM[t] = wheelMat(WHEELS[t + '_hi']); }
for (const t in VSPEC) { const s = VSPEC[t], n = isTouch ? Math.ceil(s.n * .6) : s.n, tinted = t === 'car' || t === 'suv'; s.m = new Fleet(VG[t], VL[t], VM[t], n, LOW ? 26 : 60, tinted); for (let i = 0; i < n; i++) { const col = tinted ? C(pick(PAINTC)) : null; cars.push({ t, col, sp: s, i, road: TR[0], s: 0, dir: 1, v: 0, vt: s.v * (.75 + Math.random() * .5), x: 0, y: -50, z: 0, yaw: 0, kx: 0, kz: 0, spin: 0, off: 0, dg: 0, dt: 0, lane: 1, stop: 0, honk: 0 }); } }
parkBlobs(CLUTTER.car, 2.6, 4.9);
{ const old = CLUTTER.car.filter((p, i) => p[2] > -300 && i % 5 < 3), nw = CLUTTER.car.filter(p => !old.includes(p)); CLUTTER.car = nw; chunked(old, VG.taxi, wheelMat(WHEELS.taxi_hi, 0), (m, i, p) => setI(m, i, p[0], p[1], p[2], p[3]), 170, 120); }
{ const g = VG.car, s = VG.suv; chunked(CLUTTER.car.filter((p, i) => i % 3), g, wheelMat(WHEELS.car_hi, 0), (m, i, p) => { setI(m, i, p[0], p[1], p[2], p[3]); m.setColorAt(i, _c.set(p[4])); }, 170, 120); chunked(CLUTTER.car.filter((p, i) => !(i % 3)), s, wheelMat(WHEELS.suv_hi, 0), (m, i, p) => { setI(m, i, p[0], p[1], p[2], p[3]); m.setColorAt(i, _c.set(p[4])); }, 170, 120); }
{ // footpath: vendor carts, sacks, cartons, bins and garbage bags from js/props.js. [item, places, shadow size, sight distance]
  const off = (p, x, z, r) => [p[0] + Math.cos(p[3]) * x + Math.sin(p[3]) * z, p[1], p[2] - Math.sin(p[3]) * x + Math.cos(p[3]) * z, p[3] + r], C = CLUTTER, sig = (x, y, z) => C.sig.map(p => { const q = off(p, x, z, 0); q[1] += y; return q; });
  const headMat = glowMat(PROPS.head, 'totalEmissiveRadiance+=vec3(.04,1.,.35)*3.*(1.-smoothstep(.05,.085,length(vO.xy-vec2(0.,.178))))*step(.15,vN0.z);');
  for (const [t, l, w, d, far] of [['fruit', C.cart.filter((p, i) => i % 2).map(p => off(p, 0, 0, -PI / 2)), 1.5, 2.7, 150], ['veg', C.cart.filter((p, i) => !(i % 2)).map(p => off(p, 0, 0, -PI / 2)), 1.5, 2.7, 150], ['sack', C.sack, 1.25, 2.8, 110], ['carton', C.sack.filter((p, i) => i % 3).map(p => off(p, .82, -.3, .12)), .95, 1.7, 110], ['bin', C.bin, .95, 1.2, 110], ['bags', C.bin.filter((p, i) => i % 3).map(p => off(p, .72, 0, .1)), .9, 1.7, 100],
    ['stall', C.stall.map(p => off(p, 0, 0, -PI / 2)), 1.4, 2.5, 170], ['box', C.box.map(p => off(p, 0, 0, -PI / 2)), .95, 1.6, 120], ['barr', C.barr.map(p => off(p, 0, 0, -PI / 2)), .8, 1.8, 135], ['dog', C.dog, .55, 1.15, 90], ['pole', C.sig, .7, .7, 260], ['head', sig(0, 3.2, .26), 0, 0, 260], ['head', sig(2.5, 3.9, .26), 0, 0, 260]]) {
    if (w) parkBlobs(l, w, d); chunked(l, wheelGeo(PROPS[t]), t === 'head' ? headMat : wheelMat(PROPS[t], 0, PTEX.props, t === 'stall' ? .45 : t === 'fruit' || t === 'veg' ? .2 : .05), (m, i, p) => { setI(m, i, p[0], p[1], p[2], p[3]); m.castShadow = far > 130; if (t === 'dog') m.setColorAt(i, _c.set(p[4])); }, far, far > 200 ? 200 : 120);
  }
}
for (const t of ['scoot', 'moto']) parkBlobs(CLUTTER[t], 1.0, 2.2), chunked(CLUTTER[t], wheelGeo(WHEELS[t + '_mid']), wheelMat(WHEELS[t + '_hi'], 0), (m, i, p) => { setI(m, i, p[0], p[1], p[2], p[3]); m.castShadow = false; m.setColorAt(i, _c.set(p[4])); }, 130, 120);
function placeCar(c, near, rMin, rMax) {
  for (let k = 0; k < 40; k++) { const p = NODES[Math.floor(Math.random() * NODES.length)], d = Math.hypot(p.x - near.x, p.z - near.z); if (d > rMax || d < ((p.x - near.x) * Math.sin(near.yaw || 0) + (p.z - near.z) * Math.cos(near.yaw || 0) > d * .35 ? rMin : 60) || p.i < 3 || p.i > p.r.S.length - 4) continue; if (c.t === 'auto' && p.z > -250 && k < 30) continue; if ((c.t === 'taxi') && p.z < -900 && k < 20) continue; if (c.t === 'bus' && p.r.w < 13) continue;
    const dir = Math.random() < .5 ? 1 : -1; if (cars.some(o => o !== c && o.road === p.r && o.dir === dir && Math.abs(o.s - p.i) < 3)) continue; c.road = p.r; c.s = p.i; c.dir = dir; c.v = c.vt * .8; c.off = c.dg = c.dt = 0; c.spin = 0; c.kx = c.kz = 0; return; }
}
let trafficOn = true, trafficT = 0;
function updateTraffic(dt, P) {
  trafficT++; for (const t in VSPEC) VSPEC[t].m.begin(); blobs.begin();
  for (let q = 0; q < cars.length; q++) {
    const c = cars[q]; let S = c.road.S; const dd = Math.hypot(c.x - P.x, c.z - P.z);
    if (dd > 340 || c.y < -20) { placeCar(c, P, c.y < -20 ? 25 : 200, 330); S = c.road.S; }
    if ((trafficT + q) % 5 === 0) { let g = 99; for (const o of cars) if (o !== c && o.road === c.road && o.dir === c.dir) { const e = (o.s - c.s) * c.dir * 6 - (o.sp.l + c.sp.l) / 2; if (e > -2 && e < g) g = e; }
      const fx = Math.sin(c.yaw), fz = Math.cos(c.yaw), rx = P.x - c.x, rz = P.z - c.z, al = rx * fx + rz * fz, la = Math.abs(rx * fz - rz * fx); if (al > 0 && al < 22 && la < 1.9 && Math.abs(P.y - c.y) < 2) { g = Math.min(g, al - c.sp.l / 2 - 1.5); if (g < 6 && !c.honk && P.v < 6) { c.honk = 3 + Math.random() * 4; SFX.honk(c.x, c.z, c.t); } } { // brake and steer aside for a rider coming the other way
          const ls = rx * fz - rz * fx, room = Math.max(0, c.road.w * .25 - .5 - c.sp.w / 2); c.dt = 0;
          if (al > 0 && al < 75 && la < 3 && P.v > 6 && Math.abs(P.y - c.y) < 2 && Math.sin(P.vh) * fx + Math.cos(P.vh) * fz < -.4) { c.dt = ls > .3 ? -Math.min(1.9, room + .9) : room; g = Math.min(g, al - P.v * .9 - c.sp.l / 2); } }
      for (const b of blockers) { const bx = b.x - c.x, bz = b.z - c.z, a = bx * fx + bz * fz; if (a > 0 && a < 26 && Math.abs(bx * fz - bz * fx) < 2.6) g = Math.min(g, a - 5); } c.stop = clamp((g - 1.5) / 14, 0, 1); }
    c.honk = Math.max(0, c.honk - dt); c.v = damp(c.v, trafficOn ? c.vt * c.stop : 0, c.stop < .3 ? 5 : 1.4, dt); c.s += c.dir * c.v * dt / 6;
    if (c.s < .5 || c.s > S.length - 1.5) { c.s = clamp(c.s, .5, S.length - 1.5); if (dd > 130) placeCar(c, P, 200, 330); else c.dir *= -1; S = c.road.S; }
    const i = Math.floor(c.s), f = c.s - i, a = S[i], b = S[Math.min(i + 1, S.length - 1)], tx = lerp(a.tx, b.tx, f) * c.dir, tz = lerp(a.tz, b.tz, f) * c.dir, lo = c.road.w * .25 + .2 + (c.dg = damp(c.dg, c.dt, c.dt ? 3.2 : 1, dt));
    c.kx = damp(c.kx, 0, .8, dt); c.kz = damp(c.kz, 0, .8, dt); c.spin = damp(c.spin, 0, 1.2, dt); c.x = lerp(a.x, b.x, f) + tz * lo + c.kx; c.z = lerp(a.z, b.z, f) - tx * lo + c.kz; c.y = lerp(a.y, b.y, f) + .16; c.yaw = Math.atan2(tx, tz) + c.spin;
    const pitch = -Math.atan2((b.y - a.y) * c.dir, 6); c.sp.m.add(c.col, c.x, c.y - .035, c.z, c.yaw, 1, pitch); blobs.add(c.x, c.y - .02, c.z, c.yaw, c.sp.w * 1.55, c.sp.l * 1.22, pitch);
  }
  for (const t in VSPEC) VSPEC[t].m.end(); if (game.on) drawStands();
}
const blockers = [], SITM = {}; // surprise actors that traffic should wait for

// Metro
const metro = (() => { const win = 'totalEmissiveRadiance+=vec3(1.,.86,.62)*night*.2*gGl*step(abs(vN0.z),.5);', mk = t => { const m = inst(wheelGeo(PROPS[t]), glowMat(PROPS[t], win, .12, t === 'metro' ? 1 : 0), 4); scene.add(m); return m; }; return { m: mk('metro'), c: mk('coach'), T: [] }; })(); // a driving car at each end, two coaches between
{ chunked(BEACH.stall, wheelGeo(PROPS.bhel), wheelMat(PROPS.bhel, 0, PTEX.props, .5), (m, i, p) => setI(m, i, p[0], p[1], p[2], p[3], 1.1), 260, 170); parkBlobs(BEACH.stall, 2.1, 3.5);
  chunked(BEACH.umb.filter(u => BEACH.koli.every(k => Math.hypot(k[0] - u[0], k[2] - u[2]) > 6.5)), wheelGeo(PROPS.parasol), wheelMat(PROPS.parasol, 0, PTEX.props, .1), (m, i, p) => { setI(m, i, p[0], p[1], p[2], p[3], 1.1); m.setColorAt(i, _c.set(p[4])); }, 260, 200); }
{ // beach and sea front: fishing boats, parapets with people on them, the giant wheel
  chunked(BEACH.koli, wheelGeo(PROPS.koli), wheelMat(PROPS.koli, 0, PTEX.props, .06), (m, i, p) => { setI(m, i, p[0], p[1], p[2], p[3], 1, .03, p[5]); m.setColorAt(i, _c.set(p[4])); }, 420, 200); parkBlobs(BEACH.koli.map(p => [p[0], .02, p[2], p[3]]), 2.9, 8);
  chunked(BEACH.wall, wheelGeo(PROPS.wall), wheelMat(PROPS.wall, 0, PTEX.props, .1), (m, i, p) => setI(m, i, p[0], p[1], p[2], p[3]), 260, 170); parkBlobs(BEACH.wall, 1.15, 3.2);
  const SG = {}; for (const h in BEACH.sit) { SG[h] = bodyGeo(PEOPLE[h + '_sit']); chunked(BEACH.sit[h], SG[h], SITM[h] = bodyMat(PTEX.people, null, null), (m, i, p) => { setI(m, i, p[0], p[1], p[2], p[3], .97); m.setColorAt(i, _c.set(p[4])); }, 130, 120); }
  const [x, y, z, ry] = BEACH.wheel, HUB = 13.2, n = 12, ci = Math.cos(ry), si = Math.sin(ry), one = (g, m) => { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; o.position.set(x, y, z); o.rotation.y = ry; scene.add(o); return o; };
  one(wheelGeo(PROPS.stand), wheelMat(PROPS.stand, 0, PTEX.props, .25));
  const bulbs = 'float wr=length(vO.xy),wa=atan(vO.y,vO.x);vec2 wb=vec2(abs(fract(wa*15.2789)-.5)*.65,min(abs(wr-10.),abs(wr-8.75)));float wk=1.-smoothstep(.05,.16,length(wb));vec3 wc=mix(vec3(1.,.3,.12),vec3(1.,.8,.3),step(.5,fract(wa*7.6394)));totalEmissiveRadiance+=(wc*wk*7.+wc*.22*step(8.,wr)+vec3(.5,.42,.3)*.3*(1.-step(8.,wr)))*night;';
  const ring = one(wheelGeo(PROPS.wheel), glowMat(PROPS.wheel, bulbs, .1)); ring.position.y = HUB; ring.rotation.order = 'YXZ';
  const cab = inst(wheelGeo(PROPS.gond), wheelMat(PROPS.gond, 0, PTEX.props, .25), n), rid = ['lad', 'girl', 'man', 'sari'].map(h => { const m = inst(SG[h], SITM[h], 4, false); scene.add(m); return m; }); scene.add(cab);
  for (let i = 0; i < n; i++) cab.setColorAt(i, _c.set(['#a3262a', '#1f5f94', '#b57f1c', '#2c7050', '#8c3468', '#c0561c'][i % 6])); rid.forEach((m, q) => { for (let i = 0; i < 4; i++) m.setColorAt(i, _c.set(['#3d6a90', '#a8472e', '#c2a05a', '#5c7a58'][(i + q) % 4])); });
  let a0 = 0; SPIN.push((dt, t) => {
    const near = Math.hypot(camera.position.x - x, camera.position.z - z) < (LOW ? 420 : 700); ring.visible = cab.visible = near; rid.forEach(m => m.visible = near && Math.hypot(camera.position.x - x, camera.position.z - z) < 120); a0 += dt * .16; if (!near) return; ring.rotation.z = a0;
    for (let i = 0; i < n; i++) { const a = a0 + i / n * TAU, X = Math.cos(a) * 10, sw = Math.sin(t * 1.1 + i * 2) * .035, Y = HUB + Math.sin(a) * 10 - 2.16; setI(cab, i, x + (X + sw * 2) * ci, Y, z - (X + sw * 2) * si, ry + PI / 2, .98, 0, 0);
      const m = rid[i % 4], j = Math.floor(i / 4), o = X + sw * 2 - .32; setI(m, j, x + o * ci, Y + .72, z - o * si, ry + PI / 2, .84); }
    cab.instanceMatrix.needsUpdate = true; rid.forEach(m => m.instanceMatrix.needsUpdate = true);
  });
}
const trackL = () => (metroDeck.length - 1) * 6;
metro.T = [{ o: -1.8, d: -1, n: 2, s: STN[2].s + 160 }, { o: 1.8, d: 1, n: 3, s: STN[3].s - 220 }]; for (const t of metro.T) Object.assign(t, { v: 0, w: 0, at: 0, hold: 0, x: 0, z: 0, yaw: 0, to: t.d > 0 ? STN.length - 1 : 0 });
// seconds until the train on track k is standing at station i
function trainDue(k, i) { const t = metro.T[k]; if (t.w > 0 && t.at === i) return 0; const d = Math.abs(STN[i].s - t.s); return t.n === i ? (d > 130 ? (d - 116) / 21 + 11 : Math.sqrt(d / .95)) : 60; }
function updateMetro(dt) {
  const S = metroDeck, P = player, me = P.mode === 'walk' && P.y > 9 ? stationAt(P.x, P.z) : null, last = STN.length - 1;
  metro.T.forEach((t, q) => {
    const mine = me && (me.lat > 0 ? 1 : 0) === q ? me.q.i : -1;
    if (mine >= 0) { // somebody is waiting: make sure a train is on its way, coming from the right side and from out of sight
      const dir = q ? (mine === 0 ? -1 : 1) : (mine === last ? 1 : -1), far = Math.abs(t.s - STN[mine].s); t.to = q ? last : 0; if (!(t.w > 0 && t.at === mine) && far > 330 && P.train !== t) { t.d = dir; t.n = mine; t.s = STN[mine].s - dir * 320; t.v = 21; t.w = 0; } }
    if (t.w > 0) { const a = t.w; if (!t.hold) t.w -= dt; if (a > 2 && t.w <= 2 && (mine === t.at || P.train === t)) SFX.doors(); if (t.w <= 0) { t.w = 0; if (P.train === t) toast('Next stop: ' + STN[t.n].name); } }
    else { const T = STN[t.n].s, r = (T - t.s) * t.d; t.v = Math.min(t.v + 1.7 * dt, 21, Math.sqrt(2 * 1.9 * Math.max(r, 0)) + .25); t.s += t.d * Math.min(t.v * dt, Math.max(r, 0)); if (r < .06) { t.s = T; t.v = 0; t.at = t.n; t.w = mine === t.at ? 14 : P.train === t ? 11 : 8; if (t.at === 0) t.d = 1; else if (t.at === last) t.d = -1; t.n = t.at + t.d; t.to = t.d > 0 ? last : 0; if (mine === t.at || P.train === t) SFX.doors(); } }
    const m = lineAt(t.s); t.x = m.x + m.tz * t.o; t.z = m.z - m.tx * t.o; t.yaw = Math.atan2(m.tx * t.d, m.tz * t.d);
    for (let i = 0; i < 4; i++) { const [x, z, ry] = onLine(t.s + (i - 1.5) * 17.9, t.o), end = i % 3 === 0; setI(end ? metro.m : metro.c, q * 2 + (end ? i / 3 : i - 1), x, 10.04, z, ry + (i ? 0 : PI)); }
    if (mine >= 0) { const e = trainDue(q, mine); drawNext(q, STN[t.w > 0 && t.at === mine ? t.to : q ? last : 0].name, e < 1 ? 'Now' : Math.ceil(e) + ' s'); }
  }); metro.m.instanceMatrix.needsUpdate = metro.c.instanceMatrix.needsUpdate = true;
}

// People: bodies and clothes come from js/people.js, one shared colour photo sheet for all
const HG = {}, HL = {}, HM = {}; for (const h of ['man', 'sari', 'lad', 'dabba', 'girl', 'office']) { HG[h] = bodyGeo(PEOPLE[h + '_hi']); HL[h] = bodyGeo(PEOPLE[h + '_lo']); HM[h] = bodyMat(PTEX.people, PEOPLE[h + '_hi'].y); }
const CLOTH = ['#9c2024', '#b98a22', '#23507c', '#d2ccbe', '#2c6048', '#8a2f5e', '#54347a', '#a8562a', '#5b8294', '#2c3138', '#7c8a6a', '#b7b2a8'];
{ // washermen at Dhobi Ghat: bent at the hip, swinging a twist of wet cloth down on the stone
  const src = PEOPLE.lad_hi, g0 = HG.lad, np = g0.attributes.position.count, rows = 7, seg = 6, nv = rows * seg, w = HG.dabba, wp = w.attributes.position, wn = w.attributes.normal; let wi = 0, bd = 9; for (let i = 0; i < wp.count; i++) { const d = Math.abs(wp.getY(i) - 1.2) + Math.abs(wp.getX(i)) + (wn.getZ(i) < .8 ? 5 : 0); if (d < bd) { bd = d; wi = i; } }
  const g = new THREE.BufferGeometry(), ext = (n, k, f) => { const a = g0.attributes[n], A = new a.array.constructor((np + nv) * k); A.set(a.array); for (let i = 0; i < nv; i++) f(i).forEach((v, c) => { A[(np + i) * k + c] = v; }); g.setAttribute(n, new THREE.BufferAttribute(A, k, a.normalized)); }, ang = i => (i % seg) / seg * TAU, t = i => Math.floor(i / seg) / (rows - 1), wa = w.attributes.aUv.array;
  ext('position', 3, i => { const u = t(i), r = .035 + .05 * u + .012 * Math.sin(i * 2.4), z = src.y[3]; return [Math.sin(ang(i) + u * 4) * r, .82 - u * .72, z + Math.cos(ang(i) + u * 4) * r]; }); ext('normal', 4, i => [Math.sin(ang(i) + t(i) * 4) * 127, 0, Math.cos(ang(i) + t(i) * 4) * 127, 0].map(Math.round)); ext('aUv', 4, () => [0, 1, 0, 1].map(c => wa[wi * 4 + c])); ext('aS', 1, () => [0]); ext('aJ', 4, () => [0, 0, 127, 0]);
  const aj = g.attributes.aJ.array, gy = g0.attributes.position, low = src.y[2] - .17; for (let i = 0; i < np; i++) if (gy.getY(i) < low) aj[i * 4 + 2] = Math.abs(aj[i * 4 + 2]) > 63 || Math.abs(gy.getX(i)) > .25 && gy.getY(i) > .55 ? 127 : 0; const G0 = g0.index.array, I = []; for (let i = 0; i < G0.length; i += 3) { const T = [G0[i], G0[i + 1], G0[i + 2]], W = T.map(v => Math.abs(aj[v * 4 + 2]) / 127); if (Math.max(...W) - Math.min(...W) < .3 || Math.min(...T.map(v => gy.getY(v))) > low) I.push(...T); } for (let j = 0; j < rows - 1; j++) for (let i = 0; i < seg; i++) { const a = np + j * seg + i, b = np + j * seg + (i + 1) % seg; I.push(a, a + seg, b, b, a + seg, b + seg); } g.setIndex(I);
  const m = bodyMat(PTEX.people, src.y), f = m.onBeforeCompile; m.onBeforeCompile = s => { f(s); s.vertexShader = s.vertexShader.replace(/float sd=sign[\s\S]*?objectNormal=jp;/, 'float q=.5+.5*sin(ph*.62),k=q*q*(3.-2.*q),aT=-(.42+.42*k)*smoothstep(uY.x-.08,uY.x+.16,position.y),aA=mix(2.35,1.25,k)*smoothstep(.2,.8,abs(aJ.z));aT=mix(aT,-(.42+.42*k),step(.3,abs(aJ.z)));jp=position;jt(aA,uY.z,uY.w);jt(aT,uY.x,0.);vec3 jq=jp;jp=objectNormal;jt(aA+aT,0.,0.);objectNormal=jp;'); }; m.customProgramCacheKey = () => 'dhobi';
  parkBlobs(HEAPS, 1.25, 1.25); chunked(DHOBIS, g, m, (o, i, p) => { setI(o, i, p[0], p[1], p[2], p[3]); o.setColorAt(i, _c.set(p[4])); }, 170, 120);
}
const walkers = [], WF = []; for (const h in HG) { const n = isTouch ? 12 : 20, m = new Fleet(HG[h], HL[h], HM[h], n, LOW ? 16 : 34, true); WF.push(m); for (let i = 0; i < n; i++) { walkers.push({ m, i, col: C(pick(CLOTH)), y: -50, x: 0, z: 0, s: 0, r: ROADS[0], side: 1, d: 1, v: .9 + Math.random() * .8, ph: Math.random() * 9, hop: 0, ox: 0 }); } }
function updateWalkers(dt, P, t) {
  for (const f of WF) f.begin();
  for (const w of walkers) {
    let d = Math.hypot(w.x - P.x, w.z - P.z); if (d > 125 || w.y < -20) { for (let k = 0; k < 14; k++) { const p = NODES[Math.floor(Math.random() * NODES.length)]; d = Math.hypot(p.x - P.x, p.z - P.z); if (p.r.bridge || inStairs(p.r, p.i) || d > 115 || (w.y > -20 && d < 60) || nearJunc(p.x, p.z, 8)) continue; w.r = p.r; w.s = p.i; w.side = Math.random() < .5 ? 1 : -1; w.d = Math.random() < .5 ? 1 : -1; w.off = p.r.w / 2 + .8 + Math.random() * 2; w.y = 0; w.ox = 0; break; } if (w.y < -20) continue; }
    w.s += w.d * w.v * dt / 6; if (w.s < 1 || w.s > w.r.S.length - 2) { w.d *= -1; w.s = clamp(w.s, 1, w.r.S.length - 2); } const i = Math.floor(w.s), f = w.s - i, a = w.r.S[i], b = w.r.S[i + 1], tx = a.tx, tz = a.tz, o = (w.off + w.ox) * w.side;
    w.x = lerp(a.x, b.x, f) + tz * o; w.z = lerp(a.z, b.z, f) - tx * o; if (nearJunc(w.x, w.z, 2) || inStairs(w.r, w.s)) w.d *= -1, w.s += w.d * .3;
    if (d < 5 && P.v > 5 && P.y < 9 && P.mode !== 'walk' && !w.hop) { w.hop = .6; if (Math.random() < .5) SFX.yelp(w.x, w.z); addStyle(5); } if (w.hop) { w.hop = Math.max(0, w.hop - dt); w.ox = Math.min(3.4, w.ox + dt * 6); } else w.ox = damp(w.ox, 0, .5, dt);
    w.m.add(w.col, w.x, .21 + Math.abs(Math.sin(t * 7)) * .012 + Math.sin(w.hop / .6 * PI) * .7, w.z, Math.atan2(tx * w.d, tz * w.d), w.sz ??= .92 + Math.random() * .14, 0); blobs.add(w.x, .215, w.z, 0, .85, .85);
  }
  for (const f of WF) f.end(); blobs.end();
}
