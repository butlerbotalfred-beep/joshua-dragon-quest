// Small math used everywhere. Angles: yaw 0 looks along +z, and grows toward +x.
export const TAU = Math.PI * 2;
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const wrap = (a) => { while (a > Math.PI) a -= TAU; while (a < -Math.PI) a += TAU; return a; };
export const yawTo = (ax, az, bx, bz) => Math.atan2(bx - ax, bz - az);
export const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export const dist3 = (a, b) => Math.hypot(a.x - b.x, (a.y || 0) - (b.y || 0), a.z - b.z);
export const turn = (from, to, max) => { const d = wrap(to - from); return wrap(from + clamp(d, -max, max)); };
export const approach = (v, to, step) => v < to ? Math.min(to, v + step) : Math.max(to, v - step);
// Value noise that is the same on every machine: only integers and multiplication.
const hash = (x, y, s) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(s, 2147483647 - 58); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export const noise2 = (x, y, s = 1) => { const X = Math.floor(x), Y = Math.floor(y), fx = x - X, fy = y - Y, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy); return lerp(lerp(hash(X, Y, s), hash(X + 1, Y, s), u), lerp(hash(X, Y + 1, s), hash(X + 1, Y + 1, s), u), v) * 2 - 1; };
export const fbm2 = (x, y, s = 1, o = 4) => { let r = 0, a = .5, f = 1; for (let i = 0; i < o; i++) { r += a * noise2(x * f, y * f, s + i * 17); a *= .5; f *= 2.03; } return r; };
