// 1.5 Moonlit Hollow: the dark, and what you do about it.
import { chapter } from '../sim/chapter.js';
import { setPart } from '../sim/parts.js';
import { say } from '../sim/beats.js';
import { yawTo, dist } from '../core/math.js';
const S = (g, id) => g.s.parts[id].st, wrap = (a) => ((a + 9.42477796) % 6.28318531) - 3.14159265;
export default chapter('1.5', (c) => {
  c.look('hollow'); c.lights = [[0, 'hollow-night']]; c.world.fall = 6; c.world.voidY = -8; c.sunLife = 45;
  c.route([[0, 0, 0, 3], [7, 34, -1, 3], [0, 70, -2.5, 4], [-7, 100, -4, 3], [0, 126, -5, 5], [0, 138, -5, 6], [0, 184, -5, 7], [4, 206, -5, 10], [6, 230, -5, 6], [2, 264, -5, 7], [0, 298, -4, 9]], { kind: 'wall', rise: 9, from: 1, to: 7 });
  const L = c.length, Z = (z) => c.world.progress(0, z).d, Y = -5;
  const ledge = [{ x: 0, z: 139 }, { x: -3.4, z: 150.6 }, { x: 3, z: 161.6 }, { x: -2.4, z: 172.6 }, { x: 0, z: 184.6 }], R = 3.1;
  c.shape((x, z, n, y) => (z > 141 && z < 182.4 ? (Math.abs(x) < 17 ? Y - 16 : y) : z > 134 && z < 190 && Math.abs(x) < 7 ? Y : y));
  c.beat({ k: 'walk', d: 0 }); c.beat({ k: 'scene', d: Z(72), goal: 0, learn: ['holdHands'], start: (g) => { g.s.vars.dark = 1; g.ev('lightout', {}); }, stage: { ahead: 2.4 } });
  c.beat({ k: 'walk', d: Z(76) });
  // the lantern: the dark stands across the way like a door until it is opened, and held open
  c.gate('night', 'prop', Z(130), { st: 'shut', on: { shut: { littleSun: 'open' } }, r: 6, wide: 12, high: 7, thick: .4, see: 'dark' });
  c.beat({ k: 'puzzle', d: Z(125), goal: 1, learn: ['littleSun'], say: c.lines('1.5p', 1, 4), steps: [{ who: 'daniel', act: 'littleSun', at: c.at(Z(130)), done: (g) => S(g, 'night') === 'open', skip: (g) => { g.s.parts.night.st = 'open'; g.s.vars.dark = 0; } }], end: (g) => { g.s.vars.dark = 0; } });
  // the bridge is broken; its shadow is not. A light behind an arch throws it across, and a shadow of moonstone will bear weight
  const steps = [], way = []; for (let i = 0; i < 4; i++) {
    const a = ledge[i], b = ledge[i + 1], yaw = yawTo(a.x, a.z, b.x, b.z), f = [Math.sin(yaw), Math.cos(yaw)], arch = { x: a.x + f[0] * 1.5, z: a.z + f[1] * 1.5, yaw }, spot = { x: a.x - f[0] * 1.7, z: a.z - f[1] * 1.7 }, D = dist(a, b), id = 'arch' + i; way.push({ a, b, f, spot, yaw });
    if (i) c.cyl({ ...a, yaw: 0 }, R, 16, { y: Y - 16, see: 'moonledge', surf: 'stone' }); c.part(id, 'prop', arch, { y: Y, st: 'broken', r: 0, spot, yaw, far: b });
    for (const s of [-1, 1]) c.cyl({ x: arch.x + f[1] * 1.25 * s, z: arch.z - f[0] * 1.25 * s, yaw }, .32, 3, { y: Y, see: 'moonpillar', surf: 'stone', seed: i * 2 + s });
    const s0 = i ? R : 2.2, s1 = i < 3 ? R : 2.4, len = (D - s0 - s1) / 2 + .7, m = s0 + (D - s0 - s1) / 2; c.box({ x: a.x + f[0] * m, z: a.z + f[1] * m, yaw }, 1, .22, len, { y: Y - .2, when: [id, 'bridge'], see: 'shadowbridge', surf: 'stone' });
    steps.push({ who: 'daniel', act: 'littleSun', at: arch, from: spot, done: (g) => g.s.vars.ledge > i, skip: (g) => { g.s.vars.ledge = i + 1; }, bot: (g, h, inp, bot) => lightBot(g, h, inp, bot) });
  }
  const lightBot = (g, h, inp, bot) => { let k = 0; for (let q = 1; q < 4; q++) if (dist(h, ledge[q]) < R + .2) k = q; if (bot.crossing && S(g, 'arch' + bot.k) === 'bridge') k = bot.k; bot.k = k; const { a, b, f, spot, yaw } = way[k], id = 'arch' + k;
      if (dist(h, a) > R + .4 && !bot.crossing && Math.abs(h.z - a.z) > 4) return bot.go(g, h, a.x, a.z, inp, .4); if (S(g, id) === 'bridge') { bot.crossing = 1; const u = (h.x - a.x) * f[0] + (h.z - a.z) * f[1], q = u < 0 ? { x: a.x + f[0] * .3, z: a.z + f[1] * .3 } : b; if (Math.hypot(h.x - a.x - f[0] * u, h.z - a.z - f[1] * u) > .5) return bot.go(g, h, a.x + f[0] * (u + .6), a.z + f[1] * (u + .6), inp, .1); return bot.go(g, h, q.x, q.z, inp, .2); } bot.crossing = 0;
      if (h.id !== 'daniel') { inp.pick = 'daniel'; return; } if (h.act) { inp.y = h.act.k === 'grow' ? 1 : 0; return; } if (dist(h, spot) > .5) return bot.go(g, h, spot.x, spot.z, inp, .3); if (Math.abs(wrap(yaw - h.face)) > .1) { inp.mx = f[0] * .2; inp.mz = f[1] * .2; return; } bot.hit('y', 1.5); };
  c.step((g) => { const s = g.s, tol = { easy: .42, medium: .3, hard: .2 }[s.diff]; if (s.beat.i > 5) return; for (let i = 0; i < 4; i++) { const p = c.parts['arch' + i], on = s.suns.some((q) => { const d = Math.hypot(p.x - q.x, p.z - q.z); return d > .7 && d < 6 && Math.abs(q.y - Y) < 4 && Math.abs(wrap(yawTo(q.x, q.z, p.x, p.z) - p.yaw)) < tol; }); setPart(g, 'arch' + i, on ? 'bridge' : 'broken'); } const l = g.leader(); if (l.on && l.y > Y - 1) for (let i = 1; i < 5; i++) if (dist(l, ledge[i]) < R - .3 || i === 4 && l.z > 182.8) s.vars.ledge = Math.max(s.vars.ledge || 0, i); });
  c.init = (g) => { g.s.vars.ledge = 0; };
  c.beat({ k: 'puzzle', d: Z(134), trig: 3, past: Z(184), steps });
  c.beat({ k: 'fight', d: Z(202), at: c.at(Z(206)), r: 9 });
  // past something the size of a barn, asleep, badly
  const bear = c.at(Z(247), 6.2), marks = [236, 247, 258].map((z, i) => { const p = c.at(Z(z), -2.6); c.part('hush' + i, 'mark', p, { r: 2.6 }); return p; }); c.cyl(bear, 3.2, 3, { see: false, surf: 'earth' });
  c.step((g, dt) => { const s = g.s, on = s.beat.i === 6 && s.beat.st === 'on'; s.vars.quiet = on ? 1 : 0; if (!on) { s.vars.noise = 0; return; } let up = 0; for (const h of g.heroes) { if (!g.isPlayer(h.id) || dist(h, bear) > 15) continue; const v = Math.hypot(h.vx, h.vz); up = Math.max(up, h.act && h.act.k !== 'hand' ? 1.6 : !h.on ? .8 : v > 2.5 ? v * .11 : 0); } const k = { easy: .5, medium: 1, hard: 1.5 }[s.diff], n = s.vars.noise = Math.max(0, (s.vars.noise || 0) + (up ? up * k : -.4) * dt); if (n >= 1) { s.vars.noise = 0; s.vars.stirs = (s.vars.stirs || 0) + 1; g.ev('stir', { x: bear.x, z: bear.z }); const i = marks.reduce((a, _, q) => (S(g, 'hush' + q) === 'done' ? q : a), -1), p = i < 0 ? c.at(Z(229)) : marks[i]; g.place(p.x, Y, p.z, c.at(Z(240)).yaw); for (const h of g.heroes) h.still = .8; } });
  const tip = (g, h, inp, bot, p) => { bot.go(g, h, p.x, p.z, inp, .1); const m = Math.hypot(inp.mx, inp.mz); if (m > .33) { inp.mx *= .33 / m; inp.mz *= .33 / m; } bot.stuck = 0; if (bot.press) bot.press = null; };
  c.beat({ k: 'puzzle', d: Z(229), trig: 2, goal: 2, steps: marks.map((p, i) => ({ act: 'reach', at: p, done: (g) => S(g, 'hush' + i) === 'done', skip: (g) => { g.s.parts['hush' + i].st = 'done'; }, bot: (g, h, inp, bot) => tip(g, h, inp, bot, p) })) });
  c.says.push({ d: Z(228), l: c.lines('1.5p', 5, 6) }, { d: Z(243), l: c.lines('1.5p', 7, 9) });
  c.beat({ k: 'rest', d: L - 9, goal: 3, stage: { at: c.at(L - 8) } });
  c.part('berry0', 'berry', c.at(40, 3.6), {}); c.part('berry1', 'berry', c.at(Z(96), -4), {}); c.part('berry2', 'berry', c.at(Z(214), 8), {}); c.part('door', 'stone', c.at(Z(112), 4.6), {}); c.part('thimble', 'treasure', c.at(Z(251), 2.7), { keepsake: 'thimble' });
  c.creatures = ['bear']; c.beasts = (g) => (g.s.prog > 150 ? [{ id: 'bear', x: bear.x, y: Y, z: bear.z, f: bear.yaw + Math.PI + .5, pose: 'sleep', look: null, breath: 1 }] : []);
  c.dress('hollow', {}); c.view('wide', { d: 54.8, back: 0, up: 2, look: [76.8, 2.4], fam: [61.6, .4], cast: {}, pace: 2.6 }); c.view('play', { d: 225.6, back: 0, up: 2, side: 1.4, look: [247.6, 2.4], fam: [232.4, .4], cast: {}, pace: 2.6 });
});
