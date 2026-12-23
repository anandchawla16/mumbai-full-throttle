// Wankhede Stadium. Built bay by bay from photo textures (ART.stad): concrete frame with open concourses, two tiers of
// seated crowd on real steps, a stretched fabric roof, lattice floodlight masts, the outfield and the pitch.
// Local space: gate on +z. Angle 0 = +z. Atlas pixels: wall 0,0 2048x1152 | crowd 0,1152 1152x896 | fabric, lamps, grass, pitch 1152,1152 896x896
const STAD = { x: -152, z: 865, ry: PI / 2, R: 34, gap: .42, bays: 28 };
const stadMat = new THREE.MeshStandardMaterial({ roughness: .9, side: THREE.DoubleSide });
stadMat.map = artTex('stad'); stadMat.map.wrapS = stadMat.map.wrapT = THREE.ClampToEdgeWrapping; stadMat.bumpMap = stadMat.map; stadMat.bumpScale = .025;
stadMat.onBeforeCompile = s => {
  s.uniforms.night = U.night;
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float glow;varying float vG;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvG=glow;');
  // glow 0..1 = lit by the floodlights, above 1 = the lamps themselves
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float night;varying float vG;').replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
  {float l=dot(diffuseColor.rgb,vec3(.33));if(vG>1.01)totalEmissiveRadiance+=vec3(1.,.95,.84)*smoothstep(.22,.55,l)*(.12+night*5.);else totalEmissiveRadiance+=diffuseColor.rgb*(vec3(1.,.95,.86)*vG*night+vec3(1.,.72,.4)*step(.54,vG)*step(vG,.56)*(l*5.+.07)*night+step(.6,vG)*step(vG,.65)*.16*(1.-night));}`);
};
class Quads {
  constructor() { this.p = []; this.u = []; this.g = []; }
  // corners bottom-left, bottom-right, top-right, top-left; r = atlas pixels [x0,y0,x1,y1] with y0 at the top
  add(a, b, c, d, r, g = 0, n = 1) { const U = x => x / 2048, V = y => 1 - y / 2048, t = [[r[0], r[3]], [r[2], r[3]], [r[2], r[1]], [r[0], r[1]]], v = [a, b, c, d]; for (const i of [0, 1, 2, 0, 2, 3]) { this.p.push(...v[i]); this.u.push(U(t[i][0]), V(t[i][1])); this.g.push(g); } }
  mesh(mat) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); g.setAttribute('glow', new THREE.Float32BufferAttribute(this.g, 1)); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; return m; }
}
function buildStadium() {
  const G = new THREE.Group(); G.position.set(STAD.x, 0, STAD.z); G.rotation.y = STAD.ry; scene.add(G);
  const q = new Quads(), k = new Kit(), N = STAD.bays, a0 = STAD.gap, da = (TAU - a0 * 2) / N, K = 15.6 / 1097, P = (a, r, y) => [Math.sin(a) * r, y, Math.cos(a) * r];
  const Y = py => (1097 - py) * K; // wall photo pixel row -> metres
  const ring = (a, b, r0, y0, r1, y1, uv, g) => q.add(P(a, r0, y0), P(b, r0, y0), P(b, r1, y1), P(a, r1, y1), uv, g);
  const conc = [70, 592, 480, 676], dark = [150, 480, 440, 540], BX = [[62, 494], [566, 988], [1058, 1478], [1552, 1990]], CX = [[506, 556], [1000, 1050], [1492, 1544]];
  for (let i = 0; i < N; i++) {
    const a = a0 + i * da, b = a + da, m = (a + b) / 2, [x0, x1] = BX[i % 4], w = .5 / 34;
    // outside: ground floor, two open concourses set back behind their parapets, underside of the upper stand, blue fascia
    ring(a, b, 33.5, 0, 33.5, Y(920), [x0, 920, x1, 1095], .16);
    ring(a, b, 34.1, Y(920), 34.1, Y(864), [x0, 864, x1, 918], .1); ring(a, b, 33.5, Y(920), 34.1, Y(920), conc, .05); ring(a, b, 34.1, Y(864), 33.8, Y(864), conc, .05);
    ring(a, b, 31.6, Y(864), 31.6, Y(682), [x0, 682, x1, 815], .55); ring(a, b, 33.8, Y(864), 31.6, Y(864), conc, .3); ring(a, b, 31.6, Y(682), 34.1, Y(682), conc, .25);
    ring(a, b, 34.1, Y(682), 34.1, Y(585), [x0, 585, x1, 680], .1); ring(a, b, 34.1, Y(585), 33.8, Y(585), conc, .05);
    ring(a, b, 31.6, Y(585), 31.6, Y(368), [x0, 368, x1, 530], .55); ring(a, b, 33.8, Y(585), 31.6, Y(585), conc, .3);
    ring(a, b, 31.6, Y(368), 34.7, Y(44), [x0, 48, x1, 366], .22);
    ring(a, b, 34.9, Y(52), 34.9, Y(-30), [x0, 4, x1, 40], .12); ring(a, b, 34.9, Y(-30), 32.2, Y(-30), conc, .05);
    for (const [y, r] of [[Y(864), 33.95], [Y(585), 33.95]]) for (const h of [.35, .7]) k.beam(P(a, r, y + h), P(b, r, y + h), .035, '#3f6f9e', { seg: 4 });
  }
  for (let i = 0; i <= N; i++) { // raking columns: front and both cheeks
    const a = a0 + i * da, [c0, c1] = CX[i % 3], h = .42, pr = [[0, 34.75], [Y(420), 34.75], [Y(180), 35], [Y(-10), 35.35]], s = Math.cos(a), t = -Math.sin(a), sh = (p, o) => [p[0] + s * o, p[1], p[2] + t * o];
    for (let j = 0; j < 3; j++) { const [ya, ra] = pr[j], [yb, rb] = pr[j + 1], uv = [c0, 1097 - yb / K, c1, 1097 - ya / K]; uv[1] = Math.max(2, uv[1]);
      q.add(sh(P(a, ra, ya), -h), sh(P(a, ra, ya), h), sh(P(a, rb, yb), h), sh(P(a, rb, yb), -h), uv, .12);
      for (const d of [-h, h]) q.add(sh(P(a, 31.5, ya), d), sh(P(a, ra, ya), d), sh(P(a, rb, yb), d), sh(P(a, 31.5, yb), d), uv, .12); }
  }
  // stands: each row of spectators sits on its own step
  const CR = [125, 247, 370, 490, 610, 737, 872, 1010, 1150, 1292].map(y => 1152 + y * 2 / 3), tier = (r0, y0, rows, rise, run, blocks, sub, shift) => {
    const bl = (TAU - a0 * 2) / blocks; for (let j = 0; j < rows; j++) for (let b = 0; b < blocks; b++) { const row = 8 - (j + b * 4 + shift) % 9, fl = 0; for (let s = 0; s < sub; s++) {
      const a = a0 + (b + s / sub) * bl, c = a0 + (b + (s + 1) / sub) * bl, u0 = 3 + s / sub * 1142, u1 = 3 + (s + 1) / sub * 1142, r = r0 + j * run, y = y0 + j * rise;
      ring(a, c, r, y, r + run * .55, y + rise, [u0, CR[row] + 2, u1, CR[row + 1] - 1], .62); ring(a, c, r + run * .55, y + rise, r + run, y + rise, [u0, CR[row + 1] - 14, u1, CR[row + 1] - 4], .4); } } };
  tier(21.6, 1.15, 7, .86, .82, 12, 4, 0); tier(26.6, 9.75, 7, .9, .78, 14, 3, 5);
  const sign = textTex(2048, 64, (g, w, h) => { g.fillStyle = '#0c2f78'; g.fillRect(0, 0, w, h); g.font = 'bold 44px "Khand",sans-serif'; g.textBaseline = 'middle'; g.textAlign = 'center'; const T = ['WANKHEDE STADIUM', 'वानखेडे स्टेडियम', 'INDIA! INDIA!', 'CHAMPIONS 2011']; T.forEach((t, i) => { g.fillStyle = ['#0c2f78', '#e8751a', '#0c2f78', '#157a43'][i]; g.fillRect(i * 512, 0, 512, h); g.fillStyle = '#fff'; g.fillText(t, i * 512 + 256, h / 2 + 3, 470); }); });
  const bd = { p: [], u: [] }, board = (a, b, r, y0, y1, u0, u1) => { const v = [P(a, r, y0), P(b, r, y0), P(b, r, y1), P(a, r, y1)], t = [[u0, 0], [u1, 0], [u1, 1], [u0, 1]]; for (const i of [0, 1, 2, 0, 2, 3]) { bd.p.push(...v[i]); bd.u.push(...t[i]); } };
  sign.wrapS = THREE.RepeatWrapping; const nb = 56, db = (TAU - a0 * 2) / nb;
  for (let i = 0; i < nb; i++) { const a = a0 + i * db, b = a + db; board(a, b, 21.2, .1, 1.15, 1 - i / 14 % 1 - 0, 1 - i / 14 % 1 - 1 / 14); ring(a, b, 21.2, 1.15, 21.6, 1.15, conc, .4);
    board(a, b, 26.35, 9.15, 10, 1 - i / 14 % 1, 1 - i / 14 % 1 - 1 / 14); ring(a, b, 26.35, 10, 26.6, 9.75, conc, .4); ring(a, b, 26.35, 9.15, 28.4, 8.9, conc, .5); ring(a, b, 28.4, 7.1, 28.4, 8.9, [150 + i % 4 * 496, 450, 400 + i % 4 * 496, 540], .9); ring(a, b, 27.3, 7.17, 28.4, 7.17, conc, .4); }
  // the two ends that face the gate, cut to the profile of the stands
  for (const a of [a0 + .002, TAU - a0 - .002]) { const pr = [[21.2, 1.15], [21.6, 1.15], [27.3, 7.2], [28.4, 7.2], [28.4, 9.2], [26.4, 9.2]]; const cut = (r0, r1, f, g) => { for (let i = 0; i < 6; i++) { const ra = lerp(r0, r1, i / 6), rb = lerp(r0, r1, (i + 1) / 6), ux = r => 62 + (34.7 - r) / 6.75 * 494 * .87, uy = y => 1097 - y / K; const A = [[ra, g(ra)], [rb, g(rb)], [rb, f(rb)], [ra, f(ra)]]; const o = q.u.length; q.add(...A.map(p => P(a, p[0], p[1])), [0, 0, 1, 1], .2); [0, 1, 2, 0, 2, 3].forEach((c, n) => { q.u[o + n * 2] = ux(A[c][0]) / 2048; q.u[o + n * 2 + 1] = 1 - Math.max(4, uy(A[c][1])) / 2048; }); } };
    cut(21.2, 27.4, r => Math.min(7.2, Math.max(1.15, 1.15 + (r - 21.6) * 1.05)), () => 0); cut(27.4, 28.4, () => 7.2, () => 0); cut(26.4, 32.2, r => Math.min(16, 9.75 + Math.max(0, r - 26.6) * 1.154), r => r < 28.4 ? 9.1 : 7.2); cut(28.4, 34.7, r => r < 32.2 ? 7.3 : 15.4, () => 0); }
  // fabric roof: every bay is stretched up between two steel ribs
  const RU = 5, RV = 4, rf = (a, v, u) => { const r = lerp(36.2, 22.8, v), y = 17.6 + Math.sin(v * 2.2) * 3.4 + Math.sin(u * PI) * (.5 + .5 * v); return P(a, r, y); };
  for (let i = 0; i < N; i++) for (let u = 0; u < RU; u++) for (let v = 0; v < RV; v++) { const a = a0 + (i + u / RU) * da, b = a0 + (i + (u + 1) / RU) * da, U0 = 1162 + u / RU * 428, U1 = 1162 + (u + 1) / RU * 428, V = t => 1590 - t * 428; q.add(rf(a, v / RV, u / RU), rf(b, v / RV, (u + 1) / RU), rf(b, (v + 1) / RV, (u + 1) / RU), rf(a, (v + 1) / RV, u / RU), [U0, V((v + 1) / RV), U1, V(v / RV)], .2); }
  const st = '#c9ced3'; for (let i = 0; i <= N; i++) { const a = a0 + i * da, pt = v => { const p = rf(a, v, 0); p[1] -= .12; return p; }; for (let v = 0; v < 4; v++) k.beam(pt(v / 4), pt((v + 1) / 4), .13, st, { seg: 6 }); const f = P(a, 35, 15.5), top = P(a, 36.4, 24); k.beam(f, top, .2, st, { seg: 8 }); k.beam(top, pt(.95), .05, '#8d949a', { seg: 4 }); k.beam(top, pt(.5), .05, '#8d949a', { seg: 4 }); k.beam(P(a, 32.2, 15.9), pt(.35), .1, st, { seg: 6 }); if (i < N) { const n = v => { const p = rf(a + da, v, 0); p[1] -= .12; return p; }; k.beam(pt(1), n(1), .09, st, { seg: 5 }); k.beam(pt(0), n(0), .09, st, { seg: 5 }); } }
  // floodlight masts
  for (const a of [.78, 2.35, 3.93, TAU - .78]) { const [x, , z] = P(a, 38.6, 0); k.at(x, 0, z, a + PI, o => {
    const H = 35, w = y => lerp(1.25, .55, y / H), c = '#b4babf', L = [[-1, -1], [1, -1], [1, 1], [-1, 1]], n = 9; o.box(0, 0, 0, 3.6, .5, 3.6, '#8b8880');
    for (let j = 0; j < 4; j++) { const [sx, sz] = L[j], [tx, tz] = L[(j + 1) % 4]; o.beam([sx * w(0), 0, sz * w(0)], [sx * w(H), H, sz * w(H)], .12, c, { seg: 6 }); for (let i = 0; i < n; i++) { const y0 = i / n * H, y1 = (i + 1) / n * H, f = i % 2; o.beam([(f ? tx : sx) * w(y0), y0, (f ? tz : sz) * w(y0)], [(f ? sx : tx) * w(y1), y1, (f ? sz : tz) * w(y1)], .055, c, { seg: 4 }); o.beam([sx * w(y1), y1, sz * w(y1)], [tx * w(y1), y1, tz * w(y1)], .05, c, { seg: 4 }); } }
    o.solid(0, 0, 3.4, 3.4, 35); for (const x of [-3.6, 0, 3.6]) o.beam([x, H - .4, .1], [x, H + 6.2, 1.1 - 1.9], .1, c, { seg: 5 }); o.box(0, H - .6, .2, 9, .25, 1.6, '#7f868c'); o.box(0, H + .2, -.42, 9.2, 6, .25, '#5b6167', { rx: .16 }); });
    const C = Math.cos(a + PI), S1 = Math.sin(a + PI), T = (lx, y, lz) => [x + lx * C + lz * S1, y, z - lx * S1 + lz * C]; q.add(T(-4.6, 35.1, .1), T(4.6, 35.1, .1), T(4.6, 41.2, 1.1), T(-4.6, 41.2, 1.1), [1610, 1156, 2044, 1590], 2); }
  // outfield in mown stripes, then the pitch
  const FR = 21.1, cs = 2.814, n = Math.ceil(FR / cs); for (let i = -n; i < n; i++) for (let j = -n; j < n; j++) { const x0 = clamp(i * cs, -FR, FR), x1 = clamp((i + 1) * cs, -FR, FR), hz = x => Math.sqrt(Math.max(0, FR * FR - x * x)), z = (v, x) => clamp(v * cs, -hz(x), hz(x)), u = (i & 1 ? 1386 : 1164), f = (i * 7 + j * 3) & 1, fl = (j & 1), X0 = u + (f ? 200 : 0), X1 = u + (f ? 0 : 200), Y0 = 1612 + (fl ? 210 : 0); const A = [[x0, z(j, x0)], [x1, z(j, x1)], [x1, z(j + 1, x1)], [x0, z(j + 1, x0)]]; if (x0 === x1 || Math.abs(A[0][1] - A[3][1]) + Math.abs(A[1][1] - A[2][1]) < .01) continue; q.add([A[3][0], .1, A[3][1]], [A[2][0], .1, A[2][1]], [A[1][0], .1, A[1][1]], [A[0][0], .1, A[0][1]], [X0, Y0, X1, Y0 + 210], .7); }
  for (let j = 0; j < 5; j++) q.add([-1.5, .125, -8 + j * 3.2 + 3.2], [1.5, .125, -8 + j * 3.2 + 3.2], [1.5, .125, -8 + j * 3.2], [-1.5, .125, -8 + j * 3.2], [1616, 1616 + j % 2 * 60, 2030, 1976 + j % 2 * 60], .7);
  for (const s of [-1, 1]) { k.box(0, .125, s * 6, 2.6, .012, .07, '#f4f4f0', { glow: .02 }); k.box(0, .125, s * 7, 2.6, .012, .07, '#f4f4f0', { glow: .02 }); for (const x of [-1.2, 1.2]) k.box(x, .125, s * 6.6, .07, .012, 1.4, '#f4f4f0', { glow: .02 }); }
  k.lathe(0, .1, 0, [[20.1, 0], [20.2, .16], [20.35, .16], [20.45, 0]], '#f6f6f2', { seg: 64 });
  // scoreboard opposite the gate
  const sb = textTex(1024, 512, (g, w, h) => { g.fillStyle = '#05080f'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.fillStyle = '#ffb52e'; g.font = 'bold 92px "Khand",sans-serif'; g.fillText('WORLD CUP FINAL 2011', w / 2, 110, 940); g.fillStyle = '#fff'; g.font = 'bold 190px "Khand",sans-serif'; g.fillText('INDIA 277/4', w / 2, 300, 940); g.fillStyle = '#59d0ff'; g.font = 'bold 84px "Khand",sans-serif'; g.fillText('48.2 overs, won by 6 wickets', w / 2, 430, 940); });
  const lm = t => new THREE.MeshStandardMaterial({ color: '#000', emissive: '#fff', emissiveMap: t, emissiveIntensity: .8, roughness: .6, side: THREE.DoubleSide });
  { const m = new THREE.Mesh(new THREE.PlaneGeometry(10.4, 5.2), lm(sb)); m.position.set(0, 14.6, -28.3); G.add(m); k.box(0, 11.7, -28.55, 11, 5.8, .4, '#2c3036'); for (const x of [-4.5, 4.5]) k.box(x, 9.8, -28.5, .4, 2.2, .4, '#4a5058'); }
  { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(bd.p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(bd.u, 2)); g.computeVertexNormals(); const m = lm(sign); m.emissiveIntensity = .55; G.add(new THREE.Mesh(g, m)); }
  // gate: two concrete pylons and a name board to ride under
  const nm = textTex(1024, 128, (g, w, h) => { g.fillStyle = '#123f86'; g.fillRect(0, 0, w, h); g.strokeStyle = '#f0c25a'; g.lineWidth = 6; g.strokeRect(8, 8, w - 16, h - 16); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = 'bold 84px "Khand","Yatra One",sans-serif'; g.fillText('WANKHEDE STADIUM  वानखेडे स्टेडियम', w / 2, h / 2 + 5, 940); });
  { const z = 36.5, box = (x, y0, w, h, d, uv) => { for (const s of [-1, 1]) { q.add([x - w / 2, y0, z + s * d / 2], [x + w / 2, y0, z + s * d / 2], [x + w / 2, y0 + h, z + s * d / 2], [x - w / 2, y0 + h, z + s * d / 2], uv, .3); q.add([x + s * w / 2, y0, z - d / 2], [x + s * w / 2, y0, z + d / 2], [x + s * w / 2, y0 + h, z + d / 2], [x + s * w / 2, y0 + h, z - d / 2], uv, .3); q.add([x - w / 2, y0 + (s > 0 ? h : 0), z + d / 2], [x + w / 2, y0 + (s > 0 ? h : 0), z + d / 2], [x + w / 2, y0 + (s > 0 ? h : 0), z - d / 2], [x - w / 2, y0 + (s > 0 ? h : 0), z - d / 2], conc, .2); } };
    for (const s of [-1, 1]) { box(s * 9.5, 0, 1.5, 10.6, 1.5, [506, 400, 556, 1090]); k.solid(s * 9.5, z, 1.6, 1.6, 11); } box(0, 7.4, 17.5, 2.6, .9, [62, 585, 494, 676]);
    const g = new THREE.PlaneGeometry(16, 2), ma = new THREE.MeshStandardMaterial({ map: nm, emissiveMap: nm, emissive: '#fff', emissiveIntensity: .25, roughness: .5 }); for (const s of [1, -1]) { const m = new THREE.Mesh(g, ma); m.position.set(0, 8.7, z + s * .47); m.rotation.y = s > 0 ? 0 : PI; G.add(m); } }
  const cl = new Kit(); cl.at(STAD.x, 0, STAD.z, STAD.ry, c => { for (let i = 0; i < 22; i++) { const a = a0 + (i + .5) / 22 * (TAU - a0 * 2); c.solid(Math.sin(a) * 28, Math.cos(a) * 28, 8.8, 13.8, 20, a); } }); cl.solids.forEach(addSolid);
  { const c = Math.cos(STAD.ry), s = Math.sin(STAD.ry); for (const o of k.solids) addSolid({ ...o, x: STAD.x + o.x * c + o.z * s, z: STAD.z - o.x * s + o.z * c, ry: (o.ry || 0) + STAD.ry }); }
  G.add(q.mesh(stadMat), k.mesh(MAT.lit)); return G;
}
