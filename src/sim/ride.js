// Rides: a leaf on running water, a cart, a sledge, a boat, a dragon. The road carries the family; they lean, jump, duck, and throw off whoever has jumped aboard.
// Everything on a ride is a row in one list: { k, d (metres from the start), x (across: + is right), ... }. Nothing here is random.
import { clamp } from '../core/math.js';
import { dv } from './tune.js';
import { setPart, touch } from './parts.js';
import { say } from './beats.js';
const SEATS = [['joshua', .1, 1.7], ['daniel', .62, .35], ['vanessa', -.62, .1], ['michael', .05, -1.35]];
// on: only on that setting. fork: from here on only the things of the side we leaned to are there (things with fork: -1 or 1). ask: this one is for one person: they press Y in time, or are asked to
// rock: go round it, or over it if it is low. beam: duck. gap: be in the air. island: a wall between two ways. push: something leans on us. ramp: up we go
export const SOLID = { rock: 1, beam: 1, gap: 1, island: 1 };
const JUMP = 5.6, G = 13, FLAT = { s: 0, f: 0, y: 0, k: 1, roll: 0, pitch: 0 };
export function ride(c, id, o) {
  const things = o.things.map((q, i) => ({ i, x: 0, ...q })).sort((a, b) => a.d - b.d); let end = o.len; (c.rides = c.rides || {})[id] = { ...o, id, things, seats: o.seats || SEATS };
  for (const q of things) if (q.k === 'berry') { const p = c.at(o.from + q.d, q.x + (o.bend && q.fork ? o.bend(q.d, q.fork) : 0)); c.part(q.id, 'berry', { ...p, fy: undefined }, { y: p.y + (q.y || 0) + (o.up || 0), r: 0 }); }
  // where the rails split, each side goes its own way for a while: how far across from the middle of the road, and the turn that comes with it
  const off = (d, f) => (o.bend && f ? o.bend(d, f) : 0);
  const gone = (m, q) => q.on && q.on !== m.diff || q.fork && q.fork !== (m.fork || -1);
  const speed = (g, m) => { let v = 8; for (const [d, s] of o.speed) if (m.d >= d) v = s; return v * { easy: .86, medium: 1, hard: 1.12 }[g.s.diff]; }, help = (g) => dv(g.s, 'rideHelp');
  const start = (g, at = 0) => { g.s.mount = { id, kind: o.kind, diff: g.s.diff, d: at, side: 0, v: 0, h: o.air ? (o.air[0] + o.air[1]) / 2 : 0, vh: 0, sp: speed(g, { d: at }) * .5, t: 0, n: 0, hp: 6, duck: 0, up: 0, lean: 0, bump: 0, aboard: [], mark: at }; const m = g.s.mount; while (m.n < things.length && things[m.n].d < at) m.n++; for (const h of g.heroes) { h.caught = 0; h.act = null; h.ai = {}; h.carry = 0; h.ride = 2; } seat(g, m); };
  const seat = (g, m) => { if (o.warp) return seatWarped(g, m); const p = c.world.at(o.from + m.d, m.side + off(m.d, m.fork)), y = p.y + (o.up || 0) + m.h, f = [Math.sin(p.yaw), Math.cos(p.yaw)], r = [-f[1], f[0]]; m.x = p.x; m.y = y; m.z = p.z; m.yaw = p.yaw -= Math.atan(off(m.d + .5, m.fork) - off(m.d - .5, m.fork)); for (const [hid, a, b] of o.seats || SEATS) { const h = g.s.heroes[hid]; h.x = p.x + r[0] * a + f[0] * b; h.z = p.z + r[1] * a + f[1] * b; h.y = y + (o.sit || .1); if (o.tilt) tilted(h, m, o.tilt, a, b, f); h.vx = f[0] * m.sp + r[0] * m.v; h.vz = f[1] * m.sp + r[1] * m.v; h.vy = 0; h.glide = !!o.air && (!o.glider || o.glider === hid); h.on = m.h < .05 && !o.air; h.face = p.yaw; h.act = null; h.ride = 2; h.safe = { x: h.x, y: h.y, z: h.z }; } g.s.prog = o.from + m.d; g.s.trail = [[p.x, y, p.z]]; };
  // on the back of something that leans into its turns: everybody leans along, round the middle of its body, `high` metres below their seats
  const tilted = (h, m, { high, roll, nose }, a, b, f) => { const B = -roll * (m.lean || 0), N = Math.max(-.2, Math.min(.2, -(m.vh || 0) * nose)), s = -Math.sin(B) * high, u = Math.sin(N) * high; h.x += s * f[1] + u * f[0]; h.z += -s * f[0] + u * f[1]; h.y += -a * Math.sin(B) - b * Math.sin(N) - (2 - Math.cos(B) - Math.cos(N)) * high; h.roll = -B; h.pitch = N; };
  // up a wall, or once round a loop: warp(d) says how far from the road that place is. s across, f forward, y up, roll and pitch for the picture
  const seatWarped = (g, m) => {
    for (const [hid, a, b] of [['', 0, 0], ...(o.seats || SEATS)]) {
      const d = m.d + b, W = o.warp(d) || FLAT, p = c.world.at(o.from + d + W.f, m.side * W.k + W.s), f = [Math.sin(p.yaw), Math.cos(p.yaw)], x = p.x - f[1] * a * Math.cos(W.roll), y = p.y + (o.up || 0) + m.h * Math.cos(W.roll) + W.y + a * Math.sin(W.roll), z = p.z + f[0] * a * Math.cos(W.roll);
      if (!hid) { m.x = p.x; m.y = y; m.z = p.z; m.yaw = p.yaw; m.roll = W.roll; m.pitch = W.pitch; g.s.prog = o.from + d + W.f; g.s.trail = [[p.x, y, p.z]]; continue; }
      const h = g.s.heroes[hid]; h.x = x; h.y = y + (o.sit || 0); h.z = z; h.vx = f[0] * m.sp + -f[1] * m.v; h.vz = f[1] * m.sp + f[0] * m.v; h.vy = 0; h.on = m.h < .05; h.face = p.yaw; h.act = null; h.ride = 2; h.roll = W.roll; h.pitch = W.pitch; h.safe = { x: p.x, y: p.y, z: p.z };
    }
  };
  const hit = (g, m, q) => { if (m.bump > 0) return; m.bump = 1.1; m.sp *= q.k === 'gap' ? .7 : .5; if (g.s.diff === 'hard') m.hp--; g.ev('ridehit', { k: q.k, look: q.see || '', x: m.x, y: m.y, z: m.z, hp: m.hp }); if (m.hp <= 0) { g.ev('ridelost', {}); const at = m.mark; start(g, at); g.s.mount.bump = 2; } };
  // where the next things want us to be: what a helping hand, a bot and a companion's shout go by
  const aim = (g, m, far = 24) => { let x = null, a = 0, b = 0, y = null; for (let i = m.n; i < things.length; i++) { const q = things[i]; if (q.d - m.d > far) break; if (gone(m, q)) continue; if (q.d + (q.len || 0) < m.d) continue; const near = q.d - m.d, tt = near / Math.max(3, m.sp);
      if (q.k === 'rock') { if (q.low) { if (tt < .3 && Math.abs(m.side - q.x) < q.r + 1.1) a = 1; } else if (x === null && Math.abs(m.side - q.x) < q.r + 1.7) { const half = c.world.at(o.from + q.d).w - 1.2, L = q.x - q.r - 1.7, R = q.x + q.r + 1.7; x = L < -half ? R : R > half ? L : Math.abs(L - m.side) < Math.abs(R - m.side) ? L : R; } if (o.air && Math.abs(m.h - q.y) < q.r + 1.5) y = q.y > (o.air[0] + o.air[1]) / 2 ? q.y - q.r - 1.6 : q.y + q.r + 1.6; }
      else if (q.k === 'island') { if (x === null) x = (q.go || (m.side < q.x ? -1 : 1)) * (q.w + 1.8) + q.x; } else if (q.k === 'beam') { if ((!q.w || Math.abs(m.side - q.x) < q.w + 1) && near < m.sp * .42 && near > -1) b = 1; } else if (q.k === 'gap') { if (tt < .16) a = 1; } else if ((q.k === 'berry' || q.k === 'ring') && x === null) { x = q.x; if (o.air) y = q.y; } }
    return { x, a, b, y }; };
  const step = (g, t, dt) => {
    const s = g.s, m = s.mount; if (!m || m.done) return; m.t += dt; if (m.bump > 0) m.bump -= dt; const p = c.world.at(o.from + m.d), f = [Math.sin(p.yaw), Math.cos(p.yaw)], half = p.w - 1; let sx = 0, sf = 0, a = 0, b = 0; const swats = [], n = s.players.length;
    for (const q of s.players) { const h = s.heroes[q.hero]; sx += (h.sx || 0) * -f[1] + (h.sz || 0) * f[0]; sf += (h.sx || 0) * f[0] + (h.sz || 0) * f[1]; const P = h.presses || {}; if (P.a) a = 1; if (h.was.b) b = 1; if (P.x) swats.push(h.id); } sx = clamp(sx, -1, 1); sf = clamp(sf, -1, 1); if (n > 1) sx = clamp(sx, -1, 1);
    const H = help(g), w = aim(g, m); if (H && w.x !== null && Math.abs(w.x - m.side) > .3) { const e = Math.sign(w.x - m.side) * Math.min(1, Math.abs(w.x - m.side)); if (sx * e >= 0 || Math.abs(sx) < .3) sx = clamp(sx + e * H, -1, 1); } if (H > .6 && w.b && Math.round(m.d / 40) % 2) b = 1; if (H > .6 && w.a && m.t % 2 < 1.4) a = 1;
    // the road leans outwards in its bends, and whoever hangs on to one side pulls that way
    const p2 = c.world.at(o.from + Math.min(o.len, m.d + 6)); let turn = p2.yaw - p.yaw; while (turn > Math.PI) turn -= 6.2832; while (turn < -Math.PI) turn += 6.2832; let pull = clamp(turn * m.sp * (o.drift ?? .55), -2.4, 2.4); for (const r of m.aboard) pull += r.side * 1.1;
    const grip = (o.grip || 9) * (m.h > .05 && !o.air ? .35 : 1); m.v += (sx * (o.steer || 6) + pull * (1 - H * .6) - m.v) * Math.min(1, dt * grip * .55); m.side += m.v * dt; if (Math.abs(m.side) > half) { if (Math.abs(m.v) > 3.4 && m.bump <= 0) g.ev('rideedge', { side: Math.sign(m.side) }); m.side = clamp(m.side, -half, half); m.v *= -.2; } m.lean += (clamp(m.v / 6, -1, 1) - m.lean) * Math.min(1, dt * 6);
    m.duck = b ? Math.min(1, m.duck + dt * 7) : Math.max(0, m.duck - dt * 5);
    if (o.air) { m.vh += (sf * 5.2 + ((w.y ?? m.h) - m.h > 0 ? 1 : -1) * (w.y === null ? 0 : H * 4) - m.vh) * Math.min(1, dt * 3.4); m.h = clamp(m.h + m.vh * dt, o.air[0], o.air[1]); if (m.h === o.air[0] || m.h === o.air[1]) m.vh = 0; }
    else { if (a && m.h < .05) { m.vh = JUMP; g.ev('ridejump', { x: m.x, y: m.y, z: m.z }); shake(g, m); } m.vh -= G * dt; const was = m.h; m.h = Math.max(0, m.h + m.vh * dt); if (!m.h) { if (was > .02 && m.vh < -2) g.ev('rideland', { x: m.x, y: m.y, z: m.z, v: -m.vh }); m.vh = 0; } }
    const want = speed(g, m); m.sp += (want * (m.aboard.length ? .86 : 1) * (m.fast > 0 ? 1.35 : 1) - m.sp) * Math.min(1, dt * (m.sp > want ? .8 : 1.5)); if (m.fast > 0) m.fast -= dt; m.d = Math.min(o.len, m.d + m.sp * dt);
    // what is under, over and beside us now
    while (m.n < things.length && things[m.n].d + (things[m.n].len || 0) < m.d - 2) m.n++;
    for (let i = m.n; i < things.length; i++) { const q = things[i]; if (q.d > m.d + (q.k === 'ask' ? 40 : 1.6)) break; if (gone(m, q)) continue; const over = m.d > q.d + (q.len || 0), in_ = m.d >= q.d - .3 && !over, bit = 'p' + i, once = (f2) => { if (!m[bit]) { m[bit] = 1; f2(); } };
      if (q.k === 'rock') { const ay = o.air ? Math.abs(m.h - q.y) < q.r + .8 : !(q.low && m.h > .35); if (Math.abs(m.d - q.d) < q.r + .8 && Math.abs(m.side - q.x) < q.r + .9 && ay) { once(() => hit(g, m, q)); if (!q.low && !o.air) m.v = (m.side < q.x ? -1 : 1) * 4; } }
      else if (q.k === 'beam') { if (in_ || Math.abs(m.d - q.d) < .5) { if ((!q.w || Math.abs(m.side - q.x) < q.w + .6) && m.duck < .5) once(() => hit(g, m, q)); else once(() => g.ev('rideduck', {})); } } else if (q.k === 'gap') { if (in_ && m.h < .05 && m.d > q.d + .4 && m.d < q.d + q.len - .6) once(() => hit(g, m, q)); }
      else if (q.k === 'island') { if (m.d > q.d - .5 && m.d < q.d + q.len) { const e = m.side - q.x, k = q.w + .9; if (Math.abs(e) < k) { if (m.d < q.d + 1 && Math.abs(e) < q.w * .7) once(() => hit(g, m, q)); m.side = q.x + (e < 0 ? -k : k); if (m.v * e < 0) m.v = 0; } once2(m, i, () => g.ev('ridefork', { side: e < 0 ? -1 : 1, i })); } }
      else if (q.k === 'fork') { if (m.d >= q.d) once(() => { m.fork = q.only ? q.only(g, m) || (m.side < 0 ? -1 : 1) : m.side < 0 ? -1 : 1; g.ev('ridefork', { side: m.fork, i }); if (q.f) q.f(g, m); }); }
      else if (q.k === 'ask') asked(g, m, q, i);
      else if (q.k === 'push') { if (in_) m.v += q.f * dt; } else if (q.k === 'ramp') { if (in_ && (!q.w || Math.abs(m.side - q.x) < q.w + .5)) once(() => { m.vh = q.v || 7.5; m.h = .06; g.ev('rideramp', { x: m.x, y: m.y, z: m.z }); }); }
      else if (q.k === 'fast' || q.k === 'ring') { if (Math.abs(m.d - q.d) < 1.2 && Math.abs(m.side - q.x) < (q.w || 1.8) + .4 && (!o.air || Math.abs(m.h - q.y) < (q.w || 1.8) + .5)) once(() => { m.fast = 1.6; g.ev('ridefast', { x: m.x, y: m.y, z: m.z }); }); }
      else if (q.k === 'berry') { if (Math.abs(m.d - q.d) < 1.3 && Math.abs(m.side - q.x) < 1.6 && Math.abs(m.h - (q.y || 0)) < 1.9 && s.parts[q.id].st === 'here') setPart(g, q.id, 'taken', g.leader().id); }
      else if (q.k === 'board') { if (m.d >= q.d) once(() => { for (let e = 0; e < (q.n || 1); e++) m.aboard.push({ side: e % 2 ? 1 : -1, u: .9 - e * .7, st: 'hold', t: -e * .35, id: ++s.nextId, kind: q.kind || 'runner' }); g.ev('aboard', { n: q.n || 1 }); }); }
      else if (q.k === 'say') { if (m.d >= q.d) once(() => say(g, q.l)); } else if (q.k === 'mark') { if (m.d >= q.d) { m.mark = q.d; } } else if (q.k === 'do') { if (m.d >= q.d) once(() => q.f(g, m)); } }
    // whoever has jumped aboard: one of us loosens their grip, somebody else sends them off
    for (const by of swats) { const r = [...m.aboard].sort((e, u) => (u.st === 'loose') - (e.st === 'loose') || e.t < u.t && 1)[0]; if (r && (r.st === 'hold' || r.by !== by)) knock(g, m, r, by); } if (m.aboard.length) { m.fam = (m.fam || 0) + dt; const free = g.heroes.filter((h) => !g.isPlayer(h.id)); const r = m.aboard.find((e) => e.st === 'loose' && e.t > .45); if (r && free.length) { const h = free.find((e) => e.id !== r.by); if (h) knock(g, m, r, h.id); } else if (free.length && m.fam > { easy: 2.4, medium: 4, hard: 6 }[s.diff]) { m.fam = 0; const e = m.aboard.find((u) => u.st === 'hold'); if (e) knock(g, m, e, free[m.aboard.length % free.length].id); } } else m.fam = 0;
    for (const r of [...m.aboard]) { r.t += dt; if (r.st === 'loose' && r.t > 2.6) { r.st = 'hold'; r.t = 0; } if (r.st === 'hold' && r.t > 7) { r.t = 0; hit(g, m, { k: 'aboard' }); } }
    seat(g, m); if (o.each) o.each(g, m, dt); if (m.d >= o.len) m.done = 1;
  };
  // somebody's own moment: Y from whoever plays them; with nobody playing them, Y or "with me" from anybody asks them to. Easy never waits longer than it must
  const asked = (g, m, q, i) => {
    if (m.d < q.d - q.len || m['r' + i]) return; const s = g.s, played = s.players.find((p) => p.hero === q.who), left = (q.d - m.d) / Math.max(3, m.sp); if (!m['q' + i]) { m['q' + i] = 1; m.ask = { i, who: q.who, call: q.call, d: q.d, len: q.len }; g.ev('rideask', { who: q.who, call: q.call, len: q.len }); }
    const press = s.players.some((p) => (p.hero === q.who || !played) && (s.heroes[p.hero].presses || {}).y), kind = s.diff === 'easy' && left < .5;
    if (press || kind) { m['r' + i] = 1; m.ask = null; const h = s.heroes[q.who]; h.swung = s.t; g.ev('rideanswer', { who: q.who, call: q.call, x: h.x, y: h.y, z: h.z }); if (q.f) q.f(g, m, 1); }
    else if (m.d >= q.d - .4) { m['r' + i] = 2; m.ask = null; if (!q.soft) hit(g, m, q); if (q.f) q.f(g, m, 0); }
  };
  const once2 = (m, i, f) => { if (!m['q' + i]) { m['q' + i] = 1; f(); } };
  const knock = (g, m, r, by) => { const h = g.s.heroes[by]; h.swung = g.s.t; g.ev('rideknock', { by, id: r.id, off: r.st === 'loose' ? 1 : 0, x: h.x, y: h.y + 1, z: h.z }); if (r.st === 'loose') m.aboard.splice(m.aboard.indexOf(r), 1); else { r.st = 'loose'; r.t = 0; r.by = by; } };
  const shake = (g, m) => { for (const r of [...m.aboard]) if (r.st === 'loose') { m.aboard.splice(m.aboard.indexOf(r), 1); g.ev('rideknock', { by: r.by, id: r.id, off: 1, x: m.x, y: m.y + 1, z: m.z }); } };
  const bot = (g, h, inp, B) => { const s = g.s, m = s.mount; if (!m || B.press) return true; const w = aim(g, m, 16 + 10 * B.o.dodge), p = c.world.at(o.from + m.d), f = [Math.sin(p.yaw), Math.cos(p.yaw)]; let x = 0, y = 0; if (w.x !== null && Math.abs(w.x - m.side) > .25) x = clamp((w.x - m.side) * 1.2, -1, 1) * B.o.pace; if (o.air && w.y !== null && Math.abs(w.y - m.h) > .3) y = clamp(w.y - m.h, -1, 1); inp.mx = -f[1] * x + f[0] * y; inp.mz = f[0] * x + f[1] * y;
    if (m.ask && m.ask.d - m.d < m.ask.len * (.75 - B.o.react * .3) && (B.askAt || 0) !== m.ask.i + 1 && !w.b) { const q = things[m.ask.i], pl = s.players.find((e) => e.hero === q.who); if (!pl || pl.hero === h.id) { B.askAt = m.ask.i + 1; if (B.r() > B.o.miss * .7) { B.press = { b: 'y', t: .07, len: .07, go: [inp.mx, inp.mz] }; return true; } } } const key = m.n + (w.a ? 'a' : '') + (w.b ? 'b' : ''); if (key !== B.rideKey) { B.rideKey = key; B.rideMiss = B.r() < B.o.miss * .7; } if (B.rideMiss) return true; if (w.b) inp.b = 1; else if (w.a) B.press = { b: 'a', t: .07, len: .07, go: [inp.mx, inp.mz] }; else if (m.aboard.length && (B.swat = (B.swat || 0) + 1) % Math.round(40 + B.o.react * 60) === 0) B.press = { b: 'x', t: .06, len: .06, go: [inp.mx, inp.mz] }; return true; };
  const finish = (g) => { g.s.mount = null; for (const h of g.heroes) { h.ride = 0; h.was = {}; h.glide = false; h.roll = h.pitch = 0; } const p = c.world.at(o.from + end + (o.off ?? 3)); g.place(p.x, p.y, p.z, p.yaw); };
  return { free: true, start: (g) => start(g), step, bot, done: (g) => !!(g.s.mount && g.s.mount.done), end: finish, start0: start, hit };
}
