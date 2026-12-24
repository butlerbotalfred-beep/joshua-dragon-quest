// The Little Helper: the firefly out of the Keeper's lantern, for somebody who is four, or eighty.
// One stick and one button. It cannot be hurt, cannot be lost and cannot be in the way. The button makes it shine.
import { FOUND, setPart } from './parts.js';
import { dist } from '../core/math.js';
export const FLY = { speed: 7.5, far: 9, gap: .8, wake: 5, see: 9, startle: 3.4, still: 1, again: 5 };
const button = (i) => !!(i.a || i.x || i.y || i.b || i.rb || i.rt);
export function addHelper(g) { const s = g.s, l = g.leader(), L = s.helpers = s.helpers || []; if (L.length > 1) return -1; L.push({ x: l.x + .8, y: l.y + 1.6, z: l.z, vx: 0, vz: 0, wait: 0, idle: 9, down: 1 }); s.story.helper = 1; g.ev('helper', { n: L.length - 1, x: l.x, y: l.y + 1.6, z: l.z }); return L.length - 1; }
export function dropHelper(g, n) { if (g.s.helpers) g.s.helpers.splice(n, 1); }
export function stepHelpers(g, inputs, dt) {
  const s = g.s; if (!s.helpers || !s.helpers.length) return; const l = g.leader(), quiet = !!(s.scene && s.scene.lock);
  s.helpers.forEach((f, n) => {
    const i = !quiet && inputs[n] || {}, m = Math.hypot(i.mx || 0, i.mz || 0); f.idle = m > .1 ? 0 : f.idle + dt; f.wait = Math.max(0, f.wait - dt);
    // left alone it comes back and goes round whoever is leading
    const a = s.t * .9 + n * 3.1, home = f.idle > 2.5, tx = home ? (l.x + Math.sin(a) * 1.5 - f.x) * 1.6 : (i.mx || 0) * FLY.speed, tz = home ? (l.z + Math.cos(a) * 1.5 - f.z) * 1.6 : (i.mz || 0) * FLY.speed, k = Math.min(1, 7 * dt); f.vx += (tx - f.vx) * k; f.vz += (tz - f.vz) * k; f.x += f.vx * dt; f.z += f.vz * dt;
    const D = Math.hypot(f.x - l.x, f.z - l.z); if (D > FLY.far) { f.x = l.x + (f.x - l.x) * FLY.far / D; f.z = l.z + (f.z - l.z) * FLY.far / D; } f.y += (l.y + 1.6 + Math.sin(s.t * 2.6 + n * 2) * .18 - f.y) * Math.min(1, 5 * dt);
    const on = button(i); if (on && !f.down && !f.wait) shine(g, f); f.down = on ? 1 : 0;
  });
  // a berry that has been woken comes to the family by itself
  if (s.woken) for (const [id, t] of Object.entries(s.woken)) if (s.t > t) { delete s.woken[id]; if (s.parts[id] && s.parts[id].st === 'here') setPart(g, id, FOUND.berry); }
}
function shine(g, f) {
  const s = g.s, l = g.leader(); f.wait = FLY.gap; s.count.shone = (s.count.shone || 0) + 1; g.ev('shine', { x: f.x, y: f.y, z: f.z });
  for (const p of g.near.parts) { const q = s.parts[p.id]; if (!FOUND[p.k] || !q || q.st === FOUND[p.k] || p.off && p.off(g) || Math.abs(p.y - l.y) > 5) continue; const d = dist(p, f); if (d < FLY.see) g.ev('twinkle', { x: p.x, y: p.y, z: p.z, k: p.k, id: p.id }); if (p.k === 'berry' && d < FLY.wake && q.st === 'here') { s.woken = s.woken || {}; if (!s.woken[p.id]) { s.woken[p.id] = s.t + .7; g.ev('wake', { id: p.id, x: p.x, y: p.y, z: p.z }); } } }
  // a foe looks round for a second, and is not surprised twice in a row
  for (const e of s.foes) if (!e.gone && !e.hidden && !e.boss && !e.own && !e.cracked && !(e.dazzled > s.t) && (e.st === 'roam' || e.st === 'wind') && dist(e, f) < FLY.startle) { e.dazzled = s.t + FLY.again; e.st = 'rest'; e.t = (e.after || 1) - FLY.still; g.ev('startled', { id: e.id, x: e.x, y: e.y + (e.h || 1), z: e.z }); }
}
// a test player who is four: flies about and shines at everything
export function smallHands(r) { let t = 0, a = 0; return (g) => { t -= 1 / 60; if (t <= 0) { t = .5 + r() * 2; a = r() * 6.283; } return { mx: Math.sin(a), mz: Math.cos(a), a: g.s.n % 50 < 6 ? 1 : 0 }; }; }
