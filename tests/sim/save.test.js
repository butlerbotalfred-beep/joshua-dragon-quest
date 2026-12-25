import test from 'node:test'; import assert from 'node:assert/strict';
import { Saves, Tab, NAME, OLD, KEEP, seal, open, oldGame, localStore } from '../../src/core/save.js'; import { maker } from '../../src/core/rng.js'; import { crc32 } from '../../src/core/crc.js';
import { Copy, fileOf } from '../../src/core/copy.js';
class Box { constructor() { this.m = new Map(); this.wrote = new Set(); this.left = Infinity; this.max = Infinity; }
  tick() { if (this.left-- <= 0) throw Error('the page was closed'); } get(k) { this.tick(); return this.m.get(k) ?? null; }
  set(k, t) { this.tick(); this.wrote.add(k); if (t.length > this.max) throw Error('full'); if (this.left <= 0 && this.torn) { this.m.set(k, t.slice(0, Math.floor(t.length * this.torn))); throw Error('the page was closed'); } this.m.set(k, t); } del(k) { this.tick(); this.wrote.add(k); this.m.delete(k); }
  getItem(k) { return this.m.get(k) ?? null; } setItem(k, t) { this.wrote.add(k); this.m.set(k, t); } removeItem(k) { this.wrote.add(k); this.m.delete(k); } }
const game = (n) => ({ chapter: '1.1', checkpoint: n, played: n, state: { n, text: 'ö€' + 'x'.repeat(n % 90) } });

test('1,000 random closings lose nothing beyond the last finished save', async () => {
  const r = maker(5), a = new Box(), b = new Box(); let sure = -1, tried = -1;
  for (let i = 0; i < 1000; i++) { const s = new Saves([a, b], () => 1000 + i); a.left = b.left = Infinity; if (r() < .8) { a.left = r.int(14); b.left = r.int(14); a.torn = b.torn = r(); } tried = i; const w = await s.write(0, game(i)); a.left = b.left = Infinity; a.torn = b.torn = 0; const got = await new Saves([a, b]).read(0); if (w.ok) sure = i; if (sure >= 0) { assert.ok(got.data, 'a save exists'); assert.ok(got.data.state.n >= sure && got.data.state.n <= tried, `at ${i}: ${got.data.state.n} is older than ${sure}`); sure = got.data.state.n; } }
});
test('one changed byte anywhere is noticed, and the copy before is used', async () => {
  const good = seal(game(7)); for (let i = 0; i < good.length; i++) { const t = good.slice(0, i) + String.fromCharCode(good.charCodeAt(i) ^ 1) + good.slice(i + 1); const o = open(t); assert.ok(!o.data || JSON.stringify(o.data) === JSON.stringify(open(good).data), 'byte ' + i); }
  const a = new Box(), s = new Saves([a], () => 0); for (let i = 0; i < 5; i++) await s.write(1, game(i)); const newest = [...a.m.keys()].find((k) => JSON.parse(a.m.get(k)).n === 5); a.m.set(newest, a.m.get(newest).replace('1.1', '1.2')); const got = await s.read(1); assert.equal(got.data.state.n, 3); assert.equal(got.damaged, true);
});
test('all copies damaged: says so and does not crash', async () => { const a = new Box(), s = new Saves([a]); for (let i = 0; i < 4; i++) await s.write(0, game(i)); for (const k of a.m.keys()) a.m.set(k, a.m.get(k).slice(4)); const g = await s.read(0); assert.equal(g.data, null); assert.equal(g.damaged, true); });
test('version 0 is brought forward; a save from the future is neither used nor overwritten', async () => {
  const body = { v: 0, n: 1, chapter: '1.2' }; const g = open(JSON.stringify({ ...body, check: crc32(JSON.stringify(body)) })); assert.equal(g.data.v, 1); assert.deepEqual(g.data.found, {});
  const a = new Box(), f = { v: 99, n: 9 }, t = JSON.stringify({ ...f, check: crc32(JSON.stringify(f)) }); a.m.set(`${NAME}:s0:1`, t); const s = new Saves([a]); for (let i = 0; i < 6; i++) await s.write(0, game(i)); assert.equal(a.m.get(`${NAME}:s0:1`), t); assert.equal((await s.read(0)).newer, true); assert.equal((await s.read(0)).data.state.n, 5);
});
test('a full or blocked place: the other one is used, and with none it says so', async () => { const a = new Box(), b = new Box(); a.max = 10; const s = new Saves([a, b]); assert.deepEqual((await s.write(0, game(1))).places, 1); assert.equal((await s.read(0)).data.state.n, 1); b.max = 10; assert.equal((await s.write(0, game(2))).ok, false); assert.equal(s.trouble, 'none'); });
test('three kept, slots apart, newest first', async () => { const a = new Box(), s = new Saves([a]); for (let i = 0; i < 9; i++) await s.write(i % 3, game(i)); assert.equal(a.m.size, 9); for (let i = 9; i < 30; i++) await s.write(0, game(i)); assert.equal([...a.m.keys()].filter((k) => k.includes(':s0:')).length, KEEP); assert.equal((await s.latest()).data.state.n, 29); assert.equal((await s.read(1)).data.state.n, 7); });
test('the old games\' saves are read and never written', async () => { const ls = new Box(); for (const k of OLD) ls.m.set(k, '{"level":6}'); const s = new Saves([localStore(ls)]); for (let i = 0; i < 9; i++) await s.write(i % 3, game(i)); for (let i = 0; i < 3; i++) await s.erase(i); assert.equal(oldGame(ls).data.level, 6); for (const k of ls.wrote) assert.ok(k.startsWith(NAME), k); for (const k of OLD) assert.equal(ls.m.get(k), '{"level":6}'); assert.throws(() => localStore(ls).del(OLD[0])); });
test('two tabs: the second one sees the first', () => { const ls = new Box(); let t = 0; const a = new Tab(ls, () => t, 'a'), b = new Tab(ls, () => t, 'b'); assert.equal(a.other(), false); a.beat(); assert.equal(b.other(), true); assert.equal(a.other(), false); t = 6000; assert.equal(b.other(), false); b.beat(); assert.equal(a.other(), true); b.leave(); assert.equal(a.other(), false); });
test('to a file and back', () => { const s = new Saves([]); assert.equal(s.fromFile(s.toFile(game(3))).data.state.n, 3); assert.equal(s.fromFile('hello').bad, 'damaged'); });
test('the copy on the Mac: what is newer comes over, nothing is pushed off, a broken copy is left alone', async () => {
  const mac = new Map(), copy = () => new Copy(async (f) => { if (!f) return JSON.stringify([...mac.keys()]); if (!mac.has(f)) throw new Error('404'); return mac.get(f); }, async (f, t) => void mac.set(f, t));
  const a = new Saves([new Box()]), b = new Saves([new Box()]), one = { ...game(1), made: 111 }, r = await a.write(0, one); assert.ok(await copy().here()); await copy().send({ ...one, n: r.n }); await b.write(0, { ...game(2), made: 222 });
  assert.equal(await copy().bring(b), 1); assert.equal((await b.read(0)).data.made, 222); assert.equal((await b.read(1)).data.made, 111); assert.equal(await copy().bring(b), 0);
  const on = await b.write(1, { ...game(7), made: 111 }); await copy().send({ ...game(7), made: 111, n: on.n }); assert.equal(await copy().bring(a), 1); assert.equal((await a.read(0)).data.state.n, 7); assert.equal(await copy().send({ ...one, n: 1 }), false);
  await b.write(2, { ...game(3), made: 333 }); mac.set(fileOf(444), mac.get(fileOf(111)).slice(5)); await copy().send({ ...game(5), made: 555, n: 9 }); assert.equal(await copy().bring(b), 0); assert.deepEqual((await b.list()).map((s) => s.data.made), [222, 111, 333]);
  const off = new Copy(async () => { throw new Error('off'); }, async () => { throw new Error('off'); }); assert.equal(await off.here(), false); assert.equal(await off.send({ ...one, n: 5 }), false); assert.equal(await off.bring(a), 0);
});
