// The fifteen Guardian Trials: the data is whole, the rules judge what they say they judge, and a test player who has read the rule can win each one.
import test from 'node:test'; import assert from 'node:assert/strict';
import { Game } from '../../src/sim/sim.js'; import { load } from '../../src/chapters/index.js';
import { TRIALS, GUARD, LINE, trialOf, trialChapter, enter, goalText, watch } from '../../src/sim/trial.js';
import { blank } from './help.js'; import { tryTrial } from '../../tools/balance.mjs';
const open = async (id) => { const R = trialOf(id), g = new Game(trialChapter(await load(R.ch), R), { diff: R.diff, seed: 2 }); enter(g); g.step([blank()]); g.take(); return { g, R }; };
const hear = (g, R, ...ev) => { for (const e of ev) g.events.push(e); watch(g, R, 0); };

test('three trials for each guardian, each with a rule, waves and three goals', () => {
  for (const of of Object.keys(GUARD)) assert.equal(TRIALS.filter((t) => t.of === of).length, 3, of);
  for (const R of TRIALS) { assert.equal(R.goals.length, 3, R.id); assert.equal(R.goals[0][0], 'done', R.id); assert.ok(R.waves.length && R.rule && R.name, R.id); for (const q of R.goals) assert.ok(goalText(q, R), R.id + ' ' + q[0]); }
});
test('the number in the rule is the number that is counted', () => {
  const N = { three: 3, six: 6, eight: 8, ten: 10, twelve: 12 };
  for (const R of TRIALS) if (R.n) { const said = R.rule.toLowerCase().match(/\b(three|six|eight|ten|twelve)\b/g) || []; assert.ok(said.some((w) => N[w] === R.n), `${R.id} counts ${R.n}: ${R.rule}`); }
});
test('your turn: the same finisher twice begins the count again', async () => {
  const { g, R } = await open('bear-2'), T = g.s.trial, down = (by, id) => ({ e: 'shatter', by, id, x: 0, z: 0 });
  hear(g, R, down('joshua', 901), down('daniel', 902), down('joshua', 903)); assert.equal(T.n, 3); hear(g, R, down('joshua', 904)); assert.equal(T.n, 1); assert.equal(T.breaks, 1);
});
test('somebody is asleep: over the line begins it again, a quiet step does not', async () => {
  const { g, R } = await open('yeti-1'), me = g.s.players[0].hero; hear(g, R, { e: 'swing', id: me }); assert.equal(g.s.trial.breaks, 0); g.s.trial.loud = LINE * 2; for (let i = 0; i < 12 && !g.s.trial.lost; i++) watch(g, R, 1 / 60); assert.equal(g.s.trial.breaks, 1);
});
test('light feet: eight blows are allowed and the ninth is not', async () => {
  const { g, R } = await open('vine-2'), T = g.s.trial, hit = () => ({ e: 'hurt', id: 'joshua' }); hear(g, R, ...Array.from({ length: 8 }, hit)); assert.ok(!T.lost); hear(g, R, hit()); assert.ok(T.lost);
});
test('a trial leaves its chapter as it was', async () => { const base = await load('1.1'), a = JSON.stringify(base.make().beats.map((b) => b.k)); trialChapter(base, trialOf('bear-2')).make(); assert.equal(JSON.stringify(base.make().beats.map((b) => b.k)), a); });

for (const R of TRIALS) test(`${R.id} "${R.name}" can be won, and every one of its leaves can be had`, async () => { const r = await tryTrial(R.id, 'teen', 2); assert.deepEqual(r.got, [1, 1, 1], JSON.stringify(r.runs)); assert.ok(r.runs.every((q) => !q.t || q.t >= 10), 'over before it has begun'); });
