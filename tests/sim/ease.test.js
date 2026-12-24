import test from 'node:test'; import assert from 'node:assert/strict'; import { Input, HANDS, ACTIONS } from '../../src/core/input.js'; import { Game } from '../../src/sim/sim.js'; import { Bot } from '../../src/sim/bot.js'; import { load } from '../../src/chapters/index.js'; import { dv } from '../../src/sim/tune.js';
const pad = () => ({ index: 0, connected: true, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) });
// what can be reached without letting go of the stick's side: left stick, bumper, trigger, cross, view; or right stick, bumper, trigger, four buttons, menu
const REACH = { left: [4, 6, 8, 10, 12, 13, 14, 15], right: [0, 1, 2, 3, 5, 7, 9, 11] };
for (const hand of ['left', 'right']) test(`${hand} hand alone: everything that a chapter needs is on that side of the controller`, () => {
  const p = pad(), I = new Input({ win: null, pads: () => [p], settings: { hand } }); for (const a of ['a', 'b', 'x', 'y', 'rb', 'lb', 'rt', 'pause']) assert.ok(I.bind('pad', a).length && I.bind('pad', a).every((b) => REACH[hand].includes(b)), a);
  const n = hand === 'left' ? 0 : 2; p.axes[n] = 1; const r = I.poll(.016)[0]; assert.ok(r.mx > .9 && Math.abs(r.lx) < .01); p.axes[n] = 0; p.axes[n + 1] = -1; assert.ok(I.poll(.016)[0].my > .9); p.axes[n + 1] = 0; p.buttons[I.bind('pad', 'all')[0]] = { pressed: true, value: 1 }; const q = I.poll(.016)[0]; assert.ok(q.rt && q.lt, 'All Together on one button');
  const k = Object.values(HANDS[hand].keys).flat(); assert.equal(new Set(k).size, k.length, 'no key twice');
});
test('own buttons still win over a one-hand layout', () => { const I = new Input({ win: null, pads: () => [], settings: { hand: 'left', binds: { pad: { x: [3] }, keys: null } } }); assert.deepEqual(I.bind('pad', 'x'), [3]); assert.deepEqual(I.bind('pad', 'a'), [6]); for (const a of ACTIONS) assert.ok(Array.isArray(I.bind('pad', a))); });
test('longer clocks last longer, and nothing else changes', () => { const s = { diff: 'medium', sliders: {} }, one = dv(s, 'timers'), f = dv(s, 'foeShell'); s.clocks = 2; assert.equal(dv(s, 'timers'), one * 2); assert.equal(dv(s, 'foeShell'), f); });
test('Gentler shadows: the visit can be finished, and is shorter', async () => {
  const c = await load('4.35'), time = (gentle) => { const g = new Game(c, { seed: 3, diff: 'easy' }), b = new Bot('family', 1); g.s.gentle = gentle; let n = 0; while (!g.s.over && n < 60 * 60 * 20) { g.step([b.think(g)]); g.take(); n++; } assert.ok(g.s.over, 'finished'); return n / 60; }; const a = time(0), b = time(1); console.log(`4.35 on Easy: ${a.toFixed(0)} s, gentler ${b.toFixed(0)} s (model time)`); assert.ok(b < a - 10);
});
