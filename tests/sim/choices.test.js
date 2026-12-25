// What came to light by playing with other lessons than the suggested ones, and with things and people in awkward places
import test from 'node:test'; import assert from 'node:assert/strict';
import { Game, ORDER, blank } from '../../src/sim/sim.js'; import { load } from '../../src/chapters/index.js'; import { Bot } from '../../src/sim/bot.js'; import { taughtBy } from '../../src/sim/boons.js';
const step = (g, s, I = blank()) => { for (let i = 0; i < s * 60; i++) g.step([I]); return g.take(); };

test('three sparks at once warm a bell by one step, not by three', async () => {
  const L = taughtBy('3.5', ORDER); L['1.7'].daniel = 'threesparks'; const g = new Game(await load('3.5'), { diff: 'medium', seed: 1, lessons: L }); g.jump(3); step(g, 1);
  const s = g.s, bell = g.def.parts.tuned2; s.beat.st = 'on'; s.scene = null; g.become('daniel'); const h = s.heroes.daniel; g.place(bell.x, bell.y, bell.z - 3.4, 0); h.x = bell.x; h.z = bell.z - 3.4; h.face = 0; s.parts.tuned2.st = 'n2'; h.cd = {};
  step(g, .1, { ...blank(), y: 1 }); step(g, 1.2); assert.equal(s.parts.tuned2.st, 'n1');
});
test('whoever is caught is never left lying under the great dragon', async () => {
  const g = new Game(await load('6.6'), { diff: 'medium', seed: 1 }), i = g.def.beats.findIndex((b) => b.k === 'boss'); g.jump(i); for (let n = 0; n < 1800 && !(g.s.boss && g.s.beat.st === 'on'); n++) g.step([{ ...blank(), back: 1 }]);
  const B = g.s.boss, h = g.s.heroes.vanessa; assert.ok(B, 'the dragon is there'); if (g.leader() === h) g.become('michael'); h.caught = 1; h.x = B.x + .5; h.z = B.z; step(g, .5); assert.ok(Math.hypot(h.x - B.x, h.z - B.z) > 2.4);
});
test('the bundle in the crown of the tree comes back when it falls to the floors below', async () => {
  const g = new Game(await load('1.2'), { diff: 'medium', seed: 1 }), i = g.def.beats.findIndex((b) => b.k === 'boss'), bot = new Bot('teen', 1, 0); g.jump(i); for (let n = 0; n < 60 * 90 && !(g.s.boss && g.s.beat.st === 'on'); n++) { g.step([bot.think(g)]); g.take(); }
  assert.ok(g.s.boss, 'the fight is on'); g.s.parts.line.st = 'open'; step(g, 3); const b = g.s.blocks.find((q) => q.id === 'bundle'), y = g.leader().y; assert.ok(b.y > y - 2, 'it has dropped into the crown'); Object.assign(b, { x: 9.7, y: 5.6, z: 97.1, rest: 0, vy: 0, held: 0 }); step(g, 12); assert.ok(b.y > y - 2, 'it lies at ' + b.y.toFixed(1));
});
test('only whoever fell from the tower is pulled up again, the others stay where they are', async () => {
  const g = new Game(await load('5.6'), { diff: 'medium', seed: 1 }), i = g.def.beats.findIndex((b) => b.k === 'boss' && b.act === 2); g.jump(i); const bot = new Bot('teen', 1, 0); bot.skips = true; for (let n = 0; n < 60 * 90 && !(g.s.beat.i === i && g.s.beat.st === 'on' && !g.s.scene); n++) { g.step([bot.think(g)]); g.take(); }
  assert.equal(g.s.beat.st, 'on'); const l = g.leader(), top = l.y, other = g.s.heroes.michael === l ? g.s.heroes.daniel : g.s.heroes.michael, low = g.world.at(80); Object.assign(l, { x: low.x, z: low.z, y: low.y, on: true, caught: 0, act: null, safe: { x: low.x, y: low.y, z: low.z } }); let up = null, far = 0;
  for (let n = 0; n < 60 * 8 && !up; n++) { const x = other.x, z = other.z; g.step([blank()]); up = g.take().find((e) => e.e === 'ropeup') || null; if (up) far = Math.hypot(other.x - x, other.z - z); }
  assert.equal(up && up.id, l.id); assert.ok(l.y > top - 2.5, 'back on top'); assert.ok(far < 1 || other.y > top - 2.5, 'the others were not moved along');
});
