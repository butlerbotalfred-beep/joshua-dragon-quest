// What several chapters on the mountain share: snowballs, wind with something to stand behind, and being quiet.
import { clamp, dist, yawTo, wrap } from '../core/math.js';
import { groundAt } from './world.js';
export const IDS = ['joshua', 'daniel', 'vanessa', 'michael'];
export const by = (g, o) => o[g.s.diff];
// a button that went down in this very step, whatever else the hands are doing
export const pressed = (h, k) => h.held[k] > 0 && h.held[k] < .02;
// how far a hero is turned away from a place
export const off = (h, p) => Math.abs(wrap(yawTo(h.x, h.z, p.x, p.z) - h.face));
export const look = (h, p, inp) => { const a = yawTo(h.x, h.z, p.x, p.z); inp.mx = Math.sin(a) * .2; inp.mz = Math.cos(a) * .2; };

// ---- a snowball fight. sides(g) gives two lists of names; X throws; nobody can be hurt, only be covered in snow
const FLY = 14, DROP = 13;
export function snowfight(c, o) {
  const foes = (g, h) => { const S = o.sides(g), i = S[0].includes(h.id) ? 1 : 0; return S[i].map((id) => g.s.heroes[id]).filter((q) => q !== h); };
  const V = (g) => g.s.vars.snow || (g.s.vars.snow = { balls: [], hits: { joshua: 0, daniel: 0, vanessa: 0, michael: 0 }, took: { joshua: 0, daniel: 0, vanessa: 0, michael: 0 }, wait: {} });
  const toss = (g, h, to, spread = 0) => { const v = V(g), far = to ? dist(h, to) : 9, t = Math.max(.25, far / FLY), a = (to ? yawTo(h.x, h.z, to.x + to.vx * t * .7, to.z + to.vz * t * .7) : h.face) + spread, y = h.y + h.h * .85; v.balls.push({ id: ++g.s.nextId, by: h.id, x: h.x + Math.sin(a) * .4, y, z: h.z + Math.cos(a) * .4, vx: Math.sin(a) * FLY, vz: Math.cos(a) * FLY, vy: (to ? to.y + to.h * .6 - y : -.6) / t + DROP * t * .5 }); };
  c.throwSnow = (g, h) => {
    const v = V(g); if (v.wait[h.id] > g.s.t || h.still > 0) return false; const me = g.isPlayer(h.id), wide = me ? by(g, { easy: 1.5, medium: .9, hard: .45 }) : 3, to = foes(g, h).filter((q) => off(h, q) < wide && dist(h, q) < 22).sort((a, b) => dist(h, a) + off(h, a) * 6 - dist(h, b) - off(h, b) * 6)[0];
    if (to) h.face = yawTo(h.x, h.z, to.x, to.z); const queen = h.id === 'vanessa' && o.queen(g), miss = me ? 0 : (g.rnd('f') - .5) * by(g, { easy: .34, medium: .2, hard: .12 }); for (const k of queen ? [-1, 0, 1] : [0]) toss(g, h, to, k * .16 + miss); v.wait[h.id] = g.s.t + (queen ? 1 : .55); g.ev('snowthrow', { id: h.id, n: queen ? 3 : 1, x: h.x, y: h.y + 1, z: h.z }); return true;
  };
  c.step((g, dt) => {
    const s = g.s; if (!o.while(g)) { if (s.vars.snow && s.vars.snow.balls.length) s.vars.snow.balls = []; return; } const v = V(g);
    for (const h of g.heroes) if (g.isPlayer(h.id) && pressed(h, 'x')) c.throwSnow(g, h);
    for (const b of v.balls) { b.vy -= DROP * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; const own = o.sides(g).find((q) => q.includes(b.by)) || [];
      for (const h of g.heroes) { if (own.includes(h.id) || dist(b, h) > h.r + .32 || b.y < h.y - .1 || b.y > h.y + h.h + .25) continue; b.out = 1; if (h.invuln > 0) break; h.still = g.isPlayer(h.id) ? .22 : .4; h.invuln = .5; h.vx += b.vx * .12; h.vz += b.vz * .12; v.hits[b.by]++; v.took[h.id]++; g.ev('snowhit', { id: h.id, by: b.by, x: b.x, y: b.y, z: b.z }); if (o.hit) o.hit(g, h, b.by); break; }
      if (!b.out && b.y < groundAt(g.world, s, b.x, b.z, b.y + .6).y) { b.out = 1; g.ev('snowsplat', { x: b.x, y: b.y, z: b.z }); } }
    if (v.balls.some((b) => b.out)) v.balls = v.balls.filter((b) => !b.out);
  });
  // everybody else plays too: near enough to throw, never quite standing still
  c.snowMind = (g, h, inp, go) => { const A = h.ai, l = foes(g, h).sort((a, b) => dist(h, a) - dist(h, b))[0]; if (!l) return inp; if (!(A.st > g.s.t)) { A.st = g.s.t + .8 + g.rnd('f') * 1.4; A.a = yawTo(l.x, l.z, h.x, h.z) + (g.rnd('f') - .5) * 1.6; A.throw = g.s.t + .3 + g.rnd('f') * by(g, { easy: 1.8, medium: 1.1, hard: .7 }); } const r = 7.5, x = clamp(l.x + Math.sin(A.a) * r, o.at.x - o.r, o.at.x + o.r), z = clamp(l.z + Math.cos(A.a) * r, o.at.z - o.r, o.at.z + o.r); go(x, z, .8, .75); if (A.throw && g.s.t > A.throw) { A.throw = 0; c.throwSnow(g, h); } return inp; };
  c.snowBot = (g, h, inp, bot) => { const l = foes(g, h).sort((a, b) => dist(h, a) - dist(h, b))[0], v = V(g); if (!l) return true; const a = g.s.t * .5; bot.go(g, h, clamp(l.x + Math.sin(a) * 6, o.at.x - o.r, o.at.x + o.r), clamp(l.z + Math.cos(a) * 6, o.at.z - o.r, o.at.z + o.r), inp, .8); if (!(v.wait[h.id] > g.s.t) && bot.t > bot.next) { bot.next = bot.t + bot.o.react + .3; bot.hit('x', .06, yawTo(h.x, h.z, l.x, l.z) + (bot.r() < bot.o.miss ? .5 : 0)); } return true; };
}

// ---- a rink. An ice block sent down it knocks another stone on; walls give everything back. The same few lines move the stones and look for a way that works
const SLOW = 2, BOUNCE = .85;
export function roll(L, W, pegs, len, dt) {
  let moving = 0; for (const b of L) { const v = Math.hypot(b.vx, b.vz); if (v < .05) { b.vx = b.vz = 0; continue; } moving = 1; const k = Math.max(0, v - SLOW * dt) / v; b.vx *= k; b.vz *= k; b.x += b.vx * dt; b.z += b.vz * dt; if (Math.abs(b.x) > W - b.r) { b.x = Math.sign(b.x) * (W - b.r); b.vx *= -BOUNCE; b.knock = 1; } if (b.z > len - b.r) { b.z = len - b.r; b.vz *= -BOUNCE; b.knock = 1; } for (const p of pegs) bump(b, { x: p[0], z: p[1], r: p[2] }, 1); }
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) bump(L[i], L[j], 0); return moving;
}
function bump(a, b, fixed) { const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz) || .01, m = a.r + b.r; if (d >= m) return; const ux = dx / d, uz = dz / d, v = (a.vx - (b.vx || 0)) * ux + (a.vz - (b.vz || 0)) * uz; if (fixed) { a.x -= ux * (m - d); a.z -= uz * (m - d); if (v > 0) { a.vx -= ux * v * 1.9; a.vz -= uz * v * 1.9; a.knock = 1; } return; } a.x -= ux * (m - d) * .5; a.z -= uz * (m - d) * .5; b.x += ux * (m - d) * .5; b.z += uz * (m - d) * .5; if (v > 0) { const q = v * .96; a.vx -= ux * q; a.vz -= uz * q; b.vx += ux * q; b.vz += uz * q; a.knock = b.knock = 1; } }
const SEND = 9.5, settled = (b, p) => b.stone && Math.hypot(b.x - p[0], b.z - p[1]) < p[2] && Math.hypot(b.vx, b.vz) < 4.6;
// does a block sent from x in this direction end the round?
export function goesIn(R, stones, x, a, trace) { const L = stones.map((q) => ({ ...q })); L.push({ x, z: 0, vx: Math.sin(a) * SEND, vz: Math.cos(a) * SEND, r: .6 }); for (let i = 0; i < 420; i++) { if (!roll(L, R.half, R.pegs, R.len, 1 / 60)) return false; if (trace && i % 6 === 0) trace.push([L[L.length - 1].x, L[L.length - 1].z]); if (L.some((b) => settled(b, R.plate))) return true; if (L[L.length - 1].z < -3) return false; } return false; }
export function curling(c, o) {
  const at = o.at, world = (x, z) => ({ x: at.x + x, z: at.z + z, y: at.y, yaw: 0, fy: at.y }), fresh = (n) => (o.rounds[n] ? o.rounds[n].stones.map(([x, z]) => ({ x, z, vx: 0, vz: 0, r: .55, stone: 1 })) : []);
  const V = (g) => g.s.vars.rink || (g.s.vars.rink = { n: 0, shots: 0, stones: fresh(0), rest: 0 }), round = (g) => ({ half: o.half, len: o.len, pegs: [], ...o.rounds[V(g).n] }); c.rink = (g) => ({ ...V(g), round: round(g) });
  c.step((g, dt) => { const s = g.s; if (!o.while(g)) return; const v = V(g), R = round(g); if (!o.rounds[v.n]) return; s.cdT.cloud = s.cdT.skate = .5;   // here the two of them have one thing to do
    for (const b of s.blocks) if (b.k === 'ice' && !b.used && Math.hypot(b.vx, b.vz) > 5 && Math.abs(b.x - at.x) < o.half && b.z > at.z - 3 && b.z < at.z + 4 && b.vz > 0) { b.used = 1; b.life = 0; if (v.go) continue;
      let a = Math.atan2(b.vx, b.vz); const x = clamp(b.x - at.x, -o.half + .7, o.half - .7), help = o.help[s.diff]; for (let i = 0; i <= help / .01; i++) { const q = [a + i * .01, a - i * .01].find((e) => goesIn(R, v.stones, x, e)); if (q !== undefined) { a = q; break; } } v.stones.push({ x, z: 0, vx: Math.sin(a) * SEND, vz: Math.cos(a) * SEND, r: .6 }); v.go = 1; v.shots++; g.ev('curl', { n: v.shots, x: at.x + x, y: at.y, z: at.z }); }
    s.blocks = s.blocks.filter((b) => !b.used); if (v.won) { v.won -= dt; if (v.won <= 0) { v.won = 0; v.n++; v.stones = fresh(v.n); v.shots = 0; v.go = 0; } return; } if (!v.go) return; const moving = roll(v.stones, R.half, R.pegs, R.len, dt); for (const b of v.stones) if (b.knock) { b.knock = 0; g.ev('stoneknock', { x: at.x + b.x, y: at.y, z: at.z + b.z }); }
    const w = v.stones.find((b) => settled(b, R.plate)); if (w) { w.x = R.plate[0]; w.z = R.plate[1]; for (const b of v.stones) b.vx = b.vz = 0; v.won = 1.4; g.ev('curlwon', { n: v.n, x: at.x + w.x, y: at.y, z: at.z + w.z }); return; }
    v.stones = v.stones.filter((b) => b.z > -4); if (!moving || !v.stones.some((b) => !b.stone) || (v.time = (v.time || 0) + dt) > 9) { v.go = 0; v.time = 0; v.stones = v.stones.filter((b) => b.stone); if (v.shots >= o.shots[s.diff] || v.stones.length < fresh(v.n).length) { v.stones = fresh(v.n); v.shots = 0; g.ev('rinkreset', { x: at.x, y: at.y, z: at.z }); } } });
  // a way that works from here; for bots, for the last hint and for the picture of it
  const plan = (g) => { const v = V(g), R = round(g), key = v.n + ':' + v.shots; if (plan.key === key && plan.at) return plan.at; plan.key = key; plan.at = { x: 0, a: 0 }; for (const x of [0, -1, 1, -2, 2]) for (let i = 0; i <= 80; i++) for (const a of [i * .0125, -i * .0125]) if (goesIn(R, v.stones, x, a) && goesIn(R, v.stones, x, a + .008) && goesIn(R, v.stones, x, a - .008)) return (plan.at = { x, a }); return plan.at; };
  c.rinkPlan = plan; const step = (n) => ({ who: 'vanessa', act: 'iceBlock', at: world(0, 0), done: (g) => V(g).n > n, skip: (g) => { const v = V(g); v.n = Math.max(v.n, n + 1); v.stones = fresh(v.n); v.shots = v.go = 0; }, bot: (g, h, inp, bot) => { const v = V(g); if (h.id !== 'vanessa' && h.id !== 'michael') { inp.pick = 'vanessa'; return; } if (v.go || v.won) return; const q = plan(g), p = world(q.x - Math.sin(q.a) * 1.7, -1.75); if (dist(h, p) > .12) return bot.go(g, h, p.x, p.z, inp, .1); if (Math.abs(wrap(h.face - q.a)) > .015) { inp.mx = Math.sin(q.a) * .13; inp.mz = Math.cos(q.a) * .13; return; } if (!(g.s.cdT.iceBlock > 0)) bot.hit('rb', .07); } });
  return { steps: o.rounds.map((_, n) => step(n)), world };
}

// ---- standing on something that moves: everybody in the fight is carried down the river together
export function river(c, o) { c.step((g, dt) => { const s = g.s; if (!o.while(g) || !s.fight) return; const A = s.fight.arena, v = s.vars.flow = Math.min(1, (s.vars.flow || 0) + dt * .3), left = o.to - A.z, dz = Math.min(left, o.speed * v * Math.min(1, left / 8) * dt); if (dz <= 0) return; A.z += dz; for (const h of g.heroes) { h.z += dz; h.safe.z += dz; } for (const L of [s.foes, s.shots, s.blocks, s.clouds, s.ice, s.lines]) for (const q of L) q.z += dz; for (const f of s.foes) f.home.z += dz; for (const p of s.trail) p[2] += dz; }); }

// ---- wind that comes down the road at them: a warning, a gust, a pause. Whoever stands behind something keeps what they carry
// while(g): is it blowing at all. lee(g, x, z): is there something else to stand behind. push: how hard it is to stand in the open
export function gale(c, o) {
  const T = (g) => ({ calm: by(g, { easy: 6.4, medium: 4.8, hard: 3.6 }) * (o.calm || 1), warn: 1.7, blow: by(g, { easy: 1.8, medium: 2.4, hard: 3 }) });
  c.wind = (g) => { const v = g.s.vars.gale; if (!v || !v.on) return { k: 'none', left: 9 }; const t = T(g); return v.t < t.calm ? { k: 'calm', left: t.calm - v.t } : v.t < t.calm + t.warn ? { k: 'warn', left: t.calm + t.warn - v.t } : { k: 'blow', left: t.calm + t.warn + t.blow - v.t }; };
  c.windYaw = (g, h) => g.world.at(g.world.progress(h.x, h.z, g.s.prog, h.y).d).yaw;
  // behind Michael, when he stands still and has his face to it; braced he covers more
  c.leeOf = (g, h, m) => { if (m === h || m.caught || Math.hypot(m.vx, m.vz) > 1.6) return false; const a = c.windYaw(g, h), dx = m.x - h.x, dz = m.z - h.z, u = dx * Math.sin(a) + dz * Math.cos(a), v = dx * Math.cos(a) - dz * Math.sin(a), k = m.act && m.act.k === 'brace' ? 1.35 : 1; return u > .1 && u < 3.1 * k && Math.abs(v) < 1.25 * k; };
  c.sheltered = (g, h) => c.leeOf(g, h, g.s.heroes.michael) || !!(o.lee && o.lee(g, h.x, h.z, h)) || g.s.blocks.some((b) => { const a = c.windYaw(g, h), dx = b.x - h.x, dz = b.z - h.z, u = dx * Math.sin(a) + dz * Math.cos(a), v = dx * Math.cos(a) - dz * Math.sin(a); return b.k === 'ice' && u > .2 && u < 2.6 && Math.abs(v) < 1.2; });
  c.step((g, dt) => { const s = g.s, on = o.while(g) && !s.scene && !g.fighting(), v = s.vars.gale || (s.vars.gale = { t: 0, k: '', on: 0 }); if (!on) { v.on = 0; v.t = 0; v.k = ''; return; } v.on = 1; v.t += dt; const t = T(g); if (v.t > t.calm + t.warn + t.blow) v.t = 0; const q = c.wind(g); if (q.k !== v.k) { v.k = q.k; if (q.k !== 'calm') g.ev(q.k === 'warn' ? 'galewarn' : 'gale', { time: q.left }); }
    if (q.k !== 'blow' || !o.push) return; for (const h of g.heroes) { if (h.caught || o.free && o.free(g, h) || c.sheltered(g, h) || h.act && h.act.k === 'brace') continue; const a = c.windYaw(g, h), p = by(g, o.push) * dt; h.x -= Math.sin(a) * p; h.z -= Math.cos(a) * p; } });
  // the family closes up behind him; a bot does what a person learns to do
  c.huddle = (g, h, inp, go, press) => { const q = c.wind(g); if (q.k !== 'blow' && !(q.k === 'warn' && q.left < 1.4)) return null; const d = g.s.heroes.daniel, m = g.s.heroes.michael, a = c.windYaw(g, d), f = [Math.sin(a), Math.cos(a)]; if (h === m) { const x = d.x + f[0] * 1.5, z = d.z + f[1] * 1.5; if (go(x, z, .5) < .6) { inp.mx = inp.mz = 0; h.face = a; press('b', .5); } return inp; } const i = IDS.indexOf(h.id); if (h === d && !g.isPlayer('michael')) return inp; go(m.x - f[0] * 1.4 + f[1] * (i - 1) * .55, m.z - f[1] * 1.4 - f[0] * (i - 1) * .55, .3); return inp; };
  c.windBot = (g, h, inp, bot) => { const q = c.wind(g); if (q.k !== 'blow' && !(q.k === 'warn' && q.left < 1.3 - bot.o.react)) return false; if (h.id === 'michael') { if (h.act && h.act.k === 'brace' || q.left < .3) { inp.b = q.left > .1 ? 1 : 0; return true; } const a = c.windYaw(g, h); if (Math.abs(wrap(h.face - a)) > .3) { inp.mx = Math.sin(a) * .2; inp.mz = Math.cos(a) * .2; } else inp.b = 1; return true; } if (h.id === 'daniel' && q.k === 'blow') inp.y = 1; return true; };
}

// ---- how loud somebody is: walking is a little, running is more, a crust of ice breaks, and hands held make one set of footsteps out of four. Gives metres
export const noise = (g, h, crust = false) => { const v = Math.hypot(h.vx, h.vz), hold = g.s.hold.on; if (h.act && !h.act.free) return 12; return (h.on ? v * (hold ? .85 : 2.1) * (crust ? 2.2 : 1) : 5) * by(g, { easy: .75, medium: 1, hard: 1.15 }); };
