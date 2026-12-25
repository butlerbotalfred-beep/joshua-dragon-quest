// 7.1 The Festival: a gate goes up; somebody very large says that she is sorry; two cups; a name; two lanterns. And then an evening, as long as you like.
import { chapter } from '../sim/chapter.js';
import { setPart } from '../sim/parts.js';
import { say } from '../sim/beats.js';
import { snowfight, curling } from '../sim/frostpeak.js';
import { acornToss, danceFloor, company, rematch, foundOf, every } from '../sim/festival.js';
import { dist } from '../core/math.js';
const PI = Math.PI, S = (g, id) => g.s.parts[id].st;
export default chapter('7.1', (c) => {
  c.look('festival-dusk'); c.skyline = false; c.keeper = false; c.ground = 'cobble'; c.world.hide = () => true; c.world.fall = 6; c.world.voidY = -20; c.margin = 40;
  c.cast = ['dragon', 'keeper', 'renee', 'speedy', 'ember', 'frosty', 'samson', 'fifth', 'baker', 'fiddler', 'townsman', 'townswoman', 'guard', 'archer', 'bear', 'golem', 'yeti', 'gargoyle', 'owl', 'horse', 'wolf', 'vine', 'snowling', 'clinker'];
  // a road, a gate at 0, and behind it a yard as big as a village green with a wall all round it
  const HALF = 23, END = 84; c.yard = { half: HALF, end: END };
  c.route([[0, -34, 0, 8], [0, -9, 0, 8], [0, -1.5, 0, 6], [0, 3, 0, 6], [0, 7, 0, HALF], [0, END - 5, 0, HALF], [0, END, 0, 4], [0, END + 5, 1.2, 3.2]], { kind: 'wall', rise: 14, from: .3, to: 1.6 });
  const P = c.places = { gate: { x: 0, z: 0 }, dance: { x: 0, z: 40 }, kitchen: { x: 21.6, z: 33 }, stall: { x: 13, z: 17 }, stage: { x: 5, z: 64 }, forge: { x: 20, z: 62 }, bear: { x: -17.5, z: 34 }, cart: { x: -13, z: 12 }, table: { x: 10.5, z: 47 }, rink: { x: 14.2, z: 54 }, snow: { x: -11, z: 74 }, her: { x: -11, z: 55, yaw: 2.2 }, bed: { x: 0, z: END - .6 }, stand: { x: 11, z: 25.5 }, basket: { x: 18, z: 25.5 } };
  c.begin({ x: 0, y: 0, z: -12, yaw: 0 }); const at = (p, yaw = 0, y = 0) => ({ x: p.x, z: p.z, yaw, fy: y });

  // ---- the gate. Michael is on the inside of it this time
  const gate = c.gate('homegate', 'prop', c.world.progress(0, 0).d, { st: 'shut', on: {}, shut: ['shut', 'stuck'], wide: 8, high: 16, thick: .55, loose: true, y: 0, r: 0, see: 'homegate', keep: 0 }); const G = (g) => g.s.vars.lift || (g.s.vars.lift = { v: 0, st: 'lift', t: 0 });
  const first = (g) => g.s.beat.i === 0; c.only = first; c.still = first; c.unarmed = () => true;
  const put = (g, id, x, z, yaw) => { const h = g.s.heroes[id]; h.x = x; h.z = z; h.y = 0; h.vx = h.vz = h.vy = 0; h.face = yaw; h.safe = { x, y: 0, z }; h.ai = {}; };
  const outside = (g) => { [['joshua', -2.6, -4.6], ['daniel', -1.2, -5.4], ['vanessa', 2.8, -5]].forEach(([id, x, z]) => put(g, id, x, z, 0)); put(g, 'michael', 0, 1.15, PI); };
  c.minds = (g, h, inp, go) => (first(g) ? inp : evening(g, h, inp, go));
  c.beat({ k: 'set', d: 0, goal: 0, music: 'none', s: 50, start: (g) => { g.become('michael'); outside(g); g.s.vars.lift = null; }, end: (g) => { g.s.teach = null; g.s.parts.homegate.lift = 0; setPart(g, 'homegate', 'open', 'dragon'); },
    step: (g, b, dt) => { const L = G(g), s = g.s, p = s.parts.homegate, m = s.heroes.michael, two = s.players.slice(1).map((q) => s.heroes[q.hero]), holds = [m, ...two].some((h) => h.held.rb > 0 || h.held.y > 0); L.t += dt; m.x = 0; m.z = 1.15; m.face = PI;
      if (L.st === 'lift') { s.teach = b.t > 2.2 ? { hero: 'michael', act: 'rb', text: 'Hold to lift' } : null; const on = b.t > 2.2 && (holds || b.t > 16); if (on && !L.said) { L.said = 1; say(g, c.lines('7.1p', 1)); g.ev('gatestrain', {}); } L.on = on ? 1 : 0; L.v = Math.max(0, Math.min(1, L.v + (on ? dt / 3.4 : -dt * .5))); p.lift = L.v * .62; if (L.v >= 1) { L.st = 'stuck'; L.t = 0; s.teach = null; g.ev('gatestuck', {}); say(g, c.lines('7.1p', 2)); } return; }
      if (L.st === 'stuck') { p.lift = .62 - .12 * Math.min(1, L.t / 4) + .015 * Math.sin(L.t * 23) * (L.t < 3 ? 1 : 0); if (L.t > 5.2 && !s.saying && !s.queue.length) { L.st = 'ask'; L.t = 0; L.on = 0; say(g, c.lines('7.1p', 3)); g.ev('askhand', {}); } return; }
      // she looks behind her, in case it was somebody else. And then one claw, under the edge
      if (L.st === 'ask') { p.lift = .5; if (L.t > 7.4) { L.st = 'claw'; L.t = 0; g.ev('claw', {}); } return; }
      if (L.st === 'claw') { if (L.t > 1.7 && S(g, 'homegate') !== 'open') { setPart(g, 'homegate', 'open', 'dragon'); g.ev('gateup', { x: 0, y: 6, z: 0 }); } if (L.t > 5) { L.st = 'arm'; L.t = 0; g.ev('arm', {}); say(g, c.lines('7.1p', 4)); } return; }
      L.done = L.t > 6.5 && !s.saying; },
    done: (g) => G(g).done, bot: (g, h, inp) => { inp.rb = 1; return true; } });
  c.camera = (g) => { if (!first(g)) return null; const L = G(g); return L.st === 'arm' ? { yaw: .5, pitch: .06, up: 1.5, dist: 8.5, fov: 50, through: 1 } : L.st === 'claw' ? { yaw: PI + .2, pitch: -.12, up: 2.2, dist: 12, fov: 62, through: 1 } : { yaw: PI + .16, pitch: .02, up: 1.5, dist: 6.4, side: 0, fov: 54, through: 1 }; };

  // ---- she comes in. Nobody breathes
  c.beat({ k: 'scene', d: 4, trig: 99, goal: -1, music: 'none', lead: 8, stage: { at: { x: 0, z: 17, yaw: PI }, marks: { joshua: [2.6, .4], daniel: [3.4, -.6], vanessa: [-2.8, .2], michael: [-3.8, -.6] } }, rests: { '7.1a-01': 2.6, '7.1a-02': 2.4, '7.1a-03': 1.6, '7.1a-06': 1.4 },
    shots: { open: { eye: [1.6, 2.1, -7.5], look: [0, 4, 16], fov: 46, push: .06, blur: 0, next: [4.2, { eye: [3.6, 1.1, 5.4], look: [-.4, 4.4, 14], fov: 58, blur: 0 }] }, 0: { eye: [-1.6, 1.35, 1.2], look: [.2, 4.6, 9], fov: 50, blur: 0 }, 1: { eye: [2.2, 1.4, -.9], look: [0, 2.7, 7], fov: 46, push: .06, blur: 0 }, 2: { eye: [7.6, 1.7, 1.3], look: [4.7, 2.05, -1.3], fov: 34 }, 3: { eye: [-4, 1.5, .8], look: [-6.3, 1.5, -2.6], fov: 32 }, 4: { eye: [.9, 1.4, 1.6], look: [0, 3.2, 8], fov: 42, blur: 0 }, 5: { eye: [-8.1, 1.75, -4.2], look: [-4.6, 1.5, -1], fov: 34, next: [2, 'close:michael'] } }, start: (g) => { for (const p of g.s.players) if (g.s.players.length < 2) p.hero = 'joshua'; } });
  // ---- two cups, at the side, not in the middle of anything
  const K = P.kitchen; c.beat({ k: 'scene', d: 5, trig: 99, music: 'none', lead: 5.5, stage: { at: { x: 18.4, z: K.z, yaw: PI / 2 }, marks: { michael: [-9.4, 2.4], vanessa: [-8, 2.7], joshua: [-7.1, 2.9], daniel: [-6.2, 2.9] }, to: [-8, 12],
      then: { '7.1b-06': { marks: { michael: [-5.2, -1.6], vanessa: [-3.9, -2.3], joshua: [-2.4, -2.7], daniel: [-1.2, -2.9] }, to: [0, 2] } } }, rests: { '7.1b-02': 2, '7.1b-04': 9, '7.1b-08': 1.6 },
    shots: { open: { eye: [2.2, 1.5, -4.6], look: [-.1, 1.5, 2], fov: 42, blur: .4 }, 0: { eye: [1.75, 1.5, .5], look: [-.55, 1.5, 1.75], fov: 32 }, 1: { eye: [-1.7, 1.5, .4], look: [.55, 1.34, 1.72], fov: 30, next: [4.6, { eye: [.9, 1.2, -2], look: [-.2, 1.05, 2.2], fov: 38 }] }, 2: { eye: [-1.5, 1.45, .2], look: [.5, 1.36, 1.72], fov: 30, next: [3.8, { eye: [.5, 1.35, -1.7], look: [0, 1.25, 1.7], fov: 34 }] },
      3: { eye: [.55, 1.45, -1.05], look: [-.02, 1.38, 1.7], fov: 34, push: .05, next: [6.4, { eye: [3.4, 1.35, -3.4], look: [-.3, 1.3, 2], fov: 32, push: .03, next: [2.6, { eye: [-6.6, 1.1, -3.2], look: [-7.8, 1.1, 2.7], fov: 40 }] }] }, 4: { eye: [2.6, 1.55, .5], look: [-3.4, 1.15, 2.2], fov: 34 }, 5: { eye: [.7, 1.5, -5.6], look: [-1, 1.3, 1], fov: 40, next: [4.2, { eye: [-.9, 1.4, -.6], look: [-.2, 1.42, 1.7], fov: 32 }] }, 6: 'close:joshua', 7: { eye: [-1.2, 1.4, -.5], look: [-.1, 1.4, 1.7], fov: 34 } } });
  // ---- a name. Nobody ever asked
  c.beat({ k: 'scene', d: 6, trig: 99, music: 'none', lead: 3, choices: [[10, 11, 12, 13]], askLast: 1, keeps: 'name', asks: 'What is she called?', faces: ['joshua', 'daniel', 'vanessa', 'michael'], stage: { at: { x: 0, z: 25, yaw: 0 }, marks: { daniel: [.3, .4], joshua: [-1.1, -.5], vanessa: [1.7, -.5], michael: [-2.4, -1] }, to: [0, 12] },
    shots: { open: { eye: [2.6, 1.5, -4.6], look: [0, 3.2, 8], fov: 48, blur: 0 }, 0: 'close:daniel', 1: { eye: [-1.6, 1.3, .6], look: [.2, 3.6, 8], fov: 46, blur: 0 }, 2: 'close:daniel', 3: { eye: [1.8, 1.4, 1.6], look: [0, 3.4, 8], fov: 38, push: .06, blur: 0 }, 4: 'close:joshua', 5: 'close:daniel', 6: 'close:vanessa', 7: 'medium:michael', 8: { eye: [.2, 1.35, 4.4], look: [-.5, 1.15, -.6], fov: 44, blur: .3 }, 9: { eye: [-1.1, 1.3, 2.2], look: [0, 3.5, 8], fov: 36, push: .06, blur: 0 } } });
  // ---- her first pair: one for herself, and one for whoever is still out here
  c.beat({ k: 'scene', d: 7, trig: 99, music: 'none', lead: 5, stage: { at: { x: 0, z: 15, yaw: PI }, marks: { vanessa: [-1.5, 1], joshua: [1.3, .9], daniel: [2.2, .3], michael: [-2.8, .2] }, to: [0, 15] }, rests: { '7.1d-01': 3.4, '7.1d-02': 1, '7.1d-03': 8.5, '7.1d-04': 1.6, '7.1d-05': 2.4 },
    shots: { open: { eye: [3.4, 1.7, -4.4], look: [-.6, 3, 7], fov: 46, blur: 0 }, 0: { eye: [1.4, 1.5, 1.4], look: [-1.4, 2.3, 6], fov: 44, blur: 0, next: [4.9, { eye: [3.4, 2, 3], look: [6.4, 5.4, 10], fov: 44, blur: 0 }] }, 1: { eye: [-3, 1.5, -2.4], look: [0, 4.6, 8], fov: 50, blur: 0 }, 2: { eye: [-2.7, 1.5, 3], look: [-1.4, 1.5, .9], fov: 32, next: [2.4, { eye: [1.2, 1.9, -5.6], look: [0, 4.4, 14], fov: 46, blur: 0 }] }, 3: { eye: [6.4, 1.5, 27], look: [-3.4, 5.6, 18], fov: 52, blur: 0 }, 4: { eye: [-2.8, 1.5, 3], look: [-1.4, 1.5, .9], fov: 30, next: [3.8, { eye: [.6, 2.4, 12], look: [0, 4.6, -16], fov: 54, blur: 0 }] } } });

  c.step((g) => { if (g.s.beat.i > 0 && S(g, 'homegate') !== 'open') setPart(g, 'homegate', 'open', 'dragon'); });

  // ---- the rest of the evening
  const here = (g) => g.s.beat.i === 5 && g.s.beat.st === 'on', away = (g) => !here(g), up = (g) => (g.s.vars.sky || 0) > 0;
  company(c, '7.1f', { baker: { ...P.stall, z: P.stall.z + 1 }, fiddler: { x: P.stage.x, z: P.stage.z - 1.6, r: 2.8 }, girl: { x: -8, z: 25 }, renee: { x: K.x - 1, z: K.z - 1.2 }, keeper: { x: K.x - 1, z: K.z + 1.4 }, dragon: { x: P.her.x + 6.6, z: P.her.z - 6, r: 3.6 } },
    { baker: { michael: [1], vanessa: [2], joshua: [3], daniel: [4, 5] }, fiddler: { vanessa: [6], joshua: [7], michael: [8], daniel: [6] }, girl: { daniel: [9, 10], joshua: [11], anyone: [12] }, renee: { joshua: [13], daniel: [14], michael: [15], vanessa: [16] }, keeper: { joshua: [17], daniel: [18], vanessa: [19], michael: [20] }, dragon: { joshua: [21, 22], daniel: [23, 24], vanessa: [25], michael: [26, 27], anyone: [28] } }, { off: away });
  c.parts['to-dragon'].off = (g) => away(g) || up(g);
  const prop = (id, p, o) => c.part(id, 'prop', at(p, p.yaw), { off: away, use: true, ...o });
  // the sandwich: a new one, cut in five
  prop('sandwich', P.table, { st: 'whole', on: { whole: { use: 'shared' } }, r: 2, see: 'sandwichtable', text: 'Share it out', did: (g) => { g.ev('sandwich', {}); say(g, c.lines('7.1f', 29)); } });
  // the wheel, with bark in it, and bronze, and stone
  prop('cart', P.cart, { st: 'three', on: { three: { use: 'lifting' } }, after: { lifting: [3.2, 'mended'] }, who: ['michael'], r: 2.6, see: 'festivalcart', text: 'Put the wheel back', yaw: .5 });
  c.step((g) => { const s = g.s, v = s.vars; if (S(g, 'cart') === 'mended' && !v.start && s.parts.cart.t > 2.4 && !s.saying) { v.start = 1; say(g, c.lines('7.1f', 30)); } });
  const floor = { x: P.dance.x, z: P.dance.z, y: 0 }; danceFloor(c, { at: floor, r: 7.2, need: 10, while: here });
  acornToss(c, { stand: at(P.stand, PI / 2), basket: at(P.basket), y: 0, while: here, off: away, text: 'Throw an acorn' });
  const R = P.rink, near = (g, x, z, w, d) => g.s.players.some((p) => { const h = g.s.heroes[p.hero]; return Math.abs(h.x - x) < w && h.z > z - 5 && h.z < z + d; });
  curling(c, { at: { x: R.x, y: 0, z: R.z }, half: 2.6, len: 19, while: (g) => here(g) && near(g, R.x, R.z, 5, 20), help: { easy: .3, medium: .14, hard: .06 }, shots: { easy: 4, medium: 4, hard: 3 }, rounds: [{ stones: [[0, 8]], plate: [0, 14.5, 1.5] }] });
  c.step((g, dt) => { const v = g.s.vars; if (v.rink && v.rink.n > 0) { v.curled = 1; v.again = (v.again || 0) + dt; if (v.again > 5) { v.again = 0; v.rink = null; g.ev('rinkreset', { x: R.x, y: 0, z: R.z }); } } });
  // a rematch. The Yeti referees, in silence
  const SIDES = [['joshua', 'daniel'], ['vanessa', 'michael']], W = P.snow, on = (g) => here(g) && !!(g.s.vars.match && g.s.vars.match.on);
  rematch(c, { at: { ...W, y: 0 }, r: 8.5, need: 6, sides: SIDES }); snowfight(c, { at: { x: W.x, y: 0, z: W.z }, r: 7.5, while: on, queen: () => false, sides: () => SIDES, hit: (g, h, who) => c.scoreMatch(g, who) });
  c.part('to-yeti', 'talk', { x: W.x + 6, z: W.z - 6.5 }, { y: 0, r: 2.4, off: (g) => away(g) || on(g), text: 'Ask for a rematch', did: (g) => { const s = g.s; if (s.players.length < 2) put(g, s.players[0].hero, W.x + (SIDES[0].includes(s.players[0].hero) ? -5 : 5), W.z, 0); c.startMatch(g); } });
  c.part('to-bear', 'talk', { x: P.bear.x + 4.6, z: P.bear.z }, { y: 0, r: 2.6, off: (g) => away(g) || !(g.s.story.sides || []).includes('s1'), text: 'Say good evening', did: (g) => say(g, ['7.1g-01']) });
  // every lantern there is: then they go up, and somebody looks at her wings as if she had just remembered them
  c.step((g, dt) => { const s = g.s, v = s.vars; if (!here(g)) return; if (!v.sky && s.beat.t > 14 && every(g, 'berry') && !s.saying && !s.queue.length) { v.sky = .01; say(g, c.lines('7.1L', 1, 2)); g.ev('lanternsup', { x: 0, y: 6, z: 40 }); g.show(13, [[7, 1.9, 45, -2, 7, 84, 56], [6.4, 1.8, 47, -2, 9, 84, 56], [5, 1.7, 50, -1, 19, 90, 60], [4, 1.6, 52, 0, 28, 96, 62]]); ending(g, 'lanterns'); } if (v.sky) v.sky += dt; });
  const ending = (g, k) => { const e = g.s.story.endings || (g.s.story.endings = []); if (!e.includes(k)) e.push(k); };
  // leave by going to bed. There is no hurry
  c.part('bed', 'talk', P.bed, { y: 0, r: 2.6, off: away, text: 'Go to bed', did: (g) => { g.s.vars.bed = 1; } });
  c.lanterns = (g) => g.s.vars.allOf || Math.max(1, foundOf(g, 'berry'));
  // where the others are when nobody is asking anything of them
  const SPOTS = { joshua: [[P.table.x - 1.6, P.table.z - 1], [P.stand.x, P.stand.z + 1.4], [P.her.x + 6, P.her.z - 7.4], [-7, 23.6]], daniel: [[-6.6, 25.6], [P.her.x + 7.6, P.her.z - 5], [P.forge.x - 2.6, P.forge.z], [P.table.x - 1.8, P.table.z + 1]], vanessa: [[P.stage.x - 2.4, P.stage.z - 3.4], [K.x - 2.4, K.z - 2.4], [P.stall.x - 2, P.stall.z + 1.4], [2.4, 40]], michael: [[P.cart.x + 2.2, P.cart.z + .6], [P.stall.x - 2.2, P.stall.z], [2, 5], [.8, 40]] };
  function evening(g, h, inp, go) {
    if (!here(g)) return null; if (on(g)) return c.snowMind(g, h, inp, go); if (h.ai.asked || (h.id === 'vanessa' || h.id === 'michael') && near(g, R.x, R.z, 5, 20)) return null; const i = ['joshua', 'daniel', 'vanessa', 'michael'].indexOf(h.id), v = g.s.vars;
    if (v.floor && v.floor.on) { c.danceMind(g, h, i % 3, go); return inp; }
    const n = Math.floor((g.s.beat.t + i * 7) / 24) % 4, [x, z] = SPOTS[h.id][n]; go(x, z, .5, .55); return inp;
  }
  // the evening of somebody made of rules: once round everything, and to bed
  const TOUR = [['to-baker'], ['cart', 'michael'], ['to-girl', 'daniel'], ['dance'], ['toss'], ['to-renee'], ['to-keeper'], ['sandwich', 'joshua'], ['to-dragon'], ['curl'], ['to-fiddler', 'vanessa'], ['to-dragon', 'daniel'], ['to-yeti'], ['snow']];
  const tour = (g, h, inp, bot) => {
    const v = g.s.vars, q = TOUR[bot.i || (bot.i = 0)], next = () => { bot.i++; bot.since = g.s.beat.t; }; bot.since = bot.since || g.s.beat.t; const late = g.s.beat.t - bot.since; if (on(g)) { bot.since = g.s.beat.t; return c.snowBot(g, h, inp, bot); }
    if (!q || !bot.o.explore && bot.i > 5) { if (bot.p) { bot.go(g, h, 0, 70, inp, 2); return true; } if (bot.go(g, h, P.bed.x, P.bed.z - .8, inp, .8) && bot.t > (bot.next || 0)) { bot.next = bot.t + .6; bot.hit('rb', .07); } return true; }
    const [k, who] = q; if (late > 40 || bot.p && ['curl', 'cart', 'to-yeti'].includes(k)) { next(); return true; } if (who && h.id !== who && g.s.players.length < 2) { inp.pick = who; return true; }
    if (k === 'snow') { next(); return true; } if (k === 'dance') { const f = v.floor; if (f && f.all || late > 24) next(); const m = f || P.dance; bot.go(g, h, m.x, m.z, inp, .4); return true; }
    if (k === 'curl') { if (v.curled) { next(); return true; } C.bot(g, h, inp, bot); return true; }
    const p = c.parts[k], st = S(g, k); if (k === 'toss' && (v.hits || 0) > 1 || who && p.who && !['three'].includes(st) || k === 'sandwich' && st === 'shared') { next(); return true; }
    if (!bot.go(g, h, p.x, p.z, inp, (p.r || 2) * .8)) return true; if (k === 'toss' && !c.tossNow(g)) return true; if (h.act || bot.t < (bot.next || 0) || g.s.saying || g.s.queue.length) return true; bot.next = bot.t + .7; bot.hit('rb', .07); if (k.startsWith('to-')) { bot.idle = 1; next(); } return true;
  };
  const C = { bot: (g, h, inp, bot) => { const near_ = Math.abs(h.x - R.x) < 5 && h.z > R.z - 5; if (h.id !== 'vanessa') { inp.pick = 'vanessa'; return; } if (!near_) { bot.go(g, h, R.x, R.z - 2.4, inp, .3); return; } if (g.s.vars.rink && g.s.vars.rink.n > 0) return; const v = c.rink(g), q = c.rinkPlan(g), x = R.x + q.x - Math.sin(q.a) * 1.7, z = R.z - 1.75 * Math.cos(q.a); if (v.go || v.won) return; if (Math.hypot(h.x - x, h.z - z) > .14) { bot.go(g, h, x, z, inp, .1); return; } if (Math.abs(((h.face - q.a + 9.42477) % 6.28318) - PI) > .015) { inp.mx = Math.sin(q.a) * .13; inp.mz = Math.cos(q.a) * .13; return; } if (!(g.s.cdT.iceBlock > 0)) bot.hit('rb', .07); } };
  c.beat({ k: 'explore', d: 8, trig: 99, goal: 1, music: 'festival', done: (g) => !!g.s.vars.bed && !g.s.saying, bot: tour, start: (g) => { g.s.vars.bed = 0; g.ev('party', {}); } });

  // ---- the last page. More of it for whoever read every stone, and found every friend
  c.beat({ k: 'scene', d: 9, trig: 99, goal: -1, music: 'none', stage: { at: { x: -.4, z: 43.4, yaw: -.5 }, marks: { joshua: [-.7, .5], daniel: [.4, .8], vanessa: [1.5, 0], michael: [-1.9, -.2] }, to: [0, 8] }, film: 'castle', lead: 5, rests: { '7.1e-02': .5, '7.1e-03': 5.4, '7.1e-04': .8, '7.1e-05': .8, '7.1e-06': 6, '7.1e-07': 1.4, '7.1e-08': 2.6, '7.1e-09': 2.6, '7.1e-10': 11, '7.1T-01': 1.2, '7.1T-02': 1.4, '7.1T-03': 2.4, '7.1H-01': 1, '7.1H-02': 1, '7.1H-03': 5 }, insert: (g) => { const l = []; if (every(g, 'stone')) { l.push(['7.1e-06', '7.1T']); ending(g, 'tale'); } if (every(g, 'friend')) { l.push([every(g, 'stone') ? '7.1T-03' : '7.1e-06', '7.1H']); ending(g, 'home'); } return l; } });

  // what stands in the yard and is not only to be looked at
  c.cyl(at(P.bear), 4, 3, { see: false }); c.box(at(P.stall), 2, 1, .7, { see: 'bakerstall' }); c.box(at({ x: P.stage.x, z: P.stage.z + 1.4 }), 4.6, .7, 2.2, { see: 'bandstage' }); c.box(at(P.table), 1.3, .8, .7, { see: false }); c.box(at(P.forge), 1.6, 1.1, 1.6, { see: 'yardforge' }); c.box(at(K), .8, .45, 2.4, { see: 'kitchenstep' });
  c.cyl({ ...P.her, fy: 0 }, 5, 5, { see: false, when: ['her', 'lies'] }); c.part('her', 'prop', { ...P.her }, { y: 0, r: 0, st: 'about', off: () => false }); c.box({ x: P.cart.x, z: P.cart.z, yaw: .5, fy: 0 }, .9, 1.1, 1.6, { see: false });
  c.step((g) => { const want = here(g) && !up(g) ? 'lies' : 'about'; if (S(g, 'her') !== want) { if (want === 'lies') for (const h of g.heroes) if (dist(h, P.her) < 6) { h.x = P.her.x + 7; h.z = P.her.z - 7; } setPart(g, 'her', want); } });
  c.dress('festival', { half: HALF, end: END, places: P });
  const lit = (g) => { g.jump(g.def.beats.findIndex((b) => b.k === 'explore')); g.s.vars.allOf = 88; };
  c.view('wide', { d: 8, look: [60, 3, 0], fam: [58, 0], eye: [4.6, 2.7, 6.4], aim: [-3.4, 5.4, 46], fov: 58, then: lit, wait: 360, spots: { joshua: [1.5, 13.4, -.1], daniel: [.4, 12.6, .2], vanessa: [-.9, 13.7, .1], michael: [2.9, 13.9, -.3] } });
  c.view('play', { d: 8, look: [60, 2, 0], fam: [70, .5], eye: [3.6, 1.9, 28.4], aim: [-3.6, 3.4, 48], fov: 54, then: lit, wait: 360, spots: { joshua: [2.3, 33.4, -.35], daniel: [1.05, 32.8, -.5], vanessa: [-.7, 34.4, -.2], michael: [3.7, 34.6, -.6] } });
});
