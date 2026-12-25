// 3.1 The Warm Door: a door that asks who you are, a hall that is too hot, three wheels that miss the wind, and a very long way down.
import { chapter } from '../sim/chapter.js';
import { setPart } from '../sim/parts.js';
import { heat, ahead } from '../sim/caverns.js';
import { turnTo } from '../sim/canopy.js';
import { dist, yawTo, wrap } from '../core/math.js';
const S = (g, id) => g.s.parts[id].st, PI = Math.PI;
export default chapter('3.1', (c) => {
  c.look('cavern-ember'); c.lights = [[0, 'cavern-door'], [26, 'cavern-ember', 6], [194, 'cavern-sea', 8]]; c.skyline = false; c.world.fall = 9; c.world.voidY = -40; c.ground = 'basalt';
  const LIFT = { x: 0, z: 186, yaw: 0, fy: 0 }, RL = 10;
  c.route([[0, 0, 0, 7], [0, 14, 0, 9], [0, 22, 0, 9], [0, 26, 0, 3.4], [0, 32, 0, 6], [3, 56, 0, 6], [-2, 82, 0, 6], [0, 106, 0, 6], [0, 146, 0, 6.5], [0, 152, 0, 8], [0, 170, 0, 8], [0, 174, 0, 3.6], [0, 186, 0, 10], [0, 199, 0, 3.6], [0, 204, 0, 9], [0, 214, 0, 9]], { kind: 'wall', rise: 12, from: .6, to: 4 });
  const L = c.length, Z = (z) => c.world.progress(0, z).d;
  c.shape((x, z, n, y) => { const r = Math.hypot(x - LIFT.x, z - LIFT.z); if (r < 13.2 && z > 173 && z < 199) return Math.abs(x) < 3.4 && (z < 177 || z > 195) ? 0 : -26; if (z > 209) return Math.abs(x) < 10 && z < 213 ? 0 : -9; return y; });

  // ---- the door. Four pictures, four people, and they have to answer together
  const PANEL = [['vanessa', -7.2, 'frost', 'breath'], ['daniel', -2.7, 'spark', 'candle'], ['michael', 2.7, 'slam', 'stone'], ['joshua', 7.2, 'dash', 'bird']], ONE = { easy: 999, medium: 11, hard: 7.5 }, shut = (g) => S(g, 'door') === 'shut';
  c.part('door', 'wall', { x: 0, z: 24.6, yaw: 0, fy: 0 }, { see: 'bronzedoor' }); c.box({ x: 0, z: 24.6, yaw: 0, fy: 0 }, 12, 9, .8, { when: ['door', 'shut'], see: false });
  PANEL.forEach(([who, x, act, pic], i) => { c.part('panel' + i, 'prop', { x, z: 23.4, yaw: PI, fy: 0 }, { st: 'dark', on: { dark: { [act]: 'lit' } }, who: [who], r: act === 'slam' ? 1.2 : 1.5, stand: true, best: who, see: 'panel', pic }); });
  const spot = (i) => ({ x: PANEL[i][1], z: PANEL[i][2] === 'slam' ? 22 : 20.6 });
  c.step((g) => { const s = g.s; if (s.beat.i > 0 || !shut(g)) return; let lit = 0; PANEL.forEach(([who], i) => { const p = s.parts['panel' + i]; if (p.st === 'lit') { lit++; if (p.t > ONE[s.diff]) { setPart(g, 'panel' + i, 'dark'); g.ev('panelout', { i }); } } });
    // whoever has been asked to stand at their own picture answers as soon as somebody else has begun
    if (lit) PANEL.forEach(([who, x], i) => { const h = s.heroes[who], p = s.parts['panel' + i]; if (g.isPlayer(who) || p.st === 'lit' || !h.ai.asked || Math.abs(h.x - x) > 2 || h.z < 18.5 || h.act || h.ai.q) return; h.face = yawTo(h.x, h.z, x, 23.4); h.ai.q = ['y', .07]; });
    if (lit === 4) { setPart(g, 'door', 'open'); for (const h of g.heroes) h.ai = {}; g.ev('dooropen', { x: 0, y: 0, z: 24.6 }); } });
  const ask = (i) => (g, h, inp, bot) => {   // stand the others by their pictures, then answer
    const s = g.s, mine = PANEL.findIndex((p) => p[0] === h.id), left = PANEL.map((p, n) => n).filter((n) => n !== mine && !g.isPlayer(PANEL[n][0]) && !s.heroes[PANEL[n][0]].ai.asked && S(g, 'panel' + n) !== 'lit'); if (left.length) { const n = left[0], p = { x: PANEL[n][1], z: 20.9 }; if (dist(h, p) > .6) return bot.go(g, h, p.x, p.z, inp, .4); if ((bot.askT = (bot.askT || 0) - 1) < 0) { bot.askT = 40; inp.lt = 1; } return; }
    if (S(g, 'panel' + mine) === 'lit') return; const p = spot(mine), at = { x: PANEL[mine][1], z: 23.4 }; if (dist(h, p) > .5) return bot.go(g, h, p.x, p.z, inp, .3); if (g.heroes.some((o) => !g.isPlayer(o.id) && o.ai.asked && dist(o, o.ai.asked) > .8)) return; if (turnTo(h, at, inp) && !h.act) bot.hit('y', .07); };
  c.beat({ k: 'puzzle', d: 15, goal: 0, say: c.lines('3.1p', 1, 5), solved: (g) => !shut(g), steps: PANEL.map(([who, , act], i) => ({ who, act, at: c.parts['panel' + i], done: (g) => S(g, 'panel' + i) === 'lit' || !shut(g), skip: (g) => { g.s.parts['panel' + i].st = 'lit'; g.s.parts.door.st = 'open'; }, bot: ask(i) })) });
  // hidden: a small fifth picture, a hearth, at the height of a small boy; and behind it a coal
  c.part('hearthdoor', 'prop', { x: -8.75, z: 22.4, yaw: PI, fy: 0 }, { st: 'shut', on: { shut: { spark: 'open', littleSun: 'open' } }, r: 1.3, see: 'smalldoor' }); c.part('coal', 'treasure', { x: -8.7, z: 21.6, yaw: 0, fy: 0 }, { keepsake: 'coal', off: (g) => S(g, 'hearthdoor') !== 'open' });
  c.say(Z(42), '3.1p', 6, 7);
  c.beat({ k: 'walk', d: Z(27), goal: 1, to: Z(110) });
  // of all the great pistons one still works. It has nobody to work for, and it does not look where it puts its foot
  const PIS = { x: 1.2, z: 68, yaw: 0, fy: 0 }; c.part('piston', 'prop', PIS, { y: 0, st: 'up', r: 0 }); c.cyl(PIS, 2.6, 9, { mover: 'piston', see: 'piston', surf: 'metal' });
  c.step((g, dt) => { const p = g.s.parts.piston, u = g.s.t % 5.2, to = u < 2.6 ? 5.5 : 5.5 * Math.max(0, 1 - (u - 2.6) / .28), was = p.oy; p.vy = 0; p.oy = u > 4 ? 5.5 * (u - 4) / 1.2 : to; if (was > .05 && p.oy <= .05) g.ev('piston', { x: PIS.x, y: 0, z: PIS.z }); if (p.oy < 2 && p.oy < was) for (const h of g.heroes) { const e = dist(h, PIS); if (e < 2.6 && h.y < 1.5) { h.x = PIS.x + (h.x - PIS.x) / (e || 1) * 3.1; h.z = PIS.z + (h.z - PIS.z) / (e || 1) * 3.1; h.still = .5; g.ev('shaken', { id: h.id }); } } });

  // ---- can you make it snow? The floor itself glows, but the vents in it still breathe: frost on one makes a cool round place for a while
  const V = [[-1.2, 117.4], [1.2, 124], [-1.2, 130.6], [1.2, 137.2]].map(([x, z]) => ({ x, z, yaw: 0, fy: 0 })), HOT = [113.6, 142], RC = 2.5, KEEP = { easy: 14, medium: 9, hard: 6.5 };
  V.forEach((p, i) => c.part('vent' + i, 'prop', p, { st: 'hot', on: { hot: { frost: 'cool', greatFreeze: 'cool' } }, r: 1.7, see: 'floorvent', n: i }));
  c.step((g) => V.forEach((p, i) => { const q = g.s.parts['vent' + i]; if (q.st === 'cool' && q.t > KEEP[g.s.diff]) setPart(g, 'vent' + i, 'hot'); }));
  const cool = (g, x, z) => z < HOT[0] || z > HOT[1] || V.some((p, i) => S(g, 'vent' + i) === 'cool' && Math.hypot(x - p.x, z - p.z) < RC); c.cool = cool; c.hot = HOT;
  heat(c, { while: (g) => g.s.beat.i > 0 && g.s.beat.i < 4 && ahead(g).z > 105 && ahead(g).z < 150, cool, secs: { easy: 1.7, medium: 1.15, hard: .95 }, back: (g, h) => { let p = { x: 0, z: 111.6 }; V.forEach((v, i) => { if (v.z < h.z - .5 && S(g, 'vent' + i) === 'cool') p = v; }); return p; } });
  const past = (z) => (g) => ahead(g).z > z, snow = (n) => (g, h, inp, bot) => { if (h.id !== 'vanessa') { inp.pick = 'vanessa'; return; } let i = -1; V.forEach((p, k) => { if (h.z > p.z - 2.6) i = k; }); const at = i < 0 ? { x: V[0].x, z: 112.6 } : V[i], q = V[i + 1]; if (!q) return bot.go(g, h, 0, 146.5, inp, .2); if (S(g, 'vent' + (i + 1)) === 'cool') { if (g.s.parts['vent' + (i + 1)].t < KEEP[g.s.diff] * .7) return bot.go(g, h, q.x, q.z, inp, .3); return; } if (dist(h, at) > .7) return bot.go(g, h, at.x, at.z, inp, .4); if (turnTo(h, q, inp) && !(h.cd.frost > 0) && !h.act) bot.hit('y', .07); };
  c.minds = (g, h, inp, go) => { const l = ahead(g), i = g.s.beat.i; if (i < 1 || i > 2 || l.z < 111 || l.z > 145) return null; let p = { x: 0, z: 111 }; V.forEach((v, k) => { if (l.z > v.z - 2.6 && S(g, 'vent' + k) === 'cool') p = v; }); const k = ['joshua', 'daniel', 'vanessa', 'michael'].indexOf(h.id), a = k * 1.57 + .8; go(p.x + Math.cos(a) * 1.3, p.z + Math.sin(a) * 1.3, .3); return inp; };
  c.beat({ k: 'puzzle', d: Z(112), trig: 3, past: Z(146), steps: [past(V[1].z - 2), past(V[3].z - 2), past(HOT[1])].map((done, n) => ({ who: 'vanessa', act: 'frost', at: V[Math.min(3, n * 2)], done, bot: snow(n) })) });

  // ---- three windwheels. Big, small, big, and they do not turn for long by themselves
  const W = [[-9.4, 157, 2.6], [9.2, 161, 1.5], [-9.4, 167.4, 2.6]], SPIN = { easy: 60, medium: 24, hard: 13 }; W.forEach(([x, z, r], i) => { const p = { x, z, yaw: x < 0 ? PI / 2 : -PI / 2, fy: 0 }; c.part('wheel' + i, 'prop', p, { y: 1.6, st: 'still', on: { still: { gale: 'turning' } }, r: 2.4, tall: 5, see: 'warmwheel', size: r, n: i, off: (g) => { const j = g.s.heroes.joshua, off = (q) => Math.abs(wrap(yawTo(j.x, j.z, q[0], q[1]) - j.face)) + Math.hypot(j.x - q[0], j.z - q[1]) * .03; return W.some((q, k) => k !== i && off(q) < off(W[i])); } });
    c.parts['wheel' + i].did = (g) => { const v = g.s.vars; if ((v.wheels || 0) !== i) { for (let k = 0; k < 3; k++) if (S(g, 'wheel' + k) === 'turning') setPart(g, 'wheel' + k, 'still'); v.wheels = 0; g.ev('wheelwrong', { i }); } else { v.wheels = i + 1; g.ev('wheelon', { i, of: 3 }); } }; });
  c.step((g) => { const v = g.s.vars; if (v.wheels === 3 || !v.wheels) return; for (let i = 0; i < v.wheels; i++) if (g.s.parts['wheel' + i].t > SPIN[g.s.diff]) { for (let k = 0; k < 3; k++) if (S(g, 'wheel' + k) === 'turning') setPart(g, 'wheel' + k, 'still'); v.wheels = 0; g.ev('wheelstop', {}); break; } });
  c.beat({ k: 'puzzle', d: Z(155), trig: 6, steps: W.map(([x, z], i) => ({ who: 'joshua', act: 'gale', at: { x, z }, from: { x: Math.sign(x) * 3, z }, done: (g) => (g.s.vars.wheels || 0) > i, skip: (g) => { g.s.vars.wheels = i + 1; g.s.parts['wheel' + i].st = 'turning'; } })) });

  // ---- the lift. The floor of it stands still in the rules and the mountain goes up past it: that is all that going down is
  c.cyl(LIFT, RL, 1.2, { y: -1.2, see: 'lift', surf: 'metal' }); c.part('way', 'prop', LIFT, { st: 'top', r: 0, see: false }); for (const z of [174.6, 197.6]) c.box({ x: 0, z, yaw: 0, fy: 0 }, 4.4, 8, .5, { when: z < 180 ? ['way', 'going', 'down'] : ['way', 'top', 'going'], see: false });
  for (const [x, z, h] of [[-4.6, 182.4, 1.5], [4.8, 184, 1.5], [-3.6, 191, 1.3], [4, 190.6, 1.7]]) c.box({ x, z, yaw: x * .2, fy: 0 }, .95, h, .7, { see: 'crateiron', surf: 'metal' });
  c.step((g, dt) => { const s = g.s, v = s.vars, p = s.parts.way; if (p.st !== 'going') return; const jam = s.diff === 'hard' && s.foes.some((f) => f.kind === 'guard' && !f.gone && f.jam); if (!!v.jam !== jam) { v.jam = jam ? 1 : 0; g.ev('liftjam', { on: v.jam }); } v.deep = (v.deep || 0) + (jam ? 0 : 1.6) * dt; });
  const EDGE = [2.4, -2.4, 1.2, -1.2, 0, PI, .7, -.7];
  c.beat({ k: 'fight', d: Z(181), trig: 2, goal: 2, at: { ...LIFT, y: 0 }, r: 8.6, pit: 4, more: { medium: { runner: 2, archer: 1 }, hard: { runner: 3, guard: 1 } }, max: { easy: 2, medium: 4, hard: 5 }, gap: { easy: 5, medium: 3.4, hard: 2.2 }, say: c.lines('3.1p', 8), ready: (g) => g.heroes.every((h) => h.caught || dist(h, LIFT) < 9.6) || g.s.vars.waited > 3, start: (g) => { setPart(g, 'way', 'going'); g.ev('liftgo', {}); for (const h of g.heroes) if (dist(h, LIFT) > 9.4) { h.x = LIFT.x + (h.id === 'michael' ? 1 : -1); h.z = LIFT.z - 3; h.y = .05; } },
    place: (g, n, k) => { const a = EDGE[n % 8], r = k === 'archer' ? 8 : 7; return { x: LIFT.x + Math.sin(a) * r, z: LIFT.z + Math.cos(a) * r, put: { y: k === 'runner' ? 4.5 : .1, on: k !== 'runner', jam: k === 'guard' ? 1 : 0 } }; }, end: (g) => { setPart(g, 'way', 'down'); g.ev('liftstop', {}); } });
  c.step((g, dt) => { const v = g.s.vars; if (g.s.beat.i === 4 && g.s.beat.st === 'before' && dist(g.leader(), LIFT) < 7) v.waited = (v.waited || 0) + dt; });
  c.beat({ k: 'scene', d: Z(207), trig: 3, stage: { ahead: 2.6 }, folk: { keeper: [-2.4, .6] } });
  c.part('berry0', 'berry', c.at(Z(48), 5), {}); c.part('berry1', 'berry', c.at(Z(92), -5.2), {}); c.part('berry2', 'berry', { x: 7.2, z: 153, yaw: 0, fy: 0 }, {}); c.part('fireunder', 'stone', c.at(Z(78), 5.4), {});
  c.world.keep = (x, z) => z > 173 && Math.hypot(x - LIFT.x, z - LIFT.z) < 13.4 || z > 208;
  c.dress('warmdoor', { lift: LIFT, wheels: W, vents: V.map((v) => [Math.sign(v.x) * 1.6, 0, v.z]), towers: [[-9.4, 40, 2.1, 5.4], [10.2, 47, 2.4, 3.4], [-8.4, 57, 2.3, 7.5], [11, 63, 2, 4.4], [-9.8, 77, 2.4, 3.4], [7.4, 84, 2.1, 6.4], [-10, 93, 2.2, 5], [8.6, 101, 2.4, 3.4]] });
  c.view('wide', { d: Z(4), back: 0, up: 1.8, side: 1.6, look: [Z(24), 7], fam: [Z(4) + 6.8, 0.46], cast: {} }); c.view('play', { d: Z(104.5), back: 0, up: 2.4, side: 1.6, look: [Z(146), 3], fam: [Z(104.5) + 6.8, 0.46], cast: {}, pace: 2.6 });
});
