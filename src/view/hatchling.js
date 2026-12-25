// The five eggs and who was in them. A hatchling has no skeleton: neck, wings, tail and legs are bent in the shader.
import * as THREE from 'three';
import { patch } from './air.js';
import { warmEdge } from './people.js';
import { groundAt } from '../sim/world.js';
import { learnedBefore } from '../sim/sim.js';
import { fbm2 } from '../core/math.js';
const V = new THREE.Vector3(), W = new THREE.Vector3(), TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), near = (a, b, k) => a + (b - a) * Math.min(1, k), wrap = (a) => { while (a > Math.PI) a -= TAU; while (a < -Math.PI) a += TAU; return a; };
// who loves whom, how tall, how they fly, and the color of the light in the egg
export const NESTLING = {
  speedy: { of: 'joshua', gift: 'gale', tall: .98, beat: 9, glow: [.5, 1.9, .5], shell: ['#1d5a34', '#7fce6a', '#d8c878'] },
  ember: { of: 'daniel', gift: 'greatFlame', tall: .8, beat: 8, glow: [2.6, .9, .25], shell: ['#6a1a14', '#e0632c', '#f0c060'] },
  frosty: { of: 'vanessa', gift: 'greatFreeze', tall: .92, beat: 7, glow: [.5, 1.3, 2.4], shell: ['#1e4a74', '#8cd0ea', '#e8f2f6'] },
  samson: { of: 'michael', gift: 'mightyPush', tall: .95, beat: 5.5, glow: [1.6, .7, 2.2], shell: ['#3a2358', '#9a72c8', '#e0c27a'] },
  fifth: { of: '', gift: '', tall: 5, beat: 3, glow: [2.6, 1, .3], shell: ['#121418', '#3a4656', '#c8963a'] },
};
// [up, forward] of the joints in the model's own size, and where a wing, a leg and the tail begin
const BUILD = {
  speedy: { neck: [.30, .40], head: [.74, .50], wing: [.17, .30, .20], from: [.20, .32], over: -.40, wrist: [.36, .76], leg: [-.16, .44, -.42, .05], tail: [-.56, .14], up: 0 },
  ember: { neck: [.12, .34], head: [.58, .42], wing: [.24, .12, .16], from: [.33, .43], over: -.27, wrist: [.50, .44], leg: [-.42, .34, -.22, .08], tail: [-.42, -.45], up: 0 },
  frosty: { neck: [.0, .34], head: [.38, .46], wing: [.15, .02, .02], from: [.18, .28], over: -.03, wrist: [.36, .30], leg: [-.42, .33, -.16, .08], tail: [-.30, -.12], up: 1 },
  samson: { neck: [.0, .36], head: [.18, .54], wing: [.24, .10, .02], from: [.31, .40], over: -.13, wrist: [.44, .44], leg: [-.40, .34, -.20, .06], tail: [-.42, -.16], up: 0 },
}; BUILD.fifth = BUILD.frosty;
const BEND = `
uniform vec4 hHead,hWing,hTail,hStep; uniform vec4 hA,hB,hC,hD; uniform vec3 hE; uniform float hTuck;
mat3 rx(float a){ float c=cos(a),s=sin(a); return mat3(1.,0.,0., 0.,c,s, 0.,-s,c); } mat3 ry(float a){ float c=cos(a),s=sin(a); return mat3(c,0.,-s, 0.,1.,0., s,0.,c); } mat3 rz(float a){ float c=cos(a),s=sin(a); return mat3(c,s,0., -s,c,0., 0.,0.,1.); }
void about(inout vec3 p, inout vec3 n, vec3 c, mat3 m, float w){ p=mix(p,c+m*(p-c),w); n=mix(n,m*n,w); }
// hA neck,head  hB wing pivot, over  hC from,to, wrist x,y  hD leg top, front, back, middle  hE tail z, tail y, raised
void little(inout vec3 p, inout vec3 n){ vec3 r=p; float ax=abs(r.x), sg=sign(r.x);
  float wing=smoothstep(hC.x,hC.y,ax)*smoothstep(-.05,.05,r.y-hB.w+(r.x>0.&&hE.z<.5?.3:0.))*(1.-smoothstep(hA.y-.12,hA.y+.02,r.z)*step(hA.x-.1,r.y));
  float tail=max(0.,hE.x-r.z)*(1.-wing); { float a=tail*1.35; about(p,n,vec3(0.,hE.y,hE.x),ry(hTail.x*a+hTail.z*sin(tail*7.-hTail.w))*rx(hTail.y*a),smoothstep(0.,.12,tail)); }
  float leg=smoothstep(hD.x+.06,hD.x-.2,r.y)*(1.-wing)*(1.-smoothstep(.0,.16,tail)); float fr=smoothstep(hD.w-.04,hD.w+.04,r.z); float ph=(fr>.5?sg:-sg)*hStep.x; float kn=smoothstep(hD.x-.18,hD.x-.42,r.y);
  about(p,n,vec3(0.,mix(hD.x,-.95,.55),mix(hD.z,hD.y,fr)),rx((fr>.5?1.:-1.)*-hTuck*1.1+max(0.,-ph)*hStep.y),kn*leg);
  about(p,n,vec3(0.,hD.x+.05,mix(hD.z,hD.y,fr)),rx(ph*hStep.z+hTuck*(fr>.5?.75:1.1)+(fr>.5?max(0.,hTuck-.8)*6.:0.)),leg);
  float arm=mix(hB.x,hC.z,clamp((r.y-hB.y)/(hC.w-hB.y),0.,1.)), fore=hE.z>.5?smoothstep(.2,.55,ax):smoothstep(.02,.26,ax-arm);
  about(p,n,vec3(hC.z*sg,hC.w,hB.z-.12),rz(hWing.y*sg),fore*wing); about(p,n,vec3(hB.x*sg,hB.y,hB.z),rz(hWing.x*sg)*ry(-hWing.z*sg),wing);
  float nk=smoothstep(-.05,1.,dot(r.yz-hA.xy,hA.zw-hA.xy)/dot(hA.zw-hA.xy,hA.zw-hA.xy))*smoothstep(hA.y-.3,hA.y-.06,r.z)*(1.-wing), hd=smoothstep(hA.z-.14,hA.z+.06,r.y+.35*(r.z-hA.w))*smoothstep(hA.y-.3,hA.y-.06,r.z)*(1.-wing);
  about(p,n,vec3(0.,hA.z,hA.w-.04),ry(hHead.y)*rx(hHead.x),hd); about(p,n,vec3(0.,hA.x,hA.y-.04),ry(hHead.w)*rx(hHead.z),nk); }`;
export class Hatchling {
  constructor(id, m, group) {
    const N = NESTLING[id], B = BUILD[id]; this.id = id; this.of = N.of; this.height = N.tall; this.k = N.tall / m.tall; this.low = -m.low * this.k; this.root = new THREE.Group(); this.in = new THREE.Group(); this.root.add(this.in); group.add(this.root); const v4 = (...a) => ({ value: new THREE.Vector4(...a) });
    const u = this.u = { hHead: v4(0, 0, 0, 0), hWing: v4(0, 0, 0, 0), hTail: v4(0, 0, 0, 0), hStep: v4(0, 0, 0, 0), hTuck: { value: 0 }, hA: v4(...B.neck, ...B.head), hB: v4(...B.wing, B.over), hC: v4(...B.from, ...B.wrist), hD: v4(...B.leg), hE: { value: new THREE.Vector3(...B.tail, B.up) }, hGlow: { value: 0 } }, mat = this.mat = m.mat.clone(); mat.userData = {}; mat.envMapIntensity = 1.3;
    patch(mat, (s) => { Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>' + BEND).replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvec3 lP=position; little(lP,objectNormal);').replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed=lP;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float hGlow;').replace('#include <opaque_fragment>', `{ float e=1.-abs(dot(normalize(normal),normalize(vViewPosition))); outgoingLight+=vec3(${N.glow.join(',')})*(pow(e,2.5)*.3*hGlow); }\n#include <opaque_fragment>`); }, 'little' + id); warmEdge(mat, .3, .6);
    const dep = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); dep.onBeforeCompile = (s) => { Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>' + BEND).replace('#include <begin_vertex>', '#include <begin_vertex>\nvec3 lN=vec3(0.,1.,0.); little(transformed,lN);'); }; dep.customProgramCacheKey = () => 'littledepth';
    this.lod = []; m.scene.updateMatrixWorld(true); m.scene.traverse((o) => { if (!o.isMesh) return; const g = new THREE.BufferGeometry(), P = o.geometry.attributes.position, Q = o.geometry.attributes.normal, U = o.geometry.attributes.uv, n = P.count, p = new Float32Array(n * 3), q = new Float32Array(n * 3), t = new Float32Array(n * 2), nm = new THREE.Matrix3().getNormalMatrix(o.matrixWorld); for (let i = 0; i < n; i++) { V.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld).toArray(p, i * 3); V.fromBufferAttribute(Q, i).applyMatrix3(nm).normalize().toArray(q, i * 3); t[i * 2] = U.getX(i); t[i * 2 + 1] = U.getY(i); }
      g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(q, 3)); g.setAttribute('uv', new THREE.BufferAttribute(t, 2)); g.setIndex(o.geometry.index.clone()); const e = new THREE.Mesh(g, mat); e.customDepthMaterial = dep; e.scale.setScalar(this.k); e.frustumCulled = false; e.castShadow = e.receiveShadow = true; e.name = id; this.lod.push(e); this.in.add(e); }); this.lod.sort((a, b) => b.geometry.index.count - a.geometry.index.count).forEach((o, i) => { o.visible = i === 0; });
    this.B = B; this.N = N; this.p = new THREE.Vector3(); this.v = new THREE.Vector3(); this.yaw = 0; this.air = 0; this.fp = 0; this.wp = 0; this.t = 0; this.size = 1; this.spread = 0; this.look = null; this.lk = [0, 0]; this.jaw = 0; this.sleep = 0; this.root.visible = false; this.mood = 0;
  }
  get b() { return this.fake || (this.fake = { root: this.root, height: this.height * .8, bones: {}, look: null }); }
  head(o) { const B = this.B; return o.set(0, (B.head[0] * this.k + this.low + .06) * this.size, (B.head[1] + .12) * this.k * this.size).applyAxisAngle(UP, this.yaw).add(this.p); }
  on() {}
  put(x, y, z, yaw) { this.p.set(x, y, z); this.v.set(0, 0, 0); this.yaw = yaw; }
  // air: 0 on its feet, 1 on the wing. sp: how fast over the ground
  update(dt, { air = 0, bank = 0, rush = 0 } = {}) {
    this.rush = near(this.rush || 0, rush, dt * 3);   // the faster they go, the flatter they lie in the air
    this.t += dt; const t = this.t, u = this.u, sp = Math.hypot(this.v.x, this.v.z), up = this.B.up; this.air += (air - this.air) * Math.min(1, dt * 5); const a = this.air; this.fp += dt * this.N.beat * (1.1 - .55 * clamp(-this.v.y / 3) + .4 * clamp(this.v.y / 2)); this.wp += dt * (2 + sp * 4.6); const f = Math.sin(this.fp), rest = Math.sin(t * 1.7) * .03, busy = this.mood;
    // folded, or beating. Hanging wings open at the wrist; raised ones only swing
    const open = Math.max(a, this.spread); if (up) u.hWing.value.set(-.15 * (1 - open) + open * (-.55 + .75 * f) + rest, open * (.15 - .3 * Math.cos(this.fp)), .1 + .35 * open, 0); else u.hWing.value.set(rest + open * (-.18 + .66 * f), open * (1.15 - .35 * Math.cos(this.fp)), .15 + .75 * open, 0);
    u.hStep.value.set(Math.sin(this.wp), Math.min(1, sp) * .9 * (1 - a), Math.min(1, sp * .7) * .5 * (1 - a), 0); u.hTuck.value = Math.max(a * .9, this.sleep * .8); u.hTail.value.set(.25 * Math.sin(t * 1.3) * (1 + busy), a * -.25 + .1 * Math.sin(t * .9), .16 + .14 * busy, t * (2.2 + 4 * busy));
    let lx = 0, ly = 0; if (this.look) { this.head(V); W.copy(this.look).sub(V); const d = Math.hypot(W.x, W.z); ly = clamp(wrap(Math.atan2(W.x, W.z) - this.yaw), -1.25, 1.25); lx = clamp(-Math.atan2(W.y, d), -.7, .6); } else { ly = .3 * Math.sin(t * .7) * (1 - a); lx = .06 * Math.sin(t * 1.1); } const q = Math.min(1, dt * 5); this.lk[0] += (lx - this.lk[0]) * q; this.lk[1] += (ly - this.lk[1]) * q; const s = this.sleep; u.hHead.value.set(this.lk[0] * .6 + a * -.1 + s * .5, this.lk[1] * .55, this.lk[0] * .4 + a * (.25 - .6 * this.rush) + s * .7 + .03 * Math.sin(t * 1.7), this.lk[1] * .45);
    this.root.position.copy(this.p); this.root.rotation.y = this.yaw; this.root.scale.setScalar(this.size); this.in.rotation.set(a * (.2 + .62 * this.rush) + clamp(-this.v.y * .06, -.3, .3) * a, 0, -bank); this.in.position.y = this.low + a * -.05 * Math.cos(this.fp) - s * .2 * this.height;
  }
  far(d) { this.lod.forEach((o, i) => { o.visible = (d > 11 ? 1 : 0) === Math.min(i, 1); }); }
}
const UP = new THREE.Vector3(0, 1, 0);

// ---- the egg: scales in rows, a light inside that beats, and a line where it will open
const EGG = `
uniform float eT,eOpen,eNear,eHalf; uniform vec3 eA,eB,eC,eG; varying vec3 vE;
float line(float a){ return .60+.035*sin(a*5.+1.)+.05*abs(fract(a*1.75)-.5)*2.-.03*abs(fract(a*4.3+.3)-.5)*2.; }`;
export function eggMesh(id, tall = .78) {
  const N = NESTLING[id], u = { eT: { value: 0 }, eOpen: { value: 0 }, eNear: { value: 0 }, eA: { value: new THREE.Color(N.shell[0]) }, eB: { value: new THREE.Color(N.shell[1]) }, eC: { value: new THREE.Color(N.shell[2]) }, eG: { value: new THREE.Vector3(...N.glow) } }, S = 56, R = 44, P = [], U = [], I = []; const prof = (t) => Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2)) * (.375 - .06 * (2 * t - 1) - .02 * (2 * t - 1) ** 2);
  for (let j = 0; j <= R; j++) { const t = .004 + .992 * j / R, r = prof(t); for (let i = 0; i <= S; i++) { const a = i / S * TAU; P.push(Math.sin(a) * r, t, Math.cos(a) * r); U.push(i / S, t); if (i < S && j < R) { const v = j * (S + 1) + i, w = v + S + 1; I.push(v, v + 1, w, v + 1, w + 1, w); } } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
  const half = (h) => { const m = new THREE.MeshPhysicalMaterial({ roughness: .3, metalness: .12, clearcoat: .7, clearcoatRoughness: .25, side: THREE.DoubleSide }); patch(m, (s) => { Object.assign(s.uniforms, u, { eHalf: { value: h } }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vE;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvE=position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>' + EGG)
    .replace('#include <map_fragment>', `float eAn=atan(vE.x,vE.z)/6.28318+.5, eL=line(eAn*6.28318)-vE.y; if(eOpen>.02 && eL*eHalf<0.) discard; float eR=vE.y*14., eRow=floor(eR), eW=floor(mix(30.,16.,smoothstep(.35,1.,abs(vE.y-.42)*2.))); vec2 eQ=vec2(fract(eAn*18.+mod(eRow,2.)*.5)-.5,fract(eR)); float eS=length(vec2(eQ.x*1.05,(eQ.y-.05)*.95)); float eEdge=smoothstep(.62,.5,eS); float eHue=fract(sin(eRow*12.9+floor(eAn*18.+mod(eRow,2.)*.5)*78.2)*437.5); vec3 eCol=mix(eA,eB,smoothstep(.1,.95,1.-eQ.y+.35*eHue-.2)); eCol=mix(eCol,eC,smoothstep(.36,.5,eS)*eEdge*.75); eCol*=mix(.35,1.,eEdge); if(!gl_FrontFacing) eCol=vec3(.75,.68,.52); diffuseColor.rgb=eCol;`)
    .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nif(gl_FrontFacing){ vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition); float hh=(1.-eQ.y)*.5*eEdge-eS*.35; vec3 r1=cross(dy,normal),r2=cross(normal,dx); float de=dot(dx,r1); normal=normalize(abs(de)*normal-sign(de)*(dFdx(hh)*r1+dFdy(hh)*r2)*.006); }')
    .replace('#include <opaque_fragment>', `{ float b=.5+.5*sin(eT*(2.2+2.6*eNear)); b=b*b*(.35+.65*eNear); float gap=(1.-eEdge)*.55; float ck=smoothstep(.016,.0,abs(eL))*step(.001,eOpen)+smoothstep(.008,.0,abs(fract(eAn*9.+.35*sin(vE.y*19.))-.5)*.13)*smoothstep(.16,.02,abs(eL))*step(.001,eOpen); outgoingLight+=eG*(gap*b*.34+.025*b)*(gl_FrontFacing?1.:.0)+eG*ck*1.1*(.7+.3*b); if(!gl_FrontFacing) outgoingLight+=eG*.12; }\n#include <opaque_fragment>`); }, 'egg' + h); return m; };
  const root = new THREE.Group(), bot = new THREE.Mesh(g, half(1)), top = new THREE.Mesh(g, half(-1)); top.position.y = 0; root.add(bot, top); top.visible = false; root.scale.setScalar(tall); for (const o of [bot, top]) { o.castShadow = o.receiveShadow = true; } bot.name = 'egg'; return { root, bot, top, u, tall, open(k) { u.eOpen.value = k; if (k > .02) top.visible = true; } };
}

// ---- where they are: in the egg, in the scene in which they hatch, and ever after behind whoever they chose
// where one may sit down: to the right or the left, how far on
const SPOTS = [[1.05, -.35], [-1.05, -.35], [1.05, .7], [-1.05, .7], [1.7, .2], [-1.7, .2], [0, 1.3], [.8, 1.5], [-.8, 1.5]];
export class Nestlings {
  static ids(c) { const have = learnedBefore(c.id).concat(c.data && c.data.knownAtStart || []), l = Object.keys(NESTLING).filter((k) => NESTLING[k].gift && have.includes(NESTLING[k].gift)); for (const b of c.beats) if (b.egg && !l.includes(b.egg.who)) l.push(b.egg.who); return c.nestlings === false ? [] : c.nestlings ? c.nestlings(l) : l; }
  static models(c) { return c.guise && !c.guise.nest ? [] : Nestlings.ids(c); }
  constructor(view) {
    this.v = view; this.m = new Map(); this.eggs = []; this.line = -1; const c = view.g.def, have = learnedBefore(c.id).concat(c.data && c.data.knownAtStart || []); for (const id of Nestlings.ids(c)) { if (!view.M[id]) continue; const d = new Hatchling(id, view.M[id], view.people); d.free = have.includes(NESTLING[id].gift); this.m.set(id, d); }
    c.beats.forEach((b, i) => { if (!b.egg) return; const S = b.stage || {}, at = S.at || c.world.at(b.d + (S.ahead ?? 3.2), S.side || 0), e = eggMesh(b.egg.who), [a, f] = b.egg.at || [0, .15], q = at.yaw || 0, x = at.x + a * Math.cos(q) + f * Math.sin(q), z = at.z - a * Math.sin(q) + f * Math.cos(q), y = groundAt(c.world, view.g.s, x, z, (at.y ?? 0) + 2.5).y; e.root.position.set(x, y - .04, z); e.root.rotation.set(.1, 1, .06); view.people.add(e.root); const L = { x, y: y + .5, z, color: new THREE.Color(...NESTLING[b.egg.who].glow.map((n) => n / 2.6)).getHex(), power: 0, reach: 7 }; view.kit.lights.push(L); this.eggs.push({ i, b, e, L, yaw: q, st: 'wait', t: 0 }); });
  }
  // what everybody is looking at while one hatches
  focus() { const s = this.v.g.s, E = s.scene && this.eggs.find((q) => q.i === s.beat.i); if (!E) return null; const F = this.look = this.look || new THREE.Vector3(), d = this.m.get(E.b.egg.who); return E.st === 'out' && d ? d.head(F) : F.copy(E.e.root.position).setY(E.e.root.position.y + .5); }
  get(id) { const d = this.m.get(id); return d && d.root.visible ? d : null; }
  events(list) { for (const e of list) { if (e.e === 'scene') { this.line = -1; } else if (e.e === 'line' && this.v.g.s.scene) this.line++; else if (e.e === 'dragon') { const d = [...this.m.values()].find((q) => q.of === e.id); if (d) { d.dash = { t: 0, x: e.x, y: e.y, z: e.z, f: e.face }; } } } }
  update(dt) {
    const v = this.v, g = v.g, s = g.s, fx = v.fx, cam = v.cam3.position; for (const E of this.eggs) this.hatch(E, dt);
    // a place can say where one of them is: null for out of sight, or [x, y, z, yaw, in the air or not]
    const own = v.kit.nestAt; for (const d of this.m.values()) { if (!d.free) continue; const N = own && own(d.id, g); if (N === null) { d.root.visible = false; continue; } if (N) { if (!d.root.visible || d.p.distanceTo(V.set(N[0], N[1], N[2])) > 14) { d.root.visible = true; d.size = 1; d.put(N[0], N[1], N[2], N[3]); } const e = Math.min(1, dt * (N[5] || 4)), sx = d.p.x, sy = d.p.y, sz = d.p.z; d.p.x += (N[0] - sx) * e; d.p.y += (N[1] - sy) * e; d.p.z += (N[2] - sz) * e; d.v.set(d.p.x - sx, d.p.y - sy, d.p.z - sz).multiplyScalar(1 / Math.max(dt, .001)); d.yaw += wrap(N[3] - d.yaw) * e; d.look = null; d.idle = 9; d.update(dt, { air: N[4] || (d.v.length() > 1 ? 1 : 0) }); continue; }
      const h = s.heroes[d.of], hv = v.heroes[d.of]; if (!h || !hv || s.chase && s.mount) { d.root.visible = false; continue; } if (!d.root.visible) { d.root.visible = true; d.size = 1; d.put(h.x - Math.sin(h.face) * 1.2, h.y + 1.6, h.z - Math.cos(h.face) * 1.2, h.face); } this.follow(d, h, hv, dt); const q = d.p.distanceTo(cam); d.far(q); d.shy = near(d.shy ?? 1, q < (s.scene ? 2.4 : 2.7) && !this.focus() ? 0 : 1, dt * 5); d.size = .02 + .98 * d.shy; d.u.hGlow.value += (0 - d.u.hGlow.value) * Math.min(1, dt); }
  }
  follow(d, h, hv, dt) {
    const g = this.v.g, s = g.s, H = hv.b.root.position, sp = Math.hypot(h.vx, h.vz), side = d.of === 'daniel' || d.of === 'vanessa' ? -1 : 1, busy = g.fighting() || s.boss || h.ride || !h.on || h.climbing; d.idle = sp < .6 && !busy ? (d.idle || 0) + dt : 0; const c = Math.cos(h.face), q = Math.sin(h.face); let air = 1, tx, ty, tz, k = 5; d.look = null;
    if (d.dash) { const D = d.dash, u = D.t / .9; D.t += dt; const a = D.f + 1.2 * Math.sin(u * 6.28), r = 1 + 4.5 * Math.sin(Math.min(1, u) * Math.PI); tx = D.x + Math.sin(a) * r; tz = D.z + Math.cos(a) * r; ty = D.y + 1.3; k = 14; d.u.hGlow.value = 2; if (u >= 1) d.dash = null; }
    else if (d.idle > 1.6) { const w = g.world; d.pick = (d.pick || 0) - dt; if (d.pick <= 0) { d.pick = 4; d.spot = SPOTS.map(([a, f]) => [a * side, f]).find(([a, f]) => !this.clear(d, H.x + c * a + q * f, H.y, H.z - q * a + c * f, .3)) || [1.05 * side, -.35]; } const [a, f] = d.spot, x = H.x + c * a + q * f, z = H.z - q * a + c * f, G = groundAt(w, s, x, z, H.y + 1).y; tx = x; tz = z; ty = Math.abs(G - H.y) < .7 ? G : H.y + 1.3; air = ty === G && d.p.y < G + .12 ? 0 : ty === G ? .7 : 1; k = 3.4; hv.head(d.eye = d.eye || new THREE.Vector3()); if (d.idle > 3) d.look = d.eye; }
    else { const o = 1.5 * side, b = .35 - Math.min(.5, sp * .06); tx = H.x + c * o + q * b; tz = H.z - q * o + c * b; ty = H.y + 1.55 * Math.min(1.2, h.h / 1.3) + .14 * Math.sin(d.t * 1.7); ty += (d.up = near(d.up || 0, this.clear(d, tx, ty, tz), dt * 3)); }
    // never between the camera and the family: whoever would be goes round to the far side
    if (!d.dash) { const C = this.v.cam3.position, a = H.x - C.x, b = H.z - C.z, L = Math.hypot(a, b); if (L > 1.5) { const T = ((tx - C.x) * a + (tz - C.z) * b) / L, s_ = clamp(L * .92 - T, 0, 6); tx += a / L * s_; tz += b / L * s_; if (s_ > .8) ty = Math.max(ty, H.y + 1.2); } }
    // nor inside anything big that walks about
    const big = (f) => { if (!f || !(f.r >= .9) || f.x === undefined || ty > (f.y || 0) + (f.h || 4) + .6) return; const a = tx - f.x, b = tz - f.z, D = Math.hypot(a, b) || .01, R = Math.min(f.r, 4) + .9; if (D < R) { tx = f.x + a / D * R; tz = f.z + b / D * R; } };
    for (const f of s.foes) big(f); if (s.boss) { big(s.boss); if (Array.isArray(s.boss.g)) for (const f of s.boss.g) big({ r: 1.8, h: 6, y: s.boss.y, ...f }); }
    const rush = clamp((d.dash ? 6 : sp) / 5), dx = tx - d.p.x, dy = ty - d.p.y, dz = tz - d.p.z, far = Math.hypot(dx, dy, dz); if (far > 16) { d.put(tx, ty, tz, h.face); return d.update(dt, { air, rush }); } const e = Math.min(1, dt * 4.5); d.v.x += (dx * k - d.v.x) * e; d.v.y += (dy * k - d.v.y) * e; d.v.z += (dz * k - d.v.z) * e; d.p.addScaledVector(d.v, dt); const vs = Math.hypot(d.v.x, d.v.z), want = vs > .8 ? Math.atan2(d.v.x, d.v.z) : d.idle > 2 ? h.face - side * .5 : h.face, turn = wrap(want - d.yaw); d.yaw += turn * Math.min(1, dt * 6); const G = g.world.height(d.p.x, d.p.z); if (d.p.y < G && G - d.p.y < 1) d.p.y = G; d.update(dt, { air, rush, bank: clamp(-turn, -.7, .7) * d.air });
  }
  // how much higher it has to fly so that it is never between the camera and somebody
  clear(d, x, y, z, low = .55) {
    const C = this.v.cam3.position, dx = x - C.x, dz = z - C.z, D = Math.hypot(dx, dz); let up = 0; if (D < 1.5) return 0;
    for (const id in this.v.heroes) { const h = this.v.g.s.heroes[id]; if (!h) continue; const a = h.x - C.x, b = h.z - C.z, L = Math.hypot(a, b); if (L < 2) continue; const off = Math.abs(dx * b - dz * a) / L, along = (dx * a + dz * b) / L; if (off > .95 || along > L + (low < .5 ? 2.5 : .4)) continue; const top = C.y + (h.y + h.h + .12 - C.y) * along / L + d.height * low; up = Math.max(up, (top - y) * Math.min(1, (.95 - off) * 4)); }
    return Math.min(up, 2.2);
  }
  // told line by line: it cracks, there is a nose, and then there is no holding it
  hatch(E, dt) {
    const { b, e, L } = E, s = this.v.g.s, fx = this.v.fx, d = this.m.get(b.egg.who), r = e.root.position, l = this.v.g.leader(), near = clamp(1 - (Math.hypot(l.x - r.x, l.z - r.z) - 3) / 22), u = e.u, on = s.beat.i === E.i && s.scene, n = on ? this.line : -1; if (!d) return; u.eT.value += dt; u.eNear.value += (near - u.eNear.value) * Math.min(1, dt * 2); E.t += dt; const [nose = 1, out = nose + 1] = b.egg.lines || []; L.power = E.st === 'gone' ? 0 : (E.st === 'wait' ? 1.5 + 2.5 * near : 3.4) * (.7 + .3 * Math.sin(u.eT.value * (2.2 + 2.6 * near)));
    if (s.beat.i > E.i && E.st !== 'gone') { E.st = 'gone'; e.top.visible = false; e.open(1); e.bot.visible = true; d.free = true; return; } if (E.st === 'gone') return;
    const go = (st) => { E.st = st; E.t = 0; }, shake = E.st === 'crack' ? .05 * Math.sin(E.t * 38) * Math.max(0, Math.sin(E.t * 2.3)) : 0; e.root.rotation.z = .06 + shake; e.root.rotation.x = .1 + shake * .6;
    if (E.st === 'wait' && on && s.scene.t > .8) { go('crack'); const o = this.v.heroes[d.of]; if (b.egg.kneel !== false) o.b.play('Kneel_on_One_Knee_and_Stand', { tag: 'kneel', from: 0, to: .3, speed: .3, hold: true, legs: 1, fade: .9 }); fx.burst(r.x, r.y + .5, r.z, 14, 1.6, { c: NESTLING[d.id].glow, life: .9, size: .07 }); } if (E.st === 'crack') { u.eOpen.value = .001 + .018 * Math.min(1, E.t / 2.5); if (n >= nose && E.t > 1) go('nose'); }
    const T = e.top; if (E.st === 'nose') { const q = Math.min(1, E.t / .9), w = q * q * (3 - 2 * q); e.open(.1); T.position.set(0, .14 * w + .02 * Math.sin(E.t * 5), 0); T.rotation.set(-.34 * w, 0, .1 * Math.sin(E.t * 3.1)); d.root.visible = true; d.size = .5; d.put(r.x, r.y + .02 + .1 * w, r.z, E.yaw + Math.PI); d.look = this.eyeOf(d); d.sleep = .25 * (1 - w); d.u.hGlow.value = .6; d.update(dt, { air: 0 }); if (n >= out && E.t > 1.2) { go('out'); d.sleep = 0; this.v.heroes[d.of].b.play('Kneel_on_One_Knee_and_Stand', { tag: 'kneel', from: .35, to: 1.7, speed: 1.2, legs: 1, fade: .2 }); T.userData.v = [1.4, 3.4, -1.2]; fx.burst(r.x, r.y + .6, r.z, 36, 3.4, { c: NESTLING[d.id].glow, life: .9, size: .09 }); fx.burst(r.x, r.y + .5, r.z, 16, 2.6, { k: 3, solid: 1, c: [.5, .62, .35], life: 1.4, size: .12, g: 6 }); } }
    if (E.st === 'out') {
      const q = T.userData.v; if (q && T.position.y > -.5) { q[1] -= 9 * dt; T.position.x += q[0] * dt; T.position.y += q[1] * dt; T.position.z += q[2] * dt; T.rotation.x -= 5 * dt; T.rotation.z += 3 * dt; } else T.visible = false; const o = this.v.heroes[d.of], H = o.head(V), t = E.t, rounds = b.egg.rounds ?? 3, T1 = 1.15 * rounds; d.size = .5 + .5 * clamp(t / 2.5); d.mood = 1; d.u.hGlow.value = Math.max(0, 1 - t * .3);
      const hx = H.x, hy = H.y, hz = H.z; if (t < T1 && rounds) { const a = t / 1.15 * TAU + E.yaw + Math.PI, R = 1.35 - .3 * Math.sin(t * 2), k = clamp(t / .5), x = r.x + (hx + Math.sin(a) * R - r.x) * k, z = r.z + (hz + Math.cos(a) * R - r.z) * k, y = r.y + .5 + (hy + .1 + .3 * Math.sin(t * 3) - r.y - .5) * k; d.v.set((x - d.p.x) / Math.max(dt, .001), (y - d.p.y) / Math.max(dt, .001), (z - d.p.z) / Math.max(dt, .001)); d.p.set(x, y, z); d.yaw = Math.atan2(d.v.x, d.v.z); d.look = null; d.update(dt, { air: 1, bank: .5 }); if (Math.random() < dt * 40) fx.one(x, y + .3, z, 0, .1, 0, { c: NESTLING[d.id].glow, life: .8, size: .07 }); }
      else { const h = s.heroes[d.of], sx = Math.sin(E.yaw), cx = Math.cos(E.yaw), x = r.x + cx * .05, z = r.z - sx * .05, tx = b.egg.sit ? x + b.egg.sit[0] : (x + hx) / 2 + cx * .45, tz = b.egg.sit ? z + b.egg.sit[1] : (z + hz) / 2 - sx * .45, G = groundAt(this.v.g.world, s, tx, tz, r.y + 1.4).y, k = Math.min(1, dt * 3.2); d.v.set((tx - d.p.x) * 3, (G - d.p.y) * 3, (tz - d.p.z) * 3); d.p.x += (tx - d.p.x) * k; d.p.y += (G - d.p.y) * k; d.p.z += (tz - d.p.z) * k; d.yaw += wrap(Math.atan2(hx - d.p.x, hz - d.p.z) - d.yaw) * k; d.look = this.eyeOf(d); d.mood = .6; d.update(dt, { air: d.p.y > G + .15 ? 1 : 0 }); }
    }
  }
  eyeOf(d) { return this.v.heroes[d.of].head(d.eye = d.eye || new THREE.Vector3()); }
  dispose() { for (const d of this.m.values()) d.root.removeFromParent(); for (const E of this.eggs) E.e.root.removeFromParent(); this.m.clear(); this.eggs = []; }
}
