// The six Together Moves, All Together, and holding hands: what two people can do that one cannot.
import { T, pairMove, HEROES } from './tune.js';
import { dist, yawTo } from '../core/math.js';
import { touch, setPart } from './parts.js';
import { areaHit, hurtFoe, crack } from './combat.js';
import { groundAt } from './world.js';
import { thrownIn, E } from './boons.js';
const G = T.together, QUIET = ['iceBlock', 'skate', 'cloud'];   // what two people do together when nothing asks for it and nobody has to be fought
// what RB would do now with somebody near: { k, who } or null. The HUD shows it.
export function offer(g, h) {
  const s = g.s; if (h.caught || s.scene && s.scene.lock) return null; let best = null;
  for (const o of g.heroes) { if (o === h || o.caught || o.carry || g.isPlayer(o.id) && dist(o, h) > 3.5 || dist(o, h) > 14) continue; let k = pairMove(h.id, o.id); if ((h.id === 'vanessa' || o.id === 'vanessa') && k !== 'skate' && s.cdT[k] > 0 && g.has('dancecard') && g.fighting()) k = 'skate'; if (!k || !s.known.includes(k) || s.cdT[k] > 0) continue; const w = want(g, h, k); if (!w && !g.fighting() && !QUIET.includes(k)) continue; if (dist(o, h) > (w === 1 ? 14 : G.call)) continue; const d = dist(o, h) - w * 20; if (!best || d < best.d) best = { k, who: o.id, d, w }; }
  return best;
}
// a move that something nearby is waiting for comes first
function want(g, h, k) { for (const d of g.near.parts) { const p = g.s.parts[d.id], on = d.on ? d.on[p.st] : null; const t = on || (d.k === 'ledge' && p.st === 'bare' ? { upYouGo: 1 } : null); if (t && t[k] && Math.hypot(d.x + p.ox - h.x, d.z + p.oz - h.z) < 12 && !(d.off && d.off(g))) return 1; } if (g.fighting()) return k === 'cloud' ? .1 : .3; return 0; }
export function together(g, h) {
  const o = offer(g, h); if (!o) return false; const p = g.s.heroes[o.who], s = g.s, k = o.k; s.cdT[k] = T.together.cooldown; if (k === 'iceBlock' && !g.fighting()) s.cdT[k] = 1.2; s.count.together++; if (s.fight) s.fight.combos++; const player = g.isPlayer(h.id);
  // the other one runs to you: near enough is near enough
  const side = Math.cos(h.face), sz = -Math.sin(h.face); if (dist(p, h) > 1.6 && !g.isPlayer(p.id)) { p.x = h.x - side * .9; p.z = h.z - sz * .9; p.y = h.y; } p.face = h.face; p.act = { k: 'pair', t: 0, d: .55, slow: 0 }; h.act = { k: 'pair', t: 0, d: .5, slow: 0, m: k };
  const f = nearFoe(g, h, 14); if (f && k !== 'iceBlock') h.face = p.face = yawTo(h.x, h.z, f.x, f.z); const fx = Math.sin(h.face), fz = Math.cos(h.face); g.ev('together', { k, a: h.id, b: p.id, x: h.x, y: h.y, z: h.z, face: h.face }); if (player && g.fighting()) g.magic(T.royalMagic.together);
  if (k === 'iceBlock') { if (f) h.face = yawTo(h.x, h.z, f.x, f.z); const X = Math.sin(h.face), Z = Math.cos(h.face); const bx = h.x + X * 1.7, bz = h.z + Z * 1.7; s.blocks = s.blocks.filter((b) => b.k !== 'ice' || b.stuck || Math.hypot(b.x - bx, b.z - bz) > 1.5 || Math.abs(b.y - h.y) > 1.1); const ib = s.blocks.filter((b) => b.k === 'ice' && !b.stuck); if (ib.length > 3) s.blocks.splice(s.blocks.indexOf(ib[0]), 1); s.blocks.push({ id: ++s.nextId, k: 'ice', x: h.x + X * 1.7, y: h.y + .05, z: h.z + Z * 1.7, vx: X * 11, vy: 0, vz: Z * 11, r: g.fighting() ? .62 : .85, h: 1.2, w: 3, life: g.fighting() ? 9 : 90, by: h.id, dmg: G.iceBlock.damage, hit: [] }); }
  if (k === 'upYouGo') { const l = g.near.parts.find((d) => d.k === 'ledge' && s.parts[d.id].st === 'bare' && !(d.off && d.off(g)) && Math.hypot(d.x - h.x, d.z - h.z) < 11); const j = s.heroes.joshua; if (l) { j.x = l.tx; j.y = l.ty; j.z = l.tz; j.safe = { x: l.tx, y: l.ty, z: l.tz }; j.vy = 0; j.act = null; setPart(g, l.id, 'roped', h.id); g.ev('thrown', { id: 'joshua', x: l.tx, y: l.ty, z: l.tz }); } else if (f) { const u = f.wall ? -2.2 : 1.2; j.x = f.x - fx * u; j.z = f.z - fz * u; if (f.wall) g.ev('overwall', { id: f.id }); j.y = f.y; j.invuln = .8; hurtFoe(g, f, G.upYouGo.damage, k, h.id, 'spinning'); areaHit(g, f, 2.5, 12, k, h.id); thrownIn(g, f, h); } }
  if (k === 'comet') { const j = s.heroes.joshua, d = s.heroes.daniel; if (h === d) { j.x = h.x; j.y = h.y; j.z = h.z; j.face = h.face; } j.act = d.act = null; j.vx = Math.sin(j.face) * G.comet.speed; j.vz = Math.cos(j.face) * G.comet.speed; s.comet = { by: h.id, t: g.fighting() && !s.boss ? G.comet.length / G.comet.speed : G.comet.free, hit: [], x: j.x, z: j.z }; for (const o of [j, d]) o.invuln = Math.max(o.invuln, .4); }
  if (k === 'cloud') { s.clouds.push({ x: h.x, y: h.y, z: h.z, r: G.cloud.radius, life: G.cloud.life }); areaHit(g, h, G.cloud.radius, G.cloud.damage, k, h.id); touch(g, 'cloud', h, 2.5, h.id); }
  if (k === 'forge') { touch(g, 'forge', { x: h.x + fx * 1.5, y: h.y, z: h.z + fz * 1.5 }, 2, h.id); if (f && dist(f, h) < 5) { f.soft = s.t + 99; f.block = 0; hurtFoe(g, f, G.forge.damage, k, h.id, 'burning'); } }
  if (k === 'skate') { for (const q of [...s.foes]) if (!q.gone && !q.hidden && dist(q, h) < 9) { hurtFoe(g, q, G.skate.damage * (h.id === 'michael' || p.id === 'michael' ? E.dancecard.michael.damage : 1), k, h.id, 'chilled'); if (!q.big) { q.x += (h.x - q.x) * .55; q.z += (h.z - q.z) * .55; } } touch(g, 'skate', h, 5, h.id); if (h.surf === 'ice') for (const o of g.heroes) o.swift = 4.5; }   // on ice everybody goes faster for a few seconds
  return true;
}
// Comet: Joshua runs with his brother on his back, and everything dry beside them takes fire. In a fight it is one straight rush, elsewhere a few seconds to run where one likes
export function stepComet(g, dt) {
  const s = g.s, c = s.comet; if (!c) return; const j = s.heroes.joshua, d = s.heroes.daniel; c.t -= dt; if (c.t <= 0 || j.caught || d.caught || s.scene && s.scene.lock) return endComet(g);
  d.ride = 1; d.on = true; d.act = null; d.run = 0; d.x = j.x - Math.sin(j.face) * .16; d.z = j.z - Math.cos(j.face) * .16; d.y = j.y + .62; d.vx = j.vx; d.vz = j.vz; d.vy = 0; d.face = j.face; d.safe = { ...j.safe }; d.invuln = Math.max(d.invuln, .3);
  touch(g, 'comet', { x: j.x, y: j.y, z: j.z }, 1.1, c.by); for (const f of [...s.foes]) if (!f.gone && !f.hidden && !c.hit.includes(f.id) && dist(f, j) < 1.5 + f.r && Math.abs(f.y - j.y) < 2.4) { c.hit.push(f.id); hurtFoe(g, f, G.comet.damage, 'comet', c.by, 'burning'); }
  if (Math.hypot(j.x - c.x, j.z - c.z) > .85) { s.lines.push({ k: 'comet', x: j.x, y: j.y, z: j.z, face: Math.atan2(j.x - c.x, j.z - c.z), len: .9, life: 1.4 }); c.x = j.x; c.z = j.z; }
}
export function endComet(g) { const s = g.s, j = s.heroes.joshua, d = s.heroes.daniel; if (!s.comet) return; s.comet = null; d.ride = 0; d.y = j.y; d.x = j.x - Math.cos(j.face) * .5; d.z = j.z + Math.sin(j.face) * .5; d.vx = d.vz = d.vy = 0; if (g.blocked({ x: d.x, y: d.y + .05, z: d.z, r: d.r, h: 1 }) || j.y - groundAt(g.world, s, d.x, d.z, j.y + .5).y > 1) { d.x = j.x; d.z = j.z; } g.ev('cometend', { x: j.x, y: j.y, z: j.z }); }
const nearFoe = (g, h, r) => { let b = null, bd = r; for (const f of g.s.foes) if (!f.gone && !f.hidden) { const d = dist(f, h); if (d < bd) { bd = d; b = f; } } return b; };
export function allTogether(g, h) {
  const s = g.s; if (!s.known.includes('allTogether') || s.magic < T.royalMagic.full) return false; s.magic = 0; s.royal = T.royalMagic.time; let i = 0; for (const o of g.heroes) { if (o.caught) { o.caught = 0; o.vigor = T.heroes[o.id].vigor; } if (o !== h) { const a = h.face + 1.57 * ++i; o.x = h.x + Math.sin(a) * 1.1; o.z = h.z + Math.cos(a) * 1.1; o.y = h.y; o.face = a; } o.invuln = 2; o.act = { k: 'pair', t: 0, d: .8, slow: 0, m: 'allTogether' }; }
  g.ev('allTogether', { x: h.x, y: h.y, z: h.z }); for (const f of s.foes) if (!f.gone && !f.hidden && !f.cracked && dist(f, h) < T.royalMagic.radius) { if (f.big) f.shell -= 90; else crack(g, f, 'all'); } return true;
}
export { HEROES };
