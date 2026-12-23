// The bike: lofted bodywork, spoked wheels, trellis frame, live dash, neon, rider. Forward is +z, metres.
const PAINTS = [['Kaali peeli', '#ffb300', '#ffc400'], ['BEST red', '#c80f16', '#ff3a2a'], ['Sea Link blue', '#0b4fd0', '#35b8ff'], ['Monsoon teal', '#00786c', '#2dffd0'], ['Holi pink', '#d0106a', '#ff4fa8']];
const BM = {
  paint: new THREE.MeshPhysicalMaterial({ color: '#ffb300', metalness: .55, roughness: .28, clearcoat: 1, clearcoatRoughness: .04, side: THREE.DoubleSide }),
  carbon: new THREE.MeshPhysicalMaterial({ color: '#0c0d10', metalness: .5, roughness: .38, clearcoat: .8, clearcoatRoughness: .1, side: THREE.DoubleSide }),
  metal: new THREE.MeshStandardMaterial({ color: '#8f959c', metalness: .95, roughness: .25 }),
  gold: new THREE.MeshStandardMaterial({ color: '#d9a13a', metalness: 1, roughness: .22 }),
  dark: new THREE.MeshStandardMaterial({ color: '#1b1c20', metalness: .6, roughness: .5 }),
  rubber: new THREE.MeshStandardMaterial({ color: '#0b0b0c', roughness: .85 }),
  seat: new THREE.MeshStandardMaterial({ color: '#141416', roughness: .9 }),
  glass: new THREE.MeshPhysicalMaterial({ color: '#0a1016', metalness: .2, roughness: .05, transparent: true, opacity: .55, clearcoat: 1, side: THREE.DoubleSide }),
  neon: new THREE.MeshBasicMaterial({ color: '#ffc400' }), head: new THREE.MeshBasicMaterial({ color: '#ffffff' }), tail: new THREE.MeshBasicMaterial({ color: '#ff1a10' }),
  jacket: new THREE.MeshStandardMaterial({ color: '#17181c', roughness: .62, metalness: .1 }), trim: new THREE.MeshStandardMaterial({ color: '#ffb300', roughness: .5 }), pants: new THREE.MeshStandardMaterial({ color: '#23252c', roughness: .8 }), visor: new THREE.MeshPhysicalMaterial({ color: '#1a0f05', metalness: 1, roughness: .06, clearcoat: 1 })
};
// loft a closed skin through superellipse sections {z,y,w,h,n,x}
function loft(sec, mat, seg = 28, rings = 34) {
  const cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t), P = [], I = [], at = i => sec[clamp(i, 0, sec.length - 1)];
  for (let r = 0; r <= rings; r++) { const u = r / rings * (sec.length - 1), i = Math.min(Math.floor(u), sec.length - 2), t = u - i, g = k => cr(at(i - 1)[k] ?? 0, at(i)[k] ?? 0, at(i + 1)[k] ?? 0, at(i + 2)[k] ?? 0, t), n = lerp(at(i).n || 2.4, at(i + 1).n || 2.4, t), w = Math.max(g('w'), .003), h = Math.max(g('h'), .003);
    for (let s = 0; s <= seg; s++) { const a = s / seg * TAU, c = Math.cos(a), q = Math.sin(a), e = 2 / n; const tap = 1 - (g('tp') || 0) * q; P.push(g('x') + Math.sign(c) * Math.abs(c) ** e * w * tap, g('y') + Math.sign(q) * Math.abs(q) ** e * h, g('z')); } }
  for (let r = 0; r < rings; r++) for (let s = 0; s < seg; s++) { const a = r * (seg + 1) + s, b = a + seg + 1; I.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
  const N = g.attributes.normal; for (let r = 0; r <= rings; r++) { const a = r * (seg + 1), b = a + seg, x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = Math.hypot(x, y, z) || 1; N.setXYZ(a, x / l, y / l, z / l); N.setXYZ(b, x / l, y / l, z / l); }
  return new THREE.Mesh(g, mat);
}
const RIDER = { suit: bodyGeo(PEOPLE.rider), helmet: bodyGeo(PEOPLE.helmet) };
function makeBike(paint = BM.paint, neon = BM.neon, detail = true) {
  const root = new THREE.Group(), body = new THREE.Group(), steer = new THREE.Group(); root.add(body);
  const add = (p, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); if (s) m.scale.set(...s); p.add(m); return m; };
  const tube = (p, pts, r, mat, seg = 20) => add(p, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(v => new V3(...v))), seg, r, 8), mat);
  const mir = f => { f(1); f(-1); };
  // wheels
  const wheel = (tw, rad) => {
    const g = new THREE.Group(), prof = []; for (let i = 0; i <= 12; i++) { const a = -PI * .62 + i / 12 * PI * 1.24; prof.push(new THREE.Vector2(rad - tw * .62 + Math.cos(a) * tw * .62, Math.sin(a) * tw)); }
    add(g, new THREE.LatheGeometry(prof, 48), BM.rubber, 0, 0, 0, 0, 0, PI / 2);
    for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; add(g, new THREE.BoxGeometry(tw * .34, .006, .009), BM.dark, tw * .2 * (i % 2 ? 1 : -1), Math.cos(a) * (rad - .0052), Math.sin(a) * (rad - .0052), a, 0, 0); }
    const ir = rad - tw * .75; add(g, new THREE.CylinderGeometry(ir, ir, tw * 1.35, 40, 1, true), BM.carbon, 0, 0, 0, 0, 0, PI / 2); mir(s => { add(g, new THREE.TorusGeometry(ir, .011, 8, 48), BM.metal, s * tw * .68, 0, 0, 0, PI / 2); add(g, new THREE.TorusGeometry(ir - .014, .0045, 6, 48), neon, s * tw * .72, 0, 0, 0, PI / 2); });
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; for (const o of [-.2, .2]) { const b = a + o, m = [0, (Math.cos(a) * .05 + Math.cos(b) * ir) / 2, (Math.sin(a) * .05 + Math.sin(b) * ir) / 2], L = Math.hypot(Math.cos(b) * ir - Math.cos(a) * .05, Math.sin(b) * ir - Math.sin(a) * .05); add(g, new THREE.BoxGeometry(.028, L, .02), BM.gold, ...m, Math.atan2(Math.sin(b) * ir - Math.sin(a) * .05, Math.cos(b) * ir - Math.cos(a) * .05), 0, 0); } }
    add(g, new THREE.CylinderGeometry(.045, .045, tw * 1.7, 18), BM.metal, 0, 0, 0, 0, 0, PI / 2); return g;
  };
  const disc = (p, x, y, z, r) => { const g = new THREE.Group(); add(g, new THREE.RingGeometry(r * .68, r, 40), new THREE.MeshStandardMaterial({ color: '#b9bec4', metalness: 1, roughness: .3, side: THREE.DoubleSide }), 0, 0, 0, 0, PI / 2); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; add(g, new THREE.BoxGeometry(.006, r * .5, .012), BM.gold, 0, Math.cos(a) * r * .5, Math.sin(a) * r * .5, a); } for (let i = 0; i < 22; i++) { const a = i / 22 * TAU, q = r * (.76 + (i % 3) * .07); add(g, new THREE.CylinderGeometry(.005, .005, .008, 6), BM.rubber, 0, Math.cos(a) * q, Math.sin(a) * q, 0, 0, PI / 2); } g.position.set(x, y, z); p.add(g); return g; };
  const RW = .335, rear = wheel(.105, RW); rear.position.set(0, RW, -.72); body.add(rear); const rd = disc(body, .13, RW, -.72, .12);
  // fork assembly, raked
  const rake = .42; steer.position.set(0, .98, .5); steer.rotation.order = 'YXZ'; const fork = new THREE.Group(); fork.rotation.x = -rake; steer.add(fork); body.add(steer);
  const wz = .8 - .5, wy = RW - .98, front = wheel(.072, RW); front.position.set(0, wy, wz); steer.add(front); const fd = [disc(steer, .085, wy, wz, .165), disc(steer, -.085, wy, wz, .165)];
  mir(s => { tube(steer, [[s * .105, .02, -.02], [s * .105, wy * .5, wz * .42]], .03, BM.gold, 2); tube(steer, [[s * .105, wy * .42, wz * .35], [s * .105, wy + .02, wz - .01]], .022, BM.metal, 2); add(steer, new THREE.BoxGeometry(.045, .1, .07), BM.paint === paint ? BM.gold : BM.dark, s * .105, wy + .12, wz - .13, -.5); add(steer, new THREE.CylinderGeometry(.022, .022, .05, 12), BM.metal, s * .11, wy, wz, 0, 0, PI / 2);
    tube(steer, [[s * .1, .03, -.03], [s * .22, .05, -.07], [s * .36, .03, -.16]], .013, BM.dark, 8); add(steer, new THREE.CylinderGeometry(.019, .019, .13, 12), BM.rubber, s * .33, .035, -.14, 0, s * -.42, PI / 2); add(steer, new THREE.CylinderGeometry(.021, .021, .012, 12), neon, s * .4, .027, -.177, 0, s * -.42, PI / 2); tube(steer, [[s * .24, .05, -.03], [s * .34, .045, -.075]], .006, BM.metal, 4); });
  add(steer, new THREE.BoxGeometry(.27, .035, .07), BM.dark, 0, .02, -.02);
  { const f = loft([{ z: -.2, y: .27, w: .03, h: .008 }, { z: -.12, y: .335, w: .062, h: .012 }, { z: .06, y: .355, w: .066, h: .014 }, { z: .2, y: .3, w: .05, h: .012 }, { z: .27, y: .23, w: .012, h: .006 }], paint, 16, 16); f.position.set(0, wy, wz); steer.add(f); }
  // main bodywork
  const L = (s, m, a, b) => { const o = loft(s, m, a, b); body.add(o); return o; };
  L([{ z: .93, y: .845, w: .012, h: .01 }, { z: .9, y: .85, w: .06, h: .035, n: 2.6 }, { z: .78, y: .88, w: .135, h: .08, n: 2.8 }, { z: .6, y: .915, w: .185, h: .115, n: 3 }, { z: .42, y: .92, w: .2, h: .115, n: 3 }, { z: .33, y: .9, w: .19, h: .09, n: 3 }], paint);
  L([{ z: .4, y: .93, w: .1, h: .06 }, { z: .32, y: .985, w: .17, h: .11, n: 2.8 }, { z: .16, y: 1.0, w: .195, h: .125, n: 2.8 }, { z: 0, y: .97, w: .165, h: .1, n: 2.6 }, { z: -.14, y: .925, w: .105, h: .06 }, { z: -.2, y: .905, w: .05, h: .03 }], paint);
  L([{ z: .3, y: 1.105, w: .012, h: .006 }, { z: .2, y: 1.122, w: .03, h: .01 }, { z: .05, y: 1.09, w: .03, h: .01 }, { z: -.06, y: 1.03, w: .012, h: .006 }], BM.carbon, 14, 12);
  mir(s => { L([{ z: .78, y: .74, x: s * .13, w: .008, h: .05 }, { z: .66, y: .7, x: s * .175, w: .016, h: .15, n: 3 }, { z: .46, y: .63, x: s * .205, w: .02, h: .22, n: 3 }, { z: .24, y: .56, x: s * .205, w: .02, h: .21, n: 3 }, { z: .04, y: .49, x: s * .19, w: .016, h: .13, n: 3 }, { z: -.12, y: .45, x: s * .17, w: .006, h: .05 }], paint, 24, 28);
    L([{ z: .62, y: .5, x: s * .185, w: .006, h: .02 }, { z: .4, y: .44, x: s * .222, w: .01, h: .035 }, { z: .15, y: .4, x: s * .215, w: .01, h: .035 }, { z: -.1, y: .39, x: s * .185, w: .005, h: .015 }], BM.carbon, 14, 16);
    for (let i = 0; i < 3; i++) add(body, new THREE.BoxGeometry(.012, .018, .14), BM.carbon, s * .226, .7 - i * .05, .33 - i * .03, .22, 0, 0);
    tube(body, [[s * .19, .86, .74], [s * .212, .76, .58], [s * .232, .62, .36], [s * .222, .5, .1], [s * .19, .44, -.1]], .0055, neon, 24);
    add(body, new THREE.BoxGeometry(.13, .008, .07), BM.carbon, s * .245, .79, .69, .12, 0, s * -.22); add(body, new THREE.BoxGeometry(.008, .07, .075), BM.carbon, s * .31, .755, .69);
    add(body, new THREE.BoxGeometry(.075, .012, .02), BM.head, s * .072, .87, .872, 0, s * .42, s * .2); add(body, new THREE.SphereGeometry(.028, 14, 10), BM.head, s * .062, .835, .862, 0, 0, 0, [1, .8, .5]);
    tube(body, [[s * .15, 1.0, .6], [s * .27, 1.06, .56]], .008, BM.dark, 4); add(body, new THREE.SphereGeometry(.05, 14, 10), BM.carbon, s * .31, 1.075, .545, 0, 0, 0, [1.25, .7, .4]); add(body, new THREE.SphereGeometry(.043, 14, 8), BM.metal, s * .31, 1.075, .533, 0, 0, 0, [1.2, .66, .3]);
    tube(body, [[s * .12, .92, .42], [s * .15, .78, .2], [s * .15, .62, 0], [s * .12, .5, -.18]], .024, BM.dark, 14); tube(body, [[s * .11, .8, .05], [s * .1, .88, -.35], [s * .06, .95, -.72]], .015, BM.dark, 10); tube(body, [[s * .15, .62, 0], [s * .1, .8, -.32]], .013, BM.dark, 4);
    const sw = L([{ z: -.12, y: .47, x: s * .1, w: .03, h: .05, n: 4 }, { z: -.4, y: .43, x: s * .125, w: .022, h: .05, n: 4 }, { z: -.75, y: .345, x: s * .12, w: .018, h: .032, n: 4 }, { z: -.8, y: .335, x: s * .12, w: .012, h: .02, n: 4 }], BM.metal, 16, 12);
    add(body, new THREE.BoxGeometry(.09, .014, .035), BM.metal, s * .22, .42, -.24); tube(body, [[s * .14, .48, -.18], [s * .2, .42, -.24]], .01, BM.dark, 3); });
  L([{ z: .48, y: .32, w: .05, h: .03 }, { z: .36, y: .27, w: .14, h: .07, n: 3 }, { z: .1, y: .24, w: .16, h: .07, n: 3 }, { z: -.18, y: .25, w: .12, h: .05, n: 3 }, { z: -.26, y: .27, w: .05, h: .02 }], BM.carbon);
  L([{ z: -.12, y: .885, w: .07, h: .035 }, { z: -.25, y: .87, w: .135, h: .035, n: 3 }, { z: -.4, y: .885, w: .13, h: .035, n: 3 }, { z: -.48, y: .93, w: .1, h: .04, n: 3 }], BM.seat);
  L([{ z: -.36, y: .85, w: .1, h: .03 }, { z: -.5, y: .925, w: .115, h: .065, n: 3 }, { z: -.68, y: 1.0, w: .09, h: .05, n: 3 }, { z: -.88, y: 1.055, w: .04, h: .022 }, { z: -.95, y: 1.07, w: .01, h: .006 }], paint);
  add(body, new THREE.BoxGeometry(.13, .012, .02), BM.tail, 0, 1.012, -.86); mir(s => add(body, new THREE.BoxGeometry(.012, .012, .13), BM.tail, s * .07, 1.0, -.8, .3, s * -.25));
  { const ws = L([{ z: .72, y: .955, w: .07, h: .01 }, { z: .62, y: 1.03, w: .12, h: .02 }, { z: .5, y: 1.1, w: .13, h: .022 }, { z: .4, y: 1.135, w: .11, h: .012 }], BM.glass, 20, 16); ws.castShadow = false; }
  // engine
  add(body, new THREE.BoxGeometry(.25, .24, .3), BM.dark, 0, .44, .06); for (let i = 0; i < 7; i++) add(body, new THREE.BoxGeometry(.27, .008, .16), BM.metal, 0, .5 + i * .022, .2, -.5); mir(s => { add(body, new THREE.CylinderGeometry(.075, .085, .04, 24), BM.gold, s * .145, .42, 0, 0, 0, PI / 2); add(body, new THREE.CylinderGeometry(.045, .045, .05, 24), BM.carbon, s * .152, .42, 0, 0, 0, PI / 2); });
  for (const x of [-.09, -.03, .03, .09]) tube(body, [[x, .56, .3], [x * 1.1, .46, .42], [x, .27, .3], [x * .5, .2, .05], [0, .22, -.12]], .017, BM.metal, 18);
  mir(s => { tube(body, [[0, .24, -.12], [s * .1, .3, -.32], [s * .15, .5, -.5], [s * .13, .74, -.68]], .026, BM.metal, 18); tube(body, [[s * .13, .74, -.68], [s * .115, .86, -.9]], .042, BM.carbon, 3); add(body, new THREE.TorusGeometry(.04, .008, 8, 20), BM.gold, s * .115, .862, -.903, .55); add(body, new THREE.CircleGeometry(.034, 16), BM.rubber, s * .115, .86, -.9, .5, PI); });
  add(body, new THREE.BoxGeometry(.24, .19, .025), BM.dark, 0, .62, .42, -.25); tube(body, [[0, .72, -.12], [0, .48, -.28]], .028, BM.gold, 3); for (let i = 0; i < 6; i++) add(body, new THREE.TorusGeometry(.038, .007, 6, 16), neon, 0, .69 - i * .034, -.14 - i * .022, PI / 2 + .58);
  // chain, hugger, plate
  mir(s => tube(body, [[-.12, .42 + s * .035, 0], [-.12, RW + s * .06, -.72]], .007, BM.gold, 3)); L([{ z: -.42, y: .58, w: .06, h: .01 }, { z: -.6, y: .69, w: .09, h: .012 }, { z: -.78, y: .7, w: .08, h: .01 }], BM.carbon, 14, 10);
  if (detail) { const pt = textTex(256, 128, (g, w, h) => { g.fillStyle = '#f7f7f2'; g.fillRect(0, 0, w, h); g.strokeStyle = '#111'; g.lineWidth = 6; g.strokeRect(6, 6, w - 12, h - 12); g.fillStyle = '#111'; g.font = '700 50px Mukta,sans-serif'; g.textAlign = 'center'; g.fillText('MH 01', w / 2, 56); g.fillText('MUMBAI', w / 2, 108); }); add(body, new THREE.PlaneGeometry(.17, .085), new THREE.MeshStandardMaterial({ map: pt }), 0, .8, -.97, .25, PI); tube(body, [[0, .96, -.78], [0, .83, -.95]], .01, BM.dark, 3); }
  let dash = null; if (detail) { const c = document.createElement('canvas'); c.width = 256; c.height = 128; const t = new THREE.CanvasTexture(c); add(body, new THREE.PlaneGeometry(.16, .08), new THREE.MeshBasicMaterial({ map: t }), 0, 1.045, .47, -.75, PI, 0); add(body, new THREE.BoxGeometry(.175, .095, .012), BM.dark, 0, 1.041, .476, -.75 + 0, 0, 0); dash = { c, t, g: c.getContext('2d') }; }
  // rider: a real body in the riding position, leathers and helmet follow the bike's colour
  const rider = new THREE.Group(), headG = new THREE.Group(); body.add(rider); rider.add(headG); headG.position.set(...PEOPLE.helmet.at);
  { const tint = paint.color, k = (g, o) => { const m = new THREE.Mesh(g, bodyMat(PTEX.rider, null, tint, o)); m.userData.keep = 1; return m; }; rider.add(k(RIDER.suit, { roughness: .74, envMapIntensity: .3 })); headG.add(k(RIDER.helmet, { roughness: .26 })); }
  // merge everything that never moves on its own, by material, to keep draw calls low
  const mergeStatic = g => { const by = new Map(), drop = []; g.updateMatrixWorld(true); const inv = g.matrixWorld.clone().invert(); g.traverse(o => { if (!o.isMesh || o.material.map || o.material === BM.glass || o.userData.keep) return; let p = o.parent, mv = false; while (p && p !== g) { if (p === steer || p === front || p === rear || p === headG || p === rd || fd.includes(p)) mv = true; p = p.parent; } if (mv) return; by.has(o.material) ? by.get(o.material).push(o) : by.set(o.material, [o]); drop.push(o); });
    for (const [m, l] of by) { const P = [], N = [], v = new V3(), n3 = new THREE.Matrix3(), M = new THREE.Matrix4(); for (const o of l) { M.multiplyMatrices(inv, o.matrixWorld); n3.getNormalMatrix(M); const q = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry, a = q.attributes.position, b = q.attributes.normal; for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i).applyMatrix4(M); P.push(v.x, v.y, v.z); v.fromBufferAttribute(b, i).applyMatrix3(n3).normalize(); N.push(v.x, v.y, v.z); } } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.add(new THREE.Mesh(q, m)); } drop.forEach(o => o.parent.remove(o)); };
  for (const g of [front, rear, rd, ...fd, headG, steer, body]) mergeStatic(g);
  root.traverse(o => { if (o.isMesh) o.castShadow = o.material !== BM.glass; });
  root.userData = { body, steer, front, rear, headG, rider, dash, rd, fd };
  return root;
}
const bike = makeBike(); bike.scale.setScalar(1.12); bike.rotation.order = 'YXZ'; scene.add(bike);
const headLight = new THREE.SpotLight('#fff0d0', 0, 95, .46, .7, 1.2); headLight.position.set(0, .95, .9); headLight.target.position.set(0, -.6, 14); bike.add(headLight, headLight.target);
const under = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 4).rotateX(-PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -14, polygonOffsetUnits: -100, uniforms: { c: { value: C('#ffc400') }, night: U.night }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform vec3 c;uniform float night;void main(){float d=length((u-.5)*2.);gl_FragColor=vec4(c*pow(max(1.-d,0.),2.)*(.1+night*.42),1.);}' })); scene.add(under);
function setPaint(i) { const p = PAINTS[i]; BM.paint.color.set(p[1]); BM.trim.color.set(p[1]); BM.neon.color.set(p[2]).multiplyScalar(1.6); under.material.uniforms.c.value.set(p[2]); }
BM.head.color.setRGB(2.2, 2.1, 1.9); BM.tail.color.setRGB(2.4, .12, .06);
function drawDash(kmh, gear, rpm, nitro) {
  const d = bike.userData.dash, g = d.g; g.fillStyle = '#05070a'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#ffc400'; g.fillRect(8, 8, 240 * rpm, 14); g.fillStyle = '#ff3a20'; if (rpm > .82) g.fillRect(8 + 240 * .82, 8, 240 * (rpm - .82), 14);
  g.fillStyle = '#fff'; g.font = '700 74px Mukta,sans-serif'; g.textAlign = 'right'; g.fillText(Math.round(kmh), 168, 96); g.font = '700 54px Mukta,sans-serif'; g.fillStyle = '#5fe0ff'; g.textAlign = 'center'; g.fillText(gear, 212, 90); g.fillStyle = '#2dd0ff'; g.fillRect(8, 112, 240 * nitro, 8); d.t.needsUpdate = true;
}
