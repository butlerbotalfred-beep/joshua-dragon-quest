// npm run balance -- 1.4 [2.1 ...] | all | trials   [--runs 12] [--quick: without the two bots that only use one button or one hero]
// Every fight, every guardian and every trial, played many times by people made of rules and held against the table in docs/longform/05-difficulty.md.
// All times are model times. They say whether the numbers hang together, not whether it is fun.
import os from 'node:os'; import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'; import { fileURLToPath } from 'node:url';
import { taughtBy } from '../src/sim/boons.js'; import { play } from './play.mjs'; import { READY, load } from '../src/chapters/index.js'; import { Game, ORDER } from '../src/sim/sim.js'; import { Bot } from '../src/sim/bot.js'; import { TRIALS, GUARD, trialOf, trialChapter, enter } from '../src/sim/trial.js'; import { record } from './record.mjs';
const file = fileURLToPath(import.meta.url), WHO = [['child', 'easy'], ['family', 'medium'], ['teen', 'hard']];
export const TABLE = { fight: { easy: [35, 100], medium: [35, 110], hard: [40, 110] }, guardian: { easy: [45, 90], medium: [70, 130], hard: [90, 170] }, caught: { easy: [0, 1], medium: [.5, 2], hard: [1.5, 4] }, again: { easy: [0, .15], medium: [.1, .5], hard: [.4, 1.2] }, worst: { easy: 1, medium: 2, hard: 4 }, share: { easy: [35, 45], medium: [25, 35], hard: [15, 25] }, moves: { easy: 1, medium: 2, hard: 4 } };
const mid = (l) => { const a = [...l].sort((x, y) => x - y); return a.length ? a[a.length >> 1] : NaN; }, mean = (l) => l.reduce((a, b) => a + b, 0) / Math.max(1, l.length), round = (v, n = 1) => +v.toFixed(n), inside = (v, [a, b]) => v >= a && v <= b;

// one trial, tried again as a person would, until every leaf is there or five tries are over
// with the lessons a family has by then, and two keepsakes each that are found before Beneath
export async function tryTrial(id, bot, seed) {
  const R = trialOf(id), next = ORDER[ORDER.indexOf(GUARD[R.of][0]) + 1], lessons = taughtBy(next, ORDER), worn = R.of === 'gargoyle' ? { vanessa: ['thimble', 'mitten'], michael: ['flask', 'weight'] } : {}, got = [0, 0, 0], runs = [];
  for (let n = 0; n < 5 && !got.every(Boolean); n++) { const g = new Game(trialChapter(await load(R.ch), R), { diff: R.diff, seed: seed + n * 17, lessons, worn }); enter(g); const b = new Bot(bot, seed + n); let won = null; for (let i = 0; i < 480 * 60 && !won; i++) { g.step([b.think(g)]); won = g.take().find((e) => e.e === 'trialwon'); } if (won) won.got.forEach((q, i) => { got[i] = got[i] || q; }); runs.push(won ? { t: won.t, hits: won.hits, caught: g.s.trial.caught, tries: won.tries, got: won.got } : { t: 0, n: g.s.trial.n, of: g.s.trial.of, tries: g.s.trial.tries }); }
  return { id, bot, got, runs };
}
// one fight alone: does pressing one button win it, does staying one person win it?
async function alone(ch, i, bot, diff, seed) { const c = await load(ch), g = new Game(c, { diff, seed, lessons: taughtBy(ch, ORDER) }); g.jump(i); const b = new Bot(bot, seed); let r = null; for (let n = 0; n < 240 * 60 && !r; n++) { g.step([b.think(g)]); for (const e of g.take()) if (e.e === 'fightWon') r = 'won'; else if (e.e === 'again') r = 'lost'; } return { ch, i, bot, diff, seed, won: r === 'won' }; }
const WORK = { trial: (j) => tryTrial(j.id, j.bot, j.seed), alone: (j) => alone(j.ch, j.i, j.bot, j.diff, j.seed), play: async (j) => { const { g, times, cps, ev, ...r } = await play(j.ch, { bot: j.bot, diff: j.diff, seed: j.seed }); return r; } };
if (!isMainThread && workerData === 'balance') parentPort.on('message', async (j) => { try { parentPort.postMessage(await WORK[j.do](j)); } catch (e) { parentPort.postMessage({ ...j, error: String(e.stack).slice(0, 300) }); } });
async function many(jobs, n = Math.min(4, os.cpus().length)) { const out = []; let next = 0; const one = () => new Promise((ok, no) => { const w = new Worker(file, { workerData: 'balance' }); let i; const more = () => { if (next >= jobs.length) { w.terminate(); return ok(); } i = next++; w.postMessage(jobs[i]); }; w.on('message', (r) => { out[i] = r; more(); }); w.on('error', no); more(); }); await Promise.all(Array.from({ length: Math.min(n, jobs.length) }, one)); return out; }

async function trials() {
  const jobs = TRIALS.flatMap((R) => ['teen', 'family'].map((bot) => ({ do: 'trial', id: R.id, bot, seed: 2 }))), res = await many(jobs), rows = []; let bad = 0;
  for (const R of TRIALS) { const t = res.find((r) => r.id === R.id && r.bot === 'teen'), f = res.find((r) => r.id === R.id && r.bot === 'family'), ok = !t.error && !f.error && t.got.every(Boolean) && !!f.got[0]; if (!ok) bad++; const say = (r) => r.error || `${r.got.join('')} in ${r.runs.length} (${r.runs.map((q) => (q.t ? `${Math.round(q.t)}s/${q.hits}/${q.caught}` : `no, ${q.n} of ${q.of}`)).join(', ')})`; console.log(`${ok ? 'ok ' : 'NO '} ${R.id.padEnd(11)} teen ${say(t)}   family ${say(f)}`); rows.push({ row: `trial/${R.id}`, status: ok ? 'pass' : 'fail', by: 'bot', value: t.runs ? t.runs.length : 0 }); }
  record('balance/trials', { runs: res }, rows); console.log(`${TRIALS.length - bad} of ${TRIALS.length} trials as planned`); return bad;
}
// Two kinds of parts are not held against the table: the one foe in the prologue that teaches the pair rule, and the quiet parts of the guardians, where nothing is fought
// (75 planned seconds or less). Those are held against their own planned time.
async function chapter(id, runs, quick) {
  const c = (await load(id)).make(), fights = c.beats.map((b, i) => ({ ...b, i })).filter((b) => b.k === 'fight'), acts = c.beats.map((b, i) => ({ ...b, i })).filter((b) => b.k === 'boss'), seeds = Array.from({ length: runs }, (_, i) => i + 1);
  const res = await many([...WHO.flatMap(([bot, diff]) => seeds.map((seed) => ({ do: 'play', ch: id, bot, diff, seed }))), ...(quick ? [] : fights).flatMap((f) => WHO.flatMap(([, diff]) => ['masher', 'single'].flatMap((bot) => [1, 2, 3].map((seed) => ({ do: 'alone', ch: id, i: f.i, bot, diff, seed })))))]);
  const rows = [], out = { id, runs, fights: {}, acts: {}, chapter: {} }; let bad = 0; const line = (ok, t) => { if (!ok) bad++; console.log(`${ok ? 'ok ' : 'NO '} ${t}`); };
  for (const [bot, d] of WHO) {
    const all = res.filter((r) => r.stats && r.bot === bot && r.diff === d), done = all.filter((r) => r.done); if (!done.length) { line(false, `${id} ${d}: never finished`); continue; }
    const caught = mean(done.map((r) => r.count.caught || 0)), again = mean(done.map((r) => r.count.restarts || 0)); out.chapter[d] = { finished: done.length, minutes: round(mid(done.map((r) => r.minutes)), 2), caught: round(caught, 2), again: round(again, 2) }; if (fights.length) line(inside(caught, TABLE.caught[d]) && inside(again, TABLE.again[d]) && done.length === runs, `${id.padEnd(5)} ${d.padEnd(6)} caught ${caught.toFixed(2)}, started again ${again.toFixed(2)}, finished ${done.length} of ${runs}`);
    for (const f of fights) { const key = f.id || String(f.i), q = done.map((r) => r.stats[key]).filter((x) => x && x.t); const t = mid(q.map((x) => x.t)), share = mean(q.map((x) => 100 * x.dc / Math.max(1, x.dc + x.dp))), combos = mid(q.map((x) => x.combos || 0)), worst = mean(q.map((x) => x.tries || 0)), solo = (b) => res.filter((r) => r.i === f.i && r.bot === b && r.diff === d && r.won).length, ok = (id === '0' || inside(t, TABLE.fight[d])) && worst < TABLE.worst[d] && combos >= TABLE.moves[d]; (out.fights[key] = out.fights[key] || {})[d] = { t, share: round(share), combos, again: round(worst, 2), masher: `${solo('masher')}/3`, single: `${solo('single')}/3` }; line(ok, `  ${key.padEnd(7)} ${d.padEnd(6)} ${String(t).padStart(5)}s  family ${share.toFixed(0)}%  together ${combos}  again ${worst.toFixed(2)}  one button ${solo('masher')}/3  one hero ${solo('single')}/3`); rows.push({ row: `fight/${f.id || id + '#' + f.i}/${d}`, status: ok ? 'pass' : 'fail', by: 'bot', value: t }); }
    for (const f of acts) { const q = done.map((r) => r.stats['boss' + f.i]).filter(Boolean), t = mid(q.map((x) => x.t)), s = f.s || 0, range = s && s <= 75 ? [s * .4, s * 1.6] : TABLE.guardian[d], ok = inside(t, range); (out.acts[f.i] = out.acts[f.i] || {})[d] = { t }; line(ok, `  act ${f.i} ${d.padEnd(6)} ${t}s`); rows.push({ row: `guardian/${id}#${f.i}/${d}`, status: ok ? 'pass' : 'fail', by: 'bot', value: t }); }
  }
  record(`balance/${id}`, out, rows); return bad;
}
if (isMainThread && process.argv[1] === file) {
  const a = process.argv.slice(2), n = a.includes('--runs') ? +a[a.indexOf('--runs') + 1] : 12, ids = a.filter((x, i) => /^(s?\d|all|trials)/.test(x) && a[i - 1] !== '--runs'); let bad = 0;
  for (const id of ids.includes('all') ? [...READY, 'trials'] : ids) bad += id === 'trials' ? await trials() : await chapter(id, n, a.includes('--quick')); process.exitCode = bad ? 1 : 0;
}
