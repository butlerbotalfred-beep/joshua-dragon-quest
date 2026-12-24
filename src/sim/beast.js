// Something very big that runs in straight lines: it looks at somebody, paws the ground, and goes where they stood.
// The same rules carry the Bear through the gates in 1.6 and round the standing stones in 1.7.
import { dv } from './tune.js';
import { dist, yawTo } from '../core/math.js';
import { groundAt } from './world.js';
import { hurtHero, hurtFoe } from './combat.js';
const turn = (a, b, m) => { const d = ((b - a + 9.42477796) % 6.28318531) - 3.14159265; return a + Math.max(-m, Math.min(m, d)); };
export const makeBeast = (g, o) => Object.assign({ beast: 1, r: 2.1, h: 4.4, st: 'rest', t: 0, face: 0, hits: [], n: 0 }, o);
// o: aim(g) who he looks at; targets [{ id, x, z, r, ok(g), hit(g) }]; rest, wind, speed, far, dmg; brake(g, B) stops him; hush: he only looks
export function stepBeast(g, B, dt, o) {
  B.t += dt; const s = g.s, tgt = (o.aim && o.aim(g)) || g.leader(), y = (x, z) => Math.max(o.floor ?? -1e9, groundAt(g.world, s, x, z, B.y + 3).y);
  if (B.st === 'rest' && o.center && !o.inside(B.x, B.z)) { const a = yawTo(B.x, B.z, o.center.x, o.center.z); B.x += Math.sin(a) * 6 * dt; B.z += Math.cos(a) * 6 * dt; B.y = y(B.x, B.z); B.face = turn(B.face, a, 5 * dt); B.t = 0; return; }
  if (B.st === 'rest') { B.face = turn(B.face, yawTo(B.x, B.z, tgt.x, tgt.z), 2.4 * dt); if (o.home && dist(B, o.home) > 1.2 && B.t < 6 && !B.stay) { const a = yawTo(B.x, B.z, o.home.x, o.home.z); B.x += Math.sin(a) * 4 * dt; B.z += Math.cos(a) * 4 * dt; B.face = turn(B.face, a, 5 * dt); B.y = y(B.x, B.z); B.t = Math.min(B.t, .2); return; } if (o.hush || B.t < (o.rest ?? 1.6) * dv(s, 'attackGap') / 1.6) return; B.st = 'wind'; B.t = 0; B.wind = (o.wind ?? 1.5) * dv(s, 'windUp'); B.far = o.far || 26; B.w = B.r + .5; g.ev('beastwarn', { x: B.x, y: B.y, z: B.z, yaw: B.face, len: B.far, w: B.w, time: B.wind }); return; }
  if (B.st === 'wind') { if (B.t < B.wind * .72) B.face = turn(B.face, yawTo(B.x, B.z, tgt.x, tgt.z), 3.2 * dt); if (B.t >= B.wind) { B.st = 'charge'; B.t = 0; B.gone = 0; B.hits = []; B.n++; g.ev('charge', { x: B.x, y: B.y, z: B.z, yaw: B.face }); } return; }
  if (B.st === 'charge') {
    const v = (o.speed || 13) * Math.min(1, .35 + B.t * 1.6), fx = Math.sin(B.face), fz = Math.cos(B.face); B.x += fx * v * dt; B.z += fz * v * dt; B.gone += v * dt; B.y = y(B.x, B.z);
    for (const h of g.heroes) if (!B.hits.includes(h.id) && !h.caught && dist(h, B) < B.r + h.r && h.y - B.y < 2.6 && h.y > B.y - 1) { B.hits.push(h.id); if (hurtHero(g, h, (o.dmg ?? 16) * (g.isPlayer(h.id) ? 1 : .3), { x: B.x - fx, z: B.z - fz })) { const q = (h.x - B.x) * fz - (h.z - B.z) * fx < 0 ? -1 : 1; h.vx = fz * q * 9 + fx * 3; h.vz = -fx * q * 9 + fz * 3; h.vy = 4; h.still = .6; } }
    for (const f of [...s.foes]) if (!f.gone && !f.hidden && !B.hits.includes(f.id) && dist(f, B) < B.r + f.r + .3) { B.hits.push(f.id); hurtFoe(g, f, 70, 'beast', tgt.id, 'spinning'); }
    for (const q of o.targets || []) if (q.ok(g) && Math.hypot(q.x - B.x, q.z - B.z) < B.r + (q.r || 1)) { B.st = 'dazed'; B.t = 0; B.x -= fx * .8; B.z -= fz * .8; g.ev('crash', { x: q.x, y: B.y, z: q.z, id: q.id }); q.hit(g); return; }
    if (o.brake && o.brake(g, B)) { B.st = 'skid'; B.t = 0; B.short = 1; return; } if (B.gone > B.far || o.inside && !o.inside(B.x + fx * 2, B.z + fz * 2)) { B.st = 'skid'; B.t = 0; } return; }
  if (B.st === 'skid') { const k = Math.max(0, 1 - B.t / .7) * 5; const nx = B.x + Math.sin(B.face) * k * dt, nz = B.z + Math.cos(B.face) * k * dt; if (!o.inside || o.inside(nx, nz)) { B.x = nx; B.z = nz; B.y = y(nx, nz); } if (B.t > .9) { B.st = 'rest'; B.t = 0; } return; }
  if (B.st === 'dazed' && B.t > (o.dazed ?? 2.4)) { B.st = 'rest'; B.t = 0; }
}
// where to step to be out of his way; null when it is fine to stay
export function clearLane(B, h, late = 9) { if (!B || B.st !== 'wind' && B.st !== 'charge' || B.st === 'wind' && B.wind - B.t > late) return null; const dx = h.x - B.x, dz = h.z - B.z, u = dx * Math.sin(B.face) + dz * Math.cos(B.face), v = dx * Math.cos(B.face) - dz * Math.sin(B.face); if (u < -1 || u > (B.far || 26) + 3 || Math.abs(v) > (B.w || 2.6) + .9) return null; const q = v < 0 ? -1 : 1; return [Math.cos(B.face) * q, -Math.sin(B.face) * q]; }

// ---- being chased along the road: never fair, always possible. He keeps his distance while somebody runs, and closes when they do not
export function stepChase(g, dt, o) {
  const s = g.s, l = g.leader(), C = s.chase || (s.chase = { d: s.prog - (o.gap || 15), t: 0, falls: 0, sp: 0, calm: 1.5 }); C.t += dt; C.calm -= dt; const gap = s.prog - C.d, easy = s.diff === 'easy', want = gap > 17 ? 11 : gap > 9 ? 7.4 : easy ? Math.min(5, Math.hypot(l.vx, l.vz)) : s.diff === 'hard' ? 5.8 : Math.hypot(l.vx, l.vz) > 3.5 ? Math.min(5.6, Math.hypot(l.vx, l.vz) * .97) : 5.2; C.sp += (want - C.sp) * Math.min(1, 2.5 * dt); if (C.calm > 0) C.sp = Math.min(C.sp, 2); C.d = Math.min(C.d + C.sp * dt, s.prog - .5);
  const p = g.world.at(Math.max(0, C.d)); C.x += ((p.x) - C.x) * .2 || 0; C.x = p.x; C.z = p.z; C.y = groundAt(g.world, s, p.x, p.z, p.y + 3).y; C.yaw = p.yaw; C.gap = gap;
  if (gap < 2.6 && C.calm <= 0 && !easy) { C.falls++; C.calm = 2.6; C.d = s.prog - 12; hurtHero(g, l, o.dmg ?? 10, { x: C.x, z: C.z }); l.vx = Math.sin(p.yaw) * 9; l.vz = Math.cos(p.yaw) * 9; l.vy = 4; g.ev('tumble', { id: l.id }); }
  // the others are ahead, and shouting
  let i = 0; for (const h of g.heroes) { if (h === l || g.isPlayer(h.id)) continue; i++; const q = g.world.at(Math.min(g.world.length - 1, s.prog + 5 + i * 1.7), (i - 2) * 1.3); h.ai.asked = { x: q.x, z: q.z, y: groundAt(g.world, s, q.x, q.z, q.y + 2).y }; if (dist(h, q) > 11) { h.x = q.x; h.z = q.z; h.y = h.ai.asked.y; } h.caught = 0; }
}
export function endChase(g) { g.s.chase = null; for (const h of g.heroes) h.ai = {}; }
