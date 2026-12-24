// Who is on the stage: the four heroes, the foes and whoever sleeps in the crystal, all following the rules engine.
import * as THREE from 'three';
import { outfit } from './rider.js';
import { Body, seat as onChair, model, warmEdge, HEIGHT } from './people.js';
import { Cape, Ribbon } from './cloth.js';
import { hollow, bound, shell, vines, cluster } from './glass.js';
import { block, join, at, tube, ball } from './shapes.js';
import { PART } from './kit.js';
import { Face } from './face.js';
import { T } from '../sim/tune.js';
import { MOVES } from '../sim/foes.js';
import { AIR } from './air.js';
import { color, bumps, surface } from './surface.js';
import { bellShape } from './forge.js';
import { kindle, kindling } from './cavern.js';
import { dist } from '../core/math.js';
const V = new THREE.Vector3(), lerp = (a, b, t) => a + (b - a) * t;
const CAPES = { michael: { tint: 0x6a2434, wide: .3, hem: .5, long: .72, back: .155, up: .05, chest: .135, skirt: .11 }, vanessa: { tint: 0x7d95bb, wide: .22, hem: .5, long: .66, back: .085, skirt: .125 }, daniel: { tint: 0xc4622a, wide: .27, hem: .5, long: .6, back: .09, chest: .1, skirt: .125 }, joshua: { tint: 0x2c6e4f, wide: .23, hem: .42, long: .5 }, keeper: { tint: 0x3a4660, wide: .28, hem: .56, long: .74 } };
// a whittled toy: real grain along the blade, darkened by hands
export const wooden = () => new THREE.MeshStandardMaterial({ map: color('planks'), normalMap: bumps('planks'), color: 0x9c8468, roughness: .85 });
const grain = (g) => { const p = g.attributes.position, uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { uv[i * 2] = (p.getX(i) + p.getZ(i)) * 1.1 + .31; uv[i * 2 + 1] = p.getY(i) * .55; } g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return g; };
// what is not hanging down is wound round the hand, three loops of it
const coil = () => { const l = []; for (let i = 0; i < 3; i++) { const g = new THREE.TorusGeometry(.062 + i * .006, .0085, 6, 22); g.rotateX(Math.PI / 2 + (i - 1) * .16); g.scale(1, 1, .8); g.translate(0, (i - 1) * .016, 0); l.push(g); } const m = new THREE.Mesh(join(l), new THREE.MeshStandardMaterial({ color: 0x7fa6d6, roughness: .45 })); m.castShadow = true; return m; };
const sword = () => { const m = new THREE.Mesh(grain(join([at(block(.055, .62, .02, { cut: .012, wob: 0 }), 0, .08, 0), at(block(.2, .035, .04, { cut: .012, wob: 0 }), 0, .06, 0), at(tube(.016, .016, .13, 8), 0, -.07, 0), at(ball(.024, 8), 0, -.08, 0)])), wooden()); m.castShadow = true; return m; };

export class Hero {
  constructor(id, m, group, props) {
    this.id = id; const mat = m.mat; if (!mat.userData.edge) { mat.userData.edge = 1; warmEdge(mat, .3, .75); } this.b = new Body(m, { idle: 'Listening_Gesture', height: T.heroes[id].height, seed: T.heroes[id].height * 7 }); group.add(this.b.root); this.g = group; this.px = null; const b = this.b, H = b.height;
    this.cape = new Cape(b, CAPES[id]); group.add(this.cape.mesh); warmEdge(this.cape.mesh.material, .3, .75); this.face = new Face(b, id);
    if (id === 'joshua') { this.item = sword(); this.item.scale.setScalar(1); this.grip = b.hold(this.item, 'RightHand', [0, .07, .02], [Math.PI / 2, 0, 0]); }
    // in a fight his arm goes through the wheel as through the straps of a shield; on the road he wears it on his back
    if (id === 'michael' && props.wheel) { this.item = props.wheel; group.add(this.item); this.slung = 1; this.carry = [b.hold(new THREE.Group(), 'LeftForeArm', [-.05, .15, -.085], [0, 2.1, 0]), b.hold(new THREE.Group(), 'Spine02', [0, .06, -.235], [-.12, Math.PI, .3])]; }
    if (id === 'daniel' && props.lantern) { this.item = props.lantern; this.grip = b.hold(this.item, 'LeftHand', [0, .06, 0], [0, 0, 0]); this.hang = true; }
    if (id === 'vanessa') { this.rope = new Ribbon({ n: 24, len: 1.5, flat: .017, tint: 0x4a7cc0 }); this.rope.rest = .34; this.rope.curl = .026; this.coil = b.hold(coil(), 'RightHand', [0, .075, .03], [0, 0, 0]); group.add(this.rope.mesh); }
    this.shell = null; this.blink = 0; this.face_ = 0; this.air = 0; this.idleT = 4 + H; this.hurt = 0;
  }
  // events that start a movement
  on(e) {
    const b = this.b, P = (n, o) => b.play(n, { tag: 'do', ...o });
    if (e.e === 'swing') { if (this.id === 'michael') P(e.i ? 'Shield_Push_Left' : 'Right_Hand_Sword_Slash', e.i ? { from: .72, to: 1.45, speed: 1.7, fade: .06 } : { from: .4, to: 1.05, speed: 1.45, fade: .06 }); else if (this.id === 'vanessa') P(e.i % 2 ? 'mage_soell_cast' : 'Right_Hand_Sword_Slash', e.i % 2 ? { from: .4, to: 1.05, speed: 2, fade: .05 } : { from: .4, to: 1, speed: 2.1, fade: .05 }); else P(e.i % 2 ? 'Double_Combo_Attack' : 'Right_Hand_Sword_Slash', e.i % 2 ? { from: e.i === 3 ? .95 : .25, to: e.i === 3 ? 1.6 : .8, speed: 2.5, fade: .04 } : { from: .42, to: .98, speed: 2.7, fade: .04 }); }
    if (e.e === 'windup') this.id === 'michael' ? P('Shield_Push_Left', { from: .5, to: 1.6, speed: 1, legs: 1 }) : this.id === 'vanessa' ? P('mage_soell_cast', { from: .2, to: 1.2, speed: 1.2, legs: 1 }) : P('Double_Combo_Attack', { from: .1, to: 1.05, speed: this.id === 'joshua' ? 1.9 : 1.5, legs: 1 });
    if (e.e === 'gift') { if (e.k === 'dash') P('RunFast', { from: .05, to: .3, speed: .9, fade: .05, legs: 1 }); if (e.k === 'spark') P('mage_soell_cast', { from: .55, to: 1.15, speed: 2.1, fade: .06 }); if (e.k === 'frost') P('mage_soell_cast', { from: .35, to: 1.25, speed: 1.9, fade: .06, legs: 1 }); if (e.k === 'slam') P('Charged_Spell_Cast', { from: .26, to: .95, speed: 1.1, fade: .08, legs: 1 }); if (e.k === 'windRun') P('RunFast', { loop: true, legs: 1, speed: 1.4, hold: true }); if (e.k === 'littleSun') P('Charged_Spell_Cast', { from: 1.6, to: 2.05, speed: .8, hold: true, legs: 1 }); if (e.k === 'icePath') P('Charged_Spell_Cast', { from: .5, to: 1.5, speed: .8, legs: 1 }); }
    if (e.e === 'dragon' || e.e === 'together') P('Charged_Spell_Cast', { from: 1.5, to: 2.5, speed: 1.4, legs: 1 });
    if (e.e === 'dodge') P('Roll_Dodge', { from: .42, to: 1.5, speed: 3.3, fade: .05, out: .16, legs: 1 });
    if (e.e === 'brace') P('Block1', { from: .95, to: 1.4, speed: 2.2, hold: true, legs: 1 });
    if (e.e === 'hurt') { P('Hit_Reaction', { from: .2, to: .85, speed: 1.5, fade: .05 }); this.hurt = .3; }
    if (e.e === 'caught') { b.stop(); b.play('Pull_Radish', { tag: 'caught', from: 1.15, to: 1.9, speed: .25, hold: true, legs: 1, fade: .35 }); }
    if (e.e === 'taken') { b.stop(); b.play(...{ michael: ['Jump_and_Grab_Wall', { from: .5, to: .55 }], daniel: ['Sit_Cross_Legged', { from: 2, to: 5, speed: .4 }], vanessa: ['Listening_Gesture', { from: .6, to: 3, speed: .35 }] }[this.id].map((q, i) => (i ? { ...q, tag: 'taken', hold: true, legs: 1, fade: .2 } : q))); }
    // the heaviest thing in the world, held up on two hands, and then on one knee
    if (e.e === 'bears') { b.stop('bears', .5); if (e.st === 'up') b.play('Jump_and_Grab_Wall', { tag: 'bears', from: .5, to: .55, hold: true, legs: 1, fade: .3 }); if (e.st === 'kneel') b.play('Kneel_on_One_Knee_and_Stand', { tag: 'bears', from: 0, to: .75, speed: .4, hold: true, legs: 1, fade: .4 }); }
    if (e.e === 'released') { b.stop('taken', .4); P('Kneel_on_One_Knee_and_Stand', { from: .5, to: 1.6, speed: 1.4, legs: 1 }); }
    if (e.e === 'freed') { b.stop('caught', .3); P('Kneel_on_One_Knee_and_Stand', { from: .5, to: 1.6, speed: 1.6, legs: 1 }); }
    if (e.e === 'jump') { this.up = b.play('Run_and_Leap', { tag: 'air', from: 1.72, to: 2.02, speed: 1, hold: true, legs: 1, fade: .1, weight: .85 }); }
    if (e.e === 'land') { b.stop('air', .14); if (e.v > 7) P('Basic_Jump', { from: 2.62, to: 3.4, speed: 2.2, legs: .5, fade: .05, out: .3 }); }
    if (e.e === 'lift') b.play('Jump_and_Grab_Wall', { tag: 'carry', from: .5, to: .55, hold: true, legs: 0, fade: .25 }); if (e.e === 'throw' || e.e === 'putdown') { b.stop('carry', .1); if (e.e === 'throw') P('Shield_Push_Left', { from: .7, to: 1.4, speed: 1.8 }); }
    if (e.e === 'use') P('Push_and_Walk_Forward', { from: .5, to: 1.3, speed: 1.2 });
    if (e.e === 'cheer') P(this.id === 'daniel' ? 'Joyful_Dance_with_Hand_Sway' : 'Victory_Cheer', { from: 1, to: 3.2, fade: .25, out: .4 });
    if (e.e === 'line') this.talk = e.len + 1; if (e.e === 'line') P(this.id === 'michael' ? 'Talk_with_Hands_Open' : 'Talk_Passionately', { from: this.id === 'michael' ? .4 : 1 + (e.len * 7 % 5), to: this.id === 'michael' ? Math.min(3.8, .6 + e.len) : 1.2 + (e.len * 7 % 5) + Math.min(3.6, e.len), speed: .9, fade: .35, out: .5, weight: .7 });
  }
  sling(g, h, dt) {
    const s = g.s, use = g.fighting() || s.boss || h.act || h.brace || this.b.playing('do') && !s.scene && !(this.talk > 0); this.talk = Math.max(0, (this.talk || 0) - dt); this.armed = use ? 1.2 : Math.max(0, (this.armed || 0) - dt); this.slung += ((this.armed ? 0 : 1) - this.slung) * Math.min(1, dt * 9); const [a, b] = this.carry, k = this.slung;
    a.matrixWorld.decompose(V, Q1, W1); b.matrixWorld.decompose(W2, Q2, W1); this.item.position.lerpVectors(V, W2, k); this.item.position.addScaledVector(W1.set(Math.cos(this.face_), .15, -Math.sin(this.face_)), .5 * Math.sin(k * Math.PI)); this.item.quaternion.slerpQuaternions(Q1, Q2, k);
  }
  head(o) { return this.b.bones.Head.getWorldPosition(o).setY(o.y + this.b.height * .035); }
  update(g, h, k, dt, player) {
    const b = this.b, r = b.root; if (!this.px) this.px = [h.x, h.y, h.z]; const q = this.prev || h, x = lerp(q.x, h.x, k), y = lerp(q.y, h.y, k), z = lerp(q.z, h.z, k); r.position.set(x, y, z); let d = h.face - this.face_; while (d > Math.PI) d -= 6.28319; while (d < -Math.PI) d += 6.28319; const dy = d * Math.min(1, dt * 16); this.face_ += dy; const M = g.s.mount, glide = M && M.kind === 'skate' && h.ride > 0 || h.swift > 0 && h.on && !h.act; r.rotation.set(h.pitch || 0, this.face_, -(h.roll || 0) + (glide ? .11 * Math.sin(g.s.t * 4.2 + this.b.height * 3) : 0), 'YXZ'); if (glide && !b.playing('skate')) b.play('RunFast', { tag: 'skate', loop: true, legs: 1, speed: .46, hold: true, fade: .25 }); if (!glide) b.stop('skate', .2); const seat = M && h.ride > 0 && ABOARD[M.kind] && ABOARD[M.kind][this.id]; if (seat && !b.playing('aboard')) b.play(seat[0], { tag: 'aboard', from: seat[1], to: seat[2], speed: .12, hold: true, legs: 1, fade: .25 }); if (!seat) b.stop('aboard', .3);
    const v = Math.hypot(h.vx, h.vz), run = T.heroes[h.id].run; if (!h.on && !b.playing('air') && (h.vy < -4 || h.glide)) this.up = b.play('Run_and_Leap', { tag: 'air', from: 1.9, to: 2.05, hold: true, legs: 1, fade: .22, weight: .8 }); if (h.on && b.playing('air')) b.stop('air', .14); if (!(h.run > 0) && b.playing('do') && b.shots.some((s) => s.loop && s.name === 'RunFast' && !s.end)) b.stop('do'); if (h.act === null && b.shots.some((s) => s.tag === 'do' && s.hold && !s.end && s.t >= s.to)) b.stop('do'); if (h.climbing > 0 && !b.playing('climb')) b.play('Fast_Ladder_Climb', { tag: 'climb', loop: true, speed: .8, legs: 1, hold: true }); if (!(h.climbing > 0)) b.stop('climb', .15); if (!h.caught) b.stop('caught', .3);
    b.update(dt, { speed: h.on && !glide && !(h.act && h.act.k === 'dodge') ? v : 0, lean: Math.min(.32, v / run * .2 * (h.id === 'joshua' ? 1.35 : 1)), turn: THREE.MathUtils.clamp(-dy / Math.max(dt, .001) * .12, -1, 1) });
    this.chair = lerp(this.chair || 0, this.sit === 'chair' ? 1 : 0, Math.min(1, dt * 7)); if (this.chair > .01) { onChair(b, this.chair); r.position.y -= this.chair * Math.max(.02, b.height * .53 - .53); } r.updateMatrixWorld(true);
    this.face.update(dt, this); if (this.carry) this.sling(g, h, dt); if (this.hang && this.grip) { this.grip.parent.updateWorldMatrix(true, false); Q1.setFromRotationMatrix(M1.extractRotation(this.grip.parent.matrixWorld)).invert(); Q2.setFromAxisAngle(V.set(0, 1, 0), this.face_); this.sw = (this.sw || 0) * .94 + Math.sin(g.s.t * 5) * v * .0016; Q2.multiply(Q1b.setFromAxisAngle(V.set(1, 0, 0), this.sw * 2)); this.grip.quaternion.copy(Q1.multiply(Q2)); }
    const sit = g.def.sits && Math.hypot(h.vx, h.vz) < .4 && !h.act ? g.def.sits(g, this.id) || '' : ''; if (sit !== (this.sit || '')) { this.sit = sit; if (sit === 'chair') b.stop('sit', .3); else if (sit === 'sleep') b.play('Sleep_Normally', { tag: 'sit', from: 1, to: 4, speed: .5, loop: true, legs: 1, fade: .05 }); else if (sit) b.play('Sit_Cross_Legged', { tag: 'sit', from: .4, to: 2.6, speed: .8, hold: true, legs: 1, fade: .5 }); else b.stop('sit', .4); } this.low = (this.low || 0) + ((sit === 'sleep' ? b.height * .03 : sit ? b.height * .2 : 0) - (this.low || 0)) * Math.min(1, dt * 2.6); if (this.low > .003) r.position.y -= this.low;
    this.cape.floor = y + .03; this.cape.update(dt, 1); if (this.rope) { this.rope.mesh.visible = !b.playing('read'); b.bones.RightHand.getWorldPosition(V); this.rope.update(dt, V, y + .02); }
    const waltz = (this.id === 'michael' || this.id === 'vanessa') && !!g.def.dance && !!g.def.dance(g); if (this.item) this.item.visible = !waltz && !(this.id === 'michael' && g.s.shots.some((s) => s.k === 'wheel'));
    if (waltz !== !!this.waltz) { this.waltz = waltz; if (waltz) b.play('Joyful_Dance_with_Hand_Sway', { tag: 'waltz', from: this.id === 'michael' ? .9 : 2.1, to: this.id === 'michael' ? 3.4 : 4.6, speed: .55, loop: true, legs: 1, fade: .5 }); else b.stop('waltz', .4); }
  }
}
// how each of us rides: who kneels at the prow, who sits, who stands on the runners behind
const ABOARD = { sledge: { joshua: ['Kneel_on_One_Knee_and_Stand', .6, .66], daniel: ['Sit_Cross_Legged', 2, 2.6], vanessa: ['Sit_Cross_Legged', 2.4, 3], michael: ['Push_and_Walk_Forward', .5, .56] } };
const W1 = new THREE.Vector3(), W2 = new THREE.Vector3(), M1 = new THREE.Matrix4(), Q1 = new THREE.Quaternion(), Q1b = new THREE.Quaternion(), Q2 = new THREE.Quaternion();

// ---- foes
const BODY = { runner: ['wolf', 1.02, 'hollow'], wolf: ['wolf', 1.1, 'bound'], tickler: ['tickler', .95, 'bound'], guard: ['guard', 2.1, 'hollow'], archer: ['archer', 1.9, 'hollow'], clinker: ['clinker', 1.05, 'bound'], snowling: ['snowling', 1.08, 'bound'], ledgeling: ['gargoyle', 1.3, 'bound'], rider: ['guard', 2.1, 'hollow'], giant: ['golem', 6.2, 'hollow'], bellman: ['guard', 2.4, 'hollow'], twin: ['joshua', 1.4, 'hollow'], choir: ['archer', 2, 'hollow'] };
export const modelsFor = (kinds) => [...new Set(kinds.filter((k) => k !== 'weaver').map((k) => (BODY[k] || BODY.guard)[0]))];
let bronze = null; const BQ = new THREE.Quaternion(), BR = new THREE.Quaternion(), BX = new THREE.Vector3();
export class Foe {
  constructor(f, m, group, fx) { const [, h, how] = BODY[f.kind] || BODY.guard; this.kind = f.kind; this.how = how; this.mat = how === 'hollow' ? hollow() : bound(m.mat); if (f.kind === 'clinker') kindle(this.mat, kindling(.9)); this.b = new Body(m, { height: (f.kind === 'twin' && f.who ? HEIGHT[f.who] * 1.04 : h) * (f.scale || 1), mat: this.mat, idle: f.kind === 'wolf' || f.kind === 'runner' ? 'none' : 'Idle', seed: f.id }); if (f.kind === 'rider') this.gear = outfit(this.b, this.mat); this.g = group; group.add(this.b.root); this.u = this.mat.userData.u; this.face_ = f.face; this.gone = 0; this.hitK = 0; this.fx = fx; this.id = f.id; this.bob = f.id * 1.7; if (f.kind === 'bellman') { const o = new THREE.Mesh(bellShape(30, 1), bronze || (bronze = surface('bronze', { scale: .5, metal: .92, rough: .5, color: 0xe0b27a }))); o.scale.setScalar(.36); o.castShadow = true; this.bell = new THREE.Group(); this.bell.add(o); this.b.hold(this.bell, 'RightHand', [0, .1, .05]); } if (how === 'hollow') for (const l of this.b.lod) for (const o of l) o.renderOrder = 3; }
  on(e) { const b = this.b; if (e.e === 'hit') { this.hitK = 1; if (!this.quad) b.play('Hit_Reaction', { tag: 'hit', from: .22, to: .7, speed: 1.8, fade: .04 }); } if (e.e === 'warn' && b.m.hips) b.play(this.bell ? 'Big_Wave_Hello' : e.shape === 'ring' ? 'Charged_Spell_Cast' : e.shape === 'bolt' ? 'Archery_Aim_with_Lateral_Scan' : 'Double_Combo_Attack', { tag: 'do', from: 0, to: e.shape === 'ring' ? .42 : e.shape === 'bolt' ? .5 : .42, speed: .42 / e.time, hold: true, legs: 1, fade: .2 }); if (e.e === 'strike' && b.m.hips) b.play(/ring/.test(e.shape || '') ? 'Charged_Spell_Cast' : 'Double_Combo_Attack', { tag: 'do', from: .42, to: 1.1, speed: 2.4, legs: 1, fade: .05 }); }
  update(g, f, k, dt) {
    const b = this.b, r = b.root, q = this.prev || f, u = this.u; r.position.set(lerp(q.x, f.x, k), lerp(q.y, f.y, k), lerp(q.z, f.z, k)); let d = f.face - this.face_; while (d > Math.PI) d -= 6.28319; while (d < -Math.PI) d += 6.28319; if (this.gear) this.gear.tick(f.st === 'wind' || f.st === 'strike' || f.st === 'go' ? 1 : 0, dt); this.face_ += d * Math.min(1, dt * 12); r.rotation.y = this.face_; const v = Math.hypot(f.vx, f.vz), fr = f.held > 0 || f.stone;
    b.update(fr ? 0 : dt, { speed: v, lean: Math.min(.2, v * .02) }); const wind = f.st === 'wind' ? f.windK || 0 : 0; if (!b.m.hips) { // four legs, eight legs: crouch and shake before the leap
      r.position.y += -wind * .12 * b.height + (f.st === 'wind' ? Math.sin(g.s.t * 50) * .008 : 0); r.rotation.x = f.on ? wind * .14 : -THREE.MathUtils.clamp(f.vy * .06, -.4, .4); if (this.kind === 'tickler') { r.position.y += Math.abs(Math.sin(g.s.t * 9 + this.bob)) * .05 * Math.min(1, v); r.rotation.z = Math.sin(g.s.t * 18 + this.bob) * .05 * Math.min(1, v); } }
    this.hitK = Math.max(0, this.hitK - dt * 5); u.gHit.value = this.hitK; u.gWind.value += ((wind > 0 ? .35 + wind : 0) - u.gWind.value) * Math.min(1, dt * 12); const low = 1 - Math.max(0, f.shell) / f.max; u.gCrack.value += ((f.cracked ? 1 : low * .32) - u.gCrack.value) * Math.min(1, dt * 10); const mk = f.mark && f.mark.k; u.gCold.value += (((mk === 'chilled' || f.held > 0) ? 1 : 0) - u.gCold.value) * Math.min(1, dt * 8); u.gFire.value += ((mk === 'burning' ? 1 : 0) - u.gFire.value) * Math.min(1, dt * 8);
    if (mk === 'burning' && Math.random() < dt * 22) this.fx.fire(r.position.x + (Math.random() - .5) * f.r, r.position.y + Math.random() * f.h * .8, r.position.z + (Math.random() - .5) * f.r, .5); if (mk === 'spinning') r.rotation.y += Math.sin(g.s.t * 14) * .3; if (mk === 'staggered') r.rotation.z = Math.sin(g.s.t * 8) * .09; else if (this.kind !== 'tickler') r.rotation.z *= .9; if (f.st === 'enter') { const e = Math.min(1, f.t / (f.wait || .7)); u.gGone.value = (1 - e) * .95; if (Math.random() < dt * 40) this.fx.one(f.x + (Math.random() - .5), f.y + Math.random() * .3, f.z + (Math.random() - .5), 0, 1.5, 0, { c: [1, .45, 1.9], life: .6, size: .13 }); } else if (!f.gone) u.gGone.value = Math.max(0, u.gGone.value - dt * 3);
    if (f.gone) { if (this.how === 'hollow') { r.visible = false; } else { u.gFree && (u.gFree.value = Math.min(1, u.gFree.value + dt * 2)); r.visible = f.gone < 1.4; u.gGone.value = Math.max(0, f.gone - .8) * 1.6; } } if (this.bell) { r.updateMatrixWorld(true); this.b.bones.RightHand.getWorldQuaternion(BQ); this.bell.quaternion.copy(BQ.invert()).multiply(BR.setFromAxisAngle(BX.set(1, 0, 0), .5 * Math.sin(g.s.t * 11) * (f.st === 'wind' ? 1 : .15))); } r.updateMatrixWorld(true);
  }
  dispose() { this.b.root.removeFromParent(); this.mat.dispose(); }
}

// ---- sleepers: a real person, still, with a lamp of their own inside the crystal
const WHO = { baker: 'baker', fiddler: 'fiddler', father: 'townsman', lady: 'townswoman', guard: 'guard' }, POSE = { baker: ['Push_and_Walk_Forward', .7], fiddler: ['Talk_with_Hands_Open', 1.6], father: ['Big_Wave_Hello', 2.3], lady: ['Listening_Gesture', 3] };
export const sleeperModels = ['baker', 'fiddler', 'townsman', 'townswoman'];
let people = {}; export const setPeople = (m) => { people = m; };
PART.sleeper = (k, p, g) => {
  const n = WHO[p.who] || 'townsman', m = people[n], v = (p.seed || 0) % 3; const sh = new THREE.Mesh(k.own('shell' + v, () => shell(v + 2, 1.95)), k.shellMat || (k.shellMat = k.mat('crystal').clone.call ? sleeperGlass() : null)); sh.renderOrder = 3; g.add(sh); const th = new THREE.Mesh(k.own('shellvine' + v, () => vines(v + 4, .74, 1.7, 8)), k.mat('thread')); g.add(th); let b = null; if (m) { const [clip, t] = p.pose || POSE[p.who] || POSE.father; b = new Body(m, { idle: 'none', height: HEIGHT[n], seed: p.seed || 0, shadow: false }); b.detail(p.close ? 0 : 1); b.idle && b.idle.setEffectiveWeight(0); const c = m.clips[clip]; const a = b.mx.clipAction(c); a.play(); a.time = t; b.mx.update(0); g.add(b.root); b.root.updateMatrixWorld(true); b.act = a; b.t0 = t; }
  const warm = new THREE.Mesh(k.own('sleepglow', () => new THREE.PlaneGeometry(2.4, 2.8)), k.sleepMat || (k.sleepMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ...AIR }, vertexShader: 'varying vec2 u; void main(){ u=uv*2.0-1.0; vec4 c=modelViewMatrix*vec4(0.0,1.0,0.0,1.0); c.xy+=position.xy; gl_Position=projectionMatrix*c; }', fragmentShader: 'varying vec2 u; uniform float aTime; void main(){ float r=length(u); float a=pow(max(0.0,1.0-r),2.2); gl_FragColor=vec4(vec3(1.0,.55,.22)*a*(.26+.05*sin(aTime*.9)),1.0); }' }))); warm.renderOrder = 2; g.add(warm);
  return { b, tick: (s, dt, G) => { const d = Math.hypot(p.x - k.eye.x, p.z - k.eye.z); if (b) { b.root.visible = d < 42; if (d < 14) { b.act.time = b.t0 + Math.sin(G.s.t * .7 + p.x) * .035; b.mx.update(0); } } th.visible = d < 60; warm.visible = d < 60; if (s.st === 'dreaming' && k.fx && Math.random() < dt * 14) k.fx.one(p.x + (Math.random() - .5), p.y + 1 + Math.random(), p.z + (Math.random() - .5), 0, .7, 0, { c: [2.4, 1.5, .6], life: 1.4, size: .1, drag: .3 }); } };
};
import { crystal } from './glass.js'; const sleeperGlass = () => crystal({ alpha: .5, warm: .16, glow: 1.15 });
