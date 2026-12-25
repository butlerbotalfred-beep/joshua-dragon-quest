// Raking. Somebody walks, and what he pulls behind him leaves lines. A ring is a row of small places; a place is raked when the head of the rake
// goes along it, and spoiled when a foot comes down on it or the rake is dragged across it. So the inner ring comes first, and one had better be
// outside when it closes. Everything can be done again; nothing can be lost.
//
//   const M = rakes(c, { gardens: [{ id, x, z, y, r, rings: [ring...] }], free: 6, may(g, x, z), spare(g, i, x, z), draw(g, h, v, x, z, moved) })
//   may: where he can go; spare: places that may stay as they are; draw: what the rake does in the garden without a rule
//   a ring: { id, pts: [{ x, z, need }], closed, level }   made by round() and oval(); level: from which difficulty on it is asked for
// state, in g.s.vars.rake: { on, head: [x, z], down, done: { ringId: '0110...' }, whole: { ringId: 1 }, grace, lap, dir }
import { guise } from './guise.js';
import { clamp, turn } from '../core/math.js';
import { moveBody, noteSafe } from './bodies.js';

const TAU = Math.PI * 2, STEP = .45;
export const REACH = 2.5, WIDE = 1.5, FOOT = .62;
const HARD = { easy: 0, medium: 1, hard: 2 };

// a ring round a stone. keep(x, z) says where there is ground to rake
export function round(id, x, z, r, { keep = null, level = 0 } = {}) {
  const n = Math.round(TAU * r / STEP), pts = [];
  for (let i = 0; i < n; i++) { const a = i * TAU / n, p = { x: x + Math.sin(a) * r, z: z + Math.cos(a) * r }; p.need = keep && !keep(p.x, p.z) ? 0 : 1; pts.push(p); }
  return { id, pts, level, closed: pts.every((p) => p.need), inside: (u, w) => Math.hypot(u - x, w - z) < r };
}
// one ring round two stones
export function oval(id, a, b, r, { level = 0 } = {}) {
  const dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz), ux = dx / l, uz = dz / l, pts = [], all = 2 * l + TAU * r, n = Math.round(all / STEP);
  for (let i = 0; i < n; i++) {
    let s = i / n * all, x, z;
    if (s < l) { x = a.x + ux * s + uz * r; z = a.z + uz * s - ux * r; } else if ((s -= l) < Math.PI * r) { const t = s / r; x = b.x + r * (uz * Math.cos(t) + ux * Math.sin(t)); z = b.z + r * (-ux * Math.cos(t) + uz * Math.sin(t)); } else if ((s -= Math.PI * r) < l) { x = b.x - ux * s - uz * r; z = b.z - uz * s + ux * r; } else { const t = (s - l) / r; x = a.x + r * (-uz * Math.cos(t) - ux * Math.sin(t)); z = a.z + r * (ux * Math.cos(t) - uz * Math.sin(t)); }
    pts.push({ x, z, need: 1 });
  }
  const off = (u, w) => { const t = clamp(((u - a.x) * dx + (w - a.z) * dz) / (l * l), 0, 1); return Math.hypot(u - a.x - dx * t, w - a.z - dz * t); };
  return { id, pts, level, closed: true, inside: (u, w) => off(u, w) < r };
}

const moved0 = (h, x, z, dt) => Math.hypot(h.x - x, h.z - z) / dt;
const nearest = (R, x, z) => { let best = -1, d = 1e9; for (let i = 0; i < R.pts.length; i++) { const p = R.pts[i], e = (p.x - x) ** 2 + (p.z - z) ** 2; if (e < d) { d = e; best = i; } } return [best, Math.sqrt(d)]; };
const tangent = (R, i) => { const n = R.pts.length, a = R.pts[(i + n - 1) % n], b = R.pts[(i + 1) % n], l = Math.hypot(b.x - a.x, b.z - a.z) || 1; return [(b.x - a.x) / l, (b.z - a.z) / l]; };

export function rakes(c, o) {
  const M = c.rakes = { gardens: o.gardens, nearest, tangent }, G = o.gardens;
  const V = M.state = (g) => { const v = g.s.vars; return v.rake || (v.rake = { head: [0, 0], down: 0, flat: 0, done: {}, whole: {}, grace: '', dir: 0, out: 0, open: 0 }); };
  M.rings = (g, i) => (G[i].rings || []).filter((r) => r.level <= HARD[g.s.diff]);
  M.bits = (g, R) => V(g).done[R.id] || (V(g).done[R.id] = R.pts.map((p) => (p.need ? '0' : '-')).join(''));
  M.whole = (g, i) => M.rings(g, i).every((r) => V(g).whole[r.id]);
  // in which garden somebody is
  M.at = (x, z, m = 0) => G.findIndex((q) => Math.hypot(x - q.x, z - q.z) < q.r + m);
  const set = (g, R, i, bit) => { const s = M.bits(g, R); if (s[i] === '-' || s[i] === bit) return false; V(g).done[R.id] = s.slice(0, i) + bit + s.slice(i + 1); return true; };
  M.fill = (g, R, only = null) => { V(g).done[R.id] = [...M.bits(g, R)].map((b, j) => (b === '0' && (!only || only(R.pts[j])) ? '1' : b)).join(''); V(g).whole[R.id] = 1; };
  // out of every closed ring, and not on a line
  M.clear = (g, i) => { const h = g.leader(); return !M.rings(g, i).some((R) => R.closed && R.inside(h.x, h.z)); };

  const spoil = (g, R, i, wide) => { const n = R.pts.length; let any = false; for (let k = -wide; k <= wide; k++) { const j = R.closed ? (i + k + n) % n : i + k; if (j >= 0 && j < n) any = set(g, R, j, '0') || any; } if (any) delete V(g).whole[R.id]; return any; };

  // what the head of the rake does where it is now
  const comb = (g, i, x, z, dx, dz, v) => {
    for (const R of M.rings(g, i)) {
      const [j, d] = nearest(R, x, z); if (d > WIDE * .52) continue; const [tx, tz] = tangent(R, j), along = Math.abs(tx * dx + tz * dz), n = R.pts.length;
      if (along > .62) { let any = false; for (const k of [-1, 0, 1]) { const q = R.closed ? (j + k + n) % n : j + k; if (q >= 0 && q < n) any = set(g, R, q, '1') || any; } if (any) g.ev('raked', { x, z, id: R.id, i: j }); } else if (R.id !== v.grace && spoil(g, R, j, 1)) g.ev('crossed', { x, y: G[i].y, z, id: R.id });
    }
  };
  // a ring is closed when all that is missing is what he is standing on
  const close = (g, i, h, v) => {
    for (const R of M.rings(g, i)) {
      if (v.whole[R.id]) continue; const s = M.bits(g, R), spare = o.spare || (() => false); let left = 0, far = 0, has = 0; for (let j = 0; j < s.length; j++) { if (s[j] === '1') has++; else if (s[j] === '0' && !spare(g, i, R.pts[j].x, R.pts[j].z)) { left++; if (Math.hypot(R.pts[j].x - h.x, R.pts[j].z - h.z) > REACH + 1.3) far++; } }
      if (has < (has + left) * .4 || far || left > 11 || !left && R.id !== v.lap) continue; const n = R.pts.length, on = nearest(R, h.x, h.z)[0] + (v.dir || 1); if (R.closed ? s[(on + n) % n] === '0' : on >= 0 && on < n && s[on] === '0') continue; M.fill(g, R, (p) => !spare(g, i, p.x, p.z)); v.grace = R.id; v.rest = 1; v.lap = 0; const c0 = M.whole(g, i); g.ev('ringdone', { x: h.x, y: h.y, z: h.z, id: R.id, n: M.rings(g, i).filter((q) => v.whole[q.id]).length, of: M.rings(g, i).length, all: c0 ? 1 : 0 });
    }
  };

  guise(c, { r: 1.0, h: 4.6, speed: 3.7, accel: 9, turn: 4, stepUp: .5, step: (g, h, inp, press, dt) => {
    const v = V(g), i = M.at(h.x, h.z, 2.4), free = i === o.free, was = v.down, hold = v.pin || inp.x || inp.y || inp.a || inp.b, slow = inp.rb && hold; v.flat = inp.rb && !hold && i >= 0 ? 1 : 0; if (!hold) v.rest = 0; v.down = hold && !v.rest && i >= 0 && h.on ? 1 : 0; v.in = i; v.soft = slow ? 1 : 0;
    if (!v.set) { v.set = 1; v.head = [h.x - Math.sin(h.face) * REACH, h.z - Math.cos(h.face) * REACH]; } v.reach = v.down || v.flat ? Math.min(REACH, (v.reach ?? REACH) + dt * 2.4) : REACH; if (v.down && !was) { v.stroke = 1; v.fresh = 1; v.reach = .5; const e = Math.hypot(v.head[0] - h.x, v.head[1] - h.z) || 1; v.head = [h.x + (v.head[0] - h.x) / e * .5, h.z + (v.head[1] - h.z) / e * .5]; g.ev('rakedown', { x: v.head[0], y: h.y, z: v.head[1] }); } if (!v.down && was) { v.dir = 0; v.lap = 0; g.ev('rakeup', { x: h.x, y: h.y, z: h.z }); }
    let mx = inp.mx, mz = inp.mz; const m = Math.hypot(mx, mz), sp = v.down || v.flat ? (slow ? 1.05 : 2.7) : inp.rb ? 1.3 : c.guise.speed; if (i >= 0 && !free && v.down && m > .25) {
      // near a ring that is still to do, his feet find it: he goes round, whichever way he set out, as long as the stick is not pulled right away from it
      let R = null, at = 0, D = 1.15; for (const q of M.rings(g, i)) { if (v.whole[q.id]) continue; const [j, d] = nearest(q, h.x, h.z); const e = d - (q.id === v.lap ? .5 : 0); if (e < D && q.pts[j].need) { D = e; R = q; at = j; } }
      if (R) {
        const [tx, tz] = tangent(R, at), a = (mx * tx + mz * tz) / m; if (R.id !== v.lap) { v.lap = R.id; v.dir = Math.sign(a) || 1; v.out = 0; }
        // picked up again in the middle of a ring: the head goes back to where it was lifted
        if (v.fresh) { v.fresh = 0; const n = R.pts.length, j = (at - v.dir * Math.round(REACH / STEP) + n) % n; if (M.bits(g, R)[j] === '0') { v.reach = REACH; v.head = [R.pts[j].x, R.pts[j].z]; } }
        if (a * v.dir < -.75) v.dir = -v.dir; v.out = Math.abs(a) < .34 ? v.out + dt : 0;
        if (v.out < { easy: 1.6, medium: .8, hard: .45 }[g.s.diff]) { const p = R.pts[at], ex = p.x - h.x, ez = p.z - h.z, pull = 1.6, X = tx * v.dir + ex * pull, Z = tz * v.dir + ez * pull, l = Math.hypot(X, Z) || 1; mx = X / l * m; mz = Z / l * m; } else v.lap = 0;
      } else v.lap = 0;
    }
    const ax = mx * sp - h.vx, az = mz * sp - h.vz, l = Math.hypot(ax, az), k = 9 * dt; if (l <= k) { h.vx = mx * sp; h.vz = mz * sp; } else { h.vx += ax / l * k; h.vz += az / l * k; } if (m > .12) h.face = turn(h.face, Math.atan2(mx, mz), 4.2 * dt);
    const x0 = h.x, z0 = h.z; moveBody(g, h, dt, { step: .5 }); const ok = (x, z) => o.may(g, x, z); if (!ok(h.x, h.z)) { const x1 = h.x, z1 = h.z; if (ok(x1, z0)) { h.z = z0; h.vz = 0; } else if (ok(x0, z1)) { h.x = x0; h.vx = 0; } else { h.x = x0; h.z = z0; h.vx = h.vz = 0; } } noteSafe(g, h, dt);
    // the rake comes after him like a cart after a horse
    const gx = v.head[0] - h.x, gz = v.head[1] - h.z, gl = Math.hypot(gx, gz) || 1, L = v.lap && v.down && i >= 0 ? M.rings(g, i).find((q) => q.id === v.lap) : null; let hx = h.x + gx / gl * v.reach, hz = h.z + gz / gl * v.reach; if (L && v.dir) { const n = L.pts.length, p = L.pts[(nearest(L, h.x, h.z)[0] - v.dir * Math.round(v.reach / STEP) + n * 2) % n], e = Math.min(1, dt * 12 * Math.min(1, .3 + moved0(h, x0, z0, dt))); hx = v.head[0] + (p.x - v.head[0]) * e; hz = v.head[1] + (p.z - v.head[1]) * e; } const mvx = hx - v.head[0], mvz = hz - v.head[1], mv = Math.hypot(mvx, mvz); v.head = [hx, hz]; const moved = Math.hypot(h.x - x0, h.z - z0); v.sp = moved / dt;
    if (i < 0) return true; if (!free) {
      if (v.down && mv > .002) { comb(g, i, hx, hz, mvx / mv, mvz / mv, v); close(g, i, h, v); }
      if (v.flat && mv > .002) for (const R of M.rings(g, i)) { const [j, d] = nearest(R, hx, hz); if (d < .8 && spoil(g, R, j, 1)) g.ev('smoothed', { x: hx, z: hz, id: R.id }); }
      if (moved > .001) for (const R of M.rings(g, i)) { const [j, d] = nearest(R, h.x, h.z); if (R.id === v.grace) { if (d > 1.1) v.grace = ''; continue; } if (R.id === v.lap && v.down) continue; if (d < FOOT && spoil(g, R, j, 1)) { v.scuffs = (v.scuffs || 0) + 1; g.ev('scuffed', { x: h.x, y: h.y, z: h.z, id: R.id }); } }
    } else if (o.draw) o.draw(g, h, v, hx, hz, mv);
    return true;
  } });

  // for the robots: pull the rake once round a ring and a little further than all the way. at: where to begin
  M.lap = (g, h, inp, R, { dir = 0, at = null, soft = 0, to = null } = {}) => {
    const b = g.s.vars.bot || (g.s.vars.bot = {}), n = R.pts.length, go = (x, z, down) => { const dx = x - h.x, dz = z - h.z, d = Math.hypot(dx, dz) || 1; inp.mx = dx / d; inp.mz = dz / d; if (down && !V(g).rest) { inp.x = 1; if (soft) inp.rb = 1; } return d; };
    if (b.id !== R.id) { b.id = R.id; b.i = -1; b.dir = dir || 1; let first = 0; const ends = []; if (!R.closed) { const need = R.pts.map((p) => p.need); for (let i = 0; i < n; i++) if (need[i]) { const lo = !need[(i + n - 1) % n], hi = !need[(i + 1) % n]; if (lo && dir >= 0) ends.push([i, 1]); if (hi && dir <= 0) ends.push([i, -1]); } ends.sort((p, q) => Math.hypot(R.pts[p[0]].x - h.x, R.pts[p[0]].z - h.z) - Math.hypot(R.pts[q[0]].x - h.x, R.pts[q[0]].z - h.z)); if (ends.length) [first, b.dir] = ends[0]; } else if (at) first = nearest(R, at.x, at.z)[0]; b.first = first; }
    if (b.i < 0) { const p = R.pts[b.first]; if (to ? to(p.x, p.z) : go(p.x, p.z, 0) < .5) b.i = 0; return false; }
    const now = R.pts[(b.first + b.dir * b.i + n * 9) % n], next = R.pts[(b.first + b.dir * (b.i + 1) + n * 9) % n]; if (Math.hypot(now.x - h.x, now.z - h.z) < 1.2) b.i++; go(next.x, next.z, 1); if (!R.closed && !next.need) { b.end = (b.end || 0) + 1; go(now.x, now.z, 1); if (Math.hypot(now.x - h.x, now.z - h.z) < .4) { inp.mx *= .3; inp.mz *= .3; } if (b.end > 150) { b.id = ''; b.end = 0; } } else b.end = 0; if (b.i > n * 1.6) b.id = ''; return false;
  };
  // and the way from one place to another over snow that nobody has raked yet. Raked snow counts as a very long way round
  M.way = (g, i, x, z, hard = null) => {
    const h = g.leader(), q = G[i], b = g.s.vars.bot || (g.s.vars.bot = {}), S = .7, n = Math.ceil((q.r + 3) / S), W = 2 * n + 1, X = (k) => q.x + (k % W - n) * S, Z = (k) => q.z + ((k / W | 0) - n) * S, K = (u, w) => clamp(Math.round((w - q.z) / S) + n, 0, W - 1) * W + clamp(Math.round((u - q.x) / S) + n, 0, W - 1);
    if (Math.hypot(x - h.x, z - h.z) < .9) { b.way = null; const d = Math.hypot(x - h.x, z - h.z) || 1; return [(x - h.x) / d, (z - h.z) / d, d]; }
    const key = Math.round(x * 2) + ',' + Math.round(z * 2); if (!b.way || b.key !== key || g.s.t - b.at > 1.2) {
      const lines = []; for (const R of M.rings(g, i)) { const t = M.bits(g, R); for (let j = 0; j < t.length; j++) if (t[j] === '1') lines.push(R.pts[j]); }
      const cost = new Map(), price = (k) => { let v = cost.get(k); if (v === undefined) { const u = X(k), w = Z(k); v = !o.may(g, u, w) || (q.stones || []).some((s) => Math.hypot(s.x - u, s.z - w) < s.r + 1.15) || hard && hard(u, w) ? 1e6 : lines.some((p) => Math.abs(p.x - u) < .95 && Math.abs(p.z - w) < .95) ? 30 : 1; cost.set(k, v); } return v; };
      const from = K(x, z), end = K(h.x, h.z), D = new Map([[from, 0]]), prev = new Map(), open = [[0, from]]; let found = false;
      while (open.length) { let m = 0; for (let j = 1; j < open.length; j++) if (open[j][0] < open[m][0]) m = j; const [d, k] = open.splice(m, 1)[0]; if (d > D.get(k)) continue; if (k === end) { found = true; break; } const cx = k % W, cz = k / W | 0; for (let a = -1; a < 2; a++) for (let e = -1; e < 2; e++) { if (!a && !e || cx + a < 0 || cx + a >= W || cz + e < 0 || cz + e >= W) continue; const t = k + a + e * W, w = d + price(t) * (a && e ? 1.42 : 1); if (w < 1e5 && w < (D.get(t) ?? 1e9)) { D.set(t, w); prev.set(t, k); open.push([w, t]); } } }
      b.key = key; b.at = g.s.t; b.way = []; if (found) for (let k = prev.get(end), m = 0; k !== undefined && m < 200; k = prev.get(k), m++) b.way.push([X(k), Z(k)]); b.way.push([x, z]);
    }
    while (b.way.length > 1 && Math.hypot(b.way[0][0] - h.x, b.way[0][1] - h.z) < .75) b.way.shift(); const [u, w] = b.way[0], d = Math.hypot(u - h.x, w - h.z) || 1; return [(u - h.x) / d, (w - h.z) / d, Math.hypot(x - h.x, z - h.z)];
  };
  return M;
}
