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
      float sd=sign(aJ.x),aK=-max(0.,-cos(ph)*sd)*.8*aJ.y,aL=sin(ph)*aJ.x*.42,aA=-sin(ph)*aJ.z*.42;
      jp=position;jt(aK,uY.y,0.);jt(aL,uY.x,0.);jt(aA,uY.z,uY.w);vec3 jq=jp;jp=objectNormal;float at=aK+aL+aA;jt(at,0.,0.);objectNormal=jp;` : ''))
      .replace('#include <begin_vertex>', joints ? 'vec3 transformed=jq;' : '#include <begin_vertex>');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform sampler2D bt;varying vec4 vA;varying float vS;${tint ? 'uniform vec3 uT;' : ''}`)
      .replace('#include <color_fragment>', `vec4 bc=mix(texture2D(bt,vA.xy),texture2D(bt,vA.zw),smoothstep(.2,.8,vS));vec3 bT=vec3(1.);
      ${tint ? 'bT=uT;' : '#ifdef USE_COLOR\nbT=vColor;\n#endif'}
      diffuseColor.rgb=mix(bc.rgb,bc.rgb*bT*2.7,clamp(bc.a*2.-1.,0.,1.));`);
  };
  m.customProgramCacheKey = () => 'body' + !!joints + !!tint; return m;
}
