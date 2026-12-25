// Bodies that move: the family, townspeople, guardians and everything with a skeleton.
// Legs carry on while arms do something else; feet keep the pace of the ground; heads look at what matters.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone } from 'three/addons/utils/SkeletonUtils.js';
import { MeshoptDecoder } from '../../vendor/meshopt/meshopt_decoder.mjs';
import { patch } from './air.js';
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), have = new Map(), HIP = 1.0171874;
const url = (n) => new URL(`../../assets/models/${n}.glb`, import.meta.url).href;
export const HEIGHT = { michael: 1.92, vanessa: 1.76, joshua: 1.32, daniel: 1.08, keeper: 1.8, renee: 1.66, guard: 2.05, archer: 1.8, baker: 1.74, fiddler: 1.8, townsman: 1.82, townswoman: 1.7, snowling: 1.0, clinker: .95, golem: 6.2, yeti: 5.4, gargoyle: 5.2, bear: 4.4, horse: 2.05, wolf: 1.0, tickler: .8, owl: .62, wheel: .72, lantern: .34 };
const UP = /^(Spine|neck|Head|head|Left(Shoulder|Arm|ForeArm|Hand)|Right(Shoulder|Arm|ForeArm|Hand))/;
let library = null; export const movements = () => library || (library = loader.loadAsync(url('movements')).then((g) => { const m = {}; for (const c of g.animations) m[c.name] = c; return m; }));

// one model: loaded once, measured, shared by every copy of it
export function model(name) { if (!have.has(name)) have.set(name, loader.loadAsync(url(name)).then(async (g) => prepare(name, g, await movements()))); return have.get(name); }
export const forget = (keep = []) => { for (const [k, p] of have) if (!keep.includes(k)) { p.then((m) => m.scene.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); for (const v of Object.values(o.material)) if (v && v.isTexture) v.dispose(); o.material.dispose(); } })); have.delete(k); } };
function prepare(name, g, lib) {
  const s = g.scene; s.updateMatrixWorld(true); const box = new THREE.Box3(); let skinned = false, mat = null; s.traverse((o) => { if (o.isMesh) { if (o.isSkinnedMesh) { skinned = true; o.computeBoundingBox(); box.union(o.boundingBox.clone().applyMatrix4(o.matrixWorld)); } else box.expandByObject(o); mat = o.material; } });
  if (mat.map) mat.map.anisotropy = 8; mat.envMapIntensity = 1; const hips = s.getObjectByName('Hips'), rest = {}; s.traverse((o) => { if (o.isBone) rest[o.name] = { q: o.quaternion.clone(), p: o.position.clone() }; });
  const m = { name, scene: s, mat, tall: box.max.y - box.min.y, low: box.min.y, wide: box.max.x - box.min.x, skinned, hips: hips ? hips.position.clone() : null, clips: {}, rest, split: new Map() };
  for (const c of g.animations) m.clips[c.name] = c; m.hipK = hips ? hips.position.y / HIP : 1; if (hips) for (const n in lib) if (!m.clips[n]) m.clips[n] = fit(lib[n], m);
  if (skinned) { m.pace = { Walk: pace(m, 'Walk'), Run: pace(m, 'Run') }; } return m;
}
// a library movement put on another body: the hips keep their own height, and nobody slides off sideways
function fit(clip, m) { return new THREE.AnimationClip(clip.name, clip.duration, clip.tracks.filter((t) => m.rest[t.name.split('.')[0]]).map((t) => { if (!t.name.startsWith('Hips.position')) return t; const v = t.values.slice(), n = v.length / 3, ax = v[0], az = v[2]; for (let i = 0; i < n; i++) { const k = i / Math.max(1, n - 1), dx = (v[(n - 1) * 3] - ax) * k, dz = (v[(n - 1) * 3 + 2] - az) * k; let x = v[i * 3] - ax - dx, z = v[i * 3 + 2] - az - dz; const l = Math.hypot(x, z), c = l > .12 ? .12 / l : 1; v[i * 3] = m.hips.x + x * c * m.hipK; v[i * 3 + 1] = v[i * 3 + 1] * m.hipK; v[i * 3 + 2] = m.hips.z + z * c * m.hipK; } return new THREE.VectorKeyframeTrack(t.name, t.times, v); })); }
// how fast the ground passes under the feet of a walk or a run, in the model's own size
function pace(m, n) { const clip = m.clips[n]; if (!clip) return 1.4; const s = clone(m.scene), mx = new THREE.AnimationMixer(s); mx.clipAction(clip).play(); const feet = []; s.traverse((o) => { if (o.isBone && /(ToeBase|Toe\.[LR])$/.test(o.name)) feet.push(o); }); if (!feet.length) return n === 'Run' ? 4 : 1.4; const N = 24, P = feet.map(() => []), v = new THREE.Vector3(); for (let i = 0; i <= N; i++) { mx.setTime(clip.duration * i / N * .999); s.updateMatrixWorld(true); feet.forEach((f, k) => P[k].push(f.getWorldPosition(v).clone())); } const S = []; for (const p of P) { const low = Math.min(...p.map((q) => q.y)); for (let i = 0; i < N; i++) if (p[i].y < low + .035 * m.tall && p[i + 1].y < low + .035 * m.tall) S.push(-(p[i + 1].z - p[i].z) / (clip.duration / N)); } S.sort((a, b) => a - b); return Math.max(.3, S.length ? S[Math.floor(S.length * .6)] : 1.4); }
const halves = (m, n) => { if (m.split.has(n)) return m.split.get(n); const c = m.clips[n]; if (!c) return null; const r = { up: new THREE.AnimationClip(n + '+', c.duration, c.tracks.filter((t) => UP.test(t.name))), low: new THREE.AnimationClip(n + '-', c.duration, c.tracks.filter((t) => !UP.test(t.name))) }; m.split.set(n, r); return r; };

// Whoever is near is drawn finely, but the shadow is cast by the coarse figure: nobody can tell, and it is half of the triangles.
// Both figures hang on the same bones, so nothing is moved twice. Whoever has left the scene is forgotten here too.
const CASTERS = new Set(); export const noCasters = () => CASTERS.clear(); // at the end of a chapter
export function coarseShadows(renderer) {
  const map = renderer.shadowMap, draw = map.render; map.render = (...a) => coarsely(() => draw.apply(map, a));
}
// the same for whatever else shows the figures a second time, such as a floor that mirrors
export function coarsely(draw, all = false) {
  const on = []; for (const b of CASTERS) { if (!b.root.parent) { if (b.stood) CASTERS.delete(b); continue; } b.stood = 1; const [fine, coarse] = [b.lod[0][0], b.lod[1][0]]; if (!fine.visible || !(all || fine.castShadow)) continue; fine.visible = false; coarse.visible = true; on.push(fine, coarse); }
  draw(); for (let i = 0; i < on.length; i += 2) { on[i].visible = true; on[i + 1].visible = false; }
}
const Q = new THREE.Quaternion(), QE = new THREE.Euler(), QW = new THREE.Quaternion(), QP = new THREE.Quaternion(), V1 = new THREE.Vector3(), V2 = new THREE.Vector3(), AX = new THREE.Vector3();
export class Body {
  constructor(m, { height = HEIGHT[m.name] || m.tall, mat = null, idle = 'Idle', walk = 'Walk', run = 'Run', shadow = true, seed = 0 } = {}) {
    this.m = m; this.root = new THREE.Group(); const s = this.inner = m.skinned ? clone(m.scene) : m.scene.clone(); this.k = height / m.tall; this.height = height; s.scale.multiplyScalar(this.k); s.position.y = -m.low * this.k; this.root.add(s); this.bones = {}; this.lod = []; this.mats = mat ? [mat] : [m.mat];
    s.traverse((o) => { if (o.isBone) this.bones[o.name.replace('.', '')] = o; if (o.isMesh) { if (mat) o.material = mat; o.castShadow = shadow; o.receiveShadow = true; o.frustumCulled = false; const i = /lod1/.test(o.name) || /lod1/.test(o.parent.name) ? 1 : 0; (this.lod[i] = this.lod[i] || []).push(o); } }); this.detail(0);
    // whoever is out of the picture is not drawn. The size three.js works out is that of the figure at rest; this one has room for a leap or a somersault
    if (m.skinned) { this.root.updateMatrixWorld(true); for (const l of this.lod) for (const o of l) { o.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, height * .5, 0), height * 1.8).applyMatrix4(new THREE.Matrix4().copy(o.matrixWorld).invert()); o.frustumCulled = true; } }
    if (m.skinned) { this.mx = new THREE.AnimationMixer(s); const A = (n) => { const c = m.clips[n]; if (!c) return null; const a = this.mx.clipAction(c); a.play(); a.setEffectiveWeight(0); a.time = (seed * .37 % 1) * c.duration; return a; }; this.idle = A(idle) || A('Walk'); this.walk = A(walk); this.run = A(run); if (!m.clips[idle] && this.idle) this.idle.timeScale = 0; this.still = !m.clips[idle]; }
    this.proud = idle !== 'Listening_Gesture' ? 0 : m.name === 'keeper' ? -.9 : .4; this.shots = []; this.w = { walk: 0, run: 0 }; this.lean = 0; this.turn = 0; this.look = null; this.lookK = 0; this.lookQ = [0, 0]; this.t = seed * 3.1; this.speed = 0; this.sway = 1; this.y0 = 0;
    if (m.skinned && this.lod.length > 1 && this.lod[0].length === 1 && this.lod[1].length === 1 && this.lod[0][0].skeleton.bones.length === this.lod[1][0].skeleton.bones.length) { this.lod[1][0].skeleton = this.lod[0][0].skeleton; CASTERS.add(this); }
  }
  detail(i) { if (this.now === i) return; this.now = i; const n = Math.min(i, this.lod.length - 1); this.lod.forEach((l, k) => l.forEach((o) => { o.visible = k === n; })); }
  shadow(on) { for (const l of this.lod) for (const o of l) o.castShadow = on; }
  bone(n) { return this.bones[n]; }
  // a movement on top of standing, walking or running. legs: 0 only the arms, 1 the whole body, .5 whole when standing still
  play(name, { from = 0, to = 0, speed = 1, fade = .1, out = .18, loop = false, hold = false, legs = .5, weight = 1, tag = '' } = {}) {
    if (!this.mx) return null; const h = halves(this.m, name); if (!h) return null; if (tag) for (const o of this.shots) if (o.tag === tag) o.end = true; const mk = (c) => { const q = c.clone(); const a = this.mx.clipAction(q); a.play(); a.setLoop(loop ? THREE.LoopRepeat : THREE.LoopOnce); a.clampWhenFinished = true; a.time = from; a.timeScale = 0; a.setEffectiveWeight(0); return a; };
    const s = { name, up: mk(h.up), low: mk(h.low), t: from, from, to: to || h.up.duration, speed, fade, out, loop, hold, legs, weight, w: 0, tag, end: false }; this.shots.push(s); if (this.shots.length > 5) this.shots[0].end = true; return s;
  }
  stop(tag, out) { for (const s of this.shots) if (!tag || s.tag === tag) { s.end = true; if (out) s.out = out; } }
  playing(tag) { return this.shots.some((s) => s.tag === tag && !s.end); }
  update(dt, { speed = 0, turn = 0, lean = 0, air = 0, breathe = 1 } = {}) {
    this.t += dt; const m = this.m; if (!this.mx) return; const k = Math.min(1, dt * 9); this.speed += (speed - this.speed) * Math.min(1, dt * 14); const v = this.speed, pw = m.pace.Walk * this.k, pr = m.pace.Run * this.k;
    // stand, walk and run flow into each other by speed
    const mid = Math.min(pr * .72, pw * 1.75), r = THREE.MathUtils.clamp((v - pw * 1.05) / Math.max(.3, mid - pw * 1.05), 0, 1), w = THREE.MathUtils.clamp(v / (pw * .55), 0, 1); this.w.walk += (w * (1 - r) - this.w.walk) * k; this.w.run += (w * r - this.w.run) * k; const st = Math.max(0, 1 - this.w.walk - this.w.run);
    if (this.walk) { this.walk.setEffectiveWeight(this.w.walk); this.walk.timeScale = THREE.MathUtils.clamp(v / pw, .35, 1.9); } if (this.run) { this.run.setEffectiveWeight(this.w.run); this.run.timeScale = THREE.MathUtils.clamp(v / pr, .55, 1.7); } if (this.walk && this.run && r > 0 && r < 1) this.run.time = this.walk.time / this.walk.getClip().duration * this.run.getClip().duration; if (this.idle) this.idle.setEffectiveWeight(st);
    for (const s of this.shots) { s.t += dt * s.speed; if (s.t > s.to) { if (s.loop) s.t = s.from + (s.t - s.to) % Math.max(.01, s.to - s.from); else { s.t = s.to; if (!s.hold) s.end = true; } } else if (!s.loop && !s.hold && s.to - s.t < s.out * s.speed) s.end = true; s.w += (s.end ? -dt / s.out : dt / s.fade); s.w = THREE.MathUtils.clamp(s.w, 0, 1); const e = s.w * s.w * (3 - 2 * s.w) * s.weight, over = (x) => Math.min(400, x / Math.max(.0025, 1 - x)); const lg = s.legs === .5 ? st : s.legs; s.up.setEffectiveWeight(over(e)); s.low.setEffectiveWeight(over(e * lg)); s.up.time = s.low.time = s.t; }
    if (this.shots.some((s) => s.end && s.w <= 0)) this.shots = this.shots.filter((s) => { if (s.end && s.w <= 0) { for (const a of [s.up, s.low]) { a.stop(); const c = a.getClip(); this.mx.uncacheAction(c); this.mx.uncacheClip(c); } return false; } return true; });
    // what was turned by hand last time is taken back first: the mixer does not write a bone again whose movement stands still, and small turns would pile up into a bow
    const L = this.laid || (this.laid = Object.entries(this.bones).filter(([n]) => !/Hand.+\d$/.test(n)).map(([, o]) => [o, o.quaternion.clone()])); for (const [o, q] of L) o.quaternion.copy(q); this.mx.update(dt); for (const [o, q] of L) q.copy(o.quaternion); const B = this.bones, tw = (b, x, y, z) => { if (b) b.quaternion.multiply(Q.setFromEuler(QE.set(x, y, z))); };
    // leaning into speed and turns, breathing, and the small differences between people
    this.lean += (lean - this.lean) * Math.min(1, dt * 7); this.turn += (turn - this.turn) * Math.min(1, dt * 6); if (B.Spine02) { tw(B.Hips, this.lean * .35, 0, this.turn * .10); tw(B.Spine02, this.lean * .3, 0, 0); tw(B.Spine01, this.lean * .25, this.turn * .12, 0); const br = Math.sin(this.t * 1.55) * .012 * breathe * (st + .3); tw(B.Spine, br, 0, 0); tw(B.neck, -br - this.lean * .3, 0, 0); }
    // the movement they stand with bows the head, as if everybody were listening to a child: a little straighter. The Keeper was made with his chin up: his comes down
    if (this.proud && B.Spine01) { let u = st * this.proud; for (const s of this.shots) u *= 1 - s.w * s.weight; if (u) { tw(B.Spine02, -.07 * u, 0, 0); tw(B.Spine01, -.07 * u, 0, 0); tw(B.neck, -.1 * u, 0, 0); tw(B.Head, -.16 * u * (1 - this.lookK), 0, 0); } }
    if (air && B.LeftUpLeg) { const a = air; tw(B.LeftUpLeg, -.55 * a, 0, 0); tw(B.LeftLeg, .8 * a, 0, 0); tw(B.RightUpLeg, .1 * a, 0, 0); tw(B.RightLeg, .55 * a, 0, 0); }
    if (this.look || this.lookK > .01) this.gaze(dt);
  }
  // the head goes first, the neck helps, and the eyes do the rest
  gaze(dt) {
    const h = this.bones.Head, n = this.bones.neck; if (!h || !n) return; this.lookK += ((this.look ? 1 : 0) - this.lookK) * Math.min(1, dt * 4); if (this.look) { h.updateWorldMatrix(true, false); V1.setFromMatrixPosition(h.matrixWorld); V2.copy(this.look).sub(V1); const yaw = this.root.rotation.y, c = Math.cos(-yaw), s = Math.sin(-yaw), x = V2.x * c + V2.z * s, z = -V2.x * s + V2.z * c; let a = Math.atan2(x, z), b = Math.atan2(V2.y, Math.hypot(x, z)); if (Math.abs(a) > 1.9) a = 0; a = THREE.MathUtils.clamp(a, -1.05, 1.05); b = THREE.MathUtils.clamp(b, -.5, .6);
      // from where the movement holds the head to where it should look
      if (!this.m.headRest) { const o = this.m.scene.getObjectByName('Head'); this.m.scene.updateMatrixWorld(true); this.m.headRest = new THREE.Matrix4().extractRotation(o.matrixWorld).invert(); } M1.extractRotation(h.matrixWorld).multiply(this.m.headRest); const fx = M1.elements[8], fy = M1.elements[9], fz = M1.elements[10], rx = fx * c + fz * s, rz = -fx * s + fz * c, k2 = 1 / .95; a = THREE.MathUtils.clamp((a - Math.atan2(rx, rz)) * k2, -1.15, 1.15); b = THREE.MathUtils.clamp((b - Math.asin(THREE.MathUtils.clamp(fy, -1, 1))) * k2, -.8, .8); this.lookQ[0] += (a - this.lookQ[0]) * Math.min(1, dt * 5); this.lookQ[1] += (b - this.lookQ[1]) * Math.min(1, dt * 5); }
    for (const [o, k] of [[n, .4], [h, .55]]) { const p = o.parent; p.updateWorldMatrix(true, false); QP.setFromRotationMatrix(M1.extractRotation(p.matrixWorld)); QW.setFromAxisAngle(AX.set(0, 1, 0), this.lookQ[0] * k * this.lookK); const yaw = this.root.rotation.y; Q.setFromAxisAngle(AX.set(Math.cos(yaw), 0, -Math.sin(yaw)), -this.lookQ[1] * k * this.lookK); QW.multiply(Q); Q.copy(QP).invert().multiply(QW).multiply(QP); o.quaternion.premultiply(Q); }
  }
  // puts a thing into a hand, in meters whatever the size of the body
  hold(obj, bone, pos = [0, 0, 0], rot = [0, 0, 0]) { const b = this.bones[bone]; if (!b) return; b.updateWorldMatrix(true, false); const s = b.getWorldScale(V1).x / (this.root.scale.x || 1); const g = new THREE.Group(); g.scale.setScalar(1 / s); g.position.set(...pos).multiplyScalar(1 / s); g.rotation.set(...rot); g.add(obj); b.add(g); return g; }
}
const M1 = new THREE.Matrix4();
export const loadGlb = (n) => loader.loadAsync(url(n));
// skin and cloth keep a soft edge toward the light, so nobody sinks into a dark wood
// a warm edge toward the sun, and a little light from the camera's side, so that nobody we love is ever a black shape
export function warmEdge(mat, k = .35, fill = 0) { return patch(mat, (s) => { s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>').replace('#include <opaque_fragment>', `{ vec3 vv=normalize(vViewPosition); float fr=pow(1.0-clamp(dot(normal,vv),0.0,1.0),3.0); vec3 L=normalize((viewMatrix*vec4(aSun,0.0)).xyz); float bk=clamp(dot(normal,L)*.6+.4,0.0,1.0)*clamp(1.0-dot(vv,L),0.0,1.0); outgoingLight+=diffuseColor.rgb*(aWarm*bk*1.1+aCool*1.2)*fr*${k.toFixed(2)}*2.0; outgoingLight+=diffuseColor.rgb*mix(aCool,aWarm,.4)*(.25+.75*clamp(dot(normal,normalize(vv+vec3(-.35,.7,0.))),0.0,1.0))*${fill.toFixed(2)}; }\n#include <opaque_fragment>`); }, 'edge' + k + '-' + fill); }
// thighs forward, shins down: how anybody sits on a chair
const SQ = new THREE.Quaternion(), SE = new THREE.Euler();
export function seat(b, k = 1) { const B = b.bones, tw = (o, x, y = 0, z = 0) => { if (o) o.quaternion.multiply(SQ.setFromEuler(SE.set(x, y, z))); }; tw(B.LeftUpLeg, -1.48 * k, 0, .06 * k); tw(B.RightUpLeg, -1.48 * k, 0, -.06 * k); tw(B.LeftLeg, 1.45 * k); tw(B.RightLeg, 1.45 * k); }

// both arms straight up and the weight of a door on them. Each bone is turned until it points where it should, whatever clip is under it
const PA = new THREE.Vector3(), PB = new THREE.Vector3(), PQ = new THREE.Quaternion(), PW = new THREE.Quaternion(), PI_ = new THREE.Quaternion();
export function point(bone, child, dir, k = 1) { if (!bone || !child) return; bone.updateWorldMatrix(true, false); child.updateWorldMatrix(false, false); PA.setFromMatrixPosition(bone.matrixWorld); PB.setFromMatrixPosition(child.matrixWorld).sub(PA).normalize(); PQ.setFromUnitVectors(PB, dir); PI_.identity().slerp(PQ, k); bone.parent.getWorldQuaternion(PW); bone.quaternion.premultiply(PW.clone().invert().multiply(PI_).multiply(PW)); }
const UPW = new THREE.Vector3();
// on a step: thighs forward, feet on the step below, hands on the knees. Pointed bone by bone like the rest here, because skeletons differ in which way a knee turns
export function onStep(b, yaw, k = 1) { const B = b.bones, c = Math.cos(yaw), s = Math.sin(yaw), go = (bone, child, x, y, z) => point(bone, child, UPW.set(x * c + z * s, y, -x * s + z * c).normalize(), k); for (const [S, e] of [['Left', 1], ['Right', -1]]) { go(B[S + 'UpLeg'], B[S + 'Leg'], e * .2, .2, 1); go(B[S + 'Leg'], B[S + 'Foot'], e * .02, -.86, .42); go(B[S + 'Foot'], B[S + 'ToeBase'], e * .15, -.3, 1); go(B[S + 'Arm'], B[S + 'ForeArm'], e * .3, -1, .28); go(B[S + 'ForeArm'], B[S + 'Hand'], e * -.12, -.42, 1); } }
export function overhead(b, yaw, k = 1) { const B = b.bones, c = Math.cos(yaw), s = Math.sin(yaw), go = (bone, child, x, y, z) => point(bone, child, UPW.set(x * c + z * s, y, -x * s + z * c).normalize(), k); for (const [S, e] of [['Left', 1], ['Right', -1]]) { go(B[S + 'Arm'], B[S + 'ForeArm'], e * .5, 1, .32); go(B[S + 'ForeArm'], B[S + 'Hand'], e * .02, 1, .02); go(B[S + 'Hand'], B[S + 'HandEnd'] || (B[S + 'Hand'] && B[S + 'Hand'].children.find((o) => o.isBone)), 0, .35, 1); } }
