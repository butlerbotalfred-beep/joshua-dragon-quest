// What the family has chosen: the Keeper's lessons (one of two for each hero after each guardian) and the keepsakes they wear.
// g.has('mend') asks whether somebody has it. Every number is in data/lessons.json and data/keepsakes.json.
import { T, HEROES } from './tune.js';
import { lessons as BOOK, keepsakes as CHEST } from '../../data/all.js';
import { dist, yawTo } from '../core/math.js';
import { FOUND } from './parts.js';
import { groundAt } from './world.js';
import { hurtFoe, shatter, areaHit } from './combat.js';
export const LESSONS = BOOK.lessons, B = BOOK.values, KEEPSAKES = CHEST.keepsakes;
export const E = Object.fromEntries(KEEPSAKES.map((k) => [k.id, k.effect]));
const AFTER = [...new Set(LESSONS.map((l) => l.after))];

// ---- choosing
// s.lessons is { '1.7': { joshua: 'mend', ... } }, s.worn is { joshua: ['wolfcord'], ... }
export const lessonsAfter = (id) => LESSONS.filter((l) => l.after === id);
export const suggested = (after) => Object.fromEntries(lessonsAfter(after).map((l) => [l.hero, l.suggest]));
export const lessonPlaces = (done) => AFTER.filter((id) => done.includes(id));
// what a family has learned that has played as far as this chapter and took the Keeper's advice each time
export const taughtBy = (id, order) => Object.fromEntries(lessonPlaces(order.slice(0, Math.max(0, order.indexOf(id)))).map((a) => [a, suggested(a)]));
export const slotsFor = (done) => (done.some((id) => parseFloat(id) >= 3.7) ? 2 : 1);
// what has been found, for one hero or for all: `found` holds 'chapter/part': 'treasure'
export const ownedOf = (found, hero) => KEEPSAKES.filter((k) => (!hero || k.hero === hero) && found[k.in + '/' + k.id]);
// puts one on, or takes it off again; with every place taken the one worn longest makes room
export function wear(worn, id, slots) { const k = KEEPSAKES.find((q) => q.id === id), now = worn[k.hero] || []; worn[k.hero] = now.includes(id) ? now.filter((q) => q !== id) : [...now, id].slice(-slots); return worn; }
export function fit(g) { const own = new Set(); for (const a of Object.values(g.s.lessons || {})) for (const id of Object.values(a)) own.add(id); for (const a of Object.values(g.s.worn || {})) for (const id of a) own.add(id); g.boons = own; }

// ---- small helpers
const live = (g, at, r) => g.s.foes.filter((f) => !f.gone && !f.hidden && dist(f, at) < r + f.r && Math.abs(f.y - at.y) < 3);
const shove = (f, x, z, v) => { if (f.big || f.boss || f.own) return; const a = yawTo(x, z, f.x, f.z); f.vx += Math.sin(a) * v; f.vz += Math.cos(a) * v; f.slideUntil = f.slideUntil || 0; };
const still = (f, sec) => { if (!f.boss && !f.own) f.held = Math.max(f.held || 0, f.big ? sec * .4 : sec); };
export function decoy(g, h, k, life, v = 0) { const s = g.s; (s.decoys || (s.decoys = [])).push({ k, id: 'decoy', lure: 1, x: h.x, y: h.y, z: h.z, h: h.h, r: h.r, face: h.face, vx: Math.sin(h.face) * v, vz: Math.cos(h.face) * v, who: h.id, life }); g.ev('boon', { b: 'decoy', k, id: h.id, x: h.x, y: h.y, z: h.z, life }); }
// a foe near somebody who is not there goes for that one
export function lure(g, f) { const L = g.s.decoys; if (!L || !L.length || f.boss) return null; let b = null, bd = 10; for (const d of L) { const e = dist(d, f); if (e < bd) { bd = e; b = d; } } return b; }
export function sendBack(g, o, h) { const src = g.s.foes.find((f) => f.id === o.src && !f.gone), v = Math.hypot(o.vx, o.vz) * 1.3, a = src ? yawTo(o.x, o.z, src.x, src.z) : h.face; o.by = h.id; o.vx = Math.sin(a) * v; o.vz = Math.cos(a) * v; o.vy = 0; o.y = Math.max(o.y, h.y + .7); if (src) o.y = Math.max(o.y, src.y + .4); o.dmg = (o.dmg || 6) * 1.6; o.hit = []; o.life = 2; g.ev('boon', { b: 'sentback', id: h.id, x: o.x, y: o.y, z: o.z }); }

// ---- where the rules ask
export const lightsOf = (g, h) => (h.id === 'joshua' && g.has('fifthcut') ? (FIVE = FIVE || [...T.strikes.joshua.light, B.fifthDamage]) : T.strikes[h.id].light); let FIVE = null;
// the last cut of a chain
export function lastCut(g, h, i, hit) { if (h.id !== 'joshua') return; if (i === 4) for (const f of hit) if (!f.gone && !f.big && !f.boss && !f.own) { f.vy = 9; f.on = false; still(f, 1.1); g.ev('boon', { b: 'flung', id: f.id, x: f.x, y: f.y, z: f.z }); }
  if (i === 3 && g.has('pullthread')) { const r = B.threadRadius; g.touchNear('strike', h, r - 1.5); for (const o of g.heroes) if (o.still > 0 && dist(o, h) < r) o.still = 0; for (const f of live(g, h, r)) if (f.kind && !hit.includes(f)) hurtFoe(g, f, 7, 'thread', h.id); g.ev('boon', { b: 'threads', x: h.x, y: h.y, z: h.z, r }); } }
export function damage(g, f, dmg, kind, by) {
  const s = g.s, h = s.heroes[by]; if (!h) return dmg;
  if (by === 'joshua' && kind === 'strike' && g.has('drum') && onBeat(s)) { dmg *= E.drum.bonus; g.ev('boon', { b: 'onbeat', id: f.id, x: f.x, y: f.y, z: f.z }); }
  if (by === 'joshua' && s.fight && !s.fight.first && /strike|heavy|dash/.test(kind)) { s.fight.first = 1; if (g.has('firstcrack')) dmg = f.big || f.boss ? dmg * 3 : Math.max(dmg, f.shell); }
  if (by === 'daniel' && g.has('papercrown') && g.heroes.every((o) => o === h || o.caught)) dmg *= E.papercrown.damage;
  return dmg;
}
export const BEAT = .6; export const onBeat = (s) => { const q = s.t % BEAT; return Math.min(q, BEAT - q) < E.drum.near; };
export const markLife = (g, mark, by, life) => (mark === 'chilled' && by === 'vanessa' && g.has('deepfrost') ? Math.max(life, B.chillLife) : mark === 'burning' && by === 'daniel' && g.has('coal') ? life * E.coal.burnLife : life);
// a new mark on a foe
export function marked(g, f, mark, by) { if (mark === 'burning' && by === 'daniel' && g.has('panic') && !f.big && !f.boss && !f.own && !f.cracked && !(f.calmAt > g.s.t)) { f.panic = g.s.t + B.panic; f.calmAt = g.s.t + B.panic + 4; g.ev('boon', { b: 'panic', id: f.id }); } }
export function reacted(g, f, first, mark, by) { if (g.has('twicemarked') && !f.gone && (by === 'daniel' && mark === 'burning' || first.by === 'daniel' && first.k === 'burning') && !first.again) { f.mark = { k: 'burning', by: 'daniel', until: g.s.t + 3, again: 1 }; g.ev('mark', { id: f.id, k: 'burning', by: 'daniel' }); } }
export function shattered(g, f, by) { if (by !== 'joshua' || !g.has('wolfcord')) return; const s = g.s, w = E.wolfcord; s.streak = (s.streak || 0) + 1; if (s.streak < w.streak || s.cdT.wolfcord > 0) return; s.streak = 0; s.cdT.wolfcord = w.cooldown; for (const q of s.foes) if (!q.gone && !q.hidden) still(q, w.stun); const l = s.heroes.joshua; g.ev('boon', { b: 'wolfhowl', x: l.x, y: l.y, z: l.z }); }
// dashing through somebody
export function dashed(g, h, f) { if (g.has('mend')) { h.vigor = Math.min(T.heroes.joshua.vigor, h.vigor + B.mend); g.ev('boon', { b: 'mendself', id: h.id }); } if (f.cracked && f.cracked.by !== 'joshua' && g.has('fork')) { const l = live(g, f, E.fork.chain).filter((q) => q !== f && q.cracked && q.cracked.by !== 'joshua'); if (l.length) g.ev('boon', { b: 'ringing', x: f.x, y: f.y, z: f.z, to: l.map((q) => q.id) }); for (const q of l) shatter(g, q, 'joshua', true); } }
export function slammed(g, h) { if (!g.has('pullslam')) return; for (const f of live(g, h, T.gifts.slam.radius + 1.5)) if (!f.big && !f.boss && !f.own) { const d = dist(f, h), k = Math.min(B.slamPull, Math.max(0, d - 1.4)); f.x -= (f.x - h.x) / (d || 1) * k; f.z -= (f.z - h.z) / (d || 1) * k; } }
export function perfect(g, h, from) { const s = g.s; if (h.id === 'joshua') { const long = g.has('longslow'); for (const f of live(g, h, 9)) if (!f.boss) { f.slowUntil = Math.max(f.slowUntil || 0, s.t + B.slow[long ? 1 : 0]); f.slowBy = B.slowBy; } if (long) g.ev('boon', { b: 'slowtime', id: h.id, x: h.x, y: h.y, z: h.z, life: B.slow[1] }); if (g.has('marble')) decoy(g, h, 'marble', E.marble.decoy, 3.2); if (g.has('leavedecoy')) decoy(g, h, 'self', B.decoy); }
  if (h.id === 'michael' && g.has('brake') && from && from.st) { from.st = 'rest'; from.t = from.big ? -1 : -3; for (const f of live(g, from, E.brake.stagger)) if (f !== from && !f.boss) { f.st = 'rest'; f.t = -1; g.ev('mark', { id: f.id, k: 'staggered', by: 'michael' }); } g.ev('boon', { b: 'brake', x: from.x, y: from.y, z: from.z }); } }
export function glided(g, h) { if (h.id !== 'vanessa') return; if (g.has('icedouble')) decoy(g, h, 'ice', B.iceDouble); if (g.has('icepatch')) { (g.s.patches || (g.s.patches = [])).push({ k: 'ice', x: h.x, y: h.y, z: h.z, r: B.patch[0], life: B.patch[1], hit: [] }); g.ev('boon', { b: 'patch', x: h.x, y: h.y, z: h.z }); } }
export function sparked(g, o) { if (!g.has('embers')) return; const s = g.s, y = groundAt(g.world, s, o.x, o.z, o.y + .5).y; if (o.y - y > 3) return; (s.patches || (s.patches = [])).push({ k: 'embers', x: o.x, y, z: o.z, r: B.embers[0], life: B.embers[1], hit: [] }); if (s.patches.length > 8) s.patches.shift(); g.ev('boon', { b: 'patch', k: 'embers', x: o.x, y, z: o.z }); }
export function frosted(g) { const s = g.s; if (s.cdT.ward > 0) return; const one = g.has('wardone'); if (!one && !g.has('wardall')) return; s.cdT.ward = B.wardEvery; if (one) s.ward = 1; else for (const h of g.heroes) h.ward = B.wardAll; g.ev('boon', { b: 'ward', all: one ? 0 : 1 }); }
export function landed(g, b) { const s = g.s; if (!b.thrown) return; const at = { x: b.x, y: b.y, z: b.z }; b.thrown = ''; if (g.has('burstthrow')) { areaHit(g, at, B.burst[0], B.burst[1], 'throw', 'michael', 'staggered'); g.ev('boon', { b: 'burst', ...at }); } if (g.has('apron')) { for (const f of live(g, at, E.apron.radius)) if (!f.boss && !f.own) { f.st = 'rest'; f.t = -E.apron.blind + 1; f.tgt = ''; } g.ev('boon', { b: 'flour', ...at }); } }
// ice that crosses ice sounds
export function crossed(g, a, x, z, y) { if (a.chord || !g.has('thumbharp')) return; if (!g.s.ice.some((q) => q.o !== a.n && Math.hypot(q.x - x, q.z - z) < .9)) return; a.chord = 1; const w = E.thumbharp; for (const h of g.heroes) if (!h.caught && Math.hypot(h.x - x, h.z - z) < w.radius) h.vigor = Math.min(T.heroes[h.id].vigor, h.vigor + w.heal); g.ev('boon', { b: 'chord', x, y, z, r: w.radius }); }
// a foe that is on fire, picked up and thrown (the smith's glove)
export function scoop(g, h) { if (!g.has('glove')) return false; const f = live(g, h, 2.2).find((q) => q.mark && q.mark.k === 'burning' && !q.big && !q.boss && !q.own && !q.cracked); if (!f) return false; const w = T.gifts.lift; f.x = h.x + Math.sin(h.face) * 1.1; f.z = h.z + Math.cos(h.face) * 1.1; f.y = h.y + 1.2; f.vx = Math.sin(h.face) * w.throw; f.vz = Math.cos(h.face) * w.throw; f.vy = 5; f.on = false; f.slideUntil = g.s.t + .9; f.flying = g.s.t + .9; f.st = 'rest'; f.t = -1; g.ev('throw', { id: h.id }); hurtFoe(g, f, w.damage * E.glove.damage * .6, 'throw', h.id); return true; }
// somebody is about to be hurt: what is left of it
export function shield(g, h, dmg) { const s = g.s; if (s.ward) { s.ward = 0; g.ev('boon', { b: 'warded', id: h.id }); return 0; } if (h.ward > 0) { const k = Math.min(h.ward, dmg); h.ward -= k; g.ev('boon', { b: 'warded', id: h.id }); return dmg - k; } return dmg; }
export const firm = (g, h) => h.id === 'michael' && (g.has('unmoved') || h.carry && g.has('weight'));
// somebody has been hurt; true if they are not to be caught by it
export function hurt(g, h) {
  const s = g.s, f = s.fight; if (h.id === 'joshua') s.streak = 0; if (h.id === 'michael' && g.has('heave')) { for (const q of live(g, h, B.heave[0])) shove(q, h.x, h.z, B.heave[1]); g.ev('boon', { b: 'heave', x: h.x, y: h.y, z: h.z }); }
  const m = s.heroes.michael; if (h.vigor < T.heroes[h.id].vigor * .25 && f && g.has('flask') && !m.caught && m !== h && dist(m, h) < E.flask.radius && !(f.drinks || (f.drinks = [])).includes(h.id)) { f.drinks.push(h.id); h.vigor = Math.max(0, h.vigor) + E.flask.heal; g.ev('boon', { b: 'drink', id: h.id }); return true; }
  if (h.vigor > 0) return true;
  if (h.id === 'vanessa' && f && !f.thimble && g.has('thimble')) { f.thimble = 1; h.vigor = 1; g.ev('boon', { b: 'ting', id: h.id }); return true; }
  if (h.warm > s.t || h.id === 'michael' && h.carry && g.has('weight')) { h.vigor = 1; return true; }
  return false;
}
export function freed(g, c, h) { if (h.id === 'vanessa' && g.has('mitten')) { c.warm = g.s.t + E.mitten.warm; g.ev('boon', { b: 'warm', id: c.id }); } }
// "With me", with the brass whistle: a ring around her, shields up
export function whistle(g, h) { const s = g.s; if (h.id !== 'vanessa' || !g.has('whistle') || !g.fighting() || s.cdT.whistle > 0) return false; s.cdT.whistle = E.whistle.cooldown; let i = 0; for (const o of g.heroes) { if (o === h || o.caught || g.isPlayer(o.id)) continue; const a = h.face + 2.094 * ++i, x = h.x + Math.sin(a) * 1.5, z = h.z + Math.cos(a) * 1.5, y = groundAt(g.world, s, x, z, h.y + .8).y; if (Math.abs(y - h.y) < 1) { o.x = x; o.y = y; o.z = z; } o.face = a; o.act = null; o.vx = o.vz = 0; } for (const o of g.heroes) if (!o.caught) o.invuln = Math.max(o.invuln, E.whistle.guard); g.ev('boon', { b: 'whistle', id: h.id, x: h.x, y: h.y, z: h.z }); return true; }
export function thrownIn(g, f, h) { if (!g.has('ropeknot')) return; const w = E.ropeknot; for (const q of live(g, f, w.radius)) { if (q.big || q.boss || q.own) continue; const o = g.heroes.filter((p) => p.id !== 'joshua' && !p.caught).sort((a, b) => dist(a, q) - dist(b, q))[0]; if (o) { const a = yawTo(q.x, q.z, o.x, o.z); q.vx += Math.sin(a) * 9; q.vz += Math.cos(a) * 9; q.slideUntil = g.s.t + .5; } } g.ev('boon', { b: 'windring', x: f.x, y: f.y, z: f.z, r: w.radius }); }

// ---- sixty times a second
export function stepBoons(g, dt) {
  const s = g.s, has = g.boons; if (s.decoys && s.decoys.length) { for (const d of s.decoys) { d.life -= dt; d.x += d.vx * dt; d.z += d.vz * dt; d.vx *= 1 - .6 * dt; d.vz *= 1 - .6 * dt; if (d.k === 'marble') d.y = groundAt(g.world, s, d.x, d.z, d.y + .6).y; if (d.k === 'ice') for (const f of live(g, d, .6)) if (!f.boss && !(f.slowUntil > s.t)) hurtFoe(g, f, 2, 'frost', 'vanessa', 'chilled'); } if (s.decoys.some((d) => d.life <= 0)) s.decoys = s.decoys.filter((d) => d.life > 0); }
  if (s.patches && s.patches.length) { for (const p of s.patches) { p.life -= dt; for (const f of live(g, p, p.r - .3)) { if (f.boss || p.hit.includes(f.id)) continue; p.hit.push(f.id); if (p.k === 'ice') { still(f, .9); g.ev('boon', { b: 'slipped', id: f.id, x: f.x, y: f.y, z: f.z }); } else hurtFoe(g, f, B.embers[2], 'spark', 'daniel', 'burning'); } } if (s.patches.some((p) => p.life <= 0)) s.patches = s.patches.filter((p) => p.life > 0); }
  if (!has.size) return; const H = s.heroes;
  for (const o of s.suns) { if (o.own !== 1) continue; if (o.v) { o.x += o.vx * dt; o.z += o.vz * dt; o.v -= dt; const f = live(g, o, .7)[0]; if (f || o.v <= 0) { o.v = 0; areaHit(g, { x: o.x, y: o.y - 1, z: o.z }, T.gifts.littleSun.radius * o.k, T.gifts.littleSun.damage * o.k, 'littleSun', 'daniel', 'burning'); g.ev('sun', { id: 'daniel', x: o.x, y: o.y, z: o.z, k: o.k }); } } else if (has.has('sunfollows') && !H.daniel.caught) { const d = H.daniel, x = d.x - Math.sin(d.face) * .9, z = d.z - Math.cos(d.face) * .9, k = Math.min(1, 3 * dt); o.x += (x - o.x) * k; o.z += (z - o.z) * k; o.y += (d.y + 1.9 - o.y) * k; } if (has.has('sunheals')) for (const h of g.heroes) if (!h.caught && dist(h, o) < Math.min(6, o.r)) h.vigor = Math.min(T.heroes[h.id].vigor, h.vigor + B.sunHeal * dt); }
  if (has.has('ribbon') && H.joshua.act && H.joshua.act.k === 'dash') { const c = g.heroes.find((o) => o.caught && !o.taken && dist(o, H.joshua) < 1.6); if (c) g.free(c, H.joshua); }
  if (has.has('fireflies') && !H.daniel.caught) { const w = E.fireflies, F = s.flies || (s.flies = [0, 0, 0]); for (let i = 0; i < 3; i++) { if (F[i] > 0) { F[i] -= dt; continue; } const f = live(g, H.daniel, 3.4).find((q) => !q.cracked && !q.noHit); if (f) { F[i] = w.back; g.ev('boon', { b: 'firefly', x: H.daniel.x, y: H.daniel.y + 1, z: H.daniel.z, tx: f.x, ty: f.y + f.h * .6, tz: f.z }); hurtFoe(g, f, w.damage, 'firefly', 'daniel'); break; } } }
  if (has.has('musicbox') && !H.vanessa.caught) { const h = H.vanessa, w = E.musicbox; h.quiet = Math.hypot(h.vx, h.vz) < .3 && !h.act ? (h.quiet || 0) + dt : 0; if (h.quiet > w.time && g.fighting()) { if (h.quiet - dt <= w.time) g.ev('boon', { b: 'musicbox', x: h.x, y: h.y, z: h.z, r: w.radius }); for (const f of live(g, h, w.radius)) if (!f.boss) { f.slowUntil = s.t + .3; f.slowBy = w.slow; } } }
  if (has.has('drum') && g.fighting() && s.t % BEAT < dt) g.ev('boon', { b: 'drumbeat', x: H.joshua.x, y: H.joshua.y, z: H.joshua.z, id: 'joshua' });
  if (has.has('spectacles') && !H.daniel.caught && g.fighting()) for (const f of live(g, H.daniel, 14)) { const d = H.daniel, a = Math.abs(((Math.atan2(f.x - d.x, f.z - d.z) - d.face + 9.42477) % 6.28318) - 3.14159); if (a < .5) f.seen = (f.seen || 0) + dt; }
  if (has.has('cricket') && s.n % 6 === 0 && !g.fighting() && !s.scene) { s.chirp = (s.chirp || 0) - .1; if (s.chirp <= 0) { let b = E.cricket.radius; for (const p of g.near.parts) if (FOUND[p.k] && s.parts[p.id].st !== FOUND[p.k]) b = Math.min(b, dist(p, H.daniel) + Math.abs(p.y - H.daniel.y) * .5); if (b < E.cricket.radius) { s.chirp = .35 + b * .17; g.ev('boon', { b: 'cricket', x: H.daniel.x, y: H.daniel.y + .8, z: H.daniel.z }); } } }
}
export { HEROES };
