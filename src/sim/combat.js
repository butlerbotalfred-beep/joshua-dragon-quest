// Shells, marks, reactions, being hurt and being caught. One person cracks it, somebody else breaks it.
import { T, F, dv } from './tune.js';
import { dist, yawTo, wrap, turn } from '../core/math.js';
import { touch } from './parts.js';
import { groundAt } from './world.js';
import * as own from './boons.js';
const DT = T.world.step, HEAVY = { slam: 1, heavy: 1, throw: 1, iceBlock: 1, upYouGo: 1, forge: 1, mightyPush: 1, wheel: 1, shatter: 1 };
const REACT = {}; for (const [k, r] of Object.entries(T.reactions)) REACT[[...r.marks].sort().join()] = k;

export function hurtFoe(g, f, dmg, kind, by, mark) {
  if (f.own && f.cracked) return false; if (f.gone || f.hidden) return false; if (f.stone) { const chip = HEAVY[kind] ? .7 : dv(g.s, 'stoneChip'); if (!HEAVY[kind]) g.ev('clink', { id: f.id }); if (!chip) return false; dmg *= chip; mark = null; }
  const s = g.s, player = g.isPlayer(by), h = s.heroes[by], fight = s.fight; dmg = own.damage(g, f, dmg, kind, by);
  if (f.block && !f.soft && !HEAVY[kind] && h && Math.abs(wrap(yawTo(f.x, f.z, h.x, h.z) - f.face)) < 1.05) { g.ev('blocked', { id: f.id, by }); dmg *= .08; mark = null; }
  // the same blow over and over: after a while the foe has learned it, and wants something else (T.difficulty.*.sameOld, 0 is never)
  if (player && !f.big) { const n = dv(s, 'sameOld'); if (kind !== 'strike') f.old = 0; else if (n) { if (f.oldBy !== by || s.t > f.oldT) f.old = 0; f.oldBy = by; f.oldT = s.t + 2.5; if (++f.old > n) { dmg *= .3; g.ev('blocked', { id: f.id, by, old: 1 }); } } }
  if (fight && !player) { const all = fight.dp + fight.dc; if (fight.dc > 14 && fight.dc / all > dv(s, 'familyShare') - .03) dmg *= .12; }
  if (mark) { const m = f.mark, life = own.markLife(g, mark, by, dv(s, 'marksLife')); if (m && m.k !== mark && m.by !== by && m.until > s.t) { f.mark = null; react(g, f, REACT[[m.k, mark].sort().join()], by, m.by); own.reacted(g, f, m, mark, by); if (f.gone) return true; } else { f.mark = { k: mark, by, until: s.t + life }; if (mark === 'chilled') cold(g, f, life); own.marked(g, f, mark, by); g.ev('mark', { id: f.id, k: mark, by }); } }
  if (f.cracked) { const c = f.cracked, other = c.by !== by, how = dv(s, 'sameHeroFinish'); let ok = false; if (c.t < .12) return true;
    if (other) ok = player || c.t > dv(s, 'familyFinish'); else if (how === 'at once') ok = c.t > .35; else if (how === 'heavy only') ok = HEAVY[kind] && kind !== 'slam'; else ok = ++c.hits >= 3;
    if (ok) shatter(g, f, by, other); return true; }
  if (g.def.onHit) dmg = g.def.onHit(g, f, dmg, kind, by); f.last = by; const was = f.shell; f.shell -= dmg; if (fight) { const d = Math.min(was, dmg); if (player) fight.dp += d; else fight.dc += d; }
  g.ev('hit', { id: f.id, by, kind, dmg: Math.round(dmg), x: f.x, y: f.y + (f.h || 1) * .6, z: f.z, heavy: !!HEAVY[kind] });
  if (h && !f.big && (HEAVY[kind] || dmg > 5)) { const a = yawTo(h.x, h.z, f.x, f.z), k = HEAVY[kind] ? 5 : 2.2; f.vx += Math.sin(a) * k; f.vz += Math.cos(a) * k; if (HEAVY[kind] && f.st === 'wind') { f.st = 'rest'; f.t = -.5; } else if (f.st === 'wind' && f.flinch !== 0) f.t -= .08; }
  if (f.shell <= 0) crack(g, f, by);
  return true;
}
function cold(g, f, life) { const C = T.cold, s = g.s; if (f.big) { f.slowUntil = s.t + dv(s, 'marksLife'); f.slowBy = C.bigSlow; return; } if (f.slowUntil > s.t && (f.noHold || 0) < s.t) { f.held = C.hold; f.noHold = s.t + C.hold + C.holdAgain; } f.slowUntil = s.t + life; f.slowBy = C.slow; }
export function crack(g, f, by) { f.shell = 0; f.cracked = { by, t: 0, hits: 0 }; f.st = 'rest'; f.t = -1.1; g.ev('crack', { id: f.id, by, x: f.x, y: f.y, z: f.z }); }
export function shatter(g, f, by, other) { f.gone = 1; f.cracked = null; const bound = F[f.kind] && F[f.kind].kind === 'bound'; g.ev(bound ? 'unbound' : 'shatter', { id: f.id, kind: f.kind, by, x: f.x, y: f.y, z: f.z, h: f.h }); g.s.count.foes++; own.shattered(g, f, by); if (other && g.isPlayer(by)) g.magic(T.royalMagic.finishOther); if (f.onGone) f.onGone = 0; }
function react(g, f, k, by, first) {
  const R = T.reactions[k]; if (!R) return; g.s.count.reactions++; if (g.s.fight) g.s.fight.combos++; g.ev('reaction', { k, id: f.id, by, first, x: f.x, y: f.y, z: f.z }); if (g.isPlayer(by) || g.isPlayer(first)) g.magic(T.royalMagic.reaction);
  if (k === 'soften') { f.soft = g.s.t + R.life; } if (k === 'launch' && !f.big) { f.vy = 9; f.held = R.air; } if (k === 'slide' && !f.big) { const h = g.s.heroes[by], a = yawTo(h.x, h.z, f.x, f.z); f.vx = Math.sin(a) * R.speed; f.vz = Math.cos(a) * R.speed; f.slideUntil = g.s.t + .8; }
  if (k === 'steam') g.s.clouds.push({ x: f.x, y: f.y, z: f.z, r: R.radius, life: R.life, soft: 1 });
  if (k === 'cometTail') { const o = g.s.foes.filter((q) => q !== f && !q.gone && !q.hidden && dist(q, f) < 8).sort((a, b) => dist(a, f) - dist(b, f)).slice(0, R.jumps); for (const q of o) { g.ev('jumpfire', { from: f.id, to: q.id }); hurtFoe(g, q, R.damage, 'comet', by); } }
  hurtFoe(g, f, R.damage, k, by); if (k === 'shatter') for (const q of [...g.s.foes]) if (q !== f && !q.gone && dist(q, f) < R.radius) hurtFoe(g, q, R.damage * .5, k, by);
}
export function areaHit(g, at, r, dmg, kind, by, mark) { let n = 0; for (const f of [...g.s.foes]) if (!f.gone && !f.hidden && dist(f, at) < r + f.r && Math.abs(f.y - at.y) < 3 + (f.h || 1) * .5) { hurtFoe(g, f, dmg, kind, by, mark); n++; } return n; }

export function hurtHero(g, h, dmg, from, opt = {}) {
  const s = g.s, t = T.heroes[h.id], player = g.isPlayer(h.id); if (h.caught || h.invuln > 0 || s.scene && s.scene.lock || h.run > 0) return false;
  const a = h.act; if (a && (a.k === 'dodge' || a.k === 'dash') && a.t < (a.safe || 0)) { if (a.k === 'dodge' && a.t < dv(s, 'perfectWindow') && !a.perfect) { a.perfect = 1; g.ev('perfect', { id: h.id }); own.perfect(g, h, from); if (player) g.magic(T.royalMagic.perfect); if (from && from.st) { from.st = 'rest'; from.t = -1.3; } } return false; }
  for (const m of g.heroes) { if (m.id !== 'michael' || !m.act || m.act.k !== 'brace' || m.caught) continue; if (m !== h && dist(m, h) > (g.has('bracefamily') ? 14 : 3)) continue; if (from && Math.abs(wrap(yawTo(m.x, m.z, from.x, from.z) - m.face)) > T.heroes.michael.brace.arc / 2 / 57.3) continue; if (m.act.t < dv(s, 'perfectWindow') + .05) { g.ev('perfect', { id: m.id }); if (g.isPlayer('michael')) g.magic(T.royalMagic.perfect); if (from && from.st && !from.big) { from.st = 'rest'; from.t = -1.3; } own.perfect(g, m, from); return false; } dmg *= 1 - T.heroes.michael.brace.reduce; g.ev('braced', { id: m.id }); break; }
  dmg = own.shield(g, h, dmg * dv(s, 'damageTaken') * (player ? 1 : dv(s, 'familyHurt'))); if (dmg <= 0) { h.invuln = .7; return false; } h.vigor -= dmg; const firm = own.firm(g, h); h.calm = 0; h.invuln = opt.soft ? .15 : .7; if (h.act && !h.act.free && h.act.k !== 'draw' && !firm) h.act = null; if (from && !opt.soft && !firm) { const y = yawTo(from.x, from.z, h.x, h.z); const ledge = s.diff !== 'hard' && [1, 2].some((e) => h.y - groundAt(g.world, s, h.x + Math.sin(y) * e, h.z + Math.cos(y) * e, h.y + .6).y > 2.2) ? 1.2 : 5; h.vx = Math.sin(y) * ledge; h.vz = Math.cos(y) * ledge; h.still = Math.max(h.still, .16); }
  g.ev('hurt', { id: h.id, dmg, x: h.x, y: h.y, z: h.z }); s.count.hurt[h.id] = (s.count.hurt[h.id] || 0) + dmg;
  if (!own.hurt(g, h) && h.vigor <= 0) catchHero(g, h); return true;
}
export function catchHero(g, h) {
  const s = g.s, left = g.heroes.filter((o) => !o.caught && o !== h); if (!left.length && dv(s, 'lastStands')) { h.vigor = 1; h.invuln = 1.5; g.ev('laststand', { id: h.id }); return; }
  h.vigor = 0; h.caught = 1; h.act = null; h.run = 0; if (h.carry) { const b = s.blocks.find((q) => q.id === h.carry); if (b) b.held = 0; h.carry = 0; } g.ev('caught', { id: h.id, x: h.x, y: h.y, z: h.z }); if (g.isPlayer(h.id)) { s.count.caught++; if (s.fight) s.fight.caught++; }
  for (const p of s.players) if (p.hero === h.id) { const n = left.filter((o) => !g.isPlayer(o.id)).sort((a, b) => dist(a, h) - dist(b, h))[0]; if (n) { p.hero = n.id; g.ev('swap', { id: n.id, why: 'caught' }); } }
  if (!left.length) s.allCaught = 1.6;
}
export function shoot(g, o) { g.s.shots.push({ id: ++g.s.nextId, t: 0, vy: 0, r: .3, hit: [], ...o }); g.ev('shot', { k: o.k, by: o.by, x: o.x, y: o.y, z: o.z }); }
export function stepShots(g, dt) {
  const s = g.s, L = s.shots; for (const o of L) { o.t += dt; o.life -= dt; const foe = o.by === 'foe';
    if (o.seek && !foe) { const far = o.seek > 1; let b = null, bd = far ? 14 : 9; for (const f of s.foes) { if (f.gone || f.hidden) continue; const d = dist(f, o); if (d < bd && Math.abs(wrap(yawTo(o.x, o.z, f.x, f.z) - Math.atan2(o.vx, o.vz))) < (far ? 2.6 : .9)) { bd = d; b = f; } } if (b) { const v = Math.hypot(o.vx, o.vz), a = turn(Math.atan2(o.vx, o.vz), yawTo(o.x, o.z, b.x, b.z), (far ? 11 : 5) * dt); o.vx = Math.sin(a) * v; o.vz = Math.cos(a) * v; o.y += (b.y + (b.h || 1) * .5 - o.y) * Math.min(1, 6 * dt); } }
    if (o.k === 'wheel' && wheel(g, o)) { /* it has business elsewhere */ } else if (o.back && o.t > .55) { const h = s.heroes[o.by], a = yawTo(o.x, o.z, h.x, h.z); o.vx = Math.sin(a) * 17; o.vz = Math.cos(a) * 17; if (dist(o, h) < .8) o.life = 0; if (o.t > .55 && !o.turned) { o.turned = 1; o.hit = []; o.life = 1.2; } }
    if (o.grav) o.vy -= o.grav * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt;
    if (foe && turnedBack(g, o)) continue; if (foe) { for (const h of g.heroes) if (!h.caught && !o.hit.includes(h.id) && dist(o, h) < h.r + o.r && o.y > h.y - .3 && o.y < h.y + h.h + .3) { o.hit.push(h.id); const src = s.foes.find((f) => f.id === o.src); if (o.k === 'web') { if (!(h.act && h.act.k === 'dodge') && !h.caught && h.invuln <= 0) { h.still = 1.1; h.invuln = 2.4; g.ev('webbed', { id: h.id }); } } else hurtHero(g, h, o.dmg, src || o); o.life = 0; break; } if (o.life > 0) { for (const c of s.clouds) if (dist(c, o) < c.r) o.life = Math.min(o.life, .05); } }
    else { for (const f of s.foes) if (!f.gone && !f.hidden && !o.hit.includes(f.id) && dist(o, f) < f.r + o.r && o.y > f.y - .5 && o.y < f.y + (f.h || 1) + .6) { o.hit.push(f.id); hurtFoe(g, f, o.dmg, o.k, o.by, o.k === 'spark' ? 'burning' : null); if (o.k === 'wheel') caughtOnWheel(g, o, f); if (!o.back) { o.life = 0; break; } } if (o.k === 'spark') { if (touch(g, 'spark', { x: o.x, y: o.y - .8, z: o.z }, .3, o.by, o.volley)) o.life = 0; } }
    if (o.life > 0 && !o.back && o.y < groundAt(g.world, s, o.x, o.z, o.y + .5).y) { o.life = 0; } if (o.life <= 0 && o.k === 'spark' && !foe) own.sparked(g, o); if (o.life <= 0) g.ev('shotend', { id: o.id, k: o.k, x: o.x, y: o.y, z: o.z }); }
  if (L.some((o) => o.life <= 0)) s.shots = L.filter((o) => o.life > 0);
}
// Michael's wheel, once he has learned more about it: from foe to foe, or left running where it was thrown; with the bridge-mender's hook it brings somebody along
function wheel(g, o) {
  if (o.stay > 0) { o.stay -= DT; o.vx = o.vz = 0; o.life = Math.max(o.life, .5); o.tick = (o.tick || 0) + DT; if (o.tick > .4) { o.tick = 0; o.hit = []; } if (o.stay <= 0) { o.t = .56; o.turned = 0; } return true; }
  if (o.next) { const f = g.s.foes.find((q) => q.id === o.next && !q.gone && !q.hidden); if (f && o.t < 2.4) { const a = yawTo(o.x, o.z, f.x, f.z); o.vx = Math.sin(a) * 18; o.vz = Math.cos(a) * 18; o.life = Math.max(o.life, .5); return true; } o.next = 0; o.t = .56; o.turned = 0; }
  if (o.t > .55 && !o.stayed && g.has('wheelstay')) { o.stayed = 1; o.stay = own.B.wheelStay; o.hit = []; return true; }
  if (o.tow) { const f = g.s.foes.find((q) => q.id === o.tow && !q.gone); if (f && o.turned) { f.x += (o.x - f.x) * .35; f.z += (o.z - f.z) * .35; f.held = Math.max(f.held || 0, .15); } }
  return false;
}
function caughtOnWheel(g, o, f) {
  if (g.has('wheelthree') && (o.n = (o.n || 0) + 1) <= own.B.bounces) { let b = null, bd = 9; for (const q of g.s.foes) if (q !== f && !q.gone && !q.hidden && !q.noHit && !o.hit.includes(q.id)) { const d = dist(q, o); if (d < bd) { bd = d; b = q; } } if (b) { o.next = b.id; o.t = Math.min(o.t, .5); return; } o.next = 0; }
  if (g.has('carabiner') && !f.gone && !f.big && !f.boss && !f.own && f.shell <= own.E.carabiner.maxShell) o.tow = f.id;
}
// a bolt that meets a lantern on the swing, a Little Sun held up to it, or a brace that has learned to answer
function turnedBack(g, o) {
  const d = g.s.heroes.daniel, m = g.s.heroes.michael, a = d.act, front = (h, w) => Math.abs(wrap(yawTo(h.x, h.z, o.x, o.z) - h.face)) < w;
  const h = a && !d.caught && (a.k === 'light' && g.has('lanternturn') && dist(d, o) < 2.4 && front(d, 1.5) || a.k === 'grow' && g.has('handmirror') && dist(d, o) < 1.9) ? d : m.act && m.act.k === 'brace' && !m.caught && g.has('bracereturn') && dist(m, o) < 1.5 && front(m, 1.3) ? m : null;
  if (!h || Math.abs(o.y - h.y) > 2.4) return false; own.sendBack(g, o, h); return true;
}
