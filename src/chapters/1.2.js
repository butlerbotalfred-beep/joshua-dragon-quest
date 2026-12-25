// 1.2 The Old Oak: one tree, hollow, as big as a church, and somebody has decorated it.
import { chapter } from '../sim/chapter.js';
import { setPart, fillSlot } from '../sim/parts.js';
import { carry } from '../sim/botkeys.js';
import { makeBoss, bossMoves } from '../sim/boss.js';
import { makeFoe } from '../sim/foes.js';
import { say } from '../sim/beats.js';
import { yawTo } from '../core/math.js';
export default chapter('1.2', (c) => {
  const C = { x: 0, z: 88 }, R = 15, SR = 11.4, F1 = 1.2, F2 = 5.4, Y1 = 9.5, Y2 = 15, Y3 = 17.1, TOP = 22.4;      // the tree's middle, its inside, the stair, and the floors
  const on = (a, r = SR) => [C.x + Math.sin(a) * r, C.z + Math.cos(a) * r], arc = (a, b, y0, y1, n) => Array.from({ length: n }, (_, i) => { const t = i / (n - 1); return [...on(a + (b - a) * t), y0 + (y1 - y0) * t, 1.5]; });
  c.world.fall = 5; c.look('oak'); c.lights = [[0, 'woods-day'], [70, 'oak', 10]]; c.oak = { ...C, R, F1, F2, TOP };
  c.route([[0, 0, 0, 3], [6, 25, .5, 3], [3, 48, 1, 3.4], [0, 66, F1, 3], [0, 76, F1, 5], [0, 82, F1, 3], [0, 86, F2, 5], [1, 91.4, F2, 5], [6, 91.6, F2, 2.5], ...arc(1.28, -2.62, Y1, Y2, 15), [...on(-3.05), Y2, 3], ...arc(-3.55, -6.05, Y3, TOP, 10), [...on(-6.2, 8), TOP, 5], [C.x + 2, C.z + 1, TOP, 7]], { kind: 'hill', rise: 6, from: 1.5, to: 12 });
  c.shape((x, z, n, y) => { const r = Math.hypot(x - C.x, z - C.z); if (r < R + 1) return z < 84 ? F1 : F2; if (z > 74) return F1 + Math.min(11, (z - 74) * 1.7); return n.d > 74 ? y - n.y + F1 : y; });
  const D = (a, y) => c.world.progress(...on(a), -1, y).d, dStair = D(1.28, Y1), dLand = D(-3.05, Y2), dUp = D(-3.55, Y3), dTop = D(-6.05, TOP);
  // the wall of the tree, with a door where the roots part
  for (let i = 0; i < 36; i++) { const a = i / 36 * 6.2832; if (Math.abs(a - Math.PI) < .2) continue; const [x, z] = on(a, R + .9); c.solid({ x, z, y: 0, yaw: a, hx: 1.5, hz: .9, h: TOP + 1.2, see: false, surf: 'wood', clear: 1 }); }
  // outside: roots and silk
  c.trees(0, 58, { step: 6 }); const silk = c.at(62); c.beat({ k: 'walk' });
  c.beat({ k: 'scene', d: 60, goal: 0, stage: { ahead: 3 }, start: (g) => { const j = g.s.heroes.joshua; j.caught = 1; j.taken = 1; j.x = silk.x; j.z = silk.z; j.y = c.world.height(silk.x, silk.z) + .9; if (g.leader() === j) g.become('vanessa'); g.ev('hung', { id: 'joshua' }); }, step: (g) => { const s = g.s.scene, j = g.s.heroes.joshua; if (j.taken && (!s || s.n >= 5)) { j.taken = j.caught = 0; g.ev('freed', { id: 'joshua', by: 'vanessa' }); } }, end: (g) => { const j = g.s.heroes.joshua; j.taken = j.caught = 0; } });
  c.box(silk, 4, 5, .2, { see: 'silk', pass: true });
  // two root-stones and a broken stair
  const px = 0, S1 = { x: px, z: 80.9, yaw: 0 }, S2 = { x: px, z: 83.15, yaw: 0 }; c.box({ x: px, z: 83, yaw: 0 }, 1.5, 2.1, 1.1, { y: F1, see: 'oldstair' });
  c.def = null; c.blocks = [{ id: 'root-a', x: -5, z: 78.5, r: .72, h: 1.05, w: 3, look: 'stone' }, { id: 'root-b', x: 5.5, z: 79, r: .72, h: 1.05, w: 3, look: 'stone' }, { id: 'bundle', x: C.x, z: C.z, y: -40, r: .6, h: 1, w: 3, look: 'stone', hidden: 1 }];
  c.part('step-a', 'slot', S1, { y: F1, r: 1.7 }); c.part('step-b', 'slot', S2, { y: F1 + 2.1, r: 1.5 });
  // for the bots: round to the front of the stones, and up over them
  const climbTo = (h) => (h.y > F1 + 1.9 ? null : h.y > F1 + .6 ? S2 : Math.abs(h.x) < .45 && h.z < 80.6 ? S1 : h.z < 79.7 ? { x: 0, z: 78.4 } : { x: h.x < 0 ? -2.6 : 2.6, z: 78.4 });
  c.way = (g, h) => { const i = g.s.beat.i; if (i < 3 || i > 10 || !h.on) return null; if (h.y < F2 - .3) return climbTo(h) || { x: 0, z: 86.5 }; if (i < 5 || h.y > F2 + .5) return null; const lane = Math.abs(h.z - 91.6) < .9; return lane && h.x < 3.7 ? { x: 4.8, z: 91.6 } : h.x > 3.2 ? { x: h.z > 94.2 ? 2.2 : h.x, z: 95 } : { x: 2.4, z: 91.6 }; };
  const put = (id, block, at) => ({ who: 'michael', act: 'lift', at, done: (g) => g.s.parts[id].st === 'filled', skip: (g) => fillSlot(g, id, g.s.blocks.find((b) => b.id === block)), bot: carry((g) => (g.s.blocks.find((b) => b.id === 'root-a').stuck ? 'root-b' : 'root-a'), at, 0, (g, h) => (id === 'step-b' ? climbTo(h) : null)) });
  c.beat({ k: 'puzzle', d: 76, trig: 4, goal: 1, past: c.world.progress(0, 87).d, learn: ['lift'], say: c.lines('1.2p', 1, 2), steps: [put('step-a', 'root-a', S1), put('step-b', 'root-b', S2)] });
  // four logs hang in webs; each line is tied to a root. The highest has to come down first
  const PEG = [[-8, 93], [-5.5, 98.5], [0, 100.5], [5.5, 98.6]], STEP = [[9.35, 8.75], [7.75, 7.9], [6.15, 7.05], [4.5, 6.2]]; const n = (g) => ({ easy: 2, medium: 3, hard: 4 })[g.s.diff];
  PEG.forEach(([x, z], i) => { c.part('peg' + i, 'prop', { x, z, yaw: 0 }, { y: F2, r: 1.5, tall: 6, st: 'hung', log: i, on: { hung: { spark: 'burning', littleSun: 'burning', comet: 'burning', greatFlame: 'burning' } }, after: { burning: [.8, 'fell'], mess: [3.2, 'hung'] } }); c.box({ x: STEP[i][0], z: 91.6, yaw: 0 }, .85, .7, 2.2, { y: STEP[i][1] - .7, when: ['peg' + i, 'placed'], see: 'hunglog', surf: 'wood' }); });
  c.box({ x: 11.6, z: 91.4, yaw: 0 }, 1.6, .5, 2.4, { y: Y1 - .5, see: 'landing', surf: 'wood' });
  c.step((g) => { const P = PEG.map((_, i) => g.s.parts['peg' + i]); for (let i = 0; i < 4; i++) if (P[i].st === 'fell') { const bad = P.some((p, k) => k < i && p.st !== 'placed'); if (!bad) { setPart(g, 'peg' + i, 'placed'); g.ev('logdown', { i }); } else { g.ev('mess', { i }); setPart(g, 'peg' + i, 'mess'); P.forEach((p, k) => { if (p.st === 'placed' && k < n(g)) setPart(g, 'peg' + k, 'mess'); }); } }
    // Hard: a tickler hangs the second one up again if the family takes too long about it
    if (g.s.diff === 'hard' && P[1].st === 'placed' && P[2].st === 'hung' && P[1].t > 22) { setPart(g, 'peg1', 'hung'); g.ev('rehung', { i: 1 }); } });
  c.init = (g) => { Object.assign(g.s.blocks.find((b) => b.id === 'bundle'), { held: 1, y: -30 }); for (let i = n(g); i < 4; i++) g.s.parts['peg' + i].st = 'placed'; };
  c.beat({ k: 'puzzle', d: 90, say: c.lines('1.2p', 3, 5), steps: PEG.map(([x, z], i) => ({ who: 'daniel', act: 'spark', at: { x, z }, done: (g) => g.s.parts['peg' + i].st === 'placed', skip: (g) => { g.s.parts['peg' + i].st = 'placed'; } })) });
  // ticklers, and a floor covered in sticky sheets that fire takes away
  const sheets = [[-4, 91], [0, 95], [-7, 96.5], [3.4, 90], [2.5, 98.5]].map(([x, z], i) => c.part('sheet' + i, 'web', { x, z, yaw: 0 }, { y: F2, r: 2.3, flat: 1, off: (g) => g.s.beat.i < 4 }));
  c.step((g) => { const F = g.s.beat.i === 4 && g.s.beat.st === 'on'; for (const h of g.heroes) h.mire = F && h.on && sheets.some((p) => g.s.parts[p.id].st === 'shut' && Math.hypot(p.x - h.x, p.z - h.z) < 2.3) ? .42 : 1; });
  c.beat({ k: 'fight', d: 90, at: { x: -1, z: 94.5, y: F2 }, r: 7.5, max: { easy: 2, medium: 3, hard: 4 }, exact: true, more: { medium: { tickler: 1 }, hard: { tickler: 2 } } });
  // the stair goes round and round the inside
  const tread = (a, b) => { for (let d = a; d < b; d += 1.4) { const p = c.at(d); c.box(p, 1.75, .4, .95, { y: p.y - .4, see: 'tread', surf: 'wood', seed: Math.round(d) }); } };
  tread(dStair + .8, dLand - 3.4); tread(dUp + .4, dTop + 1); const mid = { x: on(-3.05, 9.6)[0], z: on(-3.05, 9.6)[1], yaw: -3.05 + Math.PI / 2 }; c.box(mid, 4.7, .5, 4.8, { y: Y2 - .5, see: 'deck', surf: 'wood' });
  c.beat({ k: 'climb', d: dStair - 4, to: dLand - 5 });
  c.beat({ k: 'fight', d: dLand - 4.5, at: { ...mid, y: Y2 }, r: 4.4, pit: 3, max: { easy: 2, medium: 2, hard: 3 }, exact: true, more: { hard: { runner: 1 } } });
  // the stair is broken again. In a knot-hole, where only Daniel fits, lies a barrel
  const hole = { x: on(-3.0, 13.2)[0], z: on(-3.0, 13.2)[1], yaw: 0 }, foot = c.at(dUp - 1.55), lip = c.at(dUp + .2); c.part('barrel', 'log', hole, { see: 'barrel', y: Y2, who: ['daniel'], on: { up: { use: 'falling' } }, r: 1.7 }); c.box(lip, 1.75, 2.1, 1, { y: Y2, see: 'oldstair' }); c.box(foot, 1.1, 1.05, .75, { y: Y2, when: ['barrel', 'down'], see: 'barrel', surf: 'wood' });
  c.beat({ k: 'gate', d: dLand, part: 'barrel', at: hole, act: 'use', open: ['down'] });
  c.beat({ k: 'climb', d: dLand + 2, to: dTop - 1 });
  // the crown of the tree: a floor of old boughs with a hole in the middle where the noon comes in
  for (let i = -7; i <= 7; i++) for (let j = -7; j <= 7; j++) { const x = C.x + i * 2, z = C.z + j * 2, r = Math.hypot(i, j) * 2, a = Math.atan2(x - C.x, z - C.z), A = a > 0 ? a - 6.2832 : a; if (r > R - .3 || r < 1.5 || r > 10.1 && A < -4.75 && A > -6.1) continue; c.box({ x, z, yaw: 0 }, 1.02, .5, 1.02, { y: TOP - .5, see: 'boughs', surf: 'wood', seed: i * 15 + j }); }
  for (let A = -4.8; A > -5.75; A -= .19) { const [x, z] = on(A, 8.6); c.box({ x, z, yaw: A + Math.PI / 2 }, .25, .8, .95, { y: TOP, see: 'rail', surf: 'wood', seed: Math.round(-A * 20) }); }   // a rail of roots beside the opening of the stair
  c.box({ ...C, yaw: 0 }, 1.6, .5, 1.6, { y: TOP - .5, see: false, surf: 'wood' });
  const at = (x, z) => ({ x: C.x + x, z: C.z + z, yaw: 0 }), k1 = at(-9, 3), k2 = at(0, 0), k3 = at(2.2, 3.4), left = (g, id) => g.s.parts[id].st;
  c.part('line', 'web', k1, { y: TOP, r: 1.8, tall: 6, off: (g) => !g.s.boss }); c.part('knot2', 'prop', k2, { y: TOP, r: 2.6, tall: 5, st: 'tight', on: { tight: { throw: 'open', mightyPush: 'open', iceBlock: 'open' } }, off: (g) => !g.s.boss || left(g, 'line') !== 'open' }); c.part('knot3', 'bond', k3, { y: TOP, r: 2.2, off: (g) => !g.s.boss || left(g, 'knot2') !== 'open' });
  const MOVES = [{ k: 'leg', shape: 'spot', at: 'target', r: 2.1, wind: 1.15, dmg: 14, after: 1.7 }, { k: 'silk', shape: 'spot', at: 'rain', n: 3, r: 1.9, far: 5, wind: 1.3, web: 1, after: 1.8 }, { k: 'sweep', shape: 'ring', at: 'self', r: 5.5, low: 1, wind: 1.4, dmg: 12, push: 7, after: 2 }, { k: 'two legs', shape: 'spot', at: 'everyone', r: 1.8, wind: 1.3, dmg: 12, after: 1.8 }];
  c.boss = { moves: MOVES, step: (g, B, dt) => {
    const v = g.s.heroes.vanessa; if (v.taken) { v.caught = 1; v.x = B.x + 1.1; v.z = B.z - .6; v.y = TOP + 2.6 + (left(g, 'line') === 'open' ? -.7 : 0); }
    B.y = TOP + (left(g, 'line') === 'open' ? 0 : 1.6); if (left(g, 'line') === 'open' && B.act < 2) { B.act = 2; B.st = 'rest'; B.t = -1.5; B.after = 2; const b = g.s.blocks.find((q) => q.id === 'bundle'), p = at(6.5, 5); Object.assign(b, { x: p.x, y: TOP + 6, z: p.z, vy: 0, rest: 0, held: 0, home: [p.x, TOP + 1, p.z] }); g.ev('bossact', { act: 2 }); } if (B.act === 2) { const b = g.s.blocks.find((q) => q.id === 'bundle'); if (!b.held && b.rest && b.y < TOP - 1.5) { const p = at(6.5, 5); Object.assign(b, { x: p.x, y: TOP + 6, z: p.z, vx: 0, vy: 0, vz: 0, rest: 0 }); } }   // it went over the edge, down to the floors below: another one comes loose if (left(g, 'knot2') === 'open' && B.act < 3) { B.act = 3; B.t = -1.5; B.st = 'rest'; g.ev('bossact', { act: 3 }); }
    B.call = (B.call ?? 8) - dt; if (B.call <= 0 && g.s.foes.filter((f) => !f.gone).length < { easy: 1, medium: 1, hard: 2 }[g.s.diff]) { B.call = 16; const p = at(-6, -6); makeFoe(g, 'tickler', { x: p.x, z: p.z, y: TOP + .1, yaw: 0 }); }
    bossMoves(g, B, dt, MOVES, { pace: B.act === 3 ? .8 : 1 }); } };
  c.beat({ k: 'boss', d: dTop + 1, goal: 2, trig: 1, start: (g) => { makeBoss(g, { id: 'oldlady', name: 'The Old Lady', x: C.x, y: TOP, z: C.z, r: 2.4, said: 1, acts: 3 }); const v = g.s.heroes.vanessa; if (g.leader() === v) g.become('michael'); for (const p of g.s.players) if (p.hero === 'vanessa') p.hero = g.isPlayer('michael') ? 'joshua' : 'michael'; v.taken = v.caught = 1; g.ev('hung', { id: 'vanessa' }); say(g, c.lines('1.2p', 6, 8)); },
    helps: [{ runner: 3 }, { runner: 3, tickler: 2 }, { runner: 4 }], steps: [{ who: 'daniel', act: 'spark', at: k1, done: (g) => left(g, 'line') === 'open', skip: (g) => { g.s.parts.line.st = 'open'; } }, { who: 'michael', act: 'throw', at: k2, done: (g) => left(g, 'knot2') === 'open', skip: (g) => { g.s.parts.knot2.st = 'open'; }, bot: carry('bundle', k2, 5.5) }, { act: 'strike', at: k3, done: (g) => left(g, 'knot3') === 'open', skip: (g) => { g.s.parts.knot3.st = 'open'; } }] });
  c.beat({ k: 'scene', d: dTop + 1, music: 'none', trig: 9, goal: 3, stage: { at: { ...at(0, -5.5), y: TOP, yaw: Math.PI } } });
  // hidden
  c.part('berry0', 'berry', c.at(34, 4.6), {}); c.part('berry1', 'berry', { ...at(10.5, 8), yaw: 0 }, { y: F2 }); c.part('berry2', 'berry', at(-8.5, -4), { y: TOP }); c.part('owlet', 'friend', at(-11, 5), { y: F2 }); c.part('cricket', 'treasure', { x: on(-3.0, 13.2)[0] + 1.2, z: on(-3.0, 13.2)[1] + .4, yaw: 0 }, { y: Y2, who: ['daniel'], keepsake: 'cricket' }); c.part('oldlady', 'friend', at(0, 0), { y: TOP, off: (g) => g.s.beat.i < 10, on: { lost: { use: 'found', reach: 'found' } }, r: 6 });
  c.creatures = ['oldlady', 'owlet']; c.beasts = (g) => { const i = g.s.beat.i, o = c.parts.owlet, q = g.s.parts.owlet.st, k = Math.min(1, g.s.parts.owlet.t / 3); return [{ id: 'owlet', x: o.x + (q === 'found' ? k * 6 : 0), y: o.y + (q === 'found' ? k * 9 : 1.1), z: o.z, f: 2, fly: q === 'found', hide: q === 'found' && k >= 1 }, i >= 10 && !g.s.boss && { id: 'oldlady', x: C.x, y: TOP, z: C.z, f: Math.PI, free: 1 }]; };
  c.dress('oak', {}); c.view('wide', { d: 70, back: 0, up: 3.4, look: [c.world.progress(1, 91.4).d, 4.2], fam: [79.6, -.3], cast: {}, fov: 62 }); c.view('play', { d: 30, back: 4, up: 1.7, look: [60, 2.6], fam: [32.8, -0.5], cast: {}, pace: 2.6 });
});
