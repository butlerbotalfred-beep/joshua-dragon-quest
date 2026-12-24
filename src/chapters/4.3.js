// 4.3 Keep the Flame: a storm, a night, one lantern and four jobs. A bridge for one at a time, a pass that plays the organ, and a fire that is seen from the other side of the mountains.
import { chapter } from '../sim/chapter.js';
import { setPart } from '../sim/parts.js';
import { say } from '../sim/beats.js';
import { ahead } from '../sim/caverns.js';
import { gale, by, IDS } from '../sim/frostpeak.js';
import { dist } from '../core/math.js';
const S = (g, id) => g.s.parts[id].st;
export default chapter('4.3', (c) => {
  c.look('frost-storm'); c.skyline = false; c.world.fall = 7; c.world.voidY = -60; c.ground = 'snow';
  // a road up a mountain in the dark, with a gap in it, a row of stone pipes across it three times, and a hearth at the top
  const GAP = [78, 96], HOLE = -15, O = [260, 276, 292];
  c.route([[0, 0, 0, 3.4], [2, 14, .6, 3.6], [8, 30, 2, 3.4], [7, 46, 3.4, 4.6], [1, 60, 4, 3.4], [0, 70, 4, 3.6], [0, 78, 4, 3], [0, 96, 4, 3], [0, 104, 4, 3.6], [-3, 118, 5, 5.6], [-7, 134, 6.4, 3.4], [-6, 150, 7.4, 9], [-5, 164, 7.4, 8], [3, 182, 9.4, 3.6], [9, 204, 12, 3.4], [4, 226, 14, 3.6], [0, 244, 15, 4], [0, 256, 15, 6], [0, 298, 17, 6], [0, 310, 17.4, 9], [0, 322, 17.4, 9], [2, 334, 18.4, 3.4], [4, 350, 22, 3.6], [2, 362, 24, 7], [2, 372, 24, 7]], { kind: 'wall', rise: 6, from: 1, to: 9 });
  const D = (z) => { for (let d = 0; d < c.length; d += .5) if (c.world.at(d).z >= z) return d; return c.length; }, L = c.length, on = (z, side = 0) => c.at(D(z), side);
  c.shape((x, z, n, y) => (z > GAP[0] && z < GAP[1] && Math.abs(x) < 24 ? HOLE - 2 * Math.sin((z - GAP[0]) / (GAP[1] - GAP[0]) * Math.PI) : y)); const BR = { x: 0, z: (GAP[0] + GAP[1]) / 2, yaw: 0, fy: 3.1 };
  c.part('snowbridge', 'prop', BR, { st: 'whole', r: 0, see: false }); c.box(BR, 1.25, .9, (GAP[1] - GAP[0]) / 2 + .8, { see: 'snowbridge', surf: 'snow', when: ['snowbridge', 'whole', 'creaking'] });

  // ---- the flame. It is Daniel who holds it. In the open the wind takes it; behind his father, or behind a wall of ice, it comes back
  const carried = (g) => [0, 2, 4].includes(g.s.beat.i), WALLS = [20, 38, 64, 108, 176, 198, 222, 242];
  WALLS.forEach((z, i) => c.part('lee' + i, 'prop', on(z, i % 2 ? -1.1 : 1.1), { st: 'low', on: { low: { frost: 'up', icePath: 'up', iceBlock: 'up', greatFreeze: 'up' } }, r: 1.6, see: 'leewall', n: i })); const WL = Object.values(c.parts).filter((p) => p.see === 'leewall'); for (const p of WL) c.box(p, 1.5, 1.6, .35, { when: [p.id, 'up'], see: false, surf: 'ice' });
  const lee = (g, x, z, h) => WL.some((p) => { if (S(g, p.id) !== 'up') return false; const dx = p.x - x, dz = p.z - z, u = dx * Math.sin(p.yaw) + dz * Math.cos(p.yaw), v = dx * Math.cos(p.yaw) - dz * Math.sin(p.yaw); return u > .2 && u < 3.4 && Math.abs(v) < 1.7; });
  gale(c, { while: (g) => [0, 2].includes(g.s.beat.i) && !bridged(g), lee, calm: 1.1 }); const bridged = (g) => { const z = ahead(g).z; return z > GAP[0] - 5 && z < GAP[1] + 3; };
  const FIRE = [46, 118, 150, 316].map((z, i) => on(z, [2.6, 2.4, 0, 0][i])), last = (g) => { let n = -1; FIRE.forEach((_, i) => { if (S(g, 'brazier' + i) === 'lit') n = i; }); return n; }, fire = { spark: 'lit', littleSun: 'lit', comet: 'lit', greatFlame: 'lit' };
  FIRE.forEach((p, i) => { c.part('brazier' + i, i === 3 ? 'prop' : 'lamp', p, { r: 1.6, tall: 4, see: 'brazier', n: i, ...(i === 3 ? { st: 'wet', on: { wet: { forge: 'hot' }, hot: fire }, off: (g) => S(g, 'meltdrip') !== 'open' } : { off: (g) => i === 2 && g.s.beat.i < 2 }) }); c.cyl(p, .7, 1.1, { see: false }); });
  c.still = (g, h) => h.id === 'daniel' && carried(g) && c.wind(g).k === 'blow';   // both his hands are round the light
  c.flame = (g) => g.s.vars.flame ?? 1;
  c.step((g, dt) => { const s = g.s, v = s.vars, d = s.heroes.daniel; if (v.flame === undefined) v.flame = 1; if (!carried(g) || s.scene) { v.flame = Math.min(1, v.flame + .3 * dt); return; } const w = c.wind(g).k, near = FIRE.some((p, i) => S(g, 'brazier' + i) === 'lit' && dist(p, d) < 7), safe = near || c.sheltered(g, d) || g.isPlayer('daniel') && d.held.y > .25;
    v.lee = safe ? 1 : 0; const blown = w === 'blow' && !safe, was = v.flame; v.flame += (safe ? .22 : blown ? -1 / by(g, { easy: 6, medium: 3.4, hard: 2.3 }) : w === 'calm' ? .012 : 0) * dt; if (v.organ > 0) { v.flame -= dt * .5; } v.flame = Math.min(1, Math.max(s.diff === 'easy' ? .22 : 0, v.flame)); if (was > .45 && v.flame <= .45) g.ev('flamelow', {});
    if (v.flame <= 0) { const n = last(g), p = n >= 0 ? c.world.at(D(FIRE[n].z) - 1.5) : c.world.at(3); g.ev('flameout', { x: d.x, y: d.y, z: d.z }); g.place(p.x, c.world.height(p.x, p.z), p.z, p.yaw); v.flame = 1; v.gale.t = 0; } });
  c.minds = (g, h, inp, go, press) => { const s = g.s, l = g.leader(); if (!carried(g) || g.fighting()) return null; const w = s.beat.i !== 4 && c.huddle(g, h, inp, go, press); if (w) return w;
    // over the snow one at a time: they look at each other, and the next one goes
    const over = (q) => q.z > GAP[1] + 1, onIt = (q) => q.z > GAP[0] + .2 && q.z < GAP[1] + .6; if (l.z > GAP[0] - 3 && l.z < GAP[1] + 24 && !over(h)) { if (onIt(h)) { go(0, GAP[1] + 2.6, .3); return inp; } const turnOf = IDS.filter((id) => !g.isPlayer(id) && !over(s.heroes[id]))[0]; if (h.id === turnOf && !g.heroes.some((q) => q !== h && onIt(q)) && (over(l) || g.s.players.length > 1 && s.players.every((p) => over(s.heroes[p.hero])))) go(0, GAP[0] + 4, .3); else go((IDS.indexOf(h.id) - 1.5) * 1.3, GAP[0] - 2.4, .4); return inp; }
    return null; };
  c.step((g, dt) => { const s = g.s, v = s.vars, p = s.parts.snowbridge, on2 = g.heroes.filter((h) => h.z > GAP[0] + .4 && h.z < GAP[1] - .4 && h.y > 2.5 && h.on); if (p.st === 'fallen') { if (p.t > 3) setPart(g, 'snowbridge', 'whole'); return; } if (on2.length < 2) { v.creak = 0; if (p.st === 'creaking') setPart(g, 'snowbridge', 'whole'); return; } v.creak = (v.creak || 0) + dt; if (p.st === 'whole') setPart(g, 'snowbridge', 'creaking'); if (v.creak > by(g, { easy: 5, medium: 2.6, hard: 1.8 })) { v.creak = 0; setPart(g, 'snowbridge', 'fallen'); g.ev('bridgefall', { x: 0, y: 4, z: BR.z }); g.place(0, 4, GAP[0] - 3, 0); } });
  c.way = (g, h) => (g.s.beat.i === 0 && g.s.players.length > 1 && h.z > GAP[0] - 2.4 && h.z < GAP[0] + .3 && g.s.players.some((p) => { const q = g.s.heroes[p.hero]; return q !== h && q.z > GAP[0] - .2 && q.z < GAP[1] + .8; }) ? () => {} : null);

  // ---- three fires: one that is easy, one beyond the bridge, one with something round it that only wants the light
  const light = (i) => ({ who: 'daniel', act: 'spark', at: FIRE[i], done: (g) => S(g, 'brazier' + i) === 'lit', skip: (g) => { g.s.parts['brazier' + i].st = 'lit'; } });
  c.beat({ k: 'puzzle', d: 4, trig: 3, goal: 0, music: 'storm', say: c.lines('4.3p', 1, 6), bot: (g, h, inp, bot) => c.windBot(g, h, inp, bot), steps: [light(0), { act: 'go', at: on(102), done: (g) => ahead(g).z > GAP[1] + 2 || S(g, 'brazier1') === 'lit', skip: () => {}, bot: (g, h, inp, bot) => { if (h.z < GAP[0] - 5) return bot.walk(g, h, { d: D(100), st: 'on' }, inp); bot.go(g, h, 0, h.z + 3, inp, .1); } }, light(1)] });
  c.beat({ k: 'fight', d: D(143), at: FIRE[2], r: 8.4, goal: 1, want: 'daniel', start: (g) => say(g, c.lines('4.3p', 7)), end: (g) => { setPart(g, 'brazier2', 'lit'); g.s.vars.flame = 1; } });
  c.beat({ k: 'walk', d: D(160), to: D(236), bot: (g, h, inp, bot) => c.windBot(g, h, inp, bot) });
  c.beat({ k: 'scene', d: D(240), trig: 3, stage: { ahead: 2 } });

  // ---- the organ. Three rows of pipes; in each the lowest note is the wind that will not let them past
  const PX = [-4.2, 0, 4.2]; O.forEach((z, i) => PX.forEach((x, j) => { const p = { ...on(z), x }; c.part('pipe' + i + j, 'prop', { ...p, fy: p.fy }, { st: 'open', on: { open: { frost: 'stopped', iceBlock: 'stopped', greatFreeze: 'stopped' } }, r: 1.7, tall: 5, see: 'organpipe', row: i, n: j }); c.cyl({ ...p, fy: p.fy - .2 }, .75, 4.4 + j % 2, { see: false }); }));
  const low = (g, i) => ((g.s.seed >> i) + i * 2) % 3, past = (g) => g.s.vars.org || 0, dumb = (g, i) => S(g, `pipe${i}${low(g, i)}`) === 'stopped', HOLD = { easy: 15, medium: 9.5, hard: 6.5 }; c.lowPipe = low; c.organDumb = dumb;
  c.step((g, dt) => { const s = g.s, v = s.vars, i = past(g); v.organ = 0; if (s.beat.i !== 4 || s.beat.st !== 'on') return; for (let j = 0; j < 3; j++) { const p = s.parts['pipe' + Math.min(i, 2) + j]; if (p.st === 'stopped' && p.t > by(g, HOLD)) { setPart(g, 'pipe' + Math.min(i, 2) + j, 'open'); g.ev('icepop', { x: PX[j], y: 16, z: O[Math.min(i, 2)] }); } } if (i > 2) return;
    const z = O[i], l = ahead(g); v.pt = (v.pt || 0) + dt; if (l.z > z - 16 && v.pt > 1.15) { v.pt = 0; v.pn = ((v.pn ?? -1) + 1) % 3; const j = v.pn, pipe = `pipe${i}${j}`; if (S(g, pipe) === 'open') { g.ev('organ', { row: i, n: j, low: j === low(g, i) ? 1 : 0, x: PX[j], y: 18, z }); if (j === low(g, i)) v.heardRow = i; } }
    if (dumb(g, i)) { if (l.z > z + 2.2) { v.org = i + 1; v.pn = -1; g.ev('rowpast', { n: i }); } return; }
    for (const h of g.heroes) if (h.z > z - 3.6 && h.z < z + 1.8) { const k = 1 - Math.max(0, z - .6 - h.z) / 3; if (g.isPlayer(h.id) && k > .4) v.organ = 1; h.z -= (3 + 7 * k) * dt; if (h.z > z - .7) h.z = z - .7; if (h.vz > 0) h.vz *= .8; if (h.id === l.id && !(v.blown > s.t)) { v.blown = s.t + 1.4; g.ev('organblow', { x: h.x, y: h.y, z: h.z }); } } });
  const pipeBot = (i) => (g, h, inp, bot) => { const z = O[i], j = low(g, i); if (dumb(g, i)) return bot.go(g, h, 1.9 * (j === 1 ? 1 : j === 2 ? 1 : -1), z + 3.4, inp, .2); if (g.s.vars.heardRow !== i) return bot.go(g, h, 0, z - 5, inp, .5); if (h.id !== 'vanessa') { inp.pick = 'vanessa'; return; } const p = { x: PX[j] * .8, z: z - 4.6 }; if (dist(h, p) > .6) return bot.go(g, h, p.x, p.z, inp, .4); if (!(h.cd.frost > 0)) bot.hit('y', .07, Math.atan2(PX[j] - h.x, z - h.z)); };
  c.beat({ k: 'puzzle', d: D(248), trig: 5, goal: 2, music: 'none', say: c.lines('4.3q', 1, 2), steps: [0, 1, 2].map((i) => ({ who: 'vanessa', act: 'frost', at: { x: 0, z: O[i] - 4 }, done: (g) => past(g) > i, skip: (g) => { g.s.vars.org = Math.max(past(g), i + 1); }, bot: pipeBot(i) })) }); c.step((g) => { if (past(g) > 0 && !g.s.vars.gogo) { g.s.vars.gogo = 1; if (g.s.beat.i === 4) say(g, c.lines('4.3q', 3)); } });

  // ---- wet stone will not take a flame
  c.part('meltdrip', 'drip', FIRE[3], { y: FIRE[3].fy + 2.6, r: 2, tall: 5, see: 'meltdrip' });
  c.beat({ k: 'puzzle', d: D(311), trig: 5, goal: 1, steps: [{ who: 'vanessa', act: 'frost', at: FIRE[3], done: (g) => S(g, 'meltdrip') === 'open', skip: (g) => { g.s.parts.meltdrip.st = 'open'; } }, { who: 'daniel', act: 'forge', at: FIRE[3], done: (g) => ['hot', 'lit'].includes(S(g, 'brazier3')), skip: (g) => { g.s.parts.brazier3.st = 'hot'; } }, light(3)] });
  c.beat({ k: 'fight', d: D(312), trig: 20, at: FIRE[3], r: 8.4, want: 'daniel' });
  const TOP = on(367); c.part('beacon', 'prop', TOP, { st: 'dark', on: { dark: { greatFlame: 'lit' } }, r: 3, tall: 6, see: 'beacon' }); c.cyl(TOP, 1.5, 1.2, { see: false });
  c.beat({ k: 'set', d: D(357), trig: 3, goal: 3, free: 1, music: 'none', say: c.lines('4.3b', 1), done: (g) => S(g, 'beacon') === 'lit' && g.s.parts.beacon.t > 22, skipTo: (g) => { g.s.parts.beacon.st = 'lit'; }, step: (g) => { const v = g.s.vars, p = g.s.parts.beacon; if (p.st !== 'lit') return; if (!v.lit) { v.lit = 1; g.ev('beaconlit', { ...TOP, y: TOP.fy }); g.show(17, [[TOP.x - 6, TOP.fy + 2, TOP.z - 9, TOP.x, TOP.fy + 3, TOP.z, 46], [TOP.x - 7, TOP.fy + 3.4, TOP.z - 11, TOP.x, TOP.fy + 12, TOP.z, 52], [TOP.x - 5, TOP.fy + 5, TOP.z - 7, TOP.x + 60, TOP.fy + 12, TOP.z + 70, 44], [TOP.x - 5, TOP.fy + 5, TOP.z - 7, TOP.x + 30, TOP.fy + 26, TOP.z + 100, 34]]); } [3.5, 5.2, 6.7, 8, 9.2, 10.2].forEach((t, i) => { if (p.t > t && (v.answers || 0) <= i) { v.answers = i + 1; g.ev('answer', { n: i }); } }); if (p.t > 13 && !v.told) { v.told = 1; say(g, c.lines('4.3b', 2)); } },
    bot: (g, h, inp, bot) => { if (S(g, 'beacon') === 'lit') return true; if (h.id !== 'daniel') { inp.pick = 'daniel'; return true; } const p = { x: TOP.x, z: TOP.z - 4.2 }; if (dist(h, p) > .7) { bot.go(g, h, p.x, p.z, inp, .4); return true; } if (!(h.cd.greatFlame > 0)) bot.hit('rt', .07, 0); return true; } });
  c.box({ ...on(98, 5.4), fy: 2 }, 1.6, .5, 1.4, { see: 'snowhole', surf: 'snow' }); c.part('flask', 'treasure', { ...on(98.4, 5.2), fy: 2.5 }, { keepsake: 'flask' });
  c.part('berry0', 'berry', on(66, -2.6), {}); c.part('berry1', 'berry', on(228, 2.8), {}); c.lights = [[0, 'frost-storm']]; c.dress('pass', { gap: GAP, organ: O, pipes: PX, fires: FIRE, top: TOP });
  c.view('wide', { d: D(130), back: 0, up: 3, side: 2, look: [D(152), 2], fam: [D(140)] }); c.view('play', { d: D(270), back: 0, up: 2.4, look: [D(290), 2], fam: [D(276)] });
});
