// Other people's stories: one body that is nobody of the family. It has the same buttons, its own size and its own way of moving.
// c.guise = { r, h, speed, accel, turn, step(g, h, inp, press, dt) }. The family's four places in the state are kept, all in one spot and out of sight;
// the leader's is the body. A second player's hands lie on the same paws.
import { T } from './tune.js';
import { turn } from '../core/math.js';
import { moveBody, noteSafe } from './bodies.js';
import { touch } from './parts.js';
import { groundAt } from './world.js';
const KEYS = ['a', 'b', 'x', 'y', 'rb', 'rt'];
export function guise(c, o) { c.guise = { r: .5, h: 1.2, speed: 4, accel: 20, turn: 8, ...o }; c.only = () => true; }
const both = (L) => { const q = L[0]; if (L.length < 2) return q; const o = { ...q }; for (const p of L.slice(1)) { o.mx += p.mx; o.mz += p.mz; for (const k of KEYS) o[k] = o[k] || p[k]; } const m = Math.hypot(o.mx, o.mz); if (m > 1) { o.mx /= m; o.mz /= m; } return o; };
export function stepGuise(g, inputs, dt) {
  const G = g.def.guise, s = g.s, h = g.leader(), inp = both(inputs), press = {}, held = h.held; h.r = G.r; h.h = G.h; h.vigor = T.heroes[h.id].vigor; h.caught = h.taken = 0; h.act = null;
  for (const k in h.cd) h.cd[k] = 0; if (h.still > 0) h.still -= dt; for (const k of KEYS) { press[k] = !!inp[k] && !h.was[k]; h.left = h.left || {}; h.left[k] = !inp[k] && h.was[k] ? held[k] : 0; held[k] = inp[k] ? held[k] + dt : 0; h.was[k] = inp[k] ? 1 : 0; } h.sx = inp.mx; h.sz = inp.mz;
  if (h.ride === 2) h.presses = press;
  else {
    let mx = inp.mx, mz = inp.mz, k = 1; const c = s.scene, locked = c && c.lock || h.still > 0 || s.watch > 0; if (locked) { mx = mz = 0; for (const q in press) press[q] = false; const m = c && c.marks && c.marks[h.id]; if (m) { const dx = m[0] - h.x, dz = m[1] - h.z, d = Math.hypot(dx, dz); if (d > .3 && c.t < 5) { mx = dx / d; mz = dz / d; k = .45; } else h.face = turn(h.face, m[2], 3 * dt); } }
    const m = Math.hypot(mx, mz); if (m > 1) { mx /= m; mz /= m; }
    if (!(G.step && !locked && G.step(g, h, { ...inp, mx, mz }, press, dt))) {                       // a chapter's own step may answer: I have moved it myself
      const v = G.speed * k * (h.slow ?? 1), dx = mx * v - h.vx, dz = mz * v - h.vz, l = Math.hypot(dx, dz), a = G.accel * dt; if (l <= a) { h.vx = mx * v; h.vz = mz * v; } else { h.vx += dx / l * a; h.vz += dz / l * a; } if (m > .12) h.face = turn(h.face, Math.atan2(mx, mz), G.turn * dt);
      moveBody(g, h, dt, { step: G.stepUp ?? T.world.stepUp }); noteSafe(g, h, dt);
    }
    touch(g, 'reach', h, 0, h.id);
  }
  for (const o of g.heroes) if (o !== h) { o.x = h.x; o.y = h.y; o.z = h.z; o.vx = o.vz = o.vy = 0; o.face = h.face; o.on = h.on; o.caught = 0; o.ai = {}; o.safe = { ...h.safe }; if (h.ride === 2) o.ride = 2; }
}
// put the body somewhere, firmly
export function putAt(g, x, z, yaw, y = null) { const h = g.leader(); h.x = x; h.z = z; h.y = groundAt(g.world, g.s, x, z, y ?? g.world.height(x, z) + 2).y; h.vx = h.vy = h.vz = 0; if (yaw !== undefined) h.face = yaw; h.safe = { x, y: h.y, z }; g.ev('placed', { id: h.id }); }
// something is let down slowly while a button is held, and let go at the right moment: 0 to 1 on the way, past 1 it is pressed into the ground
export function lower(q, holding, dt, secs, wide) { if (q.done) return q.done; if (holding) { q.on = 1; q.v = Math.min(1.35, (q.v || 0) + dt / secs); if (q.v >= 1.35) return (q.done = 'thump'); return ''; } if (!q.on) return ''; q.on = 0; return (q.done = q.v < 1 - wide ? 'clink' : q.v <= 1 + wide * .7 ? 'soft' : 'thump'); }
