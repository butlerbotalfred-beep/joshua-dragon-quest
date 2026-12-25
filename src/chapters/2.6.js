// 2.6 Old Vine: he is the walls. Climb inside him while he breathes, cut four arms free, climb his coils, and then undo him slowly.
import { chapter } from '../sim/chapter.js';
import { setPart } from '../sim/parts.js';
import { say } from '../sim/beats.js';
import { makeBoss, bossMoves } from '../sim/boss.js';
import { endComet } from '../sim/together.js';
import { dist, yawTo, clamp, wrap } from '../core/math.js';
const S = (g, id) => g.s.parts[id].st, PI = Math.PI;
const off = (h, p) => Math.abs(wrap(yawTo(h.x, h.z, p.x, p.z) - h.face)), look = (h, p, inp) => { const a = yawTo(h.x, h.z, p.x, p.z); inp.mx = Math.sin(a) * .2; inp.mz = Math.cos(a) * .2; };
export default chapter('2.6', (c) => {
  c.look('canopy-crown'); c.lights = [[0, 'canopy-heart'], [108, 'canopy-vine', 12]]; c.skyline = false; c.cast = ['vine']; c.world.fall = 7; c.ground = 'vinehall'; c.world.voidY = -16;
  const Y = 17, O = { x: 0, z: 122, yaw: 0 }, at = (a, r, y) => ({ x: O.x + Math.sin(a) * r, z: O.z + Math.cos(a) * r, yaw: a, y, fy: y });
  c.route([[0, 0, 0, 3], [3, 14, 2.4, 3], [0, 30, 5, 3.6], [0, 38, 5, 3.6], [0, 39, 10, 3.6], [0, 46, 10, 3.6], [0, 58, 12, 3.6], [0, 87.5, 12, 3.6], [0, 89, Y, 3.6], [0, 102, Y, 3.6], [0, 122, Y, 18], [0, 138, Y, 14]], { kind: 'wall', rise: 9, from: .8, to: 5 });
  const L = c.length, Z = (z) => c.world.progress(0, z).d;
  // the chamber: a firm middle, four roads to the wall, and four slabs over nothing
  const arms = [0, 1, 2, 3].map((i) => PI / 4 + i * PI / 2), slabs = arms.map((a) => at(a, 10.2, Y)), hole = (x, z) => arms.some((a) => { const dx = x - O.x, dz = z - O.z, u = dx * Math.sin(a) + dz * Math.cos(a), v = dx * Math.cos(a) - dz * Math.sin(a); return u > 6.9 && u < 13.5 && Math.abs(v) < 4.1; });
  c.shape((x, z, n, y) => { const r = Math.hypot(x - O.x, z - O.z); if (r < 18.4) return hole(x, z) ? Y - 16 : Y; if (z > 101) return y; if (z > 38.2 && z < 101 && Math.abs(x) < 9) { if (z > 46 && z < 58 || z > 65 && z < 81) return -5; if (Math.abs(x) < 4.4) return z < 46 ? 10 : z < 88.4 ? 12 : Y; } return y; });
  c.beat({ k: 'climb', d: 0, say: c.lines('2.6q', 1, 3) });

  // the breathing stair. In: the steps come together. Out: they slide away into the walls
  const IN = 4, OUT = 2.8, br = (g) => g.s.vars.breath || 0, near = (g) => { const t = br(g); return t < 1 ? t : t < IN ? 1 : clamp(1 - (t - IN) / .9, 0, 1); };
  c.breath = (g) => { const t = br(g); return t < IN ? t / IN : -(t - IN) / OUT; };
  const lift1 = { x: 0, z: 37.2, yaw: 0, fy: 5 }, lift2 = { x: 0, z: 87.4, yaw: 0, fy: 12 };
  c.part('up1', 'ledge', lift1, { tx: 0, ty: 10, tz: 41 }); c.climb({ x: 0, z: 38, yaw: 0 }, 5, 10, { r: 1.1, when: ['up1', 'roped'], see: 'rope' });
  c.part('up2', 'ledge', lift2, { tx: 0, ty: Y, tz: 91 }); c.climb({ x: 0, z: 88.2, yaw: 0 }, 12, Y, { r: 1.1, when: ['up2', 'roped'], see: 'rope' });
  const steps = [0, 1, 2, 3, 4, 5].map((i) => [47 + i * 2, 10.3 + i * .3, i % 2 ? -1 : 1]); steps.forEach(([z, y, s], i) => { const id = 'coil' + i; c.part(id, 'prop', { x: 0, z, yaw: 0 }, { y, st: 'in', r: 0, see: false }); c.box({ x: 0, z, yaw: 0 }, 1.9, .7, 1.06, { y: y - .7, mover: id, see: 'coilstep', surf: 'wood', seed: i }); });
  c.box({ x: -4.6, z: 73, yaw: 0 }, .9, 1.4, 9, { y: 11.4, see: 'coilwall', surf: 'wood' });
  c.step((g, dt) => { const s = g.s, i = s.beat.i; if (i > 2 && i !== 5) return; const v = s.vars, was = v.breath || 0; v.breath = (was + dt * (s.diff === 'easy' ? .8 : 1)) % (IN + OUT); const out = v.breath > IN; if (out !== !!v.out) { v.out = out ? 1 : 0; g.ev('breath', { out: v.out, time: out ? OUT : IN }); }
    if (i > 2) return; const k = 1 - near(g); steps.forEach(([, , q], j) => { const p = s.parts['coil' + j], to = q * 3.4 * k * k * (3 - 2 * k); p.vx = (to - p.ox) / dt; p.ox = to; p.vz = 0; }); for (const id of ['up1', 'up2']) { const p = s.parts[id]; if (id === 'up2' && p.st !== 'roped') p.st = k < .3 ? 'bare' : 'away'; } });
  const beyond = (z, y, n) => (g) => (g.s.vars.up || 0) > n || g.leader().on && g.leader().z > z && g.leader().y > y - .5 && (g.s.vars.up = n + 1) > n, pass = (n) => (g) => { g.s.vars.up = Math.max(g.s.vars.up || 0, n + 1); };
  const thrown = (id, foot) => (g, h, inp, bot) => { const st = S(g, id); if (st === 'roped') return bot.go(g, h, 0, foot.z + 4, inp, .3); if (h.id !== 'michael' && h.id !== 'joshua') { inp.pick = 'michael'; return; } if (dist(h, foot) > 1) return bot.go(g, h, foot.x, foot.z, inp, .5); if (st === 'bare' && !(g.s.cdT.upYouGo > 0)) bot.hit('rb', .07); };
  const stair = [
    { who: 'michael', act: 'upYouGo', at: lift1, done: beyond(39.5, 10, 0), skip: (g) => { pass(0)(g); g.s.parts.up1.st = 'roped'; }, bot: thrown('up1', lift1) },
    { act: 'go', at: { x: 0, z: 60 }, done: beyond(58.6, 12, 1), skip: pass(1), bot: (g, h, inp, bot) => { if (h.z < 45 && (near(g) < .95 || br(g) > 1.6)) { bot.go(g, h, 0, 44.6, inp, .3); return; } if (h.z > 46 && near(g) < .9 && br(g) > IN) return; bot.go(g, h, 0, 60, inp, .2); } },
    { who: 'joshua', act: 'windRun', at: { x: 0, z: 81 }, done: beyond(81.3, 12, 2), skip: pass(2), bot: (g, h, inp, bot) => { if (h.id !== 'joshua') { inp.pick = 'joshua'; return; } if (h.run > 0 || h.z > 63 && Math.cos(h.face) > .97 && !(h.cd.windRun > 0)) { inp.mz = 1; if (!(h.run > 0) && h.on) bot.press = { b: 'y', t: .34, len: .34, go: [0, 1] }; return; } bot.go(g, h, 0, h.z > 63 ? 62 : 64, inp, .1); } },
    { who: 'michael', act: 'upYouGo', at: lift2, done: beyond(89.6, Y, 3), skip: (g) => { pass(3)(g); g.s.parts.up2.st = 'roped'; }, bot: thrown('up2', lift2) }];
  c.beat({ k: 'puzzle', d: Z(34), goal: 0, past: Z(93), say: c.lines('2.6q', 4), steps: stair });
  // somebody who has gone back down does that part of the stair again
  c.wayBack = (h) => h.z < 90 && h.y < Y - .5 && Math.abs(h.x) < 9;   // somebody who has run back over the gap in the middle of the fight
  c.way = (g, h) => { const i = g.s.beat.i, up = g.s.vars.up || 0; if (i < 1 || i > 2 && !c.wayBack(h) || !h.on && !(h.run > 0)) return null; const n = h.z > 37 && h.y < 9 && h.z < 41 ? 0 : h.z > 40 && h.z < 58.6 ? 1 : h.z > 58.5 && h.z < 81.3 ? 2 : h.z > 81.2 && h.z < 91 && h.y < Y - 1 ? 3 : 9; return n < up || i >= 2 && n < 4 ? stair[n].bot : null; };
  c.beat({ k: 'scene', d: Z(107), trig: 4, stage: { ahead: 3.5 } });

  // act one, Hold On: four arms take hold of the floor and pull it down. Two people cut the thread on an arm, and it lets go
  const GRIP = { shape: 'spot', r: 4.4 }, MOVES = [{ k: 'whip', shape: 'lane', at: 'self', len: 27, w: 1.2, low: 1, wind: 1.25, dmg: 12, after: 1.2 }, { k: 'splinters', shape: 'spot', at: 'rain', n: 5, r: 1.8, far: 8, wind: 1.4, dmg: 10, after: 1.2 }];
  const armed = (g, i) => S(g, 'slab' + i) === 'hold';
  slabs.forEach((p, i) => { c.part('slab' + i, 'prop', p, { y: Y, st: 'here', r: 0, see: 'vinearm' }); c.box(p, 4, .8, 3.2, { y: Y - .8, mover: 'slab' + i, see: 'slab', surf: 'wood', seed: i }); c.part('arm' + i, 'bond', at(arms[i], 6.2, Y), { r: 1.9, off: (g) => g.s.beat.i !== 3 || !armed(g, i) }); });
  c.init = (g) => { if (g.s.diff === 'easy') for (const i of [1, 3]) g.s.parts['arm' + i].st = 'open'; };
  const tight = (g) => arms.map((_, i) => i).filter((i) => S(g, 'arm' + i) !== 'open');
  const stepSlabs = (g, dt) => { for (let i = 0; i < 4; i++) { const p = g.s.parts['slab' + i], cut = S(g, 'arm' + i) === 'open', gone = p.st === 'hold' && !cut || p.st === 'gone', to = gone ? -9 : 0, v = Math.max(-6, Math.min(3, (to - p.oy) * 3)); p.vy = v; p.vx = p.vz = 0; p.oy += v * dt; if (p.st === 'grip' || p.st === 'hold') { if (cut) { p.st = 'here'; p.t = 0; g.ev('armfree', { i, x: slabs[i].x, y: Y, z: slabs[i].z }); } } } };
  // low enough to see his face over the floor
  c.camera = (g) => { const i = g.s.beat.i; return i === 3 ? { pitch: .12, up: 1.9, dist: 9.4, fov: 56 } : i === 5 ? { pitch: .17, up: 1.6, dist: 8, fov: 54 } : null; };
  c.boss = { moves: (g, B) => (B.mode === 'grip' ? [GRIP] : MOVES), step: (g, B, dt) => {
    const s = g.s; if (B.act < 3) stepSlabs(g, dt);
    if (B.act === 1) { const left = tight(g);
      if (B.mode === 'move') { bossMoves(g, B, dt, MOVES); if (B.st === 'rest' && B.t < dt * 1.5 && ++B.n % 2 === 0) B.mode = 'grip'; return; }
      B.t += dt; if (B.st === 'rest' && B.t > 1.1 && left.length) { const l = g.leader(), n = left.length <= 2 && s.diff !== 'easy' ? 2 : 1, pick = left.filter((i) => S(g, 'slab' + i) !== 'gone' || s.diff === 'hard').sort((a, b) => (a === B.last ? 9 : 0) - (b === B.last ? 9 : 0) || dist(slabs[a], l) - dist(slabs[b], l)).slice(0, n); B.last = pick[0]; B.st = 'wind'; B.t = 0; B.wind = { easy: 3.2, medium: 2.4, hard: 1.9 }[s.diff]; B.aim = pick.map((i) => ({ x: slabs[i].x, y: Y, z: slabs[i].z, yaw: arms[i] })); B.pick = pick; for (const i of pick) { setPart(g, 'slab' + i, 'grip'); } g.ev('bosswarn', { k: 'grip', shape: 'spot', time: B.wind, aim: B.aim, r: 4.2 }); }
      else if (B.st === 'wind' && B.t >= B.wind) { B.st = 'hold'; B.t = 0; for (const i of B.pick) if (S(g, 'slab' + i) === 'grip') { setPart(g, 'slab' + i, 'hold'); g.ev('slab', { i, x: slabs[i].x, y: Y, z: slabs[i].z }); } B.aim = []; }
      else if (B.st === 'hold' && (B.t > { easy: 7, medium: 5, hard: 4 }[s.diff] || B.t > 1 && !B.pick.some((i) => armed(g, i)))) { B.st = 'rest'; B.t = 0; B.after = 1; B.mode = 'move'; for (const i of B.pick) if (S(g, 'slab' + i) === 'hold') setPart(g, 'slab' + i, s.diff === 'hard' ? 'gone' : 'here'); } }
    // act two: the walls are a stair that moves
    if (B.act === 2) { B.st = 'climb'; for (let i = 0; i < 4; i++) if (S(g, 'slab' + i) !== 'here') s.parts['slab' + i].st = 'here'; B.heave = (B.heave ?? 8) - dt; const on = g.heroes.filter((h) => h.y > Y + 3); if (!on.length) B.heave = Math.max(B.heave, 2.6); if (B.heave < 1.3 && !B.warned) { B.warned = 1; g.ev('heave', { time: 1.3 }); } if (B.heave <= 0) { B.heave = { easy: 12, medium: 9, hard: 7 }[s.diff]; B.warned = 0; g.ev('crackle', { x: O.x, y: Y + 6, z: O.z }); if (s.diff !== 'easy') for (const h of on) if (h.run <= 0 && Math.hypot(h.vx, h.vz) > 1.6 && h.on && !s.comet) { const a = yawTo(h.x, h.z, O.x, O.z); h.vx = Math.sin(a) * 7; h.vz = Math.cos(a) * 7; h.vy = 4; h.still = .7; g.ev('shaken', { id: h.id }); } }
      const j = s.heroes.joshua; if (s.comet && j.y > Y + 7) { const a = wrap(yawTo(O.x, O.z, j.x, j.z) - A2) , r = dist(j, O); if (a > .05 && a < A3 - A2 - .1 && Math.abs(r - R) > 1.15) { g.ev('flinch', {}); endComet(g); j.still = .5; } } }
    // act three: the way he was wound, slowly
    if (B.act === 3) { B.st = 'lie'; if (S(g, 'calm') !== 'done') return; for (const q of coils) { const p = s.parts[q.id], h = s.heroes[q.who]; if (p.st === 'open') continue; if (p.st !== 'held') { if (!g.isPlayer(q.who)) h.ai = { asked: { x: q.x, z: q.z, y: Y } }; continue; }
        h.x += (q.x - h.x) * .2; h.z += (q.z - h.z) * .2; h.face = yawTo(h.x, h.z, q.cx, q.cz); h.still = Math.max(h.still, .1); if (!g.isPlayer(q.who)) { setPart(g, q.id, 'tight'); continue; }
        const m = Math.hypot(h.sx || 0, h.sz || 0), a = Math.atan2(h.sx || 0, h.sz || 0); let w = 0; if (m > .5) { if (p.ang !== undefined && p.ang !== null) w = -wrap(a - p.ang) * q.dir / dt; p.ang = a; } else p.ang = null;
        p.w = (p.w || 0) + (w - (p.w || 0)) * Math.min(1, 3.2 * dt); p.wait = Math.max(0, (p.wait || 0) - dt); if (p.wait) continue; const most = { easy: 9.5, medium: 6.4, hard: 5 }[s.diff];
        if (p.w > most) { p.wait = 1.6; p.w = 0; p.pull = Math.max(0, (p.pull || 0) - .12); g.ev('flinch', { x: q.cx, y: Y + 2, z: q.cz }); } else if (p.w > .35) { p.pull = (p.pull || 0) + Math.min(p.w, 3) * dt / { easy: 9, medium: 15, hard: 19 }[s.diff]; } else if (p.w < -1.2) p.pull = Math.max(0, (p.pull || 0) + p.w * dt / 30);
        if (p.pull >= 1) { setPart(g, q.id, 'open', q.who); g.ev('coilfree', { id: q.id, x: q.cx, y: Y + 2, z: q.cz }); h.ai = {}; const n = coils.find((o) => S(g, o.id) !== 'open' && !g.isPlayer(o.who)); if (n && g.isPlayer(q.who)) { if (s.players[0].hero === q.who) g.become(n.who); else s.players.find((o) => o.hero === q.who).hero = n.who; } } } }
  } };
  const armBot = (g, h, inp, bot) => { const i = tight(g).find((q) => armed(g, q)); if (i === undefined) { const w = { x: O.x, z: O.z }; if (dist(h, w) > 2.4) bot.go(g, h, w.x, w.z, inp, 1); return; } const p = at(arms[i], 5.1, Y); if (dist(h, p) > .7) return bot.go(g, h, p.x, p.z, inp, .3); if (off(h, slabs[i]) > .3) return look(h, slabs[i], inp); bot.hit('x', .06); };
  c.beat({ k: 'boss', d: Z(110), trig: 6, goal: 1, start: (g) => { makeBoss(g, { id: 'vine', name: 'Old Vine', ...at(0, 15.5, Y), r: 2, h: 5, face: PI, mode: 'grip', n: 0, said: 1, acts: 3 }); for (let i = 0; i < 4; i++) if (S(g, 'arm' + i) !== 'open') { g.s.parts['slab' + i].st = 'here'; } }, helps: [{ runner: 2 }, { runner: 3 }, { runner: 3, moths: 1 }, { runner: 4 }], steps: arms.map((_, i) => ({ act: 'strike', at: at(arms[i], 6.2, Y), done: (g) => S(g, 'arm' + i) === 'open', skip: (g) => { g.s.parts['arm' + i].st = 'open'; g.s.parts['slab' + i].st = 'here'; g.s.parts['slab' + i].oy = 0; }, bot: armBot })) });

  // act two: three coils and three knots. The first is too high, the second is too far, and along the third runs a dry thread
  const R = 15.4, A0 = -2.35, A1 = -.75, B0 = .25, A2 = 1.75, A3 = 3.2, H = [Y + 5, Y + 6, Y + 7.4, Y + 9.6];
  c.bend(O, R, A0, A1, H[0], H[1], 1.5, { see: 'coil' }); c.bend(O, R, B0, A2, H[1], H[2], 1.5, { see: 'coil' }); c.bend(O, R, A2, A3, H[2], H[3], 1.5, { see: 'coil' });
  const foot = at(A0 + .12, 11.6, Y), top = at(A0 + .16, R, H[0] + .2); c.part('up3', 'ledge', foot, { tx: top.x, ty: top.y, tz: top.z, off: (g) => g.s.beat.i !== 4 }); { const q = at(A0 + .12, 12.6, Y); c.climb({ x: q.x, z: q.z, yaw: A0 + .12 }, Y, H[0] + .2, { r: .9, free: 1, when: ['up3', 'roped'], see: 'rope' }); }
  const knots = [at(A1 - .16, R, H[1]), at(A2 - .2, R, H[2] - .1), at(A3 - .16, R, H[3])]; knots.forEach((p, i) => c.part('knot' + i, 'bond', p, { r: 1.9, off: (g) => g.s.beat.i !== 4 }));
  const thread = [.14, .34, .54, .74].map((u, i) => at(A2 + (A3 - A2) * u, R, H[2] + (H[3] - H[2]) * u)); thread.forEach((p, i) => { c.part('thread' + i, 'web', p, { r: 1, on: { shut: { comet: 'burning' } }, see: 'drythread', seed: i }); c.box({ ...p, yaw: p.yaw }, .2, 2.6, 1.7, { y: p.y - .2, when: ['thread' + i, 'shut'], see: false, surf: 'wood' }); });
  const S2 = (n) => ({ act: 'strike', at: knots[n], done: (g) => S(g, 'knot' + n) === 'open', skip: (g) => { g.s.parts['knot' + n].st = 'open'; } }), along = (a, r = R) => ({ x: O.x + Math.sin(a) * r, z: O.z + Math.cos(a) * r });
  const angle = (h) => yawTo(O.x, O.z, h.x, h.z), high = (h, y) => h.y > y - .8, still = (g) => { const B = g.s.boss; return B && B.heave < 1.35; };
  const follow = (g, h, inp, bot, to) => { if (still(g) && !(h.run > 0) && !g.s.comet) return true; const a = angle(h), d = wrap(to - a); if (Math.abs(d) * R < .7) return false; const q = along(a + clamp(d, -.16, .16)); bot.go(g, h, q.x, q.z, inp, .1); return true; };
  const hitKnot = (n) => (g, h, inp, bot) => { const p = knots[n]; if (still(g)) return; if (dist(h, p) > 1.3) { if (!follow(g, h, inp, bot, angle(p))) bot.go(g, h, p.x, p.z, inp, .1); return; } if (dist(h, p) > .4 && off(h, p) > .35) return look(h, p, inp); bot.hit('x', .06); };
  const climb1 = (g, h, inp, bot) => { if (S(g, 'up3') === 'roped') { const q = Math.abs(wrap(angle(h) - A0 - .12)) > .05 && h.y < Y + 1 || dist(h, O) > 13.7 && h.y < Y + .8 ? foot : top; return bot.go(g, h, q.x, q.z, inp, .1); } if (h.id !== 'michael' && h.id !== 'joshua') { inp.pick = 'michael'; return; } if (dist(h, foot) > 1.2) return bot.go(g, h, foot.x, foot.z, inp, .5); if (!(g.s.cdT.upYouGo > 0)) bot.hit('rb', .07); };
  // along the first coil and over the gap to the second: only Joshua gets there
  const leap = (g, h, inp, bot) => { const a = angle(h); if (h.id !== 'joshua') { inp.pick = 'joshua'; return; } if (h.run > 0) { const q = along(Math.min(a + .2, B0 + .25)); const y = yawTo(h.x, h.z, q.x, q.z); inp.mx = Math.sin(y); inp.mz = Math.cos(y); return; } if (follow(g, h, inp, bot, A1 - .1)) return; const q = along(B0 + .1), y = yawTo(h.x, h.z, q.x, q.z); if (h.cd.windRun > 0 || still(g)) return; if (off(h, q) > .15) return look(h, q, inp); bot.press = { b: 'y', t: .34, len: .34, go: [Math.sin(y), Math.cos(y)] }; };
  c.step((g) => { g.world.fall = g.s.beat.i === 4 ? 3.6 : 7; });
  c.beat({ k: 'boss', d: Z(110), trig: 60, goal: 2, say: c.lines('2.6p', 1, 2), start: (g) => { makeBoss(g, { id: 'vine', name: 'Old Vine', act: 2, ...at(0, 15.5, Y), r: 2, h: 5, said: 1, acts: 3 }); }, helps: [{ guard: 2, runner: 3 }], steps: [
    { ...S2(0), who: undefined, bot: (g, h, inp, bot) => (high(h, H[0]) ? hitKnot(0)(g, h, inp, bot) : climb1(g, h, inp, bot)) },
    { ...S2(1), bot: (g, h, inp, bot) => { if (!high(h, H[0])) return climb1(g, h, inp, bot); const a = angle(h); if (a > B0 - .02 && a < A3 && !(h.run > 0)) return hitKnot(1)(g, h, inp, bot); return leap(g, h, inp, bot); } },
    { ...S2(2), bot: (g, h, inp, bot) => { if (!high(h, H[0])) return climb1(g, h, inp, bot); if (angle(h) < B0 - .02 || h.run > 0 && angle(h) < A2 - .3) return leap(g, h, inp, bot); const shut = thread.some((_, i) => S(g, 'thread' + i) === 'shut'); if (!shut) return hitKnot(2)(g, h, inp, bot); if (g.s.comet) { const q = along(Math.min(angle(h) + .13, A3 - .1)); bot.go(g, h, q.x, q.z, inp, .05); return; } if (h.id !== 'joshua' && h.id !== 'daniel') { inp.pick = 'joshua'; return; } if (follow(g, h, inp, bot, A2 - .1)) return; const q = along(A2 + .1); if (off(h, q) > .2) return look(h, q, inp); if (!(g.s.cdT.comet > 0)) bot.hit('rb', .07); } }] });

  // act three, Loosen: nobody hits anything. Vanessa puts a hand on him, and each of them undoes one coil
  const coils = ['joshua', 'daniel', 'vanessa', 'michael'].map((who, i) => { const a = arms[i], p = at(a, 5.4, Y), q = at(a, 7.4, Y); return { id: 'wound' + i, who, x: p.x, z: p.z, cx: q.x, cz: q.z, dir: i % 2 ? -1 : 1 }; });
  c.wound = coils; const hand = at(0, 10.4, Y); c.part('calm', 'prop', hand, { y: Y, st: 'waiting', on: { waiting: { use: 'done' } }, use: true, who: ['vanessa'], r: 1.9, off: (g) => g.s.beat.i !== 5 });
  coils.forEach((q) => c.part(q.id, 'prop', { ...q, yaw: 0 }, { y: Y, st: 'tight', on: { tight: { use: 'held' } }, use: true, who: [q.who], r: 1.7, see: 'wound', dir: q.dir, cx: q.cx, cz: q.cz, off: (g) => g.s.beat.i !== 5 || S(g, 'calm') !== 'done' }));
  c.still = (g) => g.s.beat.i === 5 && !!g.s.boss;
  c.parts.calm.did = (g) => say(g, c.lines('2.6p', 5, 6));
  c.beat({ k: 'boss', d: Z(110), music: 'none', trig: 60, goal: 3, start: (g) => { endComet(g); makeBoss(g, { id: 'vine', name: '', act: 3, ...at(0, 15.5, Y), r: 2, h: 5, said: 1, acts: 3, calm: 1 }); g.s.vars.breath = 0; say(g, c.lines('2.6p', 3, 4)); g.place(O.x, Y, O.z - 1, 0); }, end: (g) => { for (const h of g.heroes) h.ai = {}; },
    steps: [{ who: 'vanessa', act: 'use', at: hand, done: (g) => S(g, 'calm') === 'done', skip: (g) => { g.s.parts.calm.st = 'done'; } }, ...coils.map((q) => ({ who: q.who, act: 'use', at: { x: q.cx, z: q.cz }, from: q, done: (g) => S(g, q.id) === 'open', skip: (g) => { g.s.parts[q.id].st = 'open'; }, bot: (g, h, inp, bot) => { if (h.id !== q.who) { const mine = coils.find((o) => o.who === h.id && S(g, o.id) !== 'open'); if (!mine) { inp.pick = q.who; return; } } const w = coils.find((o) => o.who === h.id); if (S(g, w.id) === 'held') { const a = -w.dir * g.s.t * 2.6; inp.mx = Math.sin(a); inp.mz = Math.cos(a); return; } if (dist(h, w) > .7) return bot.go(g, h, w.x, w.z, inp, .3); bot.hit('rb', .07); } }))] });
  c.beat({ k: 'scene', d: Z(110), music: 'none', trig: 60, start: (g) => { g.ev('breathein', {}); }, stage: { at: { ...at(0, 5, Y), yaw: 0 } }, folk: { keeper: [.4, 2] } });
  c.part('berry0', 'berry', at(PI * .5, 16.6, Y), {});
  c.beasts = () => []; c.dress('vinehall', { R, coils: [[A0, A1, H[0], H[1]], [B0, A2, H[1], H[2]], [A2, A3, H[2], H[3]]] }); c.view('wide', { d: Z(107), back: 0, up: 2, side: 1.4, look: [Z(126), 6], fam: [Z(107) + 6.8, 0.34], cast: {} }); c.view('play', { d: Z(41.4), back: 0, up: 2.3, look: [Z(62), 2.4], fam: [Z(41.4) + 6.8, -0.5], cast: {}, pace: 2.6 });
});
