// What a pair of hands on a controller does to a hero. The family's own minds press the same buttons.
import { T, dv, giftOf, dragonOf, HEROES } from './tune.js';
import { clamp, turn, yawTo, dist } from '../core/math.js';
import { moveBody, noteSafe } from './bodies.js';
import { touch, setPart, onTable, KINDS } from './parts.js';
import { hurtFoe, areaHit, shoot } from './combat.js';
import { together, allTogether } from './together.js';
import { groundAt } from './world.js';
import * as own from './boons.js';

export const blank = () => ({ mx: 0, mz: 0, a: 0, b: 0, x: 0, y: 0, rb: 0, lb: 0, rt: 0, lt: 0, pick: '' });
export function makeHero(id, at) { const t = T.heroes[id]; return { id, x: at.x, y: at.y, z: at.z, vx: 0, vy: 0, vz: 0, r: t.radius, h: t.height, face: at.yaw || 0, on: true, vigor: t.vigor, caught: 0, act: null, cd: {}, held: { a: 0, b: 0, x: 0, y: 0, rb: 0, rt: 0 }, was: {}, coyote: 0, buf: 0, run: 0, glide: false, safe: { x: at.x, y: at.y, z: at.z }, invuln: 0, still: 0, carry: 0, surf: 'earth', wet: -9, ai: {}, calm: 0, chain: 0 }; }
export const knows = (g, move) => g.s.known.includes(move);

export function stepHero(g, h, inp, dt) {
  const t = T.heroes[h.id], s = g.s, player = g.isPlayer(h.id);
  for (const k in h.cd) if (h.cd[k] > 0) h.cd[k] -= dt; if (h.invuln > 0) h.invuln -= dt; if (h.still > 0) h.still -= dt; if (h.swift > 0) h.swift -= dt; h.calm += dt;
  if (h.caught) { h.sx = inp.mx; h.sz = inp.mz; h.vx = h.vz = 0; h.act = null; h.held = { a: 0, b: 0, x: 0, y: 0, rb: 0, rt: 0 }; h.was = {}; if (!h.taken) moveBody(g, h, dt); return; }
  const back = dv(s, 'vigorBack'); if (h.calm > 4 && back && h.vigor < t.vigor) h.vigor = Math.min(t.vigor, h.vigor + back * dt);
  // presses and holds
  const press = {}, let_ = {}, held = h.held; for (const k of ['a', 'b', 'x', 'y', 'rb', 'rt']) { press[k] = !!inp[k] && !h.was[k]; let_[k] = !inp[k] && h.was[k] ? held[k] : 0; held[k] = inp[k] ? held[k] + dt : 0; h.was[k] = inp[k] ? 1 : 0; }
  h.sx = inp.mx; h.sz = inp.mz; if (h.ride === 2) { h.presses = press; return; }   // carried along: the ride reads the hands itself
  let mx = inp.mx, mz = inp.mz, m = Math.hypot(mx, mz), stroll = 1; if (m > 1) { mx /= m; mz /= m; }
  const acting = s.scene && s.scene.lock, locked = acting || h.still > 0, early = locked && !acting && press.a; if (locked) { mx = mz = m = 0; for (const k in press) press[k] = false; const q = s.scene && s.scene.marks && s.scene.marks[h.id]; if (q) { const dx = q[0] - h.x, dz = q[1] - h.z, d = Math.hypot(dx, dz); if (d > .18 && s.scene.t - (s.scene.moved || 0) < 4.5) { m = Math.min(1, d * 1.4 + .25); mx = dx / d * m; mz = dz / d * m; stroll = .42; } else h.face = turn(h.face, q[2], 4 * dt); } }
  if (!locked) { if (player && press.x && (s.simple > 0 || s.simple !== -1 && dv(s, 'simpleControls'))) simple(g, h, press); buttons(g, h, press, held, let_, inp, mx, mz, dt); }
  // moving
  const a = h.act, slow = a ? (a.slow ?? .25) : h.carry ? T.gifts.lift.carrySpeed / t.run : s.hold && s.hold.on ? .62 : stroll; let top = t.run * slow * (g.speedOf ? g.speedOf(h) : 1);
  if (h.run > 0) { h.run -= dt; top = T.gifts.windRun.speed; if (g.has('flatrun')) for (const f of g.s.foes) if (!f.gone && !f.hidden && !(h.ran = h.ran || []).includes(f.id) && dist(f, h) < f.r + h.r + .4 && Math.abs(f.y - h.y) < 2) { h.ran.push(f.id); hurtFoe(g, f, own.B.runDamage, 'heavy', h.id, 'staggered'); if (!f.gone && !f.big && !f.boss) f.held = Math.max(f.held || 0, 1.3); } if (m < .2) { mx = Math.sin(h.face); mz = Math.cos(h.face); } g.touchNear('windRun', h, .6); if (h.run <= 0) { h.run = 0; h.vy = 0; } }
  const cm = h.id === 'joshua' && s.comet; if (cm) { top = T.together.comet.speed * (h.mire || 1); if (m < .2 && g.fighting() && !s.boss) { mx = Math.sin(h.face); mz = Math.cos(h.face); } }
  if (a && a.push) { h.vx = a.push[0]; h.vz = a.push[1]; }
  else { const acc = t.accel * (h.on ? (h.surf === 'ice' ? .35 : 1) : .55) * dt, tx = mx * top, tz = mz * top, dx = tx - h.vx, dz = tz - h.vz, l = Math.hypot(dx, dz); if (l <= acc) { h.vx = tx; h.vz = tz; } else { h.vx += dx / l * acc; h.vz += dz / l * acc; } }
  if (m > .12 && !(a && a.aim !== undefined)) h.face = turn(h.face, Math.atan2(mx, mz), 13 * dt);
  // jumping, with a little kindness at the edges
  h.coyote = h.on ? T.world.coyote : h.coyote - dt; h.buf = early ? h.still + T.world.jumpBuffer : press.a ? T.world.jumpBuffer : h.buf - dt;   // a jump pressed while getting up is not lost
  const canHop = !h.carry && !(a && a.root);
  if (h.buf > 0 && h.coyote > 0 && canHop && !locked) { h.vy = t.jump; h.on = false; h.coyote = 0; h.buf = 0; g.ev('jump', { id: h.id }); h.hop = 1; }
  if (!inp.a && h.vy > 3 && h.hop) { h.vy *= .55; h.hop = 0; }
  h.glide = !!(inp.a && !h.on && h.vy < 0 && knows(g, 'gale') && (h.glideT = (h.glideT || 0) + dt) < T.dragons.gale.glide && !h.run); if (h.on) h.glideT = 0;
  if (player || h.ai.hop) autoHop(g, h, mx, mz, m);
  if (a) act(g, h, a, dt);
  moveBody(g, h, dt, { grow: player && dv(s, 'jumpHelp') !== 'none' ? .22 : .12 });
  climb(g, h, mx, mz, dt); noteSafe(g, h, dt); touch(g, 'reach', h, 0, h.id);
  if (h.carry) { const b = s.blocks.find((q) => q.id === h.carry); if (b) { b.x = h.x + Math.sin(h.face) * .7; b.z = h.z + Math.cos(h.face) * .7; b.y = h.y + h.h * .72; } else h.carry = 0; }
}
// ledges up to the waist are climbed without asking; on Easy small gaps are hopped too
function autoHop(g, h, mx, mz, m) {
  if (m < .4 || !h.on || h.act) return; const l = m || 1, ux = mx / l, uz = mz / l, f = groundAt(g.world, g.s, h.x + ux * (h.r + .35), h.z + uz * (h.r + .35), h.y + 1.25), up = f.y - h.y; const solidUp = up > T.world.stepUp && up < 1.15 && (f.solid || h.hitWall);
  if (solidUp && h.hitWall) { h.vy = Math.sqrt(2 * T.world.gravity * (up + .28)); h.on = false; h.hop = 0; g.ev('climbup', { id: h.id }); return; }
  if (g.dv('jumpHelp') === 'ledge magnet and auto-hop' || h.ai.hop) { if (h.y - f.y > .8) for (const e of [1.6, 2.4, 3.1]) { const q = groundAt(g.world, g.s, h.x + ux * e, h.z + uz * e, h.y + .9); if (Math.abs(q.y - h.y) < .9) { h.vy = T.heroes[h.id].jump * .86; h.on = false; h.hop = 0; break; } } }
}
// ladders, ropes and vines: walking into one goes up
function climb(g, h, mx, mz, dt) { for (const v of g.world.volumes) { if (v.k !== 'climb' || (v.when && !v.when.slice(1).includes(g.s.parts[v.when[0]].st))) continue; if (Math.abs(h.x - v.x) > v.r || Math.abs(h.z - v.z) > v.r || h.y > v.top + .3 || h.y < v.y - .6 || v.free && h.over > g.s.t) continue; const into = mx * Math.sin(v.yaw) + mz * Math.cos(v.yaw); if (into < .2) { if (into < -.3 && !h.on) h.vy = -3; continue; } h.climbing = .15; h.vy = 4.2; h.on = false; if (v.free) { const u = (h.x - v.x) * Math.sin(v.yaw) + (h.z - v.z) * Math.cos(v.yaw); if (u > .1) { h.x -= Math.sin(v.yaw) * (u - .1); h.z -= Math.cos(v.yaw) * (u - .1); } } if (h.y > v.top - .15) { h.y = v.top + .06; h.vx = Math.sin(v.yaw) * 4; h.vz = Math.cos(v.yaw) * 4; h.x += Math.sin(v.yaw) * .35; h.z += Math.cos(v.yaw) * .35; h.vy = 0; if (v.free) { h.vy = 3.8; h.over = g.s.t + .5; } } } if (h.climbing > 0) h.climbing -= dt; }

// Simple controls: X does the sensible thing
function simple(g, h, press) { const f = nearestFoe(g, h, 6), tap = giftOf[h.id][0]; if (f) { if (f.block && !f.cracked && !h.act && !(h.cd[tap] > 0) && knows(g, tap) && (h.x - f.x) ** 2 + (h.z - f.z) ** 2 < 6.3) { h.face = yawTo(h.x, h.z, f.x, f.z); press.x = false; gift(g, h, tap); } return; } const u = g.usable(h); if (u) { press.x = false; press.rb = true; return; } for (const d of g.near.parts) { const p = g.s.parts[d.id], t = onTable(d, p.st); if (!t || (d.x + p.ox - h.x) ** 2 + (d.z + p.oz - h.z) ** 2 > 49) continue; const k = giftOf[h.id].find((q) => t[q] && knows(g, q)); if (k && !d.off?.(g) && (!d.wise || d.wise(p, k))) { h.face = yawTo(h.x, h.z, d.x + p.ox, d.z + p.oz); press.x = false; if (!h.act) gift(g, h, k); return; } } }

function buttons(g, h, press, held, let_, inp, mx, mz, dt) {
  const s = g.s, G = T.gifts, [tap, hold] = giftOf[h.id], busy = h.act && !h.act.free;
  if (press.rb) { const c = g.heroes.find((o) => o.caught && !o.taken && dist(o, h) < 2.2); if (!c) { if (h.carry) return drop(g, h); const u = g.usable(h); if (u) { use(g, h, u); return; } if (!busy && !(g.def.still && g.def.still(g, h)) && together(g, h)) return; } }
  if (inp.rb) { const c = g.heroes.find((o) => o.caught && !o.taken && dist(o, h) < (h.id === 'joshua' && g.has('runrescue') ? 3.4 : 2.2)); if (c) { const quick = h.id === 'joshua' && g.has('runrescue'); h.hand = (h.hand || 0) + dt; h.act = h.act && h.act.k === 'hand' ? h.act : { k: 'hand', t: 0, d: 9, slow: quick ? .9 : 0, who: c.id }; if (h.hand >= dv(s, 'handTime') * (quick ? own.B.rescue : 1)) { h.hand = 0; h.act = null; free(g, c, h); } return; } } else { h.hand = 0; if (h.act && h.act.k === 'hand') h.act = null; }
  if (s.comet && h.id === 'joshua') return;       // his arms are full of brother
  if (g.def.still && g.def.still(g, h)) return;       // hands are for holding on now, not for anything else
  if (inp.rt && inp.lt && allTogether(g, h)) return;
  if (press.rt) dragonGift(g, h);
  if (h.carry) { if (press.x || press.y) toss(g, h); return; }
  if (press.b && h.cd.dodge <= 0 || press.b && h.cd.dodge === undefined) { if (h.id !== 'michael') { const d = T.heroes[h.id].dodge, m = Math.hypot(mx, mz), ux = m > .2 ? mx / m : -Math.sin(h.face), uz = m > .2 ? mz / m : -Math.cos(h.face); if (h.on) { h.act = { k: 'dodge', t: 0, d: d.time, push: [ux * d.dist / d.time, uz * d.dist / d.time], safe: dv(s, 'dodgeSafe') }; h.cd.dodge = d.time + d.cooldown; g.ev('dodge', { id: h.id }); own.glided(g, h); return; } } }
  if (h.id === 'michael') { if (inp.b && (!h.act || h.act.k === 'brace')) { if (!h.act) { h.act = { k: 'brace', t: 0, d: 99, slow: .3, free: true }; g.ev('brace', { id: h.id }); } } else if (h.act && h.act.k === 'brace') h.act = null; }
  if (busy) { if (!h.act) return; if (press.x) h.act.again = true; if (h.act.k === 'grow') { if (!inp.y) endGrow(g, h); } else if (h.act.k === 'draw' && !inp.y) h.act = null; return; }
  // strikes: tap for the chain, keep holding for the heavy
  if (press.x) { light(g, h); return; }
  if (inp.x && held.x > .3 && !h.act) { heavy(g, h); return; }
  // gifts: tap for the quick form, hold for the strong one, once it has been learned
  const canHold = knows(g, hold); if (press.y && !canHold) return gift(g, h, tap);
  if (canHold) { if (let_.y && let_.y < .24) return gift(g, h, tap); if (inp.y && held.y >= .24 && !h.act && held.y < .24 + 2 * dt) return gift(g, h, hold); }
}
export const nearestFoe = (g, h, r, arc = 4) => { let best = null, bd = r; for (const f of g.s.foes) { if (f.gone || f.hidden) continue; const d = dist(f, h) - f.r; if (d < bd && Math.abs(((Math.atan2(f.x - h.x, f.z - h.z) - h.face + 9.42477) % 6.28318) - 3.14159) < arc) { bd = d; best = f; } } return best; };
const aimAt = (g, h, r) => { const help = g.isPlayer(h.id) ? dv(g.s, 'aimHelp') : 1, f = nearestFoe(g, h, r, .5 + 2.7 * help); if (f) h.face = yawTo(h.x, h.z, f.x, f.z); return f; };

function light(g, h) { const S = T.strikes[h.id], i = h.chainT > g.s.t ? h.chain : 0; const f = aimAt(g, h, S.reach + 1.6), lunge = f && dist(f, h) > S.reach ? 5 : 1.5; h.act = { k: 'light', i, t: 0, d: S.gap + .12, hit: S.gap * .55, aim: 1, push: [Math.sin(h.face) * lunge, Math.cos(h.face) * lunge] }; h.chain = (i + 1) % own.lightsOf(g, h).length; h.chainT = g.s.t + S.gap + .55; g.ev('swing', { id: h.id, i }); }
function heavy(g, h) { const H = T.strikes[h.id].heavy; aimAt(g, h, (H.range || H.reach || H.radius) + 1); h.act = { k: 'heavy', t: 0, d: H.wind + .3, hit: H.wind, slow: .1, aim: 1, root: true }; g.ev('windup', { id: h.id }); }
function gift(g, h, k) {
  if (g.def.noFlame && (k === 'spark' || k === 'littleSun') && g.def.noFlame(g, h)) { h.cd[k] = .6; g.ev('noflame', { id: h.id }); return; }
  if (!knows(g, k) || h.cd[k] > 0) { if (knows(g, k)) g.ev('notyet', { id: h.id, k }); return; } const G = T.gifts[k]; h.cd[k] = G.cooldown || .3; g.ev('gift', { id: h.id, k, x: h.x, y: h.y, z: h.z, face: h.face });
  if (k === 'dash') { const f = aimAt(g, h, G.dist); if (g.has('twice')) { if (h.dash2 > g.s.t) h.dash2 = 0; else { h.dash2 = g.s.t + 1.4; h.cd.dash = G.time + .06; } } h.act = { k, t: 0, d: G.time, push: [Math.sin(h.face) * G.dist / G.time, Math.cos(h.face) * G.dist / G.time], safe: G.time + .1, hits: [] }; if (h.vy < 0) h.vy = 0; }
  else if (k === 'spark') { const f = aimAt(g, h, G.range); h.act = { k, t: 0, d: .3, hit: .12, slow: .5, aim: 1 }; }
  else if (k === 'frost') { aimAt(g, h, G.range); h.act = { k, t: 0, d: .45, hit: .16, slow: .2, aim: 1 }; }
  else if (k === 'slam') h.act = { k, t: 0, d: .7, hit: .32, slow: 0, root: true };
  else if (k === 'windRun') { h.ran = []; h.run = g.has('longrun') ? own.B.runTime : G.time; h.vy = 0; }
  else if (k === 'littleSun') h.act = { k: 'grow', t: 0, d: 6, slow: .45, free: false };
  else if (k === 'icePath') { h.act = { k: 'draw', t: 0, d: G.length / 9, slow: 0, x: h.x, z: h.z, y: h.y, len: 0, dir: h.face, root: true, up: g.has('pathclimb') ? ramp(g, h) : null }; }
  else if (k === 'lift') { if (own.scoop(g, h)) return; const b = liftable(g, h); if (b) { b.held = 1; h.carry = b.id; g.ev('lift', { id: h.id, b: b.id }); } else { h.cd.lift = 0; gift(g, h, 'slam'); } }
}
export const liftable = (g, h) => g.s.blocks.find((b) => b.k !== 'ice' && !b.held && !b.stuck && Math.abs(b.y - h.y) < 1.5 && dist(b, h) < 2.4);
// the first thing ahead that is too high to step on, and how far off: the ice goes up to its top
function ramp(g, h) { const L = T.gifts.icePath.length; for (let d = .8; d < L - 1; d += .2) { const x = h.x + Math.sin(h.face) * d, z = h.z + Math.cos(h.face) * d, y = groundAt(g.world, g.s, x, z, h.y + own.B.pathRise + .2).y, up = y - h.y; if (up > .5 && up <= own.B.pathRise) return d >= up * .95 ? [d, up + .1] : null; } return null; }
function drop(g, h) { const b = g.s.blocks.find((q) => q.id === h.carry); h.carry = 0; if (b) { b.held = 0; b.x = h.x + Math.sin(h.face) * (b.r + h.r + .25); b.z = h.z + Math.cos(h.face) * (b.r + h.r + .25); b.vy = 0; b.rest = 0; g.ev('putdown', { id: h.id, b: b.id }); } }
function toss(g, h) { const b = g.s.blocks.find((q) => q.id === h.carry); h.carry = 0; if (!b) return; b.held = 0; const v = h.id === 'michael' && g.has('farthrow') ? own.B.throwFar : T.gifts.lift.throw; b.vx = Math.sin(h.face) * v; b.vz = Math.cos(h.face) * v; b.vy = 4; b.thrown = h.id; b.bang = 0; g.ev('throw', { id: h.id, b: b.id }); }
function endGrow(g, h) {
  const G = T.gifts.littleSun, k = clamp(h.act.t / G.grow, .25, 1), s = g.s, B = own.B; h.act = null; const x = h.x + Math.sin(h.face) * .8, z = h.z + Math.cos(h.face) * .8, life = g.def.sunLife || 16;
  const put = (a, q, v) => { const o = { x: x + (a ? Math.sin(h.face + a) * 1.4 : 0), y: h.y + 1.1, z: z + (a ? Math.cos(h.face + a) * 1.4 : 0), r: G.light * q, life, own: 1, k: q }; if (v) { o.v = .85; o.vx = Math.sin(h.face + a) * v; o.vz = Math.cos(h.face + a) * v; } s.suns.push(o); return o; };
  const three = g.has('sunsplit') && k > .6, far = g.has('sunthrow') && k > .5; if (three) for (const a of [-2.1, 0, 2.1]) put(a, k * B.split); else put(0, k, far ? B.throwSun : 0); while (s.suns.length > (three ? 4 : 2)) s.suns.shift();
  if (!far) areaHit(g, { x, y: h.y, z }, G.radius * k * (three ? 1.25 : 1), G.damage * k, 'littleSun', h.id, 'burning'); touch(g, 'littleSun', { x, y: h.y, z }, 1.5 + 2 * k, h.id); g.ev('sun', { id: h.id, x, y: h.y + 1.1, z, k });
}
// two people who reach for the same thing at the same moment do it once, and do not undo each other's work
function use(g, h, u) { const q = g.s.parts[u.id]; if (q.by && q.by !== h.id && g.s.t - (q.usedAt ?? -9) < .9 && g.isPlayer(q.by) && g.isPlayer(h.id)) return; q.usedAt = g.s.t; q.by = h.id; const t = onTable(u, q.st); setPart(g, u.id, t.use, h.id); h.face = yawTo(h.x, h.z, u.x, u.z); g.ev('use', { id: h.id, part: u.id }); if (u.did) u.did(g, h.id, 'use'); }
export function free(g, c, h) { c.caught = 0; c.vigor = T.heroes[c.id].vigor * .6; c.invuln = 1.5; own.freed(g, c, h); g.ev('freed', { id: c.id, by: h.id }); if (g.isPlayer(h.id)) g.magic(T.royalMagic.rescue); g.s.count.rescues++; }

function act(g, h, a, dt) {
  const was = a.t; a.t += dt; const hitNow = a.hit !== undefined && was < a.hit && a.t >= a.hit, S = T.strikes[h.id], fx = Math.sin(h.face), fz = Math.cos(h.face), at = { x: h.x + fx * .6, y: h.y, z: h.z + fz * .6 };
  if (a.k === 'light' && hitNow) { const hit = arcHit(g, h, S.reach, h.id === 'vanessa' ? 1.4 : 1.05, own.lightsOf(g, h)[a.i], 'strike'); own.lastCut(g, h, a.i, hit); touch(g, 'strike', at, S.reach * .5, h.id); }
  if (a.k === 'heavy' && hitNow) { const H = S.heavy; if (h.id === 'michael') shoot(g, { k: 'wheel', by: h.id, x: h.x, y: h.y + 1, z: h.z, vx: fx * 16, vz: fz * 16, life: H.range / 16, dmg: H.damage, back: true, r: .6 }); else if (h.id === 'vanessa') { const all = arcHit(g, h, H.reach, g.has('ribbontwo') ? .9 : .5, H.damage, 'heavy'), f = all.sort((p, q) => dist(p, h) - dist(q, h)).slice(0, g.has('ribbontwo') ? 2 : 1); if (g.has('ribbonfreeze')) for (const q of f) if (!q.boss) q.held = Math.max(q.held || 0, q.big ? .5 : own.B.ribbonHold); for (const q of f) if (!q.big) { q.x -= fx * Math.min(H.pull, dist(q, h) - 1.2); q.z -= fz * Math.min(H.pull, dist(q, h) - 1.2); } } else areaHit(g, h, H.radius, H.damage, 'heavy', h.id, H.mark); touch(g, 'heavy', at, H.radius || 1.4, h.id); g.ev('heavy', { id: h.id }); }
  if (a.k === 'dash') { for (const f of g.s.foes) if (!f.gone && !f.hidden && !a.hits.includes(f.id) && dist(f, h) < f.r + h.r + .35 && Math.abs(f.y - h.y) < 2) { a.hits.push(f.id); own.dashed(g, h, f); hurtFoe(g, f, T.gifts.dash.damage, 'dash', h.id, 'spinning'); } g.touchNear('dash', h, .5); }
  if (a.k === 'spark' && hitNow) sparks(g, h, at);
  if (a.k === 'frost' && hitNow) { own.frosted(g); arcHit(g, h, g.has('longfrost') ? own.B.frostRange : T.gifts.frost.range, T.gifts.frost.arc / 57.3 * .6, T.gifts.frost.damage, 'frost', 'chilled'); for (const d of [1, 2.6, 4.2, 5.6]) touch(g, 'frost', { x: h.x + fx * d, y: h.y, z: h.z + fz * d }, .6, h.id); }
  if (a.k === 'slam' && hitNow) { const r = g.has('wideslam') ? own.B.slamRadius : T.gifts.slam.radius; own.slammed(g, h); areaHit(g, h, r, T.gifts.slam.damage, 'slam', h.id, 'staggered'); touch(g, 'slam', h, 2.2, h.id); g.ev('slam', { r, id: h.id, x: h.x, y: h.y, z: h.z }); }
  if (a.k === 'draw') { const L = T.gifts.icePath.length, v = 9 * dt; a.len += v; a.x += Math.sin(a.dir) * v; a.z += Math.cos(a.dir) * v; const l = g.s.ice[g.s.ice.length - 1]; if (!l || l.o !== a.n || Math.hypot(l.x - a.x, l.z - a.z) > (a.up && a.len < a.up[0] + 1 ? .3 : .75)) { a.n = a.n || ++g.s.nextId; const wy = Math.max(a.y - .05 + (a.up ? clamp(a.len / a.up[0], 0, 1) * a.up[1] : 0), g.world.height(a.x, a.z)); own.crossed(g, a, a.x, a.z, wy); g.s.ice.push({ x: a.x, z: a.z, y: wy, life: T.gifts.icePath.life, o: a.n }); touch(g, 'icePath', { x: a.x, y: a.y, z: a.z }, .6, h.id); for (const d of g.near.parts) if (d.k === 'span' && g.s.parts[d.id].st === 'open-water' && Math.hypot(d.bx - a.x, d.bz - a.z) < (d.r || 1.8)) setPart(g, d.id, 'frozen', h.id); areaHit(g, { x: a.x, y: a.y, z: a.z }, .9, 2, 'icePath', h.id, 'chilled'); if (g.has('pathfreeze')) for (const f of g.s.foes) if (!f.gone && !f.hidden && !f.boss && Math.hypot(f.x - a.x, f.z - a.z) < f.r + .9 && Math.abs(f.y - a.y) < 2) f.held = Math.max(f.held || 0, f.big ? .5 : own.B.pathHold); } if (a.len >= L) h.act = null; }
  if (a.k === 'grow' && a.t > T.gifts.littleSun.grow * 1.6) endGrow(g, h);
  if (h.act === a && a.t >= a.d) { h.act = null; if (a.k === 'light' && a.again) light(g, h); if (a.push) { h.vx *= .4; h.vz *= .4; } }
}
function sparks(g, h, at) { const G = T.gifts.spark, three = g.has('threesparks'), chase = g.has('chasesparks'), volley = three ? ++g.s.nextId : 0; for (const q of three ? [-.26, 0, .26] : [0]) { const a = h.face + q; shoot(g, { k: 'spark', by: h.id, x: at.x, y: h.y + h.h * .75, z: at.z, vx: Math.sin(a) * G.speed, vz: Math.cos(a) * G.speed, life: G.range / G.speed * (chase ? 1.5 : 1), dmg: G.damage * (three ? own.B.threeSparkDamage : 1), r: .35, seek: chase ? 2 : 1, volley }); } }
export function arcHit(g, h, reach, half, dmg, kind, mark) { const out = []; for (const f of g.s.foes) { if (f.gone || f.hidden || Math.abs(f.y - h.y) > 2.4 + (f.h || 1)) continue; const d = dist(f, h) - f.r; if (d > reach) continue; const a = Math.abs(((Math.atan2(f.x - h.x, f.z - h.z) - h.face + 9.42477) % 6.28318) - 3.14159); if (a > half && d > .5) continue; hurtFoe(g, f, dmg, kind, h.id, mark); out.push(f); } return out; }
function dragonGift(g, h) { const k = dragonOf[h.id], D = T.dragons[k]; if (!knows(g, k) || h.cd[k] > 0) return; h.cd[k] = D.cooldown; g.ev('dragon', { id: h.id, k, x: h.x, y: h.y, z: h.z, face: h.face });
  const at = { x: h.x + Math.sin(h.face) * 3, y: h.y, z: h.z + Math.cos(h.face) * 3 };
  if (k === 'gale') { for (const f of arcHit(g, h, D.range, .8, 4, 'gale', 'spinning')) if (!f.big) { f.vx += Math.sin(h.face) * 9; f.vz += Math.cos(h.face) * 9; } touch(g, 'gale', at, D.range * .6, h.id); }
  if (k === 'greatFlame') { arcHit(g, h, D.range, .45, D.dps * D.time * .6, 'greatFlame', 'burning'); touch(g, 'greatFlame', at, D.range * .5, h.id); }
  if (k === 'greatFreeze') { for (const f of g.s.foes) if (dist(f, h) < D.radius) f.held = Math.max(f.held || 0, f.big ? T.cold.greatFreezeHoldsBig : D.time); touch(g, 'greatFreeze', h, D.radius, h.id); }
  if (k === 'mightyPush') { arcHit(g, h, D.range, .5, D.damage, 'mightyPush', 'staggered'); touch(g, 'mightyPush', at, D.range * .5, h.id); } }
export { HEROES };
