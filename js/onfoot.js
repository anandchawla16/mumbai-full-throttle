// Off the bike: walking and running, driving a rickshaw, riding the metro. player.mode is 'bike', 'walk', 'auto' or 'train'.
const PACE = { walk: 2.2, run: 5.6, back: 1.3 }, park = { x: 0, y: 0, z: 0, yaw: 0, on: false };
// ---------- the rider on two feet ----------
const WALK = { ph: { value: 0 }, amp: { value: 0 } };
const avatar = (() => {
  const g = new THREE.Group(), src = PEOPLE.lad_hi, cloth = new THREE.Color(), m = bodyMat(PTEX.people, src.y, cloth), base = m.onBeforeCompile; m.customProgramCacheKey = () => 'avatar';
  m.onBeforeCompile = s => { base(s); s.uniforms.uW = WALK.ph; s.uniforms.uA = WALK.amp; s.vertexShader = s.vertexShader.replace('uniform float time;', 'uniform float time,uW,uA;').replace('float ph=0.;', 'float ph=uW;').replace('*.8*aJ.y', '*.8*uA*aJ.y').replace('sin(ph)*aJ.x*.42', 'sin(ph)*aJ.x*.42*uA').replace('-sin(ph)*aJ.z*.42', '-sin(ph)*aJ.z*.42*uA'); };
  const body = new THREE.Mesh(HG.lad, m), hm = new THREE.Mesh(RIDER.helmet, bodyMat(PTEX.rider, null, BM.paint.color, { roughness: .26 })); hm.position.set(0, 1.47, -.035); hm.scale.setScalar(.94); body.scale.set(.9, 1.03, .94); g.add(body, hm); g.userData.helmet = hm; g.userData.cloth = cloth;
  const sh = inst(blobGeo, blobMat, 1, false); setI(sh, 0, 0, .02, 0, 0, [.95, 1, .95]); g.userData.sh = sh; scene.add(sh); g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; if (LOW) o.layers.enable(1); } }); g.rotation.order = 'YXZ'; g.visible = false; scene.add(g); return g;
})();
// ---------- rickshaws you can take: some wait at stands, and any one in traffic will do ----------
// the same rickshaw with nobody in the driver's seat: the old driver is cut out and a plain black seat goes in
const KHAKI = new Set([430, 431, 458, 1060, 1065, 1066, 1088, 1097, 1520, 1521, 1550, 1552, 1586, 1587, 1594, 1595, 1624, 1625, 1627, 1628, 1641, 1667, 1683, 1700, 1730, 2052, 2061, 2073, 2074, 2091, 2092, 2093, 2126, 2127, 2128, 2135, 2136, 2178, 2190, 2637, 2681, 3155, 3224]);
const noDriver = (g0, cut) => {
  const g = new THREE.BufferGeometry(), P0 = g0.attributes.position, I = g0.index.array, K = [], n = P0.count, B = [[.42, .22, .6, .07, .5], [.44, .59, .68, .05, .54], [.4, .68, 1.14, .04, .1]].map(([w, y0, y1, z0, z1]) => new THREE.BoxGeometry(w * 2, y1 - y0, z1 - z0).translate(0, (y0 + y1) / 2, (z0 + z1) / 2)), m = 24 * B.length;
  for (const a in g0.attributes) { const s = g0.attributes[a], A = new s.array.constructor((n + m) * s.itemSize), f = s.normalized ? A instanceof Int8Array ? 127 : A instanceof Uint16Array ? 65535 : 255 : 1; A.set(s.array); B.forEach((b, q) => { for (let i = 0; i < 24; i++) { const u = b.attributes.uv, v = a === 'position' ? [0, 1, 2].map(c => b.attributes.position.array[i * 3 + c]) : a === 'normal' ? [0, 1, 2].map(c => b.attributes.normal.array[i * 3 + c]).concat(0) : a === 'aUv' ? [.7 + u.getX(i) * .06, .2742 + u.getY(i) * .008] : [.6]; for (let c = 0; c < s.itemSize; c++) A[(n + q * 24 + i) * s.itemSize + c] = v[c] * f; } }); g.setAttribute(a, new THREE.BufferAttribute(A, s.itemSize, s.normalized)); }
  for (let i = 0; i < I.length; i += 3) { if (cut && KHAKI.has(i / 3)) continue; let q = true; for (let k = 0; k < 3; k++) { const v = I[i + k], y = P0.getY(v), z = P0.getZ(v); if (Math.abs(P0.getX(v)) > .45 || y < .7 || y > 1.57 || z < .06 || z > .57) q = false; } if (!q) K.push(I[i], I[i + 1], I[i + 2]); }
  B.forEach((b, q) => { for (const v of b.index.array) K.push(n + q * 24 + v); }); g.setIndex(K); return g;
};
const EMPTY = { hi: noDriver(VG.auto, 1), lo: noDriver(VL.auto) };
const rick = (() => {
  const g = new THREE.Group(), b = new THREE.Mesh(EMPTY.hi, wheelMat(WHEELS.auto_hi)), me = new THREE.Group(); g.add(b, me); me.position.set(0, .69, .2); me.scale.setScalar(.86);
  { const h = new THREE.Mesh(RIDER.helmet, bodyMat(PTEX.rider, null, BM.paint.color, { roughness: .26 })); h.position.set(0, .735, -.03); h.scale.setScalar(.92); me.add(new THREE.Mesh(bodyGeo(PEOPLE.lad_sit), bodyMat(PTEX.people, null, avatar.userData.cloth)), h); } g.traverse(o => { o.castShadow = o.receiveShadow = true; if (LOW) o.layers.enable(1); }); g.rotation.order = 'YXZ'; g.visible = false; scene.add(g); return g;
})();
const STANDS = [], standF = new Fleet(EMPTY.hi, EMPTY.lo, VM.auto, 60, LOW ? 24 : 60, false);
{ const put = (r, i, sd, n = 2) => { for (let k = 0, got = 0; k < 14 && got < n; k++) { const p = r.S[i + (k % 2 ? 1 : -1) * Math.ceil(k / 2)]; if (!p || p.i < 2 || p.i > r.S.length - 3) continue; const o = sd * (r.w / 2 - .95), x = p.x + p.tz * o, z = p.z - p.tx * o; if (nearJunc(x, z, 5) || hitSolid(x, z, .5, 1.6) || STANDS.some(a => Math.hypot(a.x - x, a.z - z) < 3.4) || CLUTTER.car.some(a => Math.hypot(a[0] - x, a[2] - z) < 3.6)) continue; STANDS.push({ x, z, y: p.y + .1, yaw: Math.atan2(p.tx * sd, p.tz * sd) }); got++; } };
  for (const q of STN) for (const sd of [-1, 1]) put(METRO, Math.round(q.sB / 6) - 2, sd, 2);
  put(ROADS[4], 9, 1, 2); for (const l of LANDMARKS) { const n = nearRoad(l.x, l.z, 6); if (n && !n.p.r.bridge && n.p.r !== METRO) put(n.p.r, n.p.i, n.lat > 0 ? 1 : -1, 1); } }
const driving = () => player.mode === 'bike' || player.mode === 'auto';
// ---------- getting on and off ----------
const freeAt = (x, z, y, r = .4) => { const g = groundAt(x, z, y); return g > -50 && Math.abs(g - y) < .9 && !hitSolid(x, z, y, r); };
function setMode(m) {
  const p = player, was = p.mode; p.mode = m; p.v = p.vy = p.lean = p.steer = p.pitch = p.wheelie = p.flip = p.drift = p.wt = p.jump = p.stun = 0; p.ground = true; p.wantOff = false; p.air = 0; p.vh = p.yaw; E.nitro = false; E.skid = E.throttle = 0; if (p.gy == null || m !== 'walk') p.gy = p.y; keys.clear(); letGo();
  if (EV.cur && m !== was) finish(0, 0, 'You got off'); document.getElementById('game').dataset.mode = m;
  const own = bike.userData, on = m === 'bike'; own.rider.visible = on; own.headG.visible = on; if (LOW) bike.traverse(o => { if (o.userData.fine ??= o.layers.mask === 2) on ? o.layers.set(1) : (o.layers.enable(0)); });
  const h = m === 'auto' ? rick : bike; if (headLight.parent !== h) h.add(headLight, headLight.target);
  const T = { walk: ['Jump', 'Run', 'Back', 'Walk'], auto: ['Drift', 'Boost', 'Brake', 'Gas'] }[m] || ['Drift', 'Nitro', 'Brake', 'Gas']; ['drift', 'nitro', 'down', 'up'].forEach((k, i) => $('prr').querySelector(`[data-hold=${k}]`).textContent = T[i]);
  const x = { bike: 'Get off', auto: 'Get out', walk: 'Bring my bike', train: 'Change view' }[m]; $('fb').setAttribute('aria-label', x); $('fbd').textContent = x; cam.mode = Math.min(cam.mode, 3); cam.oy = cam.op = 0; updateGPS();
}
function getOff() {
  const p = player; if (p.dead || !driving()) return; if (Math.abs(p.v) > 1.2 || !p.ground) { p.wantOff = true; return; }
  const auto = p.mode === 'auto', c = Math.cos(p.yaw), s = Math.sin(p.yaw), w = auto ? 1.35 : .95; let to = null; for (const [a, b] of [[w, 0], [-w, 0], [w, -1.2], [-w, -1.2], [0, -2.2], [0, 2.4]]) { const x = p.x + c * a + s * b, z = p.z - s * a + c * b; if (freeAt(x, z, p.y)) { to = [x, z]; break; } } if (!to) { p.wantOff = false; toast('No room to get off here'); return; }
  if (auto) { const a = p.auto || {}; Object.assign(a, { x: p.x, y: p.y, z: p.z, yaw: p.yaw }); if (!STANDS.includes(a)) STANDS.push(a); if (STANDS.length > 58) STANDS.splice(STANDS.reduce((b, q, i) => dist(q) > dist(STANDS[b]) ? i : b, 0), 1); p.auto = null; } else Object.assign(park, { x: p.x, y: p.y, z: p.z, yaw: p.yaw, on: true });
  p.x = to[0]; p.z = to[1]; p.gy = p.y = groundAt(p.x, p.z, p.y); setMode('walk'); SFX.foot(1); if (!p.told) { p.told = 1; toast('On foot. Find a rickshaw or a metro station'); }
}
function takeBike() { const p = player; Object.assign(p, { x: park.x, y: park.y, z: park.z, yaw: park.yaw }); park.on = false; setMode('bike'); p.inv = 1; SFX.land(.3); }
function takeAuto(a, traffic) { const p = player; Object.assign(p, { x: a.x, y: groundAt(a.x, a.z, a.y + 1), z: a.z, yaw: a.yaw }); if (traffic) { a.y = -50; a.x = -9999; p.auto = null; } else { STANDS.splice(STANDS.indexOf(a), 1); p.auto = a; } setMode('auto'); p.inv = 1; SFX.land(.3); toast('It is yours. Drive!'); }
function callBike() {
  const p = player; if (p.mode !== 'walk') return; if (p.y > 3 && !bridgeAt(p.x, p.z)) return toast('Go down to the street first'); if (dist(park) < 14) return toast('Your bike is right here');
  let best = null, bd = 1e9; for (const n of NODES) { const d = Math.hypot(n.x - p.x, n.z - p.z); if (d > 60 || d > bd || Math.abs(n.y - p.y) > 3) continue; for (const sd of [1, -1]) { const o = sd * (n.r.w / 2 - .9), x = n.x + n.tz * o, z = n.z - n.tx * o, e = Math.hypot(x - p.x, z - p.z); if (e < bd && e > 1.6 && !hitSolid(x, z, n.y + .3, .9) && !STANDS.some(a => Math.hypot(a.x - x, a.z - z) < 2.4)) { bd = e; best = { x, z, y: groundAt(x, z, n.y + 1), yaw: Math.atan2(n.tx * sd, n.tz * sd) }; } } }
  if (!best) for (let a = 0; a < TAU && !best; a += .5) { const x = p.x + Math.sin(p.yaw + a) * 3, z = p.z + Math.cos(p.yaw + a) * 3; if (freeAt(x, z, p.y, .9)) best = { x, z, y: groundAt(x, z, p.y), yaw: p.yaw }; }
  if (!best) return toast('No room for the bike here'); Object.assign(park, best, { on: true }); SFX.horn(); toast('A friend dropped your bike off');
}
const modeAct = () => player.mode === 'walk' ? callBike() : player.mode === 'train' ? act.KeyC() : getOff();
const fadeDo = fn => { $('fade').classList.add('on'); game.busy = 1; setTimeout(() => { fn(); game.busy = 0; $('fade').classList.remove('on'); }, 750); };
function board(t) { SFX.doors(); t.hold = 1; fadeDo(() => { t.hold = 0; t.w = Math.max(t.w, 4); player.train = t; player.y = 11.2; player.oldCam = cam.mode; cam.mode = 0; setMode('train'); stepTrain(); cam.yaw = player.yaw; cam.snap = true; toast('Next stop: ' + STN[t.n].name); }); }
function leaveTrain() { const p = player, t = p.train, q = STN[t.at]; SFX.doors(); t.hold = 1; fadeDo(() => { t.hold = 0; t.w = Math.max(t.w, 3); const sd = Math.sign(t.o), [x, z, ry] = onLine(q.s + 8, sd * 5.4); Object.assign(p, { x, z, y: PLAT.y, gy: PLAT.y, yaw: ry + PI, vh: ry + PI }); p.train = null; cam.mode = p.oldCam || 0; setMode('walk'); p.safe = { x: q.x, z: q.z, yaw: ry }; cam.yaw = p.yaw; cam.snap = true; toast(q.name + '. Stairs are straight ahead'); }); }
// what the big button would do right now: [label, action] or null
function offer() {
  const p = player; if (p.dead || game.busy) return null; const f = p.mode !== 'train' && p.y < 6 && FERRY.find(f => dist(f) < 9);
  if (p.mode === 'train') { const t = p.train; return t.w > 0 ? ['Get off at ' + STN[t.at].name, leaveTrain] : null; }
  if (p.mode === 'walk') {
    const o = stationAt(p.x, p.z); if (o && p.y > 10 && Math.abs(o.lat) < PLAT.out + .2) { const t = metro.T[o.lat > 0 ? 1 : 0]; if (t.w > .4 && t.at === o.q.i && Math.abs(o.s - t.s) < 37) return ['Get on the train to ' + STN[t.d > 0 ? STN.length - 1 : 0].name, () => board(t)]; return null; }
    if (park.on && dist(park) < 2.5 && Math.abs(park.y - p.y) < 2) return ['Get on the bike', takeBike]; let b = null, bd = 3.1; for (const a of STANDS) { const d = dist(a); if (d < bd && Math.abs(a.y - p.y) < 2) { bd = d; b = [a, false]; } } for (const c of cars) if (c.t === 'auto' && c.v < 9) { const d = dist(c); if (d < bd && Math.abs(c.y - p.y) < 2) { bd = d; b = [c, true]; } } if (b) return ['Drive the rickshaw', () => takeAuto(...b)];
  }
  return f ? ['Take the ferry to ' + f.to, ferry] : null;
}
function use() { const o = offer(); if (o) o[1](); else if (driving()) getOff(); }
// ---------- moving on foot ----------
function stepWalk(dt) {
  const p = player; if (p.inv > 0) p.inv -= dt; p.stun = Math.max(0, (p.stun || 0) - dt); E.throttle = E.skid = 0; E.nitro = false; p.nitro = clamp(p.nitro + dt * .035); if (game.busy) { p.v = 0; return; }
  const up = held('up'), dn = held('down'), run = held('nitro'), st = (held('left') ? 1 : 0) - (held('right') ? 1 : 0); p.steer = damp(p.steer, st, 12, dt); p.v = damp(p.v, p.stun ? 0 : run ? PACE.run : up ? PACE.walk : dn ? -PACE.back : 0, 9, dt); if (Math.abs(p.v) < .02) p.v = 0;
  p.yaw = p.vh = p.yaw + p.steer * (run ? 2.3 : 2.7) * dt; if (held('drift') && p.ground && !p.stun && !p.jumpHeld) { p.vy = 4.7; p.ground = false; SFX.foot(1); } p.jumpHeld = held('drift');
  const ok = (x, z) => { const g = groundAt(x, z, p.y); return g > -50 && g - p.y < .55 && p.gy - g < 1.1; }, L = p.v * dt; if (L) for (const a of [0, .5, -.5, 1, -1, 1.35, -1.35]) { const k = Math.cos(a) * L, x = p.x + Math.sin(p.yaw + a) * k, z = p.z + Math.cos(p.yaw + a) * k; if (!ok(x, z)) continue; p.x = x; p.z = z; break; }
  for (let n = 0; n < 2; n++) { const h = hitSolid(p.x, p.z, p.y + .06, .34); if (!h) break; const x = p.x + h.nx * h.depth, z = p.z + h.nz * h.depth; if (ok(x, z)) { p.x = x; p.z = z; } }
  { const o = p.y < PLAT.y - .05 && p.y > .2 && p.x > 0 && p.x < 260 && stationAt(p.x, p.z); if (o && Math.abs(o.lat) > STAIR.a - .3 && Math.abs(o.lat) < STAIR.b + .2 && o.s > o.q.sB && o.s < o.q.sT) { const l = Math.sign(o.lat) * clamp(Math.abs(o.lat), STAIR.a + .42, STAIR.b - .42), [x, z] = onLine(o.s, l), k = 1 - Math.exp(-14 * dt); p.x += (x - p.x) * k; p.z += (z - p.z) * k; } } // keep a hand's width from the rails
  const push = (x, z, r) => { const dx = p.x - x, dz = p.z - z, d = Math.hypot(dx, dz) || 1; if (d < r && ok(x + dx / d * r, z + dz / d * r)) { p.x = x + dx / d * r; p.z = z + dz / d * r; } };
  if (park.on && Math.abs(park.y - p.y) < 1.5) for (const o of [-.6, 0, .6]) push(park.x + Math.sin(park.yaw) * o, park.z + Math.cos(park.yaw) * o, .6);
  for (const a of STANDS) if (dist(a) < 3 && Math.abs(a.y - p.y) < 1.5) for (const o of [-.75, .1, .75]) push(a.x + Math.sin(a.yaw) * o, a.z + Math.cos(a.yaw) * o, .98);
  for (const c of cars) { const dx = p.x - c.x, dz = p.z - c.z; if (Math.abs(dx) > 7 || Math.abs(dz) > 7 || Math.abs(p.y - c.y) > 1.6) continue; const s = Math.sin(c.yaw), q = Math.cos(c.yaw), al = dx * s + dz * q, la = dx * q - dz * s, hl = c.sp.l / 2 + .34, hw = c.sp.w / 2 + .34; if (Math.abs(al) > hl || Math.abs(la) > hw) continue; const side = hw - Math.abs(la) < hl - Math.abs(al), k = side ? (hw - Math.abs(la)) * Math.sign(la || 1) : (hl - Math.abs(al)) * Math.sign(al || 1), x = p.x + (side ? q : s) * k, z = p.z + (side ? -s : q) * k; if (ok(x, z)) { p.x = x; p.z = z; } if (c.v > 3.5 && !p.stun && !(p.inv > 0)) { p.stun = .8; p.inv = 2; p.hurt = .7; cam.shake = .5; SFX.crash(.2); toast('Mind the traffic!'); } c.v *= .3; }
  const g = groundAt(p.x, p.z, p.y); if (p.ground) { p.y = g > -50 ? g : p.y; p.gy = p.y; } else { p.vy -= 14 * dt; p.y += p.vy * dt; if (p.vy < 0 && p.y <= g) { p.y = p.gy = g; p.vy = 0; p.ground = true; SFX.foot(1); } }
  if (p.y < 3 && !hitSolid(p.x, p.z, p.y, 1)) p.safe = { x: p.x, z: p.z, yaw: p.yaw };
  const f = Math.abs(p.v) / PACE.walk, amp = p.ground ? clamp(f, 0, 1) + clamp((Math.abs(p.v) - PACE.walk) / 3.4) * .75 : .9, o = WALK.ph.value; WALK.amp.value = damp(WALK.amp.value, amp, 12, dt); WALK.ph.value += p.v * dt * TAU / lerp(1.5, 3, clamp((Math.abs(p.v) - 2.2) / 3.4)); if (p.ground && p.v && Math.floor(o / PI) !== Math.floor(WALK.ph.value / PI)) SFX.foot(run ? .8 : .4);
}
function stepTrain() { const p = player, t = p.train; p.x = t.x; p.z = t.z; p.y = 11.2; p.yaw = p.vh = t.yaw; p.v = Math.abs(t.v); p.ground = true; E.throttle = E.skid = 0; E.nitro = false; }
function placeRest(dt) { // everything the player is not riding, plus the walking figure and the driven rickshaw
  const p = player, m = p.mode, t = game.t; under.visible = false; avatar.visible = m === 'walk' && cam.mode !== 2; rick.visible = m === 'auto' && cam.mode !== 2;
  const kerb = p.y < 1 && m === 'walk' ? (() => { const n = nearRoad(p.x, p.z, 1); return n && n.edge > .2 && n.edge < 3.6 && !n.p.r.bridge ? .09 : 0; })() : 0; p.kb = damp(p.kb || 0, kerb, 14, dt); const run = clamp((p.v - 2.4) / 3);
  avatar.userData.cloth.copy(BM.paint.color).multiplyScalar(.42); avatar.position.set(p.x, p.y + p.kb + Math.abs(Math.sin(WALK.ph.value)) * .035 * WALK.amp.value - .015, p.z); avatar.rotation.set(run * .13 + (p.stun ? Math.sin(p.stun * 9) * .12 : 0), p.yaw, -p.steer * run * .08); avatar.userData.helmet.rotation.y = p.steer * .35; const sh = avatar.userData.sh; sh.visible = avatar.visible; if (sh.visible) { sh.position.set(p.x, p.gy + p.kb, p.z); }
  if (m === 'auto') { const c = Math.cos(p.yaw), f = Math.sin(p.yaw); if (p.ground && !p.dead) { const a = groundAt(p.x + f, p.z + c, p.y + .8), b = groundAt(p.x - f, p.z - c, p.y + .8); if (a > -50 && b > -50) p.pitch = damp(p.pitch, clamp(-Math.atan2(a - b, 2), -.6, .6), 12, dt); } rick.position.set(p.x, p.y + (E.on ? Math.sin(t * 46) * .003 : 0), p.z); rick.rotation.set(p.pitch, p.yaw, p.dead ? -p.lean : p.lean * .16); headLight.intensity = U.night.value * 4.5; if (Math.random() < E.throttle * .25) FX.dust.emit(p.x - f * 1.3, p.y + .3, p.z - c * 1.3, -f, .5, -c, '#77726a', .3, .7, -.4, 1, 2); }
  else if (m !== 'bike') headLight.intensity = 0;
  if (m !== 'bike') { bike.visible = park.on && dist(park) < 110; bike.position.set(park.x, park.y, park.z); bike.rotation.set(0, park.yaw, -.13); bike.userData.steer.rotation.y = .32; }
}
function drawStands() { standF.begin(); for (const a of STANDS) if (dist(a) < 330) { standF.add(null, a.x, a.y, a.z, a.yaw, 1, 0); if (dist(a) < 90) blobs.add(a.x, a.y + .02, a.z, a.yaw, 2.1, 3.2); } standF.end(); if (player.mode === 'auto' && !player.dead) blobs.add(player.x, player.y + .02, player.z, player.yaw, 2.1, 3.2); }
// which of the two things in front of the camera gets the extra-sharp pass
const sharpOn = () => player.mode === 'bike' ? [bike, .82, 1.62] : player.mode === 'walk' ? [avatar, .92, 1.12] : player.mode === 'auto' ? [rick, .86, 1.72] : null;
// ---------- riding the train ----------
function trainCam(dt) {
  const p = player, t = p.train, sd = Math.sign(t.o), y = t.yaw + cam.oy, f = Math.sin, c = Math.cos; let fov = camera.aspect > 1.5 ? 56 : 66;
  if (cam.mode === 1) { const a = t.yaw + sd * t.d * .62 + cam.oy, [x, z] = onLine(t.s + t.d * 4, t.o + sd * 1.62); cam.pos.set(x, 12.15, z); cam.look.set(x + f(a) * 10, 11.7 - cam.op * 8, z + c(a) * 10); }
  else if (cam.mode === 2) { const [x, z] = onLine(t.s + t.d * 36.2, t.o); cam.pos.set(x, 12.5, z); cam.look.set(x + f(y) * 20, 11.7 - cam.op * 10, z + c(y) * 20); fov += 4; }
  else if (cam.mode === 3) { if (!cam.film || cam.snap || Math.hypot(cam.film.x - p.x, cam.film.z - p.z) > 95) { const s = clamp(t.s + t.d * 80, 10, trackL() - 10), l = sd * (Math.random() < .5 ? 7.2 : -7.2), [x, z] = onLine(s, l); cam.film = new V3(x, 14 + Math.random() * 5, z); } cam.pos.copy(cam.film); cam.look.set(p.x, 12, p.z); fov = clamp(1700 / Math.max(14, cam.pos.distanceTo(cam.look)), 26, 66); }
  else { const D = 31, a = y - t.d * sd * .16; cam.pos.set(p.x - f(a) * D, 21 + cam.op * 14, p.z - c(a) * D); cam.look.set(p.x + f(y) * 12, 11.6, p.z + c(y) * 12);
    // under a station roof the view drops down beside the train, on the platform
    const cs = t.s - t.d * 24, k = 1 - STN.reduce((m, q) => Math.min(m, sstep(38, 66, Math.abs(cs - q.s))), 1); if (k) { const [x, z] = onLine(cs, sd * 6.7), [u, w] = onLine(t.s + t.d * 6, sd * 2.6); _v3a.set(x, 12.9 + cam.op * 2, z); cam.pos.lerp(_v3a, k); _v3a.set(u + (p.x + f(y) * 12 - p.x - f(t.yaw) * 12) * 2, 12, w + (c(y) - c(t.yaw)) * 24); cam.look.lerp(_v3a, k); } }
  if (cam.snap || cam.mode) cam.tp = cam.pos.clone(); else { cam.tp ||= cam.pos.clone(); const v = _v3a.set(f(t.yaw) * t.v * dt, 0, c(t.yaw) * t.v * dt); cam.tp.add(v); cam.tp.lerp(cam.pos, 1 - Math.exp(-4 * dt)); cam.pos.copy(cam.tp); }
  camera.position.copy(cam.pos); camera.lookAt(cam.look); cam.yaw = t.yaw; cam.fov = damp(cam.fov, fov, 5, dt); camera.fov = cam.fov + (camera.aspect < .8 ? 10 : 0); camera.updateProjectionMatrix(); cam.snap = false;
}
const _v3a = new V3(), TCAMS = ['Behind the train', 'Window seat', 'Driver\'s view', 'Film camera'];
// what the route box says when it is not pointing at a landmark
function rideInfo() {
  const p = player; if (p.mode === 'train') { const t = p.train; return t.w > 0 ? ['At ' + STN[t.at].name, 'Leaves in ' + Math.ceil(t.w) + ' s'] : ['Next stop', STN[t.n].name]; }
  if (p.mode === 'walk' && p.y > 9) { const o = stationAt(p.x, p.z); if (o) { const k = o.lat > 0 ? 1 : 0, e = trainDue(k, o.q.i); return ['Train to ' + STN[metro.T[k].to].name, e < 1 ? 'Here now' : 'in ' + Math.ceil(e) + ' s']; } } return null;
}
// people waiting on the platforms
{ const by = {}, hs = ['man', 'sari', 'lad', 'girl', 'office']; let n = 0; for (const q of STN) for (const sd of [-1, 1]) for (let i = 0; i < (isTouch ? 5 : 8); i++) { const u = (n * 37 % 61) / 61, s = q.s - 32 + (i + .5) * 64 / (isTouch ? 5 : 8) + u * 3; if (s > q.sT - 3 && s < q.sT + 6) { n++; continue; } const [x, z, ry] = onLine(s, sd * (4.9 + (n * 17 % 23) / 23 * 1.7)); (by[hs[n % 5]] ||= []).push([x, PLAT.y + .01, z, ry + (sd > 0 ? -PI / 2 : PI / 2) + (u - .5) * 1.6, CLOTH[n * 5 % CLOTH.length]]); n++; }
  const mat = bodyMat(PTEX.people, null, null); for (const h in by) { chunked(by[h], HG[h], mat, (m, i, p) => { setI(m, i, p[0], p[1], p[2], p[3]); m.setColorAt(i, _c.set(p[4])); }, 110, 90); parkBlobs(by[h], .85, .85); } }
