// How people and creatures move through the world: walking, jumping, falling, and never getting lost.
import { groundAt, pushOut, waterAt } from './world.js';
import { T } from './tune.js';
const W = T.world;
export function moveBody(g, b, dt, opt = {}) {
  const w = g.world, st = g.s, step = opt.step ?? W.stepUp, wasOn = b.on;
  const sp = Math.hypot(b.vx, b.vz) * dt, n = Math.max(1, Math.ceil(sp / .25)), sx = b.vx * dt / n, sz = b.vz * dt / n; b.hitWall = null;
  for (let i = 0; i < n; i++) { const ox = b.x, oz = b.z; b.x += sx; b.z += sz;
    if (!opt.ghost) { const hit = pushOut(w, st, b, step); if (hit) b.hitWall = hit; }
    // steep hillsides stop the way up, never the way along
    const h1 = w.height(b.x, b.z); if (h1 > w.height(ox, oz) && b.y < h1 + .6) { const m = Math.hypot(sx, sz) || 1, q = .45, up = w.height(b.x + sx / m * q, b.z + sz / m * q) - Math.max(b.y, h1 - .1); if (up > q * 1.12 || h1 - b.y > step) { const g_ = w.slope(b.x, b.z), l = Math.hypot(g_[0], g_[1]) || 1, ux = g_[0] / l, uz = g_[1] / l, into = (b.x - ox) * ux + (b.z - oz) * uz; if (into > 0 && !groundAt(w, st, b.x, b.z, b.y + step).solid) { b.x -= ux * into * 1.02; b.z -= uz * into * 1.02; b.hitWall = b.hitWall || HILL; } } } }
  if (opt.fly) { b.y += b.vy * dt; const gr = groundAt(w, st, b.x, b.z, b.y + 1).y; if (b.y < gr) { b.y = gr; b.vy = 0; } b.on = b.y <= gr + .02; return; }
  if (b.run > 0) { b.vy = 0; b.on = false; return; }                       // Wind Run: along walls, over water
  b.vy -= W.gravity * dt * (b.glide ? 0 : 1); if (b.glide) b.vy = Math.max(b.vy - 9 * dt, -T.dragons.gale.sink); if (b.vy < -28) b.vy = -28;
  const y0 = b.y; b.y += b.vy * dt; const lim = Math.max(y0, b.y) + step, gr = groundAt(w, st, b.x, b.z, lim, opt.grow ?? .12);
  if (b.y <= gr.y || (wasOn && b.vy <= 0 && b.y - gr.y < .45)) { if (!wasOn && b.vy < -6) g.ev('land', { id: b.id, v: -b.vy, surf: gr.surf }); b.y = gr.y; b.vy = 0; b.on = true; b.surf = gr.surf; b.onSolid = gr.solid && gr.solid.mover ? gr.solid.mover : ''; }
  else b.on = false;
  // carried by whatever moves underneath
  if (b.on && b.onSolid) { const p = st.parts[b.onSolid]; if (p && p.vx !== undefined) { b.x += p.vx * dt; b.z += (p.vz || 0) * dt; if (p.vy > 0) b.y += p.vy * dt; } }
  b.wet = waterAt(w, st, b.x, b.z) - b.y;
}
const HILL = { hill: true }, DEEP = 4.5;
// the last firm piece of the road that the family has reached. Whoever fell backward into a hole they had left behind comes up on the side they came from
export function roadBack(g, h) { for (let d = h ? Math.max(g.s.prog, g.world.progress(h.safe.x, h.safe.z, g.s.prog, h.safe.y).d) : g.s.prog, n = 0; n < 60 && d > 0; d -= .7, n++) { const p = g.world.at(d), q = groundAt(g.world, g.s, p.x, p.z, p.y + 1.2), y = q.y; if (Math.abs(y - p.y) > .7 || q.solid && (q.solid.when || q.solid.mover) || waterAt(g.world, g.s, p.x, p.z) > y + .25) continue; let ok = true; for (const [a, c] of [[.9, 0], [-.9, 0], [0, .9], [0, -.9]]) if (y - groundAt(g.world, g.s, p.x + a, p.z + c, y + .6).y > 1.2) { ok = false; break; } if (ok) return { x: p.x, y, z: p.z }; } return null; }
// is there a hole in the road just ahead that is wider than a jump?
function gapAhead(g) { let n = 0; for (let d = g.s.prog; d < g.s.prog + 14; d += .7) { const p = g.world.at(d); if (p.y - groundAt(g.world, g.s, p.x, p.z, p.y + 1.2).y > 3) n++; else if (n) break; } return n * .7 > 5; }
// back to the last safe place, with a hand up
export function rescueFall(g, h) { const tr = g.s.trail, own = g.isPlayer(h.id) || h.ai.asked || !tr.length || Math.abs(tr[tr.length - 1][1] - h.safe.y) < 1 && Math.hypot(tr[tr.length - 1][0] - h.safe.x, tr[tr.length - 1][2] - h.safe.z) < 6; if (!own) { const q = tr[Math.max(0, tr.length - 2 - { joshua: 0, daniel: 1, vanessa: 2, michael: 3 }[h.id])]; h.safe = { x: q[0], y: q[1], z: q[2] }; } const o = own && g.s.players.length > 1 && g.isPlayer(h.id) && g.s.players.map((q) => g.s.heroes[q.hero]).find((q) => q !== h);
  // two people, and one of them is across already: whoever falls twice in a row comes back beside the other
  if (o && !o.caught && g.s.t - (h.fellAt ?? -99) < 15 && Math.hypot(o.safe.x - h.safe.x, o.safe.z - h.safe.z) > 8) { h.safe = { x: o.safe.x, y: o.safe.y, z: o.safe.z }; h.fellAt = -99; } else h.fellAt = g.s.t;
  // three falls in a short time from the same spot: the way back up to the road, as far along it as the family has come. Nobody is left on the wrong side of a hole
  if (g.isPlayer(h.id)) { const near = h.fallAt && Math.hypot(h.fallAt.x - h.safe.x, h.fallAt.z - h.safe.z) < 4 && g.s.t - h.fallAt.t < 12; h.fallAt = { x: h.safe.x, z: h.safe.z, t: g.s.t, n: near ? h.fallAt.n + 1 : 1 }; const wide = h.id !== 'joshua' && h.fallAt.n > 1 && !g.s.heroes.joshua.caught && !g.isPlayer('joshua') && !(g.def.only && g.def.only(g)) && gapAhead(g); if (wide) { g.s.needs = { id: 'joshua', t: g.s.t }; g.ev('needs', { id: 'joshua', from: h.id }); } if (h.fallAt.n > 2) { const q = roadBack(g, h); if (q) { h.safe = q; h.fallAt = null; } } }
  const p = h.safe; h.x = p.x; h.z = p.z; h.y = p.y + .05; h.vx = h.vy = h.vz = 0; h.act = null; h.run = 0; h.glide = false; h.still = .5; h.invuln = 1.2; g.ev('fell', { id: h.id }); if (g.isPlayer(h.id)) g.s.count.falls++; }
// how far below the road somebody stands, measured against the lowest piece of it near by
const below = (g, h) => { let y = 1e9; for (let d = g.s.prog - 24; d <= g.s.prog + 24; d += 4) y = Math.min(y, g.world.at(Math.max(0, Math.min(g.world.length, d))).y); return y - h.y; };
export function noteSafe(g, h, dt) {
  // at the bottom of a hole one can climb down into bit by bit but not out of: after a while the way back up. In a fight only from far down: a stair with a guardian over it is a fight too
  if (h.on && g.isPlayer(h.id) && !g.s.scene && !h.caught) { h.deepT = (h.deepT || 0) + dt; if (h.deepT > 1) { h.deepT = 0; h.deep = below(g, h) > (g.fighting() ? DEEP + 6 : DEEP) ? (h.deep || 0) + 1 : 0; if (h.deep > 5) { const q = roadBack(g, h); h.deep = 0; if (q) { h.safe = q; rescueFall(g, h); return; } } } }
  if (h.on && h.wet < .35 && !h.run) { h.safeT = (h.safeT || 0) + dt; if (h.safeT > .35) { h.safeT = 0; const e = 1.1; let ok = !(groundAt(g.world, g.s, h.x, h.z, h.y + .3).solid || h).brittle; for (const [a, c] of [[e, 0], [-e, 0], [0, e], [0, -e]]) { const q = groundAt(g.world, g.s, h.x + a, h.z + c, h.y + .4); if (h.y - q.y > 1.4 || waterAt(g.world, g.s, h.x + a, h.z + c) > q.y + .4) { ok = false; break; } } if (ok && !h.onSolid && h.y > g.world.voidY + 2) h.safe = { x: h.x, y: h.y, z: h.z }; } }
  if (h.wet > .75 && !h.run) { g.ev('splash', { id: h.id, x: h.x, y: h.y, z: h.z }); rescueFall(g, h); }
  else if (h.y < h.safe.y - g.world.fall || h.y < g.world.voidY) rescueFall(g, h);
}
