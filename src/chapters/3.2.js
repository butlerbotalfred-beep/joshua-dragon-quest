// 3.2 The Ash Slope: find the road under the ash, send clinkers downhill, make one great geyser out of three, and outrun a hill.
import { chapter } from '../sim/chapter.js';
import { setPart } from '../sim/parts.js';
import { say } from '../sim/beats.js';
import { rescueFall } from '../sim/bodies.js';
import { ride } from '../sim/ride.js';
import { onLine } from '../sim/caverns.js';
import { turnTo } from '../sim/canopy.js';
import { dist, yawTo, clamp } from '../core/math.js';
const S = (g, id) => g.s.parts[id].st;
export default chapter('3.2', (c) => {
  c.look('cavern-ash'); c.lights = [[0, 'cavern-ash']]; c.skyline = false; c.world.fall = 7; c.world.voidY = -30; c.ground = 'ashslope';
  // over the flats, up a slope, past three geysers to a shelf, along it, up the hill that lets go, and out along the top
  const G0 = 104, SH = 10, R0 = [6, 204], hill = []; let hx = 6, hz = 204, a = .05; for (let i = 0; i <= 38; i++) { const u = i / 38; a = .85 * Math.sin(u * 9.2) * (.5 + .5 * u); hx += Math.sin(a) * 7; hz += Math.cos(a) * 7; hill.push([hx, hz, SH + 1 + 62 * u + 1.6 * Math.sin(u * 21), 5.4 + 1.6 * Math.sin(u * 17) ** 2]); }
  const top = hill[hill.length - 1], TY = top[2];
  c.route([[0, 0, 0, 4], [0, 6, 0, 5], [0, 44, 0, 9], [0, 50, 0, 5], [0, 54, .4, 8], [0, 78, 7, 9], [0, 84, 7.4, 6], [0, 92, 7.4, 8], [0, 106, 7.4, 8], [0, 113, SH + 7.4 - 7.4, 0], [0, 118, SH, 4], [6, 136, SH, 4], [-4, 158, SH + .6, 4], [2, 180, SH, 4.5], [6, 196, SH + .4, 5], ...hill, [top[0], top[1] + 8, TY + .4, 7], [top[0], top[1] + 24, TY + .4, 9], [top[0] - 3, top[1] + 40, TY, 4], [top[0], top[1] + 66, TY - 1, 4], [top[0], top[1] + 74, TY - 1, 4]].map((p) => (p[1] === 106 ? [0, 106, 7.4, 8] : p[1] === 113 ? [0, 113, 7.6, 5] : p)), { kind: 'wall', rise: 7, from: 1.2, to: 6 });
  const L = c.length, Z = (z, x = 0) => c.world.progress(x, z).d, U = 7.4, SHELF = U + SH;
  c.world.route.forEach((p) => { if (p.z > 115) p.y += p.z > 118 ? U : U * clamp((p.z - 115) / 2, 0, 1); });
  const FE = { x: top[0], z: top[1] + 24, y: TY + U + .4 };
  c.shape((x, z, n, y) => { if (z > 88 && z < 115.6 && Math.abs(x) < 9.5) return U; if (z >= 115.6 && z < 118 && Math.abs(x) < 9) return SHELF; if (z > FE.z - 10 && z < FE.z + 9 && x > FE.x + 7.4) return FE.y - 16; return y; });

  // ---- a road under the ash. The rock winds; beside it the ash has no floor. Gale blows a stripe of it clean, and the ash comes back
  const ROAD = [[0, 6], [0, 9], [-5.4, 14.5], [-4.6, 20], [3.6, 23.6], [5.6, 29], [0, 33], [-3.8, 37.4], [0, 43], [0, 47]], ASH = [9, 43.4], W = 1.35, STAY = { easy: 13, medium: 8, hard: 5.5 };
  const road = (x, z) => (z < ASH[0] || z > ASH[1] ? 0 : onLine(ROAD, x, z).d), clean = (g, x, z) => (g.s.vars.clean || []).some((q) => { const dx = x - q.x, dz = z - q.z, u = dx * Math.sin(q.f) + dz * Math.cos(q.f), v = dx * Math.cos(q.f) - dz * Math.sin(q.f); return u > -1.5 && u < 11 && Math.abs(v) < 1.6 + u * .16; }); c.ash = { road: ROAD, z: ASH, w: W, clean };
  c.step((g, dt) => { const s = g.s, v = s.vars; if (v.clean) for (const q of v.clean) q.t -= dt; if (v.clean && v.clean.some((q) => q.t <= 0)) v.clean = v.clean.filter((q) => q.t > 0); if (s.beat.i > 1) return;
    for (const h of g.heroes) { const e = road(h.x, h.z), on = h.z < ASH[0] || h.z > ASH[1]; h.mire = on ? 1 : e > W ? .42 : clean(g, h.x, h.z) ? 1 : .55; if (!on && e > W + .15 && h.on && h.run <= 0) { h.sink = (h.sink || 0) + dt * (s.diff === 'easy' ? .6 : 1); if (h.sink > 1.15) { h.sink = 0; const q = onLine(ROAD, h.x, h.z); h.safe = { x: q.x, y: 0, z: q.z }; g.ev('sank', { id: h.id, x: h.x, y: h.y, z: h.z }); if (g.isPlayer(h.id)) rescueFall(g, h); else { h.x = q.x; h.z = q.z; h.y = .05; } } } else h.sink = Math.max(0, (h.sink || 0) - dt * 2); } });
  const ahead = (z) => { let i = ROAD.findIndex((p) => p[1] > z + .8); return ROAD[i < 0 ? ROAD.length - 1 : i]; }, ashBot = (to) => (g, h, inp, bot) => { const q = ahead(h.z), t = { x: q[0], z: q[1] }; if (h.z < ASH[1] - 3 && !clean(g, h.x + (t.x - h.x) * .5, h.z + (t.z - h.z) * .5) && h.z > ASH[0] - 2.2) { if (h.id !== 'joshua') { inp.pick = 'joshua'; return; } if (h.cd.gale > 0) { if (h.cd.gale > 2.5) return; } else { if (turnTo(h, t, inp)) bot.hit('rt', .07); return; } } const near = onLine(ROAD, h.x, h.z); if (near.d > .8) return bot.go(g, h, near.x, near.z, inp, .2); bot.go(g, h, t.x, t.z, inp, .1); };
  c.step((g) => { const s = g.s, h = s.heroes.joshua; if (s.beat.i < 2 && h.cd.gale > 4.98 && !h.blew) { h.blew = 1; (s.vars.clean = s.vars.clean || []).push({ x: h.x, z: h.z, f: h.face, t: STAY[s.diff] }); g.ev('ashblown', { x: h.x, y: h.y, z: h.z, face: h.face, time: STAY[s.diff] }); } else if (h.cd.gale < 4) h.blew = 0; });
  c.beat({ k: 'puzzle', d: 8, trig: 3, goal: 0, past: Z(45), steps: [20, 33, 43.6].map((z, i) => ({ who: 'joshua', act: 'gale', at: { x: ahead(z - 4)[0], z: ahead(z - 4)[1] }, done: (g) => g.s.players.some((p) => g.s.heroes[p.hero].z > z && g.s.heroes[p.hero].on), bot: ashBot(z) })) });

  // ---- clinkers on a slope: rolled up they go wherever down is, and somebody can see to it that they go all the way
  c.beat({ k: 'fight', d: Z(62), trig: 3, at: { x: 0, z: 69, y: 4.4 }, r: 11, loose: true, from: 0, say: c.lines('3.2p', 1, 2), place: (g, n) => ({ x: [-4, 3.4, -1, 5.4, 0, -5.6][n % 6], z: 77 }),
    each: (g, F, dt) => { for (const f of g.s.foes) { if (f.gone || f.kind !== 'clinker') continue; const roll = f.st === 'strike' || Math.hypot(f.vx, f.vz) > 6 || f.slideUntil > g.s.t || f.cracked && f.cracked.t < .4; if (roll && f.z < 79) { f.vz -= 13 * dt; f.rolls = .5; } else if (f.rolls > 0) f.rolls -= dt; if (f.z < 54.4 && !f.gone) { f.gone = .01; F.dp += f.shell; g.ev('rolledoff', { id: f.id, x: f.x, y: f.y, z: f.z }); } } for (const h of g.heroes) if (h.z < 53) h.z = 53; } });

  // ---- three vents with one breath between them. With all three open each only lifts you a little; close two and the third throws you to the shelf
  const V = [[-5, 101], [5, 101], [0, 108.4]].map(([x, z]) => ({ x, z, yaw: 0, fy: U })), MELT = { easy: 60, medium: 34, hard: 22 }; V.forEach((p, i) => { c.part('gey' + i, 'slot', p, { y: U, r: 1.8, see: 'geyser', n: i }); });
  const shut = (g) => V.map((_, i) => S(g, 'gey' + i) === 'filled'), up = (g) => g.leader().y > SHELF - .6 && g.leader().z > 115;
  c.step((g, dt) => { const s = g.s, v = s.vars; if (s.beat.i !== 2 && s.beat.i !== 3) return; V.forEach((p, i) => { const q = s.parts['gey' + i]; if (q.st !== 'filled') return; const b = s.blocks.find((e) => e.stuck && Math.hypot(e.x - p.x, e.z - p.z) < .6); if (b) b.melt = Math.min(1, q.t / MELT[s.diff]); if (q.t > MELT[s.diff]) { setPart(g, 'gey' + i, 'empty'); if (b) s.blocks.splice(s.blocks.indexOf(b), 1); g.ev('plugmelt', { i, x: p.x, y: U, z: p.z }); } });
    const n = s.beat.i === 3 ? 2 : shut(g).filter(Boolean).length, all = g.s.diff === 'hard' ? 2.3 : 3, w = (v.breathT = (v.breathT || 0) + dt); if (w < all) return; v.breathT = 0; V.forEach((p, i) => { if (shut(g)[i]) return; g.ev('geyser', { i, n, x: p.x, y: U, z: p.z }); for (const h of g.heroes) { if (h.caught || dist(h, p) > 1.9 || h.y > U + 2) continue; if (n < 2) { h.vy = 8 + n * 4; h.on = false; h.y += .1; continue; } h.fly = { t: 0, x: h.x, z: h.z, tx: [0, 1.6, -1.6, .4][['joshua', 'daniel', 'vanessa', 'michael'].indexOf(h.id)], tz: 119 }; g.ev('flung', { id: h.id }); } }); });
  c.step((g, dt) => { for (const h of g.heroes) { const f = h.fly; if (!f) continue; f.t += dt / 1.7; if (f.t < 0) continue; const u = Math.min(1, f.t); h.x = f.x + (f.tx - f.x) * u; h.z = f.z + (f.tz - f.z) * u; h.y = U + (SHELF - U) * u + 4 * 5.4 * u * (1 - u) + .05; h.vx = h.vz = 0; h.vy = u < .5 ? 3 : -2; h.on = false; h.act = null; h.still = .1; if (u >= 1) { h.fly = null; h.safe = { x: h.x, y: h.y, z: h.z }; g.ev('land', { id: h.id, v: 8, surf: 'stone' }); if (g.isPlayer(h.id)) for (const o of g.heroes) if (!o.fly && !o.caught && o.y < SHELF - 2 && !g.isPlayer(o.id)) o.fly = { t: -.25 * ['joshua', 'daniel', 'vanessa', 'michael'].indexOf(o.id) - .2, x: V[2].x, z: V[2].z, tx: [0, 1.6, -1.6, .4][['joshua', 'daniel', 'vanessa', 'michael'].indexOf(o.id)], tz: 119 }; } } });
  // jumping down from the shelf is not a fall: one lands below and can go back. Once the way is known, every vent throws whoever is still below
  c.step((g) => { for (const h of g.heroes) if (!h.on && !h.fly && h.z > 90 && h.z < 115.6 && h.y < SHELF - 1 && h.y > U && h.safe.y > U + 2) h.safe = { x: Math.max(-8, Math.min(8, h.x)), y: U, z: Math.min(h.z, 112) }; });
  c.fly = true; const choke = (g, h, inp, bot) => { const i = [0, 1].find((k) => S(g, 'gey' + k) !== 'filled'); if (i === undefined) return; const m = V[i], from = { x: m.x * .55, z: m.z - 3.4 }; if (h.id !== 'vanessa' && h.id !== 'michael') { inp.pick = 'michael'; return; } if (dist(h, from) > .5) return bot.go(g, h, from.x, from.z, inp, .3); if (turnTo(h, m, inp)) { bot.hit('rb', .07); bot.idle = 1.2; } };
  c.beat({ k: 'puzzle', d: Z(96), trig: 5, goal: 1, solved: up, steps: [0, 1].map((n) => ({ who: 'vanessa', act: 'iceBlock', at: V[n], done: (g) => up(g) || shut(g).filter(Boolean).length > n, bot: choke, skip: () => {} })).concat([{ act: 'go', at: V[2], done: (g) => up(g) || !!g.leader().fly, bot: (g, h, inp, bot) => { const i = shut(g).findIndex((q) => !q), p = V[i < 0 ? 2 : i]; bot.go(g, h, p.x, p.z, inp, .4); } }, { act: 'go', at: { x: 0, z: 121 }, done: up, skip: (g) => { g.s.vars.up = 1; }, bot: () => {} }]) });
  c.way = (g, h) => (g.s.beat.i === 3 && h.y < SHELF - 3 && h.z < 116 ? (g2, h2, inp, bot) => bot.go(g2, h2, 0, 108.4, inp, .4) : null);

  // ---- along the shelf, and somebody small in a crater
  c.beat({ k: 'walk', d: Z(120), to: Z(R0[1] - 4, R0[0]) - 1 }); const crater = c.at(Z(160, -4), 3.2); c.part('clinkerchild', 'friend', crater, { see: 'clinkerchild' });
  c.part('marble', 'treasure', c.at(Z(182, 2), -3.6), { keepsake: 'marble' });

  // ---- the race up. The hill lets go: Joshua runs on things that are leaving
  const from = Z(hill[0][1], hill[0][0]), END = c.world.progress(top[0], top[1], -1, TY + U).d, LEN = END - from, u = (q) => LEN * q; const things = [{ k: 'mark', d: 0 }];
  [[.07, 'rock', { x: -1.8, r: 1 }], [.12, 'rock', { x: 1.6, r: 1.1 }], [.17, 'gap', { len: 3 }], [.21, 'fast', { x: 0 }], [.25, 'rock', { x: 0, r: 1.3 }], [.3, 'berry', { x: 2.6, id: 'berry2' }], [.34, 'rock', { x: -2.2, r: .8, low: 1 }], [.35, 'mark', {}], [.39, 'gap', { len: 3.6 }], [.43, 'island', { len: 20, x: 0, w: 1, go: 1, see: 'slab' }], [.54, 'fast', { x: 0 }], [.57, 'push', { len: 16, f: 5 }], [.6, 'rock', { x: 2.4, r: 1 }], [.64, 'mark', {}], [.66, 'gap', { len: 3.4 }], [.7, 'rock', { x: -1.6, r: 1.1 }], [.735, 'rock', { x: 1.8, r: 1.1 }], [.78, 'beam', { see: 'lintel' }], [.82, 'gap', { len: 3.8 }], [.86, 'rock', { x: 0, r: 1.2 }], [.9, 'fast', { x: 0, w: 3 }], [.945, 'ramp', { len: 4, v: 9 }]].forEach(([q, k, o]) => things.push({ k, d: u(q), ...o }));
  const R = ride(c, 'scree', { kind: 'scree', from, len: LEN, up: 0, sit: .02, off: 3, steer: 7.4, drift: .25, seats: [['joshua', 0, 0]], speed: [[0, 4.2], [u(.1), 5], [u(.4), 5.6], [u(.7), 6.2]], things });
  c.part('chain', 'lever', { x: top[0] + 1.6, z: top[1] + 6, yaw: 0, fy: TY + U + .3 }, { on: { off: { use: 'on' } }, see: 'greatchain', r: 2 });
  c.beat({ k: 'ride', d: from, trig: 4, goal: 2, ...R, start: (g) => { say(g, c.lines('3.2p', 3)); if (!g.isPlayer('joshua')) g.become('joshua'); g.ev('hillgoes', {}); R.start(g); }, end: (g) => { R.end(g); setPart(g, 'chain', 'on', 'joshua'); say(g, c.lines('3.2p', 4)); g.ev('chaindown', {}); } }); c.only = (g) => g.s.beat.i === 4 && !!g.s.mount;
  c.step((g) => { if (g.s.beat.i < 4) for (const h of g.heroes) if (h.on && h.y > SHELF + 6 && h.z > R0[1] + 8) { const q = c.at(from - 5); h.safe = { x: q.x, y: c.world.height(q.x, q.z), z: q.z }; rescueFall(g, h); } });
  c.beat({ k: 'talk', d: END + 5 });
  // ---- the shelf at the top has nothing at one side of it
  c.beat({ k: 'fight', d: END + 14, at: { ...FE }, r: 8.6, pit: 4, loose: true, place: (g, n, k) => (k === 'guard' ? { x: FE.x + 5, z: FE.z + (n % 2 ? 3.4 : -3) } : { x: FE.x - 3 + (n % 3) * 2, z: FE.z + 5 }) });
  c.beat({ k: 'walk', d: END + 34, to: L - 3 });
  c.part('berry0', 'berry', { x: -5.2, z: 17, yaw: 0, fy: 0 }, {}); c.part('berry1', 'berry', c.at(Z(140, 4), -3.2), {});
  c.dress('ashslope', { road: ROAD, hill: from, z: Z, shelf: SHELF, edge: FE }); c.cast = ['clinker'];
  c.view('wide', { d: 1, back: 0, up: 2, side: 1, look: [Z(40), 3], fam: [7.8, 0.1], cast: {} }); c.view('play', { d: 53.5, back: 0, up: 2, side: 1.4, look: [75.5, 2.4], fam: [60.3, .4], cast: {}, pace: 2.6 });
});
