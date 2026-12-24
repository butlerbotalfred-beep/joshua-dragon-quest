// 2.3 Owl Village: somewhere to be glad you came. No fights: nine lamps, three Elders, one letter.
import { chapter } from '../sim/chapter.js';
import { setPart } from '../sim/parts.js';
import { say } from '../sim/beats.js';
import { along, turnTo } from '../sim/canopy.js';
import { acornToss } from '../sim/festival.js';
import { dist, yawTo } from '../core/math.js';
const S = (g, id) => g.s.parts[id].st;
export default chapter('2.3', (c) => {
  c.look('canopy-lamps'); c.lights = [[0, 'canopy-lamps']]; c.skyline = false; c.cast = ['dragon']; c.world.fall = 5; c.ground = 'bough'; c.world.voidY = -16;
  const T1 = 9, Y2 = 9.4;
  c.route([[0, 0, 0, 3.4], [5, 18, .2, 2.4], [-4, 40, .8, 2.4], [5, 62, 1.4, 2.4], [0, 80, 1.8, 7], [0, 90, 1.8, 7], [6, 98, 2.4, 2.4], [15, 110, 4, 2.4], [8, 124, 5.8, 2.4], [-7, 128, 7, 2.4], [-14, 140, 8.2, 2.4], [-6, 152, T1, 3], [0, 160, T1, 7], [0, 171, T1, 7], [1.7, 174.5, T1, 6], [1.7, 178.4, T1, 4.4], [0, 186, Y2, 9], [0, 204, Y2, 10], [0, 222, Y2, 9], [0, 232, Y2, 4], [8, 244, 11, 2.2], [4, 260, 14, 2.2], [0, 270, 15, 5]], { kind: 'void' });
  const L = c.length, Z = (z, x = 0) => c.world.progress(x, z).d;
  c.say(20, '2.3p', 1, 3); c.beat({ k: 'walk', d: 0 });

  // nine lamps up the Great Stair, and each one burns only for a few breaths until all nine do
  const D0 = Z(95, 3), D1 = Z(152, -6), N = 9, lamps = Array.from({ length: N }, (_, i) => c.at(D0 + (D1 - D0) * i / (N - 1), i % 2 ? 1.7 : -1.7)), ids = lamps.map((p, i) => { c.part('lamp' + i, 'lamp', p, { r: 1.5, on: { dark: { spark: 'lit', littleSun: 'lit', comet: 'lit', greatFlame: 'lit' } }, seed: i, see: 'stairlamp' }); return 'lamp' + i; }), BURN = { easy: 16, medium: 11.6, hard: 10.2 };
  c.init = (g) => { if (g.s.diff === 'easy') for (let i = 1; i < N; i += 2) g.s.parts[ids[i]].st = 'kept'; g.s.parts.perch01.n = 0; };
  const alight = (g) => ids.filter((id) => ['lit', 'kept'].includes(S(g, id))).length, base = (g) => (g.s.diff === 'easy' ? 4 : 0);
  c.step((g) => { const s = g.s; if (s.beat.i !== 1 || s.beat.st !== 'on') return; const n = alight(g); s.vars.most = Math.max(s.vars.most || 0, n - base(g)); for (const id of ids) { const p = s.parts[id]; if (p.st !== 'lit') continue; if (!p.fed) { p.fed = 1; if (s.comet) s.comet.t += s.diff === 'easy' ? 1.7 : .9; if (n < N) g.ev('lampnote', { n, x: g.def.parts[id].x, y: g.def.parts[id].y + 2, z: g.def.parts[id].z }); } if (n < N && p.t > BURN[s.diff]) { p.fed = 0; setPart(g, id, 'dark'); } } if (n === N) for (const id of ids) if (S(g, id) === 'lit') setPart(g, id, 'kept'); });
  const go = c.at(D0 - 3.4), stairBot = (g, h, inp, bot) => { if (g.s.comet) { const d = g.world.progress(h.x, h.z, g.s.prog, h.y).d, p = c.at(Math.min(D1 + 3, d + 2.2)); bot.go(g, h, p.x, p.z, inp, .05); return; } if (h.id !== 'joshua' && h.id !== 'daniel') { inp.pick = 'joshua'; return; } const d = g.world.progress(h.x, h.z, g.s.prog, h.y).d; if (d > D0 - 2.4) { const p = c.at(Math.max(D0 - 3.4, d - 2.2)); bot.go(g, h, p.x, p.z, inp, .05); return; } if (dist(h, go) > .8) return bot.go(g, h, go.x, go.z, inp, .3); if (alight(g) > base(g) || g.s.cdT.comet > 0) return; if (turnTo(h, c.at(D0), inp)) bot.hit('rb', .07); };
  c.beat({ k: 'puzzle', d: Z(86), goal: 0, learn: ['comet'], bot: (g, h, inp, bot) => { if (bot.idle > 0) return true; stairBot(g, h, inp, bot); return true; }, solved: (g) => alight(g) === N, steps: [
    { who: 'joshua', act: 'comet', at: lamps[0], done: (g) => !!g.s.comet || !!g.s.vars.ran && true || alight(g) === N, skip: () => {} }, { who: 'joshua', act: 'comet', at: lamps[4], done: (g) => (g.s.vars.most || 0) >= 5 - (g.s.diff === 'easy' ? 2 : 0), skip: () => {} }, { who: 'joshua', act: 'comet', at: lamps[8], done: (g) => alight(g) === N, skip: (g) => { for (const id of ids) g.s.parts[id].st = 'kept'; } }] });
  c.step((g) => { const v = g.s.vars; if (g.s.comet && g.s.beat.i === 1 && !v.ran) { v.ran = 1; say(g, c.lines('2.3p', 4, 6)); } });
  // one house after another, all the way up
  c.beat({ k: 'set', d: Z(152, -6), trig: 60, free: true, s: 18, start: (g) => { g.ev('village', {}); g.show(11, [[-3, 5.4, 80, 8, 4.4, 104, 50], [-8, 13, 92, 8, 7, 124, 50], [7, 21, 118, -6, 9.6, 160, 48], [11, 27, 152, 0, 9, 206, 46]]); }, step: (g, t) => { g.s.vars.windows = Math.min(1, t.t / 9.5); } });

  // the three Elders. One hates the draft, one hates the light, one will not sit by whoever snores
  const door = Z(177.4), perch = [-3.4, 0, 3.4].map((x) => ({ x, z: 176, yaw: Math.PI })), shutter = { x: -6, z: 168, yaw: 1.57 }, light = { x: 6, z: 168.5, yaw: 0 }; perch.forEach((p, i) => c.box({ ...p, z: 176.3 }, .9, 1.5, .8, { y: T1, see: 'elderperch', surf: 'wood', seed: i })); perch.forEach((p) => c.box({ ...p, z: 176.3 }, .9, 2.4, .8, { y: T1 + 1.5, see: false, surf: 'wood' }));
  c.gate('elderdoor', 'wall', door, { shut: ['shut'], wide: 12, high: 7, thick: .5, see: 'elderdoor' });
  c.part('eldlamp', 'lamp', light, { y: T1, r: 2 }); c.part('shutter', 'prop', shutter, { y: T1, st: 'open', on: { open: { use: 'held' }, held: { use: 'open' } }, use: true, who: ['michael'], r: 1.8, see: 'shutter' });
  for (const [id, x] of [['perch01', -1.7], ['perch12', 1.7]]) c.part(id, 'prop', { x, z: 174.3, yaw: 0 }, { y: T1, st: 'a', on: { a: { use: 'b' }, b: { use: 'a' } }, off: (g) => g.s.t < (g.s.vars.moved || 0), use: true, r: 1.35, see: 'elderbell' });
  // order holds who sits left, in the middle and right: a hates the draft, b hates the light and snores, d wants no neighbor who snores
  const order = (g) => g.s.vars.order || (g.s.vars.order = ['a', 'd', 'b']), swap = (i) => (g) => { const o = order(g); [o[i], o[i + 1]] = [o[i + 1], o[i]]; g.s.vars.moved = g.s.t + 1.1; g.ev('eldermove', { i, who: [o[i], o[i + 1]] }); }; c.parts.perch01.did = swap(0); c.parts.perch12.did = swap(1);
  c.elders = (g) => { const o = order(g), open = S(g, 'shutter') === 'open', lit = S(g, 'eldlamp') === 'lit', b = o.indexOf('b'), d = o.indexOf('d'); return { order: o, a: open && o.indexOf('a') < 2 ? 'draft' : lit ? 'well' : 'dark', b: lit && b === 2 ? 'light' : lit ? 'snores' : 'dark', d: Math.abs(b - d) === 1 ? 'noise' : lit ? 'well' : 'dark' }; };
  const right = (g) => { const q = order(g).join(''); return q === 'bad'; }, content = (g) => { const e = c.elders(g); return e.a === 'well' && e.b === 'snores' && e.d === 'well'; };
  c.step((g, dt) => { const s = g.s, v = s.vars; if (s.beat.i !== 3 || s.beat.st !== 'on') return; const m = s.heroes.michael; if (S(g, 'shutter') === 'held' && s.diff !== 'easy' && dist(m, shutter) > 2.2) { setPart(g, 'shutter', 'open'); } if (S(g, 'shutter') === 'held' && !g.isPlayer('michael') && s.diff !== 'easy') m.ai = { asked: { x: shutter.x + 1.1, z: shutter.z, y: T1 } }; const e = c.elders(g), k = e.a + e.b + e.d; if (k !== v.mood) { v.mood = k; g.ev('elders', e); } v.sit = content(g) ? (v.sit || 0) + dt : 0; if (v.sit > 1.6) setPart(g, 'elderdoor', 'open'); });
  const press = (id, who) => ({ act: 'use', who });
  c.beat({ k: 'puzzle', d: Z(166), goal: 1, say: c.lines('2.3p', 7, 9), solved: (g) => S(g, 'elderdoor') === 'open', end: (g) => { g.s.heroes.michael.ai = {}; }, steps: [
    { who: 'daniel', act: 'spark', at: light, from: { x: 3, z: 167 }, done: (g) => S(g, 'eldlamp') === 'lit', skip: (g) => { g.s.parts.eldlamp.st = 'lit'; } },
    { act: 'use', at: perch[1], done: right, skip: (g) => { g.s.vars.order = ['b', 'a', 'd']; }, bot: (g, h, inp, bot) => { const o = order(g).join(''), id = { adb: 'perch12', abd: 'perch01', dab: 'perch12', dba: 'perch01', bda: 'perch12' }[o]; if (!id) return; const p = c.parts[id]; if (dist(h, p) > 1) return bot.go(g, h, p.x, p.z - .5, inp, .5); bot.hit('rb', .07); bot.idle = .9; } },
    { who: 'michael', act: 'use', at: shutter, done: (g) => S(g, 'shutter') === 'held' || S(g, 'elderdoor') === 'open', skip: (g) => { g.s.parts.shutter.st = 'held'; } }, { act: 'wait', at: perch[1], done: (g) => S(g, 'elderdoor') === 'open', skip: (g) => { g.s.parts.elderdoor.st = 'open'; } }] });

  // the post office: five chimes, and the castle's tune is painted on the wall
  const post = { x: 0, z: 197, yaw: 0 }, chimes = [0, 1, 2, 3, 4].map((i) => ({ x: -4.4 + i * 2.2, z: 200 - Math.abs(i - 2) * .5, yaw: Math.PI })); chimes.forEach((p, i) => c.part('chime' + i, 'prop', p, { y: Y2, st: 'still', on: { still: { use: 'ringing', strike: 'ringing', spark: 'ringing', frost: 'ringing' } }, after: { ringing: [.7, 'still'] }, use: true, r: 1.15, n: i, see: 'chime' }));
  c.part('tune', 'prop', { x: -5.2, z: 205.4, yaw: Math.PI }, { y: Y2, st: 'silent', r: 0, see: 'tunewall' }); const TUNES = [[0, 2, 3], [1, 2, 4], [0, 1, 3], [0, 2, 4]], tune = (g) => TUNES[g.s.seed % 4]; c.tune = tune;
  chimes.forEach((_, i) => { c.parts['chime' + i].did = (g) => { const v = g.s.vars, t = tune(g); g.ev('chime', { n: i, x: chimes[i].x, y: Y2 + 2, z: chimes[i].z }); if (S(g, 'tune') === 'rung' || g.s.beat.i !== 4) return; const k = v.rung || 0; if (t[k] === i) { v.rung = k + 1; if (v.rung === 3) { setPart(g, 'tune', 'rung'); g.ev('chord', { t }); } } else { v.rung = t[0] === i ? 1 : 0; if (k) g.ev('wrongnote', {}); } }; });
  c.beat({ k: 'puzzle', d: Z(193), steps: [0, 1, 2].map((i) => ({ act: 'use', at: post, done: (g) => (g.s.vars.rung || 0) > i || S(g, 'tune') === 'rung', skip: (g) => { g.s.vars.rung = 3; g.s.parts.tune.st = 'rung'; }, bot: (g, h, inp, bot) => { const p = chimes[tune(g)[g.s.vars.rung || 0]], w = { x: p.x, z: p.z - 1 }; if (dist(h, w) > .35) return bot.go(g, h, w.x, w.z, inp, .3); bot.hit('rb', .07); bot.idle = .8; } })) });
  c.beat({ k: 'scene', d: Z(194), trig: 30, goal: 2, stage: { at: { x: 0, z: 194, y: Y2, yaw: 0 } }, choices: [[1, 2], [3, 4], [5, 6], [7, 8]], keeps: 'letter', owl: { at: [.9, 2.1, .02], from: [7, 14, 6] } });

  // the village with its lamps lit: an acorn toss run by a very serious owlet, a rope loop, two lost owlets
  const stand = { x: 6.6, z: 206, yaw: 1.2, fy: Y2 }, bask = { x: 12.6, z: 208.4, yaw: 0 }; acornToss(c, { stand, basket: bask, y: Y2, while: (g) => g.s.prog >= Z(186) && g.s.beat.i >= 6 }); c.part('berry4', 'berry', { x: 7.6, z: 203.6, yaw: 0 }, { y: Y2, off: (g) => (g.s.vars.hits || 0) < 3 });
  const loop = [[-10.8, 205, 9.9], [-13.6, 208.6, 10.6], [-13.8, 213, 11.3], [-10.8, 216.4, 11.9]]; loop.forEach(([x, z, y], i) => c.cyl({ x, z, yaw: 0 }, i === 3 ? 1.5 : 1.05, .4, { y: y - .4, see: 'ropestep', surf: 'wood', seed: i })); c.part('berry3', 'berry', { x: -10.8, z: 216.4, yaw: 0 }, { y: 11.9 });
  const nest = { x: 14, z: 222, yaw: 0 }; c.box({ x: 11, z: 221, yaw: 1.4 }, 1.1, .4, 4, { y: Y2 - .4, see: 'plankbridge', surf: 'wood' }); c.cyl(nest, 2, .5, { y: Y2 - .5, see: 'ropestep', surf: 'wood', seed: 9 }); c.part('owlets', 'friend', nest, { y: Y2 });
  c.part('spectacles', 'treasure', { x: -7.6, z: 190, yaw: 0 }, { y: Y2, keepsake: 'spectacles' });
  const wish = [['use', stand], ['reach', c.parts.berry3]];
  c.beat({ k: 'explore', d: Z(205), trig: 40, to: Z(231), bot: (g, h, inp, bot) => { const v = g.s.vars; if (!bot.o.explore || (v.hits || 0) >= 3 || g.s.beat.t > 60 || bot.want) return false; if (dist(h, stand) > 1.2) { bot.go(g, h, stand.x, stand.z, inp, .5); return true; } const p = g.s.parts.tossbasket, w = { easy: .9, medium: 1.3, hard: 1.8 }[g.s.diff]; if (S(g, 'toss') === 'ready' && Math.abs(Math.sin((g.s.t + .7) * w)) < .28 && !(v.flight > 0)) bot.hit('rb', .07); return true; } });
  c.beat({ k: 'walk', d: Z(232), goal: 3, to: L - 6 }); c.part('telescope', 'prop', { x: 1.6, z: 271.5, yaw: 0 }, { y: 15, r: 0, see: 'telescope' });
  c.beat({ k: 'talk', d: L - 5, lookout: true, start: (g) => g.show(9.5, [[-1.6, 17.4, 262, 3, 12, 390, 50], [0, 17.6, 268, 5, 13, 390, 34], [1.4, 17.6, 273, 5, 14, 390, 13], [1.5, 17.6, 273.4, 1, 13.4, 390, 10]]) });
  c.part('berry0', 'berry', c.at(30, -1.8), {}); c.part('berry1', 'berry', { x: -5.6, z: 88, yaw: 0 }, { y: 1.8 }); c.part('berry2', 'berry', { x: 5.4, z: 163, yaw: 0 }, { y: T1 });
  c.box({ x: -5.2, z: 206.5, yaw: 0 }, 2.4, 1.6, .55, { y: Y2, see: false, surf: 'wood' }); c.dress('owlvillage', {}); c.view('wide', { d: Z(185), back: 0, up: 2.4, side: 3.4, look: [Z(214), 2.6, -1], fam: [Z(185) + 6.8, 1.54], cast: {} }); c.view('play', { d: Z(82), back: 0, up: 2.1, side: 2, look: [Z(128, -7), 3], fam: [Z(82) + 6.8, 0.7], cast: {}, pace: 2.6 });
});
