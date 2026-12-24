// What several chapters in the Craglands share: ranks that stand until somebody wakes them, somebody who is busy elsewhere, light that goes in straight lines, and scales.
import { dist, yawTo, wrap } from '../core/math.js';
import { startFight, stepFight } from './beats.js';
import { inCloud } from './foes.js';
import { setPart } from './parts.js';
import { groundAt } from './world.js';
import { IDS } from './frostpeak.js';
export { by, pressed, off, look, IDS, noise } from './frostpeak.js';

// ---- a small fight inside another beat. L[id] = { at(g), r, foes: { easy, medium, hard }, won(g), place }
export function skirmishes(c, L) {
  c.wake = (g, id) => { const q = L[id]; startFight(g, { ...q, i: g.s.beat.i, id: 'sk' + id, exact: 1, foes: { ...q.foes[g.s.diff] }, at: q.at(g) }); g.s.fight.sk = id; g.s.fight.next = .1; };
  c.step((g, dt) => { const F = g.s.fight; if (!F || F.sk === undefined) return; const q = L[F.sk]; if (stepFight(g, q, dt)) q.won(g); });
}

// ---- somebody has something to do that nobody else can: they are out of the fight, at their post, and nobody can swap to them
export function lend(g, id, p) { const h = g.s.heroes[id], s = g.s; for (const q of s.players) if (q.hero === id) { const o = ['michael', 'vanessa', 'daniel', 'joshua'].find((n) => n !== id && !s.players.some((e) => e.hero === n) && !s.heroes[n].caught); if (o) { q.hero = o; s.heroes[o].ai = {}; g.ev('swap', { id: o, why: 'busy' }); } } if (h.carry) { const b = s.blocks.find((q) => q.id === h.carry); if (b) b.held = 0; h.carry = 0; } Object.assign(h, { caught: 1, taken: 1, busy: 1, x: p.x, y: p.y, z: p.z, face: p.yaw || 0, vx: 0, vy: 0, vz: 0, act: null }); if (s.players[0]) { const l = g.leader(); s.trail = [[l.x, l.y, l.z]]; } }
export function giveBack(g, id, p) { const h = g.s.heroes[id]; if (!h.busy) return; h.caught = h.taken = h.busy = 0; h.ai = {}; h.invuln = 1; if (p) { h.x = p.x; h.y = p.y; h.z = p.z; h.safe = { x: p.x, y: p.y, z: p.z }; } }

// ---- a rank of soldiers who are waiting for somebody. They stir when a person comes too near, and not at all in a cloud, or on Easy
// R = { id, x, z, half, deep, cols, rows, solid }: columns across, rows deep. Returns where each one stands
export const placesOf = (R) => { const out = []; for (let r = 0; r < R.rows; r++) for (let i = 0; i < R.cols; i++) out.push([R.x + (i / (R.cols - 1) * 2 - 1) * R.half, R.z + (r / Math.max(1, R.rows - 1) * 2 - 1) * R.deep]); return out; };
export const nearOne = (R, h) => { let m = 99; for (const [x, z] of R.at) { const e = Math.hypot(h.x - x, h.z - z); if (e < m) m = e; } return m; };
export const unseen = (g, h) => g.s.clouds.length > 0 && inCloud(g, h);
export { setPart, dist, yawTo, wrap };

// ---- a stair that goes round and round a tall room: bots and errands follow the stair instead of the air in the middle
// w = { from, to, low }: where on the road the stair begins and ends, and how high the floor under it is
export function onStair(c, w) { return (g, h, d, inp, bot, near = 1.5) => { const p = c.world.progress(h.x, h.z, g.s.prog, h.y).d, foot = c.at(w.from); if (h.y < w.low + .9 && d > w.from + 4 && Math.hypot(h.x - foot.x, h.z - foot.z) > 1.4 && !(p > w.from && p < w.from + 14 && h.y > w.low + .25)) { bot.go(g, h, foot.x, foot.z, inp, .3); return false; } if (Math.abs(p - d) < near) return true; const q = c.at(p + Math.max(-2.4, Math.min(2.4, d - p))); bot.go(g, h, q.x, q.z, inp, .1); return false; }; }

// ---- somebody got across by themselves: the others found a way round while nobody was looking, and are here too
export function gather(g, far = 7) { const l = g.leader(), Y = Math.sin(l.face), Z = Math.cos(l.face); for (const [i, h] of g.heroes.filter((q) => !g.isPlayer(q.id) && !q.caught).entries()) { if (dist(h, l) + Math.abs(h.y - l.y) < far) continue; const e = (i - 1) * 1.1; for (const b of [1.4, .8, -1.2]) { const x = l.x - Y * b + Z * e, z = l.z - Z * b - Y * e, y = groundAt(g.world, g.s, x, z, l.y + .8).y; if (Math.abs(y - l.y) > .7) continue; h.x = x; h.y = y + .05; h.z = z; h.vx = h.vy = h.vz = 0; h.act = null; h.safe = { x, y, z }; h.ai = {}; g.ev('caughtup', { id: h.id }); break; } } }

// ---- scales. Two pans hang from one beam: what stands on one lifts the other. People weigh what they weigh, and ice weighs four until it has melted
export const HEAVY = { joshua: 1, daniel: 1, vanessa: 2, michael: 3 };
// o: { id, z, y, x (how far the pans hang to the side), hx, hz, rise (metres to one unit of difference), max, fixed: [left, right], easy: how far off still counts as level, up: it has to go up instead }
export function scale(c, o) {
  const P = [-1, 1].map((s) => ({ s, x: s * (o.x || 4.6), z: o.z, hx: o.hx || 3, hz: o.hz || 4 })), fix = o.fixed || [0, 0], id = (i) => 'pan' + o.id + i; o.pans = P;
  P.forEach((p, i) => { c.part(id(i), 'prop', { x: p.x, z: p.z, yaw: 0, fy: o.y }, { st: 'x', r: 0, see: 'scalepan', scale: o, side: p.s }); c.solid({ x: p.x, z: p.z, y: o.y - 1.3, yaw: 0, hx: p.hx, hz: p.hz, h: 1.3, surf: 'stone', mover: id(i), see: false }); });
  const over = (p, b, q, y) => Math.abs(b.x - p.x) < p.hx + .1 && Math.abs(b.z - p.z) < p.hz + .1 && Math.abs(b.y - o.y - q.oy) < y;
  c.loads = c.loads || {}; const load = c.loads[o.id] = (g) => P.map((p, i) => { const q = g.s.parts[id(i)]; let w = fix[i]; for (const h of g.heroes) if (!(h.caught && !h.busy) && over(p, h, q, .5)) { w += HEAVY[h.id]; if (h.carry) w += 3; } for (const b of g.s.blocks) if (!b.held && over(p, b, q, .7)) w += b.k === 'ice' ? 4 : b.w || 3; return w; });
  c.step((g, dt) => { const s = g.s, l = g.leader(); if (Math.abs(l.z - o.z) > 26) return; const w = load(g), d = Math.max(o.up ? 0 : -o.max, Math.min(o.max, (w[1] - w[0]) * o.rise)), v = s.vars['w' + o.id] || (s.vars['w' + o.id] = { even: 0, was: 0 });
    // ice that comes sliding on stays on: the pan has a rim. And it melts, sooner the harder the game
    for (const b of s.blocks) if (b.k === 'ice') P.forEach((p, i) => { const q = s.parts[id(i)], top = o.y + q.oy; if (Math.abs(b.x - p.x) < p.hx + 1 && Math.abs(b.z - p.z) < p.hz + 1 && Math.abs(b.y - top) < 1 && b.y < top) b.y = top + .02; if (!over(p, b, q, 1)) return; const m = Math.min(p.hx - Math.abs(b.x - p.x), p.hz - Math.abs(b.z - p.z)); if (m < 1.6 || Math.hypot(b.vx, b.vz) < 5) { b.vx *= 1 - Math.min(1, 9 * dt); b.vz *= 1 - Math.min(1, 9 * dt); } b.x += (p.x + p.s * 1.7 - b.x) * Math.min(1, 1.6 * dt); b.z += (p.z + 1.6 - b.z) * Math.min(1, 1.6 * dt); if (!b.weighed) { b.weighed = 1; b.life = Math.min(b.life, { easy: 90, medium: 45, hard: 24 }[s.diff]); g.ev('weighed', { x: b.x, y: b.y, z: b.z }); } });
    P.forEach((p, i) => { const q = s.parts[id(i)], to = p.s < 0 ? d : -d, k = to - q.oy, st = Math.max(-1.5 * dt, Math.min(1.5 * dt, k * Math.min(1, 3 * dt))); q.vx = q.vz = 0; q.vy = st / dt; q.oy += st; for (const b of s.blocks) if (over(p, b, q, 1.2) && !b.held) { b.y = o.y + q.oy; b.vy = 0; } });
    const off_ = Math.abs(w[1] - w[0]), ok = off_ <= (o.easy || 0) && w[0] + w[1] > fix[0] + fix[1]; v.even = ok ? v.even + dt : 0; if (off_ !== v.was) { v.was = off_; g.ev('scalemoves', { id: o.id, x: 0, y: o.y, z: o.z, off: off_ }); } if (v.even > 1.2 && !v.done && !o.up) { v.done = 1; g.ev('scaleeven', { id: o.id, x: 0, y: o.y, z: o.z }); if (o.done) o.done(g); } });
  // whoever was asked to stand there hops up on a pan that hangs a little high
  c.step((g) => { for (const h of g.heroes) if (h.ai.asked && h.on && !h.act && Math.abs(h.z - o.z) < P[0].hz + 1.2) P.forEach((p, i) => { const up = o.y + g.s.parts[id(i)].oy - h.y, a = h.ai.asked; if (up > .2 && up < 1.1 && Math.abs(a.x - p.x) < p.hx && Math.abs(a.z - p.z) < p.hz && Math.abs(h.x - p.x) < p.hx + .7 && Math.abs(h.z - p.z) < p.hz + .7) { h.vy = Math.sqrt(52 * (up + .3)); h.on = false; } }); });
  // places where somebody may be asked to stand
  (o.spots || []).forEach(([i, who, dx, dz], n) => c.part('spot' + o.id + n, 'prop', { x: P[i].x + dx, z: P[i].z + dz, yaw: 0, fy: o.y }, { st: 'x', r: 1, stand: 1, best: who, see: false }));
  return { over, load, id, P, even: (g) => !!(s_(g, o.id).done) };
}
const s_ = (g, id) => g.s.vars['w' + id] || {};
// a bot that has worked it out: first the ice, then everybody who has a place, then itself. plan: { ice: side, who: { name: side }, me: side or undefined }
export function weighBot(c, o, plan) {
  return (g, h, inp, bot) => {
    const P = o.pans, on = (q, i) => Math.abs(q.x - P[i].x) < P[i].hx && Math.abs(q.z - P[i].z) < P[i].hz, two = g.s.players.length > 1, me = (n) => g.isPlayer(n), wait = { x: 0, z: o.z - (o.hz || 4) - 4.6 };
    const there = Object.entries(plan.who).every(([n, i]) => me(n) || on(g.s.heroes[n], i));
    if (plan.ice !== undefined && (!plan.last || there) && !g.s.blocks.some((b) => b.k === 'ice' && on(b, plan.ice) && b.life > 3)) { if (bot.p && !(h.id === 'vanessa' || h.id === 'michael')) return void bot.go(g, h, wait.x, wait.z, inp, 1); if (h.id !== 'vanessa' && h.id !== 'michael') { inp.pick = me('vanessa') ? 'michael' : 'vanessa'; if (!two) return; } const p = P[plan.ice], w = plan.last ? { x: P[1 - plan.ice].x * .4, z: p.z - .4 } : { x: p.x * .28, z: p.z - p.hz - 1.8 }, a = { x: p.x, z: p.z - .4 }; if (dist(h, w) > .5) return void bot.go(g, h, w.x, w.z, inp, .3); if (Math.abs(wrap(yawTo(h.x, h.z, a.x, a.z) - h.face)) > .12) { const y = yawTo(h.x, h.z, a.x, a.z); inp.mx = Math.sin(y) * .2; inp.mz = Math.cos(y) * .2; return; } if (!(g.s.cdT.iceBlock > 0)) bot.hit('rb', .07); return; }
    const mine = plan.who[h.id]; if (bot.p) { const i = mine ?? plan.me; if (i === undefined) return void bot.go(g, h, wait.x + 1, wait.z, inp, 1); return void bot.go(g, h, P[i].x + .6, P[i].z + .9, inp, .5); }
    if (mine !== undefined && !two) { inp.pick = ['joshua', 'daniel', 'vanessa'].find((n) => plan.who[n] === undefined) || 'joshua'; if (inp.pick !== h.id) return; }
    const need = Object.entries(plan.who).find(([n, i]) => !me(n) && !g.s.heroes[n].ai.asked); if (need) { const spot = Object.values(c.parts).find((d) => d.stand && d.id.startsWith('spot' + o.id) && d.best === need[0]); if (dist(h, spot) > 2.4) return void bot.go(g, h, spot.x, spot.z, inp, .3); if (bot.t > (bot.next || 0)) { bot.next = bot.t + .8; bot.hit('lt', .07); } return; }
    if (plan.me !== undefined || mine !== undefined) { const i = mine ?? plan.me; return void bot.go(g, h, P[i].x + .5, P[i].z + .6, inp, .5); } bot.go(g, h, wait.x, wait.z, inp, .6); }; }

// ---- glass that remembers. In front of a court's glass everybody has somebody walking on the far side; in the older court it does what was done ten seconds ago
// courts: [{ z: [from, to], at: (h) => ({ x, z, face }) } or { z, late: seconds }]. Plates of glass answer only to somebody made of glass
export function reflections(c, courts) {
  const late = courts.find((q) => q.late), EV = .1, N = late ? Math.round(late.late / EV) : 0;
  c.step((g, dt) => { const v = g.s.vars, l = g.leader(); if (!late) return; if (l.z < late.z[0] - 1 || l.z > late.z[1] + 1) { if (v.past && v.past.length) v.past = []; return; } v.past = v.past || []; v.pk = (v.pk || 0) + dt; if (v.pk < EV) return; v.pk -= EV; v.past.push(IDS.flatMap((id) => { const h = g.s.heroes[id]; return [h.x, h.y, h.z, h.face, Math.hypot(h.vx, h.vz), g.isPlayer(id) || h.ai.asked ? 1 : 0, h.act ? 1 : 0].map((n) => Math.round(n * 100) / 100); })); if (v.past.length > N + 1) v.past.shift(); });
  // who stands in the glass now
  c.glass = (g) => { const l = g.leader(), q = courts.find((o) => l.z > o.z[0] && l.z < o.z[1]); if (!q) return []; if (q.late) { const p = g.s.vars.past; if (!p || p.length <= N) return []; const a = p[0], b = p[1] || a, k = Math.min(1, (g.s.vars.pk || 0) / EV); return IDS.map((id, i) => { const j = i * 7; return { id, x: a[j] + (b[j] - a[j]) * k, y: a[j + 1], z: a[j + 2] + (b[j + 2] - a[j + 2]) * k, face: a[j + 3], run: a[j + 4], means: a[j + 5], act: a[j + 6] }; }); } return g.heroes.filter((h) => !h.caught && h.z > q.z[0] - 2 && h.z < q.z[1] + 2).map((h) => ({ id: h.id, y: h.y, run: Math.hypot(h.vx, h.vz), means: g.isPlayer(h.id) || h.ai.asked ? 1 : 0, act: h.act ? 1 : 0, ...q.at(h) })); };
  c.pressing = (g, p, r = 1.15) => c.glass(g).some((q) => q.means && Math.hypot(q.x - p.x, q.z - p.z) < r);
}
// a bot sends somebody to a post: true once somebody is on the way there
export const sent = (g, spot) => g.heroes.some((h) => h.ai.asked && Math.hypot(h.ai.asked.x - spot.x, h.ai.asked.z - spot.z) < .6);
export function send(g, h, inp, bot, spot) { if (sent(g, spot)) return true; if (dist(h, spot) > 1.8) { bot.go(g, h, spot.x, spot.z, inp, .4); return false; } if (bot.t > (bot.next || 0)) { bot.next = bot.t + .8; bot.hit('lt', .07); } return false; }
