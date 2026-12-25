// Living things that are neither heroes nor foes of the ordinary kind: guardians, horses, lost cubs. The rules say where
// they are and what they are doing; this gives them weight, breath and a head that looks at somebody.
import * as THREE from 'three';
import { Body } from './people.js';
import { bound } from './glass.js';
import { Owl } from './owl.js';
const Q1 = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), M = new THREE.Matrix4(), AX = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), V = new THREE.Vector3();
const near = (a, b, k) => a + (b - a) * k, arc = (a, b, k) => { let d = b - a; while (d > Math.PI) d -= 6.28319; while (d < -Math.PI) d += 6.28319; return a + d * k; };
// how each pose sits on the ground: sink (part of the height), pitch, roll, how far the head goes down (+) or up (-), and the pace of the breath
const POSE = { stand: [0, 0, 0, 0, 1.6], look: [0, 0, 0, -.12, 1.6], lie: [.36, 0, .04, .42, 1.1], sleep: [.38, 0, .1, .5, .8], kneel: [.2, .2, 0, .3, 2.6], sit: [.1, -.36, 0, .15, 1.4], howl: [.02, -.12, 0, -.85, 1], wind: [.05, .06, 0, .45, 5], dazed: [.04, .03, .05, .5, 3], limp: [.02, .03, .03, .25, 2],
  // what a bear can be when he holds still, and how he carries things
  tree: [-.2, -1.3, .05, -.7, .7], hill: [.4, .06, 0, .75, .9], hay: [.12, -.46, 0, .62, 1.1], church: [-.24, -1.12, 0, .55, 1.2], reach: [.1, .14, 0, .5, 1.6], carry: [0, 0, 0, -.08, 2.2], barrow: [.03, -.04, 0, .1, 3] };
const WHAT = { bear: ['bear', 4.4], oldlady: ['tickler', 4.1], gray: ['wolf', 1.75], wolf: ['wolf', 1.1], pup: ['wolf', .52], biscuit: ['horse', 2.05], owlet: ['owl', .34] };
export const beastModel = (id) => (WHAT[id.replace(/\d+$/, '')] || [id])[0];

class Beast {
  constructor(o, m, group) {
    this.id = o.id; const key = o.id.replace(/\d+$/, ''), [, h] = WHAT[key] || [0, 1]; this.key = key; this.height = o.h || h; this.p = [...POSE.stand]; this.g = group; this.face = o.f || 0; this.free = o.free ? 1 : 0; this.t = (o.x + o.z) % 7; this.v = 0;
    if (key === 'owlet') { this.owl = new Owl(m, { height: this.height }); this.root = this.owl.root; group.add(this.root); return; }
    this.mat = bound(m.mat); this.u = this.mat.userData.u; this.u.gFree.value = this.free; this.b = new Body(m, { height: this.height, mat: this.mat, idle: 'none', seed: this.t }); this.root = new THREE.Group(); this.tilt = new THREE.Group(); this.root.add(this.tilt); this.tilt.add(this.b.root); group.add(this.root); this.b.root.rotation.order = 'YXZ';
  }
  // turns a bone round an axis of the whole animal, whatever the bone's own axes are
  bend(n, x, y = 0, z = 0) { const b = this.b.bones[n]; if (!b) return; b.parent.updateWorldMatrix(true, false); Q1.setFromRotationMatrix(M.extractRotation(b.parent.matrixWorld)); const f = this.face; Q2.setFromAxisAngle(AX.set(Math.cos(f), 0, -Math.sin(f)), x); if (y) Q2.premultiply(Q3.setFromAxisAngle(UP, y)); if (z) Q2.premultiply(Q3.setFromAxisAngle(AX.set(Math.sin(f), 0, Math.cos(f)), z)); b.quaternion.premultiply(Q1.clone().invert().multiply(Q2).multiply(Q1)); }
  update(g, o, dt, fx) {
    const r = this.root, had = this.px !== undefined, jump = !had || Math.hypot(o.x - this.px, o.z - this.pz) > 4, sp = jump || dt <= 0 ? 0 : Math.hypot(o.x - this.px, o.z - this.pz) / Math.max(dt, .001); this.px = o.x; this.pz = o.z; this.v += ((o.v ?? Math.min(sp, 16)) - this.v) * Math.min(1, dt * 6); this.t += dt; if (jump) { this.face = o.f; this.x = o.x; this.y = o.y; this.z = o.z; }
    const k = Math.min(1, dt * 14); this.x = near(this.x, o.x, k); this.y = near(this.y, o.y, Math.min(1, dt * 9)); this.z = near(this.z, o.z, k); this.face = arc(this.face, o.f, Math.min(1, dt * 7)); r.position.set(this.x, this.y, this.z); r.rotation.y = this.face; r.visible = !o.hide; if (o.hide) return;
    if (this.owl) { const h = o.look || g.leader(); this.owl.update(dt, { fly: o.fly ? 1 : 0, look: V.set(h.x, h.y + h.h * .9, h.z) }); return; }
    const P = POSE[o.pose || 'stand'] || POSE.stand, e = Math.min(1, dt * 4), p = this.p; for (let i = 0; i < 5; i++) p[i] = jump ? P[i] : near(p[i], P[i], e); const H = this.height, br = Math.sin(this.t * p[4]); this.free = near(this.free, o.free ? 1 : 0, Math.min(1, dt * .8)); this.u.gFree.value = this.free; this.u.gWind.value = near(this.u.gWind.value, o.pose === 'wind' ? 1.2 : 0, e); this.u.gCrack.value = near(this.u.gCrack.value, o.crack || 0, e); this.u.gCold.value = near(this.u.gCold.value, o.cold ? 1 : 0, e); this.u.gGone.value = o.gone || 0;
    const T = this.tilt; T.position.y = -p[0] * H + (this.key === 'oldlady' ? Math.abs(Math.sin(this.t * 3)) * .1 + (o.hang || 0) : 0); T.rotation.x = p[1] + (o.pitch || 0); T.rotation.z = p[2] * (o.pose === 'dazed' ? Math.sin(this.t * 3) * 2 : 1) + (o.roll || 0); const s = 1 + .012 * br * (p[0] > .1 ? 1.8 : 1); T.scale.set(s, 1 + .01 * br, 1); this.b.root.rotation.y = 0; this.b.update(dt, { speed: p[0] > .15 ? 0 : this.v });
    if (this.key === 'oldlady') { T.rotation.z += Math.sin(this.t * 2.3) * .03; T.rotation.x += o.pose === 'wind' ? -.22 : 0; return; } r.updateMatrixWorld(true);
    // the head: where the pose holds it, and a glance at whoever matters
    let yaw = 0, up = 0; const l = o.look === undefined ? g.leader() : o.look; if (l && p[3] < .3) { yaw = Math.max(-.9, Math.min(.9, arc(0, Math.atan2(l.x - this.x, l.z - this.z) - this.face, 1))); if (Math.abs(arc(0, Math.atan2(l.x - this.x, l.z - this.z) - this.face, 1)) > 2) yaw = 0; } this.hy = near(this.hy || 0, yaw * (this.v > 3 ? .3 : 1), Math.min(1, dt * 2.5)); const a = p[3] + up + .03 * br; this.bend('neck1', a * .55, this.hy * .5); this.b.root.updateMatrixWorld(true); this.bend('head', a * .45 + (o.pose === 'howl' ? .1 : 0), this.hy * .45, o.pose === 'look' ? .16 : 0); r.updateMatrixWorld(true);
    if (o.pose === 'howl' && Math.random() < dt * 16) { this.b.bones.head.getWorldPosition(V); fx.wind(V.x, V.y + .3, V.z, Math.sin(this.face) * 3, Math.cos(this.face) * 3, 1); } if (o.pose === 'wind' && Math.random() < dt * 12) fx.dust(this.x + Math.sin(this.face) * 1.6, this.y, this.z + Math.cos(this.face) * 1.6, 2, 1.4); if (this.v > 6 && this.key === 'bear' && !o.soft && Math.random() < dt * 14) fx.dust(this.x, this.y, this.z, 3, 1.8);
    if (o.breath && Math.sin(g.s.t * 1.6) > .55 && Math.random() < dt * 9) { this.b.bones.head.getWorldPosition(V); const s = Math.sin(this.face), c = Math.cos(this.face); fx.one(V.x + s * 1.7, V.y - .55, V.z + c * 1.7, s * .8, -.1, c * .8, { c: [.55, .6, .66], k: 5, solid: 1, life: 1.3, size: .55, a: .1, grow: 1.2 }); }
  }
  head(o) { if (this.owl) return o.copy(this.root.position).setY(this.root.position.y + this.height * .8); const b = this.b.bones.head; return b ? b.getWorldPosition(o) : o.copy(this.root.position).setY(this.root.position.y + this.height * .7); }
  dispose() { this.root.removeFromParent(); if (this.mat) this.mat.dispose(); }
}
const Q3 = new THREE.Quaternion();

export class Beasts {
  // the guardian of this fight, for whoever wants a line drawn round it
  big() { const B = this.v.g.s.boss, b = B && this.m.get(B.id); return b && b.root; }
  constructor(view) { this.v = view; this.m = new Map(); this.eyes = view.g.def.eyes ? new Eyes(view) : null; }
  static models(c) { return [...new Set((c.creatures || []).map(beastModel))]; }
  list(g) {
    const s = g.s, l = g.def.beasts ? g.def.beasts(g).filter(Boolean) : [], B = s.boss || s.beast, C = s.chase, m = s.mount;
    if (B && !this.v.kit[B.id] && this.v.M[beastModel(B.id)]) { const st = B.st; l.push({ id: B.id, x: B.x, y: B.y, z: B.z, f: B.face, crack: B.act > 1 ? .35 : 0, pose: st === 'wind' ? 'wind' : st === 'dazed' ? 'dazed' : st === 'kneel' ? 'kneel' : st === 'lie' ? 'lie' : st === 'strike' && B.id === 'oldlady' ? 'wind' : 'stand', pitch: st === 'strike' ? .2 : 0, breath: 1 }); }
    if (C && this.v.M.bear) l.push({ id: 'bear', x: C.x, y: C.y, z: C.z, f: C.yaw, v: Math.max(C.sp, 3), look: null, breath: 1 }); if (m && (!m.kind || m.kind === 'bear') && m.x !== undefined && this.v.M.bear) l.push({ id: 'bear', x: m.x, y: m.y - (m.kind ? 2.6 : 0), z: m.z, f: m.yaw, v: m.sp, free: 1, look: null }); return l;
  }
  update(dt) {
    const g = this.v.g, l = this.list(g), on = new Set(); for (const o of l) { if (on.has(o.id)) continue; on.add(o.id); let b = this.m.get(o.id); if (!b) { const m = this.v.M[beastModel(o.id)]; if (!m) continue; b = new Beast(o, m, this.v.g.def.guise ? this.v.scene : this.v.people); this.m.set(o.id, b); } b.update(g, o, dt, this.v.fx); } for (const [id, b] of this.m) if (!on.has(id)) b.root.visible = false; if (this.eyes) this.eyes.update(g, dt);
  }
  get(id) { const b = this.m.get(id); return b && b.root.visible ? b : null; }
  dispose() { for (const b of this.m.values()) b.dispose(); this.m.clear(); if (this.eyes) this.eyes.o.removeFromParent(); }
}
// pairs of eyes in the fog of the far bank. They keep pace, and they go out when somebody looks straight at them
class Eyes {
  constructor(v) { this.v = v; this.n = 7; const g = new THREE.SphereGeometry(.035, 8, 6); this.o = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ color: new THREE.Color(3.4, 2.2, .7), fog: false }), this.n * 2); this.o.frustumCulled = false; v.scene.add(this.o); this.d = Array.from({ length: this.n }, (_, i) => ({ at: 0, blink: i * 1.3, k: 0 })); }
  update(g, dt) { const w = g.world, O = this.D || (this.D = new THREE.Object3D()), [a, b, side] = g.def.eyes[0], on = g.s.prog > a - 6 && g.s.prog < b; this.o.visible = on; if (!on) return; this.d.forEach((e, i) => { const want = g.s.prog + 4 + (i * 5.3) % 19; e.at = e.at ? near(e.at, want, Math.min(1, dt * (.5 + .13 * i))) : want; e.blink -= dt; if (e.blink < -.16) e.blink = 1.5 + (i * 37 % 10) / 3; const p = w.at(e.at, side - (i % 3) * .5), y = w.height(p.x, p.z) + .8 + (i % 2) * .15, c = this.v.cam3.position, f = Math.atan2(c.x - p.x, c.z - p.z), far = Math.hypot(c.x - p.x, c.z - p.z), s = e.blink < 0 ? .01 : Math.max(1, far / 10); for (const q of [0, 1]) { O.position.set(p.x + Math.cos(f) * (q - .5) * .17 * (.6 + .4 * s), y, p.z - Math.sin(f) * (q - .5) * .17 * (.6 + .4 * s)); O.scale.set(s, s, s); O.updateMatrix(); this.o.setMatrixAt(i * 2 + q, O.matrix); } }); this.o.instanceMatrix.needsUpdate = true; }
}
