// Eyes that look and blink, a mouth that moves with the voice, and brows.
// The models came with painted faces. Everything here happens in the shader, in the space of the face as it was modeled
// (meters, front along +z), so nothing is added to the body and nothing can slip. Landmarks are read off tools/art/face.html.
import * as THREE from 'three';
import { patch } from './air.js';
// eye: center x (left and right are mirrored about cx), y, half width, half height; tilt of the outer corner
// paint: 0 leaves the eyes as they were painted, 2 gives the lid a plain color because the skin above it lies elsewhere in the picture
// mouth: y, half width, z of the lips' front; chin y; hinge y and z of the jaw; skin color of the lid; iris color
export const MARKS = {
  michael: { cx: 0, eye: [.0355, 1.6742, .0140, .0072], tilt: .02, mouth: [1.6005, .027, 0], chin: 1.545, hinge: [1.645, .03], size: .24, lid: '#c39378', color: '#5a3320' },
  vanessa: { cx: 0, eye: [.0322, 1.5470, .0145, .0076], tilt: .10, mouth: [1.4803, .023, .0008], chin: 1.44, hinge: [1.515, .0], size: .22, lid: '#b27d62', color: '#6a7466' },
  daniel: { cx: 0, eye: [.0322, .8825, .0145, .0088], tilt: .05, mouth: [.8238, .0215, .0026], chin: .792, hinge: [.85, -.008], size: .2, lid: '#cf9f86', color: '#6a5220' },
  keeper: { cx: 0, eye: [.0360, 1.6650, .0145, .0068], tilt: -.06, mouth: [1.5685, .027, .0112], chin: 1.505, hinge: [1.625, .0], size: .235, lid: '#a98a72', color: '#43342a' },
  renee: { cx: 0, eye: [.0360, 1.4452, .0120, .0060], tilt: .0, mouth: [1.3752, .029, .0012], chin: 1.332, hinge: [1.41, .0], size: .225, lid: '#ab8264', color: '#6f7f86' },
  joshua: { cx: .0004, eye: [.0334, 1.0518, .0150, .0074], tilt: .0, mouth: [.9955, .0255, .0004], chin: .958, hinge: [1.024, -.006], size: .215, lid: '#cf9f86', color: '#5e3c20', paint: 2 },
};
const V = `uniform mat4 fS, fI; uniform vec4 fMouth, fJawAt, fEyeA, fEyeB; uniform vec4 fMove; varying vec3 vFace; varying float vFront;
vec3 faceMove(vec3 p){ float x=p.x-fMouth.x; float w=fMouth.z; float front=smoothstep(fJawAt.y+.10*fJawAt.w,fJawAt.y+.42*fJawAt.w,p.z);
  float line=fMouth.y+fMouth.w*(1.0-min(1.0,(x*x)/(w*w)));
  float under=smoothstep(line+.012*fJawAt.w,line-.012*fJawAt.w,p.y)*smoothstep(fJawAt.z-.16*fJawAt.w,fJawAt.z+.02*fJawAt.w,p.y);
  float side=1.0-smoothstep(w*1.1,w*2.6,abs(x)); float jaw=under*mix(.0,1.0,front)*mix(.35,1.0,side);
  float a=fMove.x*.15*jaw; vec2 q=vec2(p.y-fJawAt.x,p.z-fJawAt.y); float c=cos(a),s=sin(a); p.y=fJawAt.x+q.x*c-q.y*s; p.z=fJawAt.y+q.y*c+q.x*s;
  float corner=exp(-pow((abs(x)-w)/(w*.55),2.0)-pow((p.y-fMouth.y)/(w*.6),2.0))*front; p.y+=corner*fMove.z*w*.26; p.x+=sign(x)*corner*fMove.z*w*.14;
  float up=exp(-pow(x/(w*1.2),2.0)-pow((p.y-fMouth.y-.02*fJawAt.w)/(.035*fJawAt.w),2.0))*front*(1.0-under); p.y+=up*fMove.x*.012*fJawAt.w;
  float br=exp(-pow((abs(p.x-fEyeB.x)-fEyeA.x)/(fEyeA.z*1.5),2.0)-pow((p.y-fEyeA.y-fEyeA.w*2.6)/(fEyeA.w*1.7),2.0))*front; p.y+=br*fMove.y*.035*fJawAt.w; return p; }`;
const F = `uniform vec4 fMouth, fJawAt, fEyeA, fEyeB, fLook; uniform vec4 fMove; uniform vec3 fLid, fIris; varying vec3 vFace; varying float vFront;
float fEl(vec2 q){ return dot(q,q); }`;
// painted over the color of the skin, before the light falls on it
const PAINT = `{ vec3 fp=vFace; vec2 eA=dFdx(fp.xy), eB=dFdy(fp.xy), uA=dFdx(vMapUv), uB=dFdy(vMapUv); float hh=fJawAt.w; float fz=smoothstep(fJawAt.y+.18*hh,fJawAt.y+.36*hh,fp.z)*step(.15,vFront);
  if(fz>0.0&&fp.y>fJawAt.z-.05*hh){ float mx=fp.x-fEyeB.x; float sd=sign(mx); vec2 e=vec2(abs(mx)-fEyeA.x,fp.y-fEyeA.y); e.y-=e.x*fEyeB.y; vec2 n=e/fEyeA.zw;
    float topL=pow(max(0.0,1.0-pow(abs(n.x*.98+.08),2.2)),.62), botL=-.86*pow(max(0.0,1.0-n.x*n.x),.8); float soft=.10;
    float open=1.0-fLook.z; float lidY=mix(botL+.04,topL,open); float in_=smoothstep(topL+soft,topL-soft,n.y)*smoothstep(botL-soft,botL+soft,n.y)*step(abs(n.x),1.0)*fz;
    if(in_>0.0){ vec2 g=vec2((fLook.x*sd)*.42,fLook.y*.30); float r=length(vec2(n.x*fEyeA.z-g.x*fEyeA.z,(n.y-.04)*fEyeA.w-g.y*fEyeA.w))/(fEyeB.z*fEyeA.w); float ang=atan(n.y-g.y,n.x-g.x);
      vec3 white=mix(vec3(.60,.55,.50),vec3(.80,.77,.72),smoothstep(1.0,.2,abs(n.x)))*mix(.52,1.0,smoothstep(topL,topL-.75,n.y));
      vec3 ir=fIris*(.55+.55*smoothstep(1.0,.25,r))*(.82+.28*sin(ang*23.0+sin(ang*7.0)*2.0)); ir=mix(ir,fIris*1.9,smoothstep(.2,-.7,n.y-g.y)*.45); ir=mix(ir,vec3(.015),smoothstep(.40,.33,r)); ir*=mix(1.0,.35,smoothstep(.80,1.0,r)); vec3 ey=mix(ir,white,smoothstep(.97,1.05,r)); ey*=mix(.42,1.0,smoothstep(topL+.02,topL-.42,n.y));
      if(fEyeB.w<.5) ey=diffuseColor.rgb; vec3 lid=fLid*(1.12+.10*n.y);
      // the lid has the skin that lies above the eye: the picture is looked up a little higher, whatever way it is laid on the face
      { float dt_=eA.x*eB.y-eA.y*eB.x; if(abs(dt_)>1e-12&&fLook.z>0.0&&fEyeB.w<1.5){ vec2 off=vec2(0.0,(1.95+.35*n.y-n.y)*fEyeA.w); vec2 st=vec2(off.x*eB.y-off.y*eB.x,eA.x*off.y-eA.y*off.x)/dt_; vec2 du=uA*st.x+uB*st.y; if(length(du)<.08) lid=mix(lid,texture2D(map,vMapUv+du).rgb,smoothstep(.15,.5,vFront)); } } float cl=smoothstep(lidY-.10,lidY+.06,n.y); vec3 c=mix(ey,lid,cl); c=mix(c,fLid*.16,smoothstep(.17,.03,abs(n.y-lidY))*.85); diffuseColor.rgb=mix(diffuseColor.rgb,c,in_); fGloss=in_*(1.0-cl)*min(1.0,fEyeB.w); vec2 hl=vec2(n.x*fEyeA.z-(g.x-.10*sd)*fEyeA.z,(n.y-g.y)*fEyeA.w-.34*fEyeB.z*fEyeA.w); fSpark=min(1.0,fEyeB.w)*in_*(1.0-cl)*smoothstep(.21,.12,length(hl)/(fEyeB.z*fEyeA.w)); }
    float w=fMouth.z, x=fp.x-fMouth.x, line=fMouth.y+fMouth.w*(1.0-min(1.0,x*x/(w*w))); float o=clamp(fMove.x,0.0,1.0); float half_=.013*hh*smoothstep(0.0,.25,o)*sqrt(max(0.0,1.0-pow(x/(w*mix(.92,.70,fMove.w)),2.0))); float mid_=line-half_*.42; float d=abs(fp.y-mid_); if(half_>0.0){ float m=smoothstep(half_*1.1,half_*.8,d)*fz; vec3 inn=mix(vec3(.05,.012,.012),vec3(.24,.06,.06),smoothstep(mid_+half_*.3,mid_-half_,fp.y)); inn=mix(inn,vec3(.62,.58,.52),smoothstep(mid_+half_*.30,mid_+half_*.55,fp.y)*smoothstep(w*.72,w*.5,abs(x))*.8); diffuseColor.rgb=mix(diffuseColor.rgb,inn,m); fGloss=max(fGloss,m*.35); } } }`;
// the skin round the mouth is made finer, or an opening mouth would show the triangles it is made of
function finer(g, S, box, passes = 3) {
  const names = Object.keys(g.attributes), A_ = names.map((n) => { const a = g.attributes[n], k = a.itemSize, out = []; for (let i = 0; i < a.count; i++) for (let c = 0; c < k; c++) out.push(a.getComponent(i, c)); return { n, k, out, a }; }); let ix = g.index ? [...g.index.array] : [...Array(g.attributes.position.count).keys()]; const P = A_.find((q) => q.n === 'position'), p = new THREE.Vector3();
  const near = (i, j) => { p.set((P.out[i * 3] + P.out[j * 3]) / 2, (P.out[i * 3 + 1] + P.out[j * 3 + 1]) / 2, (P.out[i * 3 + 2] + P.out[j * 3 + 2]) / 2).applyMatrix4(S); return Math.abs(p.x - box.x) < box.w && Math.abs(p.y - box.y) < box.h && p.z > box.z; };
  for (let n = 0; n < passes; n++) { const mid = new Map(), out = []; const cut = (i, j) => { const k = i < j ? i + ':' + j : j + ':' + i; if (mid.has(k)) return mid.get(k); let v = -1; if (near(i, j)) { v = P.out.length / 3; for (const q of A_) for (let c = 0; c < q.k; c++) q.out.push(/^skin/.test(q.n) ? q.out[i * q.k + c] : (q.out[i * q.k + c] + q.out[j * q.k + c]) / 2); } mid.set(k, v); return v; };
    for (let t = 0; t < ix.length; t += 3) { const [a, b, c] = [ix[t], ix[t + 1], ix[t + 2]], x = cut(a, b), y = cut(b, c), z = cut(c, a), m = (x >= 0) + (y >= 0) + (z >= 0); if (!m) out.push(a, b, c); else if (m === 3) out.push(a, x, z, x, b, y, z, y, c, x, y, z); else if (m === 1) { if (x >= 0) out.push(a, x, c, x, b, c); else if (y >= 0) out.push(a, b, y, a, y, c); else out.push(a, b, z, z, b, c); } else { if (x < 0) out.push(a, b, y, a, y, z, z, y, c); else if (y < 0) out.push(a, x, z, x, b, c, x, c, z); else out.push(x, b, y, a, x, y, a, y, c); } } ix = out; box = { ...box, w: box.w * .92, h: box.h * .72 }; }
  const r = g.clone(); for (const q of A_) { const T_ = q.a.array.constructor, m = q.a.normalized, d = new THREE.BufferAttribute(new T_(q.out.length), q.k, m); for (let i = 0; i < q.out.length / q.k; i++) for (let c = 0; c < q.k; c++) d.setComponent(i, c, q.out[i * q.k + c]); r.setAttribute(q.n, d); } r.setIndex(ix); return r;
}
export function faceOf(m) { return MARKS[m.name] || null; }
export class Face {
  constructor(body, id, marks = MARKS[id]) {
    this.b = body; this.on = !!marks; this.t = Math.random() * 9; this.next = 1.5 + Math.random() * 3; this.blink = 0; this.jaw = 0; this.g = [0, 0]; this.want = [0, 0]; this.mood = { smile: 0, brow: 0, wide: 0, tired: 0 }; this.now = { smile: 0, brow: 0 }; if (!marks) return; const k = marks, mesh = body.lod[0][0], sk = mesh.skeleton; const head = body.bones.Head, i = sk.bones.indexOf(head); this.head = head;
    const U = this.u = { fS: { value: new THREE.Matrix4() }, fI: { value: new THREE.Matrix4() }, fMouth: { value: new THREE.Vector4(k.cx, k.mouth[0], k.mouth[1], k.mouth[2] || 0) }, fJawAt: { value: new THREE.Vector4(k.hinge[0], k.hinge[1], k.chin, k.size) }, fEyeA: { value: new THREE.Vector4(...k.eye) }, fEyeB: { value: new THREE.Vector4(k.ecx ?? k.cx, k.tilt || 0, k.iris || 1.05, k.paint ?? 1) }, fLook: { value: new THREE.Vector4() }, fMove: { value: new THREE.Vector4() }, fLid: { value: new THREE.Color(k.lid) }, fIris: { value: new THREE.Color(k.color) } };
    // from the numbers in the file to the face as it was modeled
    U.fS.value.copy(body.m.rest.Head.world || restWorld(body.m, 'Head')).multiply(sk.boneInverses[i]).multiply(mesh.bindMatrix); U.fI.value.copy(U.fS.value).invert();
    { const lo = body.lod[0][0], g = lo.geometry; if (!g.userData.finer) g.userData.finer = finer(g, U.fS.value, { x: k.cx, y: k.mouth[0], w: k.mouth[1] * 1.7, h: k.size * .16, z: k.hinge[1] + .12 * k.size }); lo.geometry = g.userData.finer; }
    const mat = this.mat = body.mats[0].clone(); mat.userData = { ...body.mats[0].userData, patches: [...(body.mats[0].userData.patches || [])] }; patch(mat, (s) => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + V).replace('#include <begin_vertex>', '#include <begin_vertex>\n{ vec3 q=(fS*vec4(position,1.0)).xyz; vFace=q; vFront=normalize(mat3(fS)*normal).z; if(q.y>fJawAt.z-fJawAt.w*.3){ vec3 d=faceMove(q)-q; transformed+=mat3(fI)*d; } }'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + F).replace('#include <map_fragment>', 'float fGloss=0.0,fSpark=0.0;\n#include <map_fragment>\n' + PAINT).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.16,fGloss);').replace('#include <opaque_fragment>', 'outgoingLight+=vec3(1.0,.96,.88)*fSpark*(.35+.65*clamp(dot(outgoingLight,vec3(3.0)),0.0,1.0));\n#include <opaque_fragment>'); }, 'face');
    for (const l of body.lod) for (const o of l) if (o.material === body.mats[0]) o.material = mat;
  }
  feel(o) { Object.assign(this.mood, o); }
  // jaw 0 to 1 (the skin around these painted lips stretches well only a good half of the way, so the widest is held back); look: a point in the world, or nothing
  update(dt, { jaw = 0, look = null } = {}) {
    if (!this.on) return; this.t += dt; const U = this.u, k = Math.min(1, dt * 22); this.jaw += (jaw - this.jaw) * k; if (this.t > this.next) { this.blink = 1; this.t = 0; this.next = (Math.random() < .14 ? .28 : 2 + Math.random() * 4) * (1 - .3 * this.mood.tired); if (!look) this.want = Math.random() < .6 ? [0, 0] : [(Math.random() - .5) * 1.2, (Math.random() - .5) * .5]; } if (this.blink > 0) this.blink = Math.max(0, this.blink - dt * 6.5);
    if (look) { this.head.updateWorldMatrix(true, false); A.setFromMatrixPosition(this.head.matrixWorld); B.copy(look).sub(A); M.extractRotation(this.head.matrixWorld).multiply(R0.extractRotation(this.rest || (this.rest = restWorld(this.b.m, 'Head'))).invert()).invert(); B.applyMatrix4(M).normalize(); this.want = [THREE.MathUtils.clamp(B.x * 1.7, -1, 1), THREE.MathUtils.clamp(B.y * 1.8, -1, 1)]; if (B.z < .1) this.want = [0, 0]; }
    const e = Math.min(1, dt * 26); this.g[0] += (this.want[0] - this.g[0]) * e; this.g[1] += (this.want[1] - this.g[1]) * e; for (const n of ['smile', 'brow']) this.now[n] += (this.mood[n] - this.now[n]) * Math.min(1, dt * 5); const b = this.blink > 0 ? Math.sin(Math.min(1, this.blink) * Math.PI) ** .7 : 0; U.fLook.value.set(this.g[0], this.g[1], Math.min(1, Math.max(b, this.mood.tired * .45 - this.mood.wide * .2 + this.now.smile * .12)), 0); U.fMove.value.set(this.jaw * (1 - .4 * this.jaw), this.now.brow + this.jaw * .25, this.now.smile, .5 + .5 * Math.sin(this.t * 7) * this.jaw);
  }
}
const A = new THREE.Vector3(), B = new THREE.Vector3(), M = new THREE.Matrix4(), R0 = new THREE.Matrix4();
function restWorld(m, n) { const o = m.scene.getObjectByName(n); m.scene.updateMatrixWorld(true); return o.matrixWorld.clone(); }
