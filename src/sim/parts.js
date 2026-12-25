// Things in the world that can be changed: gates, lamps, levers, water, knots, webs.
// Each is a small table of states. on: a touch leads to a state. after: a state ends by itself.
// The picture and the sound follow the state; nobody else needs to know how a bramble burns.
import { T } from './tune.js';
export const KINDS = {
  bramble: { st: 'shut', on: { shut: { spark: 'burning', littleSun: 'burning', comet: 'burning', greatFlame: 'burning' } }, after: { burning: [1.5, 'open'] }, r: 2.2 },
  web:     { st: 'shut', on: { shut: { spark: 'burning', littleSun: 'burning', comet: 'burning', greatFlame: 'burning' } }, after: { burning: [.8, 'open'] }, r: 1.6 },
  boulder: { st: 'shut', on: { shut: { slam: 'breaking', throw: 'breaking', iceBlock: 'breaking', mightyPush: 'breaking', upYouGo: 'breaking' } }, after: { breaking: [.5, 'open'] }, r: 2 },
  falls:   { st: 'flowing', on: { flowing: { frost: 'freezing', greatFreeze: 'freezing' } }, after: { freezing: [.9, 'frozen'] }, r: 2.5 },
  pool:    { st: 'wet', on: { wet: { frost: 'freezing', greatFreeze: 'freezing' } }, after: { freezing: [.7, 'frozen'] }, r: 4 },
  drip:    { st: 'wet', on: { wet: { frost: 'freezing' } }, after: { freezing: [.6, 'open'] }, r: 1.6 },
  span:    { st: 'open-water', on: { 'open-water': { spanned: 'frozen' } }, r: 1.6 },
  lever:   { st: 'off', on: { off: { use: 'on' }, on: { use: 'off' } }, r: 1.6, use: true },
  lamp:    { st: 'dark', on: { dark: { spark: 'lit', littleSun: 'lit', comet: 'lit', greatFlame: 'lit' } }, r: 1.4 },
  knot:    { st: 'tight', on: { tight: { any: 'loose' } }, after: { loose: [1.4, 'tight'] }, r: 1.5, knot: true },
  // two different people, one after the other before it draws tight again
  bond:    { st: 'tight', on: { tight: { any: 'loose' }, loose: { any: 'open' } }, after: { loose: [1.4, 'tight'] }, r: 1.7, knot: true, two: true },
  // a place where a carried stone belongs: it settles there by itself
  slot:    { st: 'empty', on: {}, r: 1.5 },
  crawl:   { st: 'here', on: {}, r: 1.2 },
  crate:   { st: 'here', on: { here: { slam: 'open', throw: 'open', dash: 'open', heavy: 'open', strike: 'open', spark: 'open' } }, r: 1.1 },
  plate:   { st: 'up', on: {}, r: 1.3 },
  culvert: { st: 'whole', on: { whole: { dash: 'falling', windRun: 'falling' } }, after: { falling: [1, 'fallen'] }, r: 3 },
  log:     { st: 'up', on: { up: { use: 'falling', strike: 'falling', dash: 'falling' } }, after: { falling: [.8, 'down'] }, r: 1.6, use: true },
  mark:    { st: 'waiting', on: { waiting: { reach: 'done' } }, r: 1.6 },
  basket:  { st: 'empty', on: { empty: { reach: 'full', use: 'full' } }, r: 1.5, use: true },
  talk:    { st: 'quiet', on: { quiet: { use: 'talking' } }, after: { talking: [4, 'quiet'] }, r: 1.8, use: true },
  sleeper: { st: 'asleep', on: { asleep: { use: 'dreaming' } }, after: { dreaming: [5, 'asleep'] }, r: 1.7, use: true },
  berry:   { st: 'here', on: { here: { reach: 'taken' } }, r: 1.3 },
  stone:   { st: 'here', on: { here: { use: 'open' } }, r: 1.6, use: true },
  treasure:{ st: 'here', on: { here: { use: 'taken' } }, r: 1.5, use: true },
  friend:  { st: 'lost', on: { lost: { use: 'found' } }, r: 1.8, use: true },
  wall:    { st: 'shut', on: {}, r: 1 },
  ledge:   { st: 'bare', on: { bare: { upYouGo: 'roped' } }, r: 10 },
  prop:    { st: 'here', on: {}, r: 1 },
};
export function makePart(def, state) { const k = KINDS[def.k]; if (!k) throw Error('no such part: ' + def.k); return { st: state || def.st || k.st, t: 0, by: '', n: 0, ox: 0, oy: 0, oz: 0 }; }
export const onTable = (def, st) => (def.on || KINDS[def.k].on || {})[st];
export function setPart(g, id, st, by = '') { const p = g.s.parts[id]; if (!p || p.st === st) return false; const was = p.st; p.st = st; p.t = 0; p.n++; p.by = by || p.by; g.ev('part', { id, st, was, by }); const f = g.def.parts[id]; if (f && FOUND[f.k] === st && !g.s.found[g.def.id + '/' + id]) { g.s.found[g.def.id + '/' + id] = f.k; g.ev('found', { id, k: f.k, name: f.name || '' }); } return true; }
// things that stay found, and the state they are in when one comes back
export const FOUND = { berry: 'taken', stone: 'open', treasure: 'taken', friend: 'found' };
// something touched the world: kind is a gift, 'strike', 'use', 'reach'... Returns the parts that answered.
// volley: several sparks thrown at once count as one, or a bell that wants one step would always get three
export function touch(g, kind, at, radius, by, volley = 0) {
  let hits = 0; const parts = g.s.parts;
  for (const def of g.near.parts) { const p = parts[def.id]; if (!p || def.off && def.off(g)) continue; const t = onTable(def, p.st); if (!t) continue; const to = t[kind] || (t.any && kind !== 'use' && kind !== 'reach' ? t.any : null); if (!to) continue;
    const r = (def.r ?? KINDS[def.k].r) + radius, dy = def.y + (p.oy || 0) - at.y; if ((def.x + p.ox - at.x) ** 2 + (def.z + p.oz - at.z) ** 2 > r * r || Math.abs(dy) > (def.tall || 4)) continue;
    if (volley && p.volley === volley) { hits++; continue; }
    if (def.who && !def.who.includes(by)) { g.ev('notyou', { id: def.id, by }); continue; }
    if (KINDS[def.k].two && p.st === 'loose' && p.by2 === by) continue; if (KINDS[def.k].knot && kind !== 'spanned') p.by2 = by;
    setPart(g, def.id, to, by); if (volley) p.volley = volley; hits++; if (def.did) def.did(g, by, kind); }
  return hits;
}
export function stepParts(g, dt) {
  const ps = g.s.parts, plates = g.def.plates;
  for (const id in ps) { const p = ps[id], def = g.def.parts[id]; p.t += dt; const a = (def.after || KINDS[def.k].after || NO)[p.st]; if (a && p.t >= a[0] * (def.clock ? g.dv('timers') : 1)) setPart(g, id, a[1]); }
  for (const def of g.def.slots) if (ps[def.id].st === 'empty') { const b = g.s.blocks.find((q) => !q.held && !q.stuck && !(q.vx * q.vx + q.vz * q.vz > 9) && (q.x - def.x) ** 2 + (q.z - def.z) ** 2 < def.r * def.r && q.y > def.y - 1.6 && q.y < def.y + 2.6); if (b) fillSlot(g, def.id, b); }
  for (const def of plates) { const p = ps[def.id], r = def.r ?? 1.3; let w = 0; for (const h of g.heroes) if (!h.caught && Math.abs(h.y - def.y) < .8 && (h.x - def.x) ** 2 + (h.z - def.z) ** 2 < r * r) w += WEIGHT[h.id]; for (const b of g.s.blocks) if (!b.held && Math.abs(b.y - def.y) < .8 && (b.x - def.x) ** 2 + (b.z - def.z) ** 2 < (r + .4) ** 2) w += b.w || 3; p.load = w; setPart(g, def.id, w >= (def.need || 1) ? 'down' : 'up'); }
}
export function fillSlot(g, id, b) { const d = g.def.parts[id]; b = b || g.s.blocks.find((q) => !q.stuck && q.k !== 'ice'); if (!b || g.s.parts[id].st === 'filled') return; b.x = d.x; b.y = d.y; b.z = d.z; b.vx = b.vy = b.vz = 0; b.stuck = 1; b.held = 0; b.rest = 1; for (const h of g.heroes) if (h.carry === b.id) h.carry = 0; setPart(g, id, 'filled', 'michael'); }
const NO = {};
export const WEIGHT = { joshua: 1, daniel: 1, vanessa: 2, michael: 3 };
export const learnedOf = (move) => (T.gifts[move] || T.together[move] || T.dragons[move] || {}).learned;
