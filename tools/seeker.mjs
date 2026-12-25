// npm run bots -- all --seeker     Can everything that is hidden really be reached?
// First two family bots walk through every chapter and pick up what they pass. What they leave is tried on foot from the road beside it,
// by Joshua, Daniel and Vanessa. What needs a trick (a throw, a Wind Run, a side of the river) has its way written down below.
// It says that a thing can be reached. It does not say that somebody finds it.
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'; import { fileURLToPath } from 'node:url';
import { Game, blank } from '../src/sim/sim.js'; import { Bot } from '../src/sim/bot.js'; import { FOUND } from '../src/sim/parts.js'; import { TOTAL } from '../src/sim/festival.js'; import { READY, load } from '../src/chapters/index.js'; import { play } from './play.mjs'; import { record } from './record.mjs';
const file = fileURLToPath(import.meta.url), got = (g, d) => g.s.parts[d.id].st === FOUND[d.k];
const wait = (g, n, o = {}) => { for (let i = 0; i < n; i++) g.step([{ ...blank(), ...(typeof o === 'function' ? o(i) : o) }]); };
const pick = (g, id) => { wait(g, 1, { pick: id }); wait(g, 1); return g.leader(); };
const to = (h, p) => { const d = Math.hypot(p.x - h.x, p.z - h.z) || 1, k = Math.min(1, d) / d; return { mx: (p.x - h.x) * k, mz: (p.z - h.z) * k }; };
const walk = (g, h, p, sec) => { for (let i = 0; i < 60 * sec && !got(g, p); i++) wait(g, 1, { ...to(h, p), rb: i % 30 < 3 ? 1 : 0 }); };
// ways that need more than feet. Each begins where the road leads anyway
const WAY = {
  '2.1/ropeknot': { beat: 2, go(g, d) { g.s.parts.fin0.st = g.s.parts.fin1.st = 'roped'; pick(g, 'michael'); const f = g.def.parts.fin2; g.place(f.x, f.y, f.z, 0); wait(g, 40); wait(g, 4, { rb: 1 }); const j = g.s.heroes.joshua; for (let i = 0; i < 240 && !(j.on && j.y > 21); i++) wait(g, 1); walk(g, pick(g, 'joshua'), d, 4); } },   // the third throw from fin to fin
  '2.1/berry1': { beat: 2, go(g, d) { const h = pick(g, 'joshua'); g.place(-16.4, 12, 89.4, 0); let off = 0; for (let i = 0; i < 240 && !got(g, d); i++) { if (h.z > 94) off++; wait(g, 1, { ...to(h, d), y: off < 8 ? 1 : 0, a: off && off < 26 ? 1 : 0 }); } } },   // a Wind Run off the bend
  '2.2/seed': { beat: 3, go(g, d) { const h = pick(g, 'joshua'); g.place(0, .8, 220, 0); let air = 0; for (let i = 0; i < 300 && !got(g, d); i++) { if (h.x > .5) air++; wait(g, 1, { ...to(h, d), a: air && air < 8 ? 1 : 0, y: air > 9 && air < 13 ? 1 : 0, rb: i % 30 < 3 ? 1 : 0 }); } } },   // a leap and a dash from the bridge when it holds
  '3.1/coal': { beat: 0, go(g, d) { const h = pick(g, 'daniel'), q = g.def.parts.hearthdoor; g.place(q.x, q.y, q.z - 3, 0); wait(g, 16, () => to(h, q)); wait(g, 40, (i) => ({ y: i < 4 ? 1 : 0 })); walk(g, h, d, 5); } },   // his spark opens the small door
  '4.2/dancecard': { beat: 5, go(g, d) { const h = pick(g, 'daniel'); g.place(d.x - 4, d.y, d.z, Math.PI / 2); wait(g, 10, to(h, d)); wait(g, 150, (i) => ({ rt: i < 4 ? 1 : 0 })); walk(g, h, d, 5); } },   // Ember's flame thaws it
  '5.5/berry1': { beat: 2, go(g, d) { Object.assign(g.s.parts.late0, { st: 'open', latched: 1 }); const h = pick(g, 'joshua'); wait(g, 40); g.place(0, 0, 110, 0); walk(g, h, { ...d, x: d.x + 5 }, 1.5); walk(g, h, d, 6); } },   // beside the road, behind the first late door
};
async function onFoot(id, d) {
  const ch = await load(id), start = (i) => { const g = new Game(ch, { diff: 'medium', seed: 1 }); if (i) g.jump(i); return g; }, g0 = start(0), W = g0.world, B = g0.def.beats;
  if (WAY[`${id}/${d.id}`]) { const w = WAY[`${id}/${d.id}`], g = start(w.beat); w.go(g, g.def.parts[d.id]); return got(g, d) ? 'by its own way' : ''; }
  const from = []; for (let q = 1; q < W.length; q += 3) { const p = W.at(q), h = Math.hypot(p.x - d.x, p.z - d.z); if (h < 28 && p.y > d.y - 5) from.push([Math.abs(p.y - d.y) * 2 + h, q]); } from.sort((a, b) => a[0] - b[0]);
  for (const [, q] of from.slice(0, 12)) for (let i = 0; i < B.length; i++) { if (!(((B[i + 1] || {}).d ?? W.length) >= q - 20 && (B[i].d ?? 0) <= q + 20)) continue; for (const who of ['joshua', 'daniel', 'vanessa']) for (const straight of [0, 1]) {
    const g = start(i), bot = new Bot('teen', 2, 0), h = pick(g, who), P = W.at(q); g.place(P.x, P.y + .2, P.z, 0);
    for (let n = 0; n < 660 && !got(g, d); n++) { const inp = blank(), near = Math.hypot(d.x - h.x, d.z - h.z), p = bot.press; bot.t += 1 / 60; if (p) { p.t -= 1 / 60; if (p.b) inp[p.b] = 1; if (p.go) [inp.mx, inp.mz] = p.go; if (p.t <= 0) bot.press = null; } else if (straight) { Object.assign(inp, to(h, d)); if (n > 60 && n % 80 < 25) inp.a = 1; } else { bot.go(g, h, d.x, d.z, inp, .3); if (near < 2.4 && d.y > h.y + .7 && n % 40 < 18) inp.a = 1; } if (near < 2.2 && n % 30 < 4) inp.rb = 1; if (g.s.scene && n % 20 < 3) inp.skip = 1; g.step([inp]); g.take(); }
    if (got(g, d)) return `on foot from ${q} m, ${who}`; } }
  return '';
}
// a ride, steered at the thing as soon as it is near; before that to the left, to the right, or as the bot likes
async function onRide(id, d) {
  const ch = await load(id), B = new Game(ch, {}).def.beats, i = B.findIndex((b, n) => b.k === 'ride' && b.d <= d.d + 5 && (B[n + 1] ? B[n + 1].d : 1e9) > d.d - 5);
  for (const lean of [-1, 1, 0]) for (const kind of ['teen', 'family']) { const g = new Game(ch, { diff: 'medium', seed: 1 }), bot = new Bot(kind, 1, 0); if (i > 0) g.jump(i);
    for (let n = 0; n < 60 * 400 && !g.s.over; n++) { const m = g.s.mount, inp = bot.think(g); if (m) { const p = g.world.at(g.s.prog), f = [Math.sin(p.yaw), Math.cos(p.yaw)], x = d.x - m.x, z = d.z - m.z, on = x * f[0] + z * f[1], side = z * f[0] - x * f[1], w = on > -1 && on < 30 ? Math.max(-1, Math.min(1, side)) : lean * .5; if (lean || on > -1 && on < 30) { inp.mx = -f[1] * w; inp.mz = f[0] * w; } } g.step([inp]); g.take(); if (got(g, d)) return `on the ride, keeping ${['left', 'to the middle', 'right'][lean + 1]}`; if (g.s.beat.i > i + 1) break; } }
  return '';
}
async function chapter(id) {
  let g; const how = {}, all = () => Object.values(g.def.parts).filter((p) => FOUND[p.k]); for (const seed of [1, 2]) { await play(id, { bot: 'family', seed, on: (e, q) => { g = q; } }); for (const d of all()) if (got(g, d) && !how[d.id]) how[d.id] = 'picked up in passing'; }
  for (const d of all()) if (!how[d.id]) how[d.id] = await (d.r === 0 ? onRide(id, { ...d, d: g.world.progress(d.x, d.z, -1, d.y).d }) : onFoot(id, d));
  // counted once, and still found when the chapter is opened again
  const found = {}; for (const d of all()) found[`${id}/${d.id}`] = d.k; const again = new Game(await load(id), { found }), kept = all().every((d) => got(again, d));
  return { id, kept, list: all().map((d) => ({ id: d.id, k: d.k, how: how[d.id] })) };
}
export async function seek(ids = [...READY]) {
  const res = [], left = [...ids], one = () => new Promise((ok, no) => { const w = new Worker(file, { workerData: 'seeker' }), more = () => { if (!left.length) { w.terminate(); return ok(); } w.postMessage(left.shift()); }; w.on('message', (r) => { res.push(r); more(); }); w.on('error', no); more(); }); await Promise.all([one(), one(), one()]);
  const list = res.flatMap((r) => r.list.map((d) => ({ ...d, id: `${r.id}/${d.id}` }))), miss = list.filter((d) => !d.how), lost = res.filter((r) => !r.kept); for (const d of miss) console.log('NO  nobody gets to', d.id); for (const r of lost) console.log('NO  forgotten when the chapter is opened again:', r.id);
  const rows = Object.entries({ berries: 'berry', stones: 'stone', friends: 'friend' }).map(([row, k]) => { const n = list.filter((d) => d.k === k && d.how).length; console.log(`${n === TOTAL[k] ? 'ok ' : 'NO '} ${n} of ${TOTAL[k]} ${row}`); return { row: `secrets/${row}`, status: n === TOTAL[k] && !lost.length ? 'pass' : 'fail', by: 'bot', value: n }; });
  const t = list.filter((d) => d.k === 'treasure'); console.log(`${t.filter((d) => d.how).length} of ${t.length} keepsakes`); if (ids.length === READY.length) record('bots/seeker', { list }, rows); return miss.length + lost.length;
}
if (!isMainThread && workerData === 'seeker') parentPort.on('message', async (id) => parentPort.postMessage(await chapter(id)));
