// Puts a chapter's solids, gates and dressing on the ground. What stands still is drawn in one piece for each material;
// what opens, moves or breaks has a group of its own that follows the state of its part.
import { Gather } from './gather.js';
import * as THREE from 'three';
import { surface, leafy, leafTex, water, texturesReady } from './surface.js';
import { Batch, Garden, cull } from './scatter.js';
import { buildGround } from './ground.js';
import { buildBough } from './bough.js';
import { crystal, thread } from './glass.js';
import { buildRide } from './rides.js';
import { maker, seedOf } from '../core/rng.js';
import { block, join } from './shapes.js';
import { names } from './names.js';
import { live } from '../sim/world.js';
export const SEE = names('shape'), PART = names('part'), DRESS = names('dress'), GROUND = names('ground'), SHAPE = names('loose block');      // filled by the kits of each place
const MATS = {
  stone: () => surface('blocks', { scale: .42, top: 'moss', lo: .55, hi: .95, topK: .8 }), drystone: () => surface('cobble', { scale: .5, top: 'moss', lo: .5, hi: .9 }), rock: () => surface('rock', { scale: .33, top: 'moss', lo: .28, hi: .62 }), barerock: () => surface('rock', { scale: .33 }), bark: () => surface('bark', { scale: .36, top: 'moss', lo: .5, hi: .95, bump: 1.5 }), log: () => surface('bark', { scale: .5, top: 'moss', lo: .35, hi: .75 }),
  needles: () => leafy(leafTex('bough'), { cut: .36, thru: .75, still: true }),
  wood: () => surface('planks', { scale: .55 }), beam: () => surface('planks', { scale: .8, color: 0x8a6a50 }), plaster: () => surface('plaster', { scale: .35, color: 0xf2e6cf }), thatch: () => surface('thatch', { scale: .5, top: 'moss', lo: .75, hi: 1.25, topK: .7 }), slate: () => surface('slate', { scale: .45 }), tile: () => surface('tile', { scale: .45 }), iron: () => surface('iron', { scale: .7, metal: .8 }), bronze: () => surface('bronze', { scale: .5, metal: .85, rough: .8 }), basalt: () => surface('basalt', { scale: .3 }), cloth: () => surface('cloth', { scale: 1.6, side: THREE.DoubleSide }), hedge: () => surface('moss', { scale: .5, color: 0x52683a }), dark: () => new THREE.MeshStandardMaterial({ color: 0x0a0a0c, roughness: 1 }),
  glow: () => { const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 1.9, .8) }); return m; }, crystal: () => crystal({ alpha: .62 }), thread: () => thread(1),
};
export const addMaterial = (n, f) => { if (MATS[n]) throw new Error(`two kits both make a material called ${n}`); MATS[n] = f; };
// materials whose heavy shapes are built of cut blocks: far away their edges are left square
const SQUARE = new Set(['bonetrim', 'vaultstone', 'cragstone', 'stone', 'drystone', 'rusttile', 'cityiron']);
export class Kit {
  constructor(chapter, scene, { level } = {}) { this.c = chapter; this.w = chapter.world; this.rooms = this.w.rooms = []; this.level = level; this.root = new THREE.Group(); this.plants = new THREE.Group(); this.root.add(this.plants); scene.add(this.root); this.mats = {}; this.batches = {}; this.moving = []; this.parts = {}; this.ticks = []; this.r = maker(seedOf(chapter.id + 'kit')); this.garden = new Garden(chapter, this.plants); this.shapes = new Map(); this.lights = []; this.hears = {}; }
  // a piece of the scenery that answers when something happens in the rules
  hear(name, f) { (this.hears[name] = this.hears[name] || []).push(f); }
  on(e) { for (const f of this.hears[e.e] || []) f(e); }
  mat(n) { return this.mats[n] || (this.mats[n] = this.fresh(n)); }
  fresh(n) { const m = (MATS[n] || MATS.stone)(); if (m.transparent && m.side === THREE.DoubleSide) m.forceSinglePass = true; return m; }
  own(key, make) { let g = this.shapes.get(key); if (!g) { g = make(); g.computeBoundingSphere(); this.shapes.set(key, g); } return g; }
  // put(material, name of the shape, how to make it, where, size, turn): into the big piece, or into the group of a part
  put(m, key, make, x, y, z, s = 1, yaw = 0, o = {}) {
    if (this.group) { const k = new THREE.Mesh(this.own(key, make), typeof m === 'string' ? this.mat(m) : m); k.name = key; k.position.set(x, y, z); k.rotation.set(o.rx || 0, yaw, o.rz || 0, 'YXZ'); if (Array.isArray(s)) k.scale.set(...s); else k.scale.setScalar(s); k.castShadow = o.cast !== false; k.receiveShadow = true; this.group.add(k); return k; }
    const b = this.batches[m + (o.cast === false ? '-' : '')] || (this.batches[m + (o.cast === false ? '-' : '')] = new Batch(this.mat(m), this.root, { cast: o.cast !== false && !this.mat(m).transparent, coarse: SQUARE.has(m) })); b.shape(key, make); b.put(key, x, y, z, s, yaw, o); return null;
  }
  // everything put by f goes into a group of its own at (x, y, z), turned by yaw
  apart(x, y, z, yaw, f) { const was = this.group, g = this.group = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = yaw; (was || this.root).add(g); f(g); this.group = was; return g; }
  h(x, z) { return this.w.height(x, z); }
  async build() {
    const c = this.c, look = typeof c.ground === 'object' ? c.ground : GROUND[c.ground || 'woods'] || GROUND.woods; this.groundG = (look.bough ? buildBough : buildGround)(this.w, look); this.root.add(this.groundG);
    for (const s of this.w.solids) { if (s.see === false) continue; const f = SEE[s.see] || plain; if (s.when || s.mover) { const g = this.apart(s.x, s.y, s.z, s.yaw, () => f(this, { ...s, x: 0, y: 0, z: 0, yaw: 0, wx: s.x, wy: s.y, wz: s.z }, this.r)); this.moving.push({ s, g }); } else f(this, s, this.r); }
    for (const v of this.w.volumes) if (v.see && SEE[v.see]) { if (v.when) this.moving.push({ s: v, g: this.apart(v.x, v.y, v.z, v.yaw, () => SEE[v.see](this, { ...v, x: 0, y: 0, z: 0, yaw: 0, wx: v.x, wy: v.y, wz: v.z, h: v.top - v.y }, this.r)) }); else SEE[v.see](this, { ...v, h: v.top - v.y }, this.r); }
    for (const v of this.w.waters) if (v.see !== false && !v.part) { const m = new THREE.Mesh((v.see === 'pond' || v.see === 'fallpool' ? new THREE.CircleGeometry(v.hx + .5, 48) : new THREE.PlaneGeometry(v.hx * 2, v.hz * 2)).rotateX(-Math.PI / 2), water({ bank: (this.c || {}).treeList ? .36 : 0, ...v.look })); m.position.set(v.x, v.y, v.z); m.rotation.y = v.yaw || 0; m.receiveShadow = true; this.root.add(m); }
    for (const p of Object.values(c.parts)) { const f = PART[p.see || p.k]; if (!f || p.see === false) continue; let v = null; const g = this.apart(p.x, p.y, p.z, p.yaw || 0, (q) => { v = f(this, p, q, maker(seedOf(c.id + p.id))) || {}; }); this.parts[p.id] = { p, g, st: '', ...v }; }
    for (const id in c.rides || {}) buildRide(this, id);
    for (const d of c.dressing) { const f = DRESS[d.k]; if (f) f(this, d); else console.error('no dressing called ' + d.k); }
    this.garden.done(); for (const b of Object.values(this.batches)) { const m = b.build(); if (m) m.renderOrder = b.m.transparent ? 2 : 0; } await texturesReady(); this.gather = new Gather(this.root);
  }
  update(g, dt, cam) {
    for (const m of this.moving) { m.g.visible = live(m.s, g.s); if (m.s.mover) { const p = g.s.parts[m.s.mover]; m.g.position.set(m.s.x + (p.ox || 0), m.s.y + (p.oy || 0), m.s.z + (p.oz || 0)); } }
    for (const id in this.parts) { const v = this.parts[id], s = g.s.parts[id]; if (!s) continue; const d = (v.p.x - cam.x) ** 2 + (v.p.z - cam.z) ** 2, near = d < 8100 || v.always; v.g.visible = near && !v.gone; if (!near) { if (v.st !== s.st) { v.st = s.st; if (v.set) v.set(s.st, true); } continue; } if (v.st !== s.st) { const first = v.st === ''; v.st = s.st; if (v.set) v.set(s.st, first); } if (v.tick) v.tick(s, dt, g); }
    for (const f of this.ticks) f(g, dt, cam); const L = this.level || {}; for (const n in this.batches) this.batches[n].thin(cam, L.small || 190, L.small < 190 ? 1.7 : 1); cull(this.plants, cam, L.far || 130, L.grass ?? 1); for (const m of this.groundG.children) { const s = m.geometry.boundingSphere; m.visible = Math.hypot(s.center.x - cam.x, s.center.z - cam.z) - s.radius < (L.far || 130) + 40; }
  }
  dispose(later = null) { this.root.removeFromParent(); this.root.traverse((o) => { if (o.isMesh && !o.isSkinnedMesh) { o.geometry.dispose(); if (o.dispose) o.dispose(); } }); for (const m of Object.values(this.mats)) if (later) later.add(m); else m.dispose(); }
}
const BY = { stone: 'stone', wood: 'wood', earth: 'rock', metal: 'bronze', ice: 'ice', snow: 'snow', cloth: 'cloth', ash: 'basalt', leaves: 'wood' };
// anything without a look of its own: a worn block of its material, or stairs when it slopes
export function plain(k, s) {
  const m = s.mat || BY[s.surf] || 'stone'; if (s.k === 'cyl') { const n = Math.round(s.r * 10), h = Math.round(s.h * 10); k.put(m, `cyl${n},${h}`, () => { const g = new THREE.CylinderGeometry(s.r * .97, s.r, s.h, 26, Math.max(1, Math.round(s.h)), false); g.translate(0, s.h / 2, 0); return g; }, s.x, s.y, s.z); return; }
  if (s.k === 'ramp') { const N = Math.max(2, Math.round(s.h / .2)), key = `steps${s.hx.toFixed(1)},${s.h.toFixed(1)},${s.hz.toFixed(1)}`; k.put(m, key, () => join(Array.from({ length: N }, (_, i) => { const g = block(s.hx * 2, s.h * (i + 1) / N, 2 * s.hz / N + .02, { cut: .02, wob: .008, seed: i }); g.translate(0, 0, -s.hz + (i + .5) * 2 * s.hz / N); return g; })), s.x, s.y, s.z, 1, s.yaw); return; }
  const key = `box${s.hx.toFixed(1)},${s.h.toFixed(1)},${s.hz.toFixed(1)}`; k.put(m, key, () => block(s.hx * 2, s.h, s.hz * 2, { cut: .05, wob: .02 }), s.x, s.y, s.z, 1, s.yaw);
}
