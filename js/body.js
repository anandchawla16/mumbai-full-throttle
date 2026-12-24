// Real-shaped people: photo-textured bodies with walking joints. See js/people.js for the data.
const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
function bodyGeo(d) {
  const g = new THREE.BufferGeometry(), q = new Uint16Array(bytes(d.p).buffer), P = new Float32Array(q.length); for (let i = 0; i < q.length; i++) P[i] = d.lo[i % 3] + q[i] / 65535 * d.sz[i % 3];
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(bytes(d.n).buffer), 4, true)); g.setAttribute('aUv', new THREE.BufferAttribute(new Uint16Array(bytes(d.u).buffer), 4, true)); g.setAttribute('aS', new THREE.BufferAttribute(bytes(d.w), 1, true));
  if (d.j) g.setAttribute('aJ', new THREE.BufferAttribute(new Int8Array(bytes(d.j).buffer), 4, true)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(bytes(d.i).buffer), 1)); return g;
}
const PTEX = { people: artTex('people', { flipY: false }), rider: artTex('rider', { flipY: false }) };
// joints = [hip, knee, shoulder heights, shoulder depth]; tint = live colour for the re-colourable cloth, or null to use the crowd colour
function bodyMat(tex, joints, tint, o = {}) {
  const m = new THREE.MeshStandardMaterial(Object.assign({ roughness: .86, metalness: 0 }, o));
  m.onBeforeCompile = s => {
    s.uniforms.bt = { value: tex }; s.uniforms.time = U.time; s.uniforms.uY = { value: new THREE.Vector4(...(joints || [0, 0, 0, 0])) }; if (tint) s.uniforms.uT = { value: tint };
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute vec4 aUv;attribute float aS;varying vec4 vA;varying float vS;${joints ? 'attribute vec4 aJ;uniform vec4 uY;uniform float time;vec3 jp;void jt(float a,float y,float z){float c=cos(a),s=sin(a);vec2 d=jp.yz-vec2(y,z);jp.yz=vec2(d.x*c+d.y*s,d.y*c-d.x*s)+vec2(y,z);}' : ''}`)
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvA=aUv;vS=aS;' + (joints ? `
      #ifdef USE_INSTANCING
      float ph=time*7.+instanceMatrix[3].x*.9+instanceMatrix[3].z*1.3;
      #else
      float ph=0.;
      #endif
      float sd=sign(aJ.x),aK=-(.10+pow(max(0.,cos(ph+.25)*sd),1.3)*.95)*aJ.y,aL=(sin(ph)*.40*sd+.09)*abs(aJ.x),aA=-sin(ph)*aJ.z*.36;
      jp=position;jt(aK,uY.y,0.);jt(aL,uY.x,0.);jt(aA,uY.z,uY.w);vec3 jq=jp;jp=objectNormal;float at=aK+aL+aA;jt(at,0.,0.);objectNormal=jp;` : ''))
      .replace('#include <begin_vertex>', joints ? 'vec3 transformed=jq;' : '#include <begin_vertex>');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform sampler2D bt;varying vec4 vA;varying float vS;${tint ? 'uniform vec3 uT;' : ''}`)
      .replace('#include <color_fragment>', `vec4 bc=mix(texture2D(bt,vA.xy),texture2D(bt,vA.zw),smoothstep(.2,.8,vS));vec3 bT=vec3(1.);
      ${tint ? 'bT=uT;' : '#ifdef USE_COLOR\nbT=vColor;\n#endif'}
      diffuseColor.rgb=mix(bc.rgb,bc.rgb*bT*2.7,clamp(bc.a*2.-1.,0.,1.));`);
  };
  m.customProgramCacheKey = () => 'body' + !!joints + !!tint; return m;
}

// Vehicles: photo-textured shells from js/wheels.js. Photo alpha says what a surface is: 1 = paint that takes the car's colour, .6 = as photographed, .3 = glass
function wheelGeo(d) {
  const g = new THREE.BufferGeometry(), q = new Uint16Array(bytes(d.p).buffer), P = new Float32Array(q.length); for (let i = 0; i < q.length; i++) P[i] = d.lo[i % 3] + q[i] / 65535 * d.sz[i % 3];
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(bytes(d.n).buffer), 4, true)); g.setAttribute('aUv', new THREE.BufferAttribute(new Uint16Array(bytes(d.u).buffer), 2, true)); g.setAttribute('aS', new THREE.BufferAttribute(bytes(d.w), 1, true)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(bytes(d.i).buffer), 1)); return g;
}
// soft dark patch where something touches the ground
const blobGeo = new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2), blobMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -14, polygonOffsetUnits: -100, vertexShader: 'varying vec2 u;void main(){u=position.xz*2.;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;void main(){gl_FragColor=vec4(.015,.013,.012,.88*(1.-smoothstep(.42,1.,abs(u.x)))*(1.-smoothstep(.62,1.,abs(u.y))));}' });
const blobs = { m: inst(blobGeo, blobMat, 260, false), n: 0, begin() { this.n = 0; }, add(x, y, z, ry, w, l, rx = 0) { if (this.n < 260 && Math.hypot(x - camera.position.x, z - camera.position.z) < 95) setI(this.m, this.n++, x, y, z, ry, [w, 1, l], rx); }, end() { this.m.count = this.n; this.m.instanceMatrix.needsUpdate = true; } }; blobs.m.renderOrder = 3; scene.add(blobs.m);
const parkBlobs = (l, w, d) => chunked(l, blobGeo, blobMat, (m, i, p) => { setI(m, i, p[0], p[1] + .012, p[2], p[3], [w, 1, d]); m.castShadow = false; }, 120, 170);
PTEX.wheels = artTex('wheels', { flipY: false }); PTEX.props = artTex('props', { flipY: false });
function wheelMat(d, lit = 1, tex = PTEX.wheels, amb = .05) {
  const m = new THREE.MeshStandardMaterial({ roughness: .34, metalness: 0 });
  m.onBeforeCompile = s => {
    s.uniforms.bt = { value: tex }; s.uniforms.night = U.night; s.uniforms.lit = { value: lit }; s.uniforms.amb = { value: amb }; s.uniforms.lF = { value: new V3(d.l[0], d.l[1], d.l[2]) }; s.uniforms.lR = { value: new V3(d.l[3], d.l[4], d.l[5]) };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aUv;attribute float aS;varying vec2 vA;varying float vS;varying vec3 vO,vN0;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvA=aUv;vS=aS;vO=position;vN0=normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D bt;uniform vec3 lF,lR;uniform float night,lit,amb;varying vec2 vA;varying float vS;varying vec3 vO,vN0;float gGl;')
      .replace('#include <color_fragment>', `vec4 bc=texture2D(bt,vA);gGl=1.-smoothstep(.38,.52,bc.a);float pm=smoothstep(.72,.95,bc.a);
      #ifdef USE_COLOR
      diffuseColor.rgb=mix(bc.rgb,bc.rgb*vColor*2.7,pm);
      #else
      diffuseColor.rgb=mix(bc.rgb,bc.rgb*2.3,pm);
      #endif`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(mix(roughnessFactor,.93,vS),.1,gGl);')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      if(abs(vN0.z)>.25){vec3 l=vN0.z>0.?lF:lR;float d=length(vec2(abs(vO.x)-l.x,vO.y-l.y))/l.z,g=1.-smoothstep(.45,1.15,d);totalEmissiveRadiance+=(vN0.z>0.?vec3(1.,.9,.68)*3.2:vec3(1.,.05,.03)*1.6)*g*night*lit;}
      totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.72,.45)*night*amb;`);
  };
  m.customProgramCacheKey = () => 'wheels'; return m;
}
// same material with one extra glowing part, written as a line of shader code
function glowMat(d, line, amb, lit = 0) { const m = wheelMat(d, lit, PTEX.props, amb), base = m.onBeforeCompile; m.customProgramCacheKey = () => 'glow' + line; m.onBeforeCompile = s => { base(s); s.fragmentShader = s.fragmentShader.replace('totalEmissiveRadiance+=diffuseColor', line + '\ntotalEmissiveRadiance+=diffuseColor'); }; return m; }
