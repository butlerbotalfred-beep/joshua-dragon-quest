// npm run rides [-- 1.6 2.6 ...]   every ride: somebody who does nothing at all on Easy still arrives, and so do the usual three
import os from 'node:os'; import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'; import { fileURLToPath } from 'node:url';
import { Game, ORDER, blank } from '../src/sim/sim.js'; import { Bot } from '../src/sim/bot.js'; import { READY, load } from '../src/chapters/index.js'; import { taughtBy } from '../src/sim/boons.js'; import { record } from './record.mjs';
const file = fileURLToPath(import.meta.url), LIMIT = 900;
function ride(def, i, diff, who) {
  const g = new Game(def, { diff, seed: 1, lessons: taughtBy(def.id, ORDER) }); g.jump(i); const bot = new Bot(who || 'child', 1, 0); let from = 0, caught = 0;
  while (!g.s.over && g.s.beat.i === i && g.s.beat.st !== 'done') { const on = g.s.beat.st === 'on'; if (on && !from) from = g.s.t; g.step([on && !who ? blank() : bot.think(g)]); for (const e of g.take()) if (e.e === 'caught' || e.e === 'restart') caught++; if (g.s.t - from > LIMIT) return { ok: false, secs: LIMIT, caught }; }
  return { ok: true, secs: Math.round(g.s.t - from), caught };
}
async function check(id) { const def = await load(id), out = []; for (const b of new Game(def, { diff: 'medium', seed: 1 }).def.beats) if (b.k === 'ride') out.push({ id: `${id}#${b.i}`, nobody: ride(def, b.i, 'easy', ''), child: ride(def, b.i, 'easy', 'child'), family: ride(def, b.i, 'medium', 'family'), teen: ride(def, b.i, 'hard', 'teen') }); return out; }
if (!isMainThread && workerData === 'rides') parentPort.on('message', async (id) => { try { parentPort.postMessage(await check(id)); } catch (e) { parentPort.postMessage([{ id, error: String(e.stack).slice(0, 300) }]); } });
else if (process.argv[1] === file) {
  const ids = process.argv.slice(2).filter((x) => READY.includes(x)), todo = ids.length ? ids : [...READY], all = []; let next = 0;
  await Promise.all(Array.from({ length: Math.min(4, os.cpus().length, todo.length) }, () => new Promise((ok, no) => { const w = new Worker(file, { workerData: 'rides' }), more = () => { if (next >= todo.length) { w.terminate(); return ok(); } w.postMessage(todo[next++]); }; w.on('message', (r) => { all.push(...r); more(); }); w.on('error', no); more(); })));
  const KINDS = ['nobody', 'child', 'family', 'teen'], rows = all.map((r) => { const bad = r.error ? [r.error] : KINDS.filter((k) => !r[k].ok); console.log(`${bad.length ? 'NO ' : 'ok '} ${r.id.padEnd(8)} ${r.error || KINDS.map((k) => `${k} ${r[k].ok ? r[k].secs + ' s' : 'does not arrive'}${r[k].caught ? ` (caught ${r[k].caught})` : ''}`).join(', ')}`); return { row: `ride/${r.id}`, status: bad.length ? 'fail' : 'pass', by: 'bot', value: r.nobody && r.nobody.secs, note: bad.join(' ') }; });
  if (!ids.length) record('bots/rides', { limit: LIMIT, rides: all }, rows); process.exitCode = rows.some((r) => r.status === 'fail') ? 1 : 0;
}
