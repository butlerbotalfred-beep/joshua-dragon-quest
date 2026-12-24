// 3.4 The Runaway Cart: point the rails, lose the brake, a mile of not stopping, and four people in the dark who have to be quiet.
import { chapter } from '../sim/chapter.js';
import { setPart, fillSlot } from '../sim/parts.js';
import { say } from '../sim/beats.js';
import { hurtHero } from '../sim/combat.js';
import { ride } from '../sim/ride.js';
import { carry } from '../sim/botkeys.js';
import { ahead } from '../sim/caverns.js';
import { turnTo } from '../sim/canopy.js';
import { dist } from '../core/math.js';
const S = (g, id) => g.s.parts[id].st, PI = Math.PI;
export default chapter('3.4', (c) => {
  c.look('cavern-rails'); c.skyline = false; c.world.fall = 9; c.world.voidY = -400; c.ground = 'plates';
  // the yard, fifteen hundred metres of rail, a wreck, a boiler pipe going up, and a ledge a long way above
  const LEN = 1500, N = 100, R0 = 54, rail = []; let x = 0, z = R0; for (let i = 0; i <= N; i++) { const u = i / N, d = u * LEN, a = .75 * Math.sin(d / 71) * Math.min(1, d / 60) + .35 * Math.sin(d / 29 + 1) * Math.min(1, d / 90); if (i) { x += Math.sin(a) * LEN / N; z += Math.cos(a) * LEN / N; } rail.push([x, z, -(d * .055) - 3 * Math.sin(d / 47) ** 2 * Math.min(1, d / 40), 2.7]); }
  const e = rail[N], W = { x: e[0], z: e[1] + 22, y: e[2] }, P0 = W.z + 15, TOP = W.y + 20;
  c.route([[0, 0, 0, 5], [0, 12, 0, 9], [0, 40, 0, 9], [0, 47, 0, 4], ...rail, [W.x, W.z - 12, W.y, 6], [W.x, W.z, W.y, 11], [W.x, W.z + 11, W.y, 5], [W.x, P0, W.y, 1.7], [W.x, P0 + 9, W.y + 3, 1.7], [W.x, P0 + 10, W.y + 8, 1.7], [W.x, P0 + 20, W.y + 11, 1.7], [W.x, P0 + 21, W.y + 17, 1.7], [W.x, P0 + 31, TOP, 1.7], [W.x, P0 + 36, TOP, 5], [W.x + 6, P0 + 60, TOP + 1, 4], [W.x - 2, P0 + 86, TOP + 1, 4.5], [W.x, P0 + 120, TOP + 1, 5]], { kind: 'wall', rise: 8, from: .6, to: 4 });
  const L = c.length, Z = (zz, y, xx = 0) => c.world.progress(xx, zz, -1, y ?? c.world.height(xx, zz)).d, FROM = c.world.progress(0, R0, -1, 0).d, END = c.world.progress(e[0], e[1], -1, e[2]).d, ZW = (dz, y = W.y) => c.world.progress(W.x, W.z + dz, END, y).d;
  c.lights = [[0, 'cavern-rails'], [FROM + 598, 'cavern-crystal', 32], [FROM + 952, 'cavern-rails', 26], [END - 6, 'cavern-dark', 10], [ZW(48, TOP), 'cavern-door', 10]];

  // ---- three turntables. Every lever turns two of them by a third; the boiler has to be on the cart first
  const T = [18, 27, 36].map((q) => ({ x: 0, z: q, yaw: 0, fy: 0 })), LV = [[-6.4, 17.4], [6.4, 27], [-6.4, 36.6]].map(([a, b]) => ({ x: a, z: b, yaw: a < 0 ? PI / 2 : -PI / 2, fy: 0 })), TURNS = [[0, 1], [1, 2], [2, 0]];
  T.forEach((p, i) => c.part('table' + i, 'prop', p, { st: 'x', r: 0, see: 'turntable', n: i })); LV.forEach((p, i) => c.part('points' + i, i === 1 ? 'prop' : 'lever', p, { r: 1.7, n: i, see: i === 1 ? 'windvane' : 'pointslever', ...(i === 1 ? { st: 'off', on: { off: { gale: 'on', galeDash: 'on', windRun: 'on' } } } : { on: { off: { use: 'on' } } }) }));
  const cart = { x: 0, z: 9.6, yaw: 0, fy: 0 }; c.part('cart', 'slot', cart, { y: .1, r: 1.7, see: 'minecart' }); c.blocks = [{ id: 'boiler', x: 5.6, z: 9, r: .7, h: 1.1, w: 3, look: 'boiler' }];
  const loaded = (g) => S(g, 'cart') === 'filled', straight = (g, i) => (g.s.vars.turn || [])[i] === 0, open = (g) => straight(g, 0) && straight(g, 1) && straight(g, 2);
  c.init = (g) => { g.s.vars.turn = g.s.diff === 'easy' ? [0, 1, 1] : g.s.diff === 'hard' ? [0, 0, 1] : [0, 1, 0]; }; c.tables = (g) => g.s.vars.turn;
  c.step((g, dt) => { const s = g.s, v = s.vars; if (s.beat.i > 0) return; LV.forEach((p, i) => { const q = s.parts['points' + i]; if (q.st === 'on' && q.t > (v.lt && v.lt[i] ? 1.1 : .2)) { v.lt = v.lt || []; if (!v.lt[i]) { v.lt[i] = 1; if (!open(g) || !loaded(g)) { for (const k of TURNS[i]) v.turn[k] = (v.turn[k] + 1) % 3; g.ev('tableturn', { lever: i, tables: TURNS[i], x: p.x, y: 0, z: p.z }); } } else { v.lt[i] = 0; setPart(g, 'points' + i, 'off'); } } }); });
  // the shortest way from here, for bots and for the last hint
  const next = (turn) => { const seen = {}, Q = [[turn, -1]]; while (Q.length) { const [t, f] = Q.shift(); if (!t.some((q) => q)) return f; for (let i = 0; i < 3; i++) { const n = [...t]; for (const k of TURNS[i]) n[k] = (n[k] + 1) % 3; if (!seen[n]) { seen[n] = 1; Q.push([n, f < 0 ? i : f]); } } } return -1; };
  const pull = (g, h, inp, bot) => { const v = g.s.vars, i = next(v.turn); if (i < 0 || [0, 1, 2].some((k) => S(g, 'points' + k) === 'on')) return; const p = LV[i], at = { x: p.x - Math.sign(p.x) * (i === 1 ? 2.4 : 1.1), z: p.z }; if (i === 1 && h.id !== 'joshua') { inp.pick = 'joshua'; return; } if (dist(h, at) > .6) return bot.go(g, h, at.x, at.z, inp, .4); if (!turnTo(h, p, inp)) return; if (i === 1) { if (!(h.cd.gale > 0)) bot.hit('rt', .07); } else bot.hit('rb', .07); };
  c.beat({ k: 'puzzle', d: 8, trig: 3, goal: 0, solved: (g) => loaded(g) && open(g), steps: [{ who: 'michael', act: 'lift', at: cart, done: loaded, skip: (g) => fillSlot(g, 'cart', g.s.blocks.find((b) => b.id === 'boiler')), bot: carry('boiler', cart) }, ...[2, 1, 0].map((n) => ({ who: 'joshua', act: 'gale', at: LV[1], done: (g) => open(g) || [0, 1, 2].slice(n).every((i) => straight(g, i)) && n > 0, skip: (g) => { g.s.vars.turn = [0, 0, 0]; }, bot: pull }))] });
  // nobody walks out on to the rails: an iron barrier, until the cart goes through it
  c.part('barrier', 'wall', { x: 0, z: 51, yaw: 0, fy: 0 }, { see: 'railbarrier' }); c.box({ x: 0, z: 51, yaw: 0, fy: 0 }, 14, 9, .7, { when: ['barrier', 'shut'], see: false });
  c.beat({ k: 'scene', d: Z(46, 0), stage: { at: c.at(Z(46, 0)) } });

  // ---- a mile of rail: timber, a fork, a gap. Lean away from what sticks out, duck, jump, and everybody has one thing only they can do
  const T1 = [], add = (d, k, o = {}) => T1.push({ k, d, ...o }), post = (d, s, o) => add(d, 'rock', { x: s * 1.45, r: .55, see: 'prop', ...o }), duck = (d, o) => add(d, 'beam', { see: 'crossbeam', ...o }), hole = (d, len = 3.4, o) => add(d, 'gap', { len, ...o });
  add(0, 'mark'); add(1, 'say', { l: c.lines('3.4p', 1, 3) }); duck(44); post(72, -1); post(92, 1); post(108, -1); duck(134); duck(146); hole(170); add(188, 'board', { n: 1 }); post(228, 1); post(244, 1); add(262, 'ask', { who: 'michael', len: 26, call: 'shove', see: 'fallenbeam' }); duck(290); post(312, -1); hole(332); duck(352); add(372, 'board', { n: 2 }); add(408, 'mark'); post(420, 1); post(434, -1); post(448, 1); add(466, 'fast', { x: 0 }); hole(478, 4.2);
  // a breath, and then the fork: Joshua throws the points and the cart goes where they lean
  add(520, 'mark'); add(524, 'say', { l: c.lines('3.4p', 4) }); add(556, 'ask', { who: 'joshua', len: 40, call: 'points', soft: 1, f: (g, m, ok) => { m.threw = ok; } }); add(562, 'fork', { only: (g, m) => (m.threw || g.s.diff !== 'hard' ? 0 : 1), f: (g, m) => { g.s.vars.fork = m.fork; } });
  { const f = -1; for (const [d, s] of [[592, 1], [610, -1], [640, 1], [668, -1], [682, -1], [716, 1], [744, -1], [770, 1], [806, 1], [822, -1], [858, 1], [884, -1], [906, 1]]) add(d, 'rock', { x: s * 1.45, r: .6, see: 'crystal', fork: f }); add(652, 'berry', { x: -1.2, id: 'berry0', fork: f }); add(838, 'berry', { x: 1.2, id: 'berry1', fork: f }); add(700, 'fast', { x: 0, fork: f }); add(790, 'fast', { x: 0, fork: f }); hole(728, 3.6, { fork: f }); hole(872, 3.4, { fork: f }); add(930, 'ramp', { len: 4, v: 7.5, fork: f }); }
  { const f = 1; for (const d of [598, 626, 664, 676, 726, 760, 772, 834, 868, 912]) duck(d, { see: 'flame', fork: f }); add(690, 'berry', { x: -1.2, id: 'berry2', fork: f }); add(850, 'berry', { x: 1.2, id: 'berry3', fork: f }); for (const [d, s] of [[612, 1], [646, -1], [708, 1], [800, -1], [816, 1], [890, -1]]) add(d, 'rock', { x: s * 1.45, r: .55, see: 'ladle', fork: f }); hole(744, 3.6, { fork: f }); hole(880, 3.4, { fork: f }); add(786, 'board', { n: 2, fork: f }); }
  add(720, 'mark'); add(950, 'mark'); add(976, 'board', { n: 2 }); post(1014, 1); duck(1030); post(1050, -1);
  // steam for the gap: the boiler wants Daniel, a wheel wants Michael, and there is no track at all for the last twenty metres
  add(1072, 'mark'); add(1096, 'ask', { who: 'daniel', len: 28, call: 'stoke' }); post(1112, 1); post(1126, -1); hole(1146); add(1172, 'ask', { who: 'daniel', len: 26, call: 'stoke' }); duck(1192); duck(1202); add(1226, 'ask', { who: 'michael', len: 26, call: 'shove', see: 'fallenbeam' }); post(1246, 1); post(1258, 1); hole(1280, 3.6); add(1304, 'mark'); add(1308, 'say', { l: c.lines('3.4p', 5, 6) }); add(1326, 'ask', { who: 'daniel', len: 24, call: 'stoke' }); add(1372, 'ask', { who: 'vanessa', len: 34, call: 'rail', f: (g, m, ok) => { g.s.vars.rail = 1; if (ok) say(g, c.lines('3.4p', 7)); } });
  duck(1420); post(1440, -1); post(1454, 1); duck(1470); hole(1484, 3.4);
  // at the points the rails go apart, eighteen meters from each other, and come together again behind the mountain
  const ease = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, APART = 9, bend = (d, f) => f * APART * ease(562, 590, d) * (1 - ease(928, 948, d)); c.world.hide = (d) => d > FROM + 3 && d < END - 6;
  const R = ride(c, 'cart', { kind: 'cart', bend, hang: 1.25, from: FROM, len: LEN, up: .5, sit: .15, off: 6, steer: 6.4, drift: .5, speed: [[0, 5], [30, 8.6], [400, 10], [486, 8], [562, 9.4], [940, 8.2], [1072, 10], [1304, 11.4]], things: T1, each: (g, m) => { if (m.ask && m.ask.call === 'stoke') m.steam = 1; } });
  c.beat({ k: 'ride', d: FROM, trig: 4, goal: 1, ...R, start: (g) => { setPart(g, 'barrier', 'open'); R.start(g); }, end: (g) => { R.end(g); g.ev('wreck', { x: W.x, y: W.y, z: W.z }); } }); c.only = null;

  // ---- upside down, one lantern under a cart, and runners that go by what they hear
  c.lantern = { x: W.x, z: W.z - 4, y: W.y }; for (const [a, b, r] of [[-5, 2, 1.1], [4.6, -1, 1.3], [1.4, 6, 1]]) c.cyl({ x: W.x + a, z: W.z + b, fy: W.y }, r, 1.3, { see: 'wreckage', surf: 'wood' });
  const QUIET = { easy: 3.4, medium: 2.6, hard: 2.1 }; c.step((g, dt) => { for (const h of g.heroes) { const n = Math.hypot(h.vx, h.vz) > QUIET[g.s.diff] || h.act && !h.act.free || !h.on; h.loud = n && g.s.beat.i === 3 ? 1.4 : Math.max(0, (h.loud || 0) - dt); if (n && h.loud === 1.4 && g.s.fight) g.s.vars.heard = { x: h.x, z: h.z }; } });
  c.beat({ k: 'fight', d: ZW(-8), at: { ...W }, r: 11, want: 'sound', each: (g) => { const q = g.s.vars.heard; for (const f of g.s.foes) if (f.kind === 'runner' && !f.gone && !f.tgt && q && dist(f, q) > 1.5 && f.st === 'roam') { const d = dist(f, q); f.x += (q.x - f.x) / d * .03; f.z += (q.z - f.z) / d * .03; } } });

  // ---- out by the boiler pipe: two ladders, and a boiler that has not quite finished
  c.shape((xx, zz, n, y) => { const q = zz - P0; if (Math.abs(xx - W.x) > 2.6 || q < 0 || q > 33) return y; return W.y + (q < 9 ? q / 3 : q < 9.6 ? 3 : q < 19.4 ? 8 + (q - 9.6) * .3 : q < 20 ? 11 : 17 + Math.min(1, (q - 20) / 11) * 3); });
  c.climb({ x: W.x, z: P0 + 9.4, yaw: 0 }, W.y + 3, W.y + 8, { r: 1.2, see: 'pipeladder' }); c.climb({ x: W.x, z: P0 + 19.8, yaw: 0 }, W.y + 11, W.y + 17, { r: 1.2, see: 'pipeladder' });
  const PUFF = [{ z: P0 + 5, y: W.y + 1.7 }, { z: P0 + 14.6, y: W.y + 9.5 }, { z: P0 + 25, y: W.y + 18.4 }], ON = 1.3, OFF = { easy: 3.6, medium: 2.6, hard: 1.9 }; PUFF.forEach((p, i) => c.part('puff' + i, 'prop', { x: W.x, z: p.z, yaw: 0, fy: p.y }, { st: 'off', r: 0, see: 'steamjet' })); const puffs = (g, i) => (g.s.t + i * 1.1) % (ON + OFF[g.s.diff]) < ON;
  c.step((g) => { if (g.s.beat.i !== 4) return; PUFF.forEach((p, i) => { const on = puffs(g, i); setPart(g, 'puff' + i, on ? 'on' : 'off'); if (on) for (const h of g.heroes) if (g.isPlayer(h.id) && !h.caught && Math.abs(h.z - p.z) < 1 && Math.abs(h.y - p.y) < 1.8 && !(h.invuln > 0)) { hurtHero(g, h, 6, null, { soft: 1 }); h.vz = -7; h.z -= .3; h.still = .25; } }); });
  c.way = (g, h) => { if (g.s.beat.i !== 4) return null; const i = PUFF.findIndex((p) => h.z < p.z && h.z > p.z - 2.6 && Math.abs(h.y - p.y) < 1.8), T0 = ON + OFF[g.s.diff]; return i >= 0 && (puffs(g, i) || (g.s.t + i * 1.1 + 1.1) % T0 < ON + .2 && h.z < PUFF[i].z - 1.3) ? () => {} : null; };
  c.beat({ k: 'climb', d: ZW(14), to: c.world.progress(W.x, P0 + 33, END, TOP).d, goal: 2 }); c.beat({ k: 'talk', d: c.world.progress(W.x, P0 + 37, END, TOP).d }); c.beat({ k: 'walk', d: c.world.progress(W.x, P0 + 42, END, TOP).d, to: L - 3 });
  c.part('brake', 'treasure', { x: W.x + 8.4, z: W.z + 3, yaw: 0, fy: W.y }, { keepsake: 'brake' });
  c.camera = (g) => (g.s.mount ? { pitch: .3, up: 1.9, dist: 8.8 } : null); c.moreLooks = ['cavern-forge']; c.lookFor = (g, n) => (n === 'cavern-crystal' && g.s.vars.fork === 1 ? 'cavern-forge' : n);
  c.dress('rails', { from: FROM, len: LEN, bend, things: T1, W, P0, TOP, apart: APART, tables: T.map((p) => p.z) });
  c.view('wide', { d: FROM + 1322, back: 0, up: 5, side: 1.6, look: [FROM + 1352, 1], ride: 1325, fov: 58 }); c.view('play', { d: 9, back: 0, up: 2.2, side: 1.4, look: [Z(30, 0), 1], fam: [15.8, 0.34], cast: {}, pace: 2.6 });
});
