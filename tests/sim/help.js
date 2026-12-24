import { Game, blank } from '../../src/sim/sim.js'; import lab, { SPOTS } from '../../src/chapters/lab.js'; import { makeFoe } from '../../src/sim/foes.js';
export { SPOTS, makeFoe, blank };
export const newLab = (o = {}) => { const g = new Game(lab, { diff: 'medium', seed: 3, ...o }); for (let i = 0; i < 20; i++) g.step([blank()]); g.take(); return g; };
export const step = (g, n = 1, inp = {}) => { const ev = []; for (let i = 0; i < n; i++) { g.step([{ ...blank(), ...inp }]); ev.push(...g.take()); } return ev; };
export const as = (g, id) => { step(g, 1, { pick: id }); return g.leader(); };
export const put = (g, h, x, z, face = 0) => { const y = g.world.height(x, z); Object.assign(h, { x, z, y, vx: 0, vy: 0, vz: 0, face, on: true, act: null, cd: {}, still: 0, invuln: 0 }); h.safe = { x, y, z }; };
export const tap = (g, b, len = 4, rest = 20) => [...step(g, len, { [b]: 1 }), ...step(g, rest)];
// the others stand far away and do nothing
export const onlyOne = (g) => { for (const h of g.heroes) if (!g.isPlayer(h.id)) h.ai = { asked: { x: -9, y: 0, z: 3 } }; };
export const foe = (g, kind, x, z, o = {}) => { const f = makeFoe(g, kind, { x, y: 0, z, yaw: Math.PI }, { wait: 99, ...o }); return f; };
