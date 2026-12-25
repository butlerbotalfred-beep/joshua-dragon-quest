// 1.6 The Charge: Joshua makes a mistake, and it is eight meters tall and faster than it looks.
import { chapter } from '../sim/chapter.js';
import { setPart } from '../sim/parts.js';
import { say } from '../sim/beats.js';
import { makeBeast, stepBeast, stepChase, endChase, clearLane } from '../sim/beast.js';
import { dist } from '../core/math.js';
const S = (g, id) => g.s.parts[id].st;
export default chapter('1.6', (c) => {
  c.look('woods'); c.lights = [[0, 'dawn']]; c.world.fall = 7; c.world.voidY = -7;
  c.route([[0, 0, 0, 7], [0, 22, 0, 6], [-14, 60, .4, 4.4], [6, 104, .2, 4.4], [-10, 150, 1, 4.4], [12, 200, 1.4, 4.4], [-4, 250, 1, 4.4], [10, 304, .6, 4.4], [0, 350, .8, 5], [0, 394, 1, 6], [0, 446, 1, 8], [0, 482, 1, 8], [0, 520, 1, 9], [0, 560, 1, 7], [-12, 610, .6, 4.4], [8, 664, 0, 4.4], [-8, 720, -.4, 4.4], [6, 770, -.4, 4.4], [0, 822, 0, 5], [-6, 860, .4, 4], [0, 892, .6, 9], [0, 904, .6, 9]], { kind: 'hill', rise: 6, from: 1.5, to: 10 });
  const L = c.length, Z = (z) => c.world.progress(0, z).d, G1 = [399, 414], G2 = [423, 438];
  c.shape((x, z, n, y) => { for (const [a, b] of [G1, G2]) if (z > a && z < b && Math.abs(x) < 40) return -17; return y; });
  c.beat({ k: 'scene', d: 9, stage: { ahead: 3, stay: 1 } });
  // chase one: roots to hop, trunks to go round, and something behind that does neither
  const hurdles = (a, b) => { const r = c.rnd; for (let d = a, i = 0; d < b; d += 27 + r() * 9, i++) { const side = i % 2 ? 1 : -1, p = c.at(d, side * 1.6); if (i % 3 === 2) { c.box(c.at(d), 6, .62, .45, { see: 'root', surf: 'wood', seed: i }); } else c.box(p, 2.4, 1.3, .8, { see: 'fallenlog', surf: 'wood', seed: i }); } };
  hurdles(46, Z(384)); hurdles(Z(584), Z(812));
  const run = (from, to) => ({ start: (g) => { g.s.chase = null; }, step: (g, t, dt) => stepChase(g, dt, { gap: 15 }), done: (g) => g.s.prog >= to, end: endChase });
  c.beat({ k: 'ride', d: 14, goal: 0, say: c.lines('1.6p', 1, 3), ...run(14, Z(388)) });
  // the gorge: along it, not into it
  const jump = (a, b, n) => ({ who: 'joshua', act: 'windRun', at: c.at(Z(a)), done: (g) => g.s.vars.over > n || g.leader().on && g.leader().z > b - .5 && g.leader().y > 0 && ((g.s.vars.over = Math.max(g.s.vars.over || 0, n + 1)) > n), skip: (g) => { g.s.vars.over = n + 1; }, bot: (g, h, inp, bot) => { if (h.id !== 'joshua') { inp.pick = 'joshua'; return; } const a = h.z < G1[1] - 1 ? G1[0] : G2[0]; if (h.run > 0 || h.z > a - 2.4 && Math.cos(h.face) > .97 && !(h.cd.windRun > 0)) { inp.mz = 1; if (!(h.run > 0) && h.on) bot.press = { b: 'y', t: .34, len: .34, go: [0, 1] }; return; } if (h.z > a - 2.4) { bot.press = { t: .3, len: .3, go: [0, -1] }; return; } bot.go(g, h, 0, a - 1, inp, .1); } });
  c.way = (g, h) => (g.s.beat.i > 2 && h.z < G2[1] && h.z > G1[0] - 14 ? jump(G1[0], G1[1], 9).bot : null);   // somebody who has gone back runs over the gaps again
  c.beat({ k: 'puzzle', d: Z(391), learn: ['windRun'], past: Z(439), say: c.lines('1.6p', 4), steps: [jump(G1[0], G1[1], 0), jump(G2[0], G2[1], 1)] });
  // three old gates that no gift can open. He can
  const A = 481, B = 515, D = 556, gate = (id, z) => c.gate(id, 'wall', Z(z), { shut: ['shut'], wide: 16, high: 8, thick: 1, see: 'oldgate' }); gate('gate-one', A); gate('gate-two', B); c.gate('gate-three', 'prop', Z(D), { st: 'down', shut: ['down', 'held'], who: ['michael'], on: { down: { use: 'held' }, held: { use: 'let' } }, use: true, wide: 16, high: 8, thick: 1, r: 2.6, see: 'portcullis' });
  const ice = { x: 0, z: 503, yaw: 0 }; c.part('corner', 'prop', ice, { st: 'dry', r: 3.4, on: { dry: { frost: 'iced', icePath: 'iced', greatFreeze: 'iced' } }, after: { iced: [16, 'dry'] } });
  const hitGate = (id, z, i) => ({ id, x: 0, z, r: 7, ok: (g) => S(g, id) === 'shut', hit: (g) => { setPart(g, id, 'open', 'joshua'); g.ev('gatebroken', { i }); } });
  const T1 = hitGate('gate-one', A + 5, 1), T2 = hitGate('gate-two', B + 5, 2); T1.r = T2.r = 5.4;
  c.step((g, dt) => { const s = g.s, i = s.beat.i; if (i < 3 || i > 5 || s.beat.st !== 'on' && i === 3) return; const b = s.beast || (s.beast = makeBeast(g, { id: 'bear', x: 0, y: 1, z: 446 })); const one = S(g, 'gate-one') === 'shut', two = S(g, 'gate-two') === 'shut', three = S(g, 'gate-three'); const home = one ? { x: 0, z: 449 } : two ? { x: 0, z: 486 } : { x: 0, z: 522 };
    stepBeast(g, b, dt, { targets: [T1, T2], home, floor: .8, speed: 14, far: 40, dmg: s.diff === 'easy' ? 6 : 14, rest: i === 4 ? 2.6 : 1.7, wind: i === 5 ? 1.9 : 1.6, aim: (q) => (i === 5 ? q.s.heroes.michael : q.leader()), hush: s.scene || i === 5 && three !== 'held' || i === 3 && !one && !two, inside: (x, z) => Math.abs(x) < 9 && z > 443 && z < (one ? A : two ? B : D) + 2, brake: (q, m) => two && !one && S(q, 'corner') !== 'iced' && m.z > 501 });
    if (b.short) { b.short = 0; g.ev('tootight', {}); }
    if (i === 5) { const m = s.heroes.michael, u = D - b.z; if (three === 'held') { m.vx = m.vz = 0; m.x = 0; m.z = D - 1.7; if (m.act && !m.act.free) m.act = null; if (b.st === 'charge' && u < 4.2) { setPart(g, 'gate-three', 'down'); m.still = .8; m.vz = -4; b.st = 'skid'; b.t = 0; g.ev('toolate', {}); } } else if (three === 'let') { if (b.st === 'charge' && u < 13) { setPart(g, 'gate-three', 'open', 'michael'); b.st = 'dazed'; b.t = 0; b.z = D + 1; g.ev('crash', { x: 0, y: 1, z: D, id: 'gate-three' }); g.ev('gatebroken', { i: 3 }); m.vx = 8; } else { setPart(g, 'gate-three', 'down'); g.ev('toosoon', {}); } } } });
  const stand = (z, x = 0) => ({ x, z }), bait = (z) => (g, h, inp, bot) => { const b = g.s.beast, off = b && clearLane(b, h, .75); if (off) { inp.mx = off[0]; inp.mz = off[1]; if (b.st === 'charge' && dist(b, h) < 7) bot.hit('b', .06); return true; } if (b && b.st === 'charge') return true; bot.go(g, h, 0, z, inp, .4); return true; };
  c.beat({ k: 'puzzle', d: Z(447), goal: 1, steps: [{ act: 'bait', at: stand(A - 2.4), done: (g) => S(g, 'gate-one') === 'open', skip: (g) => { g.s.parts['gate-one'].st = 'open'; }, bot: bait(A - 2.4) },
    { who: 'vanessa', act: 'frost', at: ice, done: (g) => S(g, 'gate-two') === 'open', skip: (g) => { g.s.parts['gate-two'].st = 'open'; }, bot: (g, h, inp, bot) => { if (S(g, 'corner') === 'iced') return bait(B - 2.4)(g, h, inp, bot); const b = g.s.beast, off = b && clearLane(b, h, .75); if (off) { inp.mx = off[0]; inp.mz = off[1]; return; } if (h.id !== 'vanessa') { inp.pick = 'vanessa'; return; } const q = { x: 0, z: ice.z + 3 }; if (dist(h, q) > .9) return bot.go(g, h, q.x, q.z, inp, .3); if (Math.cos(h.face) > -.96) { inp.mz = -.2; return; } bot.hit('y', .07); } }], end: (g) => say(g, c.lines('1.6p', 5, 7)) });
  c.beat({ k: 'fight', d: Z(521), at: { x: 0, z: 530, y: 1, yaw: 0 }, r: 9 });
  c.beat({ k: 'puzzle', d: Z(538), goal: 2, solved: (g) => S(g, 'gate-three') === 'open', steps: [{ who: 'michael', act: 'use', at: stand(D - 1.4), done: (g) => ['held', 'open'].includes(S(g, 'gate-three')), skip: () => {} }, { who: 'michael', act: 'use', at: stand(D - 1.4), done: (g) => S(g, 'gate-three') === 'open', skip: (g) => { g.s.parts['gate-three'].st = 'open'; g.s.beast = null; }, bot: (g, h, inp, bot) => { const b = g.s.beast; if (h.id !== 'michael') { inp.pick = 'michael'; return; } if (b && b.st === 'charge' && D - b.z < 11) bot.hit('rb', .07); } }], say: c.lines('1.6p', 8), end: (g) => { g.s.beast = null; } });
  c.beat({ k: 'ride', d: Z(562), goal: 0, ...run(0, Z(816)) });
  c.beat({ k: 'walk', d: Z(822), goal: 3, start: (g) => { g.ev('limp', {}); } });
  // his den: swept, with nineteen pots of honey and nineteen small front doors drawn on the wall
  const den = c.at(L - 12); ['pots', 'doors', 'catdoor'].forEach((id, i) => c.part(id, 'prop', c.at(L - 13 + i * 3.4, [-5.4, 5.6, -5.2][i]), { st: 'unseen', on: { unseen: { reach: 'seen', use: 'seen' } }, use: true, r: 1.7 }));
  const lines = { pots: c.lines('1.6q', 1, 2), doors: c.lines('1.6q', 3, 4), catdoor: c.lines('1.6q', 5, 6) }; for (const id in lines) c.parts[id].did = (g) => say(g, lines[id]); const seen = (g) => ['pots', 'doors', 'catdoor'].filter((id) => S(g, id) === 'seen').length;
  c.beat({ k: 'explore', d: L - 16, done: (g, t) => seen(g) === 3 && !g.s.queue.length && !g.s.saying || t.t > 90, bot: (g, h, inp, bot) => { const id = ['pots', 'doors', 'catdoor'].find((q) => S(g, q) !== 'seen'); if (id) bot.go(g, h, c.parts[id].x, c.parts[id].z, inp, .3); return true; } });
  c.beat({ k: 'scene', d: L - 14, stage: { at: den } });
  c.part('berry0', 'berry', c.at(132, -3.6), {}); c.part('berry1', 'berry', c.at(Z(690), 3.6), {});
  c.trees(20, Z(392), { step: 9, near: 1 }); c.trees(Z(566), Z(880), { step: 9, near: 1 });
  c.creatures = ['bear']; c.dress('woods', { to: Z(392), shafts: .5 }); c.dress('gates', { a: Z(444), b: Z(560) }); c.dress('woods', { from: Z(566), to: L - 26, shafts: .5 }); c.dress('den', {}); c.view('wide', { d: Z(474), back: 0, up: 1.8, side: 1.5, look: [Z(447), 2.4], fam: [Z(474) - 8.4], cast: {}, pace: 5 }); c.view('play', { d: 252.9, back: 0, up: 2, side: 1.4, look: [274.9, 2.4], fam: [259.7, .4], cast: {}, pace: 2.6 });
});
