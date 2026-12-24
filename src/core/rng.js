// Seeded random numbers. The state is one plain number, so it can live in a save.
export const seedOf = (text) => { let h = 2166136261; for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
export function next(box, key) { let t = (box[key] = (box[key] + 0x6D2B79F5) | 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
export const maker = (seed) => { const b = { s: seed | 0 }; const f = () => next(b, 's'); f.range = (a, c) => a + (c - a) * f(); f.int = (n) => Math.floor(f() * n); f.pick = (l) => l[Math.floor(f() * l.length)]; return f; };
