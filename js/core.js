// Shared helpers, renderer, sky, sea, post-processing, geometry kit, particles
THREE.ColorManagement.legacyMode = false;
const V3 = THREE.Vector3, TAU = Math.PI * 2, PI = Math.PI;
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); };
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
const wrapA = a => { a = (a + PI) % TAU; if (a < 0) a += TAU; return a - PI; };
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
let rSrc = rng(1924); const R = () => rSrc();
// build something with its own random numbers, then skip n draws of the city's, so the rest of the city keeps its layout
function ownRandom(seed, n, fn) { const k = rSrc; rSrc = rng(seed); fn(); rSrc = k; for (let i = 0; i < n; i++) R(); }
const pick = (a, r = Math.random) => a[Math.floor(r() * a.length)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const isTouch = matchMedia('(pointer: coarse)').matches;

// ---------- renderer ----------
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('view'), antialias: false, powerPreference: 'high-performance' });
// integrated and phone GPUs get a lighter path: no MSAA (edge filter instead), smaller shadows, shorter draw distance
const GPU = (() => { const g = renderer.getContext(), e = g.getExtension('WEBGL_debug_renderer_info'); return e ? String(g.getParameter(e.UNMASKED_RENDERER_WEBGL)) : ''; })();
const LOW = isTouch || /Intel|UHD|Iris|Mali|Adreno|PowerVR|SwiftShader|Basic Render/i.test(GPU) && !/Arc/i.test(GPU);
renderer.shadowMap.enabled = true; renderer.shadowMap.autoUpdate = false;
renderer.shadowMap.type = LOW ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(62, 1, 0.3, 5200);
scene.fog = new THREE.FogExp2(0xffffff, 0.0008);

const U = { // uniforms shared by every custom material
  time: { value: 0 }, night: { value: 0 }, wet: { value: 0 }, sun: { value: new V3(0, 1, 0) },
  top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunCol: { value: new THREE.Color() },
  storm: { value: 0 }, fogD: { value: .0008 }, envG: { value: 0 }, sunW: { value: new V3(0, 1, 0) }
};

const NOISE = `
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+1.),f.x),f.y);}
float fb2(vec2 p){return vn(p)*.62+vn(p*2.6+9.)*.38;}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+17.;a*=.5;}return s;}`;

// ---------- painted textures ----------
const artImg = {}, artReady = Promise.all(Object.keys(ART).map(n => new Promise(ok => { const i = artImg[n] = new Image(); i.onload = i.onerror = ok; i.src = ART[n]; })));
// Textures pick their sharper sizes a little sooner, so far-away walls, signs and cars keep their detail
{ const g = renderer.getContext(), ss = g.shaderSource.bind(g); g.shaderSource = (h, s) => ss(h, g.getShaderParameter(h, g.SHADER_TYPE) === g.FRAGMENT_SHADER ? s.replace('#define texture2D texture\n', '#define texture2D(S,P) texture(S,P,-.6)\n') : s); }
function artTex(n, o = {}) { const t = new THREE.Texture(artImg[n]); t.encoding = THREE.sRGBEncoding; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; Object.assign(t, o); artReady.then(() => t.needsUpdate = true); return t; }
const PAINT = { road: artTex('road'), pave: artTex('pave'), stone: artTex('stone') };

// ---------- sky ----------
const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { ...U, sA: { value: artTex('sunset', { wrapS: THREE.RepeatWrapping, wrapT: THREE.ClampToEdgeWrapping, generateMipmaps: false, minFilter: THREE.LinearFilter }) }, sB: { value: artTex('daysky', { wrapS: THREE.RepeatWrapping, wrapT: THREE.ClampToEdgeWrapping, generateMipmaps: false, minFilter: THREE.LinearFilter }) }, dayK: { value: 0 } },
  vertexShader: `varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}`,
  fragmentShader: `varying vec3 vD;uniform vec3 top,hor,sun,sunCol;uniform float time,night,storm,envG,dayK;uniform sampler2D sA,sB;${NOISE}
  void main(){vec3 d=normalize(vD);float y=max(d.y,0.);
    vec3 grd=mix(hor,top,pow(smoothstep(0.,.62,y),.62));vec2 su=vec2(atan(d.x,d.z)/3.14159265+time*.0006,min(.10+pow(y,.60)*1.12,1.));
    vec3 pa=mix(texture2D(sA,su).rgb,texture2D(sB,su).rgb,dayK);pa=mix(pa,top,smoothstep(.72,.98,y));float pl=dot(pa,vec3(.3,.6,.1));
    vec3 c=mix(mix(pa,hor*(.55+.6*pl),(1.-dayK)*(.62-.45*smoothstep(.1,.7,y)))*1.02,grd*(.55+pl*.9)+vec3(.05,.03,.09)*pl,night);c=mix(c,grd*(.6+.7*pl),storm*.92);c=mix(hor,c,smoothstep(-.01,.05,d.y));
    float s=max(dot(d,sun),0.);
    float up=smoothstep(-.12,.02,sun.y);
    c+=sunCol*(pow(s,5.)*.22+pow(s,40.)*.55)*(1.-storm)*up;
    c+=sunCol*smoothstep(.9990,.9996,s)*12.*(1.-storm)*up;
    vec3 md=normalize(vec3(.45,.5,.5));float m=dot(d,md);
    c+=night*(1.-storm)*(vec3(.9,.95,1.)*smoothstep(.9994,.9996,m)*2.5*(.75+.25*vn(d.xy*160.))+vec3(.10,.13,.2)*pow(max(m,0.),60.));
    {vec2 g=floor(d.xz/(d.y+.4)*120.);float st=step(.9978,h21(g));c+=st*vec3(1.,.9,.7)*night*(1.-storm)*smoothstep(.75,.35,pl)*smoothstep(.05,.3,d.y);}
    if(envG>.5)c=mix(c,vec3(.17,.15,.13)*dot(hor+top,vec3(.3)),smoothstep(.02,-.12,d.y));
    gl_FragColor=vec4(c,1.);}`
});
const sky = new THREE.Mesh(new THREE.SphereGeometry(10, 32, 24), skyMat);
sky.frustumCulled = false; sky.renderOrder = 80; scene.add(sky);
const envScene = new THREE.Scene(); envScene.add(new THREE.Mesh(sky.geometry, skyMat));
const pmrem = new THREE.PMREMGenerator(renderer);
let envRT = null;
function refreshEnv() { const o = envRT; U.envG.value = 1; envRT = pmrem.fromScene(envScene, 0, .1, 100); U.envG.value = 0; scene.environment = envRT.texture; if (o) o.dispose(); }

const sunL = new THREE.DirectionalLight(0xffffff, 1); sunL.castShadow = true;
sunL.shadow.mapSize.set(LOW ? 1536 : 2048, LOW ? 1536 : 2048); sunL.shadow.bias = -.0012; sunL.shadow.normalBias = .5;
{ const c = sunL.shadow.camera; const e = LOW ? 75 : 120; c.left = c.bottom = -e; c.right = c.top = e; c.near = 10; c.far = 620; }
const _wh = new THREE.Color(); const hemi = new THREE.HemisphereLight(0xffffff, 0x886644, .5);
scene.add(sunL, sunL.target, hemi);

const C = h => new THREE.Color(h);
const PAL = {
  day: { top: C('#3f78b0'), hor: C('#c9cdc8'), sun: C('#ffeccc') },
  gold: { top: C('#64829c'), hor: C('#f0b680'), sun: C('#ffaa62') },
  night: { top: C('#070b19'), hor: C('#2f2b38'), sun: C('#8fa6d8') },
  storm: { top: C('#38424c'), hor: C('#7b8790') }
};
const TOD = { h: 16.55, target: null, storm: 0, stormT: 0, lastEnv: -99, flash: 0 };
const _c = new THREE.Color();
function updateSky(dt, focus) {
  if (TOD.target != null) { let d = TOD.target - TOD.h; if (d < 0) d += 24; const st = Math.min(d, dt * 3.2); TOD.h += st; if (d <= st + 1e-4) TOD.target = null; }
  else TOD.h += dt / (TOD.h > 15.8 && TOD.h < 17.7 ? 260 : 55); // golden hour lingers
  TOD.h %= 24;
  TOD.storm = damp(TOD.storm, TOD.stormT, .6, dt);
  const a = (TOD.h - 6) / 12 * PI, sy = Math.sin(a) * .9, st = TOD.storm;
  U.sun.value.set(Math.cos(a) * .42, sy, 1.05).normalize();
  const dayF = sstep(.12, .5, sy), night = 1 - sstep(-.16, .08, sy);
  for (const k of ['top', 'hor']) {
    U[k].value.copy(PAL.gold[k]).lerp(PAL.day[k], dayF).lerp(PAL.night[k], night);
    _c.copy(PAL.storm[k]).multiplyScalar(1 - night * .86); U[k].value.lerp(_c, st * .92);
  }
  skyMat.uniforms.dayK.value = sstep(.3, .62, sy); U.sunCol.value.copy(PAL.gold.sun).lerp(PAL.day.sun, dayF);
  U.night.value = Math.max(night, st * .45); U.storm.value = st;
  TOD.flash = Math.max(0, TOD.flash - dt * 3);
  if (TOD.flash > 0) { U.hor.value.addScalar(TOD.flash * .8); U.top.value.addScalar(TOD.flash * .5); }
  scene.fog.color.copy(U.hor.value).lerp(U.top.value, .18);
  scene.fog.density = U.fogD.value = lerp(lerp(.00085, .0008, night), .0024, st);
  const L = U.sun.value;
  if (night > .75) { sunL.position.set(.45, .75, .5).normalize(); sunL.color.copy(PAL.night.sun); sunL.intensity = .55 * (night - .75) * 4 * (1 - st * .6); }
  else { sunL.position.set(L.x, Math.max(L.y, .14), L.z).normalize(); sunL.color.copy(U.sunCol.value); sunL.intensity = lerp(8.2, 3.3, dayF) * (1 - sstep(.0, .75, night)) * (1 - st * .8); }
  U.sunW.value.copy(sunL.position);
  const d = 300, snap = 240 / 2048 * 4;
  const fx = Math.round(focus.x / snap) * snap, fz = Math.round(focus.z / snap) * snap;
  sunL.target.position.set(fx, 0, fz); sunL.position.multiplyScalar(d).add(sunL.target.position);
  hemi.color.copy(U.top.value).lerp(U.hor.value, .72); { const g = (hemi.color.r + hemi.color.g + hemi.color.b) / 3; hemi.color.lerp(_wh.setRGB(g * lerp(1.16, 1.02, dayF), g, g * lerp(.80, .98, dayF)), lerp(.6, .3, night)); } hemi.groundColor.set('#8a7660').multiplyScalar(1 - night * .8);
  hemi.intensity = lerp(lerp(.72, .9, dayF), 1.9, night) + TOD.flash * 2;
  sky.position.copy(camera.position);
  if (Math.abs(TOD.h - TOD.lastEnv) > .22) { TOD.lastEnv = TOD.h; refreshEnv(); }
}
artReady.then(() => setTimeout(() => { TOD.lastEnv = -99; }, 50));

// ---------- post ----------
const FinalShader = {
  uniforms: { tDiffuse: { value: null }, blur: { value: 0 }, exp: { value: 1 }, hurt: { value: 0 }, dead: { value: 0 }, tAO: { value: null }, tB: { value: null }, bR: { value: new THREE.Vector4(0, 0, 0, 0) }, bS: { value: new THREE.Vector3(1, 1, 0) }, bG: { value: 0 }, sunC: { value: new THREE.Color() }, px: { value: new THREE.Vector2() }, time: U.time, tD: { value: null }, nf: { value: new THREE.Vector2() }, cR: { value: new V3() }, cU: { value: new V3() }, cF: { value: new V3() }, cY: { value: 0 }, sunD: U.sun, hzA: { value: new THREE.Color() }, hzB: { value: new THREE.Color() }, hz: { value: 0 } },
  vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader: `varying vec2 v;uniform sampler2D tDiffuse;uniform float blur,exp,hurt,time,dead;uniform vec2 px;uniform sampler2D tAO;uniform highp sampler2D tD;uniform vec3 sunC,cR,cU,cF,sunD,hzA,hzB;uniform vec2 nf;uniform float hz,cY,bG;uniform sampler2D tB;uniform vec4 bR;uniform vec3 bS;
  vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
  void main(){vec2 d=v-vec2(.5,.52);float r=dot(d,d);vec3 c=vec3(0.);
    if(blur>.01){float jt=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));for(int i=0;i<7;i++){float k=(float(i)+jt)/7.;vec2 o=d*blur*r*.34*k;c+=vec3(texture2D(tDiffuse,v-o*1.04).r,texture2D(tDiffuse,v-o).g,texture2D(tDiffuse,v-o*.96).b);}c/=7.;}
    else{c=texture2D(tDiffuse,v).rgb;
      if(px.x>0.){const vec3 L=vec3(.3,.6,.1);vec3 a=texture2D(tDiffuse,v+vec2(px.x,0.)).rgb,b=texture2D(tDiffuse,v-vec2(px.x,0.)).rgb,e=texture2D(tDiffuse,v+vec2(0.,px.y)).rgb,f=texture2D(tDiffuse,v-vec2(0.,px.y)).rgb;
        #define LM(q) sqrt(min(dot(q,L),1.))
        float l=LM(c),h=abs(LM(a)+LM(b)-2.*l),w=abs(LM(e)+LM(f)-2.*l),k=clamp((max(h,w)-.05)*3.,0.,.4);float zs=texture2D(tD,v).r;zs=zs*2.-1.;zs=2.*nf.x*nf.y/(nf.y+nf.x-zs*(nf.y-nf.x));vec3 s=clamp(c+(c*4.-a-b-e-f)*mix(.06,.42,smoothstep(10.,60.,zs)),min(c,min(min(a,b),min(e,f))),max(c,max(max(a,b),max(e,f))));c=mix(s,h>w?(a+b)*.5:(e+f)*.5,k);}}
    vec2 ap=1./vec2(textureSize(tAO,0));vec2 a4=(texture2D(tAO,v+ap*vec2(.5,1.)).rg+texture2D(tAO,v+ap*vec2(-1.,.5)).rg+texture2D(tAO,v+ap*vec2(-.5,-1.)).rg+texture2D(tAO,v+ap*vec2(1.,-.5)).rg)*.25;
    c*=mix(vec3(1.),vec3(.95,.97,1.)*a4.r,.92);
    {float zz=texture2D(tD,v).r;if(zz<.99999){zz=zz*2.-1.;float z=2.*nf.x*nf.y/(nf.y+nf.x-zz*(nf.y-nf.x));vec3 dr=cF+cR*(v.x*2.-1.)+cU*(v.y*2.-1.);float my=max(cY+dr.y*z*.5,0.);float ph=pow(max(dot(normalize(dr),sunD),0.),5.);float h=1.-exp2(-1.4427*max(z-70.,0.)*hz*(1.+ph*1.6)*exp2(-my*.0262));c=mix(c,mix(hzA,hzB,ph),h);}}
    if(bR.z>0.){vec2 q=(v-bR.xy)/bR.zw;if(q.x>0.&&q.y>0.&&q.x<1.&&q.y<1.){vec4 b=texture2D(tB,q*bS.xy);if(b.a>.003){float zz=texture2D(tD,v).r*2.-1.;float z=2.*nf.x*nf.y/(nf.y+nf.x-zz*(nf.y-nf.x));b*=step(bS.z,z);b.rgb*=mix(1.,a4.r,.12);c=c*(1.-b.a)+b.rgb+max(c-b.rgb*1.4,0.)*b.a*bG;}}}
    c+=sunC*a4.g;c=aces(c*exp*.94);
    float l=dot(c,vec3(.3,.6,.1));c=mix(vec3(l),c,mix(1.08,.12,dead));c=mix(c,vec3(dot(c,vec3(.3,.59,.11)))*vec3(1.04,1.,.95),.2*(1.-smoothstep(.0,.30,l)));c=mix(c,c*c*(3.-2.*c),.34);c*=mix(vec3(1.),vec3(1.04,1.,.94),l);
    c*=1.-r*.45;c=mix(c,c*vec3(1.3,.35,.3),hurt*r*3.);
    c=mix(c*12.92,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c));
    c+=(fract(sin(dot(v*937.+time,vec2(12.9,78.2)))*43758.5)-.5)/255.;
    gl_FragColor=vec4(c,1.);}`
};
// half-resolution ambient occlusion (r) and sun shafts (g), both from the depth buffer
const AOP = (() => {
  const rt = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false }), m = new THREE.ShaderMaterial({
    uniforms: { d: { value: null }, pI: { value: new THREE.Matrix4() }, P: { value: new THREE.Matrix4() }, sp: { value: new V3() }, asp: { value: 1 }, nf: { value: new THREE.Vector2() } }, depthTest: false, depthWrite: false,
    vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `varying vec2 v;uniform highp sampler2D d;uniform mat4 pI,P;uniform vec3 sp;uniform float asp;uniform vec2 nf;
    float lin(float z){z=z*2.-1.;return 2.*nf.x*nf.y/(nf.y+nf.x-z*(nf.y-nf.x));}
    vec3 vp(vec2 u,float z){float l=lin(z);return vec3((u*2.-1.)*vec2(pI[0][0],pI[1][1])*l,-l);}
    void main(){float z=texture2D(d,v).r;float ig=fract(52.9829*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));float ao=1.;
      if(z<.99999){vec3 p=vp(v,z);vec3 n=normalize(cross(dFdx(p),dFdy(p)));if(p.z>-160.){
        float occ=0.;float rad=mix(1.1,2.6,clamp(-p.z/60.,0.,1.));float sr=clamp(rad*P[1][1]*.5/-p.z,.004,.16);
        for(int i=0;i<${LOW ? 5 : 9};i++){float k=(float(i)+ig)/${LOW ? 5 : 9}.;float a=float(i)*2.4+ig*6.283;vec2 u=v+vec2(cos(a)/asp,sin(a))*sr*(.12+k);vec3 q=vp(u,texture2D(d,u).r)-p;float l=length(q)+.001;occ+=max(dot(q/l,n)-.12-.004*-p.z/l*.2,0.)*smoothstep(rad*2.2,rad*.4,l);}
        ao=clamp(1.-occ/${LOW ? 5 : 9}.*3.1,0.,1.);ao=mix(ao,1.,smoothstep(90.,160.,-p.z));}}
      float g=0.;if(sp.z>0.){vec2 dl=(sp.xy-v)/8.;for(int i=0;i<8;i++){vec2 u=v+dl*(float(i)+ig);g+=step(.99999,texture2D(d,clamp(u,0.,1.)).r)*(1.-float(7-i)/10.);}vec2 w=(v-sp.xy)*vec2(asp,1.);g*=sp.z*.068*exp(-dot(w,w)*2.4);}
      gl_FragColor=vec4(ao,g,0.,1.);}`
  }), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m), sc = new THREE.Scene(), oc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); q.frustumCulled = false; sc.add(q); const t = new V3();
  return { rt, on: true, render() {
    const u = m.uniforms; u.d.value = composer.readBuffer.depthTexture; finalPass.uniforms.tD.value = u.d.value; finalPass.uniforms.nf.value.set(camera.near, camera.far); { const f = finalPass.uniforms, e = camera.matrixWorld.elements, p = camera.projectionMatrixInverse.elements, n = U.night.value; f.cR.value.set(e[0], e[1], e[2]).multiplyScalar(p[0]); f.cU.value.set(e[4], e[5], e[6]).multiplyScalar(p[5]); f.cF.value.set(-e[8], -e[9], -e[10]); f.cY.value = e[13]; f.hzA.value.copy(U.hor.value).multiplyScalar(.78); f.hzB.value.copy(U.sunCol.value).lerp(U.hor.value, .35 + n * .65).multiplyScalar(1.25 - n * .45); f.hz.value = lerp(lerp(.0021, .0008, skyMat.uniforms.dayK.value), .0010, n) * (1 + U.storm.value); }
    camera.getWorldDirection(t); const f = t.dot(U.sun.value); t.copy(U.sun.value).multiplyScalar(1000).add(camera.position).project(camera); u.sp.value.set(t.x * .5 + .5, t.y * .5 + .5, f > .15 && !calm ? sstep(.15, .7, f) * sstep(-.06, .04, U.sun.value.y) * (1 - U.storm.value) : 0);
    finalPass.uniforms.sunC.value.copy(U.sunCol.value).multiplyScalar(.9); renderer.setRenderTarget(rt); renderer.render(sc, oc); renderer.setRenderTarget(null); } };
})();
// The bike and rider are drawn a second time at the screen's full sharpness with smoothed edges, into a small picture that
// the last pass lays over the lighter world picture. Keeps them crisp on phones and laptops without slowing the whole city.
const SHARP = { on: LOW, rt: null, cam: new THREE.PerspectiveCamera(), out: 1, N: 384, max: 960, t: new V3(), render() {
  const f = finalPass.uniforms; f.bR.value.z = 0; camera.layers.enable(1); if (!this.on || typeof bike === 'undefined') return; const who = game.on ? sharpOn() : [bike, .82, 1.62]; if (!who || cam.mode === 2 && game.on || !who[0].visible) return; const [ob, up, or] = who;
  if (!this.rt) { this.rt = new THREE.WebGLRenderTarget(this.N, this.N, { type: THREE.HalfFloatType, samples: 4 }); this.rt.texture.generateMipmaps = false; f.tB.value = this.rt.texture; this.cam.layers.set(1); for (const l of [sunL, hemi, headLight]) l.layers.enable(1); bike.traverse(o => { if (!(o.layers.mask & 2)) o.layers.enable(1); }); }
  const t = this.t.set(0, up, 0).applyQuaternion(ob.quaternion).add(ob.position), W = renderer.domElement.width, H = renderer.domElement.height, d = t.distanceTo(camera.position); if (d < or + .13) return; t.project(camera); if (t.z > 1) return;
  const r = or / Math.sqrt(d * d - or * or), hy = r * camera.projectionMatrix.elements[5] * .5 * H, hx = hy, px = (t.x * .5 + .5) * W, py = (.5 - t.y * .5) * H, x0 = clamp(Math.floor(px - hx), 0, W), x1 = clamp(Math.ceil(px + hx), 0, W), y0 = clamp(Math.floor(py - hy), 0, H), y1 = clamp(Math.ceil(py + hy), 0, H), w = x1 - x0, h = y1 - y0; if (w < 8 || h < 8) return;
  { const q = Math.min(this.max, Math.ceil(Math.max(w, h) / 192) * 192); if (q > this.N || q < this.N * .55) { this.N = q; this.rt.setSize(q, q); } } // only as big as the bike is on screen
  const k = Math.min(1, this.N / Math.max(w, h)), vw = Math.floor(w * k), vh = Math.floor(h * k), c = this.cam, E1 = camera.projectionMatrix.elements; c.matrixWorldInverse.copy(camera.matrixWorldInverse); c.matrixWorld.copy(camera.matrixWorld); c.matrixAutoUpdate = false; c.matrixWorldAutoUpdate = false; c.position.copy(camera.position); c.near = camera.near; c.far = camera.far;
  // squeeze the main view's projection down to just this rectangle
  const sx = W / w, sy = H / h, ox = -((x0 + x1) / W - 1) * sx, oy = ((y0 + y1) / H - 1) * sy, m = c.projectionMatrix.copy(camera.projectionMatrix).elements; for (let i = 0; i < 4; i++) { m[i * 4] = E1[i * 4] * sx + E1[i * 4 + 3] * ox; m[i * 4 + 1] = E1[i * 4 + 1] * sy + E1[i * 4 + 3] * oy; } c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
  const a = renderer.getClearAlpha(), au = scene.matrixWorldAutoUpdate, bg = scene.background; scene.matrixWorldAutoUpdate = false; scene.background = null; this.rt.viewport.set(0, 0, vw, vh); this.rt.scissor.set(0, 0, vw, vh); this.rt.scissorTest = true; renderer.setRenderTarget(this.rt); if (!this.ok) { const g = renderer.getContext(); if (g.checkFramebufferStatus(g.FRAMEBUFFER) !== g.FRAMEBUFFER_COMPLETE) { this.on = false; renderer.setRenderTarget(null); scene.matrixWorldAutoUpdate = au; scene.background = bg; return; } this.ok = true; } renderer.setClearAlpha(0); renderer.clear(); const ac = renderer.autoClear; renderer.autoClear = false; renderer.render(scene, c); renderer.autoClear = ac; renderer.setClearAlpha(a); renderer.setRenderTarget(null); scene.matrixWorldAutoUpdate = au; scene.background = bg;
  f.bR.value.set(x0 / W, 1 - y1 / H, w / W, h / H); f.bS.value.set(vw / this.N, vh / this.N, Math.max(.3, d - or + .12)); f.bG.value = E.nitro ? 1 : 0; camera.layers.disable(1); } };
class SharpPass extends THREE.Pass { constructor() { super(); this.needsSwap = false; } render() { SHARP.render(); } }
class AOPass extends THREE.Pass { constructor() { super(); this.needsSwap = false; } setSize(w, h) { AOP.rt.setSize(Math.ceil(w / (LOW ? 3 : 2)), Math.ceil(h / (LOW ? 3 : 2))); } render() { AOP.render(); } }
let gfx = 0; try { gfx = +localStorage.getItem('mumbai-gfx') || 0; } catch { } // 0 auto, 1 smooth, 2 sharp
let composer, bloom, finalPass, quality = gfx === 1 ? .7 : 1;
{
  const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: LOW ? 0 : 4 });
  composer = new THREE.EffectComposer(renderer, rt);
  for (const t of [composer.renderTarget1, composer.renderTarget2]) { t.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType); }
  composer.addPass(new THREE.RenderPass(scene, camera)); composer.addPass(new AOPass());
  bloom = new THREE.UnrealBloomPass(new THREE.Vector2(256, 256), .42, .55, 1.0); { const s = bloom.setSize.bind(bloom); bloom.setSize = (w, h) => s(w / (LOW ? 4 : 2), h / (LOW ? 4 : 2)); } composer.addPass(bloom);
  composer.addPass(new SharpPass()); finalPass = new THREE.ShaderPass(FinalShader); composer.addPass(finalPass); finalPass.uniforms.tAO.value = AOP.rt.texture;
}
function resize() {
  const el = document.getElementById('game'), w = el.clientWidth || 1, h = el.clientHeight || 1;
  const pr = Math.min(devicePixelRatio || 1, isTouch ? 2 : LOW ? 1 : 1.6, gfx === 2 ? 9 : Math.sqrt((LOW ? isTouch ? 1.45e6 : 1.05e6 : 3.6e6) / (innerWidth * innerHeight))) * quality;
  const out = SHARP.out = LOW ? Math.max(pr, Math.min(devicePixelRatio || 1, 2, Math.sqrt(2.3e6 / (w * h)))) : pr; renderer.setPixelRatio(out); renderer.setSize(w, h, false);
  composer.setPixelRatio(1); composer.setSize(Math.floor(w * pr), Math.floor(h * pr));
  finalPass.uniforms.px.value.set(LOW ? 1 / (w * pr) : 0, 1 / (h * pr)); camera.aspect = w / h; camera.updateProjectionMatrix();
}
addEventListener('resize', () => { resize(); if (typeof game !== 'undefined' && game.paused) composer.render(0); });

// ---------- lit material with night glow ----------
// glow: 0 none | 0..1 window that lights warm at night | >1 always-on light in its own colour
const BUMP = `vec3 bumpN(vec3 n,vec3 p,float h){vec3 dx=dFdx(p),dy=dFdy(p);float hx=dFdx(h),hy=dFdy(h);vec3 r1=cross(dy,n),r2=cross(n,dx);float dt=dot(dx,r1);vec3 g=sign(dt)*(hx*r1+hy*r2);return normalize(abs(dt)*n-g);}`;
// glow < 0 marks a matte part (tyres, cloth). det: 0 smooth, 1 weathered masonry
function litMat(o = {}, flood = 0, det = 0, anim = false) {
  const m = new THREE.MeshStandardMaterial(Object.assign({ vertexColors: true, roughness: .82, metalness: 0 }, o));
  m.onBeforeCompile = s => {
    s.uniforms.night = U.night; s.uniforms.uFlood = { value: flood }; s.uniforms.uDet = { value: det }; s.uniforms.stn = { value: PAINT.stone }; s.uniforms.time = U.time;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float glow;varying float vGl;varying vec3 vWP;uniform float time;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      vGl=glow;
      #ifdef USE_INSTANCING
      #ifdef USE_INSTANCING_COLOR
      if(min(color.r,min(color.g,color.b))<.8)vColor.rgb=color.rgb;
      #endif
      ${anim ? `float ph=time*7.+instanceMatrix[3].x*.9+instanceMatrix[3].z*1.3;float sd=sign(position.x);
      if(position.y<.88){float a=sin(ph)*sd*.55*glStep;float k=.88-position.y;transformed.z+=sin(a)*k;transformed.y+=(1.-cos(a))*k;if(position.y<.46){float b=max(0.,-cos(ph)*sd)*.55*glStep;transformed.z-=sin(b)*(.46-position.y);transformed.y+=(1.-cos(b))*(.46-position.y);}}
      else if(abs(position.x)>.185&&position.y<1.42){float a=-sin(ph)*sd*.45;float k=1.4-position.y;transformed.z+=sin(a)*k;}` : ''}
      vWP=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
      #else
      vWP=(modelMatrix*vec4(transformed,1.)).xyz;
      #endif`.replace(/glStep/g, 'step(-1.5,glow)'));
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform float night,uFlood,uDet;uniform sampler2D stn;varying float vGl;varying vec3 vWP;float gH;${NOISE}${BUMP}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      if(uDet>.5&&vGl<=0.){vec3 gn=abs(normalize(cross(dFdx(vWP),dFdy(vWP))));vec2 q=gn.y>.7?vWP.xz:vec2(gn.x>gn.z?vWP.z:vWP.x,vWP.y);vec3 st=texture2D(stn,q/5.2).rgb;gH=st.g*.09*(1.-smoothstep(25.,70.,length(vViewPosition)));diffuseColor.rgb*=st*1.5;}`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nif(vGl<0.)roughnessFactor=.92;').replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nif(vGl<0.)metalnessFactor=0.;')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nif(uDet>.5&&vGl<=0.)normal=bumpN(normal,-vViewPosition,gH);')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      if(vGl>1.) totalEmissiveRadiance+=diffuseColor.rgb*(vGl-1.)*(.35+night*1.6);
      else if(vGl>0.) totalEmissiveRadiance+=vec3(1.,.62,.28)*vGl*night*1.2;
      totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.72,.45)*uFlood*night*(.06+.5*exp(-max(vWP.y,0.)/20.));`);
  };
  m.customProgramCacheKey = () => 'lit' + anim;
  return m;
}
// average normals across edges flatter than the given angle, so panels catch light like pressed metal
function smoothN(g, deg = 40) {
  g = g.index ? g.toNonIndexed() : g; g.computeVertexNormals(); const P = g.attributes.position, N = g.attributes.normal, by = new Map(), cs = Math.cos(deg * PI / 180), src = N.array.slice();
  for (let i = 0; i < P.count; i++) { const k = `${Math.round(P.getX(i) * 500)},${Math.round(P.getY(i) * 500)},${Math.round(P.getZ(i) * 500)}`; by.has(k) ? by.get(k).push(i) : by.set(k, [i]); }
  for (const l of by.values()) for (const i of l) { let x = 0, y = 0, z = 0; const a = src[i * 3], b = src[i * 3 + 1], c = src[i * 3 + 2]; for (const j of l) { const d = src[j * 3], e = src[j * 3 + 1], f = src[j * 3 + 2]; if (a * d + b * e + c * f > cs) { x += d; y += e; z += f; } } const q = Math.hypot(x, y, z) || 1; N.setXYZ(i, x / q, y / q, z / q); }
  return g;
}

// ---------- geometry kit: many coloured parts merged in one mesh ----------
const GEO = {
  box: new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0).toNonIndexed(),
  half: new THREE.SphereGeometry(1, 20, 9, 0, TAU, 0, PI / 2).toNonIndexed(),
  ball: new THREE.SphereGeometry(1, 14, 10).toNonIndexed(),
  lo: new THREE.SphereGeometry(1, 8, 6).toNonIndexed(),
  oct: new THREE.IcosahedronGeometry(1, 0),
  ico: new THREE.IcosahedronGeometry(1, 1)
};
const cylCache = {};
const cylGeo = (rt, rb, seg) => cylCache[[rt, rb, seg]] ||= new THREE.CylinderGeometry(rt, rb, 1, seg).translate(0, .5, 0).toNonIndexed();
class Kit {
  constructor() { this.p = []; this.n = []; this.c = []; this.g = []; this.M = [new THREE.Matrix4()]; this.solids = []; }
  get top() { return this.M[this.M.length - 1]; }
  at(x, y, z, ry, fn, s = 1) {
    const m = new THREE.Matrix4().compose(new V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new V3(s, s, s));
    this.M.push(this.top.clone().multiply(m)); fn(this); this.M.pop(); return this;
  }
  put(geo, col, x, y, z, o = {}) {
    const s = o.s || [1, 1, 1]; if (this.lo && (o.s && Math.max(...s) < (o.glow > 1 ? .08 : .17))) return this;
    const m = new THREE.Matrix4().compose(new V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx || 0, o.ry || 0, o.rz || 0, 'YXZ')), new V3(...s)).premultiply(this.top);
    const nm = new THREE.Matrix3().getNormalMatrix(m), g = geo.index ? geo.toNonIndexed() : geo;
    const P = g.attributes.position, N = g.attributes.normal, v = new V3(), c = new THREE.Color(col), gl = o.glow || 0;
    if (!gl) c.multiplyScalar(.94 + R() * .1);
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i).applyMatrix4(m); this.p.push(v.x, v.y, v.z);
      v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); this.n.push(v.x, v.y, v.z);
      this.c.push(c.r, c.g, c.b); this.g.push(gl);
    }
    return this;
  }
  box(x, y, z, w, h, d, c, o = {}) { return this.put(GEO.box, c, x, y, z, { ...o, s: [w, h, d] }); }
  cyl(x, y, z, r, h, c, o = {}) { const rt = o.rt ?? 1; return this.put(cylGeo(rt, 1, this.lo ? Math.min(8, o.seg || 8) : o.seg || 14), c, x, y, z, { ...o, s: [r, h, o.rz2 || r] }); }
  dome(x, y, z, r, c, o = {}) { return this.put(GEO.half, c, x, y, z, { ...o, s: [r, r * (o.k || 1), r] }); }
  ball(x, y, z, r, c, o = {}) { return this.put(this.lo ? GEO.oct : o.lo ? GEO.lo : GEO.ball, c, x, y, z, { ...o, s: o.s || [r, r, r] }); }
  cone(x, y, z, r, h, c, o = {}) { return this.cyl(x, y, z, r, h, c, { ...o, rt: 0 }); }
  lathe(x, y, z, pts, c, o = {}) { return this.put(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), o.seg || 24, o.ps || 0, o.pl || TAU), c, x, y, z, o); }
  onion(x, y, z, r, h, c, o = {}) { return this.lathe(x, y, z, [[r * .8, 0], [r, h * .18], [r * 1.02, h * .3], [r * .85, h * .5], [r * .5, h * .7], [r * .18, h * .85], [.02, h]], c, { seg: 16, ...o }); }
  // wall in XY plane with ground arches; a = [{x,w,h,point}], holes = raised arched windows
  arch(x, y, z, W, H, D, arches, c, o = {}) {
    const s = new THREE.Shape(); s.moveTo(-W / 2, 0);
    const top = (q, ax, w, hs, pt) => { if (pt) { q.quadraticCurveTo(ax - w / 2, hs + w * .5, ax, hs + w * .8); q.quadraticCurveTo(ax + w / 2, hs + w * .5, ax + w / 2, hs); } else q.absarc(ax, hs, w / 2, PI, 0, true); };
    for (const a of arches) { s.lineTo(a.x - a.w / 2, 0); s.lineTo(a.x - a.w / 2, a.h); top(s, a.x, a.w, a.h, a.point); s.lineTo(a.x + a.w / 2, 0); }
    s.lineTo(W / 2, 0); s.lineTo(W / 2, H); s.lineTo(-W / 2, H); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: D, bevelEnabled: false, curveSegments: 8 }); g.translate(0, 0, -D / 2);
    return this.put(g, c, x, y, z, o);
  }
  gable(x, y, z, w, h, d, c, o = {}) { // triangular prism, ridge along z
    const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return this.put(g, c, x, y, z, o);
  }
  // grid of windows on the +z face at depth z
  wins(x0, x1, nx, y0, dy, ny, z, w, h, c = '#2b3440', o = {}) {
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const x = nx > 1 ? lerp(x0, x1, i / (nx - 1)) : (x0 + x1) / 2;
      this.box(x, y0 + j * dy, z, w, h, .3, c, { glow: R() < (o.lit ?? .75) ? .5 + R() * .5 : .04 });
      if (o.arch) this.cyl(x, y0 + j * dy + h, z - .15, w / 2, .3, c, { rx: PI / 2, seg: 10, glow: .5 });
    }
    return this;
  }
  beam(a, b, r, c, o = {}) {
    const A = new V3(...a), B = new V3(...b), d = B.clone().sub(A), L = d.length();
    const q = new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), d.normalize()), e = new THREE.Euler().setFromQuaternion(q, 'YXZ');
    return this.put(cylGeo(1, 1, o.seg || 6), c, ...a, { ...o, rx: e.x, ry: e.y, rz: e.z, s: [r, L, r] });
  }
  solid(x, z, w, d, h = 99, ry = 0, y0 = 0) {
    const p = new V3(x, 0, z).applyMatrix4(this.top), e = new THREE.Euler().setFromRotationMatrix(this.top, 'YXZ');
    this.solids.push({ x: p.x, z: p.z, w, d, h: h + p.y, ry: e.y + ry, y0: y0 + p.y }); return this;
  }
  geometry() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setAttribute('glow', new THREE.Float32BufferAttribute(this.g, 1)); return g;
  }
  mesh(mat) { const m = new THREE.Mesh(this.geometry(), mat); m.castShadow = m.receiveShadow = true; return m; }
}
// instanced, instanced+tinted and plain meshes must not share a material: three.js would swap programs per draw
const MAT = { fast: litMat(), kerb: litMat({ roughness: .95 }, 0, 1), tint: litMat(), shinyI: litMat({ roughness: .2, metalness: .3 }), shinyT: litMat({ roughness: .17, metalness: .35 }), lit: litMat({ side: THREE.DoubleSide }), stone: litMat({ side: THREE.DoubleSide }, 1, 1), walk: litMat({ roughness: .85 }, 0, 0, true), gold: litMat({ roughness: .28, metalness: .75 }, 1.1), shiny: litMat({ roughness: .3, metalness: .35 }) };

// static instances split into map cells, so off-screen and distant ones cost nothing
const CHUNKS = [];
function chunked(items, geo, mat, place, max, cell = 170, attrs, min = 0) {
  const by = new Map(); for (const p of items) { const k = Math.floor(p[0] / cell) + ',' + Math.floor(p[2] / cell); by.has(k) ? by.get(k).push(p) : by.set(k, [p]); }
  geo.computeBoundingSphere(); const gr = geo.boundingSphere.radius + geo.boundingSphere.center.length();
  for (const l of by.values()) {
    const g = new THREE.BufferGeometry(); for (const a in geo.attributes) g.setAttribute(a, geo.attributes[a]); g.setIndex(geo.index); const m = new THREE.InstancedMesh(g, mat, l.length); m.castShadow = m.receiveShadow = true;
    const b = new THREE.Box3(), M = new THREE.Matrix4(), q = new V3(); let sc = 1; l.forEach((p, i) => { place(m, i, p); m.getMatrixAt(i, M); b.expandByPoint(q.setFromMatrixPosition(M)); sc = Math.max(sc, M.getMaxScaleOnAxis()); }); attrs?.(g, l);
    const s = new THREE.Sphere(); b.getBoundingSphere(s); s.radius += gr * sc; g.boundingSphere = s; m.frustumCulled = true; scene.add(m); CHUNKS.push({ m, s, min: min > 0 ? min : -1e9, max: LOW && !min ? max * (max < 400 ? .58 : .7) : max });
  }
}
let chunkN = 0; function cullChunks() { if (chunkN++ % 6) return; const p = camera.position; for (const c of CHUNKS) { const d = Math.hypot(c.s.center.x - p.x, c.s.center.z - p.z); const e = d - c.s.radius; c.m.visible = e < c.max && !(e < c.min); c.m.renderOrder = 1 + Math.min(60, Math.floor(d / 40)); } }

function inst(geo, mat, n, shadow = true) {
  const m = new THREE.InstancedMesh(geo, mat, n); m.frustumCulled = false; m.castShadow = shadow; m.receiveShadow = true;
  m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); return m;
}
// moving crowds and traffic: full model near the camera, light model far away, nothing behind it
const _fp = new V3(), _fd = new V3();
class Fleet {
  constructor(hi, lo, mat, n, near, tint) { this.near = near; this.a = inst(hi, mat, n); this.b = inst(lo, mat, n, false); scene.add(this.a, this.b); if (tint) for (const m of [this.a, this.b]) m.setColorAt(0, _c.set('#fff')); this.na = this.nb = 0; }
  begin() { this.na = this.nb = 0; camera.getWorldDirection(_fd); }
  add(col, x, y, z, ry, s, rx) { _fp.set(x, y, z).sub(camera.position); const d = _fp.length(); if (d > 24 && _fp.dot(_fd) < d * .3 || d > 520) return; const m = d < this.near ? this.a : this.b, i = d < this.near ? this.na++ : this.nb++; setI(m, i, x, y, z, ry, s, rx); if (col) m.setColorAt(i, col); }
  end() { for (const [m, n] of [[this.a, this.na], [this.b, this.nb]]) { m.count = n; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; } }
}
const _o = new THREE.Object3D(); _o.rotation.order = 'YXZ';
function setI(m, i, x, y, z, ry = 0, s = 1, rx = 0, rz = 0) {
  _o.position.set(x, y, z); _o.rotation.set(rx, ry, rz); Array.isArray(s) ? _o.scale.set(...s) : _o.scale.setScalar(s); _o.updateMatrix(); m.setMatrixAt(i, _o.matrix);
}
function textTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; return t; }

// ---------- particles ----------
class Particles {
  constructor(n, additive) {
    this.n = n; this.i = 0; this.pos = new Float32Array(n * 3).fill(-999); this.col = new Float32Array(n * 3); this.siz = new Float32Array(n); this.alp = new Float32Array(n);
    this.vel = new Float32Array(n * 3); this.life = new Float32Array(n); this.max = new Float32Array(n).fill(1); this.grav = new Float32Array(n); this.drag = new Float32Array(n); this.s0 = new Float32Array(n); this.grow = new Float32Array(n);
    const g = this.geo = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); g.setAttribute('col', new THREE.BufferAttribute(this.col, 3)); g.setAttribute('siz', new THREE.BufferAttribute(this.siz, 1)); g.setAttribute('alp', new THREE.BufferAttribute(this.alp, 1));
    this.mesh = new THREE.Points(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, uniforms: { sc: { value: 500 } },
      vertexShader: `attribute vec3 col;attribute float siz,alp;varying vec3 c;varying float a;uniform float sc;void main(){c=col;a=alp;vec4 p=modelViewMatrix*vec4(position,1.);gl_PointSize=min(siz*sc/max(-p.z,.1),220.);gl_Position=projectionMatrix*p;}`,
      fragmentShader: `varying vec3 c;varying float a;void main(){float r=length(gl_PointCoord-.5)*2.;float k=smoothstep(1.,${additive ? '.0' : '.35'},r)*a;if(k<.01)discard;gl_FragColor=vec4(c,k);}`
    }));
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 5; scene.add(this.mesh); this.k = additive ? 2.5 : 1;
  }
  emit(x, y, z, vx, vy, vz, color, size, life, grav = 0, drag = 0, grow = 0) {
    const i = this.i = (this.i + 1) % this.n, j = i * 3; _c.set(color);
    this.pos[j] = x; this.pos[j + 1] = y; this.pos[j + 2] = z; this.vel[j] = vx; this.vel[j + 1] = vy; this.vel[j + 2] = vz;
    this.col[j] = _c.r * this.k; this.col[j + 1] = _c.g * this.k; this.col[j + 2] = _c.b * this.k;
    this.s0[i] = size; this.life[i] = this.max[i] = life; this.grav[i] = grav; this.drag[i] = drag; this.grow[i] = grow;
  }
  update(dt) {
    for (let i = 0; i < this.n; i++) {
      if (this.life[i] <= 0) continue; const j = i * 3; this.life[i] -= dt;
      if (this.life[i] <= 0) { this.alp[i] = 0; this.pos[j + 1] = -999; continue; }
      const k = Math.exp(-this.drag[i] * dt); this.vel[j] *= k; this.vel[j + 1] = this.vel[j + 1] * k - this.grav[i] * dt; this.vel[j + 2] *= k;
      for (let q = 0; q < 3; q++) this.pos[j + q] += this.vel[j + q] * dt;
      const t = this.life[i] / this.max[i]; this.alp[i] = Math.min(1, t * 1.6); this.siz[i] = this.s0[i] * (1 + this.grow[i] * (1 - t));
    }
    for (const a of ['position', 'col', 'siz', 'alp']) this.geo.attributes[a].needsUpdate = true;
    this.mesh.material.uniforms.sc.value = renderer.domElement.height * .9;
  }
}
const FX = { add: new Particles(LOW ? 2000 : 3500, true), dust: new Particles(1500, false) };
const HOLI = ['#ff2d78', '#ffc400', '#16b3a6', '#ff6a13', '#7a3cff', '#3ddc55'];
function burst(x, y, z, n, colors, sp, size, life, grav = 9, sys = FX.add) {
  for (let i = 0; i < n; i++) { const a = Math.random() * TAU, e = Math.acos(2 * Math.random() - 1), s = sp * (.5 + Math.random() * .5); sys.emit(x, y, z, Math.sin(e) * Math.cos(a) * s, Math.cos(e) * s, Math.sin(e) * Math.sin(a) * s, pick(colors), size, life * (.6 + Math.random() * .4), grav, 1.2); }
}
function firework(x, y, z) { const c = pick(HOLI); burst(x, y, z, 130, [c, '#fff2c0'], 34, 1.5, 2.2, 6); }
