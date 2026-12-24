// the rules the first guardians and their puzzles stand on: a place for a stone, a knot for two, a mark on the floor, a hero who is taken
import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../../src/sim/sim.js';
import { load } from '../../src/chapters/index.js';
import { touch, setPart, fillSlot } from '../../src/sim/parts.js';
import { makeBoss, bossMoves, clearOf, inside } from '../../src/sim/boss.js';
import { blank } from '../../src/sim/heroes.js';
const at = async (id, n, diff = 'medium') => { const g = new Game(await load(id), { diff, seed: 3 }); g.jump(n); return g; };
const run = (g, secs, inp = blank()) => { const out = []; for (let i = 0; i < secs * 60; i++) { g.step([{ ...inp }]); out.push(...g.take()); } return out; };
test('a stone settles in its place and cannot be lifted again', async () => { const g = await at('1.2', 2), b = g.s.blocks.find((q) => q.id === 'root-a'), d = g.def.parts['step-a']; b.x = d.x; b.y = d.y; b.z = d.z; b.rest = 1; run(g, .2); assert.equal(g.s.parts['step-a'].st, 'filled'); assert.equal(b.stuck, 1); });
test('one person alone never opens a knot for two', async () => { const g = await at('1.2', 9); g.s.boss = { id: 'x', st: 'rest', t: 0 }; g.s.parts.knot2.st = 'open'; const d = g.def.parts.knot3, p = g.s.parts.knot3; g.near.parts = [d]; const hit = (by) => touch(g, 'strike', d, .5, by); hit('michael'); assert.equal(p.st, 'loose'); hit('michael'); assert.equal(p.st, 'loose'); hit('joshua'); assert.equal(p.st, 'open'); });
test('a guardian warns before it strikes, and stepping off the mark is enough', async () => { const g = await at('1.2', 9); run(g, 1); const B = g.s.boss = null || makeBoss(g, { id: 't', x: 0, y: 22.4, z: 88 }); const h = g.leader(), M = [{ k: 'leg', shape: 'spot', at: 'target', r: 2, wind: 1, dmg: 10 }, { k: 'leg', shape: 'spot', at: 'target', r: 2, wind: 1, dmg: 10 }]; g.def.boss = { moves: M }; h.x = 4; h.z = 90; h.y = 22.4; B.t = 9; bossMoves(g, B, 1 / 60, M); assert.equal(B.st, 'wind'); assert.ok(inside(M[0], B.aim[0], h), JSON.stringify([B.aim, h.x, h.y, h.z])); assert.ok(clearOf(g, h)); h.x += 4; assert.equal(clearOf(g, h), null); const v = h.vigor; for (let i = 0; i < 90 && B.st === 'wind'; i++) bossMoves(g, B, 1 / 60, M); assert.equal(h.vigor, v); });
test('somebody the Old Lady holds cannot be freed by hand, and comes down when she is free', async () => { const g = await at('1.2', 9); let n = 0; while (!g.s.boss && n++ < 3000) { const p = g.world.at(g.s.prog + 3), h = g.leader(), y = Math.atan2(p.x - h.x, p.z - h.z); g.step([{ ...blank(), mx: Math.sin(y), mz: Math.cos(y) }]); } assert.ok(g.s.boss, 'the fight began'); const v = g.s.heroes.vanessa; assert.equal(v.taken, 1); assert.notEqual(g.leader().id, 'vanessa'); g.s.parts.line.st = 'open'; g.s.parts.knot2.st = 'open'; g.s.parts.knot3.st = 'open'; run(g, .5); assert.ok(!v.taken && !v.caught); assert.equal(g.s.boss, null); });
test('the howl binds again what was freed, unless it is frozen in her throat', async () => { for (const hush of [false, true]) { const g = await at('1.3', 7); let n = 0; while (!g.s.fight && n++ < 3000) { const p = g.world.at(g.s.prog + 3), h = g.leader(), y = Math.atan2(p.x - h.x, p.z - h.z); g.step([{ ...blank(), mx: Math.sin(y), mz: Math.cos(y) }]); } assert.ok(g.s.fight); const F = g.s.fight; F.seen = [901, 902]; F.howl = 0; const ev = run(g, .1); assert.ok(ev.some((e) => e.e === 'howl')); if (hush) { g.near.parts = [g.def.parts.gray]; touch(g, 'frost', g.def.parts.gray, 1, 'vanessa'); assert.equal(g.s.parts.gray.st, 'hushed'); } const later = run(g, 3); const back = later.filter((e) => e.e === 'rebound'); if (hush) assert.equal(back.length, 0); else { assert.equal(back.length, 1); assert.equal(back[0].n, 2); } } });
test('gifts learned earlier in a chapter are there when it is taken up again later', async () => { assert.ok((await at('1.2', 9)).s.known.includes('lift')); assert.ok((await at('1.3', 7)).s.known.includes('icePath')); });

test('two people: whoever falls twice in a row comes back beside the other', async () => {
  const { load } = await import('../../src/chapters/index.js'), { Game } = await import('../../src/sim/sim.js'), { rescueFall } = await import('../../src/sim/bodies.js');
  const g = new Game(await load('1.4'), { diff: 'medium', seed: 1, players: 2 }), [a, b] = g.s.players.map((p) => g.s.heroes[p.hero]); a.safe = { x: 0, y: 1, z: 60 }; b.safe = { x: 0, y: 1, z: 81 };
  g.s.t = 50; rescueFall(g, a); assert.equal(a.z, 60); g.s.t = 53; rescueFall(g, a); assert.equal(a.z, 81);
});
test('a jump pressed while still getting up is not lost', async () => {
  const { load } = await import('../../src/chapters/index.js'), { Game } = await import('../../src/sim/sim.js'), { blank } = await import('../../src/sim/heroes.js');
  const g = new Game(await load('1.3'), { diff: 'medium', seed: 1 }); while (g.s.scene || g.s.t < 1) g.step([{ ...blank(), skip: 1 }]); const h = g.leader(); h.still = .4; let up = 0; for (let i = 0; i < 40; i++) { g.step([{ ...blank(), a: i > 4 ? 1 : 0 }]); up = Math.max(up, h.vy); } assert.ok(up > 4, 'rose at ' + up);
});
test('three falls from one spot lead back to the road, as far along as the family has come', async () => {
  const { load } = await import('../../src/chapters/index.js'), { Game } = await import('../../src/sim/sim.js'), { rescueFall } = await import('../../src/sim/bodies.js');
  const g = new Game(await load('1.6'), { diff: 'medium', seed: 1 }), h = g.leader(); g.s.prog = 464; const spot = { x: -5.4, y: 1, z: 422 }; h.safe = { ...spot };
  g.s.t = 50; rescueFall(g, h); g.s.t = 53; rescueFall(g, h); assert.equal(h.z, 422); g.s.t = 56; rescueFall(g, h); assert.ok(h.z > 435, 'on the far side, at ' + h.z.toFixed(1));
});
