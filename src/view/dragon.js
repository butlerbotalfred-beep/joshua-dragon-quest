// The Great Dragon. No library movement fits her, so she is moved by hand: every joint lies along the world's own axes,
// a posture is a list of turns, and breath, weight, wings, neck, tail and jaw are laid over it.
import * as THREE from 'three';
import { patch } from './air.js';
import { clone } from 'three/addons/utils/SkeletonUtils.js';
const R = Math.PI / 180, V = new THREE.Vector3(), W = new THREE.Vector3(), E = new THREE.Euler(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), smooth = (t) => t * t * (3 - 2 * t);
const COUCH = { y: -.44, root: [4, 0, 0], chest: [2, 0, 0], shoulderL: [-80, 0, 12], elbowL: [10, 0, 0], pawL: [62, 0, 0], thighL: [-44, 0, 16], shinL: [78, 0, 0], footL: [-60, 0, 0], toesL: [22, 0, 0], tail1: [38, 8, 0], tail2: [14, 14, 0], tail3: [0, 20, 0], tail4: [-4, 24, 0], tail5: [-6, 26, 0], tail6: [-6, 26, 0], tail7: [0, 20, 0], tail8: [0, 20, 0] };
// degrees: [forward and down, turn to her left, lean]. Names ending in L are mirrored for R.
export const POSE = {
  sit: {},
  proud: { chest: [-6, 0, 0], neck1: [-8, 0, 0], neck2: [-6, 0, 0], head: [10, 0, 0] },
  low: { chest: [8, 0, 0], neck1: [38, 0, 0], neck2: [30, 0, 0], neck3: [6, 0, 0], head: [-58, 0, 0], shoulderL: [-14, 0, 0], elbowL: [22, 0, 0], pawL: [-8, 0, 0], y: -.05 },
  bow: { chest: [10, 0, 0], neck1: [46, 0, 0], neck2: [34, 0, 0], neck3: [14, 0, 0], head: [-46, 0, 0], y: -.04 },
  roar: { chest: [-12, 0, 0], neck1: [-18, 0, 0], neck2: [-10, 0, 0], neck3: [14, 0, 0], head: [6, 0, 0], jaw: [30, 0, 0] },
  lie: { root: [0, 0, 0], y: -.34, chest: [10, 0, 0], shoulderL: [-66, 0, 8], elbowL: [16, 0, 0], pawL: [52, 0, 0], thighL: [-34, 0, 12], shinL: [66, 0, 0], footL: [-52, 0, 0], toesL: [18, 0, 0], neck1: [42, 0, 0], neck2: [34, 0, 0], neck3: [16, 0, 0], head: [-62, 0, 0] },
  curl: { root: [0, 0, 0], y: -.36, chest: [12, 16, 0], shoulderL: [-66, 0, 8], elbowL: [16, 0, 0], pawL: [52, 0, 0], thighL: [-34, 0, 12], shinL: [66, 0, 0], footL: [-52, 0, 0], toesL: [18, 0, 0], neck1: [54, 34, 0], neck2: [36, 38, 0], neck3: [6, 34, 0], head: [-54, 24, 0], tail1: [0, -10, 0], tail2: [0, -10, 0] },
  // lying as a lion lies: asleep with her nose by the candle; awake; as low as she can make herself; and with her neck up, to talk
  asleep: { ...COUCH, y: -.45, chest: [18, 0, 0], shoulderL: [-88, 0, 14], pawL: [66, 0, 0], neck1: [92, -12, 0], neck2: [24, -14, 0], neck3: [-26, 0, 0], head: [-98, 34, 0] },
  couch: { ...COUCH, neck1: [40, 0, 0], neck2: [40, 0, 0], neck3: [22, 0, 0], head: [-78, 0, 0] },
  meek: { ...COUCH, neck1: [64, 0, 0], neck2: [48, 0, 0], neck3: [14, 0, 0], head: [-104, 0, 0] },
  talk: { ...COUCH, neck1: [8, 0, 0], neck2: [24, 0, 0], neck3: [36, 0, 0], head: [-46, 0, 0] },
  // to fight: drawn back for fire; the fire itself; up on her hind legs; bent under a weight
  rear: { chest: [-14, 0, 0], neck1: [-22, 0, 0], neck2: [-14, 0, 0], neck3: [12, 0, 0], head: [20, 0, 0] },
  spit: { chest: [12, 0, 0], neck1: [48, 0, 0], neck2: [32, 0, 0], neck3: [6, 0, 0], head: [-66, 0, 0], shoulderL: [-12, 0, 0], elbowL: [20, 0, 0], pawL: [-8, 0, 0], y: -.05 },
  rearup: { root: [-30, 0, 0], chest: [-8, 0, 0], neck1: [4, 0, 0], neck2: [18, 0, 0], neck3: [20, 0, 0], head: [6, 0, 0], shoulderL: [-34, 0, 6], elbowL: [58, 0, 0], pawL: [34, 0, 0], thighL: [22, 0, 0], shinL: [10, 0, 0], y: .06 },
  strain: { chest: [10, 0, 0], neck1: [34, 0, 0], neck2: [30, 0, 0], neck3: [18, 0, 0], head: [-50, 0, 0], shoulderL: [-8, 0, 6], elbowL: [14, 0, 0], y: -.05 },
  fly: { root: [34, 0, 0], chest: [6, 0, 0], neck1: [18, 0, 0], neck2: [8, 0, 0], neck3: [-6, 0, 0], head: [-46, 0, 0], shoulderL: [44, 0, 0], elbowL: [52, 0, 0], pawL: [48, 0, 0], thighL: [70, 0, 0], shinL: [16, 0, 0], footL: [44, 0, 0], toesL: [30, 0, 0], tail1: [14, 0, 0], tail2: [16, 0, 0], tail3: [8, 34, 0], tail4: [6, 48, 0], tail5: [0, 42, 0], tail6: [0, 30, 0], tail7: [0, 30, 0], tail8: [0, 26, 0] },
};
// wings: folded against her sides, held half open, spread upright (to threaten or to shelter), or flat in the air
export const WING = {
  half: { arm: [0, 0, 0], fore: [0, 0, 0], f: [0, 0, 0, 0] },
  fold: { arm: [0, 34, -14], fore: [-26, 0, 18], f: [-10, -12, -12, -10], curl: 6 },
  spread: { arm: [0, -12, 20], fore: [0, 0, -62], f: [118, 84, 48, 16], curl: -10 },
  shelter: { arm: [0, -52, 12], fore: [0, 0, -40], f: [82, 58, 34, 14], curl: 14 },
  flat: { arm: [78, -10, 6], fore: [0, 0, -58], f: [116, 82, 46, 12], curl: -8 },
};
const JOINT = /^(root|spine|chest|neck\d|head|jaw|tail\d|(arm|fore|hand|f\d[abc]|shoulder|elbow|paw|thigh|shin|foot|toes)[LR])$/;
export class Dragon {
  constructor(m, { height = 5.2 } = {}) {
    this.m = m; this.root = new THREE.Group(); const s = this.inner = clone(m.scene); this.k = height / m.tall; this.height = height; s.scale.setScalar(this.k); s.position.y = -m.low * this.k; this.root.add(s); this.j = {}; this.lod = []; s.traverse((o) => { if (JOINT.test(o.name)) this.j[o.name] = o; if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.frustumCulled = false; const i = /lod1/.test(o.name) || /lod1/.test(o.parent.name) ? 1 : 0; (this.lod[i] = this.lod[i] || []).push(o); if (i) o.visible = false; } });
    const u = this.u = { dLid: { value: 0 }, dGlow: { value: 1 }, dHeat: { value: 0 }, dGold: { value: 0 }, dS: { value: new THREE.Matrix4() } }, mat = this.mat = m.mat.clone(); mat.userData = {}; patch(mat, (q) => { Object.assign(q.uniforms, u); q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRest; uniform mat4 dS;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRest=(dS*vec4(position,1.0)).xyz;'); q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vRest; uniform float dLid,dGlow,dHeat,dGold;').replace('#include <map_fragment>', `#include <map_fragment>
      vec3 dE=vec3(abs(vRest.x),vRest.yz)-vec3(.058,.600,.635); float dRing=length(dE*vec3(1.0,1.45,1.0)), dEye=smoothstep(.030,.024,dRing), dTop=mix(.022,-.020,dLid), dCover=dEye*smoothstep(dTop-.002,dTop+.002,dE.y+.15*abs(dE.z))*step(.02,dLid); vec3 dRaw=diffuseColor.rgb; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.020,.021,.024)*(1.0+.5*sin(dE.y*900.0)),dCover); if(dLid>.02) diffuseColor.rgb*=1.0-.6*dEye*smoothstep(.003,.0,abs(dE.y+.15*abs(dE.z)-dTop));`).replace('#include <opaque_fragment>', `
      { float ember=smoothstep(.10,.45,dRaw.r-dRaw.b*1.4)*dEye; outgoingLight+=vec3(2.4,.85,.14)*ember*dGlow*(1.0-dCover); float belly=smoothstep(.10,.45,dRaw.r-dRaw.g*2.2); float hg=smoothstep(-.03,.03,vRest.y-(.62-.80*dGold))*step(.001,dGold); float bg=max(belly,smoothstep(.02,.14,dRaw.r-dRaw.g*1.7))*(1.0-dEye); outgoingLight=mix(outgoingLight,vec3(1.35,.98,.40)*(.04+1.5*dot(outgoingLight,vec3(.6,.3,.1))),bg*hg); outgoingLight+=mix(vec3(1.9,.42,.06)*dHeat,vec3(1.05,.60,.13)*(.30+.35*dHeat)*(.25+1.5*dRaw.r),hg)*mix(belly*(1.0-dEye),max(belly,bg*.8),hg); }
      #include <opaque_fragment>`); }, 'dragon'); for (const l of this.lod) for (const o of l) o.material = mat;
    this.rest = {}; for (const n in this.j) this.rest[n] = this.j[n].position.clone(); { const me = this.lod[0][0], sk = me.skeleton, i = sk.bones.indexOf(this.j.head), at = new THREE.Vector3(); let o = this.j.head; while (o && this.j[o.name]) { at.add(o.position); o = o.parent; } u.dS.value.makeTranslation(at.x, at.y, at.z).multiply(sk.boneInverses[i]).multiply(me.bindMatrix); }
    this.inside(); this.from = POSE.sit; this.pose = POSE.sit; this.pt = 1; this.plen = 1; this.wf = WING.half; this.wing = WING.half; this.wt = 1; this.wlen = 1; this.t = Math.random() * 9; this.jaw = 0; this.jawNow = 0; this.look = null; this.lq = [0, 0]; this.flap = 0; this.fp = 0; this.blink = 2; this.heat = 0; this.walk = 0; this.wp = 0; this.gone = 0;
  }
  // what one sees when she opens her mouth: palate, tongue, and rather a lot of teeth
  inside() {
    const at = (n) => { let o = this.j[n], p = new THREE.Vector3(); while (o && this.j[o.name]) { p.add(o.position); o = o.parent; } return p; }, Z = [.762, .75, .735, .715, .695, .67, .645, .62, .60], X = [.014, .026, .036, .044, .046, .053, .062, .073, .08], L = [.503, .5035, .5045, .508, .511, .520, .523, .53, .54]; const flesh = new THREE.MeshStandardMaterial({ color: 0x4a1418, roughness: .42, side: THREE.DoubleSide }), bone = new THREE.MeshStandardMaterial({ color: 0xa8987a, roughness: .4 }), tongueM = new THREE.MeshStandardMaterial({ color: 0x7a2a2c, roughness: .38 });
    for (const [n, s] of [['head', 1], ['jaw', -1]]) { const o = this.j[n], c = at(n), pos = [], ix = []; Z.forEach((z, i) => { for (let k = 0; k <= 6; k++) { const u = k / 3 - 1; pos.push(X[i] * u * .96 - c.x, L[i] + s * (.001 + .020 * (1 - u * u) * Math.min(1, i / 2 + .3)) - c.y, z - .004 - c.z); } }); for (let i = 0; i < Z.length - 1; i++) for (let k = 0; k < 6; k++) { const a = i * 7 + k; ix.push(a, a + 7, a + 1, a + 1, a + 7, a + 8); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); o.add(new THREE.Mesh(g, flesh));
      const T = new THREE.InstancedMesh(new THREE.ConeGeometry(.0036, .015, 6).translate(0, .006, 0), bone, 30), M = new THREE.Matrix4(); let q = 0; for (let i = 0; i < 14; i++) { const t = .35 + i * .5, a = Math.floor(t), f = t - a; if (a >= Z.length - 1) break; const l = (A) => A[a] + (A[a + 1] - A[a]) * f, big = i === 1 ? 1.75 : i === 4 && s < 0 ? 1.5 : .62 + .3 * Math.sin(i * 2.3) ** 2; for (const e of [-1, 1]) T.setMatrixAt(q++, M.compose(new THREE.Vector3(e * l(X) * (s > 0 ? .9 : .84) - c.x, l(L) - s * .001 - c.y, l(Z) - .008 - c.z), new THREE.Quaternion().setFromEuler(new THREE.Euler(s > 0 ? Math.PI - .12 : -.05, 0, e * s * .1)), new THREE.Vector3(big, big, big))); } T.count = q; T.frustumCulled = false; o.add(T); }
    const c = at('jaw'), pts = [[0, .512, .60], [0, .508, .64], [0, .503, .68], [0, .5005, .715], [0, .502, .738]].map((p) => new THREE.Vector3(p[0] - c.x, p[1] - c.y - .004, p[2] - c.z)), tg = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 18, .02, 10), p = tg.attributes.position; for (let i = 0; i < p.count; i++) { const t = Math.floor(i / 11) / 18, k = Math.min(1, (1.02 - t) * 4); p.setX(i, p.getX(i) * k * 1.15); const cy = tg.parameters.path.getPoint(t).y; p.setY(i, cy + (p.getY(i) - cy) * .3 * k); } tg.computeVertexNormals(); this.tongue = new THREE.Mesh(tg, tongueM); this.j.jaw.add(this.tongue);
  }
  to(name, secs = 1.4) { const p = POSE[name] || name; if (p === this.pose) return; this.from = this.now(); this.pose = p; this.pt = 0; this.plen = secs; }
  wings(name, secs = 1.2) { const w = WING[name] || name; if (w === this.wing) return; this.wf = this.nowW(); this.wing = w; this.wt = 0; this.wlen = secs; }
  now() { const k = smooth(Math.min(1, this.pt / this.plen)); if (k >= 1) return this.pose; const o = {}; for (const n of new Set([...Object.keys(this.from), ...Object.keys(this.pose)])) { const a = this.from[n], b = this.pose[n]; o[n] = n === 'y' ? (a || 0) + ((b || 0) - (a || 0)) * k : [0, 1, 2].map((i) => (a ? a[i] : 0) + ((b ? b[i] : 0) - (a ? a[i] : 0)) * k); } return o; }
  nowW() { const k = smooth(Math.min(1, this.wt / this.wlen)); if (k >= 1) return this.wing; const L = (a, b) => a.map((x, i) => x + (b[i] - x) * k), a = this.wf, b = this.wing; return { arm: L(a.arm, b.arm), fore: L(a.fore, b.fore), f: L(a.f, b.f), curl: (a.curl || 0) + ((b.curl || 0) - (a.curl || 0)) * k }; }
  turn(n, x, y, z) { const o = this.j[n]; if (o) o.quaternion.multiply(Q.setFromEuler(E.set(x * R, y * R, z * R))); }
  // jaw 0 to 1; flap: how hard the wings beat; walk: meters a second
  update(dt, { flap = 0, walk = 0, breathe = 1 } = {}) {
    this.t += dt; this.pt += dt; this.wt += dt; this.flap += (flap - this.flap) * Math.min(1, dt * 3); this.walk += (walk - this.walk) * Math.min(1, dt * 4); const t = this.t, P = this.now(), wg = this.nowW(), J = this.j; for (const n in J) { J[n].quaternion.identity(); }
    for (const n in P) { if (n === 'y') continue; const a = P[n]; if (n.endsWith('L') && J[n]) { this.turn(n, a[0], a[1], a[2]); this.turn(n.slice(0, -1) + 'R', a[0], -a[1], -a[2]); } else this.turn(n, a[0], a[1], a[2]); }
    // a great slow breath: the chest lifts, the wings and the neck answer a little later
    const b = Math.sin(t * .95) * breathe, b2 = Math.sin(t * .95 - .7) * breathe; this.turn('chest', -1.3 * b, 0, 0); this.turn('neck1', 1.1 * b2, 0, 0); this.turn('neck2', .8 * b2, 1.2 * Math.sin(t * .33), 0); this.turn('head', -.8 * b2, 1.6 * Math.sin(t * .33 - .6), 0);
    for (let i = 1; i < 10; i++) this.turn('tail' + i, 0, (1.2 + i * .35) * Math.sin(t * .6 - i * .55) + (this.walk ? 3 * Math.sin(this.wp - i * .5) : 0), 0);
    // four slow feet
    this.wp += dt * this.walk * 1.55 / this.height * 5.2; if (this.walk > .03) { const w = Math.min(1, this.walk / 1.2), S = (o) => Math.sin(this.wp + o), up = (o) => Math.max(0, Math.cos(this.wp + o)); for (const [s, o] of [['L', 0], ['R', Math.PI]]) { this.turn('shoulder' + s, -20 * S(o) * w, 0, 0); this.turn('elbow' + s, 26 * up(o) * w, 0, 0); this.turn('paw' + s, (20 * S(o) - 14 * up(o)) * w, 0, 0); const q = o + Math.PI * .75; this.turn('thigh' + s, -16 * S(q) * w, 0, 0); this.turn('shin' + s, 20 * up(q) * w, 0, 0); this.turn('foot' + s, -18 * up(q) * w, 0, 0); this.turn('toes' + s, 14 * S(q) * w, 0, 0); } this.turn('chest', 0, 3 * S(0) * w, 0); }
    // wings
    this.fp += dt * (2.6 + this.flap * 1.6); const f = this.flap, a = Math.sin(this.fp) * f, l = Math.sin(this.fp - .8) * f; for (const [s, k] of [['L', 1], ['R', -1]]) { const A = wg.arm, F = wg.fore; const o = J['arm' + s]; o.quaternion.identity().multiply(Q2.setFromEuler(E.set(0, 0, k * (A[2] + 34 * a + 1.4 * b2) * R))).multiply(Q.setFromEuler(E.set(A[0] * R, k * A[1] * R, 0))); this.turn('fore' + s, F[0], k * F[1], k * (F[2] + 1.5 * b2)); this.turn('fore' + s, 0, k * -14 * l, 0); for (let i = 0; i < 4; i++) { const c = wg.curl || 0; this.turn(`f${i}a${s}`, l * -10, 0, k * wg.f[i]); this.turn(`f${i}b${s}`, -14 * l, 0, k * c * -.6); this.turn(`f${i}c${s}`, -16 * l, 0, k * c * -1.1); } }
    // eyes, head, jaw
    if (this.look && J.head) { this.root.updateMatrixWorld(true); J.neck1.getWorldPosition(V); W.copy(this.look).sub(V); const yaw = this.root.rotation.y, c = Math.cos(yaw), s = Math.sin(yaw), x = W.x * c - W.z * s, z = W.x * s + W.z * c, ty = Math.max(-1.3, Math.min(1.3, Math.atan2(x, z))) / R; J.head.getWorldPosition(V); W.copy(this.look).sub(V); const tx = Math.max(-40, Math.min(48, -Math.atan2(W.y, Math.hypot(W.x, W.z)) / R)), q = Math.min(1, dt * 1.6); this.lq[0] += (tx - this.lq[0]) * q; this.lq[1] += (ty - this.lq[1]) * q; } else { const q = Math.min(1, dt * 1.2); this.lq[0] -= this.lq[0] * q; this.lq[1] -= this.lq[1] * q; } const [lx, ly] = this.lq; for (const [n, k] of [['neck1', .22], ['neck2', .26], ['neck3', .22], ['head', .3]]) { this.turn(n, 0, ly * k, 0); } this.turn('neck1', lx * .3, 0, 0); this.turn('neck2', lx * .25, 0, 0); this.turn('head', lx * .3, 0, 0);
    this.jawNow += (this.jaw - this.jawNow) * Math.min(1, dt * 18); this.turn('jaw', this.jawNow * 24, 0, 0); this.turn('head', -this.jawNow * 5, 0, 0); this.blink -= dt; if (this.blink < -.34) this.blink = 2.5 + Math.random() * 5; this.u.dLid.value = Math.max(this.lids || 0, this.blink < 0 ? Math.sin(Math.min(1, -this.blink / .34) * Math.PI) : 0); this.u.dHeat.value += (this.heat - this.u.dHeat.value) * Math.min(1, dt * 2);
    this.inner.position.y = (-this.m.low + (P.y || 0)) * this.k; this.root.updateMatrixWorld(true);
  }
  get b() { return this.fake || (this.fake = { root: this.root, height: this.height, bones: { Head: this.j.head }, look: null }); }
  head(o) { return this.j.head.getWorldPosition(o).setY(o.y + this.height * .02); }
  mouth(o) { return o.set(0, -.06, .3).applyMatrix4(this.j.head.matrixWorld); }
  detail(i) { this.lod.forEach((l, k) => l.forEach((q) => { q.visible = k === Math.min(i, this.lod.length - 1); })); }
}
