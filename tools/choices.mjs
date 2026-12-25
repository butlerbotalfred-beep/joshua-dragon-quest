// npm run choices [-- 3.5 s1] [--mix 8] [--limit 900]   every chapter with every other lesson and every keepsake than the one the test players usually have.
// One lesson or keepsake at a time on Medium, then all the lessons nobody suggests on every setting, then mixes drawn by lot. A part that is not over after --limit seconds counts as stuck.
import fs from 'node:fs'; import os from 'node:os'; import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import { Game, ORDER } from '../src/sim/sim.js'; import { Bot } from '../src/sim/bot.js'; import { READY, load } from '../src/chapters/index.js'; import { KEEPSAKES, lessonPlaces, lessonsAfter, taughtBy } from '../src/sim/boons.js'; import { record } from './record.mjs';
const a = process.argv.slice(2), opt = (k, d) => { const i = a.indexOf('--' + k); return i < 0 ? d : a[i + 1]; }, limit = +opt('limit', 900), mix = +opt('mix', 8), one = opt('one', ''), WHO = { easy: 'child', medium: 'family', hard: 'teen' }, LEVELS = Object.keys(WHO);
if (one) {
  const V = JSON.parse(fs.readFileSync(new URL('../assets/audio/voice/lines.json', import.meta.url))), durations = Object.fromEntries(Object.entries(V).map(([k, l]) => [k, l.t])), said = taughtBy(one, ORDER), places = lessonPlaces(ORDER.slice(0, Math.max(0, ORDER.indexOf(one)))), jobs = [], r = { id: one, n: 0, stuck: [] };
  const other = places.flatMap((p) => lessonsAfter(p).flatMap((l) => l.pair.filter((q) => said[p][l.hero] !== q.id).map((q) => ({ p, hero: l.hero, id: q.id })))), take = (L) => { const out = JSON.parse(JSON.stringify(said)); for (const q of L) out[q.p][q.hero] = q.id; return out; };
  for (const q of other) jobs.push({ name: q.id, diff: 'medium', seed: 1, lessons: take([q]), worn: {} });
  for (const k of KEEPSAKES) jobs.push({ name: k.id, diff: 'medium', seed: 2, lessons: said, worn: { [k.hero]: [k.id] } });
  for (const [i, diff] of LEVELS.entries()) if (other.length) jobs.push({ name: 'all the others', diff, seed: 3 + i, lessons: take(other), worn: {} });
  let z = 7; const lot = () => (z = (z * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < mix; i++) { const L = other.filter(() => lot() < .5), worn = {}; for (const h of ['joshua', 'daniel', 'vanessa', 'michael']) worn[h] = KEEPSAKES.filter((k) => k.hero === h).sort(() => lot() - .5).slice(0, 2).map((k) => k.id); jobs.push({ name: 'mix ' + [...L.map((q) => q.id), ...Object.values(worn).flat()].join(' '), diff: LEVELS[i % 3], seed: 20 + i, lessons: take(L), worn }); }
  const ch = await load(one);
  for (const j of jobs) {
    const g = new Game(ch, { diff: j.diff, seed: j.seed, durations, lessons: j.lessons, worn: j.worn }), b = new Bot(WHO[j.diff], j.seed, 0), s = g.s; b.skips = true; let part = -1, t0 = 0; r.n++;
    while (!s.over) { const I = b.think(g); g.step([I]); g.step([{ ...I }]); g.take(); if (s.beat && s.beat.i !== part) { part = s.beat.i; t0 = s.t; } if (s.t - t0 > limit) { r.stuck.push(`${j.name}, ${j.diff}, start ${j.seed}, part ${part}`); break; } }
  } console.log(JSON.stringify(r)); process.exit(0);
}
const ids = a.filter((x, i) => READY.includes(x) && !/^--/.test(a[i - 1] || '')), todo = ids.length ? [...ids] : [...READY], rows = [];
const run = (id) => new Promise((done) => { const p = spawn(process.execPath, [fileURLToPath(import.meta.url), '--one', id, '--limit', limit, '--mix', mix]); let out = '', err = ''; p.stdout.on('data', (d) => { out += d; }); p.stderr.on('data', (d) => { err += d; }); p.on('close', () => { try { done(JSON.parse(out)); } catch { done({ id, n: 1, stuck: ['error: ' + err.split('\n').filter(Boolean).slice(0, 5).join(' ').slice(0, 300)] }); } }); });
await Promise.all(Array.from({ length: Math.min(4, os.cpus().length) }, async () => { while (todo.length) { const r = await run(todo.shift()); rows.push(r); console.log(`${r.stuck.length ? 'NO ' : 'ok '} ${r.id.padEnd(5)} ${r.n - r.stuck.length} of ${r.n} ${r.stuck.join(' | ').slice(0, 500)}`); } }));
const all = rows.reduce((q, r) => q + r.n, 0), bad = rows.reduce((q, r) => q + r.stuck.length, 0); console.log(`${all - bad} of ${all} finished with other lessons and keepsakes`);
if (!ids.length) record('choices', { note: 'every other lesson and every keepsake, alone and mixed; by a test player', chapters: rows.sort((x, y) => READY.indexOf(x.id) - READY.indexOf(y.id)) }, []); process.exit(bad ? 1 : 0);
