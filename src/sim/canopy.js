// What the tree asks of a family: being thrown, a wall of shields, two knots at once, and roads no wider than a cart.
import { dist, yawTo } from '../core/math.js';
import { setPart } from './parts.js';
import { groundAt } from './world.js';
import { hurtHero } from './combat.js';
const S = (g, id) => g.s.parts[id].st;
export const along = (g, d, side = 0) => { const p = g.world.at(d, side); return { x: p.x, z: p.z, yaw: p.yaw }; };
export const turnTo = (h, p, inp) => { const a = yawTo(h.x, h.z, p.x, p.z), e = Math.abs(((a - h.face + 9.42477) % 6.28318) - 3.14159); if (e < .12 || Math.hypot(h.x - p.x, h.z - p.z) < .5) return true; inp.mx = Math.sin(a) * .24; inp.mz = Math.cos(a) * .24; return false; };
// bots: Michael or Joshua goes to the foot of a ledge and presses the family button, then up the rope
export const throwUp = (c, id) => (g, h, inp, bot) => { const d = c.parts[id], st = S(g, id); if (st === 'roped') { if (h.on && h.y < (d.ty ?? 1e9) - .9) { if (dist(h, d) < .9) bot.foot = bot.t; else if (!(bot.t - bot.foot < 4)) return bot.go(g, h, d.x, d.z, inp, .4); } return bot.go(g, h, d.tx, d.tz, inp, .3); }   // to the foot of the rope first, then straight up it
  if (h.id !== 'michael' && h.id !== 'joshua') { inp.pick = 'michael'; return; } if (dist(h, d) > 1.2) return bot.go(g, h, d.x, d.z, inp, .5); if (st === 'bare' && !(g.s.cdT.upYouGo > 0)) bot.hit('rb', .07); };

// two double knots far apart. The family splits by itself so that two people stand at each; when one side begins, the other side answers. Both must be loose together
export function twoPlaces(c, id, at, o = {}) {
  const ids = at.map((p, i) => { c.part(id + i, 'bond', p, { r: 1.9, off: (g) => g.s.beat.i !== o.beat || o.off && o.off(g) }); return id + i; });
  const spot = (i, n) => { const p = at[i], a = (p.stand ?? yawTo(p.x, p.z, c.world.at(0).x, p.z)) + (n ? .9 : -.9); return { x: p.x + Math.sin(a) * 1.3, z: p.z + Math.cos(a) * 1.3, y: p.fy }; };
  c.step((g, dt) => { const s = g.s, b = s.beat; if (b.i !== o.beat || b.st !== 'on' || o.off && o.off(g)) return; const v = s.vars[id] || (s.vars[id] = { on: 0, wait: 0 }), P = ids.map((q) => s.parts[q]);
    if (P.every((p) => p.st === 'open')) { if (!v.done) { v.done = 1; for (const h of g.heroes) if (h.ai.asked) h.ai = {}; o.both(g); } return; }
    for (const p of P) if (p.st === 'open' && p.t > { easy: 7, medium: 4, hard: 2.6 }[s.diff]) { p.st = 'tight'; p.t = 0; g.ev('retied', { id }); }
    const pl = s.players.map((p) => s.heroes[p.hero]).filter((h) => !h.caught), near = pl.map((h) => (dist(h, at[0]) < dist(h, at[1]) ? 0 : 1)); if (!v.on) { if (!pl.some((h, i) => dist(h, at[near[i]]) < (o.call || 9))) return; v.on = 1; g.ev('split', { id }); }
    const need = [2, 2]; near.forEach((i) => need[i]--); const go = P.map((p, i) => { const q = P[1 - i]; return (q.st === 'loose' && q.t > .3 || q.st === 'open') && !pl.some((h, j) => near[j] === i && dist(h, at[i]) < 5); }); let n = 0;
    for (const h of g.heroes) { if (g.isPlayer(h.id) || h.caught) continue; const i = need[near[0]] > 0 && (n || need[1 - near[0]] <= 0 || dist(h, at[near[0]]) < dist(h, at[1 - near[0]]) || h.ai.side === near[0]) && h.ai.side !== 1 - near[0] ? near[0] : need[1 - near[0]] > 0 ? 1 - near[0] : near[0]; need[i]--; n++; const k = need[i] > 0 ? 0 : 1; const w = spot(i, k), v = o.road && o.road(h, w); h.ai = { ...h.ai, side: i, asked: { ...w, ...(v || {}), bond: ids[i], go: go[i] && k === 0 || go[i] && P[i].t > .4 } }; } });
  const step = (i) => ({ act: 'strike', at: at[i], done: (g) => S(g, ids[i]) === 'open' && S(g, ids[1 - i]) === 'open', skip: (g) => { g.s.parts[ids[i]].st = 'open'; }, bot: (g, h, inp, bot) => { const j = g.s.players.length > 2 ? bot.p % 2 : dist(h, at[0]) < dist(h, at[1]) ? 0 : 1, p = at[j], d = dist(h, p); if (d > 1.5) { const w = o.road && o.road(h, p); return bot.go(g, h, (w || p).x, (w || p).z, inp, .4); } if (g.s.players.length < 2 && g.heroes.some((q) => q !== h && q.ai.side === 1 - j && dist(q, at[1 - j]) > 2.4)) return; if (S(g, ids[j]) !== 'tight') return; if (turnTo(h, p, inp)) bot.hit('x', .06); } });
  return { ids, puzzle: { wide: 1, steps: [step(0), step(1)] } };
}

// a wall of shields across a tunnel. It walks. Somebody has to come down behind it
export function shieldWall(c, o) {
  const at = (g) => g.s.vars.wall;
  c.wallStep = (g, F, dt) => { const s = g.s, L = s.foes.filter((f) => f.wall && !f.gone); if (!L.length) return; const w = at(g) || (s.vars.wall = { d: o.from, over: 0, t: 0 }); w.t += dt; const front = s.players.map((p) => s.heroes[p.hero]).filter((h) => !h.caught);
    if (w.broken) return; const lead = Math.max(...front.map((h) => g.world.progress(h.x, h.z, s.prog, h.y).d).filter((d) => d < w.d + .5), o.stop - 9); if (w.t > 1.2 && lead < w.d - 1.5) w.d = Math.max(o.stop, w.d - dt * { easy: .7, medium: 1, hard: 1.3 }[s.diff]);
    L.forEach((f, i) => { const row = Math.floor(i / 3), p = g.world.at(w.d + row * 2.3, ((i % 3) - 1) * o.wide * .62); f.x = p.x; f.z = p.z; f.y = groundAt(g.world, s, p.x, p.z, p.y + 1.5).y; f.vx = f.vz = 0; f.face = p.yaw + Math.PI; if (!f.cracked) { f.st = 'roam'; f.t = 0; } f.block = 1; });
    for (const h of g.heroes) { if (h.caught) continue; const q = g.world.progress(h.x, h.z, s.prog, h.y); if (q.d > w.d + 1.1) { w.over += dt; continue; } if (q.d > w.d - 1.05) { const p = g.world.at(w.d - 1.1), a = p.yaw; h.x -= Math.sin(a) * (q.d - w.d + 1.1); h.z -= Math.cos(a) * (q.d - w.d + 1.1); if (w.t - (w.hit || -9) > 1.3) { w.hit = w.t; hurtHero(g, h, 7, L[0]); g.ev('shieldpush', { id: h.id }); } } }
    if (w.over > .35 || L.some((f) => f.cracked)) { w.broken = 1; g.ev('wallbreak', { x: L[0].x, y: L[0].y, z: L[0].z }); for (const f of L) { f.wall = 0; f.st = 'rest'; f.t = -1.6; f.soft = s.t + 6; f.block = 1; f.mark = { k: 'spinning', by: 'joshua', until: s.t + 5 }; } } };
  c.wallBot = (g, h, inp, bot) => { const w = at(g); if (!w || w.broken || !g.s.foes.some((f) => f.wall && !f.gone)) return false; if (h.id !== 'michael' && h.id !== 'joshua') { inp.pick = 'michael'; return true; } const d = g.world.progress(h.x, h.z, g.s.prog, h.y).d, p = g.world.at(w.d - 3.4); if (g.s.cdT.upYouGo > 0) { const q = g.world.at(w.d - 4.5); bot.go(g, h, q.x, q.z, inp, .5); return true; } if (Math.abs(d - w.d + 3.4) > 1.6) { bot.go(g, h, p.x, p.z, inp, .4); return true; } if (turnTo(h, g.world.at(w.d), inp)) bot.hit('rb', .07); return true; };
}

// Gusts across a bridge. The leaves know first: two seconds of them, then the wind. Whoever stands still and small stays
export function gusts(c, spans, o = {}) {
  const EVERY = o.every || 6.4, WARN = 2, BLOW = 2.1, inSpan = (d) => spans.some(([a, b]) => d > a && d < b);
  c.gust = (g) => { const v = g.s.vars.gust; return !v ? { k: 'calm', left: 9 } : v.t < EVERY - WARN ? { k: 'calm', left: EVERY - WARN - v.t, side: v.side } : v.t < EVERY ? { k: 'warn', left: EVERY - v.t, side: v.side } : { k: 'blow', left: EVERY + BLOW - v.t, side: v.side }; };
  c.step((g, dt) => { const s = g.s, near = spans.some(([a, b]) => s.prog > a - 12 && s.prog < b + 4); if (!near || s.scene) { if (s.vars.gust) s.vars.gust.t = Math.min(s.vars.gust.t, 1); return; } const v = s.vars.gust || (s.vars.gust = { t: o.first ?? 2.6, side: 1, k: '' }); v.t += dt; if (v.t > EVERY + BLOW) { v.t = 0; v.side = -v.side; }
    const q = c.gust(g); if (q.k !== v.k) { v.k = q.k; if (q.k !== 'calm') g.ev(q.k === 'warn' ? 'gustwarn' : 'gust', { side: q.side, time: q.left }); }
    if (q.k !== 'blow') return; const push = { easy: 5, medium: 15, hard: 22 }[s.diff]; for (const h of g.heroes) { const at = g.world.progress(h.x, h.z, s.prog, h.y).d; if (h.caught || !inSpan(at) || h.run > 0) continue; const small = Math.hypot(h.vx, h.vz) < 1.2 && h.on || h.act && h.act.k === 'brace'; h.small = small ? 1 : 0; if (small) continue; const y = g.world.at(at).yaw; h.x += -Math.cos(y) * q.side * push * dt * .1; h.z += Math.sin(y) * q.side * push * dt * .1; h.vx += -Math.cos(y) * q.side * push * dt; h.vz += Math.sin(y) * q.side * push * dt; } });
  // the family stands when it blows; a bot looks at the leaves
  c.windy = (g, h) => { const q = c.gust(g), d = g.world.progress(h.x, h.z, g.s.prog, h.y).d; return q.k === 'blow' && inSpan(d) || q.k === 'warn' && q.left < .35 && inSpan(d); };
  c.waitWind = (g, h) => { const q = c.gust(g), d = g.world.progress(h.x, h.z, g.s.prog, h.y).d; return c.windy(g, h) || q.k === 'warn' && !inSpan(d) && spans.some(([a]) => d > a - 2 && d <= a); };
}
