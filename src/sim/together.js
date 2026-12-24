// The six Together Moves, All Together, and holding hands: what two people can do that one cannot.
import { T, pairMove, HEROES } from './tune.js';
import { dist, yawTo } from '../core/math.js';
import { touch, setPart } from './parts.js';
import { areaHit, hurtFoe, crack } from './combat.js';
const G = T.together;
// what RB would do now with somebody near: { k, who } or null. The HUD shows it.
export function offer(g, h) {
  const s = g.s; if (h.caught || s.scene && s.scene.lock) return null; let best = null;
  for (const o of g.heroes) { if (o === h || o.caught || o.carry || g.isPlayer(o.id) && dist(o, h) > 3.5 || dist(o, h) > G.call) continue; const k = pairMove(h.id, o.id); if (!k || !s.known.includes(k) || s.cdT[k] > 0) continue; const w = want(g, h, k), d = dist(o, h) - w * 20; if (!best || d < best.d) best = { k, who: o.id, d, w }; }
  if (best && !best.w && !g.fighting()) return s.known.includes('iceBlock') && best.k === 'iceBlock' ? best : best.k === 'skate' || best.k === 'cloud' ? best : null; return best;
}
// a move that something nearby is waiting for comes first
function want(g, h, k) { for (const d of g.near.parts) { const p = g.s.parts[d.id], on = d.on ? d.on[p.st] : null; const t = on || (d.k === 'ledge' && p.st === 'bare' ? { upYouGo: 1 } : null); if (t && t[k] && Math.hypot(d.x - h.x, d.z - h.z) < 12) return 1; } if (g.fighting()) return k === 'cloud' ? .1 : .3; return 0; }
export function together(g, h) {
  const o = offer(g, h); if (!o) return false; const p = g.s.heroes[o.who], s = g.s, k = o.k; s.cdT[k] = T.together.cooldown; if (k === 'iceBlock' && !g.fighting()) s.cdT[k] = 1.2; s.count.together++; if (s.fight) s.fight.combos++; const player = g.isPlayer(h.id);
  // the other one runs to you: near enough is near enough
  const side = Math.cos(h.face), sz = -Math.sin(h.face); if (dist(p, h) > 1.6 && !g.isPlayer(p.id)) { p.x = h.x - side * .9; p.z = h.z - sz * .9; p.y = h.y; } p.face = h.face; p.act = { k: 'pair', t: 0, d: .55, slow: 0 }; h.act = { k: 'pair', t: 0, d: .5, slow: 0, m: k };
  const f = nearFoe(g, h, 14); if (f && k !== 'iceBlock') h.face = p.face = yawTo(h.x, h.z, f.x, f.z); const fx = Math.sin(h.face), fz = Math.cos(h.face); g.ev('together', { k, a: h.id, b: p.id, x: h.x, y: h.y, z: h.z, face: h.face }); if (player && g.fighting()) g.magic(T.royalMagic.together);
  if (k === 'iceBlock') { if (f) h.face = yawTo(h.x, h.z, f.x, f.z); const X = Math.sin(h.face), Z = Math.cos(h.face); const ib = s.blocks.filter((b) => b.k === 'ice' && !b.stuck); if (ib.length > 3) s.blocks.splice(s.blocks.indexOf(ib[0]), 1); s.blocks.push({ id: ++s.nextId, k: 'ice', x: h.x + X * 1.7, y: h.y + .05, z: h.z + Z * 1.7, vx: X * 11, vy: 0, vz: Z * 11, r: g.fighting() ? .62 : .85, h: 1.2, w: 3, life: g.fighting() ? 9 : 90, by: h.id, dmg: G.iceBlock.damage, hit: [] }); }
  if (k === 'upYouGo') { const l = g.near.parts.find((d) => d.k === 'ledge' && s.parts[d.id].st === 'bare' && Math.hypot(d.x - h.x, d.z - h.z) < 11); const j = s.heroes.joshua; if (l) { j.x = l.tx; j.y = l.ty; j.z = l.tz; j.safe = { x: l.tx, y: l.ty, z: l.tz }; j.vy = 0; j.act = null; setPart(g, l.id, 'roped', h.id); g.ev('thrown', { id: 'joshua', x: l.tx, y: l.ty, z: l.tz }); } else if (f) { j.x = f.x - fx * 1.2; j.z = f.z - fz * 1.2; j.y = f.y; j.invuln = .8; hurtFoe(g, f, G.upYouGo.damage, k, h.id, 'spinning'); areaHit(g, f, 2.5, 12, k, h.id); } }
  if (k === 'comet') { for (let d = 1; d <= G.comet.length; d += 1.2) touch(g, 'comet', { x: h.x + fx * d, y: h.y, z: h.z + fz * d }, 1.2, h.id); for (const q of [...s.foes]) if (!q.gone && !q.hidden) { const dx = q.x - h.x, dz = q.z - h.z, u = dx * fx + dz * fz, v = Math.abs(dx * fz - dz * fx); if (u > 0 && u < G.comet.length && v < 1.6 + q.r) hurtFoe(g, q, G.comet.damage, k, h.id, 'burning'); } s.lines.push({ k, x: h.x, y: h.y, z: h.z, face: h.face, len: G.comet.length, life: 1 }); }
  if (k === 'cloud') { s.clouds.push({ x: h.x, y: h.y, z: h.z, r: G.cloud.radius, life: G.cloud.life }); areaHit(g, h, G.cloud.radius, G.cloud.damage, k, h.id); touch(g, 'cloud', h, 2.5, h.id); }
  if (k === 'forge') { touch(g, 'forge', { x: h.x + fx * 1.5, y: h.y, z: h.z + fz * 1.5 }, 2, h.id); if (f && dist(f, h) < 5) { f.soft = s.t + 99; f.block = 0; hurtFoe(g, f, G.forge.damage, k, h.id, 'burning'); } }
  if (k === 'skate') { for (const q of [...s.foes]) if (!q.gone && !q.hidden && dist(q, h) < 9) { hurtFoe(g, q, G.skate.damage, k, h.id, 'chilled'); if (!q.big) { q.x += (h.x - q.x) * .55; q.z += (h.z - q.z) * .55; } } touch(g, 'skate', h, 5, h.id); }
  return true;
}
const nearFoe = (g, h, r) => { let b = null, bd = r; for (const f of g.s.foes) if (!f.gone && !f.hidden) { const d = dist(f, h); if (d < bd) { bd = d; b = f; } } return b; };
export function allTogether(g, h) {
  const s = g.s; if (!s.known.includes('allTogether') || s.magic < T.royalMagic.full) return false; s.magic = 0; s.royal = T.royalMagic.time; let i = 0; for (const o of g.heroes) { if (o.caught) { o.caught = 0; o.vigor = T.heroes[o.id].vigor; } if (o !== h) { const a = h.face + 1.57 * ++i; o.x = h.x + Math.sin(a) * 1.1; o.z = h.z + Math.cos(a) * 1.1; o.y = h.y; o.face = a; } o.invuln = 2; o.act = { k: 'pair', t: 0, d: .8, slow: 0, m: 'allTogether' }; }
  g.ev('allTogether', { x: h.x, y: h.y, z: h.z }); for (const f of s.foes) if (!f.gone && !f.hidden && !f.cracked && dist(f, h) < T.royalMagic.radius) { if (f.big) f.shell -= 90; else crack(g, f, 'all'); } return true;
}
export { HEROES };
