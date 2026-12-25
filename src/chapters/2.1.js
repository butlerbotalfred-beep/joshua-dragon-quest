// 2.1 The Climbing Roots: a cliff that happens to be a tree. Michael throws his son at it.
import { chapter } from '../sim/chapter.js';
import { setPart } from '../sim/parts.js';
import { carry } from '../sim/botkeys.js';
import { makeFoe } from '../sim/foes.js';
import { hurtHero } from '../sim/combat.js';
import { twoPlaces, throwUp, shieldWall, along, turnTo } from '../sim/canopy.js';
import { dist, smooth, wrap } from '../core/math.js';
const S = (g, id) => g.s.parts[id].st;
export default chapter('2.1', (c) => {
  c.look('canopy-mist'); c.lights = [[0, 'canopy-mist']]; c.skyline = false; c.world.fall = 7; c.ground = 'bough'; c.world.voidY = -20;
  const F1 = 6.3, B1 = 26, T1 = 35, K = 36, trunk = { x: 0, z: 214, yaw: 0 };
  c.route([[0, 0, 0, 6], [3, 30, .4, 5], [0, 56, .8, 5.5], [0, 63, .8, 5], [0, 65, F1, 4.5], [0, 71, 6.6, 4.5], [-13, 80, 9, 2.6], [-16, 90, 12, 2.6], [2, 100, 16, 2.6], [14, 110, 20, 2.6], [2, 121, 24, 3], [0, 127, 25, 3.6], [0, 132, 25, 3.2], [2, 150, 25.6, 3.2], [0, 166, B1, 4], [0, 174, B1, 7], [0, 183, B1, 7], [0, 185, T1, 5], [0, 194, T1, 5], [-10, 202.6, K, 2.6], [-15, 214, K, 2.6], [-10, 225.4, K, 2.6], [0, 230.6, K, 3], [0, 238, K, 3], [0, 244, K, 1.7], [6, 262, 37, 1.7], [0, 284, 38, 1.7], [0, 292, 38, 4.4], [0, 300, 39, 3], [-6, 312, 43, 3], [0, 326, 46, 5]], { kind: 'drop' });
  const L = c.length, Z = (z, x = 0, y = null) => c.world.progress(x, z, -1, y).d;
  const well = { x: 3.4, z: 177, yaw: 0 }, cup = { x: -3.4, z: 177, yaw: 0 };
  c.shape((x, z, n, y) => { const over = n.off - n.w; if (z < 63.8) return n.y + smooth(1, 9, over) * 6 + Math.max(0, over - 9) * .1; if (z < 64.4) return Math.abs(x) < 12 ? F1 : y;
    if (z < 126) return n.y - Math.min(Math.max(0, over) * 3.4, 10); if (z >= 126 && z < 184.2) { if (Math.hypot(x - well.x, z - well.z) < 1.75) return B1 - 11; return z < 164 ? n.y + smooth(-.2, 1.2, over) * 6 : Math.abs(x) < 9 ? B1 : B1 + 6; } if (z < 185) return Math.abs(x) < 9 ? T1 : y;
    const r = Math.hypot(x, z - trunk.z); if (z > 196 && z < 232 && r > 11.6 && r < 17.8) return K; if (r <= 11.6) return K; if (z > 236) return over > .4 ? n.y - 18 : n.y; return y; }); c.cyl(trunk, 11.4, 30, { y: K - 8, see: 'trunk', surf: 'wood' });
  c.say(8, '2.1p', 1, 2); c.beat({ k: 'walk', d: 0 });
  // the first throw
  const foot = { x: 0, z: 61.4, yaw: 0, fy: .8 }; c.part('up1', 'ledge', foot, { tx: 0, ty: F1, tz: 67 }); c.climb({ x: 0, z: 63.3, yaw: 0 }, .8, F1, { r: 1.1, when: ['up1', 'roped'], see: 'rope' });
  const above = (g) => { const h = g.leader(); return h.on && h.y > F1 - .6 && h.z > 64; };
  c.beat({ k: 'puzzle', d: Z(56), learn: ['upYouGo'], goal: 0, say: c.lines('2.1p', 3, 9), after: c.lines('2.1p', 10), steps: [
    { who: 'michael', act: 'upYouGo', at: foot, done: (g) => S(g, 'up1') === 'roped', skip: (g) => { g.s.parts.up1.st = 'roped'; }, bot: throwUp(c, 'up1') },
    { act: 'go', at: { x: 0, z: 68 }, done: (g) => g.s.vars.up1 || above(g) && (g.s.vars.up1 = 1), skip: (g) => { g.s.vars.up1 = 1; } }] });
  // three ways up: the lamp steps wind, the vine wall wants a run, the fin wants throws
  const fins = [[12, 74, 12], [17, 83, 17.4], [17, 93, 22]]; fins.forEach(([x, z, y], i) => { c.cyl({ x, z, yaw: 0 }, 2.1, 16, { y: y - 16, see: 'fin', surf: 'wood', seed: i }); const p = i ? fins[i - 1] : [7, 71.4, 6.6]; const at = { x: p[0] + (x - p[0]) * .1, z: p[1] + (z - p[1]) * .1, yaw: 0, fy: p[2] }; c.part('fin' + i, 'ledge', at, { tx: x, ty: y, tz: z, r: 3 }); const a = Math.atan2(x - p[0], z - p[1]); c.climb({ x: x - Math.sin(a) * 2.6, z: z - Math.cos(a) * 2.6, yaw: a }, p[2], y, { r: 1.1, when: ['fin' + i, 'roped'], see: 'rope' }); });
  c.box({ x: 15.6, z: 102, yaw: Math.atan2(-2.8, 14) }, 1.1, 14, 8.2, { y: 8, see: 'finridge', surf: 'wood' }); c.box({ x: 9.4, z: 71.6, yaw: 1.4 }, 1.6, 5, 3.4, { y: 1.5, see: 'finridge', surf: 'wood' });
  c.part('ropeknot', 'treasure', { x: 17, z: 92.4, yaw: 0 }, { y: 22, keepsake: 'ropeknot' });
  c.cyl({ x: -15, z: 107, yaw: 0 }, 2.4, 18, { y: -6, see: 'fin', surf: 'wood', seed: 7 }); c.climb({ x: -12.6, z: 109.4, yaw: .8 }, 12, 24, { r: 1.2, free: 1, see: 'vines' }); c.box({ x: -6, z: 115.4, yaw: .98 }, 1.3, 6, 7.4, { y: 18, see: 'finridge', surf: 'wood' });
  c.beat({ k: 'climb', d: Z(70), goal: 1, to: Z(124) });
  // a wall of shields that walks. Nobody goes through it and nobody goes round it
  const tunnel = c.at(Z(148)); shieldWall(c, { from: Z(150), stop: Z(133), row: { easy: 3, medium: 3, hard: 3 }, wide: 3.1 });
  c.beat({ k: 'fight', d: Z(134), at: tunnel, r: 15, exact: true, start: (g) => { g.s.vars.wall = null; const F = g.s.fight, n = F.list.filter((k) => k === 'guard').length; F.list = F.list.filter((k) => k !== 'guard'); for (let i = 0; i < n; i++) makeFoe(g, 'guard', { ...along(g, Z(150)), y: 25.6 }, { wall: 1 }); }, say: c.lines('2.1p', 11), more: { hard: { guard: 2 } }, place: (g, n) => along(g, Z(130), n % 2 ? 1 : -1), each: c.wallStep, bot: c.wallBot });
  // the sap lift: two buckets on one rope. Heavy goes down, something else goes up
  const DEEP = 9.2; c.part('cup', 'prop', cup, { y: B1, st: 'low', r: 1.2, stand: 1, best: 'daniel' }); c.part('load', 'prop', well, { y: B1, st: 'high', r: 1.2 });
  c.cyl(cup, 1.3, .2, { y: B1, mover: 'cup', see: 'bucket', surf: 'wood' }); c.cyl(well, 1.6, 1, { y: B1 - 1, mover: 'load', see: 'bucket', surf: 'wood', seed: 1 }); c.cyl({ x: well.x, z: well.z - 0, yaw: 0 }, .01, .01, { y: B1 - 12, see: 'liftrope' });
  c.blocks = [{ id: 'sap1', x: 7, z: 172.5, y: B1 }, { id: 'sap2', x: 7.2, z: 175.4, y: B1 }];
  const on = (p, top, r = 1.4, low = .9) => (q) => Math.hypot(q.x - p.x, q.z - p.z) < r && q.y - top < 1.6 && q.y - top > -low;
  // the bucket was built for one: anybody else who is not steered by a person steps out of it
  // nobody stays at the bottom of the well under the load
  c.step((g) => { if (g.s.prog < Z(160)) return; for (const h of g.heroes) if (Math.hypot(h.x - well.x, h.z - well.z) < 2.2 && h.y < B1 + g.s.parts.load.oy - 1.4 && h.y > B1 - 14) { h.x = well.x - 2.4; h.z = well.z - 2.4; h.y = B1 + .05; h.vx = h.vy = h.vz = 0; h.safe = { x: h.x, y: B1, z: h.z }; g.ev('caughtup', { id: h.id }); } });
  c.step((g, dt) => { const s = g.s, A = s.parts.cup, B = s.parts.load; if (s.beat.i > 6 || s.prog < Z(160)) return; const W = { joshua: 1, daniel: 1, vanessa: 2, michael: 3 }; let a = 0, b = 0; for (const h of g.heroes) { if (!h.on) continue; if (h.id !== 'daniel' && !g.isPlayer(h.id) && A.oy < DEEP - .2 && on(cup, B1 + .2 + A.oy, 1.7)(h)) { const x = cup.x - 2.4 - .4 * W[h.id], z = 174; if (A.oy > .4) { h.x = x; h.z = z; h.y = B1 + .05; h.vx = h.vy = h.vz = 0; h.safe = { x, y: B1, z }; g.ev('caughtup', { id: h.id }); } else { h.x -= 2.4 * dt; continue; } } if (on(cup, B1 + .2 + A.oy, A.oy > .3 ? 1.8 : 1.4, .3)(h)) a += W[h.id]; if (on(well, B1 + B.oy, 1.6)(h)) b += W[h.id]; } for (const q of s.blocks) if (!q.held && on(well, B1 + B.oy, 1.7)(q)) { b += 3; if (B.oy < -1 && !q.stuck) { q.stuck = 1; } if (q.stuck) q.y = B1 + B.oy; }
    const to = Math.min(1, Math.max(0, (b - a) / 5)) * DEEP * (a ? 1 : 0), v = Math.max(-2.6, Math.min(1.7, (to - A.oy) * 2)); A.vy = v; B.vy = -v; A.vx = B.vx = 0; A.oy += v * dt; B.oy = -A.oy; const st = A.oy > DEEP - .2 ? 'top' : A.oy < .1 ? 'low' : 'mid'; if (st !== A.st) setPart(g, 'cup', st);
    for (const h of g.heroes) { const low = h.on && B.oy < -.8 && on(well, B1 + B.oy, 1.6)(h) && Math.abs(v) < .2 && to < DEEP - .1; s.vars['low' + h.id] = low ? (s.vars['low' + h.id] || 0) + dt : 0; if (low && s.vars['low' + h.id] > 2.4) { s.vars['low' + h.id] = 0; h.safe = { x: well.x + 3, y: B1, z: well.z - 1 }; h.x = h.safe.x; h.y = B1 + .05; h.z = h.safe.z; h.vx = h.vy = h.vz = 0; g.ev('caughtup', { id: h.id }); } }
    const d = s.heroes.daniel; if (!g.isPlayer('daniel') && on(cup, B1 + .2 + A.oy)(d) && A.oy < DEEP - .2 && S(g, 'ladder') === 'up') d.ai = { asked: { x: cup.x, z: cup.z, y: B1 + .2 + A.oy } }; });
  const lad = { x: -1.2, z: 187, yaw: 0, fy: T1 }; c.part('ladder', 'lever', lad, { y: T1, st: 'up', on: { up: { use: 'down' } } }); c.box({ x: cup.x, z: 181.6, yaw: 0 }, 1.1, .5, 3.4, { y: T1 - .5, see: 'plankbridge', surf: 'wood' }); c.climb({ x: .6, z: 183.6, yaw: 0 }, B1, T1, { r: 1.1, when: ['ladder', 'down'], see: 'rope' });
  const inCup = (g) => on(cup, B1 + .2 + g.s.parts.cup.oy, g.s.parts.cup.oy > .3 ? 1.8 : 1, .3)(g.s.heroes.daniel) || g.s.heroes.daniel.y > T1 - 2, loaded = (g) => g.s.blocks.filter((q) => on(well, B1 + g.s.parts.load.oy, 1.7)(q)).length;
  const loadBot = (g, h, inp, bot) => { const q = g.s.blocks.find((b) => !on(well, B1 + g.s.parts.load.oy, 1.7)(b)); if (!q) return; if (h.id !== 'michael' || h.carry !== q.id) return carry(q.id, well)(g, h, inp, bot); const D = dist(h, well); if (D > 2.6) return bot.go(g, h, well.x, well.z, inp, .3); if (turnTo(h, well, inp)) bot.hit('rb', .07); };
  c.beat({ k: 'puzzle', d: Z(170), goal: 2, past: Z(188), stay: (g, h) => h.id === 'daniel' && inCup(g), steps: [
    { who: 'daniel', act: 'go', at: cup, done: (g) => inCup(g) || S(g, 'ladder') === 'down', skip: () => {}, bot: (g, h, inp, bot) => { if (h.id !== 'daniel') { inp.pick = 'daniel'; return; } bot.go(g, h, cup.x, cup.z, inp, .15); } },
    { who: 'michael', act: 'lift', at: well, done: (g) => loaded(g) >= 2 || S(g, 'ladder') === 'down', skip: () => {}, bot: loadBot },
    { who: 'daniel', act: 'use', at: lad, done: (g) => S(g, 'ladder') === 'down', skip: (g) => { g.s.parts.ladder.st = 'down'; }, bot: (g, h, inp, bot) => { if (h.id !== 'daniel') { inp.pick = 'daniel'; return; } if (h.y < T1 - 1) { if (g.s.parts.cup.oy > DEEP - .3) bot.go(g, h, cup.x, 184, inp, .1); return; } if (dist(h, lad) > 1.2) return bot.go(g, h, h.z < 185 ? cup.x : lad.x, h.z < 185 ? 186 : lad.z, inp, .2); bot.hit('rb', .07); } }] });
  c.beat({ k: 'talk', d: Z(171), trig: 12 });
  // two knots, one on each side of the trunk, and one count
  const west = { x: -13.4, z: 214, yaw: 0, fy: K }, east = { x: 13.4, z: 214, yaw: 0, fy: K }; c.gate('twin', 'wall', Z(233.4, 0, K), { shut: ['shut'], wide: 9, high: 7, see: 'thorngate' });
  const tw = twoPlaces(c, 'twin', [west, east], { beat: 6, road: (h, p) => { const a = Math.atan2(h.x, h.z - 214), b = Math.atan2(p.x, p.z - 214), d = wrap(b - a), s = h.z < 200 ? (p.x < 0 ? -1 : 1) : 0; if (s) return { x: s * 9, z: 202.4 }; if (Math.abs(d) < .35) return null; const q = a + Math.sign(Math.abs(a) > 2.9 && Math.abs(b) < 1.8 ? (p.x < 0 ? 1 : -1) : d) * .3; return { x: Math.sin(q) * 14.7, z: 214 + Math.cos(q) * 14.7 }; }, both: (g) => setPart(g, 'twin', 'open') });
  c.beat({ k: 'puzzle', d: Z(197, -4, K), trig: 4, goal: 3, solved: (g) => S(g, 'twin') === 'open', ...tw.puzzle });
  // a root no wider than a cart
  c.beat({ k: 'fight', d: Z(246), at: c.at(Z(262)), r: 17, pit: 3, loose: true, place: (g, n) => along(g, g.s.prog + (n % 2 || g.s.prog < Z(250) ? 9 : -8), 0), each: (g) => { for (const f of g.s.foes) if (!f.gone) c.keepOn(g, f); } });
  c.beat({ k: 'climb', d: Z(288), to: L - 3 });
  c.part('berry0', 'berry', c.at(40, -4.2), {}); c.part('berry1', 'berry', { x: -15, z: 107.6, yaw: 0 }, { y: 12 }); c.part('berry2', 'berry', { x: 7, z: 181.6, yaw: 0 }, { y: B1 });
  c.dress('roots', {}); c.view('wide', { d: 6, back: 0, up: 1.6, side: 1.4, look: [30, 9], fam: [12.8, .4], cast: {}, pace: 2.6 }); c.view('play', { d: 317.8, back: 0, up: 2, look: [339.8, 2.4], fam: [323.1, -.4], cast: { vanessa: [0, 1.2] }, pace: 2.6 });
});
