// what the second place teaches: Comet as a run, thrown threads, letters with choices, melting ice, rides, gliding
import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../../src/sim/sim.js';
import { load } from '../../src/chapters/index.js';
import { setPart, touch } from '../../src/sim/parts.js';
import { blank } from '../../src/sim/heroes.js';
const at = async (id, n, o = {}) => { const g = new Game(await load(id), { diff: 'medium', seed: 3, ...o }); g.jump(n); return g; };
const run = (g, secs, inp = {}) => { const out = []; for (let i = 0; i < secs * 60; i++) { const L = Array.isArray(inp) ? inp : [inp]; g.step(L.map((q) => ({ ...blank(), ...q }))); out.push(...g.take()); } return out; };
const go = (g, h, p) => { Object.assign(h, { x: p.x, y: p.y, z: p.z, vx: 0, vy: 0, vz: 0, on: true, act: null, still: 0 }); h.safe = { x: p.x, y: p.y, z: p.z }; };

test('Comet is a run: it lights what it passes, carries Daniel along, and ends by itself', async () => {
  const g = await at('2.3', 1); run(g, 1); const d = g.def.parts.lamp0, j = g.s.heroes.joshua, dan = g.s.heroes.daniel, p = g.world.at(g.world.progress(d.x, d.z).d - 4); g.s.players[0].hero = 'joshua'; go(g, j, p); j.face = p.yaw; go(g, dan, { ...p, x: p.x + 1 }); g.refreshNear();
  run(g, .1, { rb: 1 }); assert.ok(g.s.comet, 'it has begun'); const ev = run(g, 1.2, { mx: Math.sin(p.yaw), mz: Math.cos(p.yaw) }); assert.ok(ev.some((e) => e.e === 'part' && e.id === 'lamp0' && e.st === 'lit')); assert.ok(Math.hypot(dan.x - j.x, dan.z - j.z) < .6, 'he rides along'); run(g, 16); assert.equal(g.s.comet, null); assert.ok(!dan.ride);
});
test('a lamp on the stair goes out again, unless all nine are burning together', async () => {
  const g = await at('2.3', 1); while (g.s.beat.st !== 'on') run(g, .1, { mz: 1 }); setPart(g, 'lamp0', 'lit'); run(g, 13); assert.equal(g.s.parts.lamp0.st, 'dark'); for (let i = 0; i < 9; i++) setPart(g, 'lamp' + i, 'lit'); run(g, .2); assert.equal(g.s.parts.lamp8.st, 'kept'); run(g, 13); assert.equal(g.s.parts.lamp0.st, 'kept');
});
test('a letter keeps the words that were picked, goes on without a hand, and can be skipped', async () => {
  for (const how of ['pick', 'wait', 'skip']) { const g = await at('2.3', 5); let n = 0; while (!g.s.scene && n++ < 600) run(g, .1, { mz: 1 }); assert.ok(g.s.scene && g.s.scene.ask, 'the letter is open'); if (how === 'skip') run(g, .2, { skip: 1 }); else for (let k = 0; k < 2400 && g.s.scene; k++) { const q = g.s.scene.pend; run(g, .1, how === 'pick' && q && q.t > .6 ? { choose: 1, next: q.t > .8 ? 1 : 0 } : {}); }
    run(g, .5); assert.equal(g.s.scene, null, how); assert.equal(g.s.story.letter.length, 4, how); assert.equal(g.s.story.letter[0], how === 'pick' ? '2.3a-02' : '2.3a-01'); const again = new Game(await load('2.4'), { diff: 'medium', seed: 1, story: g.s.story }); assert.deepEqual(again.s.story.letter, g.s.story.letter); }
});
test('an ice stair lasts ten seconds, and the water under it hurts nobody', async () => {
  const g = await at('2.4', 1), h = g.leader(); setPart(g, 'fall0', 'frozen'); run(g, 9.5); assert.equal(g.s.parts.fall0.st, 'frozen'); run(g, 1); assert.equal(g.s.parts.fall0.st, 'flowing'); const v = h.vigor, p = g.def.parts.fall0; go(g, h, { x: p.x, y: p.y + 2, z: p.z }); h.on = false; run(g, 2); assert.equal(h.vigor, v);
});
const riding = async (o) => { const g = await at('2.4', 7, o); let n = 0; while (!g.s.mount && n++ < 100) run(g, .1); return g; };
test('on a ride a low branch hits whoever stands and spares whoever ducks', async () => {
  for (const b of [0, 1]) { const g = await riding({ diff: 'hard' }), q = g.def.rides.leaf.things.find((t) => t.k === 'beam' && !t.w), m = g.s.mount; m.d = q.d - 6; m.n = 0; const ev = run(g, 1.4, { b }); assert.equal(ev.some((e) => e.e === 'ridehit' && e.k === 'beam'), !b); }
});
test('on a ride a gap is jumped, a rock is steered round, and the family stays aboard', async () => {
  const g = await riding(), T = g.def.rides.leaf.things, m = g.s.mount, gap = T.find((t) => t.k === 'gap'); m.d = gap.d - 1; assert.ok(!run(g, 1, { a: 1 }).some((e) => e.e === 'ridehit')); for (const h of g.heroes) assert.ok(Math.hypot(h.x - m.x, h.z - m.z) < 3);
  const x = m.side, p = g.world.at(g.s.prog); run(g, .6, { mx: -Math.cos(p.yaw), mz: Math.sin(p.yaw) }); assert.ok(g.s.mount.side > x + 1, 'right is right');
});
test('whoever jumps aboard needs two different people to be thrown off', async () => {
  const g = await riding({ players: 1 }), m = g.s.mount; m.aboard.push({ side: 1, u: .5, st: 'hold', t: 0, id: 99, kind: 'runner' }); m.fam = -99; const by = g.leader().id; const ev = [...run(g, .1, { x: 1 }), ...run(g, 1.2)].filter((e) => e.e === 'rideknock'); assert.deepEqual(ev.map((e) => e.off), [0, 1]); assert.equal(ev[0].by, by); assert.notEqual(ev[1].by, by); assert.equal(m.aboard.length, 0);
});
test('in the Tangle nobody can be called, and one weaver ties up the other', async () => {
  const g = await at('2.5', 2); run(g, .5, { mz: 1 }); assert.ok(['michael', 'vanessa', 'daniel'].every((id) => g.s.heroes[id].taken)); run(g, .1, { pick: 'daniel' }); assert.equal(g.leader().id, 'joshua'); let n = 0; while (!g.s.foes.length && n++ < 60) run(g, .1, { mz: 1 });
  const [a, b] = g.s.foes, j = g.leader(); go(g, j, { x: 0, y: .8, z: 105 }); j.invuln = 9; Object.assign(a, { x: 0, z: 97.5, st: 'wind', t: 0, aim: undefined }); Object.assign(b, { x: 0, z: 101.4, st: 'rest', t: -9 }); run(g, 1.4); assert.equal(a.st, 'tied'); assert.equal(b.st, 'tied'); assert.equal(g.s.parts.room0.st, 'open');
});
test('a second player whose hero is gone goes on as a light beside Joshua', async () => {
  const g = await at('2.5', 2, { players: 2 }); run(g, .5); assert.ok(g.s.vars.fly); const x = g.s.vars.fly.x; run(g, .5, [{}, { mx: 1 }]); assert.ok(g.s.vars.fly.x > x + 2);
});
test('two latches must be worked together, one on each side of the wall', async () => {
  const g = await at('2.5', 5); setPart(g, 'latchin', 'on'); run(g, 5); assert.equal(g.s.parts.gardenwall.st, 'shut'); assert.equal(g.s.parts.latchin.st, 'off'); setPart(g, 'latchin', 'on'); setPart(g, 'latchout', 'on'); run(g, .1); assert.equal(g.s.parts.gardenwall.st, 'open');
});
test('holding jump in the air glides once Speedy has hatched, and not before', async () => {
  const sink = async (known) => { const g = await at('2.7', 5), h = g.leader(); if (!known) g.s.known = g.s.known.filter((k) => k !== 'gale'); else if (!g.s.known.includes('gale')) g.s.known.push('gale'); h.y += 9; h.on = false; const y = h.y; run(g, 1, { a: 1 }); return y - h.y; }; assert.ok(await sink(true) < 2.4); assert.ok(await sink(false) > 6);
});
test('the wrong twig gives way, the lit one holds', async () => {
  const g = await at('2.7', 2); run(g, 4); const i = 4, ok = g.def.goodTwig(g, i), bad = ok === 'l' ? 'r' : 'l', j = g.s.heroes.joshua; for (const [s, st] of [[ok, 'whole'], [bad, 'broken']]) { const p = g.def.parts['twig' + i + s]; go(g, j, { x: p.x, y: p.y + .02, z: p.z }); run(g, 1.1); assert.equal(g.s.parts['twig' + i + s].st, st); }
});
