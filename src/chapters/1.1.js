// 1.1 The Quiet Road: the first walk into a world on pause. Awe before danger.
import { chapter } from '../sim/chapter.js';
import { setPart } from '../sim/parts.js';
export default chapter('1.1', (c) => {
  c.look('woods-day'); c.lights = [[0, 'lane'], [306, 'woods-day', 40]]; c.ground = { path: 'earth', ground: 'meadow', steep: 'rock', pathScale: .24, scale: .33, bare: 60, then: { at: 304, path: 'floor', ground: 'moss' } }; c.skyline = { h: 46, base: 2 };
  c.dress('lane', { from: 0, to: 296, gaps: [[147, 176], [176, 210], [208, 220], [222, 266, -1], [222, 268, 1], [264, 272], [288, 304]] }); c.dress('woods', { from: 306 }); c.dress('motes', { kind: 'pollen' }); c.dress('sign', { d: 8, side: 3.8, yaw: .4 });
  c.dress('crystals', { at: [[17, -4.4, 1, 1], [46, 4.6, .9, 2], [70, -4.8, 1.1, 3], [97, 4.4, 1, 4], [186, -9.5, 1.2, 5], [199, 9.4, 1.1, 6], [229, 7.5, .8, 7], [334, 4.6, .8, 8], [366, -4.8, 1, 9], [392, 5, .8, 10], [421, -4.6, 1.2, 11], [440, 9, 1.3, 12], [455, -8.6, 1.2, 13], [490, 4.6, .9, 14]] });
  c.route([[0, 0, 0, 3.4], [5, 45, 0, 3.4], [-4, 95, .4, 3], [-8, 130, .4, 2.8], [-4, 150, 0, 4], [-4, 170, 0, 4], [2, 192, 2.4, 9], [6, 214, 2.4, 3], [2, 236, 2.6, 6.5], [-4, 262, 2.6, 5], [-8, 288, 2.6, 2.6], [-6, 308, 2.6, 2.6], [6, 334, 2.2, 3.2], [16, 372, 1.6, 3], [10, 412, 1.2, 3], [4, 446, 1, 8], [10, 482, .6, 3], [18, 520, .4, 6]], { kind: 'hill', rise: 5.5, from: 1.5, to: 12 });
  c.trees(306, 520, { step: 4.6, clear: [[437, 455]] }); c.trees(300, 520, { step: 9, near: 14, far: 30, r: [1.8, 3] }); c.trees(0, 300, { see: 'oak', step: 15, near: 5, far: 22, r: [.34, .6], gap: 6, h: 6, tall: 8, clear: [[222, 262]] });
  // the ford: a pool across the road, and a fall on the far side with the road going on above it
  const POOL = [151, 157], TOP = 2.4;
  const GAP = [294, 300]; c.world.fall = 7;   // the ditch is a fall, not a place to stand in
  c.shape((x, z, n, y) => { const wide = n.off < 11; if (n.d < POOL[0]) return y; if (n.d < POOL[1] && wide) return Math.min(y, -2.2 + Math.max(0, n.off - 6) * .8); if (n.d < 176) return y - n.y + TOP + (n.off < 6 ? 0 : 0); if (n.d > GAP[0] && n.d < GAP[1] && n.off < 9) return -6; return y; });
  c.beat({ k: 'walk', goal: 0 }).beat({ k: 'talk', d: 40 });
  // bramble arch
  c.gate('brambles', 'bramble', 118, { goal: 0 }); c.beat({ k: 'gate', d: 118, part: 'brambles', say: c.lines('1.1p', 1, 2) });
  // the ford
  const pool = c.at(154), falls = c.at(156.75); pool.fy = -.25; falls.fy = 0;
  c.part('pool', 'pool', pool, { r: 4, off: (g) => g.s.parts.falls.st !== 'frozen' }); c.part('falls', 'falls', falls, { r: 3 });
  c.water(pool, 11, 3.9, -.25, { part: 'pool' }); c.box(pool, 11, .3, 3.9, { y: -.5, when: ['pool', 'frozen'], surf: 'ice', see: 'ice' });
  for (let i = 0; i < 7; i++) { const p = c.at(154.9 + i * .42); c.box(p, 2.6 - i * .08, .36 * (i + 1), .5, { y: -.3, when: ['falls', 'frozen'], surf: 'ice', see: 'icestep' }); }
  c.box(c.at(149.9), 12, 3, .3, { y: -.6, when: ['pool', 'wet', 'freezing'], see: false });      // nobody walks into the brook by accident
  c.beat({ k: 'puzzle', d: 150, past: 164, goal: 1, steps: [
    { who: 'vanessa', act: 'frost', at: { ...falls }, from: c.at(148.7), done: (g) => g.s.parts.falls.st === 'frozen', skip: (g) => { g.s.parts.falls.st = 'frozen'; } },
    { who: 'vanessa', act: 'frost', at: { ...pool }, from: c.at(148.7), done: (g) => g.s.parts.pool.st === 'frozen', skip: (g) => { g.s.parts.pool.st = 'frozen'; } }] });
  // the market green
  c.beat({ k: 'fight', d: 184, at: c.at(192), r: 9, more: { hard: { runner: 1 } }, max: { easy: 1, medium: 2, hard: 3 }, gap: 1.6 });
  // the milestone boulder
  c.gate('milestone', 'boulder', 214, { thick: 1.1 }); c.beat({ k: 'gate', d: 214, part: 'milestone' });
  // Thimble Row, and one long string with four ends
  c.beat({ k: 'explore', d: 222, to: 246, goal: 2, say: c.lines('1.1q', 1, 3) });
  const e1 = c.at(240, -7.2), e2 = c.at(248, 6.6), e3 = c.at(253, -7), wall = c.at(258, 6.4);
  c.part('end-bramble', 'bramble', e1, { r: 1.6 }); c.part('end-drip', 'drip', e2, { r: 1.8 }); c.part('end-chimney', 'boulder', e3, { r: 1.6 });
  const w0 = c.at(246.5, 9.2), w1 = c.at(250, 9.2), w2 = c.at(259.2, 9.2);
  c.box(w0, .7, 1.05, .8, { see: 'crate' }); c.box(w1, .55, 2.05, 2.6, { see: 'gardenwall' }); c.box(w2, .55, 2.05, 1.2, { see: 'gardenwall' }); c.part('end-ridge', 'mark', w2, { y: undefined, r: 1.1, tall: 5, ridge: true });
  const ends = ['end-bramble', 'end-drip', 'end-chimney', 'end-ridge'], ok = (g, i) => ['open', 'done'].includes(g.s.parts[ends[i]].st);
  c.gate('string', 'wall', 268, { shut: ['shut'], string: ends, wide: 17, high: 9 });
  c.step((g) => { if (g.s.parts.string.st === 'shut' && ends.every((e, i) => ok(g, i))) setPart(g, 'string', 'open'); });
  const step = (i, who, act, at, more = {}) => ({ who, act, at, done: (g) => ok(g, i), skip: (g) => { g.s.parts[ends[i]].st = i === 3 ? 'done' : 'open'; }, ...more });
  c.beat({ k: 'puzzle', d: 246, trig: 3, say: c.lines('1.1q', 4, 6), steps: [step(0, 'daniel', 'spark', e1), step(1, 'vanessa', 'frost', e2), step(2, 'michael', 'slam', e3), step(3, 'joshua', 'run', w2, { path: [c.at(244.4, 9.2), { ...w0, up: 1 }, { ...c.at(251.6, 9.2), up: 1 }, { ...w2, leap: 1 }] })], end: (g) => g.s.parts.string.st = 'open', skipTo: (g) => { g.s.parts.string.st = 'open'; } });
  // the rotten culvert: it falls under anybody who takes their time
  const mid = c.at(297); mid.fy = TOP; c.part('culvert', 'prop', { ...mid }, { st: 'whole', on: {}, after: { falling: [2.6, 'whole'] } });
  c.box(mid, 1.5, .3, 3.2, { y: 2.45, when: ['culvert', 'whole'], surf: 'wood', see: 'culvert' });
  const far = c.at(302.2, 1.6); c.part('log', 'log', far, { r: 1.7 }); c.box(mid, .75, .35, 4, { y: 2.45, when: ['log', 'down'], surf: 'wood', see: 'log' });
  c.step((g, dt) => { const p = g.s.parts.culvert; if (p.st !== 'whole' || g.s.parts.log.st === 'down') return; let on = 0; for (const h of g.heroes) if (h.on && Math.hypot(h.x - mid.x, h.z - mid.z) < 3.3) on = Math.max(on, 1); p.load = on ? (p.load || 0) + dt : 0; if (p.load > .34) { p.load = 0; setPart(g, 'culvert', 'falling'); } });
  c.beat({ k: 'gate', d: 292, part: 'log', open: ['down'], goal: 3, say: c.lines('1.1p', 3, 3), botStep: (g, h, inp, bot) => { if (h.id !== 'joshua') { inp.pick = 'joshua'; return; } if (g.world.progress(h.x, h.z, g.s.prog).d < 299) { const q = c.at(290.5); if (!bot.ready297) { if (bot.go(g, h, q.x, q.z, inp, .5)) bot.ready297 = 1; return; } const e = c.at(303); bot.go(g, h, e.x, e.z, inp); const at = g.world.progress(h.x, h.z, g.s.prog).d; if (at > 293.2 && !(h.cd.dash > 0)) bot.hit('y', .07, Math.atan2(e.x - h.x, e.z - h.z)); if (at < 291 && h.still > 0) bot.ready297 = 0; } else { if (bot.go(g, h, far.x, far.z, inp, 1.4)) bot.hit('rb', .07); } } });
  // the bend
  c.beat({ k: 'set', d: 316, to: 372, free: true, done: (g) => g.s.prog >= 372, step: (g, t) => { g.s.vars.slow = 1; if (t.t > 12 && !t.said) { t.said = 1; g.s.queue.push('1.1p-04'); } if (t.t > 15 && !t.beast) { t.beast = 1; g.ev('beast', {}); g.s.queue.push('1.1p-05', '1.1p-06'); } }, end: (g) => { g.s.vars.slow = 0; }, s: 45 });
  c.beat({ k: 'walk' });
  c.beat({ k: 'fight', d: 438, at: c.at(446), r: 10, want: 'alone', more: { hard: { runner: 2 } }, max: { easy: 2, medium: 3, hard: 5 }, start: (g) => { g.s.queue.push('1.1p-07'); } });
  const w2nd = c.at(512.8, 1.5); w2nd.yaw += 1.25; c.box(w2nd, 1.1, 1.4, 2, { see: 'wagon' });
  c.beat({ k: 'walk' }).beat({ k: 'scene', d: 508, lead: 3, owl: { at: [.35, 1.35], from: [6, 15, 5] }, letter: [1, 3], shots: { 0: 'owl', 1: 'group', 2: 'close:vanessa', 3: 'two:joshua' } });
  c.sleepers = [[14, 3.6, 'baker', 1.2], [22, -4, 'fiddler', -1], [31, 3.9, 'father', 2.2], [38, -3.8, 'lady', .5], [52, 4.2, 'lady', 2], [61, -4.2, 'baker', -.4], [66, 3.8, 'fiddler', 1.7], [79, -3.8, 'father', .1], [92, 3.8, 'lady', 1.1], [101, -3.7, 'fiddler', -1.3], [188, 8, 'baker', 2.4], [196, -8.4, 'lady', -.8], [226, 5.4, 'father', 2.7], [258, -6, 'lady', .4]];
  c.sleepers.forEach(([d, side, who, yaw], i) => { const p = c.at(d, side); p.yaw += yaw; c.part('sleeper' + i, 'sleeper', p, { who, r: 1.7, seed: i, find: who }); c.cyl(p, .75, 2.6, { see: false }); });
  // hidden: a berry on the baker's tray, one in the garden, one by the path; a stone in the hollow behind the fall
  c.part('berry0', 'berry', c.at(14.5, 2.4), { y: undefined }); c.part('berry1', 'berry', c.at(232, 8.4)); c.part('berry2', 'berry', c.at(402, -4.6)); const hol = c.at(163, 8.6); c.part('stone-lantern', 'stone', hol, { stone: 'lantern' });
  for (const [d, s, yaw] of [[226, -9.6, 1.57], [234, 10.4, -1.57], [240, -11, 1.57], [246, 12.4, -1.57], [251, -10.6, 1.57], [259, 13, -1.57]]) { const p = c.at(d, s); p.yaw += yaw; c.area(p, 4.6, { y: p.y + .1, soft: 5 }); c.box(p, 2.6, 4, 2.4, { see: 'cottage', seed: d }); }
  const wg = c.at(447, 4.5); wg.yaw += .5; c.box(wg, 1.1, 1.4, 2, { see: 'wagon' });
  c.view('wide', { d: 330, back: 7, up: 1.7, look: [352, 3.2], fam: [333], stand: { michael: [330.2, -1.3, .1], daniel: [331.4, .1, 0], joshua: [334.6, .5, .1, 3], vanessa: [331, 1.25, -.1] } }); c.view('play', { d: 402.5, back: -.4, side: -1.5, up: 1.25, fov: 40, look: [396, 1.05, .1], fam: [392], stand: { michael: [397.6, 1.35, -.08], vanessa: [397.9, -1.05, .05], daniel: [398.9, -.35, .1], joshua: [399.2, .75, -.1] } });
});
