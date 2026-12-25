// 6.1 Home Again: their own house at night, kept by strangers who do everything the way the family does it, a little wrong.
import { chapter } from '../sim/chapter.js';
import { V, by, household, bowing, table, setPart, near } from '../sim/beneath.js';
import { say } from '../sim/beats.js';
const PI = Math.PI;
export default chapter('6.1', (c) => {
  c.look('home-gate'); c.skyline = false; c.cast = ['renee', 'speedy', 'ember', 'frosty', 'samson', 'townsman', 'townswoman', 'baker']; c.ground = 'plaster'; c.world.hide = () => true;
  const UP = 4.6, GATE = 26, STAIR = [164, 179], ROOM = { x: 52, z: 198 };
  c.route([[0, 0, 0, 9], [0, 18, 0, 10], [0, GATE - 1, 0, 7], [0, GATE + 1, 0, 3], [0, 33, 0, 4], [0, 35, 0, 5.4], [0, 47, 0, 5.4], [0, 49, 0, 2.2], [0, 71, 0, 2.2], [0, 73, 0, 4.4], [0, 79, 0, 4.4], [0, 81, 0, 2], [0, 83, 0, 6.4], [0, 99, 0, 6.4], [0, 101, 0, 2], [0, 103, 0, 3.6], [0, 108, 0, 3.6], [0, 110, 0, 2], [0, 112, 0, 6.4], [0, 124, 0, 6.4], [0, 126, 0, 2.6], [0, 146, 0, 2.6], [0, 148, 0, 5.4], [0, 161, 0, 5.4], [0, STAIR[0], 0, 2], [0, STAIR[1], UP, 2], [0, 182, UP, 2.4], [5, 186, UP, 2.4], [40, 186, UP, 2.4], [ROOM.x - 6, 186, UP, 2.4], [ROOM.x, 190, UP, 2], [ROOM.x, 193, UP, 5.4], [ROOM.x, 206, UP, 5.4]], { kind: 'wall', rise: 9, from: .4, to: 1.4 });
  const D = (z) => { let lo = 0, hi = c.world.progress(0, 182, 180).d; for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (c.world.at(m).z < z) lo = m; else hi = m; } return lo; }, G = (x, d) => c.world.progress(x, 186, d).d, beat = (g) => g.s.beat.i, L = (a, b) => c.lines('6.1p', a, b);
  const inside = (g) => beat(g) > 1 && beat(g) < 5; c.still = (g) => inside(g) || beat(g) === 7;

  // the step outside, with a kettle on it; the bar; the door for a cat nobody has any more
  c.part('kettle', 'prop', { x: 3.4, z: GATE - 4.4, yaw: PI, fy: 0 }, { see: 'kettle', r: 0 });
  c.beat({ k: 'scene', d: D(9), trig: 3, goal: 0, stage: { at: { x: 0, z: GATE - 7, yaw: 0 }, stay: 0 }, folk: { renee: [2.2, 2.6] }, shots: { open: 'group', 0: 'two:joshua', 2: 'medium', 5: 'close:daniel', 8: 'close:joshua', 16: 'close:renee' } });
  const latch = c.part('bar', 'lever', { x: 1.2, z: GATE + 2.2, yaw: PI, fy: 0 }, { on: { off: { use: 'on' } }, who: ['daniel'], r: 1.7, see: 'barlatch', did: (g) => setPart(g, 'housegate', 'open', 'daniel') });
  c.gate('housegate', 'prop', D(GATE), { st: 'shut', on: {}, only: 'daniel', wide: 8, high: 6, thick: .5, crawl: 1 });
  c.beat({ k: 'gate', d: D(GATE) - 1, goal: 0, part: 'housegate', at: latch, act: 'use', say: L(1, 3), after: L(4, 6) });

  // ---- do what they do
  const BUTLER = { x: 0, z: 78.4 }, TABLE = { x: 3.4, z: 91 };
  c.part('trays', 'lever', { x: 4.2, z: 37.4, yaw: -PI / 2, fy: 0 }, { on: { off: { use: 'on' } }, r: 2, see: 'trayrack', did: (g) => { V(g).tray = 1; say(g, L(10, 13)); g.ev('traytaken', {}); } });
  c.part('sideboard', 'lever', { x: -2.8, z: 105.6, yaw: PI / 2, fy: 0 }, { on: { off: { use: 'on' } }, r: 2, see: 'sideboard', off: (g) => !V(g).tray, did: (g) => { V(g).tray = 0; V(g).put = 1; g.ev('traydown', {}); setPart(g, 'kitchendoor', 'open'); } });
  c.part('chair0', 'lever', { x: 1.5, z: 89.6, yaw: PI / 2, fy: 0 }, { r: 1.3, see: 'chair' }); c.part('chair1', 'lever', { x: 1.5, z: 92.4, yaw: PI / 2, fy: 0 }, { r: 1.3, see: 'chair' }); c.box({ x: TABLE.x, z: TABLE.z, yaw: 0, fy: 0 }, .9, .85, 3.8, { see: 'dinnertable', surf: 'wood' });
  c.part('diners', 'prop', { ...TABLE, yaw: 0, fy: 0 }, { st: 'up', r: 0, see: 'diners' });
  c.gate('butlerdoor', 'prop', D(81), { st: 'shut', on: {}, wide: 5, high: 5, thick: .3, see: 'housedoor' }); c.gate('diningdoor', 'prop', D(101), { st: 'shut', on: {}, wide: 5, high: 5, thick: .3, see: 'housedoor' }); c.gate('kitchendoor', 'prop', D(110), { st: 'shut', on: {}, wide: 5, high: 5, thick: .3, see: 'housedoor' });
  const at = (g) => beat(g) === 2 && g.s.beat.st === 'on';
  household(c, { on: (g) => at(g) && !V(g).put && !(V(g).table && Object.keys(V(g).table.seat).length), hands: (g, h) => h.z > 48, rooms: [36, 50.4, 82.4], folk: [
    { x: 3, z: 41, to: [-3, 45], s: 7, do: 'tray' }, { x: .95, z: 52, to: [.95, 69], s: 11, do: 'tray' }, { x: -.95, z: 70, to: [-.95, 54], s: 12, at: .6, do: 'linen' }, { x: 3.4, z: 75, yaw: PI / 2, do: 'dust', sees: 4.5 }, { ...BUTLER, yaw: PI, do: 'butler', blind: 1 }, { x: 2.6, z: 105, yaw: PI / 2, do: 'polish', sees: 3 } ] });
  const bowBot = bowing(c, { at: BUTLER, times: { easy: 1, medium: 2, hard: 3 }, on: (g) => at(g) && !V(g).bowed, done: (g) => { V(g).bowed = 1; setPart(g, 'butlerdoor', 'open'); say(g, L(14, 15)); } });
  const tableBot = table(c, { at: TABLE, chairs: ['chair0', 'chair1'], on: (g) => at(g) && !V(g).dined && g.s.prog > D(83), done: (g) => { setPart(g, 'diningdoor', 'open'); } });
  c.step((g) => { const q = V(g).table, p = g.s.parts.diners; if (q && p.st !== q.k) setPart(g, 'diners', q.k); });
  // the crowd in the corridor: a child forgets, and is looked at, and remembers
  const slowly = (to) => (g, h, inp, bot) => { bot.go(g, h, to.x, to.z, inp, .3); const eye = V(g).ears || 0, k = bot.kind === 'child' && eye < .3 ? .7 : .44; inp.mx *= k; inp.mz *= k; };
  const use = (id) => (g, h, inp, bot) => { const p = c.parts[id]; if (Math.hypot(h.x - p.x, h.z - p.z) > 1.4) return slowly(p)(g, h, inp, bot); if (!bot.press && bot.t > (bot.next || 0)) { bot.next = bot.t + .8; bot.hit('rb', .07); } };
  c.beat({ k: 'puzzle', d: D(34), trig: 1, goal: 1, say: L(7, 9), step: (g) => { const v = V(g); if (g.leader().z > 71) v.walked = 1; if (v.bowed && !v.dine && g.s.prog > D(84)) { v.dine = 1; say(g, L(16, 16)); } }, end: (g) => { g.s.teach = null; }, steps: [
    { act: 'use', at: c.parts.trays, done: (g) => !!V(g).tray || !!V(g).put, skip: (g) => { V(g).tray = 1; }, bot: use('trays') },
    { act: 'go', at: { x: 0, z: 73 }, done: (g) => !!V(g).walked, skip: (g) => { V(g).walked = 1; }, bot: slowly({ x: 0, z: 73 }) },
    { act: 'go', at: BUTLER, done: (g) => !!V(g).bowed, skip: (g) => { V(g).bowed = 1; setPart(g, 'butlerdoor', 'open'); }, bot: bowBot },
    { act: 'use', at: c.parts.chair0, done: (g) => !!V(g).dined, skip: (g) => { V(g).dined = 1; setPart(g, 'diningdoor', 'open'); }, bot: tableBot },
    { act: 'use', at: c.parts.sideboard, done: (g) => !!V(g).put, skip: (g) => { V(g).put = 1; V(g).tray = 0; setPart(g, 'kitchendoor', 'open'); }, bot: use('sideboard') } ] });

  // ---- the kitchen, the portraits, the schoolroom
  c.part('spoon', 'talk', { x: -3.6, z: 118, yaw: PI / 2, fy: 0 }, { r: 2.2, see: 'cook', did: (g) => { if (!V(g).salt) { V(g).salt = 1; say(g, L(17, 17)); } } });
  c.part('tin', 'berry', { x: 4.8, z: 121, yaw: 0, fy: 0 }, { see: 'biscuittin' }); c.part('duster', 'prop', { x: 1.7, z: 133, yaw: PI / 2, fy: 0 }, { see: 'servant', st: 'dust', n: 7, r: 0 });
  for (let i = 0; i < 5; i++) c.part('portrait' + i, 'mark', { x: i % 2 ? -2.3 : 2.3, z: 128.5 + i * 3.6, yaw: i % 2 ? PI / 2 : -PI / 2, fy: 0 }, { r: 2.6, see: 'portrait', n: i, did: i === 4 ? (g) => say(g, L(18, 18)) : undefined });
  c.part('board', 'mark', { x: 0, z: 160, yaw: PI, fy: 0 }, { x: 3.4, r: 3.4, see: 'blackboard', did: (g) => say(g, L(19, 20)) });
  c.beat({ k: 'explore', d: D(111), trig: 0, goal: 2, to: D(161.6), bot: (g, h, inp, bot) => { const P = g.s.parts, v = V(g); if (h.z < 119 && !v.salt && bot.kind !== 'teen') { const p = c.parts.spoon; if (Math.hypot(h.x - p.x, h.z - p.z) > 1.7) bot.go(g, h, p.x + 1.2, p.z, inp, .3); else if (!bot.press && bot.t > (bot.next || 0)) { bot.next = bot.t + 1; bot.hit('rb', .07); } return true; } if (h.z < 148 && h.z > 126) { const i = [0, 1, 2, 3, 4].find((n) => P['portrait' + n].st !== 'done'); if (i !== undefined && bot.kind !== 'teen') { bot.go(g, h, 0, c.parts['portrait' + i].z, inp, .2); return true; } } if (h.z > 148 && P.board.st !== 'done') { bot.go(g, h, 1.4, 158.6, inp, .2); return true; } return false; } });

  // ---- up the stairs, and along the gallery he was not supposed to be in
  const SEAT = { x: 30, z: 183.4 }; c.part('windowseat', 'talk', { ...SEAT, yaw: PI, fy: UP }, { r: 2, see: 'windowseat' }); c.part('cushion', 'berry', { x: SEAT.x + 1.6, z: SEAT.z + .5, yaw: 0, fy: UP }, {}); c.say(G(SEAT.x - 6, 200), '6.1p', 21, 23);
  c.beat({ k: 'walk', d: D(162), goal: 2 });

  // ---- the boys' room
  const RM = { at: { x: ROOM.x, z: ROOM.z - 2.4, yaw: 0 } }, end = c.world.progress(ROOM.x, ROOM.z - 6, 230).d; c.part('tallone', 'prop', { x: ROOM.x + 2.9, z: ROOM.z + 2.2, yaw: PI / 2, fy: UP }, { st: 'smooth', r: 0, see: 'tallservant' });
  c.box({ x: ROOM.x + 2.9, z: ROOM.z + 5.2, yaw: 0, fy: UP }, .75, .5, 1.2, { see: 'boysbed', surf: 'wood' }); c.box({ x: ROOM.x - 2.9, z: ROOM.z + 5.2, yaw: 0, fy: UP }, .75, .5, 1.2, { see: 'boysbed', surf: 'wood', n: 1 });
  c.beat({ k: 'scene', d: end, trig: 1, stage: RM, music: 'none', shots: { open: { eye: [-2.6, 1.5, -3], look: [1.4, 1.1, 4], fov: 46 }, 0: 'close:joshua', 1: 'close:daniel', 2: 'close:vanessa' }, end: (g) => { setPart(g, 'tallone', 'aside'); g.ev('righttune', {}); } });
  c.beat({ k: 'scene', d: end, trig: 1, goal: 3, stage: RM, music: 'none', shots: { open: 'group', 0: 'close:michael', 3: 'close:michael', 4: 'close:vanessa', 5: 'close:michael' }, end: (g) => setPart(g, 'trapdoor', 'found') });

  // ---- the last camp: everybody has one thing to say, and you choose whom to sit by. The way down can wait
  const TRAP = { x: ROOM.x + 2.9, z: ROOM.z + 3.1 }, SIT = { joshua: [-2.4, -.6], daniel: [1.7, .4], vanessa: [-.6, 1.9], michael: [.4, -2.3], renee: [-3.6, 2] }, SAYS = { joshua: [1, 1], daniel: [2, 2], vanessa: [3, 3], michael: [4, 6], renee: [7, 8] };
  c.seats = SIT; c.part('trapdoor', 'lever', { ...TRAP, yaw: 0, fy: UP }, { st: 'under', on: { found: { use: 'open' } }, r: 1.6, see: 'trapdoor', off: (g) => beat(g) !== 7 });
  const place = (id) => ({ x: ROOM.x + SIT[id][0], z: ROOM.z - 1 + SIT[id][1], y: UP }), resting = (g) => beat(g) === 7 && g.s.beat.st === 'on'; c.part('reneesits', 'prop', { x: ROOM.x + SIT.renee[0], z: ROOM.z - 1 + SIT.renee[1], yaw: 1.9, fy: UP }, { st: 'away', r: 0, see: 'reneesits' }); c.part('nightlamp', 'prop', { x: ROOM.x, z: ROOM.z - 1, yaw: 0, fy: UP }, { r: 0, see: 'nightlamp' });
  c.sits = (g, id) => { if (c.sat(g, id)) return 'chair'; return resting(g) && !g.isPlayer(id) && Math.hypot(g.s.heroes[id].x - place(id).x, g.s.heroes[id].z - place(id).z) < .7 ? 'sit' : ''; };
  const unheard = (g) => Object.keys(SAYS).filter((id) => !(V(g).by || []).includes(id) && !g.isPlayer(id));
  c.beat({ k: 'rest', d: end, trig: 2, goal: 3, music: 'family', sits: 1, start: (g) => { V(g).by = []; setPart(g, 'reneesits', 'here'); if (g.s.parts.trapdoor.st === 'under') setPart(g, 'trapdoor', 'found'); }, done: (g) => g.s.parts.trapdoor.st === 'open' && g.s.parts.trapdoor.t > 1.4,
    step: (g, b, dt) => { const s = g.s, v = V(g); for (const h of g.heroes) if (!g.isPlayer(h.id)) h.ai.asked = { ...place(h.id) }; else h.ai.asked = null; let t = null;
      for (const p of s.players) { const h = s.heroes[p.hero], id = unheard(g).find((n) => Math.hypot(h.x - place(n).x, h.z - place(n).z) < 1.9); if (!id) continue; if (!t) t = { hero: '', act: 'y', text: 'Sit by ' + { joshua: 'Joshua', daniel: 'Daniel', vanessa: 'Vanessa', michael: 'Michael', renee: 'Renee' }[id] }; if (h.held.y > 0 && h.held.y < .02 && !s.saying) { v.by.push(id); say(g, c.lines('6.1d', ...SAYS[id])); h.still = 1.2; g.ev('sitsby', { who: id }); } }
      // when everybody has been listened to, the one who listened has something to say as well
      const me = s.players[0].hero; if (s.players.length === 1 && v.by.length === 4 && !v.by.includes(me) && !s.saying && !s.queue.length) { v.by.push(me); say(g, c.lines('6.1d', ...SAYS[me])); }
      s.teach = s.saying ? null : t; if (g.def.parts.trapdoor && s.parts.trapdoor.st === 'open') s.teach = null; }, end: (g) => { g.s.teach = null; for (const h of g.heroes) h.ai = {}; },
    bot: (g, h, inp, bot) => { const id = bot.kind === 'teen' ? null : unheard(g)[0], p = id ? place(id) : c.parts.trapdoor; if (g.s.saying || g.s.queue.length) return true; if (Math.hypot(h.x - p.x, h.z - p.z) > 1.5) { bot.go(g, h, p.x, p.z, inp, .4); return true; } if (!bot.press && bot.t > (bot.next || 0)) { bot.next = bot.t + .8; bot.hit(id ? 'y' : 'rb', .07); } return true; } });
  c.lights = [[0, 'home-gate'], [D(GATE + 1), 'home-dark'], [D(163), 'home-moon']];
  c.dress('home', { GATE, STAIR, UP, ROOM, SEAT, TABLE, BUTLER, TRAP, SIT });
  c.view('wide', { d: D(83), back: 0, up: 1.9, side: 4.6, look: [D(95), 1.1, -2.4], fam: [D(88.5), 1.6], cast: {}, then: (g) => { g.jump(2); g.s.beat.st = 'on'; Object.assign(V(g), { tray: 1, walked: 1, bowed: 1 }); }, wait: 30 }); c.view('play', { d: D(55), back: 5, up: 1.8, side: .7, fam: [D(55), -.5], look: [D(68), 1.15, -.3], cast: {}, wait: 200 });
});
