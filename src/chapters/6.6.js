// 6.6 The Great Black Dragon: a cavern like the inside of a geode, one candle on a saucer, and somebody very large asleep around it. She is everything they were promised, and they cannot beat her.
import { chapter } from '../sim/chapter.js';
import { V, setPart, pressed } from '../sim/beneath.js';
import { greatDragon } from '../sim/greatdragon.js';
import { blank } from '../sim/botkeys.js';
import { say } from '../sim/beats.js';
const PI = Math.PI;
export default chapter('6.6', (c) => {
  c.look('heart-asleep'); c.skyline = false; c.ground = 'geode'; c.world.fall = 400; c.world.voidY = -40; c.cast = ['speedy', 'ember', 'frosty', 'samson', 'dragon'];
  const O = { x: 0, z: 62, y: 0 }, R = 27, W = 21.5, ring = []; for (let i = 0; i <= 12; i++) { const a = PI - .24 - (PI - .48) * i / 12; ring.push([Math.sin(a) * W, O.z + Math.cos(a) * W, 0, 4]); }
  c.route([[0, 0, 0, 3], [-2, 14, -.4, 2.6], [0, 28, 0, 2.8], ...ring, [0, O.z + R + 2, 0, 2.4], [0, O.z + R + 12, 0, 3]], { kind: 'wall', rise: 16, from: .6, to: 3.4 }); c.area({ x: 0, z: O.z }, R - 1.5, { y: 0, soft: 2.5 });
  const L = (a, b = a) => c.lines('6.6p', a, b), P = (x, z) => c.world.progress(x, z).d, far = P(0, O.z + W);
  // past the candle, all the way round the edge, as slowly as anybody can
  c.step((g) => { const s = g.s, walk = s.beat.i === 0 && g.leader().z > 32; if (walk !== !!V(g).tiptoe) { V(g).tiptoe = walk ? 1 : 0; for (const h of g.heroes) h.mire = walk ? .55 : 1; } }); c.still = (g) => g.s.beat.i === 0 && g.leader().z > 30 || g.s.beat.i > 4;
  c.beat({ k: 'walk', d: 0, goal: 0, music: 'none', to: far - 5, step: (g, t) => { const d = g.s.prog, hum = c.lines('i6', 1, 3), low = c.lines('i6', 4, 6); if (!t.a && d > 27) { t.a = 1; say(g, hum); } if (!t.b && d > 27 + (far - 27) * .52) { t.b = 1; say(g, low); } }, end: (g) => { for (const h of g.heroes) h.mire = 1; } }); c.part('candle', 'prop', { x: .9, z: O.z + 9.4, yaw: 0, fy: 0 }, { r: 0, see: 'onecandle' }); c.gate('fardoor', 'prop', far + 5, { st: 'shut', on: {}, wide: 6, high: 9, thick: .8, see: 'geodedoor' });
  const SLAB = [{ x: 0, z: 46, y: 9 }, { x: 13, z: 58, y: 18 }, { x: 4, z: 74, y: 27 }, { x: -11, z: 62, y: 36 }, { x: 0, z: 58, y: 46 }];
  const D = greatDragon(c, { at: O, r: R, slabs: SLAB, slabR: 5.4, land: { x: 0, z: O.z - 15 }, crystals: [{ x: 7.4, z: O.z - 9 }, { x: -8, z: O.z - 13 }, { x: 4.4, z: O.z - 17.4 }], say: (g, k) => { const l = { half: L(4), full: L(5), stop: L(6), michael: L(7), vanessa: L(8), daniel: L(9), give: L(10), last: L(11) }[k]; if (l) say(g, l); } });
  c.beat({ k: 'scene', d: far - 4, trig: 1, goal: 1, stage: { at: { x: 0, z: O.z + W - 5, yaw: PI } }, end: (g) => { setPart(g, 'greatdragon', 'ground'); g.place(0, 0, O.z - 15, 0); }, shots: { open: { eye: [2.4, 1.3, -4.6], look: [0, 3.4, 9], fov: 52 }, 0: { eye: [0, 1.4, 1.5], look: [0, 4.2, 11], fov: 44 }, 2: 'close:joshua', 3: { eye: [-2, 1.2, .4], look: [0, 4.6, 11], fov: 40 }, 4: 'close:michael', 5: { eye: [1.4, 1, 1.2], look: [0, 5, 10], fov: 36 } } });
  c.beat({ k: 'boss', d: far - 40, trig: 999, goal: 2, music: 'dragon', ...D.act1, start: (g) => { D.act1.start(g); say(g, L(1, 2)); }, step: (g) => { const v = V(g); if (v.shielded && !v.saw && !g.s.saying && !g.s.queue.length) { v.saw = 1; say(g, L(3)); } } });
  c.beat({ k: 'boss', d: far - 40, trig: 999, goal: 2, music: 'dragon', ...D.act2 });
  c.beat({ k: 'boss', d: far - 40, trig: 999, goal: -1, music: 'dragon', ...D.act3, end: (g) => { V(g).put = 0; } });
  // he looks at the sword. His father made it. He puts it on the floor, the way you put down something that you mean to come back for
  c.beat({ k: 'scene', d: far - 40, trig: 999, music: 'none', s: 16, start: (g) => { if (g.leader().id !== 'joshua') g.become('joshua'); const j = g.s.heroes.joshua; j.x = 0; j.z = O.z - 12; j.y = 0; j.face = 0; }, stage: { at: { x: 0, z: O.z - 12, yaw: 0 }, stay: 1 }, step: (g) => { const q = g.s.scene; if (q && q.t > 5.4 && !V(g).put) { V(g).put = 1; g.ev('putsdown', { x: .3, y: 0, z: O.z - 11.4 }); } }, shots: { open: { eye: [1.2, 1, 2.2], look: [0, .8, 0], fov: 34 } } });
  c.lone = D.lone; c.only = D.lone; c.bare = D.lone; c.hands = (g, I) => { if (!D.lone(g) || I.length < 2) return I; const a = I[0] || blank(), b = I[1] || blank(), q = Math.hypot(b.mx, b.mz) > Math.hypot(a.mx, a.mz) ? b : a, o = { ...a, mx: q.mx, mz: q.mz }; for (const k of ['a', 'b', 'x', 'y', 'rb', 'rt', 'skip', 'next']) o[k] = a[k] || b[k] ? 1 : 0; return [o, blank()]; };
  c.camera = (g) => { const B = g.s.boss; if (!B) return null; if (B.act === 1) return { pitch: .2, up: 2.4, dist: 10.5, fov: 62 }; if (B.act === 2) return { pitch: .26, up: 2, dist: 12, fov: 64, through: 1 }; return D.lone(g) ? { pitch: .12, up: 1.5, dist: 7.5, fov: 54 } : { pitch: .18, up: 2.2, dist: 10, fov: 60 }; };
  c.lights = [[0, 'heart-asleep']]; c.moreLooks = ['heart-angry', 'heart-shaft', 'heart-alone']; c.lookFor = (g, n) => { const i = g.s.beat.i; return i < 2 ? n : i === 2 ? 'heart-angry' : i === 3 ? 'heart-shaft' : 'heart-alone'; };
  c.dress('geode', { O, R, W, SLAB, slabR: 5.4 }); c.dress('herhall', { SLAB, taken: [['michael', 7.4, O.z - 9], ['vanessa', -8, O.z - 13], ['daniel', 4.4, O.z - 17.4]] }); c.world.hide = (d, x, z) => Math.hypot(x - O.x, z - O.z) > 28.5 && z > 33; c.unarmed = (g, id) => id === 'joshua' && !!V(g).put;
  { const on = (a) => P(Math.sin(a) * W, O.z + Math.cos(a) * W); c.view('wide', { d: on(.75), look: [on(.7), 2, 0], eye: [15.6, 1.9, 78.7], aim: [-1, 3.6, 65], fov: 56, fam: [on(.62), .2], spots: { joshua: [9.2, 76.4, -2.5], daniel: [10.4, 77.2, -2.5], vanessa: [8.2, 78, -2.6], michael: [11.6, 75.2, -2.4] } }); }
  c.view('play', { d: 40, look: [40, 1, 0], eye: [3.6, 1.7, O.z - 22.5], aim: [-.4, 4.3, O.z - 4], fov: 54, fam: [30, 0], spots: { joshua: [1.5, O.z - 17.4, 0], vanessa: [4.6, O.z - 15.6, -.3], michael: [-.6, O.z - 15.2, .1], daniel: [-2.6, O.z - 16.6, .2] }, then: (g) => { g.jump(2); g.place(0, 0, O.z - 14, 0); }, wait: 260 });
});
