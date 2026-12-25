// The rules that came in when the difficulty was measured (docs/longform/05-difficulty.md), each by itself.
import test from 'node:test'; import assert from 'node:assert/strict'; import { newLab, step, as, put, onlyOne, foe } from './help.js';
import { hurtFoe } from '../../src/sim/combat.js'; import { Game, blank } from '../../src/sim/sim.js'; import { load, READY } from '../../src/chapters/index.js'; import { T, dv, LEVELS } from '../../src/sim/tune.js'; import { chapters } from '../../data/all.js'; import { First } from '../../src/ui/first.js';

const blows = (diff, n, kind = () => 'strike') => { const g = newLab({ diff }); as(g, 'joshua'); onlyOne(g); const f = foe(g, 'guard', 0, 6), out = []; f.max = f.shell = 1e5; for (let i = 0; i < n; i++) { const was = f.shell; hurtFoe(g, f, 10, kind(i), 'joshua'); out.push(was - f.shell); step(g, 20); } return out; };
test('a foe learns a light blow that is only repeated, and forgets it after another one', () => {
  for (const diff of LEVELS) { const n = T.difficulty[diff].sameOld, b = blows(diff, 9); assert.equal(b[0] > 0, true); for (let i = 0; i < 9; i++) assert.ok(Math.abs(b[i] / b[0] - (n && i >= n ? .3 : 1)) < .01, `${diff}: blow ${i + 1} took ${b[i]} of ${b[0]}`); }
  const b = blows('hard', 12, (i) => (i % 4 === 3 ? 'heavy' : 'strike')); assert.ok(b.every((v) => v >= b[0] * .99), 'a heavy blow in between keeps it guessing');
});
test('a stone ledgeling can be chipped by small hands on Easy only', () => { for (const diff of LEVELS) { const g = newLab({ diff }); as(g, 'daniel'); onlyOne(g); const f = foe(g, 'ledgeling', 0, 6); f.stone = 1; const was = f.shell; hurtFoe(g, f, 10, 'strike', 'daniel'); assert.equal(f.shell < was, diff === 'easy', diff); } });
test('a line-up written for one setting is used on that setting', async () => {
  const total = (o) => Object.values(o).reduce((a, b) => a + b, 0); let n = 0, begun = 0;
  for (const c of chapters) for (const [i, b] of c.beats.entries()) {
    if (b.k !== 'fight' || !b.on) continue; n++;
    for (const diff of Object.keys(b.on)) { if (!READY.includes(c.id)) continue; const g = new Game(await load(c.id), { diff, seed: 2 }), k = g.def.beats.findIndex((q) => q.k === 'fight' && q.id === b.id); g.jump(k); for (let j = 0; j < 240 && !g.s.fight; j++) { const h = g.leader(), a = g.def.beats[k]; const p = a.at || g.world.at(a.d); if (j === 5) g.place(p.x, p.y ?? g.world.height(p.x, p.z), p.z, 0); g.step([blank()]); } if (!g.s.fight || g.def.beats[k].exact) continue; const there = g.s.foes.filter((f) => !f.boss).length + g.s.fight.list.length; begun++; assert.ok(there <= total(b.on[diff]) + 1, `${b.id} ${diff}: ${there} for ${total(b.on[diff])}`); }
  }
  assert.ok(n >= 30); assert.ok(begun >= 40, 'only ' + begun + ' were begun');
});
test('a weaver mends less each time, so no fight can go round in circles', () => {
  const g = newLab({ diff: 'hard' }); as(g, 'joshua'); onlyOne(g); put(g, g.leader(), -9, 3); const w = foe(g, 'weaver', 0, 14, { wait: 0 }), f = foe(g, 'guard', 2, 14); f.max = 1000; f.shell = 10; const got = []; let was = f.shell;
  for (let i = 0; i < 60 * 120 && got.length < 5; i++) { step(g); w.shell = w.max; w.cracked = null; if (f.shell > was + 1) got.push(f.shell - was); f.shell = was = 10; for (const h of g.heroes) h.vigor = 80; }
  assert.ok(got.length >= 4, 'it mended ' + got.length + ' times'); for (let i = 1; i < got.length; i++) assert.ok(got[i] < got[i - 1] * .8, got.map(Math.round).join());
});
test('trials have lighter numbers of their own, and only inside a trial', () => { const s = { diff: 'hard', sliders: {} }, a = dv(s, 'foeShell'); assert.equal(a, T.difficulty.hard.foeShell); assert.equal(dv({ ...s, trial: { kind: 'x' } }, 'foeShell'), T.trial.hard.foeShell ?? a); assert.ok(Object.keys(T.trial.hard).length > 1); });
test('ordinary foes on Hard are at most 15% tougher than on Medium', () => { assert.ok(T.difficulty.hard.foeShell / T.difficulty.medium.foeShell <= 1.15); });
test('the last egg gets warm in the end, even if nobody holds the walls', async () => {
  const g = new Game(await load('5.7'), { diff: 'hard', seed: 1 }), i = g.def.beats.findIndex((b) => b.k === 'fight'); g.jump(i); const b = g.def.beats[i]; g.place(b.at.x, b.at.y, b.at.z, 0); let t = 0; while (t < 60 * 400 && !g.s.vars.out) { g.step([blank()]); g.take(); for (const h of g.heroes) { h.vigor = 80; h.caught = 0; } t++; } assert.ok(g.s.vars.out, 'still not after ' + Math.round(t / 60) + ' s');
});
test('the hedges of 2.5 glide back when the weavers are tied up', async () => { const g = new Game(await load('2.5'), { diff: 'hard', seed: 1 }); g.jump(3); for (const k in g.s.parts) if (k.startsWith('hedge')) g.s.parts[k].ox = 1.6; for (let i = 0; i < 60 * 6; i++) g.step([blank()]); for (const k in g.s.parts) if (k.startsWith('hedge')) assert.equal(g.s.parts[k].ox, 0, k); });
test('a move that nobody has used for three days of play is shown once more', () => { const k = { 'do:spark': 1 }; const day = (d) => new First(k, null, d); let f = day('a'); k['day:spark'] = k.day; for (const d of ['b', 'c']) { f = day(d); assert.equal(f.fresh('spark'), false); } f = day('d'); assert.equal(f.fresh('spark'), true); k['day:spark'] = k.day; assert.equal(f.fresh('spark'), false); });
