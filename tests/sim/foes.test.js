// Each kind of foe by itself: it comes, it warns, it strikes, one person cracks it and another one ends it; and one button alone does not do it.
import test from 'node:test'; import assert from 'node:assert/strict';
import { F, dv } from '../../src/sim/tune.js'; import { newLab, step, as, put, onlyOne, foe } from './help.js';
const KINDS = Object.keys(F), yaw = (a, b) => Math.atan2(b.x - a.x, b.z - a.z), CALM = ['weaver', 'bellman'];   // these two help others and never strike
const alone = (diff, who = 'joshua') => { const g = newLab({ diff }), h = as(g, who); onlyOne(g); put(g, h, 0, 60, 0); return [g, h]; };
// a ledgeling only moves while nobody looks at it
const lookAway = (k, h, f) => { if (k === 'ledgeling') h.face = yaw(h, f) + Math.PI; };

for (const k of KINDS) {
  test(`foe ${k}: warns first, on every setting, and never strikes without`, () => {
    for (const diff of ['easy', 'medium', 'hard']) {
      const [g, h] = alone(diff), f = foe(g, k, 0, 62.4, { wait: .05 }); let warned = null, early = 0, struck = 0;
      for (let i = 0; i < 60 * 16 && !struck; i++) {
        h.invuln = 9; h.x = 0; h.z = 60; lookAway(k, h, f);
        for (const e of step(g, 1)) { if (e.e === 'warn' && e.id === f.id) warned = { at: g.s.t, time: e.time }; }
        if (f.st === 'strike' || f.st === 'rest' && warned) { struck = g.s.t; if (!warned) early++; }
      }
      assert.ok(warned, `${k} never warns on ${diff}`); assert.equal(early, 0); assert.ok(struck, `${k} never acts on ${diff}`);
      assert.ok(struck - warned.at >= warned.time - .06, `${k} on ${diff}: said ${warned.time}, gave ${struck - warned.at}`);
      assert.ok(warned.time >= F[k].windUp * dv(g.s, 'windUp') - .01 || CALM.includes(k), `${k} on ${diff}: ${warned.time} is shorter than the table`);
    }
  });
  test(`foe ${k}: one person cracks it, another one ends it`, () => {
    const [g] = alone('hard'), f = foe(g, k, 0, 63); g.hurt(f, 9999, 'strike', 'joshua'); assert.ok(f.cracked, 'cracks'); assert.ok(!f.gone);
    step(g, 20); for (let i = 0; i < 4; i++) g.hurt(f, 5, 'strike', 'joshua'); assert.ok(!f.gone, 'not by the same hand'); as(g, 'vanessa'); g.hurt(f, 5, 'strike', 'vanessa'); assert.ok(f.gone, 'by another');
  });
  test(`foe ${k}: a minute and a half of one button does not beat it on Hard`, () => {
    for (const who of ['joshua', 'michael']) {
      const [g, h] = alone('hard', who), f = foe(g, k, 0, 63, { wait: .5 });
      for (let i = 0; i < 60 * 90; i++) { h.caught = 0; h.vigor = Math.max(h.vigor, 50); const a = yaw(h, f), D = Math.hypot(f.x - h.x, f.z - h.z), go = D > 1.2 ? 1 : .1; step(g, 1, { mx: Math.sin(a) * go, mz: Math.cos(a) * go, x: i % 20 < 3 ? 1 : 0 }); if (f.gone) break; }
      assert.ok(!f.gone, `${who} beat a ${k} with one button`);
    }
  });
}
// The six reactions once more, as they happen in play: set up by the family, finished by a player, and the family by itself fills no ring.
test('reactions: a player finishes what the family set up, and only then the ring grows', () => {
  const PAIR = { shatter: ['chilled', 'staggered'], cometTail: ['burning', 'spinning'], launch: ['staggered', 'spinning'], steam: ['burning', 'chilled'], soften: ['burning', 'staggered'], slide: ['chilled', 'spinning'] };
  for (const [k, [a, b]] of Object.entries(PAIR)) {
    const set = (first, second) => { const g = newLab(); as(g, 'joshua'); onlyOne(g); const f = foe(g, 'guard', 9, 60), m = g.s.magic; g.hurt(f, 1, 'slam', first, a); g.hurt(f, 1, 'slam', second, b); return { hit: g.take().some((e) => e.e === 'reaction' && e.k === k), more: g.s.magic - m }; };
    const mine = set('vanessa', 'joshua'), begun = set('joshua', 'vanessa'), theirs = set('vanessa', 'daniel'); assert.ok(mine.hit && begun.hit && theirs.hit, k); assert.ok(mine.more > 0, k + ' fills the ring'); assert.ok(begun.more > 0, k + ' begun by a player'); assert.equal(theirs.more, 0, k + ' by the family alone');
  }
});
