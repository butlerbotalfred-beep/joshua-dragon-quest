// People who tidy up in the dark. Each works at its own place with its back to the room, stops, turns round and looks for a while, and works on.
// They only see what moves. Whoever moves in front of one is picked up, firmly, and put into a basket.
import { clamp } from '../core/math.js';
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const CLOCK = { easy: { every: 9, look: 1.9, tell: 1.1, see: .8 }, medium: { every: 7.4, look: 2.2, tell: .8, see: .45 }, hard: { every: 6, look: 2.4, tell: .55, see: .26 } };

// eyes: [{ x, z, at (where it looks when it has turned round), work (where it looks when it works), wide, far, off (share of a round) }]
export function tiptoe(c, { eyes, on, cover, basket, again, tidied }) {
  const V = (g) => g.s.vars.tip || (g.s.vars.tip = { t: 0, seen: 0, by: -1, basket: 0, times: 0 }), T = (g) => CLOCK[g.s.diff] || CLOCK.medium;
  // what one of them is doing: work, turn (the plate has stopped) or look; u goes from 0 to 1 in each
  const doing = (g, i, ahead = 0) => { const q = T(g), e = eyes[i], p = ((((V(g).t + ahead) / q.every + e.off) % 1) + 1) % 1 * q.every, a = q.every - q.look - q.tell; return p < a ? { k: 'work', u: p / a } : p < a + q.tell ? { k: 'turn', u: (p - a) / q.tell } : { k: 'look', u: (p - a - q.tell) / q.look }; };
  const before = (i, x, z) => { const e = eyes[i], dx = x - e.x, dz = z - e.z; return Math.hypot(dx, dz) < e.far && Math.abs(wrap(Math.atan2(dx, dz) - e.at)) < e.wide; };
  const hid = (g, x, z) => cover.some((q) => (q.r ? Math.hypot(x - q.x, z - q.z) < q.r : Math.abs(x - q.x) < q.hx && Math.abs(z - q.z) < q.hz));
  // is somebody looking at this place now, or about to
  const watched = (g, x, z, ahead = 0) => !hid(g, x, z) && eyes.findIndex((e, i) => doing(g, i, ahead).k !== 'work' && before(i, x, z));
  const M = c.tip = { eyes, state: V, doing, before, hid, cover, basket, watched: (g, x, z, a) => { const i = watched(g, x, z, a); return i === false ? -1 : i; } };
  c.step((g, dt) => {
    if (!on(g)) return; const v = V(g), s = g.s, was = eyes.map((e, i) => doing(g, i).k); if (v.basket > 0) { v.basket -= dt; for (const h of g.heroes) { h.still = .1; h.vx = h.vz = 0; } if (v.basket <= 0) g.ev('basketout', { x: basket.x, y: basket.y, z: basket.z }); return; } v.t += dt;
    eyes.forEach((e, i) => { const k = doing(g, i).k; if (k !== was[i]) g.ev('tidy', { i, k, x: e.x, y: 4, z: e.z }); });
    // the ones nobody steers keep still by themselves
    for (const h of g.heroes) if (!g.isPlayer(h.id) && M.watched(g, h.x, h.z) >= 0) { h.still = .12; h.vx *= .5; h.vz *= .5; }
    let by = -1, who = null; const many = s.vars.pan && s.vars.pan.in; for (const p of s.players) { const h = s.heroes[p.hero], sp = many ? s.vars.pan.v : Math.hypot(h.vx, h.vz); if (sp < .5 && (h.on || many)) continue; const q = many ? s.vars.pan : h, i = eyes.findIndex((e, j) => doing(g, j).k === 'look' && before(j, q.x, q.z)); if (i >= 0 && (many || !hid(g, h.x, h.z))) { by = i; who = h; break; } }
    const need = T(g).see * (many ? 1.4 : 1); if (by < 0) { v.seen = Math.max(0, v.seen - dt * .7); return; } if (!v.seen) g.ev('noticed', { i: by, x: who.x, y: who.y + 1, z: who.z }); v.seen += dt; v.by = by; if (v.seen < need) return;
    v.seen = 0; v.times++; v.basket = 2.6; v.t = Math.ceil(v.t / T(g).every) * T(g).every; const p = again(g); g.ev('tidied', { i: by, x: who.x, y: who.y, z: who.z, n: v.times }); g.place(p.x, p.y, p.z, p.yaw || 0); if (tidied) tidied(g); });
  // for a robot: go on, or stand still. How long until somebody looks at the place where we are going
  M.clear = (g, x, z, secs) => { for (let a = 0; a <= secs; a += .2) if (M.watched(g, x, z, a) >= 0) return false; return true; };
  M.near = (g) => clamp(V(g).seen / T(g).see, 0, 1);
  return M;
}
