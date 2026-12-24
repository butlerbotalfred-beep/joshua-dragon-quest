// what the third place teaches: four answers at once, one breath through three holes, bells that want warm and cold, a cart, breathing together, and the dark
import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../../src/sim/sim.js';
import { load } from '../../src/chapters/index.js';
import { setPart } from '../../src/sim/parts.js';
import { blank } from '../../src/sim/heroes.js';
const at = async (id, n, o = {}) => { const g = new Game(await load(id), { diff: 'medium', seed: 3, ...o }); g.jump(n); return g; };
const run = (g, secs, inp = {}) => { const out = []; for (let i = 0; i < secs * 60; i++) { g.step([{ ...blank(), ...inp }]); out.push(...g.take()); } return out; };
const go = (g, h, p) => { Object.assign(h, { x: p.x, y: p.y, z: p.z, vx: 0, vy: 0, vz: 0, on: true, act: null, still: 0 }); h.safe = { x: p.x, y: p.y, z: p.z }; };

test('the warm door opens when four pictures are lit together, and one picture alone goes dark again', async () => {
  const g = await at('3.1', 0); setPart(g, 'panel0', 'lit'); const ev = run(g, 12); assert.ok(ev.some((e) => e.e === 'panelout')); assert.equal(g.s.parts.panel0.st, 'dark'); assert.equal(g.s.parts.door.st, 'shut');
  for (let i = 0; i < 4; i++) setPart(g, 'panel' + i, 'lit'); assert.ok(run(g, .2).some((e) => e.e === 'dooropen')); assert.equal(g.s.parts.door.st, 'open');
});
test('with all three vents open each lifts a little; with two closed the third throws the family to the shelf', async () => {
  const g = await at('3.2', 2), h = g.leader(), v = g.def.parts.gey2, p = { x: v.x, y: v.y, z: v.z }; const try_ = () => { let top = -99; for (let i = 0; i < 6 * 60 && !h.fly; i++) { if (h.on) go(g, h, p); g.step([blank()]); g.take(); top = Math.max(top, h.y - p.y); } return top; };
  const low = try_(); assert.ok(low > .5 && low < 5, 'a small lift: ' + low); assert.ok(!h.fly); setPart(g, 'gey0', 'filled'); setPart(g, 'gey1', 'filled'); try_(); assert.ok(h.fly, 'thrown'); run(g, 3); assert.ok(h.y > p.y + 5, 'up on the shelf');
});
test('ice in a vent melts, sooner on Hard', async () => {
  const last = {}; for (const diff of ['easy', 'hard']) { const g = await at('3.2', 2, { diff }); setPart(g, 'gey0', 'filled'); let t = 0; while (g.s.parts.gey0.st === 'filled' && t < 90) { run(g, 1); t++; } last[diff] = t; } assert.ok(last.hard < 25 && last.easy > 55, JSON.stringify(last));
});
test('three levers turn the tables two at a time, and every start can be solved', async () => {
  for (const diff of ['easy', 'medium', 'hard']) { const g = await at('3.4', 0, { diff }), key = (t) => t.join(''), T = [[0, 1], [1, 2], [2, 0]]; let L = [g.s.vars.turn.slice()], n = 0; const seen = new Set([key(L[0])]); while (!seen.has('000') && n++ < 9) { const M = []; for (const t of L) for (const q of T) { const u = t.slice(); for (const k of q) u[k] = (u[k] + 1) % 3; if (!seen.has(key(u))) { seen.add(key(u)); M.push(u); } } L = M; } assert.ok(seen.has('000'), diff); }
  const g = await at('3.4', 0), was = g.s.vars.turn.slice(); setPart(g, 'points0', 'on'); assert.ok(run(g, 1).some((e) => e.e === 'tableturn')); assert.deepEqual(g.s.vars.turn, [(was[0] + 1) % 3, (was[1] + 1) % 3, was[2]]);
});
test('the listening door opens when all four bells are in tune: warm sings lower, cold higher', async () => {
  const g = await at('3.5', 3); let n = 0; while (g.s.beat.st !== 'on' && n++ < 200) run(g, .1, { mz: .6 }); assert.equal(g.def.parts.tuned0.on.n0.spark, 'n-1'); assert.equal(g.def.parts.tuned0.on.n0.frost, 'n1');
  for (let i = 0; i < 4; i++) setPart(g, 'tuned' + i, i ? 'n0' : 'n1'); run(g, 1.5); assert.equal(g.s.parts.listen.st, 'shut'); setPart(g, 'tuned0', 'n0'); run(g, 3); assert.notEqual(g.s.parts.listen.st, 'shut');
});
test('a tap on the lantern draws the cave with one ring, holding it makes everything dark', async () => {
  const g = await at('3.7', 1); let n = 0; while (g.s.beat.st !== 'on' && n++ < 200) run(g, .1); assert.equal(g.leader().id, 'daniel'); run(g, .5); const a = run(g, .1, { y: 1 }); const b = run(g, .2); assert.ok([...a, ...b].some((e) => e.e === 'chime')); assert.equal(g.s.vars.rings.length, 1); run(g, 4); assert.equal(g.s.vars.rings.length, 0);
  run(g, .5, { y: 1 }); assert.equal(g.s.vars.covered, 1); run(g, .2); assert.equal(g.s.vars.covered, 0);
});
test('a wrong tunnel comes out where it went in, the right one goes on', async () => {
  const g = await at('3.7', 2); let n = 0; while (g.s.beat.st !== 'on' && n++ < 200) run(g, .1, { mz: .6 }); const h = g.s.heroes.daniel, k = g.def.trueWay(g, 0), into = (q) => { go(g, h, { x: q * 9, y: -4, z: 84 + 24.4 }); return run(g, .4, { mz: 1 }); };
  assert.ok(into(k === 0 ? 1 : 0).some((e) => e.e === 'tunnelwrong')); assert.ok(h.z < 90); assert.equal(g.s.vars.hub || 0, 0); assert.ok(into(k).some((e) => e.e === 'tunnelright')); assert.equal(g.s.vars.hub, 1); for (const o of g.heroes) assert.ok(Math.abs(o.z - h.z) < 12, o.id + ' is with him');
});
test('a companion helped over a gap in the path does not walk back before it', async () => {
  const g = await at('3.2', 2, { diff: 'hard' }), v = g.s.heroes.vanessa; run(g, .5); g.become('michael'); const m = g.leader(), y = m.y; go(g, m, { x: 4.5, y, z: 84 }); go(g, v, { x: 0, y, z: 89.5 }); for (let i = 0; i < 40; i++) run(g, .1, { mz: 1 }); let far = 0; for (let i = 0; i < 100; i++) { run(g, .1); if (i > 50) far = Math.max(far, Math.hypot(v.x - m.x, v.z - m.z)); } assert.ok(far < 6, 'she stays near: ' + far);
});
