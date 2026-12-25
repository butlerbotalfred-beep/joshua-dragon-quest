// Opponents: they come to you, they warn, they take turns, and none of them is a wall of health.
import { T, F, dv } from './tune.js';
import { dist, yawTo, turn, clamp } from '../core/math.js';
import { moveBody } from './bodies.js';
import { groundAt } from './world.js';
import { hurtHero, shoot, shatter } from './combat.js';
import { lure } from './boons.js';
const SIZE = { runner: [.45, 1.0], tickler: [.5, .9], wolf: [.5, 1.05], moths: [.7, 1.4], guard: [.55, 2.05], archer: [.4, 1.8], snapper: [.6, 2], weaver: [.5, 1.9], clinker: [.5, .95], bellman: [.7, 2.2], snowling: [.42, 1.0], rider: [.6, 2.3], ledgeling: [.45, 1.15], choir: [.4, 2], giant: [1.7, 6.2], twin: [.35, 1.6] };
// shape: lunge = body goes forward; arc, ring = a place is struck; bolt = something flies
const M = {
  runner:   [{ k: 'dart', shape: 'lunge', range: 6, speed: 11, time: .5, after: 1.1 }],
  tickler:  [{ k: 'web shot', shape: 'bolt', shot: 'web', range: 9, min: 0, speed: 10, after: 1.6 }],
  wolf:     [{ k: 'pounce', shape: 'lunge', range: 7, speed: 13, time: .5, leap: 5, after: 1.1 }],
  moths:    [{ k: 'swarm', shape: 'lunge', range: 6, speed: 7, time: .9, after: 1.5 }],
  guard:    [{ k: 'shove', shape: 'arc', range: 2.6, reach: 2.7, half: .8, after: 1.4 }, { k: 'overhead', shape: 'arc', range: 3, reach: 3.2, half: .4, wind: 1.3, dmg: 1.3, after: 1.9 }],
  archer:   [{ k: 'aim line', shape: 'bolt', shot: 'thread', range: 17, min: 3, speed: 19, after: 1.7 }],
  snapper:  [{ k: 'lash', shape: 'arc', range: 4, reach: 4.2, half: .7, after: 1.3 }, { k: 'drag', shape: 'pull', range: 7, after: 2 }],
  weaver:   [{ k: 'link foes', shape: 'link', range: 12, after: 2.4 }],
  clinker:  [{ k: 'roll', shape: 'lunge', range: 8, speed: 9, time: 1.1, after: 1.2 }, { k: 'spit coal', shape: 'bolt', shot: 'coal', range: 11, min: 4, speed: 11, after: 1.4 }],
  bellman:  [{ k: 'shock ring', shape: 'ring', range: 6, reach: 6, after: 1.6 }, { k: 'ring for help', shape: 'call', range: 30, wind: 1.4, after: 3 }],
  snowling: [{ k: 'throw', shape: 'bolt', shot: 'snow', range: 12, min: 2, speed: 13, after: 1.2 }],
  rider:    [{ k: 'line charge', shape: 'lunge', range: 20, speed: 17, time: 1.2, after: 2 }],
  ledgeling:[{ k: 'snatch', shape: 'lunge', range: 7, speed: 12, time: .5, leap: 4, after: 1.2 }],
  choir:    [{ k: 'shriek', shape: 'ring', range: 5, reach: 5, after: 2 }],
  giant:    [{ k: 'stomp', shape: 'ring', range: 5.5, reach: 6, after: 1.6 }, { k: 'sweep', shape: 'arc', range: 6, reach: 6.5, half: 1.2, after: 1.8 }],
  twin:     [{ k: 'cut', shape: 'arc', range: 2.2, reach: 2.3, half: .8, after: .9 }, { k: 'dash', shape: 'lunge', range: 6, speed: 13, time: .4, after: 1.2 }],
};
// the other family: each of the four has what one of ours has, and nobody to do it with
const TWIN = {
  joshua:  [{ k: 'dash', shape: 'lunge', range: 6, speed: 14, time: .4, after: .9 }, { k: 'cut', shape: 'arc', range: 2.2, reach: 2.3, half: .8, after: .9 }],
  daniel:  [{ k: 'orb', shape: 'bolt', shot: 'coal', range: 12, min: 3, speed: 12, after: 1.3 }, { k: 'dash', shape: 'lunge', range: 5, speed: 11, time: .4, after: 1.2 }],
  vanessa: [{ k: 'frost', shape: 'bolt', shot: 'snow', range: 12, min: 3, speed: 13, after: 1.2 }, { k: 'cut', shape: 'arc', range: 2.8, reach: 3, half: .7, after: 1 }],
  michael: [{ k: 'wheel', shape: 'lunge', range: 8, speed: 10, time: .8, dmg: 1.2, after: 1.5 }, { k: 'slam', shape: 'ring', range: 3.8, reach: 4.2, wind: 1.2, dmg: 1.2, after: 1.6 }],
};
const movesOf = (f) => (f.who ? TWIN[f.copy || f.who] : M[f.kind]);
export function makeFoe(g, kind, at, o = {}) {
  const d = F[kind], [r, h] = SIZE[kind], ease = 1 - .15 * Math.min(3, g.kind || 0), more = 1 + .2 * (g.s.players.length - 1); const shell = d.shell * dv(g.s, 'foeShell') * ease * more * (o.shell || 1);
  const f = { id: ++g.s.nextId, kind, x: at.x, y: at.y, z: at.z, vx: 0, vy: 0, vz: 0, r, h, face: at.yaw || 0, on: true, shell, max: shell, st: 'enter', t: 0, tgt: '', mv: 0, side: g.rnd('f') < .5 ? 1 : -1, big: kind === 'giant' || kind === 'rider' ? 1 : 0, home: { x: at.x, z: at.z }, ...o };
  if (kind === 'guard') f.block = 1; if (kind === 'giant') { f.block = 1; } delete f.shellMul; g.s.foes.push(f); g.ev('foe', { id: f.id, kind }); return f;
}
const alone = (g, h) => { let m = 99; for (const o of g.heroes) if (o !== h && !o.caught) m = Math.min(m, dist(o, h)); return m; };
function pickTarget(g, f) { let b = null, bs = 1e9; const rule = g.s.fight && g.s.fight.want; for (const h of g.heroes) { if (h.caught || h.hiddenIn || rule === 'sound' && f.kind === 'runner' && !(h.loud > 0)) continue; let v = dist(h, f) - (g.isPlayer(h.id) ? 1.5 : 0); if (rule === 'alone') v -= Math.min(12, alone(g, h)) * 2.2; if (rule === h.id) v -= 20; if (h.id === 'michael' && h.act && h.act.k === 'brace') v -= 2; if (v < bs) { bs = v; b = h; } } return b; }
export const inCloud = (g, o) => g.s.clouds.some((c) => dist(c, o) < c.r);

export function stepFoes(g, dt) {
  const s = g.s; let attackers = 0; for (const f of s.foes) if (!f.gone && !f.boss && (f.st === 'wind' || f.st === 'strike')) attackers++; s.atkGap = Math.max(0, (s.atkGap || 0) - dt); const tokens = dv(s, 'tokens') + (s.players.length > 1 && s.diff !== 'easy' ? 1 : 0), sp = dv(s, 'foeSpeed');
  for (const f of s.foes) { if (f.gone) { f.gone += dt; continue; } if (f.hidden) continue; if (f.boss || f.own) continue;   // own: a chapter moves this one by itself
   
    const d = F[f.kind]; f.t += dt; if (f.soft && f.soft < s.t) f.soft = 0; if (f.mark && f.mark.until < s.t) f.mark = null;
    if (f.cracked) { f.cracked.t += dt; const heal = dv(s, 'crackHeals'); if (heal && f.cracked.t > T.shell.crackTime) { f.shell = f.max * heal; f.cracked = null; g.ev('mended', { id: f.id }); } }
    if (f.held > 0) { f.held -= dt; f.vx *= .8; f.vz *= .8; moveBody(g, f, dt); continue; }
    if (f.kind === 'ledgeling') { f.stone = 0; let seen = 0; for (const h of g.heroes) if (g.isPlayer(h.id) || h.watch) { const a = Math.abs(((Math.atan2(f.x - h.x, f.z - h.z) - h.face + 9.42477) % 6.28318) - 3.14159); if (a < .6 && dist(h, f) < 14) seen = 1; } if (seen && f.st !== 'strike' && !f.cracked && f.t > .3) { f.stone = 1; f.vx = f.vz = 0; moveBody(g, f, dt); continue; } }
    if (f.panic > s.t && f.st !== 'enter') { const q = Math.sin(s.t * 3 + f.id) * 2 + f.id; f.vx += (Math.sin(q) * 4.5 - f.vx) * .12; f.vz += (Math.cos(q) * 4.5 - f.vz) * .12; f.face = turn(f.face, Math.atan2(f.vx, f.vz), 9 * dt); f.st = 'rest'; f.t = 0; f.moving = true; moveBody(g, f, dt, { step: .6 }); continue; }
    const slow = f.slowUntil > s.t ? f.slowBy : 1, v = d.speed * sp * slow; let mx = 0, mz = 0;
    if (f.st === 'enter') { if (f.t > (f.wait || .7)) { f.st = 'roam'; f.t = 0; } }
    let h = lure(g, f) || s.heroes[f.tgt]; if (!h || h.caught || f.t > 4 && f.st === 'roam' && !h.lure) { h = pickTarget(g, f); f.tgt = h ? h.id : ''; }
    if (h && f.seen > 2 && f.st !== 'wind' && f.st !== 'strike' && s.n % 30 === f.id % 30) { const L = movesOf(f), mv = L[f.mv % L.length]; g.ev('boon', { b: 'foresee', id: f.id, shape: mv.shape, x: mv.shape === 'bolt' ? h.x : f.x, y: mv.shape === 'bolt' ? h.y : f.y, z: mv.shape === 'bolt' ? h.z : f.z, yaw: yawTo(f.x, f.z, h.x, h.z) }); }
    if (h && f.st === 'roam') {
      const D = dist(h, f), L = movesOf(f), mv = L[f.mv % L.length], ideal = mv.shape === 'bolt' ? 8 : mv.shape === 'lunge' ? 4.6 : mv.shape === 'link' || mv.shape === 'call' ? 9 : (mv.range || 3) * .75, a = yawTo(f.x, f.z, h.x, h.z); f.face = turn(f.face, a, 6 * dt);
      const go = D > ideal + .8 || f.t > 6 && D > mv.range * (f.far || 1) + .1 ? 1 : D < ideal - 1 ? -.8 : 0, orbit = d.speed > 3 ? .55 : .2; mx = Math.sin(a) * go + Math.cos(a) * f.side * orbit; mz = Math.cos(a) * go - Math.sin(a) * f.side * orbit; if (f.hitWall) f.side *= -1;
      for (const o of s.foes) if (o !== f && !o.gone && !o.hidden) { const e = dist(o, f); if (e < 1.8) { mx += (f.x - o.x) / (e + .1) * .8; mz += (f.z - o.z) / (e + .1) * .8; } }
      const far = f.far || 1, ready = f.t > .5 && D < mv.range * far + (mv.shape === 'lunge' ? .5 : .2) && D >= (mv.min || 0) && Math.abs(f.y - h.y) < 2.5 * far; if (ready && attackers < tokens && s.atkGap <= 0 && !(inCloud(g, f) && s.clouds.length)) { f.st = 'wind'; f.t = 0; attackers++; s.atkGap = dv(s, 'attackGap'); f.aim = a; g.ev('warn', { id: f.id, k: mv.k, shape: mv.shape, time: windOf(g, f, mv), x: f.x, y: f.y, z: f.z }); }
    } else if (f.st === 'wind') { const mv = movesOf(f)[f.mv % movesOf(f).length], W = windOf(g, f, mv); if (h && f.t < W * .72) f.aim = f.face = turn(f.face, yawTo(f.x, f.z, h.x, h.z), 7 * dt); f.windK = clamp(f.t / W, 0, 1); if (f.t >= W) { f.st = 'strike'; f.t = 0; f.hits = []; strike(g, f, mv, d, h); } }
    else if (f.st === 'strike') { const mv = movesOf(f)[f.mv % movesOf(f).length]; if (mv.shape === 'lunge') { mx = Math.sin(f.aim) * mv.speed / v; mz = Math.cos(f.aim) * mv.speed / v; for (const o of g.heroes) if (!f.hits.includes(o.id) && dist(o, f) < f.r + o.r + .25 && Math.abs(o.y - f.y) < 1.8) { f.hits.push(o.id); hurtHero(g, o, d.damage, f); } if (f.t > mv.time || f.hitWall && f.t > .12) rest(f, mv); } else if (f.t > .22) rest(f, mv); }
    else if (f.st === 'rest') { if (f.cracked && h) { const a = yawTo(h.x, h.z, f.x, f.z); mx = Math.sin(a) * .25; mz = Math.cos(a) * .25; } if (f.t > (f.after || 1)) { f.st = 'roam'; f.t = 0; f.mv++; if (f.mv % 2 === 0) f.tgt = ''; } }
    const m = Math.hypot(mx, mz), lunge = f.st === 'strike', acc = lunge ? 90 : f.slideUntil > s.t ? 1 : 22, k = m > 1 && !lunge ? 1 / m : 1, tx = mx * k * v, tz = mz * k * v; f.vx += clamp(tx - f.vx, -acc * dt, acc * dt); f.vz += clamp(tz - f.vz, -acc * dt, acc * dt);
    const A = s.fight && s.fight.arena; if (A) { const e = Math.hypot(f.x - A.x, f.z - A.z); if (e > A.r) { f.vx -= (f.x - A.x) / e * 8 * dt * (e - A.r + 1); f.vz -= (f.z - A.z) / e * 8 * dt * (e - A.r + 1); } if (s.fight.pit && f.y < A.y - s.fight.pit && f.st !== 'enter') { shatter(g, f, f.last || g.leader().id, true); g.ev('overboard', { id: f.id }); continue; } if (e > A.r + 4 || f.y < A.y - 8) { f.x = A.x + (f.x - A.x) / e * A.r * .8; f.z = A.z + (f.z - A.z) / e * A.r * .8; f.y = A.y + .5; f.vy = 0; } }
    // where there is nothing beside the road a foe keeps away from the edge by itself: it has to be thrown
    if (s.fight && s.fight.pit && f.on && f.st !== 'strike' && !(f.cracked && f.cracked.t < .3)) { const q = Math.hypot(f.vx, f.vz); if (q > .1 && q < 4.6 && f.y - groundAt(g.world, s, f.x + f.vx / q * .7, f.z + f.vz / q * .7, f.y + .6).y > 2) { f.vx *= -.3; f.vz *= -.3; f.side *= -1; } }
    moveBody(g, f, dt, { step: .6 }); if (f.moving !== m > .1) f.moving = m > .1;
  }
  if (s.foes.some((f) => f.gone > 2)) s.foes = s.foes.filter((f) => !(f.gone > 2));
}
export const windOf = (g, f, mv) => F[f.kind].windUp * (mv.wind || 1) * dv(g.s, 'windUp') * (1 + .1 * Math.min(3, g.kind || 0));
export const moveOf = (f) => movesOf(f) && movesOf(f)[f.mv % movesOf(f).length];
function rest(f, mv) { f.st = 'rest'; f.t = 0; f.after = mv.after; f.vx *= .3; f.vz *= .3; }
function strike(g, f, mv, d, h) {
  const dmg = d.damage * (mv.dmg || 1); g.ev('strike', { id: f.id, k: mv.k, x: f.x, y: f.y, z: f.z });
  if (mv.leap) { f.vy = mv.leap; f.on = false; }
  if (mv.shape === 'arc') for (const o of g.heroes) { const e = dist(o, f), a = Math.abs(((Math.atan2(o.x - f.x, o.z - f.z) - f.face + 9.42477) % 6.28318) - 3.14159); const late = o.act && o.act.k === 'dodge' && o.act.t < Math.min(dv(g.s, 'perfectWindow'), o.act.safe || 0) ? 1.9 : 0; /* whoever left at the last moment has dodged it, also when they are out of its reach by now */ if (e < mv.reach + o.r + late && a < mv.half + late * .3 && Math.abs(o.y - f.y) < 2.4) hurtHero(g, o, dmg, f); }
  if (mv.shape === 'ring') for (const o of g.heroes) if (dist(o, f) < mv.reach + o.r && o.y - f.y < 1.1) hurtHero(g, o, dmg, f);
  if (mv.shape === 'bolt' && h) { const D = dist(h, f), y0 = f.y + f.h * .7, tt = D / mv.speed, a = f.aim; shoot(g, { k: mv.shot, by: 'foe', src: f.id, x: f.x + Math.sin(a) * .6, y: y0, z: f.z + Math.cos(a) * .6, vx: Math.sin(a) * mv.speed, vz: Math.cos(a) * mv.speed, vy: clamp((h.y + h.h * .5 - y0) / Math.max(.1, tt), -9, 9), dmg, life: mv.range * (f.far || 1) / mv.speed * 1.4, r: .28 }); }
  if (mv.shape === 'pull' && h && !h.lure && dist(h, f) < mv.range + 1) { h.still = Math.max(h.still, .7); const a = yawTo(h.x, h.z, f.x, f.z); h.vx = Math.sin(a) * 9; h.vz = Math.cos(a) * 9; hurtHero(g, h, dmg * .5, f, { soft: 1 }); g.ev('pulled', { id: h.id, by: f.id }); }
  if (mv.shape === 'link') { // its thread wears thin: each time it mends less, so that a fight cannot go round in circles
    const o = g.s.foes.filter((q) => q !== f && !q.gone && !q.hidden && !q.boss), thin = .72 ** (f.knit || 0); f.knit = (f.knit || 0) + 1; for (const q of o) if (dist(q, f) < 12) { if (q.cracked) { q.cracked = null; q.shell = q.max * .4 * thin; g.ev('mended', { id: q.id }); } else q.shell = Math.min(q.max, q.shell + q.max * .25 * thin); } g.ev('linked', { id: f.id, to: o.map((q) => q.id) }); }
  if (mv.shape === 'call' && g.s.fight && g.s.fight.called < 4) { g.s.fight.called += 2; for (const e of [-1, 1]) makeFoe(g, 'runner', { x: f.x + e * 2, y: f.y, z: f.z }); }
}
export { M as MOVES };
