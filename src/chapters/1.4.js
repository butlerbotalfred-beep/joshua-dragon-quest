// 1.4 Mill Pond: a breath out, and one flooded mill that is one large machine.
import { chapter } from '../sim/chapter.js';
import { setPart, fillSlot } from '../sim/parts.js';
import { carry } from '../sim/botkeys.js';
import { say } from '../sim/beats.js';
import { yawTo, dist } from '../core/math.js';
const turned = (a, h) => Math.abs(((a - h.face + 9.42477) % 6.28318) - 3.14159);
// the bots' way of making a block: stand here, look there, press the family button
const block = (from, to, ready) => (g, h, inp, bot) => { if (h.id !== 'vanessa' && h.id !== 'michael') { inp.pick = 'vanessa'; return; } if (ready && ready(g, h, inp, bot)) return; const f = typeof from === 'function' ? from(g) : from; if (dist(h, f) > .6) return bot.go(g, h, f.x, f.z, inp, .3); const a = yawTo(h.x, h.z, to.x, to.z); if (turned(a, h) > .08) { inp.mx = Math.sin(a) * .2; inp.mz = Math.cos(a) * .2; return; } if (!(g.s.cdT.iceBlock > 0)) bot.hit('rb', .07); };
const S = (g, id) => g.s.parts[id].st;
export default chapter('1.4', (c) => {
  c.look('mill'); c.lights = [[0, 'mill-gold']]; c.world.fall = 5; c.sunny = true;
  const Q = 1.9, P2 = 2.4, LOFT = 9.6;      // the quay, the mill's yard, and the loft
  c.route([[0, 0, 0, 3], [-5, 28, .1, 3], [0, 56, 0, 5], [0, 68, Q, 6], [0, 86, P2, 7], [0, 104, P2, 8], [0, 116, P2, 5], [0, 124, P2, 3], [0, 146, LOFT, 3], [0, 160, LOFT, 6], [0, 170, LOFT, 2.4], [2, 210, LOFT, 2.4], [8, 244, LOFT + .4, 4], [12, 276, LOFT + 1, 6]], { kind: 'hill', rise: 5, from: 1.5, to: 12 });
  const Z = (z) => c.world.progress(0, z).d, L = c.length, W1 = 0 - .35, HI = P2 - .35;
  // z 60 to 63 the quay; 66.5 to 80 the mill pond; 86 to 102 the yard with its basin; 116 to 150 the mill; after it the dam
  c.shape((x, z, n, y) => {
    if (z > 40 && z < 61) return n.off < n.w + 2 ? Math.min(y, n.y > .3 ? 0 : n.y) : y; if (z >= 61 && z < 64.5) return Math.abs(x) < 16 ? Q : y; if (z >= 64.5 && z < 81) return z < 65.2 || z > 80.2 ? Q - 3.4 : -1.6; if (z >= 81 && z < 118) { if (Math.abs(x - 9.5) < 5.2 && z > 86 && z < 103) return P2 - 3; return Math.max(P2, Math.abs(x) > 17 ? P2 + (Math.abs(x) - 17) * .8 : P2); }
    if (z >= 118 && z < 163) return Math.abs(x) < 9 ? P2 : P2 + 1; if (z >= 163 && z < 236) { const u = x - (z - 170) * .07; if (Math.abs(u) < 2.6) return LOFT; return u < 0 ? LOFT - 5 : P2 - 1.5; } return y; });
  c.beat({ k: 'walk', d: 0 });
  // a block for a step up the quay, then a block for a boat
  const foot = { x: 0, z: 57.2, yaw: 0 }, far = { x: 0, z: 82, yaw: 0 }, edge = { x: 0, z: 62.6, yaw: 0 }, afloat = (g) => g.s.blocks.find((b) => b.k === 'ice' && b.afloat && b.z > 64 && b.z < 82);
  c.water({ x: 0, z: 72.7, yaw: 0 }, 26, 8.6, Q - .3, { pull: { x: 0, z: 81, v: 3, rider: 1 } }); const up = (g) => { const l = g.leader(); return l.on && l.y > Q - .15 && l.z > 59.8; };
  const upQuay = block(foot, { x: 0, z: 60 }, (g, h, inp, bot) => { const b = g.s.blocks.find((q) => q.k === 'ice' && q.z > 58 && q.z < 60 && Math.abs(q.x) < 2); if (!b || Math.hypot(b.vx, b.vz) > .5) return false; if (h.on && dist(h, b) < 1.9 && h.z < 60) bot.press = { b: 'a', t: .34, len: .34, go: h.y > 1 ? [0, 1] : [(b.x - h.x) / 2, (b.z - h.z) / 1.4] }; else bot.go(g, h, b.x, h.y > 1 ? 62 : b.z, inp, .05); return true; });
  c.beat({ k: 'puzzle', d: Z(56), trig: 5, goal: 0, learn: ['iceBlock'], past: Z(81.6), way: 1, steps: [
    { who: 'vanessa', act: 'iceBlock', at: { x: 0, z: 60 }, done: (g) => g.s.vars.quay === 1 || up(g) && (g.s.vars.quay = 1) === 1, skip: (g) => { g.s.vars.quay = 1; }, bot: upQuay },
    { who: 'vanessa', act: 'iceBlock', at: { x: 0, z: 66 }, done: (g) => g.s.vars.over === 1 || g.leader().on && g.leader().z > 80.6 && (g.s.vars.over = 1) === 1, skip: (g) => { g.s.vars.over = 1; }, bot: block((g) => (g.s.heroes.vanessa.z < 60 && g.leader().z < 60.2 ? foot : edge), { x: 0, z: 66 }, (g, h, inp, bot) => { if (h.z < 60.2 && h.y < Q - .2) { upQuay(g, h, inp, bot); return true; } const b = afloat(g); if (!b) return false; const top = Math.abs(h.y - b.y - b.h) < .25 && dist(h, b) < 1; if (top) { if (b.z > 79.4) { bot.press = { b: 'a', t: .35, len: .35, go: [0, 1] }; } else if (dist(h, b) > .25) bot.go(g, h, b.x, b.z, inp, .1); return true; } if (h.z > b.z + 1) return false; if (h.z < 64) bot.go(g, h, b.x, 64.4, inp, .05); else if (h.on) bot.press = { b: 'a', t: .4, len: .4, go: [(b.x - h.x) / 3, 1] }; return true; }) }] });
  c.box({ x: 0, z: 61, yaw: 0 }, 15, Q + 1, 1.3, { y: -1, see: 'quay' });
  // whoever is over lets the drawbridge down for the others
  c.part('plank', 'prop', far, { y: P2, st: 'up', r: 0 }); c.box({ x: 0, z: 72.8, yaw: 0 }, 1.5, .25, 8.6, { y: Q - .25, when: ['plank', 'down'], see: 'plankbridge', surf: 'wood' }); c.step((g) => { if (g.s.beat.i > 1 && S(g, 'plank') === 'up') setPart(g, 'plank', 'down', 'michael'); });
  c.say(Z(64), '1.4p', 1, 5);
  // the machine: a leak to freeze, a low gate to shut, a high gate to open, a block floated over the sill, and the water let out again
  const basin = { x: 9.5, z: 94.5, yaw: 0 }, plate = { x: 11.6, z: 99.4, yaw: 0 }, LOW = -1.75;
  c.part('basin', 'prop', basin, { st: 'low', r: 0, y: HI }); c.water(basin, 5.2, 8.5, HI, { part: 'basin', pull: { x: plate.x, z: plate.z, v: 1.6, when: (g) => g.s.parts.basin.oy > -.3 } });
  c.part('leak', 'drip', { x: 3.6, z: 100, yaw: 0 }, { y: P2, r: 1.9 }); c.part('low-gate', 'lever', { x: 3, z: 90, yaw: 0 }, { y: P2, on: { on: { use: 'off' }, off: { use: 'on' } }, st: 'on' }); c.part('high-gate', 'lever', { x: 3, z: 105, yaw: 0 }, { y: P2 }); c.part('lock', 'prop', plate, { y: HI + LOW, st: 'up', r: 1.6 }); c.box(plate, 1.3, 1.05, 1.3, { y: P2 - 3, see: 'plate', surf: 'wood' });
  c.box({ x: 4.05, z: 94.5, yaw: 0 }, .3, .55, 8.6, { y: P2, see: 'coping', pass: true });
  const full = (g) => S(g, 'leak') === 'open' && S(g, 'low-gate') === 'off' && S(g, 'high-gate') === 'on';
  c.init = (g) => { g.s.parts.basin.oy = LOW; if (g.s.diff === 'easy') g.s.parts['low-gate'].st = 'off'; };
  c.step((g, dt) => { const p = g.s.parts.basin, to = full(g) ? 0 : S(g, 'low-gate') === 'on' ? LOW : Math.min(p.oy, LOW * .55), d = to - p.oy; p.oy += Math.max(-.7 * dt, Math.min(.5 * dt, d)); if (p.oy > -.05 && p.st !== 'high') setPart(g, 'basin', 'high'); else if (p.oy < LOW + .06 && p.st !== 'low') setPart(g, 'basin', 'low'); else if (p.oy <= -.05 && p.oy >= LOW + .06 && p.st !== 'mid') setPart(g, 'basin', 'mid');
    if (S(g, 'lock') === 'up' && p.oy < LOW + .5) { const b = g.s.blocks.find((q) => q.k === 'ice' && !q.stuck && dist(q, plate) < 1.5); if (b) { b.stuck = 1; b.x = plate.x; b.z = plate.z; b.y = P2 - 1.95; b.life = 1e9; b.vx = b.vz = 0; setPart(g, 'lock', 'down', 'michael'); g.s.vars.mill = 1; g.ev('wheel', {}); } } });
  const lever = (id, want, at) => ({ act: 'use', at, done: (g) => S(g, 'lock') === 'down' || S(g, id) === want && !(id === 'low-gate' && g.s.vars.filled), skip: (g) => { g.s.parts[id].st = want; } }), spot = { x: 3.4, z: 97, yaw: 0 };
  c.beat({ k: 'puzzle', d: Z(90), goal: 1, solved: (g) => S(g, 'lock') === 'down', steps: [
    { who: 'vanessa', act: 'frost', at: { x: 3.6, z: 100 }, from: { x: 2.2, z: 98.2 }, done: (g) => S(g, 'leak') === 'open', skip: (g) => { g.s.parts.leak.st = 'open'; } },
    { act: 'use', at: { x: 3, z: 90 }, done: (g) => S(g, 'low-gate') === 'off' || !!g.s.vars.float, skip: (g) => { g.s.parts['low-gate'].st = 'off'; } }, { ...lever('high-gate', 'on', { x: 3, z: 105 }) },
    { who: 'vanessa', act: 'iceBlock', at: plate, done: (g) => { const b = g.s.blocks.find((q) => q.k === 'ice' && dist(q, plate) < 1.2); if (b && !g.s.vars.float) g.s.vars.float = 1; return !!g.s.vars.float; }, skip: () => {}, bot: block(spot, plate, (g) => g.s.parts.basin.st !== 'high' || g.s.blocks.some((q) => q.k === 'ice' && q.x > 4 && q.z > 85 && q.z < 104 && q.afloat)) },
    { act: 'use', at: { x: 3, z: 90 }, done: (g) => S(g, 'lock') === 'down', skip: (g) => { g.s.parts.lock.st = 'down'; g.s.vars.mill = 1; g.s.parts['low-gate'].st = 'on'; }, bot: (g, h, inp, bot) => { if (S(g, 'low-gate') === 'on') { if (g.s.parts.basin.st === 'low') g.s.vars.float = 0; return; } if (bot.go(g, h, 3, 90, inp, 1.2)) bot.hit('rb', .07); } }] });
  // the door of the mill stays shut until the wheel turns
  c.gate('mill-door', 'wall', Z(117.4), { wide: 14, high: 7, thick: .5, shut: ['shut'], see: 'milldoor' }); c.step((g) => { if (g.s.vars.mill && S(g, 'mill-door') === 'shut') setPart(g, 'mill-door', 'open'); });
  for (const s of [-1, 1]) c.box({ x: s * 7.4, z: 139, yaw: 0 }, .35, 14, 21.5, { y: P2, see: 'millwall', surf: 'wood' });
  c.beat({ k: 'talk', d: Z(113) });
  // up among the turning gears: two of the steps are the machine itself
  const steps = [[121.4, 1], [124.2, 2], [127.2, 3], [130.2, 3.9, 'lift-a', 1.3], [133.3, 4.8], [136.4, 5.7], [139.4, 6.4, 'lift-b', -1.2]]; for (const [z, y, m] of steps) { c.box({ x: 0, z, yaw: 0 }, 2, .5, 1.5, { y: P2 + y - .5, see: m ? 'gearstep' : 'millstep', surf: 'wood', mover: m }); if (m) c.part(m, 'prop', { x: 0, z, yaw: 0 }, { y: P2 + y, r: 0 }); } c.box({ x: 0, z: 142.4, yaw: 0 }, 2.4, .5, 1.6, { y: LOFT - .5 - .3, see: 'millstep', surf: 'wood' });
  c.step((g, dt) => { const t = g.s.t; for (const [, , m, a] of steps) if (m) { const p = g.s.parts[m], y = Math.sin(t * .9 + (a > 0 ? 0 : 2)) * .45; p.vy = (y - p.oy) / Math.max(dt, .001); p.oy = y; } });
  c.box({ x: 0, z: 153.6, yaw: 0 }, 7, .5, 9.6, { y: LOFT - .5, see: 'loftfloor', surf: 'wood' });
  c.way = (g, h) => (g.s.beat.i < 4 || !h.on || h.y > P2 + .4 || h.z < 117 || h.z > 150 || Math.abs(h.x) < 1.4 && h.z > 118 && h.z < 120 ? null : h.z > 119.1 ? (Math.abs(h.x) < 2.6 && h.z > 120 ? { x: h.x < 0 ? -4 : 4, z: h.z } : { x: h.x < 0 ? -4 : 4, z: 118.2 }) : Math.abs(h.x) > .7 ? { x: 0, z: 118.2 } : null);
  c.beat({ k: 'climb', d: Z(118), to: Z(145.4) });
  // the flour loft: no flame, of any kind. The lantern stays on its hook, and Daniel goes in without it
  c.noFlame = (g, h) => h.z > 143 && h.z < 163.5 && Math.abs(h.x) < 8 && h.y > LOFT - 2;
  const hook = { x: -3.6, z: 146.4, yaw: 0 }, chain = { x: 4.4, z: 157.5, yaw: 0 }, sack = { x: -4.6, z: 150.5 }, scale = { x: 3.2, z: 149.6, yaw: 0 };
  c.part('hook', 'prop', hook, { y: LOFT, st: 'empty', on: { empty: { use: 'lantern' } }, use: true, who: ['daniel'], r: 1.7 }); c.gate('chute', 'prop', Z(153), { st: 'shut', on: {}, only: 'daniel', wide: 7, high: 4.5, thick: .4, y: LOFT, see: 'sackwall' }); c.part('chain', 'lever', chain, { y: LOFT, who: ['daniel'], on: { off: { use: 'on' } }, off: (g) => S(g, 'hook') !== 'lantern' });
  c.blocks = [{ id: 'sack', x: sack.x, z: sack.z, y: LOFT + .1, r: .6, h: 1, w: 3, look: 'sack' }]; c.part('scale', 'slot', scale, { y: LOFT, r: 1.4, off: () => false }); c.step((g) => { if (S(g, 'chain') === 'on' && S(g, 'scale') === 'filled' && S(g, 'chute') === 'shut') setPart(g, 'chute', 'open', 'michael'); });
  c.beat({ k: 'puzzle', d: Z(147), goal: 2, solved: (g) => S(g, 'chute') === 'open', steps: [
    { who: 'daniel', act: 'use', at: hook, done: (g) => S(g, 'hook') === 'lantern', skip: (g) => { g.s.parts.hook.st = 'lantern'; } }, { who: 'daniel', act: 'use', at: chain, done: (g) => S(g, 'chain') === 'on', skip: (g) => { g.s.parts.chain.st = 'on'; } },
    { who: 'michael', act: 'lift', at: scale, done: (g) => S(g, 'scale') === 'filled', skip: (g) => { fillSlot(g, 'scale', g.s.blocks.find((b) => b.id === 'sack')); g.s.parts.chute.st = 'open'; }, bot: carry('sack', scale) }], end: (g) => { g.s.parts.hook.st = 'empty'; } });
  // six runners in single file on the dam, and a family that has just learned to bowl
  const dam = c.at(Z(186)); c.beat({ k: 'fight', d: Z(168), at: { ...dam, y: LOFT }, r: 9, pit: 3, from: dam.yaw, gap: { easy: 2.4, medium: 1.5, hard: 1 }, place: (g, n) => { const p = c.at(Z(194) + (n % 3)); return { x: p.x, z: p.z }; }, end: (g) => say(g, c.lines('1.4p', 6)) });
  c.water({ x: -14, z: 200, yaw: .05 }, 12.6, 37, LOFT - .7); c.water({ x: 16, z: 200, yaw: .05 }, 12, 37, P2 - .9);
  c.beat({ k: 'walk', d: Z(198), goal: 3 }); c.beat({ k: 'scene', d: L - 9, stage: { at: c.at(L - 7) } });
  c.box({ ...c.at(L - 5.5) }, 2.6, .3, 2.6, { see: 'sacklift', surf: 'wood' });
  // hidden: a horse in the millrace, and an apron where the lift passes
  c.part('berry0', 'berry', c.at(30, 3.4), {}); c.part('berry1', 'berry', { x: -12, z: 100, yaw: 0 }, {}); c.part('berry2', 'berry', { x: -5.5, z: 128, yaw: 0 }, { y: P2 }); c.part('berry3', 'berry', c.at(Z(252), -4.2), {});
  c.part('biscuit-low', 'knot', { x: -11.5, z: 88, yaw: 0 }, { on: { tight: { any: 'open' } } }); c.part('biscuit-high', 'knot', { x: -14, z: 91, yaw: 0 }, { on: { tight: { any: 'open' } } }); c.part('biscuit', 'friend', { x: -13, z: 88.5, yaw: 1 }, { on: {}, r: 2.2 }); c.step((g) => { if (S(g, 'biscuit') === 'lost' && S(g, 'biscuit-low') === 'open' && S(g, 'biscuit-high') === 'open') setPart(g, 'biscuit', 'found'); });
  c.part('apron', 'treasure', c.at(L - 4, 4.4), { keepsake: 'apron' });
  c.trees(0, 50, { step: 7 }); c.trees(Z(66), Z(112), { step: 9, near: 8, far: 24 }); c.trees(Z(114), Z(168), { step: 6, near: 13, far: 34, seed: 5 }); c.trees(Z(240), L, { step: 7, near: 2 });
  c.creatures = ['biscuit']; c.beasts = (g) => { const p = c.parts.biscuit, ok = S(g, 'biscuit') === 'found', k = ok ? Math.min(1, g.s.parts.biscuit.t / 7) : 0; return [{ id: 'biscuit', x: p.x - k * 3, y: c.world.height(p.x - k * 3, p.z + k * 13), z: p.z + k * 13, f: ok ? -.22 : 1, pose: ok ? 'stand' : 'look', free: 1 }]; };
  c.dress('mill', {}); c.view('wide', { d: Z(48), back: 0, up: 4.6, look: [Z(120), 4], fam: [Z(60.6), 0], cast: {} }); c.view('play', { d: Z(82), back: 0, up: 2, look: [Z(118), 5.2], fov: 54, fam: [Z(82) + 6.8, -0.5], cast: {}, pace: 2.6 });
});
