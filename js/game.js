// Player physics, camera, GPS, HUD, input and the main loop
const $ = id => document.getElementById(id);
const START = { x: 131, z: 1196, yaw: PI / 2 };
const player = window.player = { ...START, y: .1, v: 0, vh: START.yaw, vy: 0, lean: 0, steer: 0, pitch: 0, wheelie: 0, ground: true, air: 0, flip: 0, nitro: 1, dead: 0, cash: 0, crashes: 0, wins: 0, hops: 0, found: {}, paint: 0, drift: 0, safe: { x: START.x, z: START.z, yaw: START.yaw } };
const cam = { mode: 0, yaw: START.yaw, pitch: 0, shake: 0, oy: 0, op: 0, idle: 9, pos: new V3(130, 2, 1210), look: new V3(), fov: 62 };
const game = { on: false, paused: false, map: false, t: 0 };
const ramps = [];
function addRamp(x, z, yaw, len, w, h, parent = scene) {
  const m = mkMesh(k => k.at(x, .1, z, yaw, q => { const a = Math.atan2(h, len), L = Math.hypot(h, len), n = 8; for (let i = 0; i < n; i++) q.put(GEO.box, i % 2 ? '#ffc400' : '#1a1a1d', 0, h * (i + .5) / n - .12, len * (i + .5) / n, { s: [w, .16, L / n], rx: -a, glow: i % 2 ? 1.15 : 0 }); for (const s of [-1, 1]) for (let i = 1; i < 5; i++) { q.beam([s * w * .45, 0, len * i / 4.05], [s * w * .45, h * i / 4.05 - .15, len * i / 4.05], .1, '#8a8f94'); q.beam([s * w * .45, 0, len * i / 4.05], [s * w * .45, h * (i - 1) / 4.05 - .1, len * (i - 1) / 4.05], .06, '#8a8f94'); } })); parent.add(m);
  const r = { x, z, s: Math.sin(yaw), c: Math.cos(yaw), len, w, h }; ramps.push(r); return r;
}
for (const r of [[-300, 716, -1.2, 12, 5, 3.6], [-778, -1165, PI, 13, 5, 4], [-772, -1330, 0, 13, 5, 4], [262, -1400, .8 + PI, 12, 5, 3.4], [395, -1600, -PI / 2, 14, 6, 4.4], [232, -1605, PI / 2, 14, 6, 4.4], [900, 1080, -2.4, 12, 5, 3.4]]) addRamp(...r);

function bridgeAt(x, z) { if (x < -760 || x > -530 || z < -790 || z > -120) return null; let b = null, bd = 1e9; for (const p of BR.S) { const d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < bd) { bd = d; b = p; } } const S = BR.S, a = S[Math.max(0, b.i - 1)], c = S[Math.min(S.length - 1, b.i + 1)], al = (x - b.x) * b.tx + (z - b.z) * b.tz, lat = (x - b.x) * b.tz - (z - b.z) * b.tx; if (Math.abs(lat) > BR.w / 2 + 1.2 || Math.abs(al) > 5) return null; return { p: b, lat, y: b.y + (c.y - a.y) / 12 * al + .1 }; }
function groundAt(x, z, y) {
  let g = landAt(x, z) ? hillH(x, z) + .12 : -99; const b = bridgeAt(x, z); if (b && b.y > g && y > b.y - 3) g = b.y;
  for (const r of ramps) { const dx = x - r.x, dz = z - r.z, u = dx * r.s + dz * r.c, l = dx * r.c - dz * r.s; if (u > 0 && u < r.len && Math.abs(l) < r.w / 2) { const h = .1 + r.h * u / r.len; if (h > g) g = h; } } return g;
}

// ---------- saving ----------
const KEY = 'mumbai-full-throttle';
function save() { try { localStorage.setItem(KEY, JSON.stringify({ found: Object.keys(player.found), cash: player.cash, paint: player.paint, wins: player.wins })); } catch { } }
function restore(d) { if (!d) return; for (const id of d.found || []) if (LANDMARKS.some(l => l.id === id)) player.found[id] = 1; player.cash = +d.cash || 0; player.wins = +d.wins || 0; player.paint = clamp(+d.paint || 0, 0, 4); }
try { restore(JSON.parse(localStorage.getItem(KEY))); } catch { }

// ---------- HUD ----------
let toastT = 0, bannerT = 0; const inr = n => '₹' + n.toLocaleString('en-IN');
function toast(s) { $('toast').textContent = s; $('toast').classList.add('on'); toastT = 1.7; }
function earn(n) { player.cash = Math.max(0, player.cash + Math.round(n)); $('cash').textContent = inr(player.cash); }
function addStyle(n, label) { n *= EV.styleX; earn(n); player.nitro = Math.min(1, player.nitro + n / 900); if (label) toast(`${label} +${inr(Math.round(n))}`); }
const hud = {
  stars(n) { $('stars').hidden = !n; },
  event(t, d) { $('ev').className = 'on'; $('evt').textContent = t; $('evd').textContent = d; $('evs').textContent = ''; },
  eventTick(s, k) { if ($('evs').textContent !== s) $('evs').textContent = s; $('evb').style.transform = `scaleX(${clamp(k)})`; },
  eventEnd(w, m, c) { $('ev').className = 'on ' + (w ? 'win' : 'lose'); $('evs').textContent = m + (c ? `  ${c > 0 ? '+' : '−'}${inr(Math.abs(c))}` : ''); $('evd').textContent = ''; clearTimeout(this.k); this.k = setTimeout(() => { if (!EV.cur) $('ev').className = ''; }, 3600); }
};
const foundN = () => Object.keys(player.found).length;
function refreshFound() { $('count').textContent = `${foundN()} / 20`; LANDMARKS.forEach(l => { const f = !!player.found[l.id]; l.beam.material.uniforms.c.value.set(f ? '#0f6b5c' : '#ffb300'); }); $('list').innerHTML = LANDMARKS.map((l, i) => `<li><button data-i="${i}" class="${player.found[l.id] ? 'done' : ''}" aria-pressed="${GPS.pick === l}"><b>${l.name}</b><span lang="mr">${l.hi}</span></button></li>`).join(''); }
function discover(l) {
  player.found[l.id] = 1; if (GPS.pick === l) GPS.pick = null; SFX.found(); earn(250); player.nitro = 1; refreshFound(); save();
  $('bh').textContent = l.hi; $('bn').textContent = l.name; $('bf').textContent = l.fact; $('banner').classList.add('on'); bannerT = 8; burst(l.x, l.y + 1, l.z, 26, ['#ffc400', '#fff2c0'], 7, .16, 1, 5);
  if (foundN() === 20) setTimeout(() => { toast('All 20 found. Mumbai is yours!'); earn(10000); TOD.target = 20.5; let n = 0; const k = setInterval(() => { firework(player.x + (Math.random() - .5) * 220, 60 + Math.random() * 60, player.z + (Math.random() - .5) * 220); SFX.pop(); if (++n > 70) clearInterval(k); }, 330); }, 2500);
}

// ---------- GPS ----------
const GPS = { pick: null, override: null, flows: {}, tgt: null, path: [] };
const flowFor = (key, x, z) => { if (GPS.flows[key]) return GPS.flows[key]; let b = NODES[0], bd = 1e9; for (const n of NODES) { const d = Math.hypot(n.x - x, n.z - z); if (d < bd) { bd = d; b = n; } } return GPS.flows[key] = flowTo(b); };
const onIsle = () => player.x > 600 && player.z > 800;
function gpsTarget() {
  if (GPS.override) return GPS.override; let l = GPS.pick; if (!l) { let bd = 1e9; for (const k of LANDMARKS) if (!player.found[k.id]) { const d = Math.hypot(k.x - player.x, k.z - player.z) + (k.id === 'elephanta' && !onIsle() ? 600 : 0); if (d < bd) { bd = d; l = k; } } } if (!l) return null;
  const isle = l.id === 'elephanta'; if (isle !== onIsle()) return onIsle() ? { ...FERRY[1], name: 'Ferry to ' + FERRY[1].to } : { ...FERRY[0], name: 'Ferry for ' + l.name, flow: flowFor('ferry', FERRY[0].x, FERRY[0].z) }; return { x: l.x, z: l.z, name: l.name, flow: isle ? null : flowFor(l.id, l.x, l.z) };
}
const chev = (() => { const s = new THREE.Shape([[0, 1.1], [1.25, -.3], [1.25, -1.1], [0, .2], [-1.25, -1.1], [-1.25, -.3]].map(p => new THREE.Vector2(...p))), g = new THREE.ShapeGeometry(s).rotateX(PI / 2), m = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ color: C('#ffd23c'), transparent: true, opacity: .42, side: THREE.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -14, polygonOffsetUnits: -100 }), 12); m.frustumCulled = false; scene.add(m); return m; })();
function updateGPS() {
  const T = GPS.tgt = gpsTarget(); GPS.path = []; const n = nearRoad(player.x, player.z, 3); if (T?.flow && n) { let i = n.p.id; for (let k = 0; k < 900 && i >= 0; k++) { GPS.path.push(NODES[i]); i = T.flow.nx[i]; } }
  if (T) { const a = GPS.path[GPS.path.length - 1] || player, d = Math.hypot(T.x - a.x, T.z - a.z); if (d > 8 && d < 260 && T.name !== 'Bandra-Worli Sea Link') for (let s = 6; s < d; s += 6) GPS.path.push({ x: lerp(a.x, T.x, s / d), z: lerp(a.z, T.z, s / d), y: .1, tx: (T.x - a.x) / d, tz: (T.z - a.z) / d }); }
  $('gn').textContent = T ? T.name : 'Free ride'; let d = T ? Math.hypot(T.x - player.x, T.z - player.z) : 0; if (T?.flow && n) d = Math.max(d, T.flow.D[n.p.id]); $('gd').textContent = T ? d > 950 ? (d / 1000).toFixed(1) + ' km' : Math.round(d / 10) * 10 + ' m' : ''; $('street').textContent = n && n.edge < 8 ? n.p.r.name : onIsle() ? 'Gharapuri island' : '';
}
function drawChevrons(t) { const P = GPS.path; for (let i = 0; i < 12; i++) { const a = P[3 + i * 3], b = P[4 + i * 3]; if (!a || !b || player.dead) { setI(chev, i, 0, -90, 0); continue; } const l = Math.hypot(b.x - a.x, b.z - a.z), ry = l > 1 ? Math.atan2(b.x - a.x, b.z - a.z) : Math.atan2(a.tx, a.tz); setI(chev, i, a.x, a.y + .3, a.z, ry, 1 + .18 * Math.sin(t * 6 - i)); } chev.instanceMatrix.needsUpdate = true; }

const mm = $('mini'), mg = mm.getContext('2d');
function drawMini() {
  const w = mm.width, s = mm.height, cy = s * .68, z = 1.75 * s / 180; mg.save(); mg.clearRect(0, 0, w, s); mg.fillStyle = '#4d6f80'; mg.fillRect(0, 0, w, s); mg.translate(w / 2, cy); mg.rotate(player.yaw + PI); mg.scale(z, z); mg.translate(-mx(player.x), -mz(player.z)); mg.drawImage(miniC, 0, 0);
  if (GPS.path.length > 1) { mg.beginPath(); GPS.path.forEach((p, i) => mg[i ? 'lineTo' : 'moveTo'](mx(p.x), mz(p.z))); mg.strokeStyle = '#e0a800'; mg.lineWidth = 5; mg.lineJoin = 'round'; mg.stroke(); }
  const dot = (x, y, r, c) => { mg.beginPath(); mg.arc(mx(x), mz(y), r / z, 0, TAU); mg.fillStyle = c; mg.fill(); mg.strokeStyle = '#000c'; mg.lineWidth = 2 / z; mg.stroke(); };
  for (const l of LANDMARKS) dot(l.x, l.z, 9, player.found[l.id] ? '#7fb87a' : '#ffc400'); if (EV.cur?.J) for (const j of EV.cur.J) dot(j.x, j.z, 9, Math.sin(game.t * 14) > 0 ? '#e0261c' : '#2a5cff'); if (EV.cur?.p) dot(EV.cur.p.x, EV.cur.p.z, 11, '#ff5aa0'); mg.restore();
  const T = GPS.tgt; if (T) { const dx = T.x - player.x, dz = T.z - player.z, a = Math.atan2(dx, dz) - player.yaw, d = Math.hypot(dx, dz) / MAP.s * z; mg.beginPath(); mg.arc(clamp(w / 2 - Math.sin(a) * d, 16, w - 16), clamp(cy - Math.cos(a) * d, 16, s - 16), 11, 0, TAU); mg.fillStyle = '#ffc400'; mg.fill(); mg.strokeStyle = '#000'; mg.lineWidth = 3; mg.stroke(); }
  mg.save(); mg.translate(w / 2, cy); mg.beginPath(); mg.moveTo(0, -17); mg.lineTo(12, 13); mg.lineTo(0, 6); mg.lineTo(-12, 13); mg.closePath(); mg.fillStyle = '#fff'; mg.fill(); mg.strokeStyle = '#000'; mg.lineWidth = 2.5; mg.stroke(); mg.restore(); const v = mg.createRadialGradient(w / 2, s / 2, s * .4, w / 2, s / 2, w * .62); v.addColorStop(0, '#0000'); v.addColorStop(1, '#000a'); mg.fillStyle = v; mg.fillRect(0, 0, w, s);
}
const bigMap = { s: 1, x: 0, y: 0 };
function drawBig() { const c = $('big'), r = c.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); c.width = r.width * d; c.height = r.height * d; const g = c.getContext('2d'), z = Math.min(c.width / 1010, c.height / 1860); bigMap.s = z; bigMap.x = (c.width - 1010 * z) / 2 - 90 * z; bigMap.y = (c.height - 1860 * z) / 2 - 70 * z; g.fillStyle = '#12303d'; g.fillRect(0, 0, c.width, c.height); g.save(); g.translate(bigMap.x, bigMap.y); g.scale(z, z); g.drawImage(miniC, 0, 0); if (GPS.path.length) { g.beginPath(); GPS.path.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](mx(p.x), mz(p.z))); g.strokeStyle = '#d8232a'; g.lineWidth = 9; g.stroke(); }
  for (const l of LANDMARKS) { g.beginPath(); g.arc(mx(l.x), mz(l.z), 6 * d / z, 0, TAU); g.fillStyle = GPS.pick === l ? '#d8232a' : player.found[l.id] ? '#1d8f7a' : '#ffc400'; g.fill(); g.lineWidth = 2 * d / z; g.strokeStyle = '#17171a'; g.stroke(); } g.save(); g.translate(mx(player.x), mz(player.z)); g.rotate(PI - player.yaw); const q = 12 * d / z; g.beginPath(); g.moveTo(0, -q); g.lineTo(q * .7, q * .8); g.lineTo(-q * .7, q * .8); g.closePath(); g.fillStyle = '#fff'; g.fill(); g.stroke(); g.restore(); g.restore(); }
$('big').addEventListener('click', e => { const c = $('big'), r = c.getBoundingClientRect(), k = c.width / r.width, x = (e.clientX - r.left) * k, y = (e.clientY - r.top) * k; let b = null, bd = 34 * k; for (const l of LANDMARKS) { const d = Math.hypot(bigMap.x + mx(l.x) * bigMap.s - x, bigMap.y + mz(l.z) * bigMap.s - y); if (d < bd) { bd = d; b = l; } } if (b) choose(b); });
$('list').addEventListener('click', e => { const b = e.target.closest('button'); if (b) choose(LANDMARKS[b.dataset.i]); });
function choose(l) { GPS.pick = GPS.pick === l ? null : l; updateGPS(); refreshFound(); drawBig(); }
function toggleMap(v = !game.map) { if (!game.on) return; game.map = v; $('map').hidden = !v; if (v) { refreshFound(); updateGPS(); drawBig(); $('mapx').focus(); } else $('mapx').blur(); keys.clear(); }

// ---------- input ----------
const keys = new Set(), touch = {};
const K = { up: ['KeyW', 'ArrowUp'], down: ['KeyS', 'ArrowDown'], left: ['KeyA', 'ArrowLeft'], right: ['KeyD', 'ArrowRight'], drift: ['Space'], nitro: ['ShiftLeft', 'ShiftRight'], wheelie: ['KeyQ'] };
const held = k => touch[k] || K[k].some(c => keys.has(c));
const CAMS = ['Chase camera', 'Wide camera', 'Rider\'s eye', 'Film camera'];
const TIMES = [[6.6, 'Sunrise'], [12, 'Noon'], [17.6, 'Golden hour'], [21, 'Night']];
const showGfx = () => $('gfx').textContent = 'Graphics: ' + ['automatic', 'smoother ride', 'sharpest picture'][gfx]; showGfx();
const act = {
  KeyH() { SFX.horn(); for (const w of walkers) if (Math.hypot(w.x - player.x, w.z - player.z) < 14) w.hop ||= .6; }, KeyC() { cam.mode = (cam.mode + 1) % 4; toast(CAMS[cam.mode]); }, KeyR() { if (!player.dead) respawn(); }, KeyM() { toggleMap(); }, KeyN() { toast('Radio: ' + SFX.next()); }, KeyT() { const n = TIMES.find(t => t[0] > TOD.h + .3) || TIMES[0]; TOD.target = n[0]; toast(n[1]); }, KeyE() { ferry(); }, KeyG() { gfx = (gfx + 1) % 3; quality = gfx === 1 ? .62 : 1; bloom.enabled = true; slow = 0; resize(); try { localStorage.setItem('mumbai-gfx', gfx); } catch { } showGfx(); toast($('gfx').textContent); }, KeyP() { pause(!game.paused); }, Escape() { game.map ? toggleMap(false) : pause(!game.paused); }, KeyV() { SFX.mute(!SFX.muted); $('snd').textContent = $('snd2').textContent = SFX.muted ? 'Sound off' : 'Sound on'; toast(SFX.muted ? 'Sound off' : 'Sound on'); }
};
addEventListener('keydown', e => { if (!game.on) { if (e.code === 'Enter' && e.target === document.body) begin(); return; } if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code) && !game.map) e.preventDefault(); if (e.repeat || e.ctrlKey || e.metaKey) return; if (game.map && !['KeyM', 'Escape'].includes(e.code)) return; keys.add(e.code); if (e.code === 'Space' && EV.hop && player.ground) { player.vy = 9.5; player.ground = false; player.hops++; SFX.land(.6); } act[e.code]?.(); });
addEventListener('keyup', e => keys.delete(e.code)); addEventListener('blur', () => keys.clear()); document.addEventListener('visibilitychange', () => { SFX.suspend(document.hidden || game.paused); last = performance.now(); });
const hold = (k, v) => { if (touch[k] === v) return; touch[k] = v; document.querySelector(`[data-hold=${k}]`).classList.toggle('on', v); if (v && k === 'drift' && EV.hop && player.ground) { player.vy = 9.5; player.ground = false; player.hops++; } };
document.querySelectorAll('#prr [data-hold]').forEach(b => { const k = b.dataset.hold; b.addEventListener('pointerdown', e => { e.preventDefault(); hold(k, true); }); for (const x of ['pointerup', 'pointercancel', 'lostpointercapture', 'pointerleave']) b.addEventListener(x, () => hold(k, false)); });
{ // steering: one thumb can slide between left and right without lifting
  const pl = $('pl'); let id = null; const set = e => { const r = pl.getBoundingClientRect(), l = e.clientX < r.left + r.width / 2; hold('left', l); hold('right', !l); }, end = e => { if (e.pointerId !== id) return; id = null; hold('left', false); hold('right', false); };
  pl.addEventListener('pointerdown', e => { e.preventDefault(); id = e.pointerId; try { pl.setPointerCapture(id); } catch { } set(e); }); pl.addEventListener('pointermove', e => { if (e.pointerId === id) set(e); }); for (const x of ['pointerup', 'pointercancel', 'lostpointercapture']) pl.addEventListener(x, end); }
const letGo = () => { for (const k of ['left', 'right', 'up', 'down', 'drift', 'nitro']) hold(k, false); };
addEventListener('contextmenu', e => { if (isTouch) e.preventDefault(); }); for (const x of ['gesturestart', 'dblclick']) document.addEventListener(x, e => e.preventDefault());
document.addEventListener('visibilitychange', () => { if (document.hidden) { letGo(); if (isTouch && game.on && !game.map) pause(true); } });
document.querySelectorAll('[data-act]').forEach(b => b.addEventListener('click', () => { act[b.dataset.act](); b.blur(); }));
{ let d = null; const v = $('view'); v.addEventListener('pointerdown', e => { d = [e.clientX, e.clientY]; v.setPointerCapture(e.pointerId); }); v.addEventListener('pointermove', e => { if (!d) return; cam.oy -= (e.clientX - d[0]) * .006; cam.op = clamp(cam.op + (e.clientY - d[1]) * .004, -.25, 1); d = [e.clientX, e.clientY]; cam.idle = 0; }); for (const x of ['pointerup', 'pointercancel']) v.addEventListener(x, () => d = null); }
function pause(p) { if (!game.on) return; game.paused = p; $('pause').hidden = !p; SFX.suspend(p); keys.clear(); letGo(); if (!p) last = performance.now(); }
function ferry() { const i = FERRY.findIndex(f => dist(f) < 9); if (i < 0 || player.dead) return; SFX.ferry(); $('fade').classList.add('on'); if (EV.cur) finish(0, 0, 'Off to sea'); setTimeout(() => { const o = FERRY[1 - i]; Object.assign(player, { x: o.x + (i ? -8 : 10), z: o.z, yaw: i ? -PI / 2 : PI / 2, vh: i ? -PI / 2 : PI / 2, v: 0, y: .12 }); player.safe = { x: player.x, z: player.z, yaw: player.yaw }; cam.yaw = player.yaw; cam.snap = true; $('fade').classList.remove('on'); }, 900); }

// ---------- physics ----------
function respawn() {
  let p = player.safe; if (!onIsle()) { let b = null, bd = 1e9; for (const n of NODES) { const d = Math.hypot(n.x - p.x, n.z - p.z); if (d < bd && n.i > 1 && n.i < n.r.S.length - 2) { bd = d; b = n; } } if (b) { const s = Math.sin(p.yaw) * b.tx + Math.cos(p.yaw) * b.tz >= 0 ? 1 : -1; p = { x: b.x + b.tz * s * b.r.w * .25, z: b.z - b.tx * s * b.r.w * .25, y: b.y, yaw: Math.atan2(b.tx * s, b.tz * s) }; } }
  Object.assign(player, { x: p.x, z: p.z, y: (p.y || 0) + .15, yaw: p.yaw, vh: p.yaw, v: 0, vy: 0, pitch: 0, flip: 0, lean: 0, dead: 0, ground: true, air: 0, wheelie: 0, inv: 2 }); for (const c of cars) if (Math.hypot(c.x - p.x, c.z - p.z) < 14) c.y = -50; cam.yaw = p.yaw; cam.snap = true;
}
function crash(p = 1, wet) { if (player.dead || player.inv > 0) return; player.dead = 1.9; player.crashes++; player.tum = (Math.random() < .5 ? -1 : 1) * (4 + player.v * .1); player.vy = wet ? 0 : 3 + player.v * .06; cam.shake = 1; player.hurt = 1; if (wet) { SFX.splash(); burst(player.x, -1.4, player.z, 130, ['#dff4ff', '#8fd0e0'], 13, .9, 1.4, 14, FX.dust); toast('Splash! The Arabian Sea says hello'); } else { SFX.crash(clamp(p, .5, 1)); burst(player.x, player.y + .8, player.z, 70, ['#ffb040', '#ff6010', '#fff0c0'], 14, .28, .8, 14); for (let i = 0; i < 20; i++) FX.dust.emit(player.x, player.y + .5, player.z, (Math.random() - .5) * 6, Math.random() * 3, (Math.random() - .5) * 6, '#8d857a', 1.6, 1.3, 0, 1.5, 1.6); earn(-50); } }
const E = { rpm: .1, throttle: 0, nitro: false, skid: 0, sea: 0, siren: 0, rain: 0, on: false, gear: 1 };
function step(dt) {
  const p = player; if (p.inv > 0) p.inv -= dt;
  if (p.dead) { p.dead -= dt; p.v *= Math.exp(-dt * 2.2); p.x += Math.sin(p.vh) * p.v * dt; p.z += Math.cos(p.vh) * p.v * dt; const h = hitSolid(p.x, p.z, p.y, .8); if (h) { p.x += h.nx * h.depth; p.z += h.nz * h.depth; } p.vy -= 20 * dt; p.y += p.vy * dt; const g = groundAt(p.x, p.z, p.y), f = g < -50 ? -3.2 : g; if (p.y < f) { p.y = f; p.vy *= -.3; p.tum *= .7; } p.lean += p.tum * dt; if (p.y < f + .1) p.lean = damp(p.lean, Math.round(p.lean / PI - .5) * PI + PI / 2, 4, dt); E.throttle = E.skid = 0; E.nitro = false; if (p.dead <= 0) respawn(); return; }
  const up = held('up'), dn = held('down'), st = (held('left') ? 1 : 0) - (held('right') ? 1 : 0), wantN = held('nitro') && p.nitro > .02 && p.v > 1, drift = held('drift') && !EV.hop && p.v > 7, max = (wantN ? 78 : 55) * (EV.boost ? 1.22 : 1);
  p.steer = damp(p.steer, st, st ? 6 : 9, dt); E.throttle = damp(E.throttle, up || wantN ? 1 : 0, 9, dt); if (wantN && !E.nitro) SFX.nitro(); E.nitro = wantN; p.nitro = clamp(p.nitro + (wantN ? -dt / 3.6 : dt * .035));
  if (p.ground) {
    if (up || wantN) p.v += (wantN ? 30 : 19) * (1 - Math.pow(clamp(p.v / max), 1.7)) * dt; else p.v -= Math.min(Math.abs(p.v), (3 + p.v * .06) * dt) * Math.sign(p.v);
    if (p.v > max) p.v = damp(p.v, max, .8, dt); if (dn) p.v = p.v > .4 ? Math.max(0, p.v - 36 * dt * (.5 + EV.grip * .5)) : Math.max(-6, p.v - 9 * dt); if (drift) p.v -= Math.min(p.v, 7 * dt);
    const g0 = groundAt(p.x, p.z, p.y), sf = Math.sin(p.vh), cf = Math.cos(p.vh), sl = groundAt(p.x + sf, p.z + cf, p.y + 1) - g0; if (Math.abs(sl) < 1.2) p.v -= sl * 7 * dt;
    const rate = p.steer * lerp(2.5, .72, clamp(p.v / 60)) * clamp(p.v / 5, -1, 1) * (drift ? 1.55 : 1); p.yaw += rate * dt; const grip = (drift ? 1.7 : 9) * EV.grip; p.vh += wrapA(p.yaw - p.vh) * (1 - Math.exp(-grip * dt)); const slip = wrapA(p.yaw - p.vh); p.v *= 1 - Math.min(.5, Math.abs(slip)) * dt * .9;
    p.lean = damp(p.lean, clamp(rate * p.v * .034, -.88, .88) + slip * .25, 7, dt); const sk = Math.abs(slip) > .16 && p.v > 9; E.skid = damp(E.skid, sk ? 1 : dn && p.v > 14 ? .6 : 0, 12, dt);
    if (sk) { p.drift += dt; const bx = p.x - Math.sin(p.yaw) * .9, bz = p.z - Math.cos(p.yaw) * .9; if (Math.random() < .7) FX.dust.emit(bx, p.y + .15, bz, (Math.random() - .5) * 2, .8, (Math.random() - .5) * 2, '#d9d4cc', .8, .9, -.3, 1, 2.6); } else { if (p.drift > .7) addStyle(Math.round(p.drift * 60 / 5) * 5, 'Drift'); p.drift = 0; }
    const wh = (held('wheelie') && p.v > 5 || wantN && p.v < 30) ? 1 : 0; p.wheelie = damp(p.wheelie, wh ? .62 : 0, wh ? 3.2 : 5, dt); if (p.wheelie > .4) { p.wt = (p.wt || 0) + dt; } else { if (p.wt > 1.2) addStyle(Math.round(p.wt * 8) * 5, 'Wheelie'); p.wt = 0; }
  } else { p.air += dt; p.yaw += p.steer * 1.1 * dt; p.lean = damp(p.lean, p.steer * -.0 + p.steer * .5, 3, dt); E.skid = 0; if (dn) p.flip += 5.4 * dt; else { const t = Math.round(p.flip / TAU) * TAU; p.flip = damp(p.flip, t, 4, dt); } }
  // move
  const ox = p.x, oz = p.z; p.x += Math.sin(p.vh) * p.v * dt; p.z += Math.cos(p.vh) * p.v * dt;
  const b = bridgeAt(p.x, p.z); if (b && b.y > 1.2 && Math.abs(p.y - b.y) < 2.5) { const m = BR.w / 2 - .6; if (Math.abs(b.lat) > m) { const o = Math.abs(b.lat) - m, s = Math.sign(b.lat); p.x -= b.p.tz * o * s; p.z += b.p.tx * o * s; const along = Math.sin(p.vh) * b.p.tx + Math.cos(p.vh) * b.p.tz >= 0 ? 1 : -1, want = Math.atan2(b.p.tx * along, b.p.tz * along), d = Math.abs(wrapA(want - p.vh)); if (d > .75 && p.v > 24) return crash(1); p.vh = p.yaw = want; p.v *= 1 - d * .6; if (Math.random() < .5) burst(p.x, p.y + .5, p.z, 3, ['#ffc060'], 6, .18, .4); } }
  const h = hitSolid(p.x, p.z, p.y, .72); if (h) { p.x += h.nx * h.depth; p.z += h.nz * h.depth; const vx = Math.sin(p.vh) * p.v, vz = Math.cos(p.vh) * p.v, im = -(vx * h.nx + vz * h.nz); if (im > 19) return crash(im / 40); if (im > 0) { const nx = vx + h.nx * im * 1.15, nz = vz + h.nz * im * 1.15, s = Math.hypot(nx, nz); if (p.v > 0 && s > 1) { p.vh = Math.atan2(nx, nz); p.yaw += wrapA(p.vh - p.yaw) * .6; } p.v = Math.sign(p.v) * s * (im > 6 ? .7 : .97); if (im > 5) { SFX.crash(.2); cam.shake = Math.max(cam.shake, .3); burst(p.x - h.nx * .6, p.y + .7, p.z - h.nz * .6, 10, ['#ffc060'], 6, .16, .4); } } }
  // height
  const g = groundAt(p.x, p.z, p.y); if (g - p.y > 1.3 && g > 0) { p.x = ox; p.z = oz; if (p.v > 22) return crash(.8); p.v *= -.25; return; }
  if (p.ground) { const d = g - p.y; if (d >= -.04) { p.vy = clamp(d / dt, 0, 26); p.y = g; } else if (p.vy > 3.2 || d < -.55) { p.ground = false; p.air = 0; p.flip = 0; } else { p.y = g; p.vy = 0; } }
  if (!p.ground) { p.vy -= EV.grav * dt; p.y += p.vy * dt; if (g < -50 && p.y < -1.3) return crash(1, true); if (p.y <= g) { const hit = -p.vy; p.y = g; p.ground = true; p.vy = 0; const n = Math.round(p.flip / TAU), off = Math.abs(p.flip - n * TAU); if (off > 1.15) { p.flip = 0; return crash(1); } if (hit > 6) { SFX.land(clamp(hit / 20)); cam.shake = Math.max(cam.shake, clamp(hit / 36, 0, .7)); for (let i = 0; i < 8; i++) FX.dust.emit(p.x, p.y + .1, p.z, (Math.random() - .5) * 5, 1, (Math.random() - .5) * 5, '#b9ac98', .9, .8, 0, 1, 2); } if (n > 0) addStyle(n * 300, n > 1 ? n + ' flips!' : 'Backflip!'); else if (p.air > .9) addStyle(Math.round(p.air * 12) * 5, 'Air time'); p.flip = 0; p.air = 0; } }
  else if (g > -50 && !hitSolid(p.x, p.z, p.y, 2)) { p.safe.x = p.x; p.safe.z = p.z; p.safe.yaw = p.yaw; }
  // traffic
  for (const c of cars) { const dx = p.x - c.x, dz = p.z - c.z; if (Math.abs(dx) > 9 || Math.abs(dz) > 9 || p.y > c.y + (c.t === 'bus' ? 4.2 : 1.6)) continue; const s = Math.sin(c.yaw), q = Math.cos(c.yaw), al = dx * s + dz * q, la = dx * q - dz * s, hl = c.sp.l / 2, hw = c.sp.w / 2, ex = Math.max(Math.abs(la) - hw, 0), ez = Math.max(Math.abs(al) - hl, 0), d = Math.hypot(ex, ez);
    if (d < .45) { const cv = c.v, rx = Math.sin(p.vh) * p.v - s * cv, rz = Math.cos(p.vh) * p.v - q * cv, rs = Math.hypot(rx, rz), side = Math.abs(la) / hw > Math.abs(al) / hl, sx = side ? Math.sign(la) * q : Math.sign(al) * s, sz = side ? -Math.sign(la) * s : Math.sign(al) * q; p.x += sx * (.5 - d); p.z += sz * (.5 - d); const im = -(rx * sx + rz * sz); c.v *= .2; c.kx += rx * .05; c.kz += rz * .05; c.spin += (Math.random() - .5) * rs * .02; SFX.honk(c.x, c.z, c.t); if (im > 17) return crash(im / 40); if (im > 1) { p.v *= .55; SFX.crash(.25); cam.shake = Math.max(cam.shake, .35); } }
    else if (d < 1.25 && p.v > 24 && !(c.near > game.t)) { c.near = game.t + 4; addStyle(25, 'Close shave'); } }
}
function poseBike(dt) {
  const p = player; if (!game.on) p.yaw = 2.75; const u = bike.userData, f = Math.sin(p.yaw), c = Math.cos(p.yaw); bike.position.set(p.x, p.y, p.z); if (p.ground && !p.dead) { const a = groundAt(p.x + f * .8, p.z + c * .8, p.y + .8), b = groundAt(p.x - f * .8, p.z - c * .8, p.y + .8); if (a > -50 && b > -50) p.pitch = damp(p.pitch, clamp(-Math.atan2(a - b, 1.6), -.7, .7), 14, dt); } else p.pitch = damp(p.pitch, clamp(-p.vy * .018, -.4, .4), 2, dt);
  bike.rotation.set(p.pitch - p.wheelie - p.flip, p.yaw, -p.lean); if (p.wheelie > .01) { bike.position.y += Math.sin(p.wheelie) * .8; } if (p.flip) bike.position.y += .8 * (1 - Math.cos(p.flip)) * .9;
  u.steer.rotation.y = p.steer * lerp(.42, .07, clamp(p.v / 25)); const w = p.v * dt / .375; u.front.rotation.x += w; u.rear.rotation.x += w; u.rd.rotation.x += w; u.fd.forEach(d => d.rotation.x += w); u.headG.rotation.set(-.1 + p.pitch * -.5, p.steer * .3, p.lean * .55); u.rider.position.x = p.steer * -.0 + p.lean * -.07; u.rider.rotation.z = -p.lean * .1; u.headG.visible = cam.mode !== 2 || !game.on;
  BM.tail.color.setRGB(held('down') && game.on ? 6 : 1.8, .1, .05); headLight.intensity = U.night.value * 4.5; under.position.set(p.x, groundAt(p.x, p.z, p.y) + .16, p.z); under.rotation.y = p.yaw; under.visible = !p.dead && under.position.y > -5;
  if (E.nitro && !p.dead) for (const s of [-.13, .13]) FX.add.emit(p.x - f * 1.05 + c * s, p.y + .98, p.z - c * 1.05 - f * s, -f * 9 + Math.sin(p.vh) * p.v, 1, -c * 9 + Math.cos(p.vh) * p.v, pick(['#3aa0ff', '#7ad0ff', '#ff9a30']), .42, .16);
}
const _t = new V3(), _l = new V3();
function updateCam(dt) {
  const p = player, f = Math.sin, c = Math.cos; cam.shake = damp(cam.shake, 0, 4, dt); cam.idle += dt; if (cam.idle > 1.6 && p.v > 2) { cam.oy = damp(cam.oy, 0, 3, dt); cam.op = damp(cam.op, 0, 3, dt); }
  if (!game.on) { const a = 5.15 + f(game.t * .14) * .3, r = 4.1; cam.pos.set(p.x + f(a) * r, 1.15 + f(game.t * .2) * .25, p.z + c(a) * r); cam.look.set(p.x, 1.02, p.z); const nar = camera.aspect < .9; camera.fov = nar ? 66 : 46; camera.position.copy(cam.pos); camera.lookAt(cam.look); if (!nar) camera.setViewOffset(1000, 1000, -190, 0, 1000, 1000); else camera.setViewOffset(1000, 1000, 0, 210, 1000, 1000); camera.updateProjectionMatrix(); return; }
  if (camera.view?.enabled) camera.clearViewOffset(); cam.yaw += wrapA((p.v < -1 ? p.yaw : lerpA(p.yaw, p.vh, .35)) - cam.yaw) * (1 - Math.exp(-(cam.snap ? 999 : 5.5) * dt)); const sp = clamp(p.v / 78), y = cam.yaw + cam.oy; let fov = (camera.aspect > 1.9 ? 47 : camera.aspect > 1.5 ? 54 : 60) + sp * 18 + (E.nitro ? 7 : 0);
  if (cam.mode === 2 && !p.dead) { const fx = f(p.yaw), fz = c(p.yaw); cam.pos.set(p.x + fx * .22 - c(p.yaw) * -p.lean * -.9, p.y + 1.82 - Math.abs(p.lean) * .35 + p.wheelie * .7, p.z + fz * .22 + f(p.yaw) * -p.lean * -.9); cam.look.set(cam.pos.x + f(p.yaw + cam.oy) * 10, cam.pos.y - .9 + p.wheelie * 6 - cam.op * 6, cam.pos.z + c(p.yaw + cam.oy) * 10); fov += 8; }
  else if (cam.mode === 3) { if (!cam.film || Math.hypot(cam.film.x - p.x, cam.film.z - p.z) > 62 || cam.snap) { const d = 34, s = Math.random() < .5 ? 5.5 : -5.5, x = p.x + f(p.vh) * d + c(p.vh) * s, z = p.z + c(p.vh) * d - f(p.vh) * s; cam.film = new V3(x, Math.max(groundAt(x, z, p.y + 2), p.y, 0) + 1 + Math.random() * 3.5, z); if (hitSolid(x, z, cam.film.y, .6)) cam.film.set(p.x + f(p.vh) * d, p.y + 3, p.z + c(p.vh) * d); } cam.pos.copy(cam.film); cam.look.set(p.x, p.y + 1, p.z); fov = clamp(1500 / Math.max(12, cam.pos.distanceTo(cam.look)) * .9, 24, 66); }
  else { let D = (cam.mode ? 9.5 : 5.1) + sp * 1.5, H = (cam.mode ? 4.2 : 1.8) + cam.op * D; const px = p.x, pz = p.z; for (let d = 1.4; d <= D; d += .5) { if (hitSolid(px - f(y) * d, pz - c(y) * d, p.y + H * .6, .35)) { D = Math.max(1.6, d - .6); break; } } cam.d = damp(cam.d || D, D, D < (cam.d || D) ? 14 : 3, dt); _t.set(px - f(y) * cam.d, p.y + H, pz - c(y) * cam.d); const gy = groundAt(_t.x, _t.z, p.y + 3); if (gy > -50) _t.y = Math.max(_t.y, gy + .7); else _t.y = Math.max(_t.y, .4); cam.pos.x = _t.x; cam.pos.z = _t.z; cam.pos.y = cam.snap ? _t.y : damp(cam.pos.y, _t.y, 9, dt); cam.look.set(p.x + f(y) * 5, p.y + 1.5 + p.wheelie * .5 - cam.op * 1.5, p.z + c(y) * 5); }
  camera.position.copy(cam.pos); const sh = calm ? 0 : cam.shake * .35 + (E.nitro ? .018 : 0); if (sh) camera.position.add(_l.set((Math.random() - .5) * sh, (Math.random() - .5) * sh, (Math.random() - .5) * sh)); camera.lookAt(cam.look); if (p.dead); else if (cam.mode === 2) camera.rotateZ(p.lean * .5); else if (cam.mode < 2 && !calm) camera.rotateZ(p.lean * .13); cam.fov = damp(cam.fov, fov, 4, dt); camera.fov = cam.fov + (camera.aspect < .8 ? 14 : 0); camera.updateProjectionMatrix(); cam.snap = false;
}
const lerpA = (a, b, t) => a + wrapA(b - a) * t;

// ---------- chai pickups ----------
const chai = (() => { const k = new Kit(); k.put(new THREE.TorusGeometry(.92, .03, 6, 32), '#ffc400', 0, .5, 0, { glow: 1.9 }); const L = []; for (let i = 0; i < 95; i++) { const n = pick(NODES, R), s = R() < .5 ? 1 : -1, o = n.r.w * .24 * s; L.push({ x: n.x + n.tz * o, z: n.z - n.tx * o, y: n.y + .6, off: 0 }); } const h = inst(k.geometry(), MAT.shinyI, L.length), m = inst(wheelGeo(PROPS.chai), wheelMat(PROPS.chai, 0, PTEX.props, .6), L.length); scene.add(m, h); return { m, h, L }; })();
function updateChai(dt, t) { chai.L.forEach((c, i) => { if (c.off > 0) { c.off -= dt; setI(chai.m, i, 0, -99, 0); setI(chai.h, i, 0, -99, 0); return; } setI(chai.m, i, c.x, c.y + Math.sin(t * 2.5 + i) * .15, c.z, t * 2 + i, 1.15); setI(chai.h, i, c.x, c.y + Math.sin(t * 2.5 + i) * .15, c.z, t * 2 + i, 1.15); if (Math.abs(c.x - player.x) < 2 && Math.abs(c.z - player.z) < 2 && Math.abs(c.y - player.y) < 2.5 && !player.dead) { c.off = 45; player.nitro = Math.min(1, player.nitro + .4); SFX.chai(); addStyle(10, 'Cutting chai'); } }); chai.m.instanceMatrix.needsUpdate = chai.h.instanceMatrix.needsUpdate = true; }

// ---------- rain ----------
const rain = (() => { const n = isTouch ? 1200 : 3200, P = new Float32Array(n * 6), k = new Float32Array(n * 2); for (let i = 0; i < n; i++) { const x = Math.random() * 50, y = Math.random() * 30, z = Math.random() * 50; P.set([x, y, z, x, y, z], i * 6); k[i * 2 + 1] = 1; } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('e', new THREE.BufferAttribute(k, 1)); const m = new THREE.LineSegments(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { time: U.time, storm: U.storm, o: { value: new V3() }, w: { value: new V3() } }, vertexShader: 'attribute float e;uniform float time;uniform vec3 o,w;void main(){vec3 p=position;p.y-=time*34.;p-=o;p=mod(p,vec3(50.,30.,50.))-vec3(25.,12.,25.);p+=o;p+=(vec3(0.,1.,0.)-w*.022)*e*.75;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}', fragmentShader: 'uniform float storm;void main(){gl_FragColor=vec4(.75,.82,.9,.32*smoothstep(.3,1.,storm));}' })); m.frustumCulled = false; m.visible = false; scene.add(m); return m; })();

// ---------- start and main loop ----------
function begin() { if (game.on) return; game.on = true; player.yaw = player.vh = player.safe.yaw; SFX.init(); document.body.classList.add('play'); $('menu').hidden = true; cam.yaw = player.yaw; cam.snap = true; cam.fov = 62; updateGPS(); $('view').focus(); save(); toast('Follow the yellow arrows'); }
$('go').addEventListener('click', () => { begin(); if (isTouch && !navigator.standalone) document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }).catch(() => { }); }); $('mapx').addEventListener('click', () => toggleMap(false)); $('resume').addEventListener('click', () => pause(false));
$('reset').addEventListener('click', () => { player.found = {}; player.cash = 0; player.wins = 0; earn(0); refreshFound(); save(); updateGPS(); pause(false); toast('Fresh start'); });
$('paints').innerHTML = PAINTS.map((p, i) => `<label title="${p[0]}"><input type="radio" name="paint" id="paint${i}" value="${i}" ${i === player.paint ? 'checked' : ''}><i style="background:${p[1]}"></i><span>${p[0]}</span></label>`).join('');
$('paints').addEventListener('change', e => { player.paint = +e.target.value; setPaint(player.paint); }); setPaint(player.paint);
let shN = 0, last = performance.now(), slow = 0, fN = 0, fT = 0, hudT = 0, bellT = 6, near = 0;
function frame(n) {
  requestAnimationFrame(frame); const raw = (n - last) / 1000; last = n; if (game.paused || document.hidden) return; const dt = clamp(raw, .001, .05); tick(player.dead > .9 && !calm ? dt * .45 : dt);
  fN++; fT += raw; if (fT > 2.5) { const a = fT / fN; if (!gfx && a < .2 && a > .029 && quality > .5 && ++slow > 0) { quality = Math.max(.5, quality - .17); slow = 0; if (quality < .7) { sunL.shadow.mapSize.set(1024, 1024); sunL.shadow.map?.dispose(); sunL.shadow.map = null; bloom.enabled = quality > .55 || !LOW; } resize(); } fN = fT = 0; }
}
function tick(dt, draw = true) {
  const t = game.t += dt, p = player; U.time.value = t; const sim = game.on && !game.map;
  if (sim) { const h = dt / 2; step(h); step(h); updateEvents(dt, t); }
  poseBike(dt); if (!game.map) { updateTraffic(dt, p); updateWalkers(dt, p, t); updateMetro(dt); updateChai(dt, t); for (const f of SPIN) f(dt, t); } updateCam(dt); updateSky(dt, p);
  U.wet.value = damp(U.wet.value, TOD.storm > .5 ? 1 : 0, TOD.storm > .5 ? .5 : .12, dt); for (const m of wetMats) { m.roughness = lerp(.9, .16, U.wet.value); m.color.setScalar(1 - U.wet.value * .35); } jm.roughness = lerp(.92, .16, U.wet.value); for (const m of boardMats) m.emissiveIntensity = U.night.value * .75;
  rain.visible = TOD.storm > .25; rain.material.uniforms.o.value.copy(camera.position); rain.material.uniforms.w.value.set(Math.sin(p.vh) * p.v, 0, Math.cos(p.vh) * p.v); FX.add.update(dt); FX.dust.update(dt);
  // rpm and gears
  const top = [0, 9, 17, 27, 38, 50, 90]; let g = 1; while (g < 6 && p.v > top[g]) g++; E.gear = p.v < -.5 ? 'R' : p.v < .5 ? 'N' : g; const lo = top[g - 1] * .72, rp = clamp((p.v - lo) / (top[g] - lo)); E.rpm = damp(E.rpm, p.ground ? Math.max(.07 + E.throttle * .12, .18 + rp * .78) * (Math.abs(p.v) < .5 && !E.throttle ? .4 : 1) : .95 * E.throttle + .1, 10, dt); E.on = game.on && !p.dead && !game.map; E.siren = EV.siren; E.rain = TOD.storm; near -= dt;
  if (near < 0) { near = .3; let s = 0; for (const r of [25, 55, 100]) for (let i = 0; i < 8; i++) if (!landAt(p.x + Math.cos(i * .785) * r, p.z + Math.sin(i * .785) * r)) s++; E.sea = clamp(s / 10); if (game.on) updateGPS(); }
  SFX.frame(p, E); if (game.on) drawChevrons(t); bellT -= dt; if (bellT < 0) { bellT = 5 + Math.random() * 6; const q = LANDMARKS.find(l => l.id === 'siddhi'), m = LANDMARKS.find(l => l.id === 'mountmary'); for (const l of [q, m]) if (dist(l) < 120) SFX.bell(l.x, l.z); if (Math.random() < .7) { const c = pick(cars); SFX.honk(c.x, c.z, c.t); } }
  if (sim && !p.dead) for (const l of LANDMARKS) if (!p.found[l.id] && dist(l) < l.r + 2 && Math.abs(p.y - l.y) < 9) { discover(l); break; }
  toastT -= dt; if (toastT < 0) $('toast').classList.remove('on'); bannerT -= dt; if (bannerT < 0) $('banner').classList.remove('on'); $('ferry').hidden = !(game.on && !p.dead && FERRY.some(f => dist(f) < 9)); if (!$('ferry').hidden) $('ferry').textContent = 'Take the ferry to ' + FERRY.find(f => dist(f) < 9).to;
  hudT -= dt; if (hudT < 0 && game.on) { hudT = .05; const k = Math.abs(p.v) * 3.6; $('kmh').textContent = Math.round(k); $('gear').textContent = E.gear; $('nit').style.transform = `scaleX(${p.nitro})`; drawMini(); drawDash(k, E.gear, clamp(E.rpm), p.nitro); }
  p.hurt = damp(p.hurt || 0, 0, 1.5, dt); finalPass.uniforms.dead.value = damp(finalPass.uniforms.dead.value, p.dead > 0 ? 1 : 0, 5, dt); $('out').classList.toggle('on', p.dead > 0); finalPass.uniforms.hurt.value = p.hurt; finalPass.uniforms.blur.value = calm ? 0 : game.on && cam.mode !== 3 ? clamp((p.v - 34) / 44) * .8 + (E.nitro ? .35 : 0) : 0; finalPass.uniforms.exp.value = lerp(1, 1.3, U.night.value); bloom.strength = lerp(.26, .55, U.night.value);
  cullChunks(); renderer.shadowMap.needsUpdate = !LOW || ++shN % 3 === 0; if (draw) composer.render(dt);
}
function boot(d) { if (d?.save) { restore(d.save); if (d.at) Object.assign(player, d.at); } earn(0); refreshFound(); resize(); updateSky(.01, player); updateTraffic(.01, player); $('go').disabled = false; $('go').textContent = foundN() ? 'Continue riding' : 'Start riding'; document.body.classList.add('ready'); last = performance.now(); requestAnimationFrame(frame); }
window.claude?.hot?.snapshot?.(() => ({ save: { found: Object.keys(player.found), cash: player.cash, paint: player.paint, wins: player.wins }, at: { x: player.safe.x, z: player.safe.z, yaw: player.safe.yaw, vh: player.safe.yaw } }));
window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data);
