// The camera: behind and a little above, looking where the road goes. It never needs the right stick.
import * as THREE from 'three';
import { groundAt, live } from '../sim/world.js';
import { clamp, turn } from '../core/math.js';
const V = new THREE.Vector3(), W = new THREE.Vector3();
export class Camera {
  constructor(cam) { this.c = cam; this.at = new THREE.Vector3(); this.yaw = 0; this.pitch = .2; this.dist = 5.6; this.fov = 46; this.shake = 0; this.kick = new THREE.Vector3(); this.free = 0; this.fy = 0; this.fp = 0; this.fresh = true; this.shot = null; this.bend = null; this.t = 0; this.roll = 0; }
  cut() { this.fresh = true; }
  look(dx, dy, dt) { if (Math.abs(dx) + Math.abs(dy) > .02) { this.fy = clamp(this.fy - dx * dt * 2.6, -2.4, 2.4); this.fp = clamp(this.fp + dy * dt * 1.5, -.55, .8); this.free = 1.6; } }
  update(g, who, dt, set = {}) {
    this.t += dt; const s = g.s, w = g.world, h = who[0]; if (this.shot && this.shot.update(this, dt)) return this.finish(dt, set);
    // where to look from: along the way ahead, softened, and turned a little by how the player runs
    let x = 0, y = 0, z = 0; for (const p of who) { x += p.x; y += p.y; z += p.z; } x /= who.length; y /= who.length; z /= who.length; let spread = 0; for (const p of who) spread = Math.max(spread, Math.hypot(p.x - x, p.z - z));
    const a = w.at(s.prog), b = w.at(Math.min(w.length, s.prog + 9)); let want = Math.hypot(b.x - a.x, b.z - a.z) > .5 ? Math.atan2(b.x - a.x, b.z - a.z) : a.yaw; const B = typeof this.bend === 'function' ? this.bend(g, h) : null; let dist = 5.4 + spread * 1.25, pitch = .235, up = 1.32, fov = 46, side = .35;
    const F = s.fight && s.fight.arena, live = s.foes.filter((f) => !f.gone && !f.hidden); if (F && live.length || s.boss) { let fx = 0, fz = 0, n = 0; for (const f of live) { const k = 1 / (1 + Math.hypot(f.x - h.x, f.z - h.z)); fx += f.x * k; fz += f.z * k; n += k; } if (s.boss && s.boss.x !== undefined) { fx += s.boss.x * 2; fz += s.boss.z * 2; n += 2; } if (n) { fx /= n; fz /= n; const e = Math.hypot(fx - x, fz - z); if (e > 2) { const to = Math.atan2(fx - x, fz - z); want = turn(this.yaw, to, (this.fightYaw || 0)); this.fightYaw = s.boss && s.boss.x !== undefined ? Math.min(2.6 * dt * Math.min(1, e / 4), .09) : Math.min(1.1 * dt * Math.min(1, e / 6), .05); } else want = this.yaw; const k = s.boss ? Math.min(.24, e * .03) : Math.min(.36, e * .06); x += (fx - x) * k; z += (fz - z) * k; dist = clamp(6.6 + e * .24 + spread, 6.6, 11); pitch = .36; up = 1.1; side = 0; } }
    // chased: out in front and looking back, so that one sees who is coming. Riding: behind the shoulders of whoever carries us
    const C = s.chase, M = s.mount; this.front = !!((C || M && M.x !== undefined && B && B.back) && set.front !== false); if (this.front !== !!this.was) { this.was = this.front; this.fresh = true; } if (C) { const q = w.at(Math.min(w.length, s.prog + 3)); if (this.front) { want = q.yaw + Math.PI; dist = 9.6 + spread; pitch = .3; fov = 52; up = 1.1; side = 0; x += Math.sin(q.yaw) * 3.6; z += Math.cos(q.yaw) * 3.6; } else { dist = 7.4 + spread; pitch = .34; fov = 54; } }
    if (M && M.x !== undefined) { want = M.yaw; dist = 8.6; pitch = .19; up = 1.5; fov = 50 + Math.min(8, M.sp * .9); side = 0; }
    if (M && this.front) { const q = w.at(Math.min(w.length, w.progress(M.x, M.z, s.prog, h.y).d + 6.5)); want = q.yaw + Math.PI; x = q.x; y = q.y; z = q.z; fov = 54; }
    if (B) { if (B.own) { x = h.x; z = h.z; } if (B.mid) [x, z] = B.mid; want = B.yaw ?? want; dist = B.dist ?? dist; pitch = B.pitch ?? pitch; fov = B.fov ?? fov; up = B.up ?? up; side = B.side ?? side; }
    if (this.free > 0) this.free -= dt; else { this.fy += (0 - this.fy) * Math.min(1, dt * 1.6); this.fp += (0 - this.fp) * Math.min(1, dt * 1.6); }
    if (this.fresh) { this.yaw = want; this.dist = dist; this.pitch = pitch; this.at.set(x, y + up, z); this.fov = fov; } const sp = Math.min(1, dt * (s.boss ? 9 : F ? 2.2 : M && M.x !== undefined ? 3.6 : 1.7)); this.yaw += wrap(want - this.yaw) * sp; this.dist += (dist - this.dist) * Math.min(1, dt * 2.2); this.pitch += (pitch - this.pitch) * Math.min(1, dt * 2.2); this.fov += (fov - this.fov) * Math.min(1, dt * 2);
    const lead = h.climbing || inside(g, x + Math.sin(this.yaw) * .9, y + up, z + Math.cos(this.yaw) * .9) || behind(g, { x, y: y + up, z }, x + Math.sin(this.yaw) * .9, y + up, z + Math.cos(this.yaw) * .9) ? -.4 : .9, ax = x + Math.sin(this.yaw) * lead, az = z + Math.cos(this.yaw) * lead; // against a wall there is no room to look past oneself
    this.at.x += (ax - this.at.x) * Math.min(1, dt * 9); this.at.z += (az - this.at.z) * Math.min(1, dt * 9); this.at.y += (y + up - this.at.y) * Math.min(1, dt * (M && M.x !== undefined ? 11 : h.on ? 6 : 2.6)); if (h.on && this.at.y < y + .7) this.at.y = y + .7;
    { const to = M && M.x !== undefined && !this.front && set.lean !== false && dt > 0 && !this.fresh ? clamp(wrap(want - this.yaw) * .16 - (M.v || 0) * .006, -.055, .055) : 0; this.roll += (to - this.roll) * Math.min(1, dt * 2.4); } // into the turn, a very little
    const Y = this.yaw + this.fy, P = clamp(this.pitch + this.fp, -.35, 1.2), cx = Math.cos(P); V.set(-Math.sin(Y) * cx, Math.sin(P), -Math.cos(Y) * cx); let d = this.dist; const bare = M && M.x !== undefined && w.hide || B && B.through; // nothing solid between the eye and the hero
    const big = s.boss && s.boss.x !== undefined ? s.boss.g || [s.boss] : null;
    for (let q = 1; q <= 12 && !bare; q++) { const e = d * q / 12, px = this.at.x + V.x * e, py = this.at.y + V.y * e, pz = this.at.z + V.z * e; if (inside(g, px, py, pz) || behind(g, this.at, px, py, pz) || big && big.some((o) => py < s.boss.y + (s.boss.g ? 8 : 4.4) && Math.hypot(px - o.x, pz - o.z) < 3.4 && Math.hypot(this.at.x - o.x, this.at.z - o.z) > 3.6)) { d = Math.max((w.rooms || []).length ? .9 : 1.5, e - d / 12 - .1); break; } } this.dd = this.fresh || d < this.dd ? d : this.dd + (d - this.dd) * Math.min(1, dt * 3);
    W.copy(this.at).addScaledVector(V, this.dd); const gy = w.height(W.x, W.z) + .55; if (W.y < gy && !bare) W.y = gy; const R = Math.cos(Y) * side, R2 = -Math.sin(Y) * side; this.c.position.copy(W); this.c.lookAt(this.at.x - R * .2, this.at.y + .1, this.at.z - R2 * .2); this.fresh = false; if (Math.abs(this.roll) > .0005) this.c.rotateZ(this.roll); this.finish(dt, set);
  }
  finish(dt, set) { const k = set.shake ?? 1; if (this.shake > .001 && k) { const s = this.shake * k; this.c.position.x += Math.sin(this.t * 61) * .05 * s; this.c.position.y += Math.sin(this.t * 47 + 1) * .06 * s; this.c.rotateZ(Math.sin(this.t * 53) * .006 * s); } this.shake *= Math.pow(.02, dt); if (Math.abs(this.c.fov - this.fov) > .01) { this.c.fov = this.fov; this.c.updateProjectionMatrix(); } this.c.updateMatrixWorld(); }
  bump(n) { this.shake = Math.min(3, Math.max(this.shake, n)); }
}
export const wrap = (a) => { while (a > Math.PI) a -= 6.28318531; while (a < -Math.PI) a += 6.28318531; return a; };
export function inside(g, x, y, z) { if (y < g.world.height(x, z) + .3) return true; for (const o of g.world.near(x, z)) { if (o.see === false || o.clear || !live(o, g.s) || o.h < 1.2) continue; const dx = x - o.x, dz = z - o.z; if (y > o.y + (o.camH || o.h) + .2 || y < o.y) continue; if (o.k === 'cyl' ? dx * dx + dz * dz < (o.r + .25) ** 2 : Math.abs(dx * o.c - dz * o.s) < o.hx + .25 && Math.abs(dx * o.s + dz * o.c) < o.hz + .25) return true; } return false; }
// Indoors the walls are only drawn, so the rooms themselves say what can be seen from where: whoever stands at a sees p if p is in
// the same room, or past one of its ends and through the door there.
const local = (R, x, z) => { const c = Math.cos(R.yaw), q = Math.sin(R.yaw), dx = x - R.x, dz = z - R.z; return [dx * c - dz * q, dx * q + dz * c]; };
export function roomAt(g, x, y, z) { for (const R of g.world.rooms || []) { const [s, u] = local(R, x, z); if (Math.abs(s) < R.w + .1 && u > -.2 && u < R.len + .2 && y > R.y - .5 && y < R.y + R.h) return R; } return null; }
export function behind(g, a, x, y, z, gap = .32) {
  const R = roomAt(g, a.x, a.y, a.z); if (!R) return false; const [s, u] = local(R, x, z), fits = Math.abs(s) < R.w - gap && y < R.y + R.h - gap; if (u > gap && u < R.len - gap) return !fits;
  const e = R.ends[u > R.len / 2 ? 1 : 0]; if (!e) return !fits; const at = u > R.len / 2 ? R.len : 0; if (!e[0]) return true; const [s0, u0] = local(R, a.x, a.z), k = Math.abs(u - u0) < 1e-4 ? 1 : (at - u0) / (u - u0), over = k < 1 ? s0 + (s - s0) * k : s, high = k < 1 ? a.y + (y - a.y) * k : y;
  if (Math.abs(over - (e[2] || 0)) > e[0] / 2 - .2 || high > R.y + e[1] - .2) return true; const N = roomAt(g, x, y, z); if (!N || N === R) return false; const [s2] = local(N, x, z); return Math.abs(s2) > N.w - gap || y > N.y + N.h - gap;
}
