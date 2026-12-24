// The camera: behind and a little above, looking where the road goes. It never needs the right stick.
import * as THREE from 'three';
import { groundAt } from '../sim/world.js';
import { clamp, turn } from '../core/math.js';
const V = new THREE.Vector3(), W = new THREE.Vector3();
export class Camera {
  constructor(cam) { this.c = cam; this.at = new THREE.Vector3(); this.yaw = 0; this.pitch = .2; this.dist = 5.6; this.fov = 46; this.shake = 0; this.kick = new THREE.Vector3(); this.free = 0; this.fy = 0; this.fp = 0; this.fresh = true; this.shot = null; this.bend = null; this.t = 0; }
  cut() { this.fresh = true; }
  look(dx, dy, dt) { if (Math.abs(dx) + Math.abs(dy) > .02) { this.fy = clamp(this.fy - dx * dt * 2.6, -2.4, 2.4); this.fp = clamp(this.fp + dy * dt * 1.5, -.55, .8); this.free = 1.6; } }
  update(g, who, dt, set = {}) {
    this.t += dt; const s = g.s, w = g.world, h = who[0]; if (this.shot && this.shot.update(this, dt)) return this.finish(dt, set);
    // where to look from: along the way ahead, softened, and turned a little by how the player runs
    let x = 0, y = 0, z = 0; for (const p of who) { x += p.x; y += p.y; z += p.z; } x /= who.length; y /= who.length; z /= who.length; let spread = 0; for (const p of who) spread = Math.max(spread, Math.hypot(p.x - x, p.z - z));
    const a = w.at(s.prog), b = w.at(Math.min(w.length, s.prog + 9)); let want = Math.hypot(b.x - a.x, b.z - a.z) > .5 ? Math.atan2(b.x - a.x, b.z - a.z) : a.yaw; const B = typeof this.bend === 'function' ? this.bend(g, h) : null; let dist = 5.4 + spread * 1.25, pitch = .235, up = 1.32, fov = 46, side = .35;
    const F = s.fight && s.fight.arena, live = s.foes.filter((f) => !f.gone && !f.hidden); if (F && live.length || s.boss) { let fx = 0, fz = 0, n = 0; for (const f of live) { const k = 1 / (1 + Math.hypot(f.x - h.x, f.z - h.z)); fx += f.x * k; fz += f.z * k; n += k; } if (s.boss && s.boss.x !== undefined) { fx += s.boss.x * 2; fz += s.boss.z * 2; n += 2; } if (n) { fx /= n; fz /= n; const e = Math.hypot(fx - x, fz - z); if (e > 2) { const to = Math.atan2(fx - x, fz - z); want = turn(this.yaw, to, (this.fightYaw || 0)); this.fightYaw = Math.min(1.1 * dt * Math.min(1, e / 6), .05); } else want = this.yaw; const k = Math.min(.36, e * .06); x += (fx - x) * k; z += (fz - z) * k; dist = clamp(6.6 + e * .24 + spread, 6.6, 11); pitch = .36; up = 1.1; side = 0; } }
    if (B) { want = B.yaw ?? want; dist = B.dist ?? dist; pitch = B.pitch ?? pitch; fov = B.fov ?? fov; up = B.up ?? up; side = B.side ?? side; }
    if (this.free > 0) this.free -= dt; else { this.fy += (0 - this.fy) * Math.min(1, dt * 1.6); this.fp += (0 - this.fp) * Math.min(1, dt * 1.6); }
    if (this.fresh) { this.yaw = want; this.dist = dist; this.pitch = pitch; this.at.set(x, y + up, z); this.fov = fov; } const sp = Math.min(1, dt * (F ? 2.2 : 1.7)); this.yaw += wrap(want - this.yaw) * sp; this.dist += (dist - this.dist) * Math.min(1, dt * 2.2); this.pitch += (pitch - this.pitch) * Math.min(1, dt * 2.2); this.fov += (fov - this.fov) * Math.min(1, dt * 2);
    const ax = x + Math.sin(this.yaw) * .9, az = z + Math.cos(this.yaw) * .9; this.at.x += (ax - this.at.x) * Math.min(1, dt * 9); this.at.z += (az - this.at.z) * Math.min(1, dt * 9); this.at.y += (y + up - this.at.y) * Math.min(1, dt * (h.on ? 6 : 2.6));
    const Y = this.yaw + this.fy, P = clamp(this.pitch + this.fp, -.35, 1.2), cx = Math.cos(P); V.set(-Math.sin(Y) * cx, Math.sin(P), -Math.cos(Y) * cx); let d = this.dist; // nothing solid between the eye and the hero
    for (let q = 1; q <= 12; q++) { const e = d * q / 12, px = this.at.x + V.x * e, py = this.at.y + V.y * e, pz = this.at.z + V.z * e; if (inside(g, px, py, pz)) { d = Math.max(1.5, e - d / 12 - .1); break; } } this.dd = this.fresh || d < this.dd ? d : this.dd + (d - this.dd) * Math.min(1, dt * 3);
    W.copy(this.at).addScaledVector(V, this.dd); const gy = w.height(W.x, W.z) + .55; if (W.y < gy) W.y = gy; const R = Math.cos(Y) * side, R2 = -Math.sin(Y) * side; this.c.position.copy(W); this.c.lookAt(this.at.x - R * .2, this.at.y + .1, this.at.z - R2 * .2); this.fresh = false; this.finish(dt, set);
  }
  finish(dt, set) { const k = set.shake ?? 1; if (this.shake > .001 && k) { const s = this.shake * k; this.c.position.x += Math.sin(this.t * 61) * .05 * s; this.c.position.y += Math.sin(this.t * 47 + 1) * .06 * s; this.c.rotateZ(Math.sin(this.t * 53) * .006 * s); } this.shake *= Math.pow(.02, dt); if (Math.abs(this.c.fov - this.fov) > .01) { this.c.fov = this.fov; this.c.updateProjectionMatrix(); } this.c.updateMatrixWorld(); }
  bump(n) { this.shake = Math.min(3, Math.max(this.shake, n)); }
}
export const wrap = (a) => { while (a > Math.PI) a -= 6.28318531; while (a < -Math.PI) a += 6.28318531; return a; };
export function inside(g, x, y, z) { if (y < g.world.height(x, z) + .3) return true; for (const o of g.world.near(x, z)) { if (o.see === false || o.when || o.clear || o.h < 1.2) continue; const dx = x - o.x, dz = z - o.z; if (y > o.y + (o.camH || o.h) + .2 || y < o.y) continue; if (o.k === 'cyl' ? dx * dx + dz * dz < (o.r + .25) ** 2 : Math.abs(dx * o.c - dz * o.s) < o.hx + .25 && Math.abs(dx * o.s + dz * o.c) < o.hz + .25) return true; } return false; }
