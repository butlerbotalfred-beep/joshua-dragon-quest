// The ground and everything solid. Built once from a chapter's plan; nothing here changes while playing.
// Moving or changing solids look up the state of a part (state.parts[id]) each time they are asked.
import { clamp, lerp, smooth, fbm2 } from '../core/math.js';
export const CELL = 0.5, HASH = 4;

export class World {
  constructor() { this.solids = []; this.waters = []; this.volumes = []; this.hash = new Map(); this.moving = []; this.route = []; this.areas = []; this.voidY = -14; this.cell = CELL; }

  // ---- the route: a smooth line through the chapter, with height and width at every point
  setRoute(points, opt = {}) {
    const P = points.map(([x, z, y = 0, w = 3]) => ({ x, z, y, w })), out = [], at = (i) => P[clamp(i, 0, P.length - 1)];
    const cr = (a, b, c, d, t) => .5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
    // a short piece between two long ones: its far neighbours would swing the curve past its ends and back, so they are taken as nearer than they are
    const near = (far, end, other, len) => { const e = Math.hypot(far.x - other.x, far.z - other.z), m = len * 6; if (e <= m) return far; const k = m / e; return { x: other.x + (far.x - other.x) * k, z: other.z + (far.z - other.z) * k }; };
    let L = 0;
    for (let i = 0; i < P.length - 1; i++) { const b = at(i), c = at(i + 1), len = Math.hypot(c.x - b.x, c.z - b.z), a = near(at(i - 1), b, c, len), d = near(at(i + 2), c, b, len), n = Math.max(2, Math.ceil(Math.hypot(c.x - b.x, c.z - b.z)));
      for (let k = 0; k < n + (i === P.length - 2 ? 1 : 0); k++) { const t = k / n, q = { x: cr(a.x, b.x, c.x, d.x, t), z: cr(a.z, b.z, c.z, d.z, t), y: lerp(b.y, c.y, smooth(0, 1, t)), w: lerp(b.w, c.w, t), d: 0 }; const l = out[out.length - 1]; if (l) L += Math.hypot(q.x - l.x, q.z - l.z); q.d = L; out.push(q); } }
    this.route = out; this.length = L; this.bank = { kind: 'hill', rise: 5, from: 2, to: 14, ...opt };
    return this;
  }
  at(d, side = 0) { const R = this.route; let lo = 0, hi = R.length - 1; d = clamp(d, 0, this.length); while (hi - lo > 1) { const m = (lo + hi) >> 1; if (R[m].d <= d) lo = m; else hi = m; } const a = R[lo], b = R[hi], t = (d - a.d) / Math.max(1e-6, b.d - a.d), dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz) || 1; const yaw = Math.atan2(dx, dz); return { x: lerp(a.x, b.x, t) - dz / l * side, z: lerp(a.z, b.z, t) + dx / l * side, y: lerp(a.y, b.y, t), w: lerp(a.w, b.w, t), yaw, d }; }
  // how far along the route a place is; hint makes it quick and keeps it from jumping to another bend
  // the nearest piece of road on this very floor, for somebody at the foot of a winding stair (foot: below this height, set by the chapter)
  floor(x, y, z) { const R = this.route; let best = 26 * 26, bi = -1; for (let i = 0; i < R.length; i++) { if (Math.abs(R[i].y - y) > .6) continue; const e = (R[i].x - x) ** 2 + (R[i].z - z) ** 2; if (e < best) { best = e; bi = i; } } return bi < 0 ? null : { d: R[bi].d, off: Math.sqrt(best), i: bi }; }
  progress(x, z, hint = -1, y = null) { const R = this.route; let best = 1e9, bi = 0, a = 0, b = R.length; if (hint >= 0) { const c = this.indexAt(hint); a = Math.max(0, c - 14); b = Math.min(R.length, c + 26); } for (let i = a; i < b; i++) { const e = (R[i].x - x) ** 2 + (R[i].z - z) ** 2 + (y === null ? 0 : (R[i].y - y) ** 2); if (e < best) { best = e; bi = i; } }
    if (hint >= 0 && y !== null && Math.abs(R[bi].y - y) > (y < this.foot ? 1 : 4)) { const q = this.progress(x, z, -1, y); if (q.off < Math.sqrt(best) * .75) return q; const f = y < this.foot && this.floor(x, y, z); if (f) return f; }   // fallen from a high place: the road down here is another part of the road
    return { d: R[bi].d, off: Math.sqrt(best), i: bi }; }
  indexAt(d) { const R = this.route; let lo = 0, hi = R.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (R[m].d <= d) lo = m; else hi = m; } return lo; }

  // ---- the height grid
  // shape(x, z, near) may change the height: near is { d, off, y, w } of the closest point of the route
  build(shape = null, margin = 34, seed = 7) {
    const R = this.route; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const p of [...R, ...this.areas]) { const r = p.r || 0; x0 = Math.min(x0, p.x - r); x1 = Math.max(x1, p.x + r); z0 = Math.min(z0, p.z - r); z1 = Math.max(z1, p.z + r); }
    this.x0 = Math.floor(x0 - margin); this.z0 = Math.floor(z0 - margin); this.nx = Math.ceil((x1 + margin - this.x0) / this.cell) + 1; this.nz = Math.ceil((z1 + margin - this.z0) / this.cell) + 1;
    const { nx, nz } = this, H = this.H = new Float32Array(nx * nz), S = this.S = new Uint8Array(nx * nz), O = this.off = new Float32Array(nx * nz).fill(1e9), V = this.over = new Float32Array(nx * nz), I = this.near_ = new Int32Array(nx * nz);
    // nearest route point by sweeping outward from the line (two passes are enough here)
    for (let i = 0; i < R.length; i++) { const c = Math.round((R[i].x - this.x0) / this.cell), r = Math.round((R[i].z - this.z0) / this.cell); for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { const k = (r + b) * nx + c + a; const e = Math.hypot(this.x0 + (c + a) * this.cell - R[i].x, this.z0 + (r + b) * this.cell - R[i].z); if (e < O[k]) { O[k] = e; I[k] = i; } } }
    const relax = (k, j, x, z) => { if (O[j] > 1e8) return; const p = R[I[j]], e = Math.hypot(x - p.x, z - p.z); if (e < O[k]) { O[k] = e; I[k] = I[j]; } };
    for (let pass = 0; pass < 2; pass++) {
      for (let r = 0; r < nz; r++) for (let c = 0; c < nx; c++) { const k = r * nx + c, x = this.x0 + c * this.cell, z = this.z0 + r * this.cell; if (c) relax(k, k - 1, x, z); if (r) relax(k, k - nx, x, z); if (r && c) relax(k, k - nx - 1, x, z); if (r && c < nx - 1) relax(k, k - nx + 1, x, z); }
      for (let r = nz - 1; r >= 0; r--) for (let c = nx - 1; c >= 0; c--) { const k = r * nx + c, x = this.x0 + c * this.cell, z = this.z0 + r * this.cell; if (c < nx - 1) relax(k, k + 1, x, z); if (r < nz - 1) relax(k, k + nx, x, z); if (r < nz - 1 && c < nx - 1) relax(k, k + nx + 1, x, z); if (r < nz - 1 && c) relax(k, k + nx - 1, x, z); }
    }
    const b = this.bank;
    for (let r = 0; r < nz; r++) for (let c = 0; c < nx; c++) { const k = r * nx + c, x = this.x0 + c * this.cell, z = this.z0 + r * this.cell, p = R[I[k]], over = V[k] = O[k] - p.w; let y = p.y;
      if (over > 0) { const t = smooth(0, b.to - b.from, over - b.from + 1); y += b.kind === 'void' ? (over > .4 ? -18 : 0) : b.kind === 'drop' ? -Math.max(0, over) * 3 : b.kind === 'wall' ? smooth(b.from - .6, b.from + 1.2, over) * b.rise + fbm2(x * .2, z * .2, seed, 3) * t * 2 : t * b.rise + Math.max(0, over - b.to) * .12; }
      y += fbm2(x * .12, z * .12, seed, 3) * (.12 + 1.1 * smooth(1, 12, over)) * (b.kind === 'drop' ? .3 : b.kind === 'void' ? 0 : 1);
      for (const a of this.areas) { const e = Math.hypot(x - a.x, z - a.z); if (e < a.r + a.soft) y = lerp(a.y, y, smooth(a.r, a.r + a.soft, e)); }
      if (shape) { const v = shape(x, z, { d: p.d, off: O[k], y: p.y, w: p.w }, y); if (v !== undefined) y = v; }
      H[k] = y; S[k] = 0; }
    for (const s of this.solids) this.index(s);
    return this;
  }
  area(x, z, r, y, soft = 5) { this.areas.push({ x, z, r, y, soft }); return this; }
  height(x, z) { const fx = clamp((x - this.x0) / this.cell, 0, this.nx - 1.001), fz = clamp((z - this.z0) / this.cell, 0, this.nz - 1.001), c = fx | 0, r = fz | 0, u = fx - c, v = fz - r, k = r * this.nx + c, H = this.H; return (H[k] * (1 - u) + H[k + 1] * u) * (1 - v) + (H[k + this.nx] * (1 - u) + H[k + this.nx + 1] * u) * v; }
  // meters beyond the edge of the way (negative on it), and how far along the route the nearest part of it is
  edge(x, z) { const c = clamp(Math.round((x - this.x0) / this.cell), 0, this.nx - 1), r = clamp(Math.round((z - this.z0) / this.cell), 0, this.nz - 1); return this.over[r * this.nx + c]; }
  along(x, z) { const c = clamp(Math.round((x - this.x0) / this.cell), 0, this.nx - 1), r = clamp(Math.round((z - this.z0) / this.cell), 0, this.nz - 1); return this.route[this.near_[r * this.nx + c]].d; }
  slope(x, z) { const e = .5; return [(this.height(x + e, z) - this.height(x - e, z)), (this.height(x, z + e) - this.height(x, z - e))]; }

  // ---- solids. box: hx, hz half sizes, turned by yaw. cyl: r. y is the bottom, h the height. ramp: y rises by h along its own +z.
  // when: [part, states...] makes it exist only in those states. mover: a part whose x, y, z are added.
  solid(s) { const o = { k: 'box', yaw: 0, h: 1, surf: 'stone', ...s }; if (o.y === undefined) o.y = this.H ? this.height(o.x, o.z) : 0; o.c = Math.cos(o.yaw); o.s = Math.sin(o.yaw); o.rad = o.k === 'cyl' ? o.r : Math.hypot(o.hx, o.hz); this.solids.push(o); if (this.H) this.index(o); return o; }
  index(o) { if (o.indexed) return; o.indexed = true; if (o.mover) { this.moving.push(o); return; } const a = Math.floor((o.x - o.rad - 1) / HASH), b = Math.floor((o.x + o.rad + 1) / HASH), c = Math.floor((o.z - o.rad - 1) / HASH), d = Math.floor((o.z + o.rad + 1) / HASH); for (let i = a; i <= b; i++) for (let j = c; j <= d; j++) { const k = i * 73856093 ^ j * 19349663; let l = this.hash.get(k); if (!l) this.hash.set(k, l = []); if (!l.includes(o)) l.push(o); } }
  near(x, z) { return this.hash.get(Math.floor(x / HASH) * 73856093 ^ Math.floor(z / HASH) * 19349663) || NONE; }
}
const NONE = [];

// is a solid that comes and goes there now?
const live = (o, st) => { if (!o.when) return true; const p = st.parts[o.when[0]]; if (!p) return false; for (let i = 1; i < o.when.length; i++) if (p.st === o.when[i]) return true; return false; };
// top of a solid under a point, or null when the point is not over it. grow makes edges forgiving.
function top(o, x, z, st, grow) { let ox = o.x, oy = o.y, oz = o.z; if (o.mover) { const p = st.parts[o.mover]; ox += p.ox || 0; oy += p.oy || 0; oz += p.oz || 0; } const dx = x - ox, dz = z - oz;
  if (o.k === 'cyl') return dx * dx + dz * dz <= (o.r + grow) * (o.r + grow) ? oy + o.h : null;
  const lx = dx * o.c - dz * o.s, lz = dx * o.s + dz * o.c; if (Math.abs(lx) > o.hx + grow || Math.abs(lz) > o.hz + grow) return null; return o.k === 'ramp' ? oy + o.h * clamp((lz + o.hz) / (2 * o.hz), 0, 1) : oy + o.h; }

const G = { y: 0, surf: 'earth', solid: null, slope: 0 };
// the highest thing at or below `limit` under a point
export function groundAt(w, st, x, z, limit, grow = .12) {
  G.y = w.height(x, z); G.surf = w.surfaceAt ? w.surfaceAt(x, z) : 'earth'; G.solid = null; if (G.y > limit + 1.5 && !w.roofed) { /* inside a hill: still the hill */ }
  const L = w.near(x, z); for (let i = 0; i < L.length + w.moving.length; i++) { const o = i < L.length ? L[i] : w.moving[i - L.length]; if (o.pass || !live(o, st)) continue; const t = top(o, x, z, st, grow); if (t !== null && t <= limit && t > G.y) { G.y = t; G.surf = o.surf; G.solid = o; } }
  for (let i = 0; i < st.ice.length; i++) { const d = st.ice[i]; if ((x - d.x) ** 2 + (z - d.z) ** 2 < 1.1 && d.y <= limit && d.y > G.y) { G.y = d.y; G.surf = 'ice'; G.solid = null; } }
  for (let i = 0; i < st.blocks.length; i++) { const b = st.blocks[i], t = b.y + b.h; if (Math.abs(x - b.x) < b.r + grow && Math.abs(z - b.z) < b.r + grow && t <= limit && t > G.y && !b.held) { G.y = t; G.surf = b.k === 'ice' ? 'ice' : 'stone'; G.solid = b; } }
  return G;
}
// pushes an upright body out of whatever is too high to step on. Returns the solid that was touched.
export function pushOut(w, st, b, step, self = null) {
  let hit = null; const L = w.near(b.x, b.z), n = L.length, m = n + w.moving.length;
  for (let i = 0; i < m; i++) { const o = i < n ? L[i] : w.moving[i - n]; if (!live(o, st) || o.pass) continue; if (o.only && o.only === b.id) continue;
    let ox = o.x, oy = o.y, oz = o.z; if (o.mover) { const p = st.parts[o.mover]; ox += p.ox || 0; oy += p.oy || 0; oz += p.oz || 0; }
    if (oy > b.y + b.h - .05) continue; const dx = b.x - ox, dz = b.z - oz;
    if (o.k === 'cyl') { if (oy + o.h <= b.y + step) continue; const r = o.r + b.r, e = dx * dx + dz * dz; if (e < r * r) { const l = Math.sqrt(e) || .001; b.x = ox + dx / l * r; b.z = oz + dz / l * r; hit = o; } continue; }
    const lx = dx * o.c - dz * o.s, lz = dx * o.s + dz * o.c, qx = clamp(lx, -o.hx, o.hx), qz = clamp(lz, -o.hz, o.hz); const t = o.k === 'ramp' ? oy + o.h * clamp((qz + o.hz) / (2 * o.hz), 0, 1) : oy + o.h; if (t <= b.y + step) continue;
    let ex = lx - qx, ez = lz - qz; const e = ex * ex + ez * ez; if (e >= b.r * b.r) continue; let nx, nz;
    if (e > 1e-8) { const l = Math.sqrt(e); nx = qx + ex / l * b.r; nz = qz + ez / l * b.r; } else { const px = o.hx + b.r - Math.abs(lx), pz = o.hz + b.r - Math.abs(lz); if (px < pz) { nx = Math.sign(lx || 1) * (o.hx + b.r); nz = lz; } else { nx = lx; nz = Math.sign(lz || 1) * (o.hz + b.r); } }
    b.x = ox + nx * o.c + nz * o.s; b.z = oz - nx * o.s + nz * o.c; hit = o; }
  for (let i = 0; i < st.blocks.length; i++) { const o = st.blocks[i]; if (o === self || o.held || o.y + o.h <= b.y + step || o.y > b.y + b.h) continue; const dx = b.x - o.x, dz = b.z - o.z, px = o.r + b.r - Math.abs(dx), pz = o.r + b.r - Math.abs(dz); if (px > 0 && pz > 0) { if (px < pz) b.x += Math.sign(dx || 1) * px; else b.z += Math.sign(dz || 1) * pz; hit = o; } }
  return hit;
}
// water: { x, z, hx, hz, yaw?, y (surface), part? } - part gives a changing level (part.oy) and may freeze it (state 'frozen')
export function waterAt(w, st, x, z) { for (const v of w.waters) { const dx = x - v.x, dz = z - v.z, c = v.c ?? (v.c = Math.cos(v.yaw || 0)), s = v.s ?? (v.s = Math.sin(v.yaw || 0)); if (Math.abs(dx * c - dz * s) > v.hx || Math.abs(dx * s + dz * c) > v.hz) continue; const p = v.part && st.parts[v.part]; if (p && (p.st === 'frozen' || p.st === 'dry')) continue; return v.y + (p ? p.oy || 0 : 0); } return -1e9; }
export { live };
