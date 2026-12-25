// The faults of the older versions of this game, one by one. None of them may come back.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { Game, ORDER, blank, learnedBefore } from '../../src/sim/sim.js'; import { READY, load } from '../../src/chapters/index.js'; import { chapters } from '../../data/all.js'; import { follows } from '../../src/sim/order.js'; import { F } from '../../src/sim/tune.js';
import { Saves } from '../../src/core/save.js'; import { newLab, step, as, put, onlyOne, foe } from './help.js';
import { Bot } from '../../src/sim/bot.js';
const GIFT = { speedy: 'gale', ember: 'greatFlame', frosty: 'greatFreeze', samson: 'mightyPush' }, GUARDIANS = ['The Great Bear', 'The Ember Golem', 'The Great Black Dragon'];   // these chapters are called after somebody
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const walk = (d) => fs.readdirSync(path.join(root, d), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.posix.join(d, e.name)) : [path.posix.join(d, e.name)]));
const shelf = () => { const m = new Map(); return { m, get: async (k) => m.get(k) ?? null, set: async (k, v) => void m.set(k, v), del: async (k) => void m.delete(k) }; };

test('hardcoded: the names of the chapters stand in the data and nowhere in the code', () => {
  for (const f of walk('src').filter((q) => q.endsWith('.js'))) { const t = read(f); for (const c of chapters) if (c.name.split(' ').length > 2 && !GUARDIANS.includes(c.name)) assert.ok(!t.includes(`'${c.name}'`) && !t.includes(`"${c.name}"`), `${f} names "${c.name}"`); }
  assert.deepEqual(ORDER, chapters.map((c) => c.id));
});
test('unguarded: a save that lacks any one field still loads and plays', async () => {
  for (const id of ['1.4', '3.7', '5.5']) { const ch = await load(id), g = new Game(ch, { diff: 'medium', seed: 2 }); g.jump(2); step(g, 90); const whole = JSON.parse(g.save()); for (const k of Object.keys(whole)) { const less = { ...whole }; delete less[k]; let q; try { q = new Game(ch, { state: JSON.stringify(less) }); for (let i = 0; i < 40; i++) q.step([blank()]); } catch (e) { assert.fail(`${id} without ${k}: ${e.message}`); } } }
});
test('silent: a save of a newer version is reported, shown, and cannot be begun over', async () => {
  const a = shelf(), S = new Saves([a]); await S.write(0, { chapter: '1.1', done: [], n: 1 }); for (const [k, v] of a.m) a.m.set(k, v.replace(/"v":\d+/, '"v":99')); const [first] = await S.list(); assert.ok(first.newer || first.damaged); assert.ok(!first.empty);
  assert.match(read('src/ui/app.js'), /s\.newer \? 'Kept by a newer version of the game/); assert.match(read('src/ui/app.js'), /off: !d && \(why === 'open' \|\| s\.newer\)/);
});
test('rescue: the family stops for somebody who is caught, also while following', () => {
  const g = newLab(), h = as(g, 'joshua'); put(g, h, 0, 40, 0); g.heroes.filter((o) => o !== h).forEach((o, i) => put(g, o, i - 1, 37.5, 0)); const d = g.s.heroes.daniel; d.caught = 1; d.vigor = 0; let t = 0; while (d.caught && t < 60 * 20) { step(g, 1, { mz: t < 240 ? .6 : 0 }); t++; } assert.equal(d.caught, 0); assert.ok(t < 60 * 15, `took ${t / 60} s`);
});
test('waiting: foes come to whoever stands still', () => {
  for (const k of Object.keys(F)) { if (!F[k].speed) continue; const g = newLab(), h = as(g, 'joshua'); onlyOne(g); put(g, h, 0, 40, Math.PI); foe(g, k, 0, 54, { wait: .1 }); let warned = 0; for (let i = 0; i < 60 * 20 && !warned; i++) { h.invuln = 9; if (step(g, 1).some((e) => e.e === 'warn')) warned = 1; } assert.ok(warned, `a ${k} waits`); }
});
// a last goal without words is a silence on purpose (6.6), and nobody is told what to do in 6.7; the quiet garden (s4) only gives its hints
test('goalless: there is always a goal in words, and every fight, gate, puzzle and ride belongs to one', async () => {
  for (const id of READY) { const g = new Game(await load(id), { diff: 'medium', seed: 1 }), G = g.def.goals; if (['6.7', 's4'].includes(id)) continue; assert.ok(G.why && G.steps.length, `${id} has no goal`); for (const t of G.steps.slice(0, -1)) assert.ok(String(t.text ?? t).trim().length > 3, `${id}: an empty goal`); for (const b of g.def.beats) if (b.goal !== undefined) assert.ok(b.goal >= -1 && b.goal < G.steps.length, `${id} beat ${b.i}: goal ${b.goal} of ${G.steps.length}`); }
});
test('sameness: no two chapters have the same light, and no two the same place, hour and music', async () => {
  const looks = {}, set = {}; for (const id of READY) { const g = new Game(await load(id), { diff: 'medium', seed: 1 }), l = JSON.stringify(g.def.lights || g.def.lookId), c = chapters.find((q) => q.id === id), k = [c.place, c.hour, c.music].join('|'); assert.ok(!looks[l], `${id} and ${looks[l]} share ${l}`); looks[l] = id; assert.ok(!set[k], `${id} and ${set[k]}: ${k}`); set[k] = id; }
});
test('reload: a finished chapter is read back, and the story goes on behind it', async () => {
  const S = new Saves([shelf()]); await S.write(1, { chapter: '1.2', done: ['0', '1.1'], story: {}, n: 5 }); const { data } = await S.read(1); assert.deepEqual(data.done, ['0', '1.1']); assert.equal(follows('1.1', data.done, data.story), '1.2');
});
test('cdn: everything the first page asks for lies beside it', () => {
  const html = read('index.html'); assert.ok(!/https?:\/\/(?!www\.w3\.org)/.test(html)); const map = JSON.parse(html.match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]).imports; for (const v of Object.values(map)) assert.ok(fs.existsSync(path.join(root, v)), v);
});
test('pushes: the family neither solves a puzzle by itself nor moves a stone', async () => {
  for (const id of READY) { const def = await load(id), all = new Game(def, { diff: 'medium', seed: 1 }).def.beats; for (const b of all.filter((q) => q.k === 'puzzle')) { const g = new Game(def, { diff: 'medium', seed: 1 }); g.jump(b.i); for (let i = 0; i < 60 * 4; i++) g.step([blank()]); const stones = JSON.stringify(g.s.blocks.map((q) => [Math.round(q.x), Math.round(q.z)])), done = () => (g.def.beats[b.i].steps || []).map((q) => +!!q.done(g)).join(''), was = done(); for (let i = 0; i < 60 * 45; i++) g.step([blank()]); assert.ok(!g.s.over && g.s.beat.i <= b.i, `${id}#${b.i} was solved by nobody`); assert.equal(done(), was, `${id}#${b.i}`); assert.equal(JSON.stringify(g.s.blocks.map((q) => [Math.round(q.x), Math.round(q.z)])), stones, `${id}#${b.i}: a stone moved`); } }
});
test('icelock: cold does not stop a guardian', async () => {
  for (const id of ['1.7', '2.7', '3.7', '4.7', '5.6'].filter((q) => READY.includes(q))) { const def = await load(id), probe = new Game(def, { diff: 'medium', seed: 1 }), b = probe.def.beats.find((q) => q.k === 'boss'); if (!b) continue;
    const run = (cold) => { const g = new Game(def, { diff: 'medium', seed: 1 }); g.jump(b.i); let seen = 0; for (let i = 0; i < 60 * 40; i++) { for (const h of g.heroes) { h.invuln = 9; h.caught = 0; } if (cold && g.s.boss) for (const f of g.s.foes) if (!f.gone) g.hurt(f, 0, 'frost', 'vanessa', 'chilled'); g.step([{ ...blank(), rt: cold && i % 30 === 0 ? 1 : 0 }]); for (const e of g.take()) if (e.e === 'warn' || e.e === 'telegraph' || e.e === 'bosswarn') seen++; } return seen; };
    const free = run(false), iced = run(true); assert.ok(iced >= free * .5, `${id}: ${iced} warnings under constant cold, ${free} without`); }
});
test('hatching: skipping the scene in which one hatches keeps the dragon and the gift, also through a save', async () => {
  const seen = []; for (const id of READY) { const def = await load(id), eggs = new Game(def, { diff: 'medium', seed: 1 }).def.beats.filter((b) => b.egg && GIFT[b.egg.who]); for (const b of eggs) { const gift = GIFT[b.egg.who]; seen.push(b.egg.who);
    const run = (skip) => { const g = new Game(def, { diff: 'medium', seed: 1 }), bot = new Bot('family', 1, 0); g.jump(b.i); bot.skips = skip; let n = 0, after = 0; while (!g.s.over && n++ < 60 * 400 && after < 60 * 40 && !g.s.known.includes(gift)) { g.step([bot.think(g)]); if (g.s.beat.i > b.i && !g.s.scene) after++; } return g; };   // the gift is learned a few steps later, at the first thing that needs it
    const a = run(false), k = run(true); assert.ok(a.s.known.includes(gift), `${id}: watched, but no ${gift}`); assert.ok(k.s.known.includes(gift), `${id}: skipped, and ${gift} is lost`); assert.deepEqual([...k.s.known].sort(), [...a.s.known].sort()); const back = new Game(def, { diff: 'medium', seed: 1, state: k.save() }); assert.ok(back.s.known.includes(gift), `${id}: ${gift} is not in the save`); } }
  assert.deepEqual(seen.sort(), Object.keys(GIFT).sort());
});
