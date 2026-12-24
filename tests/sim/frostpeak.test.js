// what the fourth place teaches: thin ice, a flame in a storm, a pipe that blows, eyes at a window, a dance, and doing nothing at all. And the rooms in the castle, where nobody can fail
import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../../src/sim/sim.js';
import { load } from '../../src/chapters/index.js';
import { setPart } from '../../src/sim/parts.js';
import { blank } from '../../src/sim/heroes.js';
const at = async (id, n, o = {}) => { const g = new Game(await load(id), { diff: 'medium', seed: 3, ...o }); g.jump(n); return g; };
const run = (g, secs, inp = {}) => { const out = []; for (let i = 0; i < secs * 60; i++) { g.step([{ ...blank(), ...inp }]); out.push(...g.take()); } return out; };
const go = (g, h, p) => { Object.assign(h, { x: p.x, y: p.y ?? g.def.world.height(p.x, p.z), z: p.z, vx: 0, vy: 0, vz: 0, on: true, act: null, still: 0 }); h.safe = { x: h.x, y: h.y, z: h.z }; };
const begun = (g, inp = { mz: .6 }) => { let n = 0; const ev = []; while (g.s.beat.st !== 'on' && n++ < 200) ev.push(...run(g, .1, inp)); assert.equal(g.s.beat.st, 'on'); return ev; };

test('a stopped pipe is quiet and thaws again, sooner on Hard', async () => {
  const last = {}; for (const diff of ['easy', 'hard']) { const g = await at('4.3', 4, { diff }); begun(g); const id = 'pipe0' + g.def.lowPipe(g, 0); setPart(g, id, 'stopped'); assert.ok(g.def.organDumb(g, 0)); let t = 0; while (g.s.parts[id].st === 'stopped' && t < 40) { run(g, .5); t += .5; } last[diff] = t; } assert.ok(last.easy > last.hard + 6, JSON.stringify(last));
});
test('the row blows back whoever stands before its low pipe, and lets them by when it is stopped', async () => {
  const walk = async (stop) => { const g = await at('4.3', 4); begun(g); const id = 'pipe0' + g.def.lowPipe(g, 0), p = g.def.parts[id], h = g.leader(); go(g, h, { x: 2.1, z: p.z - 4 }); if (stop) setPart(g, id, 'stopped'); run(g, 4, { mz: 1 }); return h.z - p.z; };
  const blown = await walk(false), by = await walk(true); assert.ok(blown < 0, 'held back: ' + blown); assert.ok(by > 1, 'through: ' + by);
});
test('in the open wind the flame never quite goes out on Easy, and on Hard it does', async () => {
  for (const [diff, out] of [['easy', false], ['hard', true]]) { const g = await at('4.3', 0, { diff }); begun(g); let gone = false; for (let i = 0; i < 300 && !gone; i++) { for (const h of g.heroes) go(g, h, { x: 0, z: h.id === 'daniel' ? 82 : 58 }); gone = run(g, .25).some((e) => e.e === 'flameout'); } assert.equal(gone, out, diff); }
});
test('the eye goes from window to window, and whoever stands before the one she looks through is seen', async () => {
  const g = await at('4.35', 2); begun(g); const w = g.def.parts.pane1; let ev = []; for (let i = 0; i < 60 && !ev.some((e) => e.e === 'spotted'); i++) { go(g, g.leader(), { x: .4, y: 0, z: w.z }); ev = ev.concat(run(g, .5)); } assert.ok(ev.some((e) => e.e === 'eyeat')); assert.ok(ev.some((e) => e.e === 'spotted'), 'seen');
});
test('the dance: a step with the light counts, a missed line is danced again, and Easy always goes on', async () => {
  for (const diff of ['easy', 'medium']) { const g = await at('4.4', 3, { diff }); begun(g); const ev = run(g, 24); assert.ok(ev.some((e) => e.e === 'stepmissed')); assert.equal(ev.some((e) => e.e === 'danceagain'), diff !== 'easy'); assert.equal(ev.some((e) => e.e === 'phrase'), diff === 'easy'); }
  const g = await at('4.4', 3); begun(g); let ok = 0; for (let i = 0; i < 24 * 60 && !(g.s.vars.dance && g.s.vars.dance.line > 0); i++) { const d = g.def.dance(g), inp = blank(); if (d && d.bar >= 0 && !d.ok) { if (d.turn) inp.a = i % 8 < 4 ? 1 : 0; else { inp.mx = d.dir[0]; inp.mz = d.dir[1]; } } g.step([inp]); ok += g.take().filter((e) => e.e === 'stepright').length; } assert.ok(ok >= 7, 'steps: ' + ok); assert.equal(g.s.vars.dance.line, 1);
});
test('the yeti is helped by nobody doing anything: a hand on the controls only makes it take longer', async () => {
  const g = await at('4.6', 5); begun(g); run(g, 8); const was = g.s.vars.hush; assert.ok(was > 6, 'quiet so far: ' + was); assert.ok(run(g, 2, { mz: 1 }).some((e) => e.e === 'ripple')); assert.ok(g.s.vars.hush < was - 3); let n = 0; while (g.s.beat.i === 5 && n++ < 60) run(g, 1); assert.ok(g.s.beat.i > 5 && n < 40, 'it is over after ' + n);
});
test('the rooms in the castle wait for a hand and go on without one', async () => {
  for (const [id, film] of [['1.7', 'i1'], ['2.7', 'i2'], ['3.7', 'i3'], ['4.7', 'i4']]) {
    const def = (await at(id, 0)).def, n = def.beats.findIndex((b) => b.film === 'castle'); assert.ok(n > 0, id); assert.equal(def.beats[n].id, film);
    const g = await at(id, n), ev = begun(g); let t = 0; while (!g.s.over && g.s.beat.i === n && t < 240) { ev.push(...run(g, .5)); t += .5; } const on = ev.filter((e) => e.e === 'handon').length;
    assert.ok(on > 0, film + ' asks for something'); assert.equal(ev.filter((e) => e.e === 'handdone').length, on, film + ' goes on by itself'); assert.ok(t < 200, film + ' lasted ' + t);
  }
});
