// What all guardians share: they warn, strike at places on the ground and rest. What makes each one different is in its chapter.
// A guardian is plain data in state.boss: { name, act, acts, x, y, z, face, r, st, t, mv, aim, left }.
import { dv } from './tune.js';
import { dist, yawTo, turn } from '../core/math.js';
import { hurtHero } from './combat.js';
import { groundAt } from './world.js';
import { clearLane } from './beast.js';
export function makeBoss(g, o) { const b = g.s.boss = { act: 1, acts: 3, face: 0, r: 2, st: 'rest', t: 0, mv: 0, after: 2.2, aim: [], left: 1, turn: 2.2, ...o }; g.ev('boss', { id: b.id, act: b.act }); return b; }
// list: { k, shape: ring | spot | lane | arc, at: self | target | everyone | rain, r, len, w, half, wind, dmg, after, soft, web, n, low }
//   low: a jump clears it. soft: it only pushes. web: it holds a hero for a moment instead of hurting.
export function bossMoves(g, B, dt, list, o = {}) {
  B.t += dt; const s = g.s, use = list.slice(0, Math.max(2, Math.min(list.length, dv(s, 'bossMoves')))), m = use[B.mv % use.length], free = g.heroes.filter((h) => !h.caught && !h.hiddenIn); if (!free.length) return null; const l = g.leader(), near = free.reduce((a, h) => (dist(h, B) < dist(a, B) ? h : a)), t = B.mv % 3 === 2 ? near : l.caught ? near : l;
  if (B.st === 'rest') { B.face = turn(B.face, yawTo(B.x, B.z, t.x, t.z), B.turn * dt); if (B.t < B.after * (o.pace || 1) || o.hush) return null; B.st = 'wind'; B.t = 0; B.wind = (m.wind || 1.2) * dv(s, 'windUp'); B.aim = aims(g, B, m, t, free); g.ev('bosswarn', { k: m.k, shape: m.shape, time: B.wind, aim: B.aim, r: m.r, len: m.len, w: m.w, half: m.half, web: m.web ? 1 : 0 }); return null; }
  if (B.st === 'wind') { if (B.t < B.wind) return null; B.st = 'strike'; B.t = 0; g.ev('bossstrike', { k: m.k, shape: m.shape, aim: B.aim, r: m.r, web: m.web ? 1 : 0 }); for (const a of B.aim) for (const h of free) if (inside(m, a, h) && !(m.low && h.y - a.y > .45)) { if (m.web) { if (h.invuln <= 0 && !(h.act && h.act.k === 'dodge')) { h.still = 1.2; h.invuln = 2.4; g.ev('webbed', { id: h.id }); } } else { hurtHero(g, h, m.dmg ?? 18, { x: a.x, z: a.z }, m.soft ? { soft: 1 } : {}); if (m.push) { const y = yawTo(a.x, a.z, h.x, h.z); h.vx = Math.sin(y) * m.push; h.vz = Math.cos(y) * m.push; } } } return m; }
  if (B.t > (m.last || .5)) { B.st = 'rest'; B.t = 0; B.after = (m.after || 1.6) * Math.max(.62, dv(s, 'attackGap') / 1.6); B.mv++; B.aim = []; } return null;
}
const on = (g, B, x, z) => groundAt(g.world, g.s, x, z, B.y + 2.5).y;
function aims(g, B, m, t, free) {
  const a = yawTo(B.x, B.z, t.x, t.z); if (m.at === 'everyone') return free.map((h) => ({ x: h.x, y: on(g, B, h.x, h.z), z: h.z, yaw: a })); if (m.at === 'rain') return Array.from({ length: m.n || 4 }, (_, i) => { const q = i ? g.rnd('f') * 6.283 : 0, r = i ? 1.5 + g.rnd('f') * (m.far || 7) : 0, x = t.x + Math.sin(q) * r, z = t.z + Math.cos(q) * r; return { x, y: on(g, B, x, z), z, yaw: a }; });
  return [m.at === 'target' ? { x: t.x, y: on(g, B, t.x, t.z), z: t.z, yaw: a } : { x: B.x, y: on(g, B, B.x, B.z), z: B.z, yaw: a }];
}
export function inside(m, a, h) { const dx = h.x - a.x, dz = h.z - a.z, d = Math.hypot(dx, dz); if (Math.abs(h.y - a.y) > 2.6) return false; if (m.shape === 'ring' || m.shape === 'spot') return d < (m.r || 3) + h.r * .5 && (!m.hole || d > m.hole); const u = dx * Math.sin(a.yaw) + dz * Math.cos(a.yaw), v = dx * Math.cos(a.yaw) - dz * Math.sin(a.yaw); if (m.shape === 'lane') return u > 0 && u < (m.len || 10) && Math.abs(v) < (m.w || 1.4) + h.r * .5; return d < (m.r || 4) && u > 0 && Math.abs(Math.atan2(v, u)) < (m.half || .8); }
// where to step to be out of the way of what is about to land; null when it is fine to stay
export function clearOf(g, h, late = 9) { const B = g.s.boss; if (B && B.beast && B.mode !== 'move' || !B && g.s.beast) return h.caught ? null : clearLane(B && B.beast ? B : g.s.beast, h, late); if (!B || B.st !== 'wind' || B.wind - B.t > late || h.caught) return null; const W = g.def.boss && g.def.boss.moves, m = W && (() => { const l = typeof W === 'function' ? W(g, B) : W, u = l.slice(0, Math.max(2, Math.min(l.length, dv(g.s, 'bossMoves')))); return u[B.mv % u.length]; })(); if (!m) return null; for (const a of B.aim) if (inside({ ...m, r: (m.r || 3) + .5, w: (m.w || 1.4) + .4 }, a, h)) { if (m.shape === 'lane') { const v = (h.x - a.x) * Math.cos(a.yaw) - (h.z - a.z) * Math.sin(a.yaw), q = v < 0 ? -1 : 1; return [Math.cos(a.yaw) * q, -Math.sin(a.yaw) * q]; } const y = Math.hypot(h.x - a.x, h.z - a.z) < .1 ? h.face : yawTo(a.x, a.z, h.x, h.z); return [Math.sin(y), Math.cos(y)]; } return null; }
