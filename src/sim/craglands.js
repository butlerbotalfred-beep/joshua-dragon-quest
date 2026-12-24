// What several chapters in the Craglands share: ranks that stand until somebody wakes them, somebody who is busy elsewhere, light that goes in straight lines, and scales.
import { dist, yawTo, wrap } from '../core/math.js';
import { startFight, stepFight } from './beats.js';
import { inCloud } from './foes.js';
import { setPart } from './parts.js';
export { by, pressed, off, look, IDS, noise } from './frostpeak.js';

// ---- a small fight inside another beat. L[id] = { at(g), r, foes: { easy, medium, hard }, won(g), place }
export function skirmishes(c, L) {
  c.wake = (g, id) => { const q = L[id]; startFight(g, { ...q, i: g.s.beat.i, id: 'sk' + id, exact: 1, foes: { ...q.foes[g.s.diff] }, at: q.at(g) }); g.s.fight.sk = id; g.s.fight.next = .1; };
  c.step((g, dt) => { const F = g.s.fight; if (!F || F.sk === undefined) return; const q = L[F.sk]; if (stepFight(g, q, dt)) q.won(g); });
}

// ---- somebody has something to do that nobody else can: they are out of the fight, at their post, and nobody can swap to them
export function lend(g, id, p) { const h = g.s.heroes[id], s = g.s; for (const q of s.players) if (q.hero === id) { const o = ['michael', 'vanessa', 'daniel', 'joshua'].find((n) => n !== id && !s.players.some((e) => e.hero === n) && !s.heroes[n].caught); if (o) { q.hero = o; s.heroes[o].ai = {}; g.ev('swap', { id: o, why: 'busy' }); } } if (h.carry) { const b = s.blocks.find((q) => q.id === h.carry); if (b) b.held = 0; h.carry = 0; } Object.assign(h, { caught: 1, taken: 1, busy: 1, x: p.x, y: p.y, z: p.z, face: p.yaw || 0, vx: 0, vy: 0, vz: 0, act: null }); if (s.players[0]) { const l = g.leader(); s.trail = [[l.x, l.y, l.z]]; } }
export function giveBack(g, id, p) { const h = g.s.heroes[id]; if (!h.busy) return; h.caught = h.taken = h.busy = 0; h.ai = {}; h.invuln = 1; if (p) { h.x = p.x; h.y = p.y; h.z = p.z; h.safe = { x: p.x, y: p.y, z: p.z }; } }

// ---- a rank of soldiers who are waiting for somebody. They stir when a person comes too near, and not at all in a cloud, or on Easy
// R = { id, x, z, half, deep, cols, rows, solid }: columns across, rows deep. Returns where each one stands
export const placesOf = (R) => { const out = []; for (let r = 0; r < R.rows; r++) for (let i = 0; i < R.cols; i++) out.push([R.x + (i / (R.cols - 1) * 2 - 1) * R.half, R.z + (r / Math.max(1, R.rows - 1) * 2 - 1) * R.deep]); return out; };
export const nearOne = (R, h) => { let m = 99; for (const [x, z] of R.at) { const e = Math.hypot(h.x - x, h.z - z); if (e < m) m = e; } return m; };
export const unseen = (g, h) => g.s.clouds.length > 0 && inCloud(g, h);
export { setPart, dist, yawTo, wrap };
