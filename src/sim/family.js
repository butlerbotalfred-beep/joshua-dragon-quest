// The family's own minds. They press the same buttons as a player: they follow, look after each other, and set things up.
import { T, F, dv, giftOf } from './tune.js';
import { dist, yawTo } from '../core/math.js';
import { blank, knows } from './heroes.js';
import { KINDS } from './parts.js';
import { groundAt, waterAt } from './world.js';
import { moveOf, windOf } from './foes.js';
import { clearOf } from './boss.js';
// where a part is just now: some of them hang on somebody who moves
const spot = (s, d) => ({ x: d.x + s.parts[d.id].ox, z: d.z + s.parts[d.id].oz });
const SLOT = { joshua: 1.6, daniel: 2.4, vanessa: 3.2, michael: 4 };
const loose = (q, y) => q.surf === 'ice' && (q.solid ? q.solid.k === 'ice' : q.y > y + .02);      // ice that drifts or melts, not a frozen river
// a place with floor all round it, so that three people can stand there after each other
const firm = (g, h) => !loose(groundAt(g.world, g.s, h.x, h.z, h.y + .3), g.world.height(h.x, h.z)) && [[.5, 0], [-.5, 0], [0, .5], [0, -.5]].every(([a, c]) => h.y - groundAt(g.world, g.s, h.x + a, h.z + c, h.y + .6).y < .9);
export function stepTrail(g) { const s = g.s, l = g.leader(), tr = s.trail, q = tr[tr.length - 1]; if (!q || Math.hypot(q[0] - l.x, q[2] - l.z) > .6 || Math.abs(q[1] - l.y) > 1) { if (!q || l.on && firm(g, l)) { tr.push([l.x, l.y, l.z]); if (tr.length > 44) tr.shift(); } } }
export function mind(g, h, dt) {
  const s = g.s, A = h.ai, inp = blank(), l = g.leader(); A.t = (A.t || 0) - dt; A.wait = Math.max(0, (A.wait || 0) - dt); if (A.q) { const q = A.q; q[1] -= dt; inp[q[0]] = q[1] > 0 ? 1 : 0; if (q[1] <= -.05) A.q = null; }
  const go = (x, z, near = .5, fast = 1) => { const dx = x - h.x, dz = z - h.z, d = Math.hypot(dx, dz); if (d < near) return d; const k = Math.min(1, d / 1.2) * fast; inp.mx = dx / d * k; inp.mz = dz / d * k; return d; };
  if (h.caught || s.scene && s.scene.lock) return inp;
  if (s.beast && !s.boss && !s.fight) { const off = clearOf(g, h, .3 + .5 * dv(s, 'familyThink')); if (off) { inp.mx = off[0]; inp.mz = off[1]; return inp; } }
  if (A.asked) { const a = A.asked; if (a.x !== undefined) { if (go(a.x, a.z, .35) < .5) inp.mx = inp.mz = 0; } if (a.bond && dist(h, a) < 1.6 && !h.act && !A.q) { const q = s.parts[a.bond], d = g.def.parts[a.bond]; if (q.st === 'loose' && q.by2 !== h.id && q.t > .25 || q.st === 'tight' && a.go) { h.face = yawTo(h.x, h.z, d.x, d.z); press(A, 'x'); } } h.ai.hop = 0; return unstick(g, h, inp, dt, a); }
  // somebody is caught: nothing matters more
  const c = g.heroes.find((o) => o.caught && !o.taken && !(o.ai.saver && o.ai.saver !== h.id && s.heroes[o.ai.saver] && !s.heroes[o.ai.saver].caught && !g.isPlayer(o.ai.saver))); if (c) { if (!c.ai.saver || g.isPlayer(c.ai.saver) || s.heroes[c.ai.saver].caught) { const free = g.heroes.filter((o) => !o.caught && !g.isPlayer(o.id)).sort((a, b) => dist(a, c) - (a.id === 'joshua' ? 6 : 0) - dist(b, c) + (b.id === 'joshua' ? 6 : 0)); c.ai.saver = free[0] ? free[0].id : ''; } if (c.ai.saver === h.id) { if (go(c.x, c.z, 1.6) < 1.9) { inp.mx = inp.mz = 0; inp.rb = 1; A.away = 0; }
      // a floor lies between them and jumping down is no way there, or there is no way at all: after a while they are beside whoever waits
      else if ((A.away = (A.away || 0) + dt) > (Math.abs(c.y - h.y) > 2 ? 4 : 12) && c.on) { const p = beside(g, c, h.id); A.away = 0; if (p) bring(g, h, [p.x, p.y, p.z]); }
      return inp; } A.away = 0; } else A.away = 0;
  // a chapter may have something particular for them to do
  const own = g.def.minds && g.def.minds(g, h, inp, go, (b, t) => press(A, b, t)); if (own) return own;
  // a double knot has been loosened by somebody else: whoever stands nearest takes the other end
  const two = g.near.parts.find((d) => KINDS[d.k].two && s.parts[d.id].st === 'loose' && s.parts[d.id].by2 !== h.id && Math.abs(d.y - h.y) < 1.6); if (two && !g.heroes.some((o) => o !== h && !o.caught && !g.isPlayer(o.id) && o.id !== s.parts[two.id].by2 && dist(o, spot(s, two)) < dist(h, spot(s, two)))) { const q = s.parts[two.id], x = two.x + q.ox, z = two.z + q.oz; if (go(x, z, 1.5) < 2 && !h.act && !A.q) { h.face = yawTo(h.x, h.z, x, z); press(A, 'x'); } return inp; }
  // a fight on another floor is no fight of theirs: first to where the leader is
  const level = (f) => Math.abs(f.y - h.y) < 2.2, calm = (s.boss || s.fight) && !s.foes.some((f) => !f.gone && !f.hidden && !f.noHit && Math.abs(f.y - h.y) < 4) && dist(h, l) > 4; if (calm) { const off = clearOf(g, h, .3 + .5 * dv(s, 'familyThink')); if (off) { inp.mx = off[0]; inp.mz = off[1]; return mindful(g, h, inp); } }   // nobody to hit, and the leader is somewhere else: go after them by the way they took
  if (g.fighting() && !calm && !(Math.abs(l.y - h.y) > 2 && dist(l, h) < 12 && !s.foes.some((f) => !f.gone && !f.hidden && dist(f, h) < 3 && level(f)))) {
    // the fight has moved on to another place and left them behind on a ledge, with nobody near them to hit: after a while they are beside the leader again
    const d = dist(h, l), lost = h.on && l.on && Math.hypot(h.vx, h.vz) < 1 && (d > 22 || d > 12 && Math.abs(l.y - h.y) > 2.2) && !s.foes.some((f) => !f.gone && !f.hidden && dist(f, h) < 6 && level(f)); A.lost = lost ? (A.lost || 0) + dt : 0;
    if (A.lost > 6) { const p = beside(g, l, h.id); A.lost = 0; if (p) { bring(g, h, [p.x, p.y, p.z]); return inp; } }
    return mindful(g, h, fight(g, h, dt, inp, go, l)); }
  // follow where the leader has really walked, so that every jump is one that worked; of two near places on that way the later one counts, or they would dither where the leader turned round
  const tr = s.trail, want = SLOT[h.id] * (s.hold && s.hold.on ? .35 : 1); h.ai.hop = 1; const D = dist(h, l);
  if (D > want) { let k = tr.length - 1, acc = 0; while (k > 0) { acc += Math.hypot(tr[k][0] - tr[k - 1][0], tr[k][2] - tr[k - 1][2]); if (acc >= want) break; k--; } let since = 0; if (A.mark) { since = tr.length - 1; while (since > 0 && (tr[since][0] !== A.mark[0] || tr[since][2] !== A.mark[1])) since--; if (!since) A.mark = null; } /* once helped over a gap, the way before it no longer counts */ let bi = -1, bd = 1e9; const near = []; for (let i = 0; i <= k; i++) { if (i < since) { near.push(1e9); continue; } const e = Math.hypot(tr[i][0] - h.x, tr[i][2] - h.z) + Math.abs(tr[i][1] - h.y) * .6; if (e < bd) bd = e; near.push(e); } for (let i = 0; i <= k; i++) if (near[i] <= bd + .6) bi = i; const side = { joshua: -.7, daniel: .9, vanessa: -1.25, michael: 1.5 }[h.id]; const a = Math.atan2(l.x - h.x, l.z - h.z), narrow = g.narrow(h) ? 0 : 1; let i = Math.min(k, bi + (bd < 2.3 ? 2 : 0)); while (i < k && i >= 0 && Math.hypot(tr[i][0] + Math.cos(a) * side * narrow - h.x, tr[i][2] - Math.sin(a) * side * narrow - h.z) < .6) i++; let br = 0; for (let q = Math.max(1, bi + 1); q <= Math.min(tr.length - 1, i + 1); q++) if (Math.hypot(tr[q][0] - tr[q - 1][0], tr[q][2] - tr[q - 1][2]) > 4.6) { br = q; break; } if (br && l.on) { A.gap = (A.gap || 0) + dt; if (A.gap > .9 + .25 * SLOT[h.id]) { A.gap = 0; A.mark = [tr[br][0], tr[br][2]]; bring(g, h, tr[br]); return inp; } if (bd < 1.2 || bi >= br - 2) return inp; i = Math.min(i, br - 1); } else A.gap = 0; const to = tr[i] || [l.x, l.y, l.z]; go(to[0] + Math.cos(a) * side * narrow, to[2] - Math.sin(a) * side * narrow, .3, D > want + 2.5 ? 1 : .8); if (to[1] > h.y + .5 && h.on) inp.a = 1; }
  return unstick(g, h, inp, dt, null, l, D);
}
// over a gap that only the leader could cross: they are with them again on the far side
function bring(g, h, p) { h.x = p[0]; h.y = p[1] + .05; h.z = p[2]; h.vx = h.vz = h.vy = 0; h.act = null; h.safe = { x: p[0], y: p[1], z: p[2] }; h.ai.stuck = 0; h.ai.fetched = 1.6; g.ev('caughtup', { id: h.id }); }
// a free place to stand next to somebody, on the same floor
function beside(g, l, id) { const t0 = l.face + { joshua: 2.2, daniel: -2.2, vanessa: 2.9, michael: -2.9 }[id]; for (const r of [1.3, 1.9, .9]) for (let i = 0; i < 8; i++) { const a = t0 + i * .785, x = l.x + Math.sin(a) * r, z = l.z + Math.cos(a) * r, y = groundAt(g.world, g.s, x, z, l.y + .6).y; if (Math.abs(y - l.y) < .5 && !g.heroes.some((q) => Math.hypot(q.x - x, q.z - z) < .5 && Math.abs(q.y - y) < 1)) return { x, y, z }; } return null; }
function unstick(g, h, inp, dt, ask, l, D) {
  const A = h.ai; if (g.s.vars.quiet && !ask) { const m = Math.hypot(inp.mx, inp.mz); if (m > .4) { inp.mx *= .4 / m; inp.mz *= .4 / m; } } const moving = Math.hypot(inp.mx, inp.mz) > .3; if (moving && Math.hypot(h.vx, h.vz) < 1 && h.on) A.stuck = (A.stuck || 0) + dt; else A.stuck = Math.max(0, (A.stuck || 0) - dt * 2);
  // to and fro between two places on the leader's way, where they once turned round: that counts as being stuck too
  if (!ask && l && moving && D > 7) { if (!A.pace || Math.hypot(A.pace[0] - h.x, A.pace[1] - h.z) > 1.4) A.pace = [h.x, h.z, 0]; else if ((A.pace[2] += dt) > 3) { A.pace = null; A.stuck = 9; } } else if (A.pace) A.pace = null;
  // nobody in the family walks into deep water: they stop at the edge, and are fetched if the way is no longer there
  if (moving && h.on && h.wet < .35) { const m = Math.hypot(inp.mx, inp.mz), x = h.x + inp.mx / m * .9, z = h.z + inp.mz / m * .9, y = groundAt(g.world, g.s, x, z, h.y + .5).y; if (waterAt(g.world, g.s, x, z) - y > .8) { inp.mx = inp.mz = 0; A.stuck = (A.stuck || 0) + dt * 3; } }
  if (A.stuck > .5 && A.stuck < .8 && h.on) inp.a = 1;
  // the leader is up on something and the way there cannot be walked: after a few breaths they are up there too
  A.under = l && !ask && l.on && Math.abs(l.vy) < 1 && l.y - h.y > 2.2 && D < 14 ? (A.under || 0) + dt : 0; if (A.under > 5) { const p = beside(g, l, h.id); A.under = 0; if (p) { h.x = p.x; h.y = p.y + .05; h.z = p.z; h.vx = h.vz = h.vy = 0; h.safe = { x: h.x, y: h.y, z: h.z }; A.stuck = 0; g.ev('caughtup', { id: h.id }); return inp; } }
  // asked to be somewhere on another floor altogether: they come up beside the leader first
  const L = g.leader(); A.low = ask && ask.y !== undefined && h.on && L.on && L.id !== h.id && Math.abs(ask.y - h.y) > 5 && Math.abs(L.y - h.y) > 5 ? (A.low || 0) + dt : 0; if (A.low > 4) { const p = beside(g, L, h.id); A.low = 0; if (p) { bring(g, h, [p.x, p.y, p.z]); return inp; } }
  // asked onto the leader's floor and walking about under it, on a stair that winds: after a while they are there
  A.late = ask && ask.y !== undefined && Math.abs(ask.y - h.y) > .7 && Math.abs(L.y - ask.y) < 2.5 ? (A.late || 0) + dt : Math.max(0, (A.late || 0) - dt); if (A.late > 7 && L.on) { A.late = 0; bring(g, h, [ask.x, ask.y, ask.z]); return inp; }
  // asked to a place and for a long time no nearer to it, a gorge or a wall between: they get there by some way of their own
  if (ask) { const d = Math.hypot(ask.x - h.x, ask.z - h.z); if (!(d > (A.best ?? 1e9) - .5)) { A.best = d; A.slow = 0; } else if (d > 1.5) A.slow = (A.slow || 0) + dt; if (A.slow > 12 && h.on) { A.best = undefined; A.slow = 0; bring(g, h, [ask.x, ask.y ?? g.world.height(ask.x, ask.z), ask.z]); return inp; } } else if (A.slow) { A.slow = 0; A.best = undefined; }
  const far = l && (D > T.family.teleportBehind || Math.abs(l.y - h.y) > 5 && D > 5); A.fetched = Math.max(0, (A.fetched || 0) - dt); if ((A.stuck > 2.2 || far && l.on) && !A.fetched) { A.fetched = 1.6; A.stuck = 0; if (ask) { h.x = ask.x; h.z = ask.z; h.y = ask.y ?? g.world.height(ask.x, ask.z); } else if (l) { const T_ = g.s.trail; let n = Math.max(0, T_.length - 5 - { joshua: 0, daniel: 1, vanessa: 2, michael: 3 }[h.id]); for (let q = T_.length - 1; q > n; q--) if (Math.hypot(T_[q][0] - T_[q - 1][0], T_[q][2] - T_[q - 1][2]) > 4.6) { n = q; break; } const p = T_[n]; h.x = p[0]; h.y = p[1] + .05; h.z = p[2]; } h.vx = h.vz = h.vy = 0; h.safe = { x: h.x, y: h.y, z: h.z }; g.ev('caughtup', { id: h.id }); }
  return inp;
}
// in a fight nobody steps over an edge
function mindful(g, h, inp) { const m = Math.hypot(inp.mx, inp.mz); if (m < .2 || !h.on) return inp; const deep = (a, b) => [.7, 1.3].some((e) => h.y - groundAt(g.world, g.s, h.x + a * e, h.z + b * e, h.y + .6).y > 2.2), x = inp.mx / m, z = inp.mz / m; if (!deep(x, z)) return inp; for (const e of [1.9, 2.6, 3.2]) if (Math.abs(groundAt(g.world, g.s, h.x + x * e, h.z + z * e, h.y + .8).y - h.y) < .8) { inp.a = 1; return inp; } for (const t of [.6, -.6, 1.2, -1.2]) { const c = Math.cos(t), q = Math.sin(t), a = x * c + z * q, b = z * c - x * q; if (!deep(a, b)) { inp.mx = a * m * .8; inp.mz = b * m * .8; return inp; } } inp.mx = inp.mz = 0; return inp; }
const press = (A, b, t = .06) => { if (!A.q) A.q = [b, t]; };
function fight(g, h, dt, inp, go, l) {
  const s = g.s, A = h.ai, foes = s.foes.filter((f) => !f.gone && !f.hidden && !f.noHit && !f.stone && (Math.abs(f.y - h.y) < 2.2 || f.fly)); h.ai.hop = 0; const off = (s.boss || s.beast) && clearOf(g, h, .3 + .5 * dv(s, 'familyThink')); if (off) { inp.mx = off[0]; inp.mz = off[1]; return inp; } if (!foes.length) { if (dist(h, l) > 4) go(l.x, l.z, 3); return inp; }
  // danger first: step out of the way of whatever is about to land
  for (const f of foes) { const mv = !f.boss && moveOf(f); if (f.st === 'wind' && mv) { const left = windOf(g, f, mv) - f.t, D = dist(f, h), aimed = f.tgt === h.id || mv.shape === 'ring' && D < mv.reach + 1; if (aimed && D < (mv.range || 4) + 1.5 && left < .16 && left > 0 && !A.dodged) { A.dodged = .8; if (g.rnd('f') < dv(s, 'familyThink')) { if (h.id === 'michael') { h.face = yawTo(h.x, h.z, f.x, f.z); press(A, 'b', .5); } else { inp.mx = Math.cos(f.face) * f.side; inp.mz = -Math.sin(f.face) * f.side; press(A, 'b'); } return inp; } } } }
  if (A.dodged) A.dodged = Math.max(0, A.dodged - dt);
  if (A.t <= 0 || !foes.some((f) => f.id === A.foe)) { A.t = .35 + .3 * g.rnd('f'); A.foe = choose(g, h, foes, l); }
  const f = foes.find((q) => q.id === A.foe) || foes[0], D = dist(f, h) - f.r, keep = h.id === 'daniel' ? 6.5 : h.id === 'vanessa' ? 4 : h.id === 'joshua' ? 1.1 : 1.5;
  const far = s.stance === 'protect' && dist(h, l) > T.family.protectRadius; if (s.stance === 'stay') { inp.mx = inp.mz = 0; } else if (far) go(l.x, l.z, 2); else if (A.wait > .35 && h.id !== 'michael') { const a = yawTo(f.x, f.z, h.x, h.z) + .5 * f.side; go(f.x + Math.sin(a) * (keep + 2.4), f.z + Math.cos(a) * (keep + 2.4), .8, .8); } else if (D > keep + .4) go(f.x, f.z, .3); else if (D < keep - 2 && h.id !== 'joshua') { const a = yawTo(f.x, f.z, h.x, h.z); go(h.x + Math.sin(a) * 2, h.z + Math.cos(a) * 2, .2); }
  if (A.wait <= 0 && !h.act && !A.q) { const face = yawTo(h.x, h.z, f.x, f.z), pace = 1.9 - dv(s, 'familyThink'), ready = (k) => knows(g, k) && !(h.cd[k] > 0), [tap] = giftOf[h.id]; const finish = f.cracked && f.cracked.by !== h.id && f.cracked.t > 1.4 && !spare(g, h);
    if (D < 13 && h.id === 'daniel') { h.face = face; if (ready('spark')) { press(A, 'y'); A.wait = pace * .8; } else if (D < 2) { press(A, 'x'); A.wait = pace; } }
    else if (h.id === 'vanessa' && D < 5.6 && ready('frost') && (f.st === 'wind' || f.mark || finish || g.rnd('f') < .05)) { h.face = face; press(A, 'y'); A.wait = pace; }
    else if (h.id === 'joshua' && D < 5.5 && D > 2 && ready('dash') && (f.mark || finish)) { h.face = face; press(A, 'y'); A.wait = pace * .7; }
    else if (h.id === 'michael' && D < 3 && ready('slam')) { h.face = face; press(A, 'y'); A.wait = pace; }
    else if (D < T.strikes[h.id].reach) { h.face = face; press(A, 'x'); A.wait = pace * (h.id === 'joshua' ? .5 : .9); } }
  return inp;
}
// in some of the guardians' trials it is not this one's turn to finish anything; the family knows the rules as well as the player does
const spare = (g, h) => { const T = g.s.trial; return !!T && (T.kind === 'turns' && T.last === h.id || T.kind === 'four' && (T.by[h.id] || 0) >= T.each); };
function choose(g, h, foes, l) { let b = foes[0], bs = 1e9; const no = spare(g, h); for (const f of foes) { let v = dist(f, h); if (g.s.trial && g.s.trial.kind === 'ring' && dist(f, g.s.trial) > 4) v += f.cracked ? 30 : 9; if (f.cracked) v += no ? 30 : f.cracked.by === h.id ? 9 : f.cracked.t > 1.4 ? -7 : 4; if (h.id === 'michael' && f.st === 'wind' && f.tgt !== 'michael') v -= 6; if (h.id === 'vanessa' && f.st === 'wind') v -= 5; if (h.id === 'joshua' && (f.kind === 'archer' || f.kind === 'weaver' || f.kind === 'bellman')) v -= 6; if (h.id === 'daniel' && f.mark) v -= 3; if (h.id === 'daniel') v *= .5; if (F[f.kind] && f.tgt === l.id) v -= 1.5; if (v < bs) { bs = v; b = f; } } return b.id; }
