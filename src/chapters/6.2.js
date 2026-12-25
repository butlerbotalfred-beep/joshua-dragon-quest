// 6.2 The Stone Gate: what the castle was built on top of. A stair older than the kingdom, two millstones for a door, and two columns that are not columns.
import { chapter } from '../sim/chapter.js';
import { V, by, setPart } from '../sim/beneath.js';
import { off, look } from '../sim/frostpeak.js';
import { twoGiants } from '../sim/giants.js';
import { say } from '../sim/beats.js';
import { dist } from '../core/math.js';
const PI = Math.PI, S = (g, id) => g.s.parts[id].st;
export default chapter('6.2', (c) => {
  c.look('under-stair'); c.world.voidY = -60; c.skyline = false; c.ground = 'cragfloor'; c.world.hide = () => true; c.cast = ['golem'];
  const F = -27, GATE = 116, HALL = { x: 22, z: 147 }, X = 22;
  c.route([[0, 0, 0, 2.6], [0, 7, 0, 2.6], [0, 20, -5.4, 2.4], [2, 25, -5.8, 3], [8, 29, -6.4, 2.6], [17, 31, -11, 2.4], [21.4, 35, -11.8, 3], [X, 40, -12.4, 2.6], [X, 54, -18.6, 2.6], [X, 60, -19, 4.6], [X, 66, -19, 4.6], [X, 86, F, 4.4], [X, 94, F, 7.5], [X, GATE - 1, F, 8], [X, GATE + 1, F, 2.4], [X, 120, F, 4.6], [X, 126, F, 4.6], [X, 129, F, 3], [X, 133, F, 13.5], [X, 162, F, 13.5], [X, 166, F, 3], [X, 176, F, 3], [X - 6, 190, F - 1, 3.4], [X - 8, 206, F - 2, 3], [X, 222, F - 3, 3.4], [X + 6, 238, F - 4, 3], [X + 4, 256, F - 5, 5], [X + 4, 276, F - 5.4, 7]], { kind: 'wall', rise: 10, from: .4, to: 2.4 });
  const D = (z) => { let lo = 0, hi = c.length; for (let i = 0; i < 26; i++) { const m = (lo + hi) / 2; if (c.world.at(m).z < z) lo = m; else hi = m; } return lo; }, L = (a, b = a) => c.lines('6.2p', a, b);

  // ---- down, by the light of four small dragons; and somebody coming up
  c.beat({ k: 'climb', d: 0, goal: 0, music: 'none', to: D(62), say: L(1, 2) }); c.say(D(28), '6.2p', 3, 4);
  c.step((g) => { const s = g.s; if (s.beat.i !== 1 || !s.fight) return; for (const f of s.foes) if (!f.gone && !f.hidden) { const up = g.heroes.some((h) => !h.caught && dist(h, f) < 3.4 && h.y > f.y + .3); if (up) f.soft = Math.max(f.soft || 0, s.t + .25); f.under = up ? 1 : 0; } });
  c.beat({ k: 'fight', d: D(66), trig: 2, at: { x: X, z: 70 }, r: 13, music: 'fight', place: (g, n) => ({ x: X + ((n % 3) - 1) * 2.4, z: 82 + (n % 2) * 1.6 + (n > 2 ? 1.5 : 0) }) });

  // ---- two discs of granite, shut edge to edge. Pins out; cold for the ring, heat for the hub; the governor; and then Samson
  const W = { x: X, z: GATE }, PIN = [{ x: X - 5.2, z: GATE - 3 }, { x: X + 5.2, z: GATE - 3 }], out = (g) => PIN.every((p, i) => { const b = g.s.blocks.find((q) => q.id === 'pin' + i); return !b || b.held || Math.hypot(b.x - p.x, b.z - p.z) > 1.3 || V(g).pins; });
  c.blocks = PIN.map((p, i) => ({ id: 'pin' + i, ...p, y: F, r: .55, h: 1, w: 3, look: 'gatepin' }));
  const stay = by, T0 = { easy: 60, medium: 30, hard: 20 }, busy = (g) => g.s.beat.i !== 2;
  c.part('ring', 'prop', { x: X, z: GATE - .9, yaw: PI, fy: F }, { y: F + 1, st: 'warm', on: { warm: { frost: 'cold', icePath: 'cold' } }, r: 2.2, tall: 5, see: 'gatering', off: (g) => busy(g) || !V(g).pins });
  c.part('hub', 'prop', { x: X, z: GATE - .9, yaw: PI, fy: F }, { y: F + 1, st: 'cold', on: { cold: { spark: 'hot', littleSun: 'hot', greatFlame: 'hot' } }, r: 2.2, tall: 5, see: 'gatehub', off: (g) => busy(g) || S(g, 'ring') !== 'cold' });
  c.part('governor', 'prop', { x: X + 4.6, z: GATE - 6.4, yaw: 0, fy: F }, { st: 'still', on: { still: { dash: 'spun', windRun: 'spun', gale: 'spun', strike: 'spun' } }, r: 1.9, see: 'governor', off: (g) => busy(g) || S(g, 'hub') !== 'hot' });
  c.gate('stonegate', 'prop', D(GATE), { st: 'shut', on: { shut: { mightyPush: 'turning' } }, after: { turning: [2.6, 'open'] }, shut: ['shut', 'turning'], r: 2.4, tall: 5, wide: 8, high: 9, thick: .8, see: 'stonegate', off: (g) => busy(g) || S(g, 'governor') !== 'spun', did: (g) => g.ev('gateturns', { x: X, y: F, z: GATE }) });
  c.step((g) => { const s = g.s, v = V(g); if (s.beat.i !== 2 || s.beat.st !== 'on' || S(g, 'stonegate') !== 'shut') return; if (!v.pins && out(g)) { v.pins = 1; g.ev('pinsout', { x: X, y: F, z: GATE }); } const life = T0[s.diff]; for (const [id, a, b] of [['ring', 'cold', 'warm'], ['hub', 'hot', 'cold'], ['governor', 'spun', 'still']]) if (S(g, id) === a && s.parts[id].t > life) setPart(g, id, b); if (S(g, 'ring') === 'cold' && !v.engineer) { v.engineer = 1; say(g, L(5)); } });
  const face = (h, p, inp) => { if (off(h, p) < .16) return true; look(h, p, inp); return false; }, gift = (who, id, p, key, len, near = 3.2) => (g, h, inp, bot) => { if (h.id !== who) { inp.pick = who; return; } const at = { x: p.x, z: p.z - near }; if (dist(h, at) > .8) return void bot.go(g, h, at.x, at.z, inp, .4); if (face(h, p, inp) && !bot.press && !(h.act && !h.act.free) && bot.t > (bot.next || 0)) { bot.next = bot.t + 1; bot.hit(key, len); } };
  const pinBot = (g, h, inp, bot) => { if (h.id !== 'michael') { inp.pick = 'michael'; return; } if (h.carry) { const i = +h.carry.slice(3), p = { x: X + (i ? 3 : -3), z: GATE - 9 }; if (dist(h, p) > .6) return void bot.go(g, h, p.x, p.z, inp, .3); if (!bot.press) bot.hit('rb', .07); return; } const i = PIN.findIndex((p, n) => { const b = g.s.blocks.find((q) => q.id === 'pin' + n); return b && Math.hypot(b.x - p.x, b.z - p.z) < 1.3; }), p = PIN[i]; if (!p) return; const at = { x: p.x + (i ? -1 : 1) * .2, z: p.z - 1.3 }; if (dist(h, at) > .45) return void bot.go(g, h, at.x, at.z, inp, .25); if (face(h, p, inp) && !bot.press && !h.act) bot.hit('y', .3); };
  c.beat({ k: 'puzzle', d: D(GATE - 12), trig: 3, goal: 0, end: (g) => { g.s.parts.stonegate.st = 'open'; say(g, L(6)); }, steps: [
    { who: 'michael', act: 'lift', at: PIN[0], done: (g) => !!V(g).pins, skip: (g) => { V(g).pins = 1; }, bot: pinBot },
    { who: 'vanessa', act: 'frost', at: W, done: (g) => S(g, 'ring') === 'cold' || S(g, 'stonegate') !== 'shut', skip: (g) => { g.s.parts.ring.st = 'cold'; }, bot: gift('vanessa', 'ring', W, 'y', .07) },
    { who: 'daniel', act: 'spark', at: W, done: (g) => S(g, 'hub') === 'hot' || S(g, 'stonegate') !== 'shut', skip: (g) => { g.s.parts.hub.st = 'hot'; }, bot: gift('daniel', 'hub', W, 'y', .07, 5) },
    { who: 'joshua', act: 'dash', at: c.parts.governor, done: (g) => S(g, 'governor') === 'spun' || S(g, 'stonegate') !== 'shut', skip: (g) => { g.s.parts.governor.st = 'spun'; }, bot: gift('joshua', 'governor', c.parts.governor, 'y', .07, 2.6) },
    { who: 'michael', act: 'mightyPush', at: W, done: (g) => S(g, 'stonegate') === 'open', skip: (g) => { g.s.parts.stonegate.st = 'open'; }, bot: gift('michael', 'stonegate', W, 'rt', .07, 4) } ] });

  // ---- the other side of the stone, low down
  c.part('clawmarks', 'prop', { x: X - 3.2, z: GATE + 1.7, yaw: 0, fy: F }, { r: 0, see: 'clawmarks' }); c.beat({ k: 'talk', d: D(119), trig: 1, lookout: 1 });

  // ---- both the walls have a face
  const giants = twoGiants(c, { homes: [{ x: HALL.x - 8, z: HALL.z, yaw: PI / 2 }, { x: HALL.x + 8, z: HALL.z, yaw: -PI / 2 }], floor: F, mid: { x: HALL.x, z: HALL.z } });
  c.beat({ k: 'boss', d: D(139), trig: 2, goal: 1, music: 'guardian', start: (g) => { giants.begin(g); say(g, L(7, 10)); }, steps: giants.steps, end: giants.end });

  // ---- after the smell of water
  c.beat({ k: 'walk', d: D(160), goal: 2, to: c.length - 6 }); c.part('emptynest', 'stone', { x: X - 6.4, z: GATE - 2.2, yaw: 0, fy: F }, {}); c.part('berry0', 'berry', c.at(D(210), 2.2), {});
  c.camera = (g) => (g.s.boss ? { pitch: .2, up: 2.4, dist: 10, fov: 62 } : null);
  c.lights = [[0, 'under-stair'], [D(92), 'under-gate'], [D(127), 'under-hall'], [D(168), 'under-water']];
  c.dress('stonegate', { F, X, GATE, HALL, D }); 
  c.view('wide', { d: D(92), back: 0, up: 3, side: 3.6, look: [D(GATE), 3.2, -.6], fam: [D(103), .8], cast: {} }); c.view('play', { d: D(132), back: 0, up: 2, side: -3.4, look: [D(HALL.z), 3.4, 1], fam: [D(139), 0], cast: {}, then: (g) => { g.jump(4); }, wait: 200 });
});
