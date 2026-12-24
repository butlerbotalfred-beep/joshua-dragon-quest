// what the fifth place teaches: towers in any order, floors that weigh, glass that remembers, a fight nobody can win, somebody who learns, and a watch that has to be stood
import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../../src/sim/sim.js';
import { load } from '../../src/chapters/index.js';
import { setPart, touch } from '../../src/sim/parts.js';
import { makeFoe } from '../../src/sim/foes.js';
import { hurtFoe } from '../../src/sim/combat.js';
import { follows } from '../../src/sim/order.js';
import { blank } from '../../src/sim/heroes.js';
const at = async (id, n, o = {}) => { const g = new Game(await load(id), { diff: 'medium', seed: 3, ...o }); g.jump(n); return g; };
const run = (g, secs, inp = {}) => { const out = []; for (let i = 0; i < secs * 60; i++) { g.step([{ ...blank(), ...inp }]); out.push(...g.take()); } return out; };
const go = (h, p) => { Object.assign(h, { x: p.x, y: p.y ?? 0, z: p.z, vx: 0, vy: 0, vz: 0, on: true, act: null, still: 0 }); h.safe = { x: h.x, y: h.y, z: h.z }; };
const begun = (g, inp = { mz: .6 }) => { let n = 0; const ev = []; while (g.s.beat.st !== 'on' && n++ < 200) ev.push(...run(g, .1, inp)); assert.equal(g.s.beat.st, 'on'); return ev; };

test('the three towers may be lit in any order, and the great door comes after the third', () => {
  for (const order of [['5.2', '5.3', '5.4'], ['5.4', '5.3', '5.2'], ['5.3', '5.4', '5.2']]) { const story = {}, done = []; for (const [i, t] of order.entries()) { story.tower = t; assert.equal(follows('5.1', done, story), t); done.push(t); let to = follows(t, done, story); if (t === '5.3') { assert.equal(to, '5.35'); done.push(to); to = follows(to, done, story); } assert.equal(to, i < 2 ? '5.1' : '5.5'); assert.equal(story.lamps.length, i + 1); assert.equal(story.square, i < 2 ? 1 : 0); } }
});
test('a ledgeling somebody looks at is stone, and stone minds only a heavy blow', async () => {
  const g = await at('5.2', 0); begun(g); g.s.foes = []; const f = makeFoe(g, 'ledgeling', { x: 0, y: 0, z: 40 }); f.stone = 1; const was = f.shell; hurtFoe(g, f, 10, 'strike', 'joshua'); assert.equal(f.shell, was); hurtFoe(g, f, 10, 'slam', 'michael'); assert.ok(f.shell < was);
});
test('the floor of the Weighing House goes level when Dad stands on one side and the others on the other', async () => {
  const g = await at('5.4', 0); begun(g); const P = g.def.scales[0].pans; const put = (map) => { for (const h of g.heroes) { go(h, { x: P[map[h.id]].x, y: g.s.parts['pana' + map[h.id]].oy, z: P[0].z }); h.ai = { asked: { x: h.x, z: h.z, y: 0 } }; } };
  put({ michael: 0, joshua: 0, daniel: 1, vanessa: 1 }); run(g, 1); assert.deepEqual(g.def.loads.a(g), [4, 3]); put({ michael: 1, joshua: 1, daniel: 1, vanessa: 1 }); run(g, 2); assert.ok(g.s.parts.pana0.oy > .3 && g.s.parts.pana1.oy < -.3); put({ michael: 0, joshua: 1, daniel: 1, vanessa: 1 }); run(g, 3); assert.equal(g.s.parts.doorA.st, 'open');
});
test('ice on a scale melts sooner on Hard', async () => {
  const left = {}; for (const diff of ['easy', 'hard']) { const g = await at('5.4', 1, { diff }), p = g.def.scales[2].pans[1]; begun(g); go(g.leader(), { x: 0, y: 3, z: 63 }); g.s.blocks.push({ id: 900, k: 'ice', x: p.x, y: 3.2, z: p.z, vx: 0, vy: 0, vz: 0, r: .85, h: 1.2, w: 3, life: 90, by: 'vanessa', dmg: 0, hit: [] }); run(g, .5); const b = g.s.blocks.find((q) => q.id === 900); assert.equal(g.def.loads.c(g)[1], 4); left[diff] = b.life; } assert.ok(left.easy > left.hard * 2, JSON.stringify(left));
});
test('a plate of glass answers the reflection and not the person; in the older court it answers ten seconds later', async () => {
  const g = await at('5.5', 1); begun(g); const l = g.leader(); for (const h of g.heroes) if (h !== l) go(h, { x: -3, z: 27 }); go(l, { x: -8.6, z: 30 }); run(g, .2); assert.equal(g.s.parts.gp0.st, 'down'); assert.equal(g.s.parts.gate0.st, 'open');
  const o = await at('5.5', 2); begun(o); const q = o.def.latePlates[0], h = o.leader(); go(h, q); run(o, 2); assert.equal(o.s.parts.lp0.st, 'up', 'not yet'); go(h, { x: 0, z: 100 }); const ev = run(o, 9.5); assert.ok(ev.some((e) => e.e === 'part' && e.id === 'lp0' && e.st === 'down'), 'later');
});
test('the last two of the other family are not broken: they stand', async () => {
  const g = await at('5.5', 3); begun(g); let n = 0; while (g.s.fight && n++ < 200) { run(g, .25); for (const h of g.heroes) { h.vigor = 80; h.caught = 0; } for (const f of [...g.s.foes]) if (!f.gone && !f.noHit) { hurtFoe(g, f, 400, 'slam', 'michael'); hurtFoe(g, f, 400, 'dash', 'joshua'); } } assert.ok(!g.s.fight); assert.deepEqual(g.s.vars.pair.map((q) => q[0]).sort(), ['daniel', 'michael']);
});
test('the fight at the fountain cannot be won: whoever is broken gets up, until the wall falls in', async () => {
  const g = await at('5.55', 1); begun(g); let ups = 0, bear = 0, t = 0; while (g.s.fight && t < 120) { const ev = run(g, .5); t += .5; for (const h of g.heroes) { h.vigor = 80; h.caught = 0; } ups += ev.filter((e) => e.e === 'getsup').length; if (ev.some((e) => e.e === 'wallfalls')) bear = t; if (!bear) for (const f of [...g.s.foes]) if (!f.gone) { hurtFoe(g, f, 400, 'slam', 'michael'); hurtFoe(g, f, 400, 'dash', 'joshua'); } } assert.ok(ups > 19, 'got up: ' + ups); assert.ok(bear > 50 && bear < 70, 'the wall fell at ' + bear);
});
test('the Gargoyle knows what he has seen three times, and on Hard what he has seen once', async () => {
  for (const [diff, most] of [['medium', 3], ['hard', 1]]) { const g = await at('5.6', 2, { diff }); begun(g); const v = g.s.vars.wall; for (let i = 0; i < 5; i++) { setPart(g, 'plate', 'guard'); setPart(g, 'plate', 'open'); g.s.parts.plate.ox = g.s.parts.plate.oz = 0; g.refreshNear(); touch(g, 'gale', { x: 0, y: 18, z: 46 }, 2, 'joshua'); } assert.equal(v.hits, most, diff); }
});
test('the watch counts only while somebody stands at the corner and looks out', async () => {
  const g = await at('5.6', 3); begun(g); const l = g.leader(), p = g.def.posts[l.id]; go(l, { x: 0, y: 18, z: 44 }); run(g, 4); assert.equal(g.s.vars.watch, 0); go(l, { ...p, y: 18 }); l.face = Math.atan2(p.x, p.z - 46); run(g, 4); assert.ok(g.s.vars.watch > 3); const was = g.s.vars.watch; l.face += Math.PI; run(g, 1); assert.ok(g.s.vars.watch < was, 'he turned round');
});
test('the walls round the last egg are kept out by whoever stands before them', async () => {
  const g = await at('5.7', 1); begun(g); g.s.vars.creep.daniel = .9; g.refreshNear(); touch(g, 'spark', { x: 0, y: -6, z: 69 }, 1, 'daniel'); assert.ok(g.s.vars.creep.daniel < .4); setPart(g, 'sidemichael', 'sings'); g.s.vars.creep.michael = .9; touch(g, 'spark', { x: 0, y: -6, z: 51 }, 1, 'daniel'); assert.ok(g.s.vars.creep.michael > .6 && g.s.vars.creep.michael < .7, 'somebody else helps a little');
});
test('The Door is closed by hand, and closes in the end for whoever cannot', async () => {
  const close = async (inp) => { const g = await at('5.7', 7); begun(g); let t = 0, on = 0, shut = 0; while (!shut && t < 200) { const ev = run(g, .5, on ? inp : {}); t += .5; if (ev.some((e) => e.e === 'handon' && e.k === 'door')) on = t; if (ev.some((e) => e.e === 'handdone')) shut = t; } assert.ok(on && shut, 'a door'); return shut - on; };
  const quick = await close({ mz: 1 }), slow = await close({}); assert.ok(quick > 5 && quick < 10, 'pushing: ' + quick); assert.ok(slow > quick + 8, 'waiting: ' + slow);
});
