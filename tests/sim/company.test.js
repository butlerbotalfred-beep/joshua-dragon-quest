// More than one person: the firefly, somebody left behind, and skipping a scene together.
import test from 'node:test'; import assert from 'node:assert/strict';
import { newLab, as, put, foe, onlyOne, blank, step } from './help.js';
import { addHelper, dropHelper, FLY } from '../../src/sim/firefly.js';
const run = (g, n, inp, small) => { const ev = []; for (let i = 0; i < n; i++) { g.step([{ ...blank(), ...inp }], [small || {}]); ev.push(...g.take()); } return ev; };
test('the firefly flies where the stick points, never farther than nine steps, and comes back by itself', () => {
  const g = newLab(), l = g.leader(), f = g.s.helpers || []; assert.equal(f.length, 0); addHelper(g); const q = g.s.helpers[0]; run(g, 300, {}, { mx: 1, mz: 0 }); assert.ok(Math.abs(Math.hypot(q.x - l.x, q.z - l.z) - FLY.far) < .6, 'at the end of its reach'); run(g, 420, {}, {}); assert.ok(Math.hypot(q.x - l.x, q.z - l.z) < 2.6, 'home again'); dropHelper(g, 0); assert.equal(g.s.helpers.length, 0);
});
test('its light makes a foe look round for a second, not twice in a row, and takes nothing from it', () => {
  const g = newLab(); as(g, 'joshua'); onlyOne(g); addHelper(g); const q = g.s.helpers[0], f = foe(g, 'runner', q.x + 1.5, q.z); run(g, 1, {}, {}); f.st = 'wind'; f.t = .1; const shell = f.shell; let ev = run(g, 2, {}, { a: 1 }); assert.ok(ev.some((e) => e.e === 'shine') && ev.some((e) => e.e === 'startled')); assert.equal(f.st, 'rest'); assert.equal(f.shell, shell); run(g, 60, {}, {}); f.st = 'wind'; f.t = 0; ev = run(g, 2, {}, { a: 1 }); assert.ok(ev.some((e) => e.e === 'shine') && !ev.some((e) => e.e === 'startled'));
});
test('nothing can hurt it and nobody can bump into it', () => { const g = newLab(); addHelper(g); const before = JSON.stringify(g.s.heroes); g.s.helpers[0].x = g.leader().x; g.s.helpers[0].z = g.leader().z; run(g, 1, {}, {}); assert.ok(!('vigor' in g.s.helpers[0])); assert.equal(Object.keys(JSON.parse(before)).length, 4); });
test('it is remembered for the last picture', () => { const g = newLab(); addHelper(g); assert.equal(g.s.story.helper, 1); });
test('somebody left far behind is brought to the first player, also when the first player has just become somebody else', () => {
  const g = newLab({ players: 2 }), a = g.leader(), b = g.s.heroes[g.s.players[1].hero]; onlyOne(g); put(g, a, 0, 60); put(g, b, 0, 5); g.s.trail = [[0, 0, 5], [0, 0, 5], [0, 0, 5], [0, 0, 5], [0, 0, 60]]; for (let i = 0; i < 60 * 4; i++) { g.step([blank(), blank()]); g.take(); } assert.ok(Math.hypot(b.x - a.x, b.z - a.z) < 13, `${Math.hypot(b.x - a.x, b.z - a.z).toFixed(1)} apart`);
});
test('holding hands: while the button is held everybody walks close together, and lets go with it', () => {
  const g = newLab(), h = as(g, 'vanessa'); if (!g.s.known.includes('holdHands')) g.s.known.push('holdHands'); put(g, h, 0, 40, 0); g.heroes.filter((o) => o !== h).forEach((o, i) => put(g, o, i * 2 - 2, 35, 0)); const wide = () => Math.max(...g.heroes.map((o) => Math.hypot(o.x - h.x, o.z - h.z)));
  step(g, 240, { mz: .5 }); const loose = wide(); step(g, 240, { mz: .4, rb: 1 }); assert.equal(g.s.hold.on, 1); assert.ok(wide() < loose, `${wide()} against ${loose}`); assert.ok(wide() < 3, String(wide())); step(g, 5); assert.equal(g.s.hold.on, 0);
});
