// npm run scenes              every scene, talk and bark of the story, without pictures
// npm run scenes -- endings   the seven ways the festival can end, and the four names
// A scene is watched to its end and then, from the same moment, skipped: the world afterwards has to be the same.
// Where the camera stands is looked at in the browser (npm run browser -- cameras): nothing here has eyes.
import fs from 'node:fs'; import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'; import { fileURLToPath } from 'node:url';
import { Game, blank } from '../src/sim/sim.js'; import { TOTAL } from '../src/sim/festival.js'; import { READY, load } from '../src/chapters/index.js'; import { script } from '../data/all.js'; import { Bot } from '../src/sim/bot.js'; import { record } from './record.mjs';
const file = fileURLToPath(import.meta.url), byId = Object.fromEntries(script.map((s) => [s.id, s])), files = fs.readdirSync(new URL('../assets/audio/voice/', import.meta.url)), voice = (id) => files.some((f) => f === id + '.mp3' || f.startsWith(id + '@'));   // what several people say together has one file for each
const said = (id) => ((byId[id] || {}).lines || []).filter((l) => /\w/.test(l.text || ''));
// lines somebody chooses between: only one of them is ever said
const either = (b, l, i) => !!l.choice || !!(b.choices && b.choices.flat().includes(i + 1));
function begin(ch, i, o = {}) { const g = new Game(ch, { diff: 'medium', seed: 1, ...o }); if (i) g.jump(i); return g; }
// what must be the same afterwards: what is learned, found and open, who is where, and what comes next
const world = (g) => ({ beat: g.s.beat.i, parts: Object.fromEntries(Object.entries(g.s.parts).map(([k, p]) => [k, p.st])), known: [...g.s.known].sort().join(), story: Object.keys(g.s.story).sort().join(), foes: g.s.foes.filter((f) => !f.gone).length, caught: g.heroes.filter((h) => h.caught).length });
function run(ch, i, skip, as = 0) {
  const g = begin(ch, i), id = g.def.beats[i].id, heard = [], ev = {}; let on = false, n = 0; const bot = new Bot('teen', 1, 0);
  for (; n < 60 * 420; n++) { const c = g.s.scene, inp = c ? blank() : g.s.beat.i === i && !on ? bot.think(g) : blank(); if (c && c.id === id) { on = true; if (skip && c.t > 1 && n % 8 === 0) inp.skip = 1; } g.step([inp]); for (const e of g.take()) { ev[e.e] = 1; if (e.e === 'line' && e.scene === id) heard.push(e.id); } if (on && !g.s.scene) break; if (g.s.over) break; }
  let at = null, soon = null; for (let k = 0; (k < 30 || n + k < as) && !g.s.scene; k++) { g.step([blank()]); if (k === 29) { at = g.heroes.map((h) => [h.x, h.y, h.z]); soon = world(g); } }   // as long as somebody who watched it: what melts, melts for both
  return { on, ended: on && (!g.s.scene || g.s.scene.id !== id), heard, w: world(g), soon: soon || world(g), at: at || g.heroes.map((h) => [h.x, h.y, h.z]), sec: n / 60 };
}
function scene(ch, id, i) {
  const bad = [], b = new Game(ch, {}).def.beats[i], a = run(ch, i, false), z = run(ch, i, true, a.sec * 60 + 30); if (!a.on) bad.push('does not begin'); else if (!a.ended) bad.push('does not end by itself'); if (a.on && !z.ended) bad.push('cannot be skipped');
  for (const [i_, l] of said(id).map((l) => [byId[id].lines.indexOf(l), l])) { const k = a.heard.filter((q) => q === l.id).length; if (k > 1) bad.push(`${l.id} said ${k} times`); if (!k && !either(b, l, i_)) bad.push(`${l.id} not said`); if (!voice(l.id)) bad.push(`${l.id} has no recording`); }
  for (const k of Object.keys(a.w)) { const p = JSON.stringify(a.w[k]), q = JSON.stringify(z.w[k]); if (p !== q && p !== JSON.stringify(z.soon[k])) {   // either half a second after the scene, or at the same time of day: what comes next may already have begun
      const d = k === 'parts' ? Object.keys(a.w.parts).filter((n) => a.w.parts[n] !== z.w.parts[n]).join(' ') : `${p} / ${q}`.slice(0, 80); bad.push(`skipped is not the same: ${k} ${d}`); } }
  a.at.forEach((p, n) => { if (Math.hypot(p[0] - z.at[n][0], p[2] - z.at[n][2]) > 6 || Math.abs(p[1] - z.at[n][1]) > 2) bad.push('somebody stands somewhere else'); }); return { bad, sec: +a.sec.toFixed(1) };
}
// a talk goes on while one walks, and nothing waits for it
function talk(ch, id, i) {
  const bad = [], hear = (away) => { const g = begin(ch, i), bot = new Bot(byId[id].kind === 'rest' && !away ? 'family' : 'teen', 1, 0), l = []; let on = 0; for (let n = 0; n < 60 * 150; n++) { if (g.s.beat.i > i + (away ? 1 : 0) && l.length >= said(id).length || g.s.over) break; const inp = on && !away && byId[id].kind === 'talk' ? blank() : bot.think(g); g.step([inp]); if (g.s.beat.i >= i && g.s.beat.st !== 'before') on = 1; for (const e of g.take()) if (e.e === 'line' && e.id.startsWith(id + '-')) l.push(e.id); } return { l, on: g.s.over || g.s.beat.i > i }; }, a = hear(0), z = hear(1);
  for (const l of said(id)) { if (!a.l.includes(l.id) && !l.choice) bad.push(`${l.id} not said`); if (!voice(l.id)) bad.push(`${l.id} has no recording`); } if (new Set(a.l).size !== a.l.length) bad.push('something is said twice'); if (!z.on) bad.push('holds whoever walks on'); return { bad };
}
async function job([kind, id, ch, i]) { const c = await load(ch); return { id, kind, ch, ...(kind === 'scene' ? scene(c, id, i) : talk(c, id, i)) }; }
export async function all() {
  const only = process.argv.slice(2), jobs = [], rows = [], res = [], host = new Set(); for (const id of READY) new Game(await load(id), {}).def.beats.forEach((b, i) => { const s = byId[b.id]; if (s && ['scene', 'talk', 'rest'].includes(s.kind) && !host.has(b.id) && (!only.length || only.includes(b.id))) { host.add(b.id); jobs.push([s.kind === 'scene' ? 'scene' : 'talk', b.id, id, i]); } });
  const left = [...jobs]; await Promise.all([0, 1, 2].map(() => new Promise((ok, no) => { const w = new Worker(file, { workerData: 'scenes' }), more = () => { if (!left.length) { w.terminate(); return ok(); } w.postMessage(left.shift()); }; w.on('message', (r) => { res.push(r); more(); }); w.on('error', no); more(); })));
  for (const s of script.filter((q) => q.kind === 'tale')) res.push({ id: s.id, kind: 'tale', bad: said(s.id).filter((l) => !voice(l.id)).map((l) => l.id + ' has no recording') });
  for (const r of res) { if (r.bad.length) console.log(`NO  ${r.kind} ${r.id}: ${[...new Set(r.bad)].slice(0, 4).join('; ')}`); if (r.kind !== 'tale') rows.push({ row: `${byId[r.id].kind}/${r.id}`, status: r.bad.length ? 'fail' : 'pass', by: 'bot', note: [...new Set(r.bad)].slice(0, 3).join('; ') || undefined }); }
  const bad = res.filter((r) => r.bad.length).length; console.log(`${res.length - bad} of ${res.length} scenes, talks and tales`); if (!only.length) record('bots/scenes', { res }, rows.filter((r) => !r.row.startsWith('scene/') || r.status === 'fail')); return bad;
}
// ---- the festival, with this or that found before
const found = (k) => Object.fromEntries(Array.from({ length: TOTAL[k] }, (_, i) => [`x/${k}${i}`, k]));
async function evening(f, story = {}, pick = 0) {
  const g = new Game(await load('7.1'), { diff: 'easy', seed: 2, found: f, story }), bot = new Bot('family', 2, 0), l = []; let was = 0; while (!g.s.over && g.s.t < 1500) { const inp = bot.think(g), p = g.s.scene && g.s.scene.pend; if (p && g.def.beats[g.s.beat.i].keeps === 'name') { Object.assign(inp, blank()); if (p.t > .2) inp.choose = 10 + pick; if (p.t > .8 && !was) inp.a = 1; was = inp.a; } else was = 0; g.step([inp]); for (const e of g.take()) if (e.e === 'line') l.push(e.id); } return { g, l, done: !!g.s.over };
}
export async function endings() {
  const B = found('berry'), S = found('stone'), F = found('friend'), CASE = { main: [{}, []], lanterns: [B, ['7.1L']], tale: [S, ['7.1T']], home: [F, ['7.1H']], all: [{ ...B, ...S, ...F }, ['7.1L', '7.1T', '7.1H']], 'none-but-friends': [F, ['7.1H']] }, rows = []; let bad = 0; const put = (row, ok, why) => { if (!ok) { bad++; console.log('NO ', row, why); } rows.push({ row, status: ok ? 'pass' : 'fail', by: 'bot' }); };
  const more = ['7.1L', '7.1T', '7.1H'], has = (r, id) => said(id).every((q) => r.l.includes(q.id)), none = (r, id) => said(id).every((q) => !r.l.includes(q.id));
  for (const [k, [f, want]] of Object.entries(CASE)) { const r = await evening(f), ok = r.done && more.every((id) => (want.includes(id) ? has(r, id) : none(r, id))) && r.l.indexOf('7.1b-01') < r.l.indexOf('7.1e-07') && r.l.indexOf('7.1e-07') < r.l.indexOf('7.1e-10') && JSON.stringify(r.g.s.story.endings || []) !== undefined; put('ending/' + k, ok, `${r.done ? '' : 'not finished; '}${more.filter((id) => has(r, id)).join() || 'nothing more'} instead of ${want.join() || 'nothing more'}`); }
  { const one = await evening({}), kept = JSON.parse(JSON.stringify(one.g.s.story)), two = await evening({ ...B, ...S, ...F }, kept); put('ending/after', two.done && more.every((id) => has(two, id)), 'the second evening does not have everything'); }
  const names = ['Stormheart', 'Candle', 'Vesper', 'Marigold'], L = script.flatMap((s) => (s.lines || []).filter((l) => l.text)); for (const [i, n] of names.entries()) { const r = await evening({}, {}, i), text = r.l.map((id) => L.find((l) => l.id === id)).filter(Boolean), after = text.slice(text.findIndex((l) => l.who === 'DRAGON' && l.text.startsWith(n))); const other = after.filter((l) => names.some((m) => m !== n && new RegExp(`\\b${m}\\b`).test(l.text))); put('name/' + n, r.done && after.length && after.some((l) => l.who === 'DRAGON' && l.text.includes(n)) && !other.length, other.map((l) => l.id).join() || 'is never said'); }
  record('bots/endings', { rows }, rows); console.log(`${rows.length - bad} of ${rows.length} endings and names`); return bad;
}
if (!isMainThread && workerData === 'scenes') parentPort.on('message', async (j) => { try { parentPort.postMessage(await job(j)); } catch (e) { parentPort.postMessage({ id: j[1], kind: j[0], ch: j[2], bad: [String(e.stack).slice(0, 200)] }); } });
else if (process.argv[1] === file) process.exitCode = await (process.argv[2] === 'endings' ? endings() : all()) ? 1 : 0;
