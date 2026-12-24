// Coastline, ground, roads, districts, street furniture. x = east, z = south, metres (compressed map)
const MAP = { x0: -1100, z0: -2250, s: 2, w: 1150, h: 2000 };
const COAST = [[20, 1560], [-90, 1500], [-125, 1380], [-133, 1343], [-168, 1295], [-196, 1247], [-221, 1200], [-249, 1162], [-278, 1125], [-287, 1094], [-278, 1041], [-262, 990], [-242, 937], [-229, 891], [-228, 842], [-238, 796], [-262, 757], [-315, 740], [-400, 700], [-470, 720], [-540, 800], [-620, 870], [-680, 800], [-660, 690], [-610, 560], [-575, 440], [-540, 340], [-530, 270], [-518, 223], [-532, 174], [-553, 127], [-577, 79], [-604, 35], [-634, -13], [-656, -70], [-688, -130], [-695, -180], [-640, -235], [-540, -210], [-450, -230], [-400, -320], [-370, -450], [-350, -600], [-400, -690], [-520, -700], [-640, -700], [-740, -710], [-780, -780], [-750, -900], [-760, -1010], [-805, -1130], [-815, -1350], [-780, -1500], [-820, -1650], [-840, -1900], [-650, -2050], [0, -2080], [500, -2050], [700, -1850], [720, -1450], [640, -1150], [560, -850], [520, -450], [480, 0], [440, 300], [380, 600], [320, 850], [270, 1000], [215, 1120], [200, 1200], [170, 1320], [110, 1450]];
const COAST0 = [[20, 1560], [-90, 1500], [-130, 1380], [-170, 1250], [-250, 1190], [-330, 1130], [-285, 1000], [-250, 900], [-255, 800], [-315, 740], [-400, 700], [-470, 720], [-540, 800], [-620, 870], [-680, 800], [-660, 690], [-610, 560], [-575, 440], [-540, 340], [-530, 270], [-565, 180], [-640, 60], [-685, -60], [-695, -180], [-640, -235], [-540, -210], [-450, -230], [-400, -320], [-370, -450], [-350, -600], [-400, -690], [-520, -700], [-640, -700], [-740, -710], [-780, -780], [-750, -900], [-760, -1010], [-805, -1130], [-815, -1350], [-780, -1500], [-820, -1650], [-840, -1900], [-650, -2050], [0, -2080], [500, -2050], [700, -1850], [720, -1450], [640, -1150], [560, -850], [520, -450], [480, 0], [440, 300], [380, 600], [320, 850], [270, 1000], [215, 1120], [200, 1200], [170, 1320], [110, 1450]]; // the old, wider shore: only used so that the city's random layout stays the same
const coastPts = new THREE.CatmullRomCurve3(COAST.map(p => new V3(p[0], 0, p[1])), true, 'centripetal').getPoints(560);
const ISLES = [{ x: -705, z: 300, rx: 38, rz: 32 }, { x: 830, z: 1000, rx: 175, rz: 150 }];
const LM_CLEAR = [[165, 1195, 34], [66, 1212, 52], [95, 895, 46], [-40, 1010, 26], [-152, 865, 44], [66, 1120, 34], [80, 1020, 24], [90, 795, 34], [-335, 690, 50], [-425, 455, 32], [-215, 305, 55], [-430, 110, 36], [-450, -65, 30], [-630, -885, 34], [-780, -1240, 45], [-585, -1730, 78], [-705, 300, 60], [752, 1000, 60]];
const HILLS = [{ x: 330, z: -1475, r: 98, h: 46 }, { x: 330, z: -1720, r: 95, h: 58 }, { x: 893, z: 1000, r: 98, h: 36 }];

// ---------- ground map, doubles as the minimap ----------
const mapC = document.createElement('canvas'); mapC.width = MAP.w; mapC.height = MAP.h;
const mx = x => (x - MAP.x0) / MAP.s, mz = z => (z - MAP.z0) / MAP.s;
let landData, landOld;
{
  const g = mapC.getContext('2d', { willReadFrequently: true });
  const path = () => { g.beginPath(); coastPts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](mx(p.x), mz(p.z))); g.closePath(); };
  { g.fillStyle = '#fff'; g.beginPath(); new THREE.CatmullRomCurve3(COAST0.map(p => new V3(p[0], 0, p[1])), true, 'centripetal').getPoints(460).forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](mx(p.x), mz(p.z))); g.closePath(); g.fill(); const d = g.getImageData(0, 0, MAP.w, MAP.h).data; landOld = new Uint8Array(MAP.w * MAP.h); for (let i = 0; i < landOld.length; i++) landOld[i] = d[i * 4 + 3] > 127 ? 1 : 0; g.clearRect(0, 0, MAP.w, MAP.h); }
  g.fillStyle = '#fff'; path(); g.fill();
  for (const i of ISLES) { g.beginPath(); g.ellipse(mx(i.x), mz(i.z), i.rx / 2, i.rz / 2, 0, 0, TAU); g.fill(); }
  g.fillRect(mx(-700), mz(295), 90, 5); g.fillRect(mx(640), mz(995), 20, 5);
  const d = g.getImageData(0, 0, MAP.w, MAP.h).data; landData = new Uint8Array(MAP.w * MAP.h);
  for (let i = 0; i < landData.length; i++) landData[i] = d[i * 4 + 3] > 127 ? 1 : 0;
  g.globalCompositeOperation = 'source-atop';
  g.fillStyle = '#8f8372'; g.fillRect(0, 0, MAP.w, MAP.h);
  for (let i = 0; i < 1500; i++) { g.fillStyle = pick(['#9a8d79', '#857a69', '#7d8063', '#a09280'], R); g.globalAlpha = .35; g.beginPath(); g.ellipse(R() * MAP.w, R() * MAP.h, 6 + R() * 26, 6 + R() * 20, R() * 3, 0, TAU); g.fill(); }
  g.globalAlpha = 1;
  const blob = (c, x, z, rx, rz, a = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(mx(x), mz(z), rx / 2, rz / 2, a, 0, TAU); g.fill(); };
  path(); g.strokeStyle = '#6f675c'; g.lineWidth = 9; g.stroke();
  blob('#d9bd8a', -335, 712, 85, 46, .4); blob('#d9bd8a', -800, -1250, 62, 190); blob('#d9bd8a', -760, -960, 28, 60);
  blob('#5f7a3e', 330, -1600, 190, 230); blob('#57733a', 830, 1000, 172, 146); blob('#6f8a49', 66, 1120, 32, 20); blob('#6b8645', -60, 1040, 20, 40); blob('#66813f', -540, 700, 60, 60); blob('#6b8645', -585, -1730, 85, 75); blob('#6b8645', -430, 60, 36, 24);
}
const landAt = (x, z) => { const i = Math.floor(mx(x)), j = Math.floor(mz(z)); return i >= 0 && j >= 0 && i < MAP.w && j < MAP.h && landData[j * MAP.w + i] === 1; };
const inland = (x, z, r) => { for (let i = 0; i < 8; i++) if (!landAt(x + Math.cos(i * PI / 4) * r, z + Math.sin(i * PI / 4) * r)) return false; return landAt(x, z); };
const inlandOld = (x, z, r) => { const L = landData; landData = landOld; const o = inland(x, z, r); landData = L; return o; };
const hillH = (x, z) => { let h = 0; for (const q of HILLS) { const d = Math.hypot(x - q.x, z - q.z) / q.r; if (d < 1) { const f = 1 - d * d * (3 - 2 * d); h = Math.max(h, q.h * f * (1 + .12 * Math.sin(x * .09) * Math.cos(z * .08))); } } return h; };

const mapTex = new THREE.CanvasTexture(mapC); mapTex.encoding = THREE.sRGBEncoding; mapTex.flipY = false; mapTex.anisotropy = 8;
const sandTex = artTex('sand');
const groundMat = new THREE.MeshStandardMaterial({ roughness: .95 });
groundMat.onBeforeCompile = s => {
  s.uniforms.gm = { value: mapTex }; s.uniforms.pv = { value: PAINT.pave }; s.uniforms.pvR = { value: PAINT.road }; s.uniforms.wet = U.wet; s.uniforms.snd = { value: sandTex }; s.uniforms.sh = { value: shoreT };
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW;uniform sampler2D gm,pv,pvR,snd,sh;uniform float wet;float gH,wetS;${NOISE}${BUMP}`)
    .replace('#include <color_fragment>', `vec2 gu=(vW.xz-vec2(${MAP.x0}.,${MAP.z0}.))/vec2(${MAP.w * 2}.,${MAP.h * 2}.);
    vec4 gt=texture2D(gm,gu);float gd=length(vViewPosition),gf=1.-smoothstep(20.,80.,gd);float grn=clamp(smoothstep(.0,.05,gt.g-gt.r)+smoothstep(.12,.25,gt.r-gt.b),0.,1.);
    vec3 br=texture2D(pvR,vW.xz*.035).rgb,bs=texture2D(pvR,vW.zx*.21).rgb;float lm=dot(br+bs*.6,vec3(3.4));gH=0.;
    vec3 conc=texture2D(pv,vW.xz/5.6).rgb*(.60+.30*lm);vec3 nat=gt.rgb*(.25+.42*lm);{float gp=fb2(vW.xz*.09),gb=vn(vW.xz*8.)*.5+vn(vW.xz*21.+3.)*.5;vec3 gr=mix(vec3(.075,.092,.028),vec3(.165,.135,.062),smoothstep(.32,.72,gp))*(.5+.42*lm)*(.62+.76*mix(.5,gb,gf));nat=mix(nat,gr,smoothstep(.0,.05,gt.g-gt.r));}diffuseColor.rgb=mix(conc,nat,grn);
    float sk=smoothstep(.2,.36,gt.r-gt.b);wetS=0.;if(sk>.001){vec2 sw=vW.xz+vec2(vn(vW.xz*.11),vn(vW.zx*.11))*1.6;vec3 s1=texture2D(snd,vW.xz/4.6).rgb,s2=texture2D(snd,vec2(vW.z,-vW.x)/19.+.37).rgb;
      float l1=dot(s1,vec3(.333)),big=vn(sw*.07)*.6+vn(sw*.23)*.4;vec3 sd=mix(s1,vec3(.275,.19,.115)*(.55+.45*l1/.2),smoothstep(25.,110.,gd)*.75)*(.62+.38*dot(s2,vec3(.333))/.2)*(.8+.36*big);
      wetS=smoothstep(.62,.9,texture2D(sh,gu).r+(vn(vW.xz*.16)-.5)*.14);sd*=mix(vec3(1.),vec3(.42,.42,.45),wetS);diffuseColor.rgb=mix(diffuseColor.rgb,sd,sk);gH=dot(texture(snd,vW.xz/4.6,2.2).rgb,vec3(.333))*.2*gf*sk*(1.-wetS*.7);wetS*=sk;}
    if(vW.y<-.05)diffuseColor.rgb=vec3(.09,.08,.07)*(1.+vn(vW.xz*2.+vW.y));diffuseColor.rgb*=1.-wet*.45;`)
    .replace('#include <normal_fragment_maps>', 'normal=bumpN(normal,-vViewPosition,gH);')
    .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(mix(roughness,.35,wet),.32,wetS);');
};
function landMesh(pts) {
  const s = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], -p[1]))), g = new THREE.ExtrudeGeometry(s, { depth: 4, bevelEnabled: false });
  g.rotateX(-PI / 2); g.translate(0, -4, 0); const m = new THREE.Mesh(g, groundMat); m.receiveShadow = true; scene.add(m);
}
landMesh(coastPts.slice(0, -1).map(p => [p.x, p.z]));
for (const i of ISLES) landMesh([...Array(48)].map((_, k) => [i.x + Math.cos(k / 48 * TAU) * i.rx, i.z + Math.sin(k / 48 * TAU) * i.rz]));
landMesh([[-690, 295], [-520, 295], [-520, 305], [-690, 305]]); landMesh([[640, 995], [680, 995], [680, 1005], [640, 1005]]);
for (const h of HILLS) {
  const g = new THREE.CircleGeometry(h.r, 64); // replaced by a dense polar grid so the slope is smooth to ride
  const P = [], I = [], nr = 26, na = 60; for (let i = 0; i <= nr; i++) for (let j = 0; j <= na; j++) { const r = h.r * i / nr, a = j / na * TAU, x = h.x + Math.cos(a) * r, z = h.z + Math.sin(a) * r; P.push(x, hillH(x, z) + .03, z); if (i < nr && j < na) { const q = i * (na + 1) + j; I.push(q, q + 1, q + na + 1, q + 1, q + na + 2, q + na + 1); } }
  g.dispose(); const m = new THREE.BufferGeometry(); m.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); m.setIndex(I); m.computeVertexNormals();
  const k = new THREE.Mesh(m, groundMat); k.receiveShadow = k.castShadow = true; scene.add(k);
}

// ---------- sea ----------
const shoreC = document.createElement('canvas'); shoreC.width = 575; shoreC.height = 1000;
{
  const g = shoreC.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 575, 1000); g.scale(.5, .5); g.lineJoin = 'round';
  for (let w = 44; w > 0; w -= 4) { g.strokeStyle = g.fillStyle = `rgb(${255 - w * 5},0,0)`; g.lineWidth = w; g.beginPath(); coastPts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](mx(p.x), mz(p.z))); g.closePath(); g.stroke(); for (const i of ISLES) { g.beginPath(); g.ellipse(mx(i.x), mz(i.z), i.rx / 2, i.rz / 2, 0, 0, TAU); g.stroke(); } }
}
const shoreT = new THREE.CanvasTexture(shoreC); shoreT.flipY = false;
const seaMat = new THREE.ShaderMaterial({
  uniforms: { ...U, sh: { value: shoreT } },
  vertexShader: `varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
  fragmentShader: `varying vec3 w;uniform float time,night,storm,fogD;uniform vec3 sun,top,hor,sunCol;uniform sampler2D sh;${NOISE}
  float hh(vec2 p){return vn(p*.09+time*.22)*1.4+vn(p*.21-time*vec2(.3,.2))*.7+vn(p*.62+time*.5)*.28;}
  void main(){vec3 V=w-cameraPosition;float d=length(V);V/=d;float fade=exp(-d*.0028);
    float e=.35+d*.004;vec2 p=w.xz;float h0=hh(p);
    vec3 n=normalize(vec3((h0-hh(p+vec2(e,0)))/e*fade*(.8+storm),1.,(h0-hh(p+vec2(0,e)))/e*fade*(.8+storm)));
    float f=.03+.97*pow(1.-max(dot(-V,n),0.),4.);vec3 r=reflect(V,n);r.y=abs(r.y);
    vec3 refl=mix(hor,top,pow(smoothstep(0.,.62,r.y),.62));
    vec3 deep=mix(vec3(.03,.12,.13),vec3(.004,.010,.03),night);deep=mix(deep,vec3(.06,.09,.09)*(1.-night*.8),storm);
    vec3 c=mix(deep+hor*.05,refl,clamp(f,0.,1.)*.85);
    float g=max(dot(r,sun),0.);c+=sunCol*(pow(g,260.)*7.+pow(g,28.)*.4)*smoothstep(-.1,.03,sun.y)*(1.-storm);
    vec3 md=normalize(vec3(.45,.5,.5));c+=vec3(.6,.7,1.)*pow(max(dot(r,md),0.),120.)*night*.9;
    vec2 su=(p-vec2(${MAP.x0}.,${MAP.z0}.))/vec2(2300.,4000.);
    if(su.x>0.&&su.x<1.&&su.y>0.&&su.y<1.){float s=texture2D(sh,su).r;
      float wv=sin(s*26.-time*1.3+vn(p*.12)*5.);float fo=smoothstep(.62,.95,wv*.5+.5+vn(p*.7)*.25-.12)*smoothstep(.2,.95,s);
      c=mix(c,mix(vec3(.75),hor,.3)*(1.-night*.75),fo*.65);c=mix(c,c+vec3(.05,.12,.10)*(1.-night),smoothstep(.2,1.,s)*.6);}
    float fg=1.-exp(-fogD*fogD*d*d);c=mix(c,mix(hor,top,.18),fg);gl_FragColor=vec4(c,1.);}`
});
const sea = new THREE.Mesh(new THREE.PlaneGeometry(9000, 9000, 1, 1).rotateX(-PI / 2), seaMat); sea.position.y = -1.7; sea.renderOrder = 70; scene.add(sea);

// ---------- roads ----------
const ROADS = [
  ['Marine Drive', 18, [[13, 1390], [-110, 1330], [-215, 1165], [-262, 1105], [-240, 1000], [-206, 900], [-211, 800], [-262, 705], [-345, 625], [-440, 600], [-478, 500], [-480, 400], [-482, 300], [-505, 180], [-560, 60], [-620, -40], [-642, -140]]],
  ['Bandra-Worli Sea Link', 16, [[-642, -140], [-690, -260], [-725, -400], [-690, -570], [-600, -700], [-560, -760]], 1],
  ['Juhu Tara Road', 14, [[-560, -760], [-650, -795], [-705, -860], [-695, -950], [-705, -1060], [-732, -1150], [-735, -1350], [-715, -1500], [-745, -1650], [-750, -1860]]],
  ['Colaba Causeway', 18, [[20, 1480], [10, 1350], [0, 1200], [10, 1080], [38, 965], [40, 840], [10, 700], [-10, 500], [-60, 300], [-100, 100], [-150, -100], [-200, -300], [-200, -500], [-240, -650], [-300, -800], [-350, -1000], [-380, -1300], [-400, -1600], [-420, -1860]]],
  ['P. D\'Mello Road', 16, [[5, 1300], [92, 1298], [125, 1250], [127, 1100], [190, 960], [235, 820], [295, 600], [355, 300], [395, 0], [418, -300], [445, -600], [478, -850], [555, -1200], [565, -1500], [430, -1840], [0, -1920], [-420, -1860], [-750, -1860]]],
  ['Mohammed Ali Road', 16, [[158, 841], [150, 620], [150, 390], [170, 190], [170, 10], [150, -140], [110, -440], [60, -780], [100, -1040], [90, -1350], [100, -1600], [70, -1905]]],
  ['D. N. Road', 11, [[-110, 1090], [-92, 930], [-80, 810], [-120, 620], [-150, 400]]],
  ['Lower Parel Road', 12, [[-250, 400], [-290, 220], [-350, 10], [-400, -130], [-370, -215], [-290, -300], [-200, -430]]],
  ['Malabar Hill Loop', 11, [[-362, 617], [-470, 650], [-560, 730], [-610, 780], [-615, 700], [-560, 570], [-480, 500]]],
  ['Madame Cama Road', 13, [[-258, 1080], [-110, 1090], [10, 1080], [130, 1090]]],
  ['Veer Nariman Road', 13, [[-210, 920], [-92, 930], [38, 965], [190, 960]]],
  ['Churchgate Street', 12, [[-211, 800], [-80, 810], [40, 840], [230, 841]]],
  ['Grant Road', 13, [[-345, 625], [-120, 620], [0, 610], [150, 620], [295, 600]]],
  ['Tardeo Road', 13, [[-480, 400], [-250, 400], [-150, 400], [-35, 400], [150, 390], [337, 385]]],
  ['Mahalaxmi Road', 13, [[-492, 240], [-290, 220], [-78, 205], [170, 190], [374, 180]]],
  ['Worli Naka', 13, [[-588, 10], [-350, 10], [-118, 20], [170, 10], [394, 10]]],
  ['Dadar T.T.', 13, [[-640, -125], [-400, -130], [-155, -130], [150, -140], [407, -150]]],
  ['Mahim Causeway', 13, [[-200, -430], [110, -440], [430, -430]]],
  ['Hill Road', 13, [[-560, -760], [-420, -775], [-290, -775], [60, -780], [468, -790]]],
  ['Linking Road', 13, [[-703, -1040], [-355, -1030], [100, -1040], [518, -1060]]],
  ['JVPD Road', 13, [[-735, -1350], [-385, -1350], [90, -1350], [566, -1370]]],
  ['Link Road', 13, [[-735, -1600], [-400, -1600], [100, -1600], [545, -1620]]]
].map(([name, w, pts, bridge], id) => {
  const c = new THREE.CatmullRomCurve3(pts.map(p => new V3(p[0], 0, p[1])), false, 'centripetal'), n = Math.round(c.getLength() / 6); c.arcLengthDivisions = n * 3;
  const S = c.getSpacedPoints(n).map(p => ({ x: p.x, z: p.z, y: 0 }));
  S.forEach((p, i) => { const a = S[Math.max(0, i - 1)], b = S[Math.min(n, i + 1)], l = Math.hypot(b.x - a.x, b.z - a.z); p.tx = (b.x - a.x) / l; p.tz = (b.z - a.z) / l; p.i = i; if (bridge) { const t = i / n; p.y = 15 * sstep(0, .2, t) * (1 - sstep(.8, 1, t)); } });
  return { id, name, w, S, bridge: !!bridge };
});
const BR = ROADS[1], METRO = ROADS[5];
const roadHash = new Map(), hk = (x, z) => Math.floor(x / 20) * 4096 + Math.floor(z / 20);
const NODES = [];
for (const r of ROADS) r.S.forEach((p, i) => { p.r = r; p.id = NODES.length; p.nb = []; NODES.push(p); if (i) { p.nb.push(p.id - 1); NODES[p.id - 1].nb.push(p.id); } const k = hk(p.x, p.z); roadHash.has(k) ? roadHash.get(k).push(p) : roadHash.set(k, [p]); });
// nearest road; o.edge = distance beyond kerb
function nearRoad(x, z, rad = 1, skip = null) {
  let best = null, bd = 1e9; const cx = Math.floor(x / 20), cz = Math.floor(z / 20);
  for (let i = -rad; i <= rad; i++) for (let j = -rad; j <= rad; j++) {
    const l = roadHash.get((cx + i) * 4096 + cz + j); if (!l) continue;
    for (const p of l) { if (p.r === skip) continue; const dx = x - p.x, dz = z - p.z, al = clamp(dx * p.tx + dz * p.tz, -3.5, 3.5), ex = dx - p.tx * al, ez = dz - p.tz * al, d = Math.hypot(ex, ez) - p.r.w / 2; if (d < bd) { bd = d; best = p; } }
  }
  return best && { p: best, edge: bd, lat: (x - best.x) * best.tz - (z - best.z) * best.tx, al: (x - best.x) * best.tx + (z - best.z) * best.tz };
}
// sea side of Marine Drive and Worli Sea Face: road points with nothing but promenade between the kerb and the water
const seaSide = i => i > 22 && i < 141 || i > 236 && i < 293;
const seaFront = (x, z, far = 30) => { const n = nearRoad(x, z, 4); return !!n && n.p.r.id === 0 && n.lat > 0 && n.lat < far && seaSide(n.p.i); };
// junctions
const JUNC = [];
for (const p of NODES) for (const r of ROADS) {
  if (r.id <= p.r.id) continue; let b = null, bd = 15;
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const q of roadHash.get((Math.floor(p.x / 20) + i) * 4096 + Math.floor(p.z / 20) + j) || []) if (q.r === r) { const d = Math.hypot(p.x - q.x, p.z - q.z); if (d < bd) { bd = d; b = q; } }
  if (b) { p.nb.push(b.id); b.nb.push(p.id); const e = JUNC.find(j => Math.hypot(j.x - p.x, j.z - p.z) < 26); if (e) { if (bd < e.d) { e.d = bd; e.x = (p.x + b.x) / 2; e.z = (p.z + b.z) / 2; } } else JUNC.push({ x: (p.x + b.x) / 2, z: (p.z + b.z) / 2, d: bd, r: Math.max(p.r.w, r.w) * .5 }); }
}
const nearJunc = (x, z, r) => JUNC.some(j => Math.hypot(j.x - x, j.z - z) < r + j.r);

function ribbon(S, half, y, off = 0) {
  const P = [], uv = [], I = []; S.forEach((p, i) => { const lx = p.tz, lz = -p.tx; for (const s of [1, -1]) { P.push(p.x + lx * (off + half * s), p.y + y, p.z + lz * (off + half * s)); uv.push(s > 0 ? 0 : 1, i * 6 / 12); } if (i) { const k = i * 2; I.push(k - 2, k - 1, k, k - 1, k + 1, k); } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(I); g.computeVertexNormals();
  if (g.attributes.normal.getY(0) < 0) { for (let i = 0; i < I.length; i += 3) [I[i], I[i + 1]] = [I[i + 1], I[i]]; g.setIndex(I); g.computeVertexNormals(); } return g;
}
const roadTex = textTex(512, 1024, (g, w, h) => { g.fillStyle = '#6b6062'; g.fillRect(0, 0, w, h); });
artReady.then(() => { const c = roadTex.image, g = c.getContext('2d'), w = 512, h = 1024, rnd = Math.random; for (const y of [0, 512]) g.drawImage(artImg.road, 0, y, 512, 512);
  for (const [x, a] of [[70, .16], [185, .16], [325, .16], [440, .16]]) { const q = g.createLinearGradient(x - 34, 0, x + 34, 0); q.addColorStop(0, 'rgba(20,18,16,0)'); q.addColorStop(.5, `rgba(20,18,16,${a})`); q.addColorStop(1, 'rgba(20,18,16,0)'); g.fillStyle = q; g.fillRect(x - 34, 0, 68, h); }
  for (const e of [0, w]) { const q = g.createLinearGradient(e, 0, e ? w - 46 : 46, 0); q.addColorStop(0, 'rgba(176,150,116,.55)'); q.addColorStop(1, 'rgba(176,150,116,0)'); g.fillStyle = q; g.fillRect(e ? w - 46 : 0, 0, 46, h); }
  for (const [x, y, a, b] of [[60, 180, 96, 150], [330, 640, 120, 90], [200, 860, 70, 120]]) { g.save(); g.filter = 'blur(3px)'; g.fillStyle = 'rgba(30,28,27,.30)'; g.fillRect(x, y, a, b); g.restore(); }
  const line = (x, y, lw, lh, col) => { g.globalAlpha = .82; g.fillStyle = col; g.fillRect(x, y, lw, lh); g.globalAlpha = .8; for (let k = 0; k < lh * lw / 60; k++) { const s = 1 + rnd() * 4, u = x - 1 + rnd() * lw, v = y + rnd() * lh; g.drawImage(artImg.road, rnd() * 900, rnd() * 900, 20, 20, u, v, s, s * 1.6); } g.globalAlpha = 1; };
  line(247, 0, 6, h, '#c9a24c'); line(260, 0, 6, h, '#c9a24c'); for (const y of [60, 572]) for (const x of [126, 380]) line(x, y, 7, 230, '#d6d0c4');
  for (let i = 0; i < 9; i++) { let x = rnd() * w, y = rnd() * h * .8, a = PI / 2 + (rnd() - .5); g.strokeStyle = 'rgba(14,12,11,.62)'; g.lineWidth = .7 + rnd(); g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 16; k++) { a += (rnd() - .5) * 1.1; x += Math.cos(a) * 13; y += Math.sin(a) * 13; g.lineTo(x, y); } g.stroke(); }
  g.strokeStyle = 'rgba(14,12,11,.6)'; g.lineWidth = 3; g.fillStyle = 'rgba(52,48,45,.8)'; g.beginPath(); g.ellipse(415, 330, 26, 26, 0, 0, TAU); g.fill(); g.stroke(); roadTex.needsUpdate = true; });
roadTex.wrapS = roadTex.wrapT = THREE.RepeatWrapping;
// the Sea Link has its own smooth asphalt: white lines, solid edges, amber road studs
const linkTex = textTex(512, 1024, (g, w, h) => { g.fillStyle = '#4c4a4a'; g.fillRect(0, 0, w, h); }); linkTex.wrapS = linkTex.wrapT = THREE.RepeatWrapping;
artReady.then(() => { const c = linkTex.image, g = c.getContext('2d'), w = 512, h = 1024, im = artImg.m_sealink, q = im.width / 815; for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { g.save(); g.translate(i * 128 + (i % 2 ? 128 : 0), j * h / 3); g.scale(i % 2 ? -1 : 1, 1); g.drawImage(im, 6 * q, 278 * q, 258 * q, 258 * q, 0, 0, 128, h / 3 + 1); g.restore(); }
  g.fillStyle = 'rgba(150,140,128,.30)'; g.fillRect(0, 0, w, h); for (const x of [70, 185, 325, 440]) { const a = g.createLinearGradient(x - 30, 0, x + 30, 0); a.addColorStop(0, 'rgba(20,19,18,0)'); a.addColorStop(.5, 'rgba(20,19,18,.28)'); a.addColorStop(1, 'rgba(20,19,18,0)'); g.fillStyle = a; g.fillRect(x - 30, 0, 60, h); }
  g.fillStyle = 'rgba(226,221,208,.88)'; for (const x of [22, 484, 246, 260]) g.fillRect(x, 0, 6, h); for (const y of [90, 602]) for (const x of [131, 375]) g.fillRect(x, y, 6, 240); g.fillStyle = '#ffb32e'; for (const y of [20, 532]) for (const x of [131, 375, 253]) g.fillRect(x, y, 6, 12); linkTex.needsUpdate = true; });
// asphalt grain, puddles when wet; pavers for the footpath
const rough = (m, kind) => { m.onBeforeCompile = s => { s.uniforms.wet = U.wet; s.uniforms.pv = { value: PAINT.pave }; s.uniforms.rd = { value: PAINT.road }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW;uniform sampler2D pv,rd;uniform float wet;float gH,pud;${NOISE}${BUMP}`).replace('#include <color_fragment>', `#include <color_fragment>
    float lg=vn(vW.xz*.22);pud=wet*smoothstep(.45,.62,lg);gH=0.;float nr=1.-smoothstep(8.,40.,length(vViewPosition));${kind === 1 ? 'diffuseColor.rgb=texture2D(pv,vW.xz/3.4).rgb*vec3(1.22,1.05,.94)*(.75+1.8*texture(rd,vW.xz*.045,2.).g);gH=texture2D(pv,vW.xz/3.4).g*.07*nr;' : kind === 2 ? 'diffuseColor.rgb=texture(rd,vW.xz*.16).rgb*(.45+3.6*texture(rd,vW.xz*.031,2.).g);' : 'diffuseColor.rgb*=mix(1.,texture2D(rd,vW.xz*.42).g*8.4,.45*nr);gH=texture2D(rd,vW.xz*.42).g*.05*nr;'}
    diffuseColor.rgb*=1.-wet*.45;`).replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(mix(roughness,.42,wet),.04,pud);').replace('#include <normal_fragment_maps>', 'normal=bumpN(normal,-vViewPosition,gH);'); }; m.customProgramCacheKey = () => 'rough' + kind; return m; };
const roadMat = new THREE.MeshStandardMaterial({ map: roadTex, roughness: .74 }), walkMat = new THREE.MeshStandardMaterial({ color: '#8b8173', roughness: .95 }), jMat = new THREE.MeshStandardMaterial({ color: '#565557', roughness: .9 }), linkMat = new THREE.MeshStandardMaterial({ map: linkTex, roughness: .8 });
const poly = (m, u) => { const k = m === walkMat ? 1 : m === roadMat || m === linkMat ? 0 : m === jMat ? 2 : -1; m = m.clone(); if (k >= 0) rough(m, k); m.polygonOffset = true; m.polygonOffsetFactor = -u * .5; m.polygonOffsetUnits = -u * 4; return m; };
const wetMats = [];
// raised footpath with painted kerb stones; breaks where another road crosses
const KB = [];
function kerbs(r, wm) {
  for (const side of [1, -1]) { let run = []; const flush = () => { if (run.length > 1) { const m = new THREE.Mesh(ribbon(run, 1.72, .17, side * (r.w / 2 + 1.9)), wm); m.receiveShadow = true; scene.add(m); } run = []; };
    r.S.forEach((p, i) => { const o = side * (r.w / 2 + 2), x = p.x + p.tz * o, z = p.z - p.tx * o, e = nearRoad(x, z, 1, r); if (e && e.edge < 2.6 || !landAt(x, z)) { flush(); return; } run.push(p); if (run.length > 1) { const a = r.S[i - 1], k = side * (r.w / 2 + .1), x0 = a.x + a.tz * k, z0 = a.z - a.tx * k, x1 = p.x + p.tz * k, z1 = p.z - p.tx * k, L = Math.hypot(x1 - x0, z1 - z0), ry = Math.atan2(x1 - x0, z1 - z0); for (let q = 0; q < 4; q++) KB.push([lerp(x0, x1, (q + .5) / 4), 0, lerp(z0, z1, (q + .5) / 4), ry, L / 4 - .03, q % 2]); } }); flush(); }
}
{
  const wm = poly(walkMat, 1);
  for (const r of ROADS) {
    if (!r.bridge) { const w = new THREE.Mesh(ribbon(r.S, r.w / 2 + 3.6, .04), wm); w.receiveShadow = true; scene.add(w); kerbs(r, wm); }
    const m = poly(r.bridge ? linkMat : roadMat, 3 + r.id * .4); wetMats.push(m); const a = new THREE.Mesh(ribbon(r.S, r.w / 2, .05 + r.id * .0035), m); a.receiveShadow = true; scene.add(a);
  }
  const jm = poly(jMat, 16), zebra = new Kit(); window.jm = jm;
  for (const j of JUNC) { const c = new THREE.Mesh(new THREE.CircleGeometry(j.r + 1.5, 28).rotateX(-PI / 2), jm); c.position.set(j.x, .13, j.z); c.receiveShadow = true; scene.add(c); }
  for (const r of ROADS) if (!r.bridge) for (const p of r.S) {
    if (p.i < 2 || p.i > r.S.length - 3) continue; const at = JUNC.some(j => { const d = Math.hypot(j.x - p.x, j.z - p.z); return d > j.r + 4 && d < j.r + 9.5; }); if (!at || nearRoad(p.x, p.z, 1, r)?.edge < 3) continue;
    const ry = Math.atan2(p.tx, p.tz); if (zebra.last && Math.hypot(zebra.last.x - p.x, zebra.last.z - p.z) < 10) continue; zebra.last = p;
    zebra.at(p.x, .134, p.z, ry, k => { for (let x = -r.w / 2 + 1.2; x < r.w / 2 - .6; x += 1.5) k.box(x, 0, 0, .75, .012, 3, '#a9a69c'); });
  }
  { const g = new Kit().box(0, 0, 0, 1, 1, 1, '#ffffff').geometry(); chunked(KB, g, MAT.kerb, (m, i, p) => { m.castShadow = false; setI(m, i, p[0], p[1], p[2], p[3], [.26, .19, p[4]]); m.setColorAt(i, _c.set(p[5] ? '#c0902a' : '#211f1d')); }, 200, 110); }
  const zm = zebra.mesh(poly(MAT.lit, 18)); zm.castShadow = false; scene.add(zm);
}

// ---------- colliders ----------
const solids = new Map();
function addSolid(o) {
  o.c = Math.cos(o.ry || 0); o.s = Math.sin(o.ry || 0); o.hw = o.w / 2; o.hd = o.d / 2; o.y0 ||= 0; const r = Math.hypot(o.hw, o.hd);
  for (let i = Math.floor((o.x - r) / 40); i <= Math.floor((o.x + r) / 40); i++) for (let j = Math.floor((o.z - r) / 40); j <= Math.floor((o.z + r) / 40); j++) { const k = i * 4096 + j; solids.has(k) ? solids.get(k).push(o) : solids.set(k, [o]); }
  return o;
}
// circle against oriented boxes: returns push-out {nx,nz,depth}
function hitSolid(x, z, y, rad) {
  let best = null; for (const o of solids.get(Math.floor(x / 40) * 4096 + Math.floor(z / 40)) || []) {
    if (y > o.h || y + 1.6 < o.y0) continue; const dx = x - o.x, dz = z - o.z, lx = dx * o.c - dz * o.s, lz = dx * o.s + dz * o.c;
    const qx = clamp(lx, -o.hw, o.hw), qz = clamp(lz, -o.hd, o.hd); let ex = lx - qx, ez = lz - qz, d = Math.hypot(ex, ez), dep;
    if (d > rad) continue;
    if (d > 1e-4) { ex /= d; ez /= d; dep = rad - d; } else { const px = o.hw - Math.abs(lx), pz = o.hd - Math.abs(lz); if (px < pz) { ex = Math.sign(lx) || 1; ez = 0; dep = px + rad; } else { ex = 0; ez = Math.sign(lz) || 1; dep = pz + rad; } }
    if (!best || dep > best.depth) best = { nx: ex * o.c + ez * o.s, nz: -ex * o.s + ez * o.c, depth: dep, o };
  }
  return best;
}

// ---------- buildings ----------
const BL = [], blHash = new Map();
const corners = b => { const c = Math.cos(b.ry), s = Math.sin(b.ry), o = []; for (const [i, j] of [[1, 1], [1, -1], [-1, -1], [-1, 1]]) { const lx = i * b.w / 2, lz = j * b.d / 2; o.push([b.x + lx * c + lz * s, b.z - lx * s + lz * c]); } return o; };
function satHit(a, b) { const A = a.k ||= corners(a), B = b.k ||= corners(b); for (const r of [a.ry, a.ry + PI / 2, b.ry, b.ry + PI / 2]) { const x = Math.cos(r), z = -Math.sin(r); let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9; for (const p of A) { const v = p[0] * x + p[1] * z; a0 = Math.min(a0, v); a1 = Math.max(a1, v); } for (const p of B) { const v = p[0] * x + p[1] * z; b0 = Math.min(b0, v); b1 = Math.max(b1, v); } if (a1 < b0 + .3 || b1 < a0 + .3) return false; } return true; }
// keep a clear, paved way from the nearest road to every beacon
const BEACONS = [[148, 1195], [113, 1222], [66, 1092], [80, 1050], [-60, 1032], [56, 895], [56, 806], [-98, 865], [-217, 962], [-312, 675], [-468, 455], [-530, 300], [-215, 263], [-430, 150], [-450, -100], [-664, -884], [-768, -1240], [-664, -1735], [190, 1195]];
for (const [x, z] of BEACONS) {
  const n = nearRoad(x, z, 6); LM_CLEAR.push([x, z, 9]); if (!n) continue; const p = n.p, d = Math.hypot(p.x - x, p.z - z); for (let s = 0; s < d; s += 7) LM_CLEAR.push([lerp(x, p.x, s / d), lerp(z, p.z, s / d), 5]);
  if (n.edge > 6) { const g = new THREE.PlaneGeometry(8, d - n.p.r.w / 2 + 5).rotateX(-PI / 2), m = new THREE.Mesh(g, poly(walkMat, 2)), k = (d - n.p.r.w / 2 + 5) / 2 - 5; m.position.set(x + (p.x - x) / d * k, .13, z + (p.z - z) / d * k); m.rotation.y = Math.atan2(p.x - x, p.z - z); m.receiveShadow = true; scene.add(m); }
}
function zone(x, z) {
  const q = R();
  if (z > 1040 && x < -140) return q < .7 ? { t: 2, h: 45 + R() * 45 } : { t: 3, h: 60 + R() * 40 };
  if (z > 690) return x < -150 ? { t: 0, h: 20 } : q < .6 ? { t: 1, h: 13 + R() * 14 } : { t: 0, h: 16 + R() * 12 };
  if (x < -330 && z > 480) return q < .75 ? { t: 2, h: 40 + R() * 60 } : { t: 0, h: 18 + R() * 9 };
  if (x < -60 && z > -140) return q < .28 ? { t: 3, h: 60 + R() * 90 } : q < .6 ? { t: 2, h: 50 + R() * 90 } : { t: 1, h: 12 + R() * 10 };
  if (z > -140) return q < .75 ? { t: 1, h: 11 + R() * 13 } : { t: 2, h: 35 + R() * 40 };
  if (x > -190 && x < 120 && z < -450 && z > -770) return { t: 4, h: 4 + R() * 6 };
  if (x > 60 && z < -450 && z > -1040) return { t: 3, h: 32 + R() * 44 };
  if (x < -400 && z > -1040) return q < .8 ? { t: 0, h: 12 + R() * 11 } : { t: 2, h: 35 + R() * 25 };
  return q < .45 ? { t: 1, h: 12 + R() * 12 } : q < .7 ? { t: 0, h: 14 + R() * 10 } : q < .93 ? { t: 2, h: 35 + R() * 50 } : { t: 3, h: 40 + R() * 40 };
}
function tryB(x, z, ry, w, d, zn) {
  const b = { x, z, ry, w, d, ...zn }; if (!inlandOld(x, z, Math.max(w, d) * .62 + 6)) return false;
  for (const l of LM_CLEAR) if (Math.hypot(x - l[0], z - l[1]) < l[2] + (l[2] < 10 ? Math.max(w, d) * .62 : Math.min(w, d) * .55)) return false;
  for (const h of HILLS) if (Math.hypot(x - h.x, z - h.z) < h.r + w / 2) return false;
  if (x < -745 && z < -1080 && z > -1420) return false; if (x < -262 && x > -400 && z > 655 && z < 760) return false;
  const sr = nearRoad(x, z, 4); if (sr && sr.p.r.id === 0 && sr.lat > 0 && (z > 640 && z < 1112 || z < 235 && z > -160)) return false; // keep the sea view
  const k = b.k = corners(b); for (let i = 0; i < 4; i++) { const n = k[(i + 1) % 4]; for (const t of [0, .33, .66]) { const e = nearRoad(lerp(k[i][0], n[0], t), lerp(k[i][1], n[1], t)); if (e && e.edge < 3.9) return false; } } const e = nearRoad(x, z); if (e && e.edge < 4) return false;
  const cx = Math.floor(x / 40), cz = Math.floor(z / 40); for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const o of blHash.get((cx + i) * 4096 + cz + j) || []) if (satHit(b, o)) return false;
  const hh = cx * 4096 + cz; blHash.has(hh) ? blHash.get(hh).push(b) : blHash.set(hh, [b]); BL.push(b); return true;
}
for (const row of [0, 1, 2]) for (const r of ROADS) if (!r.bridge) for (const side of [1, -1]) {
  let s = 1; while (s < r.S.length - 1) {
    const p = r.S[Math.floor(s)], z0 = zone(p.x, p.z), slum = z0.t === 4, w = slum ? 6 + R() * 5 : z0.t > 1 ? 18 + R() * 12 : 12 + R() * 12, d = slum ? 6 + R() * 4 : z0.t > 1 ? 16 + R() * 8 : 11 + R() * 6;
    const off = r.w / 2 + 4.2 + d / 2 + row * (slum ? 11 : 24) + (row ? R() * 4 : z0.t > 1 ? 3 : 0), x = p.x + p.tz * off * side, z = p.z - p.tx * off * side;
    if (tryB(x, z, Math.atan2(p.tz * side, -p.tx * side) + PI, w, d, z0)) s += (w + (slum ? .6 : 1.5 + R() * 2)) / 6; else s += .8;
  }
}
for (let i = 0; i < 9000; i++) { const x = -800 + R() * 1450, z = -2000 + R() * 3500, zn = zone(x, z), sl = zn.t === 4; tryB(x, z, sl ? R() * 3 : Math.round(R() * 4) * PI / 2 + .1, sl ? 6 + R() * 5 : 12 + R() * 14, sl ? 6 : 12 + R() * 8, zn); }
for (let i = BL.length - 1; i >= 0; i--) { const b = BL[i]; if (b.x < -120 && (!inland(b.x, b.z, Math.max(b.w, b.d) * .6) && (b.z > 760 || b.z < 235) && b.z > -160 || seaFront(b.x, b.z, 75))) BL.splice(i, 1); } // open sea front
landOld = null;

const HUES = [['#d9c39a', '#cfae8e', '#b9bfa8', '#d8cbb2', '#c79f8a', '#a9b5b0'], ['#a98566', '#96756c', '#74867e', '#b39c6c', '#8c979e', '#a37557', '#b3a894'], ['#a8a196', '#b3aa9b', '#96928a', '#a89680', '#b8b2a6'], ['#5f7888', '#6a807e', '#4e6070', '#72766e'], ['#3f668c', '#8a4e35', '#70746f', '#4b7369', '#96703f', '#675672']];
const FAC = {}; for (const n of ['deco', 'chawl', 'tower', 'glass', 'shops']) FAC[n] = artTex(n);
const bMat = new THREE.MeshStandardMaterial({ roughness: .9 });
bMat.onBeforeCompile = s => {
  s.uniforms.night = U.night; for (const [k, n] of [['fA', 'deco'], ['fB', 'chawl'], ['fC', 'tower'], ['fD', 'glass'], ['shp', 'shops']]) s.uniforms[k] = { value: FAC[n] }; s.uniforms.brs = { value: PAINT.road }; s.uniforms.wet = U.wet; s.uniforms.sunW = U.sunW;
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aS;attribute vec2 aT;varying vec3 vL,vNN,vS,vV,vTg,vWN;varying vec2 vT;')
    .replace('#include <begin_vertex>', `#include <begin_vertex>
    vL=position*aS;vNN=normal;vS=aS;vT=aT;vec3 ax=normalize(instanceMatrix[0].xyz),az=normalize(instanceMatrix[2].xyz);vTg=abs(normal.x)>.5?az:ax;vWN=normalize(ax*normal.x+az*normal.z+vec3(0.,normal.y,0.));vV=(instanceMatrix*vec4(position,1.)).xyz-cameraPosition;`);
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
  uniform float night,wet;uniform sampler2D fA,fB,fC,fD,shp,brs;varying vec3 vL,vNN,vS,vV,vTg,vWN;varying vec2 vT;${NOISE}${BUMP}
  float bandf(float f,float w,float a,float b){return smoothstep(a-w,a+w,f)*(1.-smoothstep(b-w,b+w,f));}
  uniform vec3 sunW;vec3 bEm,bN;float bGl,bH,bSh,bAo,bFc;
  // cuts a real opening of depth D into the wall: finds where the eye ray lands inside it, and whether the sun reaches that spot
  vec2 recess(vec2 p,vec4 r,float D,vec3 rd,vec3 s,vec4 hood){
    float dd=0.;vec2 h=p;
    if(p.x>r.x&&p.x<r.z&&p.y>r.y&&p.y<r.w&&rd.z<-.02){
      vec2 e=rd.xy+vec2(rd.x<0.?-1e-4:1e-4,rd.y<0.?-1e-4:1e-4),t2=(mix(r.xy,r.zw,step(0.,e))-p)/e;float tb=-D/rd.z,t=min(tb,min(t2.x,t2.y));h=p+rd.xy*t;dd=-rd.z*t;
      bFc=t>=tb?0.:t2.x<t2.y?1.:2.;if(bFc>.5)bN=bFc<1.5?vec3(-sign(e.x),0.,0.):vec3(0.,-sign(e.y),0.);
      if(s.z>.02){vec2 q=h+s.xy*(dd/s.z);vec2 a=smoothstep(vec2(-.03),vec2(.03),q-r.xy)*smoothstep(vec2(-.03),vec2(.03),r.zw-q);bSh*=mix(1.,a.x*a.y,step(.01,dd));}
      vec2 g=min(h-r.xy,r.zw-h);bAo*=bFc>.5?1.-.6*dd/D:.38+.62*smoothstep(0.,D*.8,min(g.x,g.y));
    }
    if(hood.w>0.&&h.y<hood.z&&s.y>0.){float t=(hood.z-h.y)/s.y,z=s.z*t-dd,x=h.x+s.x*t;bSh*=1.-smoothstep(-.02,.02,z)*smoothstep(.04,-.04,z-hood.w)*smoothstep(-.04,.04,x-hood.x)*smoothstep(-.04,.04,hood.y-x);bAo*=1.-.25*smoothstep(.5,0.,hood.z-h.y)*step(hood.x,h.x)*step(h.x,hood.y);}
    return h;}`)
    .replace('#include <color_fragment>', `#include <color_fragment>
  bEm=vec3(0.);bGl=0.;bH=0.;bSh=bAo=1.;bFc=0.;bN=vec3(0.,0.,1.);vec3 Vn=normalize(vV),rd=vec3(dot(Vn,vTg),Vn.y,dot(Vn,vWN)),sl=vec3(dot(sunW,vTg),sunW.y,dot(sunW,vWN));float vd=length(vV);float ty=vT.x,sd=fract(vT.y);bool roofPart=vT.y>=1.;vec3 bc=diffuseColor.rgb;
  float hx=abs(vNN.x)>.5?vL.z:vL.x,wd=abs(vNN.x)>.5?vS.z:vS.x;vec3 tint=bc/max(dot(bc,vec3(.33)),.02);vec3 br=texture(brs,vec2(hx+sd*37.,vL.y)*.11,2.5).rgb*7.6;
  if(abs(vNN.y)>.5)bc=(ty>3.5&&ty<4.5?bc:vec3(.30,.27,.24))*texture(brs,vL.xz*.09+sd,2.).rgb*7.;
  else if(ty>4.5)bc=bc*br;
  else{vec2 cs=ty<.5?vec2(3.6,3.4):ty<1.5?vec2(2.8,3.4):ty<2.5?vec2(3.4,3.4):vec2(3.6,3.6);float nb=max(1.,floor(wd/cs.x));
    vec2 q=vec2((hx/wd+.5)*nb,(vL.y-(ty>2.5?0.:.9))/cs.y),id=floor(q),uv=(q+floor(vec2(sd*4.,fract(sd*17.)*4.)))*.25,gx=dFdx(uv)*.62,gy=dFdy(uv)*.62;bool shopF=ty<2.5&&vL.y<4.3&&!roofPart;
    if(ty<3.5&&vd<170.&&!shopF){vec2 cm=vec2(wd/nb,cs.y),p=fract(q)*cm;vec4 rc=ty<.5?vec4(.255,.20,.745,.77):ty<1.5?vec4(.31,.10,.685,.765):ty<2.5?vec4(.11,.22,.895,.90):vec4(.03,.17,.97,.925);rc*=cm.xyxy;
      vec4 hd=ty<.5?vec4(.15*cm.x,.86*cm.x,.80*cm.y,.55):ty<1.5?vec4(.21*cm.x,.78*cm.x,.80*cm.y,.32):vec4(0.);vec2 h=recess(p,rc,ty<.5?.42:ty<1.5?.46:ty<2.5?1.05:.16,rd,sl,hd);
      if(bFc>.5){if(bFc<1.5)h.x=rd.x>0.?rc.z+.08+(h.x-h.x):rc.x-.08;else h.y=rd.y>0.?rc.w+.08:rc.y-.10;}uv+=(h-p)/cm*.25;if(bFc>.5){gx*=8.;gy*=8.;}}
    vec3 tx=ty<.5?textureGrad(fA,uv,gx,gy).rgb:ty<1.5?textureGrad(fB,uv,gx,gy).rgb:ty<2.5?textureGrad(fC,uv,gx,gy).rgb:ty<3.5?textureGrad(fD,uv,gx,gy).rgb:bc*br*(.8+.25*sin(hx*9.));
    if(ty<2.5){float wl=smoothstep(.06,.22,dot(tx,vec3(.33)));tx*=mix(vec3(1.),tint,wl*.38)*(1.12+.35*fract(sd*13.));float hN=dot(tx,vec3(.33));bH=hN*.10*(1.-smoothstep(12.,60.,length(vV)));}
    float gla=ty<3.5?1.-smoothstep(.012,.045,dot(tx,vec3(.33))):0.;if(ty>2.5&&ty<3.5){float fr=smoothstep(60.,260.,length(vV));tx=mix(tx,vec3(.055,.075,.095),fr*.7);gla=1.;tx*=mix(vec3(1.),tint,.25);}if(ty>3.5){vec2 f=fract(q);gla=step(.3,f.x)*step(f.x,.66)*step(.3,f.y)*step(f.y,.72);tx=mix(tx,vec3(.05,.08,.10),gla);}
    float r=h21(id+sd*77.+vNN.xz*9.);vec2 fc=abs(fract(q)-.5);float win=smoothstep(.40,.34,fc.x)*smoothstep(.42,.36,fc.y);
    bEm=mix(vec3(1.,.50,.16),r>.75?vec3(.55,.8,.95):vec3(1.,.66,.28),.7)*(.03+gla*1.5)*win*step(.5,fract(r*7.3+sd))*night*(.35+r*.8);bGl=gla*(ty>2.5&&ty<3.5?1.:.6);bc=tx;
    if(ty<2.5&&vL.y<4.3&&!roofPart){float flp=abs(vNN.x)>.5?-sign(vNN.x):sign(vNN.z),n=max(1.,floor(wd/2.5)),sx=(flp*hx/wd+.5)*n+floor(sd*4.);vec2 su=vec2(sx*.25,clamp(vL.y/4.2,.004,.996)),sgx=dFdx(su)*.62,sgy=dFdy(su)*.62;bool deep=false;
      if(vd<150.){float sw=wd/n;vec2 p=vec2(fract(sx)*sw,vL.y);vec4 rc=vec4(.10*sw,.24,.92*sw,2.96);vec2 h=recess(p,rc,mix(.9,.45,smoothstep(.3,.95,abs(rd.x))),vec3(rd.x*flp,rd.yz),vec3(sl.x*flp,sl.yz),vec4(0.));deep=bFc>.5;if(bFc>.5&&bFc<1.5){bN.x*=flp;h.x=rd.x*flp>0.?rc.z-.10-(h.x-h.x):rc.x+.10;}if(bFc>1.5)h.y=rd.y>0.?rc.w-.12:rc.y+.05;su+=(h-p)*vec2(.25/sw,1./4.2);}
      vec3 sh=textureGrad(shp,su,sgx*(deep?14.:1.),sgy*(deep?14.:1.)).rgb;sh*=deep?.75:1.35;float k=step(vL.y,4.2);bc=mix(bc,sh,k);bGl*=1.-k;bEm=mix(bEm,sh*sh*vec3(2.6,1.9,1.2)*night+sh*night*.25,k);}
  }
  diffuseColor.rgb=bc*(1.-wet*.2);`)
    .replace('#include <normal_fragment_maps>', 'if(bFc>.5)normal=normalize(mat3(viewMatrix)*(vTg*bN.x+vec3(0.,bN.y,0.)+vWN*bN.z));else if(bH>0.)normal=bumpN(normal,-vViewPosition,bH);')
    .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(roughness,.08,bGl);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=0.;')
    .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=bEm;')
    .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.directDiffuse*=bSh;reflectedLight.directSpecular*=bSh;reflectedLight.indirectDiffuse*=bAo;reflectedLight.indirectSpecular*=bAo;')
    .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.specularColor=mix(material.specularColor,vec3(vT.x>2.5&&vT.x<3.5?.42:.12),bGl);');
};
{
  const parts = []; // [x,y,z,ry,w,h,d,type,seed,color]
  const tanks = new Kit(); tanks.cyl(0, .5, 0, .9, 1.7, '#17181a', { seg: 10 }); tanks.cone(0, 2.2, 0, .9, .35, '#17181a', { seg: 10 }); tanks.box(0, 0, 0, 1.8, .5, 1.8, '#8c857a');
  const TK = [], TP = [], AC = [], AW = [], FD = [], BC = [], CO = [];
  for (const b of BL) {
    if (b.z > 250 && (b.t === 2 || b.t === 3)) { b.t = R() < .65 ? 1 : 0; b.h = 14 + R() * 9; } // old Colaba and Fort stay low-rise
    const col = pick(HUES[b.t], R), sd = R(), c = Math.cos(b.ry), s = Math.sin(b.ry), L = (lx, lz) => [b.x + lx * c + lz * s, b.z - lx * s + lz * c]; if (b.t < 4) b.h = Math.round(b.h / 3.4) * 3.4 + 1.4;
    parts.push([b.x, 0, b.z, b.ry, b.w, b.h, b.d, b.t, sd, col]); addSolid({ x: b.x, z: b.z, w: b.w, d: b.d, ry: b.ry, h: b.h });
    const slab = (h, o, t, c2 = col) => (t < .2 && h > 5 ? FD : parts).push([b.x, h, b.z, b.ry, b.w + o, t, b.d + o, 5, sd, c2]);
    if (b.t < 4) { slab(b.h - .05, .7, .28); for (const q of [-1, 1]) { const [x, z] = L(0, q * (b.d / 2 + .1)), [x2, z2] = L(q * (b.w / 2 + .1), 0); parts.push([x, b.h, z, b.ry, b.w + .5, .95, .22, 5, sd, col], [x2, b.h, z2, b.ry, .22, .95, b.d + .5, 5, sd, col]); } }
    if (b.t < 3) slab(4.12, 1.5, .16, '#8a8378');
    if (b.t === 0) for (let f = 1; f * 3.4 + .9 < b.h - 2; f++) slab(f * 3.4 + .78, 1.3, .16);
    if (b.t === 2) { const top = b.h - 1; for (const q of [-1, 1]) for (let i = 0; i < 2; i++) { const [x, z] = L(((i + .5) / 2 - .5) * b.w * .8, q * (b.d / 2 + .55)); parts.push([x, 4.3, z, b.ry, 3.4, top - 4.3, 1.3, 2, sd + 1, col]); } }
    if (b.t < 2) {
      const PL = '#' + _c.set(col).lerp(C('#a88c66'), .75).getHexString(), cw = b.t ? 2.8 : 3.6, nb = Math.max(1, Math.floor(b.w / cw)), ns = Math.max(1, Math.floor(b.w / 2.5));
      for (const q of [-1, 1]) {
        if (b.t === 1) for (let i = 0; i < nb; i++) if ((i + (sd > .5)) % 2 === 0 || nb < 3) for (let f = 1; (f + 1) * 3.4 + .9 < b.h + .6; f++) { const [x, z] = L(((i + .5) / nb - .5) * b.w, q * b.d / 2); BC.push([x, f * 3.4 + .9 + .34, z, b.ry + (q < 0 ? PI : 0)]); }
        for (let i = 0; i <= nb; i += b.t ? 2 : 1) { const [x, z] = L((i / nb - .5) * b.w * .985, q * (b.d / 2 + .08)); FD.push([x, 4.3, z, b.ry, b.t ? .26 : .2, b.h - 4.3, .16, 5, sd, PL]); }
        for (let i = 0; i <= ns; i++) { const [x, z] = L((i / ns - .5) * b.w * .985, q * (b.d / 2 + .16)); CO.push([x, 0, z, b.ry + (q < 0 ? PI : 0), b.t === 0 ? 0 : 1]); }
      }
    }
    if (b.t < 3) for (let i = 0; i < Math.min(9, b.h / 4); i++) { const q = R() < .5 ? -1 : 1, fl = 1 + Math.floor(R() * Math.max(1, Math.min(9, b.h / 3.4 - 2))), [x, z] = L((R() - .5) * b.w * .86, q * (b.d / 2 + .3)); AC.push([x, fl * 3.4 + 1.1, z, b.ry + (q < 0 ? PI : 0)]); }
    if (b.t < 2) for (const q of [-1, 1]) { const n = Math.max(1, Math.floor(b.w / 4.6)); for (let i = 0; i < n; i++) if (R() < .4) { const [x, z] = L(((i + .5) / n - .5) * b.w, q * (b.d / 2 + .75)); AW.push([x, 2.95, z, b.ry + (q < 0 ? PI : 0), b.w / n * .9]); } }
    if (b.t === 0) { const [x, z] = L(0, b.d / 2 - 1.2); parts.push([x, b.h - .01, z, b.ry, 3.6, 3.6, 2.4, 0, sd + 1, col]); }
    if (b.t === 2 || b.t === 3) { const k = .55 + R() * .3; parts.push([b.x, b.h, b.z, b.ry, b.w * k, 5 + R() * 9, b.d * k, b.t, sd + 1, col]); if (b.h > 90) parts.push([b.x, b.h + 10, b.z, b.ry, b.w * k * .5, 9, b.d * k * .5, b.t, sd + 1, col]); }
    if (b.t < 3) for (let i = 0; i < 2; i++) { const [x, z] = L((R() - .5) * b.w * .7, (R() - .5) * b.d * .6 - 1); if (b.t !== 2) TK.push([x, b.h, z, b.ry]); }
    if (b.t === 4 && R() < .6) TP.push([b.x, b.h + .05, b.z, b.ry, b.w * 1.08, b.d * 1.08]);
  }
  const g = new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0), big = p => p[5] > 40;
  for (const [l, max] of [[parts.filter(big), 2400], [parts.filter(p => !big(p)), 1300], [FD, 330]]) chunked(l, g, bMat, (m, i, p) => { setI(m, i, p[0], p[1], p[2], p[3], [p[4], p[5], p[6]]); m.setColorAt(i, _c.set(p[9])); }, max, max < 400 ? 130 : 230, (q, l) => { q.setAttribute('aS', new THREE.InstancedBufferAttribute(new Float32Array(l.flatMap(p => [p[4], p[5], p[6]])), 3)); q.setAttribute('aT', new THREE.InstancedBufferAttribute(new Float32Array(l.flatMap(p => [p[7], p[8]])), 2)); });
  chunked(TK, tanks.geometry(), MAT.fast, (m, i, p) => setI(m, i, p[0], p[1], p[2], p[3]), 260);
  { const k = new Kit(); k.box(0, 0, 0, .95, .62, .42, '#b9b5aa', { glow: -1 }); k.cyl(.12, .31, .2, .24, .04, '#35373a', { rx: PI / 2, seg: 12, glow: -1 }); k.beam([-.3, .1, 0], [-.3, -1.6, -.16], .025, '#8c8678', { seg: 4 }); chunked(AC, k.geometry(), MAT.fast, (m, i, p) => { m.castShadow = false; setI(m, i, p[0], p[1], p[2], p[3]); }, 150, 120);
    for (const [q, t] of [[0, 'pilA'], [1, 'pilB']]) chunked(CO.filter(p => p[4] === q), wheelGeo(PROPS[t]), wheelMat(PROPS[t], 0, PTEX.props, .12), (m, i, p) => { m.castShadow = !LOW; setI(m, i, p[0], p[1], p[2], p[3]); }, 200, 90);
    chunked(AW, wheelGeo(PROPS.awn), wheelMat(PROPS.awn, 0, PTEX.props, .3), (m, i, p) => { setI(m, i, p[0], p[1], p[2], p[3], [p[4], 1, 1]); m.setColorAt(i, _c.set(pick(['#a02c24', '#2a5f8c', '#3a7048', '#b8862a', '#7a4a34'], R))); }, 230, 170); }
  { const k = new Kit(), ir = '#1c1d1c'; k.box(0, -.12, .4, 1.8, .13, .86, '#9a8468', { glow: -1 }); for (const s of [-1, 1]) { k.box(s * .62, -.42, .22, .13, .32, .42, '#8a7458', { glow: -1 }); k.box(s * .86, .9, .41, .045, .05, .8, ir); for (const z of [.2, .46]) k.box(s * .86, 0, z, .028, .92, .028, ir); } k.box(0, .9, .8, 1.77, .055, .055, ir); k.box(0, .12, .8, 1.77, .035, .035, ir); for (let i = 0; i < 9; i++) k.box(-.86 + i * .215, 0, .8, .028, .92, .028, ir);
    k.ball(-.55, .32, .55, .24, '#3d5a26', { lo: 1, s: [.26, .3, .2], glow: -1 }); k.ball(.6, .24, .58, .2, '#4d6b2c', { lo: 1, s: [.2, .26, .18], glow: -1 }); k.box(-.55, 0, .55, .22, .2, .2, '#8a4a2c', { glow: -1 }); const put = (m, i, p) => setI(m, i, p[0], p[1], p[2], p[3]); chunked(BC, k.geometry(), MAT.fast, put, 34, 42, null, -99);
    // from further away a balcony is a slab, two rails, a few thicker bars and one plant
    const f = new Kit(); f.box(0, -.12, .4, 1.8, .13, .86, '#9a8468', { glow: -1 }); f.box(0, .9, .8, 1.77, .06, .06, ir); f.box(0, .1, .8, 1.77, .05, .04, ir); for (const s of [-1, 1]) f.box(s * .86, .9, .41, .05, .05, .8, ir); for (let i = 0; i < 5; i++) f.box(-.86 + i * .43, 0, .8, .045, .92, .03, ir); f.box(-.55, .1, .55, .42, .5, .32, '#3d5a26', { glow: -1 }); chunked(BC, f.geometry(), MAT.fast, (m, i, p) => { put(m, i, p); m.castShadow = false; }, LOW ? 210 : 300, 42, null, 34); }
  const tp = inst(GEO.box, new THREE.MeshStandardMaterial({ roughness: .6 }), TP.length || 1); TP.forEach((p, i) => { setI(tp, i, p[0], p[1], p[2], p[3], [p[4], .15, p[5]], .06); tp.setColorAt(i, _c.set(pick(['#1f5fb0', '#2a74c8', '#3a6fa0', '#c9862c'], R))); }); scene.add(tp);
}

// ---------- lamps, trees, promenade ----------
const LAMPS = [], PALMS = [], TREES = [];
for (const r of ROADS) for (let i = 3; i < r.S.length - 2; i += r.id === 0 ? 4 : 6) {
  const p = r.S[i], side = r.id === 0 ? -1 : (i / 3 % 2 ? 1 : -1), o = (r.w / 2 + 1.2) * side; if (!r.bridge && nearJunc(p.x, p.z, 5)) continue;
  LAMPS.push([p.x + p.tz * o, p.y, p.z - p.tx * o, Math.atan2(-p.tz * side, p.tx * side)]);
}
const NECK = []; ROADS[0].S.forEach((p, i) => { if (!seaSide(i) || i % 4 !== 1) return; const o = ROADS[0].w / 2 + 1.2; if (nearJunc(p.x + p.tz * o, p.z - p.tx * o, 1)) return; NECK.push([p.x + p.tz * o, 0, p.z - p.tx * o, Math.atan2(-p.tz, p.tx)]); }); // the Queen's Necklace
for (const r of ROADS) if (!r.bridge && r !== METRO) for (let i = 4; i < r.S.length - 3; i += 3) for (const side of [1, -1]) {
  if (r.id === 0 && side === 1 && seaSide(i)) continue; const p = r.S[i], o = (r.w / 2 + 2.6) * side, x = p.x + p.tz * o, z = p.z - p.tx * o; if (nearJunc(x, z, 7) || !landAt(x, z)) continue; const e = nearRoad(x, z, 1, r); if (e && e.edge < 3) continue; if (LM_CLEAR.some(l => Math.hypot(l[0] - x, l[1] - z) < Math.max(6, l[2] * .5))) continue;
  const coast = (r.id === 0 && i > 30 || r.id === 2) && side === -1 || (r.id === 2 && side === 1); if (coast ? R() < .6 : R() < .3) (coast ? PALMS : TREES).push([x, 0, z, .8 + R() * .5]);
}
ROADS[0].S.forEach((p, i) => { if (!seaSide(i) || i % 5) return; const o = ROADS[0].w / 2 + 5.2, x = p.x + p.tz * o, z = p.z - p.tx * o; if (landAt(x, z) && !nearJunc(x, z, 1) && !LM_CLEAR.some(l => Math.hypot(l[0] - x, l[1] - z) < Math.min(6, l[2]))) PALMS.push([x, 0, z, .85 + (i * 7 % 10) * .035]); });
for (let i = 0; i < 900; i++) { const a = R() * TAU, q = pick(HILLS, R), r = Math.sqrt(R()) * q.r * 1.15, x = q.x + Math.cos(a) * r, z = q.z + Math.sin(a) * r; if (Math.hypot(x - 760, z - 1000) < 55) continue; const e = nearRoad(x, z); if (e && e.edge < 5) continue; if (landAt(x, z)) TREES.push([x, hillH(x, z) - .2, z, .8 + R() * .9]); }
for (let i = 0; i < 90; i++) { const x = -790 + R() * 40, z = -1420 + R() * 340; if (inland(x, z, 5) && !(nearRoad(x, z)?.edge < 3)) PALMS.push([x, 0, z, .9 + R() * .5]); }
for (let i = 0; i < 40; i++) { const x = -640 + R() * 130, z = 640 + R() * 140; if (inland(x, z, 6) && !(nearRoad(x, z)?.edge < 3) && !hitSolid(x, z, 0, 4)) TREES.push([x, 0, z, 1 + R() * .6]); }
{
  const ALL = LAMPS.concat(NECK); for (const [t, far] of [['lamp', 380], ['lampb', 420]]) chunked(ALL.map(l => t === 'lamp' ? l : [l[0] + Math.sin(l[3]) * 2.5, l[1] + 8.55, l[2] + Math.cos(l[3]) * 2.5, l[3]]), wheelGeo(PROPS[t]), t === 'lampb' ? glowMat(PROPS[t], 'totalEmissiveRadiance+=vec3(1.,.62,.26)*night*5.*smoothstep(.15,.6,-vN0.y);') : wheelMat(PROPS[t], 0, PTEX.props), (m, i, l) => setI(m, i, ...l), far);
  const halo = new THREE.InstancedMesh(new THREE.PlaneGeometry(17, 17).rotateX(-PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: U, polygonOffset: true, polygonOffsetFactor: -12, polygonOffsetUnits: -90, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform float night;void main(){float d=length(u-.5)*2.;gl_FragColor=vec4(vec3(1.,.66,.32)*pow(max(1.-d,0.),1.8)*night*.55,1.);}' }), ALL.length);
  halo.frustumCulled = false; ALL.forEach((l, i) => setI(halo, i, l[0] + Math.sin(l[3]) * 2.8, l[1] + .24, l[2] + Math.cos(l[3]) * 2.8)); scene.add(halo);
}
{ // the lamps of Marine Drive seen from across the bay: small lights that never shrink below a few pixels
  const g = new THREE.BufferGeometry(), P = []; for (const l of NECK.concat(LAMPS.filter(l => { const n = nearRoad(l[0], l[2], 1); return n && n.p.r.id === 0; }))) P.push(l[0] + Math.sin(l[3]) * 2.6, l[1] + 8.45, l[2] + Math.cos(l[3]) * 2.6); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { night: U.night, px: { value: 1 } }, vertexShader: 'uniform float px;varying float k;void main(){vec4 p=modelViewMatrix*vec4(position,1.);float d=-p.z;k=smoothstep(45.,140.,d)*(1.-smoothstep(900.,1500.,d)*.7);gl_PointSize=clamp(2600./d,6.5,11.)*px;gl_Position=projectionMatrix*p;}', fragmentShader: 'varying float k;uniform float night;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(1.,.62,.24)*9.*pow(max(1.-d,0.),1.5)*night*k,1.);}' }));
  m.frustumCulled = false; m.renderOrder = 75; m.onBeforeRender = r => { m.material.uniforms.px.value = r.getPixelRatio() * Math.max(.6, Math.min(1.4, innerHeight / 800)); }; scene.add(m);
}
{
  const sway = m => { m.onBeforeCompile = s => { s.uniforms.time = U.time; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float time;').replace('#include <begin_vertex>', '#include <begin_vertex>\n{float a=time*1.3+instanceMatrix[3].x+position.x*.7;transformed.xz+=vec2(sin(a),cos(a*.8))*.035*max(position.y-2.,0.);}'); s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal=normalize(vNormal);').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=diffuseColor.rgb*vec3(.9,1.,.35)*.10*(1.-min(1.,vNormal.y+.4));'); }; return m; };
  const leafT = artTex('leaf', { wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping }), frondT = artTex('frond', { wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping });
  const cards = (P, N, T, tex) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); return [g, sway(new THREE.MeshStandardMaterial({ map: tex, alphaTest: .42, side: THREE.DoubleSide, roughness: .8 }))]; };
  // bark-wrapped trunks and branches. part = [spine points, radii, sides, metres per bark repeat, root ridges]
  const trunks = (list, parts, tex, each) => {
    const P = [], N = [], T = [], I = [], t = new V3(), e = new V3(), g = new V3(), v = new V3();
    for (const [S, Q, n, rep, rid] of parts) { let len = 0; const base = P.length / 3; S.forEach((s, i) => { const a = S[Math.max(0, i - 1)], b = S[Math.min(S.length - 1, i + 1)]; if (i) len += Math.hypot(s[0] - S[i - 1][0], s[1] - S[i - 1][1], s[2] - S[i - 1][2]); t.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(); e.set(0, 0, 1).cross(t).normalize(); g.crossVectors(e, t); for (let j = 0; j <= n; j++) { const an = j / n * TAU, fl = rid * Math.max(0, 1 - s[1] / 1.6), r = Q[i] * (1 + fl * Math.sin(an * 4 + 1) + rid * .25 * Math.sin(an * 2 + s[1])); v.copy(e).multiplyScalar(Math.cos(an)).addScaledVector(g, Math.sin(an)); P.push(s[0] + v.x * r, s[1] + v.y * r, s[2] + v.z * r); N.push(v.x, v.y, v.z); T.push(j / n * 2, len / rep); if (i && j < n) { const q = base + i * (n + 1) + j, o = q - n - 1; I.push(o, q, o + 1, o + 1, q, q + 1); } } }); }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); G.setIndex(I);
    const map = artTex(tex, { wrapS: THREE.MirroredRepeatWrapping, wrapT: THREE.MirroredRepeatWrapping }); chunked(list, G, new THREE.MeshStandardMaterial({ map, roughness: .95, side: THREE.DoubleSide }), (m, i, p) => { setI(m, i, p[0], p[1], p[2], p[4], p[3]); each?.(p); }, 420);
  };
  { // coconut palm
    const k = new Kit(), S = [[0, -.1, 0], [0, .25, 0]], Q = [.36, .25]; let px = 0, py = 0; for (let i = 0; i < 9; i++) { px += .03 + i * .045; py++; S.push([px, py, 0]); Q.push(.2 - i * .009); } for (let i = 0; i < 6; i++) k.ball(px + Math.cos(i) * .24, py - .3, Math.sin(i) * .24, .15, i % 2 ? '#5a6a2c' : '#7a6a30', {  glow: -1 }); trunks(PALMS, [[S, Q, 9, .9, 0]], 'palmbark');
    const P = [], N = [], T = []; for (let f = 0; f < 15; f++) { const a = f / 15 * TAU + (f % 2) * .2, el = .75 - (f % 3) * .42, c = Math.cos(a), s = Math.sin(a); let r = 0, y = py - .1, e = el; const pts = [[0, y]]; for (let i = 0; i < 5; i++) { r += Math.cos(e) * .82; y += Math.sin(e) * .82; e -= .38; pts.push([r, y]); } for (let i = 0; i < 5; i++) { const [r0, y0] = pts[i], [r1, y1] = pts[i + 1], w = .62, V = (r, y, q) => [px + c * r - s * q * w, y - Math.abs(q) * .16, s * r + c * q * w]; for (const [q, u] of [[-1, 0], [1, .5]]) { const A = V(r0, y0, q < 0 ? -1 : 0), B = V(r0, y0, q < 0 ? 0 : 1), C2 = V(r1, y1, q < 0 ? -1 : 0), D = V(r1, y1, q < 0 ? 0 : 1); P.push(...A, ...B, ...C2, ...B, ...D, ...C2); const t0 = 1 - i / 5, t1 = 1 - (i + 1) / 5; T.push(u, t0, u + .5, t0, u, t1, u + .5, t0, u + .5, t1, u, t1); for (let n = 0; n < 6; n++) { N.push(c * .45, .85, s * .45); } } } }
    chunked(PALMS, k.geometry(), MAT.fast, (m, i, p) => { setI(m, i, p[0], p[1], p[2], p[4] ??= R() * TAU, p[3]); addSolid({ x: p[0], z: p[2], w: .5, d: .5, h: 7 }); }, 420); const [g, mt] = cards(P, N, T, frondT); chunked(PALMS, g, mt, (m, i, p) => setI(m, i, p[0], p[1], p[2], p[4], p[3]), 420);
  }
  { // rain tree
    const W = [[[[0, -.15, 0], [.02, .2, .01], [.05, .7, 0], [.03, 1.5, .05], [-.04, 2.2, .04], [0, 2.9, 0], [.05, 3.7, -.05]], [.62, .47, .36, .31, .29, .24, .1], 11, 1.5, .2]], tips = []; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .3, r = 1.5 + (i % 2) * .5, m = [Math.cos(a) * r * .5, 3.6, Math.sin(a) * r * .5], e = [Math.cos(a) * r * 1.25, 4.7 + (i % 3) * .3, Math.sin(a) * r * 1.25]; W.push([[[0, 2.15 + (i % 2) * .3, 0], [m[0] * .5, 2.95, m[2] * .5], m, [(m[0] + e[0]) / 2, 4.3, (m[2] + e[2]) / 2], e], [.17, .15, .115, .08, .035], 6, .9, 0]); tips.push(e); } tips.push([0, 5.7, 0]);
    const P = [], N = [], T = [], M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new V3(); for (const t of tips) for (let j = 0; j < 8; j++) { const a = j * 2.4 + t[0], y = (j / 7 - .4) * 1.3, r = 1.15 * Math.sqrt(1 - Math.min(.9, Math.abs(y))), c = new V3(t[0] + Math.cos(a) * r, t[1] + y * .75, t[2] + Math.sin(a) * r), s = 1.02 + R() * .5; e.set((R() - .5) * 1.5, a + R(), (R() - .5) * 1.5); M.compose(c, q.setFromEuler(e), new V3(s, s, s)); const n = new V3(c.x, (c.y - 3.9) * 1.5, c.z).normalize(); for (const [x, y2] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { v.set(x, y2, 0).applyMatrix4(M); P.push(v.x, v.y, v.z); N.push(n.x, n.y, n.z); T.push(x * .5 + .5, y2 * .5 + .5); } }
    for (const p of TREES) p[4] ??= R() * TAU; trunks(TREES, W, 'bark', p => { if (p[1] < 1) addSolid({ x: p[0], z: p[2], w: .7, d: .7, h: 4 }); }); const [g, mt] = cards(P, N, T, leafT); chunked(TREES, g, mt, (m, i, p) => { setI(m, i, p[0], p[1], p[2], p[4], p[3]); m.setColorAt(i, _c.setRGB(.72 + R() * .3, .8 + R() * .25, .7 + R() * .3)); }, 420);
  }
}
{ // overhead cables strung between lamp posts
  const P = []; for (let i = 0; i < LAMPS.length; i++) for (let j = i + 1; j < Math.min(LAMPS.length, i + 3); j++) { const a = LAMPS[i], b = LAMPS[j], d = Math.hypot(a[0] - b[0], a[2] - b[2]); if (d < 20 || d > 85 || a[1] > .5 || b[1] > .5 || a[0] < -200 && a[2] > 600) continue; for (const o of [0, .5, .9]) for (let k = 0; k < 8; k++) for (const u of [k / 8, (k + 1) / 8]) P.push(lerp(a[0], b[0], u), 8 - o - Math.sin(u * PI) * (1 + o), lerp(a[2], b[2], u)); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); scene.add(new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#0d0d0e', transparent: true, opacity: .6 })));
}
{ // sea wall and tetrapods along the coast
  const w = new Kit(); coastPts.forEach((p, i) => { if (!i) return; const a = coastPts[i - 1], L = Math.hypot(p.x - a.x, p.z - a.z), cx = (p.x + a.x) / 2, cz = (p.z + a.z) / 2; const beach = Math.hypot(cx + 335, cz - 712) < 75 || (cx < -770 && cz < -1070 && cz > -1430); const br = cx < -640 && cz > -240 && cz < -170 || cx < -540 && cx > -660 && cz < -680 && cz > -712 || Math.abs(cz - 300) < 9 && cx < -500 && cx > -560; if (!beach && !br && !seaFront(cx, cz, 34)) w.box(cx, 0, cz, .7, .75, L + .2, '#b9ae9c', { ry: Math.atan2(p.x - a.x, p.z - a.z) }); });
  scene.add(w.mesh(MAT.stone));
  window.PARAPET = []; let rest = 0; coastPts.forEach((p, i) => { const a = coastPts[i + 1]; if (!a) return; const L = Math.hypot(a.x - p.x, a.z - p.z), tx = (a.x - p.x) / L, tz = (a.z - p.z) / L; for (; rest < L; rest += 2.96) { const x = p.x + tx * rest, z = p.z + tz * rest; if (!seaFront(x, z, 34) || Math.hypot(x + 335, z - 712) < 75) continue; const s = landAt(x + tz * 5, z - tx * 5) ? 1 : -1; PARAPET.push([x + tz * s * .7, z - tx * s * .7, Math.atan2(tz * s, -tx * s)]); } rest -= L; });
  const t = new Kit(); for (const d of [[0, 1, 0], [.94, -.33, 0], [-.47, -.33, .82], [-.47, -.33, -.82]]) t.beam([0, 0, 0], d.map(v => v * 1.5), .42, '#7f7a72', { seg: 7 });
  const T = []; coastPts.forEach((p, i) => { const a = coastPts[i + 1]; if (!a || !seaFront(p.x, p.z, 34) || Math.hypot(p.x + 335, p.z - 712) < 78) return; const l = Math.hypot(a.x - p.x, a.z - p.z); let nx = -(a.z - p.z) / l, nz = (a.x - p.x) / l; if (landAt(p.x + nx * 5, p.z + nz * 5)) { nx = -nx; nz = -nz; } for (let q = 0; q < Math.round(l * .42); q++) { const u = R(), v = 2.2 + R() * 4.6; T.push([lerp(p.x, a.x, u) + nx * v, -2.1 + R() * .7, lerp(p.z, a.z, u) + nz * v]); } });
  chunked(T, t.geometry(), MAT.fast, (m, i, p) => setI(m, i, ...p, R() * 6, 1, R() * 3), 260);
}

// ---------- metro viaduct over Mohammed Ali Road ----------
const metroDeck = METRO.S.map(p => ({ ...p, y: 9 }));
{
  const deck = new THREE.Mesh(ribbon(metroDeck, 4, .9), new THREE.MeshStandardMaterial({ color: '#8d8a84' })); scene.add(deck);
  const k = new Kit(); metroDeck.forEach((p, i) => { if (!i) return; const a = metroDeck[i - 1], ry = Math.atan2(p.x - a.x, p.z - a.z), cx = (p.x + a.x) / 2, cz = (p.z + a.z) / 2; k.at(cx, 9, cz, ry, q => { q.box(0, -.5, 0, 5, 1.4, 6.2, '#a5a19a'); q.box(0, .5, 0, 8.2, .4, 6.2, '#b5b1a9'); for (const s of [-1, 1]) { q.box(s * 4, .8, 0, .25, 1.1, 6.2, s > 0 ? '#c7c2b8' : '#c7c2b8'); q.box(s * 1.8 - .7, .9, 0, .1, .15, 6.2, '#555'); q.box(s * 1.8 + .7, .9, 0, .1, .15, 6.2, '#555'); } }); if (i % 6 === 3 && !nearJunc(p.x, p.z, 1)) { k.cyl(p.x, 0, p.z, 1, 8.6, '#aaa59c', { seg: 12 }); k.box(p.x, 0, p.z, 2.4, .9, 2.4, '#e0ac1c', { ry }); addSolid({ x: p.x, z: p.z, w: 2.2, d: 2.2, h: 8, ry }); } });
  scene.add(k.mesh(MAT.lit));
}

// ---------- street clutter ----------
{
  const L = { scoot: [], moto: [], cart: [], bin: [], sig: [], box: [], stall: [], car: [], sack: [], dog: [], barr: [] };
  window.CLUTTER = L;
  const free = (x, z, r, m) => { if (!landAt(x, z) || nearJunc(x, z, 7)) return false; const e = nearRoad(x, z, 1, r); return !(e && e.edge < m) && !LM_CLEAR.some(l => Math.hypot(l[0] - x, l[1] - z) < l[2] * .8) && !hitSolid(x, z, .5, 1); };
  for (const r of ROADS) if (!r.bridge) for (let i = 3; i < r.S.length - 3; i++) for (const s of [-1, 1]) {
    const p = r.S[i], q = R(), at = (o, al = 0) => [p.x + p.tz * s * (r.w / 2 + o) + p.tx * al, p.z - p.tx * s * (r.w / 2 + o) + p.tz * al], ry = Math.atan2(p.tx, p.tz), out = Math.atan2(-p.tz * s, p.tx * s); if (r.id === 0 && s === -1 && q > .05) continue;
    if (q < .16) { const n = 3 + Math.floor(R() * 4); for (let k = 0; k < n; k++) { const [x, z] = at(1.15, (k - n / 2) * .85); if (free(x, z, r, 2)) (R() < .6 ? L.scoot : L.moto).push([x, .17, z, out + .35 + R() * .15, pick(['#7a1518', '#c9c9c4', '#16181b', '#27476e', '#8c8f92', '#b08a2a', '#3a5a4a'], R)]); } }
    else if (q < .22 && r.w > 12) { const [x, z] = at(-1.05); if (free(x, z, r, 6)) { L.car.push([x, .1, z, ry + (s > 0 ? PI : 0), pick(['#c9c9c4', '#5c1416', '#1a2c48', '#54585c', '#a4a9ae', '#8d7f62'], R)]); addSolid({ x, z, w: 1.7, d: 4.1, h: 1.4, ry }); } }
    else if (q < .27) { const [x, z] = at(2.3); if (free(x, z, r, 3)) { L.cart.push([x, .17, z, out + PI]); addSolid({ x, z, w: 2, d: 1.2, h: 1.5, ry: out }); } }
    else if (q < .32) { const [x, z] = at(2.6); if (free(x, z, r, 3)) { L.stall.push([x, .17, z, out + PI]); addSolid({ x, z, w: 1.8, d: 1.4, h: 2.3, ry: out }); } }
    else if (q < .40) { const [x, z] = at(2.9); if (free(x, z, r, 2)) L.bin.push([x, .17, z, out + PI]); }
    else if (q < .45) { const [x, z] = at(3); if (free(x, z, r, 2)) { L.box.push([x, .17, z, out + PI]); } }
    else if (q < .50) { const [x, z] = at(2.8); if (free(x, z, r, 2)) L.sack.push([x, .17, z, R() * TAU]); }
    else if (q < .54) { const [x, z] = at(1.6); if (free(x, z, r, 2)) L.dog.push([x, .17, z, R() * TAU, pick(['#9a7448', '#5a3f28', '#a07c50', '#3a3029'], R)]); }
    else if (q < .56) for (let k = 0; k < 2; k++) { const [x, z] = at(.25, k * 1.7); if (free(x, z, r, 4)) L.barr.push([x, .1, z, ry + PI / 2]); }
  }
  for (const j of JUNC) for (let a = 0; a < 2; a++) { const n = nearRoad(j.x, j.z, 3); if (!n) break; const p = n.p, s = a ? 1 : -1, x = j.x + p.tx * s * (j.r + 3) + p.tz * s * (p.r.w / 2 + .9), z = j.z + p.tz * s * (j.r + 3) - p.tx * s * (p.r.w / 2 + .9), e = nearRoad(x, z, 1); if (!landAt(x, z) || e && e.edge < .4) continue; L.sig.push([x, .1, z, Math.atan2(p.tx * s, p.tz * s)]); addSolid({ x, z, w: .4, d: .4, h: 5 }); }
  const M = { glow: -1 }, put = (l, f, mat, max, tint, cell = 120, sh = max >= 130) => { const k = new Kit(); f(k); chunked(l, k.geometry(), mat, (m, i, p) => { setI(m, i, p[0], p[1], p[2], p[3]); m.castShadow = sh; if (tint) m.setColorAt(i, _c.set(p[4])); }, max, cell); };
  for (let i = 0; i < 110; i++) R(); // keeps the rest of the city's random layout unchanged
  for (let i = 0; i < 18; i++) R();
  put(L.stall, k => { for (const x of [-.45, .4]) { k.beam([x, 1.92, .1], [x, 2.3, .1], .006, '#111', M); k.ball(x, 1.9, .1, .04, '#ffe2a0', { lo: 1, glow: 2.2 }); } }, MAT.fast, 170);
}

// ---------- film hoardings (invented films) ----------
{
  const F = [['Tufaan Mail', 'तूफ़ान मेल', '#d8232a', '#ffc400', 'This Friday. Hold the rail.'], ['Chai Pe Charcha', 'चाय पे चर्चा', '#0f6b5c', '#ffe9b8', 'One cup. Two families.'], ['Bombay Nights', 'बॉम्बे नाइट्स', '#2a1a5e', '#ff6fa3', 'The city never brakes.'], ['Vada Pav Returns', 'वडा पाव रिटर्न्स', '#ff8a00', '#2a0d00', 'Extra spicy. In cinemas.']];
  const mats = F.map(f => { const t = textTex(1024, 512, (g, w, h) => { g.fillStyle = f[2]; g.fillRect(0, 0, w, h); g.fillStyle = f[3]; g.globalAlpha = .16; for (let i = 0; i < 22; i++) { g.beginPath(); g.moveTo(780, 260); const a = i / 22 * TAU; g.arc(780, 260, 900, a, a + .14); g.fill(); } g.globalAlpha = 1; g.beginPath(); g.arc(790, 230, 130, 0, TAU); g.fill(); g.fillStyle = f[2]; g.beginPath(); g.arc(790, 215, 62, 0, TAU); g.fill(); g.beginPath(); g.ellipse(790, 365, 110, 85, 0, PI, 0); g.fill(); g.fillStyle = '#111'; g.fillRect(735, 196, 50, 24); g.fillRect(797, 196, 50, 24); g.fillRect(780, 200, 20, 6); g.fillStyle = f[3]; g.font = '700 92px "Yatra One",Georgia,serif'; g.fillText(f[1], 50, 190, 560); g.font = '700 64px "Yatra One",Georgia,serif'; g.fillText(f[0], 50, 300, 560); g.font = '34px Mukta,sans-serif'; g.fillText(f[4], 52, 380); }); return new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: '#ffffff', emissiveIntensity: 0, roughness: .7 }); });
  window.boardMats = mats; artReady.then(() => mats.forEach((m, i) => { const t = m.map || m.emissiveMap, g = t.image.getContext('2d'), P = artImg.posters, w = P.width / 2, h = P.height / 2; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.drawImage(P, (i % 2) * w + 3, (i >> 1) * h + 3, w - 6, h - 6, 0, 0, 1024, 512); t.needsUpdate = true; })); let n = 0; const k = new Kit();
  for (const r of ROADS) if (!r.bridge && r !== METRO) for (let i = 14; i < r.S.length - 6; i += 31) {
    const p = r.S[i], s = n % 2 ? 1 : -1, o = (r.w / 2 + 3.3) * s, x = p.x + p.tz * o, z = p.z - p.tx * o; if (nearJunc(x, z, 10)) continue; const e = nearRoad(x, z, 1, r); if (e && e.edge < 6) continue; if (r.id === 0 && s > 0 && seaSide(i)) { n++; continue; }
    const ry = Math.atan2(p.tx, p.tz); const b = new THREE.Mesh(new THREE.PlaneGeometry(11, 5.5), mats[n % 4]); b.position.set(x + p.tz * s * 2.4, 11.5, z - p.tx * s * 2.4); b.rotation.y = ry + (s > 0 ? PI : PI); scene.add(b); const b2 = b.clone(); b2.rotation.y += PI; b2.material = mats[(n + 1) % 4]; b2.position.x += p.tx * .3; b2.position.z += p.tz * .3; b.position.x -= p.tx * .1; b.position.z -= p.tz * .1; scene.add(b2);
    k.cyl(x, 0, z, .28, 9.2, '#44474a', { seg: 8 }); k.box(b.position.x + p.tx * .12, 8.4, b.position.z + p.tz * .12, 11.4, .3, .18, '#33363a', { ry }); addSolid({ x, z, w: .6, d: .6, h: 9 }); n++;
  }
  scene.add(k.mesh(MAT.lit));
}

// ---------- route finding ----------
function flowTo(node) { // Dijkstra from the goal; next[i] is the step to take from i
  const D = new Float64Array(NODES.length).fill(1e9), nx = new Int32Array(NODES.length).fill(-1), H = [[0, node.id]]; D[node.id] = 0;
  while (H.length) { const [d, i] = H[0], l = H.pop(); if (H.length) { H[0] = l; let k = 0; for (; ;) { let c = k * 2 + 1; if (c >= H.length) break; if (c + 1 < H.length && H[c + 1][0] < H[c][0]) c++; if (H[c][0] >= H[k][0]) break;[H[c], H[k]] = [H[k], H[c]]; k = c; } }
    if (d > D[i]) continue; const a = NODES[i]; for (const j of a.nb) { const b = NODES[j], e = d + Math.hypot(a.x - b.x, a.z - b.z); if (e < D[j]) { D[j] = e; nx[j] = i; H.push([e, j]); let k = H.length - 1; while (k) { const p = k - 1 >> 1; if (H[p][0] <= H[k][0]) break;[H[p], H[k]] = [H[k], H[p]]; k = p; } } } }
  return { D, nx };
}
// carry straight on along the road for d metres
function walkRoad(node, dx, dz, d) {
  const path = [node]; let a = node, L = 0; const seen = new Set([a.id]);
  while (L < d) { let b = null, bs = -.25; for (const j of a.nb) { if (seen.has(j)) continue; const q = NODES[j], l = Math.hypot(q.x - a.x, q.z - a.z) || 1, s = ((q.x - a.x) * dx + (q.z - a.z) * dz) / l - (q.r !== a.r ? .4 : 0); if (s > bs) { bs = s; b = q; } } if (!b) break; const l = Math.hypot(b.x - a.x, b.z - a.z) || 1; if (l > 2) { dx = lerp(dx, (b.x - a.x) / l, .6); dz = lerp(dz, (b.z - a.z) / l, .6); } L += l; seen.add(b.id); path.push(b); a = b; }
  return { path, len: L, end: a, dx, dz };
}

// roads drawn onto a copy for the minimap
const miniC = document.createElement('canvas'); miniC.width = MAP.w; miniC.height = MAP.h;
{ const g = miniC.getContext('2d'); g.fillStyle = '#12303d'; g.fillRect(0, 0, MAP.w, MAP.h); g.drawImage(mapC, 0, 0); g.globalCompositeOperation = 'source-over'; g.lineCap = g.lineJoin = 'round'; for (const pass of [0, 1]) for (const r of ROADS) { g.beginPath(); r.S.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](mx(p.x), mz(p.z))); g.strokeStyle = pass ? '#e9e9e6' : '#55585a'; g.lineWidth = r.w / 2 + (pass ? 0 : 3); g.stroke(); } }
