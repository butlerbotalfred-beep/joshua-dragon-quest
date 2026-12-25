// What several chapters under the mountain share: floors that are too hot to stand on, and ash that moves.
import { clamp } from '../core/math.js';
import { hurtHero } from './combat.js';
// a hot floor. hot(g): is it still hot at all. cool(g, x, z): is this spot cool. secs: how long a person can stand it. back(g, h): where they are brought when they cannot.
export function heat(c, o) {
  c.step((g, dt) => {
    const s = g.s; if (!o.while(g)) { for (const h of g.heroes) if (h.heat) h.heat = 0; return; }
    for (const h of g.heroes) { const cool = h.y > (o.top ?? 1.4) && h.on || o.cool(g, h.x, h.z, h), me = g.isPlayer(h.id), was = h.heat || 0; h.heat = clamp(was + (cool ? -1.4 : me ? 1 / o.secs[s.diff] : .1) * dt, 0, 1); if (me && was < .5 && h.heat >= .5) g.ev('hotfeet', { id: h.id, x: h.x, y: h.y, z: h.z });
      if (me && h.heat >= 1) { h.heat = 0; const p = o.back ? o.back(g, h) : null; g.ev('scorch', { id: h.id, x: h.x, y: h.y, z: h.z }); hurtHero(g, h, 10, null, { soft: 1 }); if (!p) continue; if (s.players.length > 1) { h.x = p.x; h.z = p.z; h.y = (p.y || 0) + .05; h.vx = h.vz = 0; h.act = null; } else g.place(p.x, p.y || 0, p.z, p.yaw || 0); h.still = .5; } } });
}
// of two players, the one in front along +z
export const ahead = (g) => g.s.players.map((p) => g.s.heroes[p.hero]).reduce((a, b) => (b.z > a.z ? b : a));
// the nearest point on a line of points, and how far away it is
export function onLine(P, x, z) { let best = { d: 1e9 }; for (let i = 0; i < P.length - 1; i++) { const [ax, az] = P[i], [bx, bz] = P[i + 1], dx = bx - ax, dz = bz - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz), 0, 1), px = ax + dx * t, pz = az + dz * t, d = Math.hypot(x - px, z - pz); if (d < best.d) best = { d, x: px, z: pz, i, t, yaw: Math.atan2(dx, dz) }; } return best; }
