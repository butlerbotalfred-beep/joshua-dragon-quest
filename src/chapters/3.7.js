// 3.7 The Song in the Dark: one lantern, held by the smallest. He taps it and the cave is drawn in sound; he covers it when something looks for light; and then he has to go on alone.
import { chapter } from '../sim/chapter.js';
import { setPart } from '../sim/parts.js';
import { say } from '../sim/beats.js';
import { hurtHero } from '../sim/combat.js';
import { turnTo } from '../sim/canopy.js';
import { dist, yawTo } from '../core/math.js';
const S = (g, id) => g.s.parts[id].st, by = (g, o) => o[g.s.diff];
export default chapter('3.7', (c) => {
  c.look('cavern-black'); c.skyline = false; c.world.fall = 6; c.world.voidY = -30; c.ground = 'basalt';
  // a winding way down, three caves with three mouths each, a long hall, a crack, a bowl of rock, and then the largest room in the mountain
  const HUB = [84, 124, 164], TUN = [15, 27], X = 9, SLIP = 24.5, H0 = 200, CRACK = [262, 287], EGG = { x: 0, z: 295 }, DOOR = 303.6, CAVE = { x: 0, z: 330 };
  c.route([[0, 0, 0, 5], [4, 16, -1, 3.2], [-3, 34, -2, 3], [3, 52, -3, 3], [0, 66, -4, 2.6], [0, 76, -4, 7], [0, 92, -4, 9], [0, 99, -4, 2.4], [0, 114, -4, 2.4], [0, 118, -4, 7], [0, 132, -4, 9], [0, 139, -4, 2.4], [0, 154, -4, 2.4], [0, 158, -4, 7], [0, 172, -4, 9], [0, 179, -4, 2.4], [0, 194, -4, 2.4], [0, 200, -4, 6], [0, 256, -4, 6], [0, 261, -4, 3], [0, 262.4, -4, .75], [0, 286.6, -4, .75], [0, 289, -4, 5.4], [0, 301, -4, 5.4], [0, 304, -4, 3], [0, 309, -4, 13], [0, 352, -4, 15], [0, 364, -4, 5], [0, 374, -4, 5]], { kind: 'wall', rise: 9, from: .4, to: 2.4 });
  const L = c.length, F = -4, Z = (z, x = 0) => c.world.progress(x, z).d; c.lights = [[0, 'cavern-black'], [Z(306), 'cavern-black'], [Z(356), 'cavern-camp', 6]];
  // every tunnel mouth is really there; what is behind them all looks the same in the dark
  c.shape((x, z, n, y) => { for (const h of HUB) { const u = z - h; if (u > 6 && u < TUN[1]) for (const k of [-1, 0, 1]) if (Math.abs(x - k * X) < 2.3 && u > (k ? 9 : 7)) return F; if (u > 4 && u <= 11 && Math.abs(x) < X + 2.3) return F; if (u > 11 && u < TUN[1] && Math.abs(x) < X + 5) return F + 9; if (u > -9 && u <= 4 && Math.abs(x) < 9) return F; } return y; });
  const right = (g, i) => ((g.s.seed >> (i * 2)) + i) % 3 - 1; c.trueWay = right;

  // the lantern. A tap: it chimes, and a ring goes out. Held: covered, and everything is black
  const lead = (g) => g.s.heroes.daniel, dark = (g) => !!g.s.vars.covered, inDark = (g) => g.s.beat.i < 6; c.still = (g) => inDark(g); c.only = (g) => g.s.beat.i > 0 && g.s.beat.i < 7 && g.leader().id === 'daniel'; c.covered = dark;
  c.step((g, dt) => { const s = g.s, v = s.vars, h = lead(g), y = g.isPlayer('daniel') ? h.held.y : 0; if (v.rings) { for (const r of v.rings) r.t += dt; v.rings = v.rings.filter((r) => r.t < r.life); } if (!inDark(g) || s.scene || s.beat.i === 0) { v.covered = 0; v.y = 0; return; }
    const cover = y > .22; if (cover !== !!v.covered) { v.covered = cover ? 1 : 0; g.ev('lantern', { on: cover ? 0 : 1, x: h.x, y: h.y, z: h.z }); } if (!y && v.y > 0 && v.y < .22 && !(v.chimed > 0)) { v.chimed = 1; ring(g, h.x, h.z, 1); g.ev('chime', { x: h.x, y: h.y + .6, z: h.z }); v.answer = { t: 0, n: 0 }; } v.y = y; if (v.chimed > 0) v.chimed -= dt; });
  const ring = (g, x, z, k) => { const v = g.s.vars; (v.rings = v.rings || []).push({ x, y: F + .6, z, k, t: 0, life: by(g, { easy: 5, medium: 3.6, hard: 2.8 }) }); if (v.rings.length > 6) v.rings.shift(); };
  const front = (g) => { if (!g.isPlayer('daniel')) g.become('daniel'); else if (g.s.players[0].hero !== 'daniel') { const q = g.s.players.find((p) => p.hero === 'daniel'); q.hero = g.s.players[0].hero; g.s.players[0].hero = 'daniel'; } };

  c.beat({ k: 'scene', d: 0, music: 'none', lead: 3, stage: { at: c.at(7) }, end: (g) => { front(g); g.s.hold.on = 1; } });
  c.beat({ k: 'walk', d: 8, goal: 0, music: 'none', to: Z(71), start: (g) => { g.s.teach = { hero: 'daniel', act: 'y', text: 'Tap the lantern' }; }, end: (g) => { g.s.teach = null; } });

  // ---- three caves. He taps, the three mouths answer one after another, and only one of them has the next note of the song
  c.step((g, dt) => { const s = g.s, v = s.vars; if (s.beat.i !== 2 || s.beat.st !== 'on') return; const n = v.hub || 0, h = lead(g), a = v.answer; if (n > 2) return; const z0 = HUB[n];
    if (a && h.z > z0 - 12) { a.t += dt; if (a.n < 3 && a.t > .7 + a.n * .75) { const k = a.n - 1, ok = k === right(g, n); g.ev('tunnelhum', { i: k, right: ok ? 1 : 0, hub: n, x: k * X, y: F + 1, z: z0 + 13 }); if (ok || s.diff === 'easy') ring(g, k * X, z0 + 13, ok ? 2 : 3); a.n++; if (a.n === 3) { v.known = 1; if (!v.lied) { v.lied = 1; say(g, c.lines('3.7p', 1, 3)); } } } }
    // in at one mouth: the right one goes on, a wrong one comes out where it went in
    if (h.on && h.z > z0 + SLIP) { const k = Math.round(h.x / X), ok = k === right(g, n), dx = -k * X, dz = ok ? 0 : -(SLIP + 6); g.heroes.forEach((o, i) => { if (o !== h && dist(o, h) > 9 && !g.isPlayer(o.id)) { o.x = h.x; o.z = h.z - 1 - i * .5; } if (Math.abs(o.x - k * X) > 2.4 || o.z < z0 + 11) { o.x = k * X; o.z = h.z - 1 - i * .4; } o.x += dx; o.z += dz; o.y = F + .02; o.vy = 0; o.safe = { x: o.x, y: F, z: o.z }; o.ai = {}; }); s.trail = [[h.x, F, h.z - 1], [h.x, F, h.z]]; v.known = 0; v.answer = null; g.ev('slip', { dx, dz, right: ok ? 1 : 0 }); if (ok) { v.hub = n + 1; g.ev('tunnelright', { n: n + 1 }); } else { v.loops = (v.loops || 0) + 1; g.ev('tunnelwrong', {}); } g.refreshNear(); } });
  const chimeBot = (n) => (g, h, inp, bot) => { const v = g.s.vars; if (h.id !== 'daniel') return; if (!v.known) { if (h.z < HUB[n] - 3) return bot.go(g, h, 0, HUB[n] - 1, inp, .5); if (!v.answer) { bot.hit('y', .07); bot.idle = .5; } return; } let k = right(g, n); if (bot.o.miss > .25 && !(v.loops > n)) k = k === 0 ? 1 : 0; if (h.z < HUB[n] + 6 || Math.abs(h.x - k * X) > 1.6 && h.z < HUB[n] + 11) return bot.go(g, h, k * X, HUB[n] + (Math.abs(h.x - k * X) > 1.4 ? 7.6 : 12), inp, .1); bot.go(g, h, k * X, HUB[n] + SLIP + 2, inp, .1); };
  c.beat({ k: 'puzzle', d: Z(80), trig: 7, goal: 1, music: 'none', past: Z(197), steps: [{ who: 'daniel', act: 'spark', at: { x: 0, z: HUB[0] }, done: (g) => !!g.s.vars.known || g.s.vars.hub > 0, skip: () => {}, bot: chimeBot(0) }, ...[0, 1, 2].map((n) => ({ who: 'daniel', act: 'go', at: { x: 0, z: HUB[n] + 4 }, done: (g) => (g.s.vars.hub || 0) > n, skip: (g) => { g.s.vars.hub = Math.max(g.s.vars.hub || 0, n + 1); }, bot: chimeBot(n) }))] });

  // ---- the thread. It looks for light, and only for light
  const STIR = [211, 228, 244], WARN = 1.7, SWEEP = { easy: 3, medium: 4, hard: 5.5 }; c.thread = { z: [H0 + 4, 256] };
  c.step((g, dt) => { const s = g.s, v = s.vars; if (s.beat.i !== 3 || s.beat.st !== 'on') return; const n = v.stirs || 0, h = lead(g); if (n > 2) return; const q = v.stir; if (!q) { if (h.z > STIR[n]) { v.stir = { t: 0, lit: 0 }; g.ev('stirwarn', { n, x: 0, y: F, z: STIR[n] + 6, time: WARN }); if (!v.hush) { v.hush = 1; say(g, c.lines('3.7p', 4)); s.teach = { hero: 'daniel', act: 'y', text: 'Hold to cover the lantern' }; } } return; }
    q.t += dt; if (q.t < WARN) return; if (!q.on) { q.on = 1; g.ev('stir', { n, time: SWEEP[s.diff], x: h.x, y: F, z: h.z }); } const seen = !v.covered || s.diff === 'hard' && v.rings && v.rings.some((r) => r.k === 1 && r.t < .5); q.lit = seen ? q.lit + dt : Math.max(0, q.lit - dt);
    if (q.lit > by(g, { easy: .9, medium: .5, hard: .35 })) { g.ev('threadfound', { x: h.x, y: F, z: h.z }); hurtHero(g, h, 8, null, { soft: 1 }); v.stir = null; const z = STIR[n] - 3.5; g.heroes.forEach((o, i) => { o.x = (i - 1.5) * .8; o.z = z - (o === h ? 0 : 1.4); o.y = F + .02; o.vx = o.vz = o.vy = 0; o.act = null; o.ai = {}; o.safe = { x: 0, y: F, z }; }); s.trail = [[0, F, z]]; h.still = .7; return; }
    if (q.t > WARN + SWEEP[s.diff]) { v.stir = null; v.stirs = n + 1; s.teach = null; g.ev('stirgone', { n }); } });
  const hush = (n) => (g, h, inp, bot) => { if (h.id !== 'daniel') return; const q = g.s.vars.stir; if (q) { if (q.t > .3 + bot.o.react) inp.y = 1; return; } bot.go(g, h, 0, STIR[n] + 1.2, inp, .1); };
  c.beat({ k: 'puzzle', d: Z(203), trig: 3, music: 'none', steps: STIR.map((z, n) => ({ who: 'daniel', act: 'littleSun', at: { x: 0, z: z + 2 }, done: (g) => (g.s.vars.stirs || 0) > n, skip: (g) => { g.s.vars.stirs = Math.max(g.s.vars.stirs || 0, n + 1); }, bot: hush(n) })) });
  c.step((g) => { const s = g.s, n = s.vars.stirs || 0; if (s.beat.i === 3 && n < 3) for (const h of g.heroes) if (h.z > STIR[n] + 9) { h.z = STIR[n] + 9; if (h.vz > 0) h.vz = 0; } });

  // ---- a crack exactly his size
  const MOUTH = { joshua: [-.9, 260.2], michael: [1.1, 259.6], vanessa: [0, 260.8] }; c.crack = CRACK; const alone = (g) => g.s.beat.i === 4 || g.s.beat.i === 5 || g.s.beat.i === 6 && S(g, 'waxdoor') !== 'open';
  c.step((g) => { if (!alone(g) || g.s.scene) return; for (const id in MOUTH) { const h = g.s.heroes[id], [x, z] = MOUTH[id]; if (h.z > CRACK[0] - .8 || h.z < 246) { h.x = x; h.z = z; h.y = F + .02; h.vx = h.vz = h.vy = 0; } h.safe = { x, y: F, z }; if (!g.isPlayer(id)) h.ai = { asked: { x, z, y: F } }; } });
  c.beat({ k: 'walk', d: Z(256), goal: 2, music: 'none', alone: 1, to: Z(288.6), say: c.lines('3.7p', 5), start: (g) => { g.s.hold.on = 0; g.ev('letgo', {}); }, step: (g) => { const v = g.s.vars, h = lead(g); h.mire = h.z > CRACK[0] && h.z < CRACK[1] ? .36 : 1; if (h.z > 270 && !v.sang) { v.sang = 1; say(g, c.lines('3.7p', 6)); g.ev('sings', {}); } }, end: (g) => { lead(g).mire = 1; } });
  c.beat({ k: 'scene', d: Z(290), alone: 1, music: 'hatching', stage: { at: { ...EGG, yaw: 0 }, marks: { daniel: [-.35, -1.5], joshua: [-.9, -34.8], michael: [1.1, -35.4], vanessa: [0, -34.2] } }, egg: { who: 'ember', at: [.05, -.55], lines: [1], rounds: 3 } });

  // ---- Great Flame: first the wax over the way in, so that the others can come; then the bowl in the middle, and everything is there
  const BOWL = { x: 0, z: CAVE.z, yaw: 0, fy: F }, wax = { x: 0, z: DOOR, yaw: 0, fy: F }; c.part('waxdoor', 'prop', wax, { st: 'shut', on: { shut: { greatFlame: 'melting' } }, after: { melting: [1.6, 'open'] }, r: 3.2, tall: 4, see: 'waxdoor' }); c.box(wax, 9, 9, .6, { when: ['waxdoor', 'shut', 'melting'], see: false });
  c.part('hearthbowl', 'prop', BOWL, { st: 'dark', on: { dark: { greatFlame: 'lit' } }, r: 3, tall: 4, see: 'hearthbowl' }); c.cyl(BOWL, 1.7, 1.1, { see: false, surf: 'stone' });
  c.parts.waxdoor.did = null; c.step((g) => { const v = g.s.vars; if (g.s.beat.i === 6 && S(g, 'waxdoor') === 'open' && !v.joined) { v.joined = 1; const l = lead(g); Object.keys(MOUTH).forEach((id, i) => { const h = g.s.heroes[id]; h.x = l.x + (i - 1) * 1.1; h.z = Math.max(290, l.z - 2.6); h.y = F + .02; h.vx = h.vz = 0; h.ai = {}; h.safe = { x: h.x, y: F, z: h.z }; }); g.ev('joined', {}); } });
  const flame = (id, back) => (g, h, inp, bot) => { const p = c.parts[id], at = { x: p.x, z: p.z - back }; if (h.id !== 'daniel') { inp.pick = 'daniel'; return; } if (S(g, id) === 'melting') return; if (dist(h, at) > .6) return bot.go(g, h, at.x, at.z, inp, .4); if (turnTo(h, p, inp)) { bot.hit('rt', .07); bot.idle = 1; } };
  c.beat({ k: 'puzzle', d: Z(296), trig: 40, goal: 3, alone: 1, learn: ['greatFlame'], steps: [{ who: 'daniel', act: 'greatFlame', at: wax, done: (g) => S(g, 'waxdoor') === 'open', skip: (g) => { g.s.parts.waxdoor.st = 'open'; }, bot: flame('waxdoor', 3) }, { who: 'daniel', act: 'greatFlame', at: BOWL, done: (g) => S(g, 'hearthbowl') === 'lit', skip: (g) => { g.s.parts.hearthbowl.st = 'lit'; }, bot: flame('hearthbowl', 4) }], end: (g) => { g.s.vars.painted = 1; g.ev('painted', {}); } });
  c.beat({ k: 'rest', d: Z(362), trig: 3, music: 'none', stage: { at: { x: 0, z: 366, yaw: 0 } }, folk: { keeper: [2.4, .8] } });
  c.beat({ k: 'scene', d: Z(366), trig: 60, stage: { stay: 1 }, film: 'castle' });
  // found by what answers, not by looking
  const nook = { x: -7.4, z: HUB[1] - 4, yaw: 0, fy: F }; c.part('left', 'stone', nook, {}); c.step((g) => { const v = g.s.vars, h = lead(g); if (v.answer && !v.echoed && dist(h, nook) < 12 && S(g, 'left') !== 'open') { v.echoed = 1; ring(g, nook.x, nook.z, 2); g.ev('echo', { x: nook.x, y: F, z: nook.z }); } if (!v.answer) v.echoed = 0; });
  c.part('papercrown', 'treasure', { x: 5, z: 236, yaw: 0, fy: F }, { keepsake: 'papercrown' }); c.part('berry0', 'berry', c.at(44, 2.4), {}); c.part('berry1', 'berry', { x: 7.4, z: HUB[2] + 1, yaw: 0, fy: F }, {}); c.part('berry2', 'berry', { x: -9.5, z: 338, yaw: 0, fy: F }, {});
  c.view('wide', { d: Z(309), back: 0, up: 2, side: 0, look: [Z(346), 7], fam: [Z(318)] }); c.view('play', { d: Z(74), back: 0, up: 1.7, side: .8, look: [Z(92), 1], fam: [Z(80)] });
});
