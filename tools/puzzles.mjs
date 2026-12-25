// npm run puzzles [-- 1.2 2.1 ...]   every gate and puzzle: left in a mess and still solved, on all three settings, and its four hints
import os from 'node:os'; import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'; import { fileURLToPath } from 'node:url';
import { Game, ORDER, blank } from '../src/sim/sim.js'; import { Bot } from '../src/sim/bot.js'; import { READY, load } from '../src/chapters/index.js'; import { taughtBy } from '../src/sim/boons.js'; import { record } from './record.mjs';
const LEVELS = ['easy', 'medium', 'hard'], MESSES = [20, 45, 75], LIMIT = 420, file = fileURLToPath(import.meta.url);
const start = (def, i, diff, seed) => { const g = new Game(def, { diff, seed, lessons: taughtBy(def.id, ORDER) }); g.jump(i); return g; };
const inside = (g, i) => !g.s.over && g.s.beat.i === i && g.s.beat.st !== 'done';

// somebody plays nonsense in front of it for a while and leaves it like that; then somebody sensible comes
function leftInAMess(def, i, diff, seed, mess) {
  const g = start(def, i, diff, seed), sensible = new Bot(diff === 'easy' ? 'child' : diff === 'hard' ? 'teen' : 'family', seed, 0), fool = new Bot('nuisance', seed + 40, 0); let from = 0;
  while (inside(g, i)) { const on = g.s.beat.st === 'on'; if (on && !from) from = g.s.t; const wild = on && g.s.t - from < mess; g.step([(wild ? fool : sensible).think(g)]); g.take(); if (g.s.t - from > mess + LIMIT) { const h = g.leader(); return `${diff}, after ${mess} s of nonsense: not solved in ${LIMIT} s, steps ${(g.def.beats[i].steps || []).map((q) => +!!q.done(g)).join('')}, ${h.id} at ${[h.x, h.y, h.z].map((v) => v.toFixed(1))}`; } }
  return '';
}
// somebody comes to it and then does nothing: the four hints have to come, in order, about a place, two of them with words
function fourHints(def, i, diff) {
  const g = start(def, i, diff, 1), bot = new Bot('family', 1, 0), got = []; let came = 0;
  while (inside(g, i) && got.length < 4 && g.s.t < 900) { if (g.s.beat.st === 'on' && !came) came = g.s.t; g.step([came ? blank() : bot.think(g)]); for (const e of g.take()) if (e.e === 'hint') got.push(e); if (came && g.s.t - came > 500) break; }
  if (!came) return `${diff}: never begins`; if (!inside(g, i)) return ''; const want = diff === 'hard' ? 3 : 4;
  if (got.length < want) return `${diff}: only ${got.length} hints`; const dumb = got.find((e) => (e.n === 2 || e.n === 3) && !e.text); if (dumb) return `${diff}: hint ${dumb.n} has no words`; const lost = got.find((e) => !e.at || !Number.isFinite(e.at.x)); return lost ? `${diff}: hint ${lost.n} points nowhere` : '';
}
// somebody who does not care for puzzles: runs along the road, jumps, uses their gift, and must not get by
function walkedPast(def, i) {
  const all = new Game(def, { diff: 'medium', seed: 1 }).def.beats, b = all[i], next = all.find((q) => q.i > i && q.d > b.d + 6), end = next ? next.d + 75 : 0; if (!next) return '';   // nothing comes after it that could be missed
  for (const who of ['joshua', 'daniel', 'vanessa', 'michael']) {
    const g = start(def, i, 'medium', 2); let t = 0;
    while (inside(g, i) && t < 60) { const h = g.leader(), on = g.s.beat.st === 'on', p = g.world.at(Math.min(g.world.length, g.s.prog + 3)), x = p.x - h.x, z = p.z - h.z, D = Math.hypot(x, z) || 1, n = Math.round(g.s.t * 60), side = on ? Math.sin(g.s.t * .7) * .9 : 0; if (on) t += 1 / 60; g.step([{ ...blank(), pick: on && h.id !== who && t < 1 ? who : undefined, mx: x / D * .8 + z / D * side * .6, mz: z / D * .8 - x / D * side * .6, a: n % 50 < 18 ? 1 : 0, y: on && n % 200 < 5 ? 1 : 0 }]); if (g.take().some((e) => e.e === 'wentround')) { round.push(`${def.id}#${i}`); break; } if (on && inside(g, i) && g.s.prog > end && Math.abs(g.world.at(g.s.prog).y - g.leader().y) < 3) return `${who} walks past it (at ${b.d.toFixed(0)}, the next thing at ${next ? next.d.toFixed(0) : '-'}) to ${g.s.prog.toFixed(0)}, and it stays unsolved`; }
  }
  return '';
}
const round = [];
async function check(id) {
  const def = await load(id), g = new Game(def, { diff: 'medium', seed: 1 }), out = [];
  for (const b of g.def.beats) if (b.k === 'puzzle' || b.k === 'gate') { const bad = [walkedPast(def, b.i)]; for (const diff of LEVELS) { for (const [n, mess] of MESSES.entries()) bad.push(leftInAMess(def, b.i, diff, n + 1, mess)); bad.push(fourHints(def, b.i, diff)); } out.push({ id: `${id}#${b.i}`, k: b.k, round: round.includes(`${id}#${b.i}`), bad: bad.filter(Boolean) }); }
  return out;
}
if (!isMainThread && workerData === 'puzzles') parentPort.on('message', async (id) => { try { parentPort.postMessage(await check(id)); } catch (e) { parentPort.postMessage([{ id, bad: [String(e.stack).slice(0, 300)] }]); } });
else if (process.argv[1] === file) {
  const ids = process.argv.slice(2).filter((x) => READY.includes(x)), todo = ids.length ? ids : [...READY], all = []; let next = 0;
  await Promise.all(Array.from({ length: Math.min(4, os.cpus().length, todo.length) }, () => new Promise((ok, no) => { const w = new Worker(file, { workerData: 'puzzles' }), more = () => { if (next >= todo.length) { w.terminate(); return ok(); } w.postMessage(todo[next++]); }; w.on('message', (r) => { all.push(...r); more(); }); w.on('error', no); more(); })));
  const bad = all.filter((r) => r.bad.length); for (const r of bad) for (const t of r.bad) console.log(`NO  ${r.id} ${t}`); console.log(`can be walked round, and then the story goes on: ${all.filter((r) => r.round).map((r) => r.id).sort().join(' ')}`); console.log(`${all.length - bad.length} of ${all.length} gates and puzzles are solved out of ${MESSES.length} kinds of mess on three settings and give their hints`);
  const rows = all.filter((r) => r.k === 'puzzle').map((r) => ({ row: `puzzle/${r.id}`, status: r.bad.length ? 'fail' : 'pass', by: 'bot', value: MESSES.length * LEVELS.length, note: r.bad.length ? r.bad.join('; ') : 'by bots; that sight alone or sound alone is enough was not tried by a person' })), past = all.filter((r) => r.bad.some((t) => t.includes('walks past it')));
  rows.push({ row: 'old/openpath', status: past.length ? 'fail' : 'pass', by: 'bot', value: all.length, note: past.map((r) => r.id).join(' ') }); if (!ids.length) record('bots/puzzles', { limit: LIMIT, messes: MESSES, checked: all }, rows);
  process.exitCode = bad.length ? 1 : 0;
}
