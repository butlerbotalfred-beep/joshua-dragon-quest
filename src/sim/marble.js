// A small round stone that can do one thing, and that is roll. He leans, and goes where he leans; what he touches of his own kind sticks to him.
// Two sorts of ground: a room, which has a floor of its own (a height for every place, nothing over a hole) and walls that give back what they get,
// and a run, which is half a pipe between two rooms, with bells in it, and cousins, and here and there a piece missing.
import { clamp, wrap } from '../core/math.js';
const V = (g) => g.s.vars, by = (g, o) => o[g.s.diff] ?? o.medium, G = 14;
export const SELF = .36, sizeOf = (n) => SELF * Math.cbrt(n + 1) * (n ? 1.14 : 1);
// how badly he pulls to one side with so many aboard: one is the worst, because there is nobody on the other side
const LOP = [0, 1, .8, .66, .56, .5, .46, .42, .38, .35, .32, .3], lop = (g, n) => LOP[Math.min(n, 11)] * by(g, { easy: .45, medium: 1, hard: 1.35 });

// a run is laid by walking it: [metres, degrees to turn (left is +), fall in metres], one piece after another
export function lay([x, y, z, yaw], pieces) {
  const P = [{ x, y, z, yaw, d: 0 }], total = pieces.reduce((s, p) => s + p[0], 0), turnAt = [], fallAt = []; for (const [len, deg = 0, fall = 0] of pieces) for (let i = 0; i < len; i++) { turnAt.push(deg / len * Math.PI / 180); fallAt.push(fall / len); }
  const soft = (A, i, r) => { let s = 0, n = 0; for (let j = -r; j <= r; j++) { s += A[clamp(i + j, 0, A.length - 1)]; n++; } return s / n; }; let turned = 0; const T = turnAt.map((_, i) => soft(turnAt, i, 4)), want = turnAt.reduce((a, b) => a + b, 0), got = T.reduce((a, b) => a + b, 0), fix = (want - got) / total;
  for (let i = 0; i < total; i++) { turned = yaw + 0; yaw += T[i] + fix; const m = (turned + yaw) / 2; x += Math.sin(m); z += Math.cos(m); y -= soft(fallAt, i, 5); P.push({ x, y, z, yaw, d: i + 1 }); } return P;
}
export const along = (P, d) => { d = clamp(d, 0, P.length - 1.001); const i = d | 0, u = d - i, a = P[i], b = P[i + 1]; return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, z: a.z + (b.z - a.z) * u, yaw: a.yaw + (b.yaw - a.yaw) * u, fall: a.y - b.y }; };

export function marble(c, o) {
  const M = c.marble = { rooms: {}, runs: {}, cousins: [], ...o };
  // ---- the ball: everything about him that the picture needs is in here
  const ball = (g) => V(g).ball || (V(g).ball = { n: 0, got: [], where: '', phi: 0, climb: 0, run: null, lost: 0, knock: 0 });
  const place = (g, room, x, z, y) => { const b = ball(g), h = g.leader(), R = M.rooms[room]; b.where = room; b.run = null; b.lost = 0; b.climb = 0; h.x = x; h.z = z; h.y = y ?? R.floor(x, z, g) ?? R.y; h.vx = h.vz = h.vy = 0; h.on = true; b.safe = [h.x, h.y, h.z]; g.ev('placed', { id: h.id }); };
  const stick = (g, i, late) => { const b = ball(g), h = g.leader(), q = M.cousins[i]; if (b.got.includes(i)) return; b.got.push(i); b.n = b.got.length; g.ev('cousin', { i, n: b.n, late: late ? 1 : 0, x: h.x, y: h.y, z: h.z }); if (q.f) q.f(g); };
  const knock = (g, h, v, on = '') => { const b = ball(g); if (v < 1.4 || g.s.t - b.knock < .16) return; b.knock = g.s.t; g.ev('ballknock', { x: h.x, y: h.y, z: h.z, v, on, n: b.n }); };
  const lose = (g, h, to) => { const b = ball(g); if (b.lost > 0) return; b.lost = 1.5; b.back = to; g.ev('ballgone', { x: h.x, y: h.y, z: h.z }); };

  // ---- in a room
  const inRoom = (g, h, inp, dt) => {
    const b = ball(g), R = M.rooms[b.where], r = sizeOf(b.n), F = (x, z) => R.floor(x, z, g), f0 = F(h.x, h.z), sp = Math.hypot(h.vx, h.vz);
    if (h.on) {
      const e = .22, k = (a, q) => (a === null || Math.abs(a - h.y) > r * .9 ? f0 ?? h.y : a), gx = (k(F(h.x + e, h.z)) - k(F(h.x - e, h.z))) / (2 * e), gz = (k(F(h.x, h.z + e)) - k(F(h.x, h.z - e))) / (2 * e), s = G * .62 / (1 + gx * gx + gz * gz), A = 9.6 * (1 - .02 * b.n);
      h.vx += (inp.mx * A - gx * s) * dt; h.vz += (inp.mz * A - gz * s) * dt; const m = Math.hypot(inp.mx, inp.mz), drag = Math.exp(-dt * (.62 + .035 * sp + (m < .15 ? .7 : 0))); h.vx *= drag; h.vz *= drag;
      if (sp > .5) { const w = lop(g, b.n) * Math.sin(b.phi) * Math.min(sp, 6) * .62 * dt; h.vx += h.vz / sp * w; h.vz -= h.vx / sp * w; } b.phi += sp / r * dt;
    } else { h.vx += inp.mx * 2.4 * dt; h.vz += inp.mz * 2.4 * dt; h.vy -= G * dt; }
    if (R.wind) { const w = R.wind(g, h, b); if (w) { const k = 1 / (1 + .05 * b.n); h.vx += w[0] * k * dt; h.vz += w[1] * k * dt; } }
    const n = Math.max(1, Math.ceil(Math.hypot(h.vx, h.vz) * dt / .12)), q = dt / n; const y0 = h.y;
    for (let i = 0; i < n; i++) {
      const x = h.x + h.vx * q, z = h.z + h.vz * q, f = F(x, z);
      if (f !== null && f > h.y + r * .55) {          // a step up is a wall: which way does it face?
        let nx = 0, nz = 0; for (let a = 0; a < 12; a++) { const s = Math.sin(a * .5236), k = Math.cos(a * .5236), p = F(h.x + s * (r * .4 + .25), h.z + k * (r * .4 + .25)); if (p !== null && p > h.y + r * .55) { nx -= s; nz -= k; } } const l = Math.hypot(nx, nz); if (l < .01) { h.vx *= -.4; h.vz *= -.4; continue; } nx /= l; nz /= l; const into = h.vx * nx + h.vz * nz; if (into < 0) { h.vx -= nx * into * 1.42; h.vz -= nz * into * 1.42; knock(g, h, -into, 'step'); } h.x += nx * .02; h.z += nz * .02; continue;
      }
      h.x = x; h.z = z; if (h.on) { if (f === null || f < h.y - .14 - Math.abs(b.climb) * q) { h.on = false; h.vy = clamp(b.climb, -3, 7); } else { b.climb += ((f - h.y) / q - b.climb) * .5; h.y = f; } }
    }
    if (!h.on) { h.y += h.vy * dt; const f = F(h.x, h.z); if (f !== null && h.y <= f && y0 > f - 1.2) { const v = -h.vy; h.y = f; if (v > 3.4) { h.vy = v * .3; h.y += .01; } else { h.on = true; h.vy = 0; b.climb = 0; } if (v > 1.6) g.ev('ballland', { x: h.x, y: h.y, z: h.z, v, n: b.n }); if (R.land) R.land(g, h, v, b); } }
    for (const w of R.walls || []) {
      if (w.when && !w.when(g) || h.y > (w.top ?? 1e9) || h.y + r * 2 < (w.low ?? -1e9)) continue; let nx, nz, deep;
      if (w.r) { nx = h.x - w.x; nz = h.z - w.z; const l = Math.hypot(nx, nz) || 1; deep = w.in ? l - (w.r - r) : w.r + r - l; nx /= w.in ? -l : l; nz /= w.in ? -l : l; }
      else { const s = Math.sin(w.yaw || 0), k = Math.cos(w.yaw || 0), dx = h.x - w.x, dz = h.z - w.z, u = dx * k - dz * s, t = dx * s + dz * k, eu = w.hx + r - Math.abs(u), et = w.hz + r - Math.abs(t); if (eu <= 0 || et <= 0) continue; if (eu < et) { const e = Math.sign(u) || 1; nx = k * e; nz = -s * e; deep = eu; } else { const e = Math.sign(t) || 1; nx = s * e; nz = k * e; deep = et; } }
      if (deep <= 0) continue; const into = h.vx * nx + h.vz * nz; if (w.hit && into < -1.2 && w.hit(g, -into, b)) continue; h.x += nx * deep; h.z += nz * deep; if (into < 0) { const e = 1 + (w.bounce ?? .42); h.vx -= nx * into * e; h.vz -= nz * into * e; knock(g, h, -into, w.on || ''); }
    }
    if (h.y < R.low) lose(g, h, { room: b.where, at: b.safe }); if (h.on && R.safe) { const s = R.safe(h, g); if (s) b.safe = s; }
    M.cousins.forEach((k, i) => { if (k.room !== b.where || b.got.includes(i) || k.hold && k.hold(g)) return; const p = k.at(g); if (Math.hypot(p[0] - h.x, p[1] - h.y, p[2] - h.z) < r + SELF + .16) stick(g, i); });
  };

  // ---- in a run. a: how far up the side he is, w: how fast he goes up it. Right is +
  const enter = (g, id, d = 0) => { const b = ball(g), R = M.runs[id], h = g.leader(); b.where = ''; b.lost = 0; b.run = { id, d, sp: Math.max(3, Math.min(8, Math.hypot(h.vx, h.vz))), a: 0, w: 0, h: 0, vh: 0, t: 0, rung: {}, n: 0, mark: d }; h.vx = h.vz = h.vy = 0; seat(g, h, b); g.ev('runin', { id }); };
  const seat = (g, h, b) => { const q = b.run, R = M.runs[q.id], p = along(R.path, q.d), r = sizeOf(b.n), k = R.r - r, f = [Math.sin(p.yaw), Math.cos(p.yaw)], s = Math.sin(q.a) * k; h.x = p.x - f[1] * s; h.z = p.z + f[0] * s; h.y = p.y + (1 - Math.cos(q.a)) * k + q.h; h.vx = f[0] * q.sp; h.vz = f[1] * q.sp; h.vy = 0; h.on = q.h < .05; h.face = p.yaw; h.safe = { x: h.x, y: h.y, z: h.z }; return p; };
  const over = (R, d) => (R.gaps || []).find((k) => d > k.d && d < k.d + k.len);
  const inRun = (g, h, inp, dt) => {
    const b = ball(g), q = b.run, R = M.runs[q.id], r = sizeOf(b.n), k = R.r - r, p = along(R.path, q.d), e = along(R.path, q.d + 2), f = [Math.sin(p.yaw), Math.cos(p.yaw)], sx = inp.mx * -f[1] + inp.mz * f[0], sf = inp.mx * f[0] + inp.mz * f[1]; q.t += dt; if (q.push > 0) q.push -= dt;
    const fall = (p.y - e.y) / 2, want = (R.speed + fall * R.pull + sf * 1.5 + b.n * .06) * by(g, { easy: .9, medium: 1, hard: 1.1 }) + (q.push > 0 ? 4.5 : 0); q.sp += (Math.max(2.4, want) - q.sp) * Math.min(1, dt * (q.push > 0 ? 3 : 1.15)); b.phi += q.sp / r * dt;
    const bend = wrap(e.yaw - p.yaw) / 2, up = q.h > .05, gap = over(R, q.d);
    if (!up) { q.w += (-Math.sin(q.a) * 9.8 / k * .8 + sx * 9 / k + bend * q.sp * q.sp / k * .55 + lop(g, b.n) * Math.sin(b.phi) * 2.6 / k) * dt; q.w *= Math.exp(-dt * 1.5); } else q.w += sx * 2.4 / k * dt;
    q.a += q.w * dt; if (Math.abs(q.a) > 1.42) { const s = Math.sign(q.a); q.a = s * 1.42; if (q.w * s > 0) { knock(g, h, Math.abs(q.w) * k, 'rim'); q.w *= -.3; } }
    const was = q.d; q.d += q.pin ? 0 : q.sp * dt; for (const l of R.lips || []) if (was < l.d && q.d >= l.d && !up) { q.vh = l.v; q.h = .06; g.ev('balllip', { x: h.x, y: h.y, z: h.z }); }
    if (q.h > 0 || q.vh || gap) { if (gap && !up) { q.h = .06; if (q.vh === 0) q.vh = .4; } q.vh -= G * dt; q.h += q.vh * dt; if (q.h <= 0 && !over(R, q.d)) { const v = -q.vh; if (q.h < -r * 1.1) return lose(g, h, { run: q.id, d: q.mark }); q.h = 0; q.vh = 0; g.ev('ballland', { x: h.x, y: h.y, z: h.z, v, n: b.n }); } if (q.h < -7) return lose(g, h, { run: q.id, d: q.mark }); }
    for (const m of R.marks || []) if (was < m && q.d >= m) q.mark = m;
    const arcTo = (a) => (a - q.a) * k; (R.bells || []).forEach((m, i) => { if (Math.abs(m.d - q.d) > 3) return; const a = m.swing ? m.a + m.swing * Math.sin(g.s.t * m.rate) : m.a, away = arcTo(a), dd = m.d - q.d, l = Math.hypot(away, dd), t = r + m.r; if (l > t || up && q.h > 1 || q.t - (q.rung[i] ?? -9) < .5) return; q.rung[i] = q.t; q.n++; const s = away > 0 ? -1 : 1, hard = clamp(1 - Math.abs(away) / t, .25, 1); q.w += s * (2.6 + 3.2 * hard) / k; q.sp *= 1 - by(g, { easy: .08, medium: .2, hard: .3 }) * hard; g.ev('bellhit', { i, n: q.n, r: m.r, x: h.x, y: h.y + .5, z: h.z, s }); });
    (R.jets || []).forEach((m, i) => { if (was < m.d && q.d >= m.d) { q.push = 1.3; g.ev('jetpush', { x: h.x, y: h.y, z: h.z, i }); } }); M.cousins.forEach((m, i) => { if (m.run !== q.id || b.got.includes(i)) return; if (Math.hypot(arcTo(m.a), m.d - q.d) < r + SELF + .2 && q.h < 1.2) stick(g, i); else if (was < m.d + 3 && q.d >= m.d + 3) g.ev('cousinmissed', { i, x: h.x, y: h.y, z: h.z }); });
    for (const s of R.says || []) if (was < s.d && q.d >= s.d) s.f(g); seat(g, h, b); if (q.d >= R.path.length - 2) { M.cousins.forEach((m, i) => { if (m.run === q.id) stick(g, i, 1); }); R.end(g, h, b); g.ev('runout', { id: q.id }); }
  };
  // the body's own way of moving, called by the guise
  M.step = (g, h, inp, press, dt) => {
    const b = ball(g); if (g.s.scene) return true; if (b.lost > 0) { b.lost -= dt; h.vx = h.vz = 0; if (b.lost <= .5 && b.back) { const t = b.back; b.back = null; if (t.run) enter(g, t.run, t.d); else place(g, t.room, ...[t.at[0], t.at[2], t.at[1]]); ball(g).lost = .5; g.ev('ballback', { x: h.x, y: h.y, z: h.z }); } return true; }
    if (b.toss) { const t = b.toss; t.t += dt; const u = Math.min(1, t.t / t.len); h.x = t.a[0] + (t.b[0] - t.a[0]) * u; h.z = t.a[2] + (t.b[2] - t.a[2]) * u; h.y = t.a[1] + (t.b[1] - t.a[1]) * u + t.up * 4 * u * (1 - u); h.on = false; b.phi += dt * 9; if (u >= 1) { b.toss = null; h.vx = (t.b[0] - t.a[0]) / t.len * .35; h.vz = (t.b[2] - t.a[2]) / t.len * .35; h.vy = 0; h.on = true; b.climb = 0; if (M.rooms[b.where].floor(h.x, h.z, g) === null) { h.on = false; h.vy = -5; } else { b.safe = [h.x, h.y, h.z]; g.ev('ballland', { x: h.x, y: h.y, z: h.z, v: 5, n: b.n }); } } return true; }
    if (b.run) inRun(g, h, inp, dt); else if (b.where) { inRoom(g, h, inp, dt); if (h.vx * h.vx + h.vz * h.vz > .3) h.face = Math.atan2(h.vx, h.vz); } h.safe = { x: h.x, y: h.y, z: h.z }; return true;
  };
  M.toss = (g, to, up, len) => { const b = ball(g), h = g.leader(); if (b.toss || b.lost > 0) return; b.toss = { a: [h.x, h.y, h.z], b: to, up, len, t: 0 }; };
  // a helper for bots: roll to a place, and be slow enough when it is reached
  M.go = (g, h, inp, x, z, o = {}) => { const dx = x - h.x, dz = z - h.z, d = Math.hypot(dx, dz) || 1, v = o.v ?? Math.min(o.max ?? 5, .6 + d * (o.soft ?? .9)); let ax = dx / d * v - h.vx, az = dz / d * v - h.vz; const m = Math.hypot(ax, az) || 1, k = Math.min(1, m * .9); inp.mx = ax / m * k; inp.mz = az / m * k; return true; };
  M.ride = (id, more = {}) => ({ free: true, trig: 9999, start: (g) => { const b = ball(g); if (!b.run || b.run.id !== id) enter(g, id); }, step: (g) => { const b = ball(g), h = g.leader(); g.s.teach = b.run && b.run.t < 6 ? { hero: h.id, act: 'stick', text: more.teach || 'Lean' } : null; }, done: (g) => !ball(g).run && !!ball(g).where && ball(g).where !== '' && ball(g).lost <= 0, end: (g) => { g.s.teach = null; },
    bot: (g, h, inp, B) => { const b = ball(g), q = b.run; if (!q) return true; const R = M.runs[id], k = R.r - sizeOf(b.n), p = along(R.path, q.d), f = [Math.sin(p.yaw), Math.cos(p.yaw)]; let a = null; M.cousins.forEach((m, i) => { if (m.run === id && !b.got.includes(i) && m.d > q.d && m.d < q.d + 17) a = m.a; }); if (a === null) { for (const m of R.bells || []) if (m.d > q.d && m.d < q.d + 7 && Math.abs(m.a - q.a) * k < m.r + sizeOf(b.n) + .3) a = m.a > 0 ? m.a - .9 : m.a + .9; } const s = a === null ? -q.a * .6 : clamp((a - q.a) * 2.4 - q.w * .8, -1, 1) * Math.min(1, B.o.pace); inp.mx = -f[1] * s + f[0] * .5; inp.mz = f[0] * s + f[1] * .5; return true; }, ...more.beat });
  Object.assign(M, { ball, place, enter, stick, lose }); return M;
}
