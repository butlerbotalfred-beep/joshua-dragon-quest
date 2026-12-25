// One bot through one chapter, without pictures. Used by bots, balance and the tests.
import { Game, ORDER } from '../src/sim/sim.js'; import { Bot } from '../src/sim/bot.js'; import { load } from '../src/chapters/index.js'; import { taughtBy } from '../src/sim/boons.js'; import { company } from './company.mjs';
// which events say that somebody used something they had learned
const USES = { gift: 1, dragon: 1, together: 1, lift: 'lift', slam: 'slam', allTogether: 'allTogether' };
export async function play(id, { bot = 'family', diff = 'medium', seed = 1, limit = 2400, players = 1, reload = false, state = null, from = 0, on = null, nonsense = 0, how = '', lessons = taughtBy(id, ORDER) } = {}) {
  const ch = await load(id); let g = new Game(ch, { diff, seed, players, state, lessons }); if (from) g.jump(from); const bots = Array.from({ length: players }, (_, i) => new Bot(bot, seed, i)); let mess = nonsense ? 600 : 0; const t0 = performance.now(), log = { cps: [], ev: {}, uses: {}, errors: [], heard: 0, reloads: 0 }; let last = 0, lastBeat = -1, gap = 0, lastCp = 0;
  while (!g.s.over && g.s.t < limit) { if (mess && g.s.t > mess) { mess = 0; last = g.s.t; log.left = g.s.beat.i; bots.forEach((b, i) => { bots[i] = new Bot('family', seed, i); }); }   // after ten minutes of nonsense somebody sensible must still be able to finish
    if (how) { const [a, b] = company[how](g, bots, log); g.step(a, b); } else g.step(bots.map((b) => b.think(g))); if (g.s.beat.i !== lastBeat) { lastBeat = g.s.beat.i; last = g.s.t; }
    let cp = false; for (const e of g.take()) { log.ev[e.e] = (log.ev[e.e] || 0) + 1; const u = USES[e.e]; if (u) { const k = u === 1 ? e.k : u; log.uses[k] = (log.uses[k] || 0) + 1; } if (on) on(e, g); if (e.e === 'checkpoint') { log.cps.push([e.n, +g.s.t.toFixed(1)]); gap = Math.max(gap, g.s.t - lastCp); lastCp = g.s.t; cp = true; } }
    if (cp && reload) { const a = g.save(), g2 = new Game(ch, { state: a }); if (g2.save() !== a) log.errors.push('state changed by loading at ' + g.s.beat.i); g = g2; log.reloads++; }
    if (!mess && g.s.t - last > 420) { const h = g.leader(); log.stuck = `beat ${g.s.beat.i} ${g.def.beats[g.s.beat.i].k} (${g.s.beat.st}) ${h.id} at d ${g.s.prog.toFixed(0)} x ${h.x.toFixed(1)} y ${h.y.toFixed(1)} z ${h.z.toFixed(1)}`; break; }
    if (!Number.isFinite(g.s.heroes.joshua.x + g.s.heroes.michael.y)) { log.errors.push('not a number'); break; } }
  const s = g.s; return { id, bot, diff, seed, done: !!s.over, minutes: +(s.t / 60).toFixed(2), wall: +((performance.now() - t0) / 1000).toFixed(2), speed: Math.round(s.t * 1000 / (performance.now() - t0)), beats: s.fired.length, of: g.def.beats.length, times: s.times, count: s.count, stats: s.stats, gap: Math.round(gap), hash: g.hash(), ...log, g };
}
