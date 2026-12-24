// 0 The Last Basket: ten minutes that set up everything the game will pay off, and none of it feels like a lesson.
import { chapter } from '../sim/chapter.js';
import { setPart } from '../sim/parts.js';
import { say } from '../sim/beats.js';
import { yawTo, dist } from '../core/math.js';
const FAMILY = ['michael', 'vanessa', 'daniel'];
export default chapter('0', (c) => {
  c.look('meadow'); c.ground = { path: 'earth', ground: 'meadow', steep: 'meadow', pathScale: .24, scale: .3, bare: 60, trail: 1.5 }; c.skyline = { h: 60, base: -30 }; c.world.fall = 7;
  c.dress('meadow', { to: 178, flags: [4, 125], bushes: 150 }); c.dress('meadow', { from: 178, in: 10 }); c.dress('castle', { far: 175, up: -22, side: -14, size: 1.15 }); c.dress('picnic', { d: 206, side: -1 }); c.dress('motes', { kind: 'petals' });
  c.route([[0, 0, 0, 6], [5, 40, .6, 6], [0, 62, .2, 5], [-8, 100, 1.8, 6], [-14, 130, 2.6, 3], [-10, 160, 3.6, 3.2], [-2, 185, 5, 12], [4, 206, 6, 15], [8, 236, 6.4, 13], [10, 256, 6, 10]], { kind: 'hill', rise: 3.4, from: 1.5, to: 10 });
  const L = c.length, END = c.at(L), BROOK = [60, 64.5], rug = c.at(206), view = c.at(L - 5);
  // a brook across the road, and past the last wall the hill falls away to the valley
  c.shape((x, z, n, y) => { if (n.d > L - 3) { const u = (x - END.x) * Math.sin(END.yaw) + (z - END.z) * Math.cos(END.yaw); if (u > -2) { const t = Math.min(1, (u + 2) / 26); y = y * (1 - t) + (n.y - 24) * t; } } if (n.d > BROOK[0] && n.d < BROOK[1]) { const e = Math.min(n.d - BROOK[0], BROOK[1] - n.d); return Math.min(y, n.y + .1 - Math.min(1.6, e * 1.15 + .15) + Math.max(0, n.off - 14) * .5); } return y; });
  const br = c.at((BROOK[0] + BROOK[1]) / 2); c.water(br, 24, 2.4, br.y - .35); [[60.9, -.5], [62.3, .55], [63.7, -.35]].forEach(([d, s], i) => { const p = c.at(d, s); c.cyl(p, .72, 1.5, { y: p.y - 1.4, see: 'stepstone', seed: i, surf: 'stone' }); });
  c.beat({ k: 'scene', d: 0, goal: 0, stage: { stay: 1 }, film: 'castle', s: 50, lead: 9.4, rests: { '0a-01': 4.6, '0a-02': 4.8, '0a-03': 9.8, '0a-04': 7.6 } });
  // four baskets, four people
  const bk = (id, at, who, o = {}) => c.part('basket-' + id, 'basket', at, { who: [who], on: { empty: { use: 'full' } }, r: 1.8, ...o });
  bk('joshua', c.at(70, 3.2), 'joshua'); const wall = c.at(96, 6.6); c.box(wall, .5, 1.9, 6, { see: 'gardenwall' }); bk('vanessa', wall, 'vanessa', { y: undefined, r: 2.4, high: 1.9 }); bk('michael', c.at(126, -1.6), 'michael', { off: (g) => g.s.parts.cart.st !== 'open' }); bk('daniel', c.at(163.6, 1.4), 'daniel');
  c.say(3, '0p', 1, 2); c.say(34, '0p', 3, 4); c.say(118, '0p', 6, 9);
  const cart = c.gate('cart', 'prop', 130, { st: 'shut', on: { shut: { use: 'heaving' } }, after: { heaving: [1.6, 'open'] }, use: true, who: ['michael'], r: 2.4, thick: 1.4, wide: 12, shut: ['shut', 'heaving'] });
  c.beat({ k: 'walk', d: 1, to: 152, bot: (g, h, inp, bot) => { if (g.s.parts.cart.st !== 'shut' || g.s.prog < 122) return false; if (h.id !== 'michael') { inp.pick = 'michael'; return true; } if (bot.go(g, h, cart.x, cart.z, inp, 2.2)) bot.hit('rb', .07, yawTo(h.x, h.z, cart.x, cart.z)); return true; } });
  // the thorn hedge: only somebody small gets under it, and the latch is on the other side
  const latch = c.at(164.5); c.gate('hedge', 'prop', 161, { st: 'shut', on: {}, only: 'daniel', wide: 18, high: 3, thick: .8, crawl: 1 }); c.part('latch', 'lever', latch, { on: { off: { use: 'on' } }, who: ['daniel'], r: 2, did: (g) => setPart(g, 'hedge', 'open', 'daniel') });
  c.beat({ k: 'gate', d: 160, part: 'hedge', at: latch, act: 'use', say: c.lines('0p', 5), end: (g) => { for (const w of ['joshua', 'vanessa', 'michael', 'daniel']) if (g.s.parts['basket-' + w].st !== 'full') setPart(g, 'basket-' + w, 'full', w); }, skipTo: (g) => { g.s.parts.cart.st = 'open'; } });
  c.beat({ k: 'scene', d: 204, goal: 1, stage: { at: rug, marks: { joshua: [-1.1, -.6], daniel: [.9, -1], vanessa: [-.4, .9], michael: [1.4, .5] } } });
  // from here until the wave has gone over, the player is Joshua
  c.only = (g) => g.s.beat.i === 4 || g.s.beat.i === 5;
  const wait = (g) => { for (const id of FAMILY) { const h = g.s.heroes[id]; if (!g.isPlayer(id)) h.ai = { asked: { x: h.x, z: h.z, y: h.y } }; } };
  c.pass = { height: 27 }; c.camera = (g) => { const t = g.s.beat; if (g.s.beat.i === 4 && t.go) return g.s.beat.t - t.go < 9.8 ? { yaw: view.yaw, pitch: -.1, up: 2.4, dist: 7, fov: 60 } : { yaw: view.yaw + .07, pitch: -.05, up: 2.4, dist: 8.4, fov: 27 }; if (g.s.beat.i === 5) return { yaw: view.yaw, dist: 7.6, pitch: .06, up: 1.7, fov: 52 }; return null; };
  const T = [[0, (g) => g.ev('hush', {})], [1, (g) => say(g, ['0q-01'])], [4, (g) => say(g, ['0q-02'])], [5.5, (g) => g.ev('dragonpass', { x: view.x, z: view.z, yaw: view.yaw })], [10.2, (g) => g.ev('dragonland', {})], [11.6, (g) => g.ev('roar', {})], [13.6, (g) => { g.ev('streaks', {}); say(g, ['0q-03']); }], [17.5, (g) => say(g, ['0q-04'])]];
  c.beat({ k: 'set', d: 200, s: 50, free: true, to: L - 4, start: (g) => { g.become('joshua'); wait(g); }, step: (g, t) => { if (!t.go) { if (g.s.prog >= L - 14 || t.t > 16) t.go = t.t; return; } const q = t.t - t.go; t.n = t.n || 0; while (t.n < T.length && q >= T[t.n][0]) T[t.n++][1](g); t.done = q > 22; }, done: (g, t) => t.done });
  // twelve seconds to run. Nobody can be late: if Joshua does not come, they come for him
  c.beat({ k: 'set', d: 200, music: 'none', s: 40, goal: 2, start: (g, t) => { g.become('joshua'); wait(g); g.ev('binding', { x: END.x, z: END.z, time: 9.2 }); say(g, ['0q-05']); }, bot: (g, h, inp, bot) => { const m = g.s.heroes.michael; if (dist(h, m) > 1.6) bot.go(g, h, m.x, m.z, inp, .4); return true; },
    step: (g, t) => { const j = g.s.heroes.joshua, m = g.s.heroes.michael; if (!t.near && dist(j, m) < 2.4) { t.near = t.t; say(g, ['0q-06']); g.ev('holdon', {}); for (const id of FAMILY) if (!g.isPlayer(id)) g.s.heroes[id].ai = { asked: { x: j.x, z: j.z, y: j.y } }; } if (!t.near && t.t > 11) for (const id of FAMILY) if (!g.isPlayer(id)) g.s.heroes[id].ai = { asked: { x: j.x, z: j.z, y: j.y } }; if (t.near) { j.still = Math.max(j.still, .1); if (!t.over && t.t > Math.max(t.near + 2.6, 9)) { t.over = t.t; g.s.vars.bound = 1; g.ev('wave', { x: j.x, y: j.y, z: j.z }); } } }, done: (g, t) => t.over && t.t > t.over + 6,
    end: (g) => { g.s.vars.bound = 1; for (const h of g.heroes) h.ai = {}; }, skipTo: (g) => { g.s.vars.bound = 1; } });
  c.beat({ k: 'scene', d: 200, music: 'none', stage: { at: rug }, folk: { keeper: [.3, 2.2, undefined, 1] }, end: (g) => { for (const k of ['dash', 'spark', 'frost', 'slam']) g.learn(k); }, skipTo: (g) => { for (const k of ['dash', 'spark', 'frost', 'slam']) g.learn(k); } });
  // one gift each, and something in the meadow for each of them to answer
  const gift = (id, at, st, act, to, lines, who, o = {}) => c.part(id, 'prop', at, { st, on: { [st]: { [act]: to } }, r: 2.4, tall: 5, off: (g) => g.s.beat.i < 7, did: (g) => { g.s.vars[who] = 1; say(g, lines); }, ...o });
  const hat = c.at(224, -1), spout = c.at(213, -8), wreck = c.at(203, 8), lamp = c.at(211, 6);
  gift('hat', hat, 'here', 'dash', 'done', c.lines('0r', 1, 2), 'joshua'); gift('wreck', wreck, 'here', 'slam', 'done', c.lines('0r', 3, 5), 'michael', { r: 2.8 }); gift('spout', spout, 'flowing', 'frost', 'frozen', c.lines('0r', 6), 'vanessa', { r: 2.8 }); gift('two-lanterns', lamp, 'dark', 'spark', 'lit', c.lines('0r', 7, 11), 'daniel');
  c.box(wreck, 1.1, 1.2, 1.9, { see: 'wagon', when: ['wreck', 'here'] }); c.cyl(spout, .6, 1.3, { see: 'spout' }); c.cyl(lamp, .3, 1.5, { see: 'post' });
  const st = (who, act, id, at) => ({ who, act, at, done: (g) => g.s.vars[who] === 1, skip: (g) => { g.s.vars[who] = 1; g.s.parts[id].st = Object.values(c.parts[id].on[c.parts[id].st])[0]; } });
  c.beat({ k: 'puzzle', d: 200, goal: 3, steps: [st('joshua', 'dash', 'hat', hat), st('michael', 'slam', 'wreck', wreck), st('vanessa', 'frost', 'spout', spout), st('daniel', 'spark', 'two-lanterns', lamp)] });
  // the first Hollow: the first crack always closes again, so that everybody sees what the Keeper means
  c.beat({ k: 'fight', d: 208, goal: 4, at: c.at(218), r: 10, exact: true, more: { hard: { runner: 2 } }, max: { easy: 1, medium: 1, hard: 2 }, start: (g) => { g.s.fight.said = 1; say(g, c.lines('0s', 1, 2)); }, each: (g, F) => { for (const f of g.s.foes) if (!F.closed && f.cracked && f.cracked.t > .3) { F.closed = 1; f.shell = f.max * .4; f.cracked = null; g.ev('mended', { id: f.id }); say(g, c.lines('0s', 3, 4)); } }, end: (g) => say(g, c.lines('0s', 5, 6)) });
  c.beat({ k: 'scene', d: 216, music: 'none', stage: { at: c.at(220) }, folk: { keeper: [.3, 2.2] } });
  c.trees(4, 158, { see: 'oak', step: 17, near: 6, far: 24, r: [.34, .6], gap: 6, h: 6, tall: 8, clear: [[84, 106]] });
  for (let i = -3; i <= 3; i++) { const p = c.at(L - 1.2, i * 3.6); c.box(p, 1.8, .85, .35, { see: 'lowwall' }); }
  c.box(c.at(L - .7), 40, 9, .3, { see: false, clear: 1 });   // nobody goes over the wall and down the hill
  c.view('wide', { d: 208, back: 0, up: 2.3, side: 2.2, look: [L, 1.9], fam: [214.8, 0.82], cast: {} }); c.view('play', { d: 58, back: 7, up: 2.3, look: [84, 1.2], fam: [57.8, -0.5], cast: {}, pace: 2.6 });
});
