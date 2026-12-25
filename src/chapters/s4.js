// s4 The Quiet Garden: the Yeti, on a morning after wind, with a rake. Seven gardens go down the mountain like stairs. Six have a rule. Not a word on the screen.
import { chapter } from '../sim/chapter.js';
import { rakes, round, oval } from '../sim/rakes.js';
import { by } from '../sim/frostpeak.js';
import { clamp } from '../core/math.js';
const PI = Math.PI, V = (g) => g.s.vars;

export default chapter('s4', (c) => {
  c.look('garden-morning'); c.ground = 'deepsnow'; c.world.fall = 60; c.world.voidY = -90; c.skyline = false; c.margin = 40; c.bare = () => true; c.cast = ['yeti', 'snowling'];
  const DOWN = 2.3, spot = [[0, 20, 8.6], [7, 47, 9.4], [0, 76, 11], [-9, 106, 11.4], [3, 136, 10.4], [-6, 165, 11], [0, 201, 16]], at = spot.map(([x, z, r], i) => ({ x, z, r, y: -DOWN * (i + 1) }));
  c.route([[0, -18, 0, 5], [0, -2, 0, 6], [0, 6, -1, 3], ...at.flatMap((q) => [[q.x * .9, q.z - q.r + 1, q.y, 6], [q.x, q.z, q.y, q.r], [q.x, q.z + q.r - 1, q.y, 6]]), [0, 224, -DOWN * 7, 4], [0, 236, -DOWN * 7, 4]], { kind: 'hill', rise: 3.4, from: 5, to: 15 }); at.forEach((q) => c.area(q, q.r + 1.6, { y: q.y, soft: 3.4 }));
  const L = c.length, Z = (x, z, y) => c.world.progress(x, z, -1, y).d, D = (i, u = 0) => Z(at[i].x, at[i].z + u, at[i].y); c.begin({ x: 0, z: -9, yaw: 0 });

  // ---- the stones, and what is asked for round them
  const [A, B, C, S, N, P, E] = at, stone = (q, x, z, r, h) => ({ x: q.x + x, z: q.z + z, y: q.y, r, h });
  // one: a stone in the middle
  A.stones = [stone(A, 0, 0, 1.15, 1.7)]; A.rings = [round('a1', A.x, A.z, 2.7), round('a2', A.x, A.z, 4.4), round('a3', A.x, A.z, 6.1, { level: 2 })];
  // two: a stone near the edge of the mountain. The rings run out into the air
  B.edge = 5; B.stones = [stone(B, 2.6, 0, 1.0, 2.3)]; const land = (x) => x < B.x + B.edge - 1.05; B.rings = [2.6, 4.3, 6].map((r, i) => round('b' + (i + 1), B.x + 2.6, B.z, r, { keep: land, level: i > 1 ? 1 : 0 }));
  // three: two stones whose rings meet. Each has its own, and then they have one together
  C.stones = [stone(C, -3.2, -.8, 1.1, 1.3), stone(C, 3.2, .8, .95, 2.2)]; const [c1, c2] = C.stones; C.rings = [round('c1', c1.x, c1.z, 2.35), round('c2', c2.x, c2.z, 2.35), oval('c3', c1, c2, 4.1), oval('c4', c1, c2, 5.8, { level: 1 })];
  // four: a stream, and one flat stone to cross it by
  S.stones = [stone(S, 0, -1.5, 1.1, 1.8)]; S.stream = { z0: S.z + .3, z1: S.z + 2.3 }; S.ford = { x: S.x + 4.95, z: S.z + 1.3, w: .8 }; const s1 = S.stones[0], near = (x, z) => z < S.stream.z0 - .8, far = (x, z) => z > S.stream.z1 + .8;
  S.rings = [round('s1', s1.x, s1.z, 2.6, { keep: near }), round('s2', s1.x, s1.z, 4.3, { keep: near }), round('s3', s1.x, s1.z, 6.1, { keep: near, level: 1 }), round('s4', s1.x, s1.z, 4.9, { keep: far }), round('s5', s1.x, s1.z, 6.6, { keep: far, level: 1 })];
  // five: somebody is asleep in the middle
  N.stones = []; N.nap = { x: N.x, z: N.z, y: N.y }; N.rings = [round('n1', N.x, N.z, 2.7), round('n2', N.x, N.z, 4.4), round('n3', N.x, N.z, 6.1, { level: 1 })];
  // six: small footprints come in on one side, go once round the stone, and leave on the other
  P.stones = [stone(P, 1, 0, 1.2, 2.1)]; P.rings = [round('p1', P.x + 1, P.z, 3.5), round('p2', P.x + 1, P.z, 5.2), round('p3', P.x + 1, P.z, 6.9, { level: 2 })];
  P.prints = (() => { const o = [], add = (x, z) => o.push({ x, z }); for (let u = -10.2; u < -2.3; u += .62) add(P.x + 1 + u, P.z + 2.6 + .5 * Math.sin(u * .7)); for (let a = -.75; a < 3.9; a += .33) add(P.x + 1 + Math.sin(a - .2) * 2.05, P.z + Math.cos(a - .2) * 2.05); for (let u = 2.2; u < 10; u += .62) add(P.x + 1 + u * .74, P.z - 1.4 - u * .62); return o; })();
  for (const q of at) for (const s of q.stones || []) c.cyl({ x: s.x, z: s.z, fy: s.y }, s.r, s.h, { see: false }); c.cyl({ x: N.x, z: N.z, fy: N.y }, .7, 1, { see: false });

  // ---- where he can go: the garden he is in, and the way on when it is finished
  const open = (g) => { const v = V(g).rake; return v ? v.open : 0; }, free = (g, i) => i >= 6 || i < open(g) || !!(V(g).free || [])[i];
  const strip = (x, z, a, b, w) => { const dx = b.x - a.x, dz = b.z - a.z, l = dx * dx + dz * dz, t = clamp(((x - a.x) * dx + (z - a.z) * dz) / l, 0, 1); return Math.hypot(x - a.x - dx * t, z - a.z - dz * t) < w; };
  const inside = (i, x, z) => Math.hypot(x - at[i].x, z - at[i].z) < at[i].r + (i === 6 ? .4 : 1);
  const may = (g, x, z) => {
    const i = open(g); if (i === 1 && inside(1, x, z) && x > B.x + B.edge - 1) return false; if (i === 3 && z > S.stream.z0 - .7 && z < S.stream.z1 + .7 && Math.abs(x - S.ford.x) > S.ford.w && inside(3, x, z)) return false;
    if (inside(i, x, z) || i > 0 && !inside(i - 1, x, z) && strip(x, z, at[i - 1], at[i], 2.4)) return true; if (i === 0 && !(V(g).in0) && strip(x, z, { x: 0, z: -12 }, A, 3)) return true; if (i < 6) return free(g, i) && strip(x, z, at[i], at[i + 1], 2.4); return z > E.z && z < 233 && Math.abs(x) < 2.6;
  };
  const kept = (g) => V(g).prints || (V(g).prints = P.prints.map(() => '1').join('')), spare = (g, i, x, z) => i === 5 && P.prints.some((q, j) => kept(g)[j] === '1' && Math.hypot(q.x - x, q.z - z) < 1.05);

  // the seventh: a line is a row of whole numbers, two for each place, in tenths of a meter from the middle
  const MOST = 3200, draw = (g, h, v, x, z, moved) => {
    const K = V(g).garden || (V(g).garden = []), X = Math.round((x - E.x) * 10), W = Math.round((z - E.z) * 10); if (Math.hypot(X, W) > (E.r - .8) * 10) { v.stroke = 1; return; }
    if (v.down) { let l = K[K.length - 1]; if (v.stroke || !l) { v.stroke = 0; K.push(l = [X, W]); } const n = l.length; if (Math.hypot(l[n - 2] - X, l[n - 1] - W) >= 4) { l.push(X, W); g.ev('drawn', { x, z }); if (K.reduce((s, q) => s + q.length, 0) > MOST) K.shift(); } }
    if (v.flat && moved > .002) { let hit = 0; const out = []; for (const l of K) { let run = []; for (let i = 0; i < l.length; i += 2) if (Math.hypot(l[i] - X, l[i + 1] - W) < 11) { hit = 1; if (run.length > 2) out.push(run); run = []; } else run.push(l[i], l[i + 1]); if (run.length > 2) out.push(run); } if (hit) { V(g).garden = out; V(g).wiped = (V(g).wiped || 0) + 1; g.ev('smoothed', { x, z, id: 'e' }); } }
  };
  const M = rakes(c, { gardens: at, free: 6, may, spare, draw });

  // no words anywhere in this chapter. A picture of the button, until it has been used once
  const show = (g, h, k, i) => { const v = V(g), a = v.knows || (v.knows = {}); if (k.down) a.x = (a.x || 0) + 1; if (k.flat) a.rb = (a.rb || 0) + 1; const act = !(a.x > 50) && v.in0 ? 'x' : a.spoilt && !(a.rb > 40) ? 'rb' : ''; g.s.teach = act ? { hero: h.id, act, text: '' } : null; };
  c.step((g, dt) => {
    const s = g.s, v = V(g), k = M.state(g), h = g.leader(); if (s.scene) { s.teach = null; return; } v.free = v.free || []; const i = open(g); show(g, h, k, i); if (i === 0 && Math.hypot(h.x - A.x, h.z - A.z) < A.r - 1) v.in0 = 1;
    if (i < 6 && !v.free[i] && M.whole(g, i) && M.clear(g, i)) { v.free[i] = 1; if (i === 5) { v.kept = [...kept(g)].filter((b) => b === '1').length / P.prints.length > .7 ? 1 : 0; s.story.prints = v.kept; } g.ev('gardendone', { i, x: at[i].x, y: at[i].y, z: at[i].z, kept: v.kept || 0 }); }
    const next = at.findIndex((q, j) => j > i && Math.hypot(h.x - q.x, h.z - q.z) < q.r - .6); if (next > 0 && at.every((q, j) => j >= next || v.free[j])) { k.open = next; g.ev('nextgarden', { i: next }); }
    // whoever sleeps in the fifth one hears a rake that is in a hurry
    if (i === 4 && !v.free[4]) {
      const n = v.nap || (v.nap = { w: 0, up: 0, n: 0 }), d = Math.hypot(h.x - N.x, h.z - N.z), loud = k.down || k.flat ? (k.sp / 2.7) ** 2 * (d < 5 ? 1 : .35) : (k.sp / 3.7) ** 3 * (d < 3.4 ? .8 : 0);
      if (n.up > 0) { n.up -= dt * (k.sp > .25 ? -.4 : 1); n.up = Math.min(n.up, 3); if (n.up <= 0) { n.w = .2; g.ev('napdown', { x: N.x, y: N.y, z: N.z }); } }
      else { const was = n.w; n.w = clamp(n.w + (loud > .25 ? loud * dt * by(g, { easy: .16 / (1 + (n.n || 0) * .5), medium: .34, hard: .55 }) : -dt * .14), 0, 1); if (was < .5 && n.w >= .5) g.ev('napstir', { x: N.x, y: N.y, z: N.z }); if (n.w >= 1) { n.up = 2.4; n.n = (n.n || 0) + 1; g.ev('napup', { x: N.x, y: N.y + 1, z: N.z }); const R = N.rings[0], q = M.bits(g, R), a = M.nearest(R, h.x, h.z)[0]; k.done[R.id] = [...q].map((b, j) => { const e = Math.min(Math.abs(j - a), q.length - Math.abs(j - a)); return e < 4 ? '0' : b; }).join(''); if (q !== k.done[R.id]) delete k.whole[R.id]; } }
    }
    // a rake over the small footprints takes them away; feet as large as his step over them
    if (i === 5 && k.down && !v.free[5]) { const q = kept(g); let any = false; const w = [...q].map((b, j) => { if (b === '1' && Math.hypot(P.prints[j].x - k.head[0], P.prints[j].z - k.head[1]) < .62) { any = true; return '0'; } return b; }).join(''); if (any) { v.prints = w; g.ev('printgone', { x: k.head[0], y: P.y, z: k.head[1] }); } }
  });

  // ---- how a robot does it: inner ones first, and always out at the right end
  const all = (i) => (g) => open(g) > i || M.whole(g, i) && !!(V(g).free || [])[i], some = (i, ids) => (g) => open(g) > i || ids.every((id) => M.state(g).whole[id]);
  const walk = (h, x, z, inp, r = .5, k = 1) => { const dx = x - h.x, dz = z - h.z, d = Math.hypot(dx, dz); if (d < r) return true; inp.mx = dx / d * k; inp.mz = dz / d * k; return false; };
  // round the lines, not over them
  const about = (g, h, i, x, z, inp, r = .5) => { const [mx, mz, d] = M.way(g, i, x, z); if (d < r) return true; inp.mx = mx; inp.mz = mz; return false; };
  const PLAN = { s1: -1, s2: -1, s3: -1 };
  const gardener = (g, h, inp) => {
    const v = V(g), k = M.state(g), i = open(g), q = at[i]; if (g.s.scene) return true; if (i > 5) return false; if (!(v.free || [])[i] && Math.hypot(h.x - q.x, h.z - q.z) > q.r + .9) { walk(h, q.x, q.z - (i === 0 ? 7 : 0), inp); return true; }
    if ((v.free || [])[i]) { const n = at[i + 1], l = Math.hypot(n.x - q.x, n.z - q.z), e = (q.r + .3) / l; if (v.off === i || about(g, h, i, q.x + (n.x - q.x) * e, q.z + (n.z - q.z) * e, inp)) { v.off = i; walk(h, n.x, n.z, inp); } return true; }
    if (v.nap && v.nap.up > 0) return true; const R = M.rings(g, i).find((r) => !k.whole[r.id]); if (!R) { const a = Math.atan2(h.x - q.x, h.z - q.z); about(g, h, i, q.x + Math.sin(a) * (q.r + .4), q.z + Math.cos(a) * (q.r + .4), inp); return true; }
    M.lap(g, h, inp, R, { dir: PLAN[R.id] || 0, to: (x, z) => about(g, h, i, x, z, inp), at: { x: h.x, z: h.z }, soft: i === 4 && g.s.diff !== 'easy' ? 1 : 0 }); if (i === 5 && inp.x) { const n = R.pts.length, p = R.pts[(M.nearest(R, h.x, h.z)[0] - (v.bot.dir || 1) * 5 + n) % n]; if (spare(g, 5, p.x, p.z)) inp.x = 0; } return true;
  };

  // ---- the day
  c.lights = [[0, 'garden-morning'], [D(1), 'garden-forenoon', 30], [D(3), 'garden-noon', 40], [D(5, -6), 'garden-late', 40], [D(6, -10), 'garden-evening', 30]]; c.moreLooks = ['garden-dusk']; c.lookFor = (g, n) => (g.s.beat.i < 5 || g.s.beat.st !== 'on' ? n : g.s.beat.t < 11 ? 'garden-evening' : 'garden-dusk');
  const hush = { music: 'none' }, from = (n) => (g) => { const h = g.leader(), q = at[n - 1]; if (h.z > q.z + q.r + 1.2) M.state(g).open = Math.max(open(g), n); };
  c.beat({ ...hush, k: 'scene', d: 0, trig: 9999, goal: 0, lead: 1, stage: { at: { x: 0, z: -9, y: 0, yaw: 0 }, stay: 0, marks: { joshua: [0, 0] } }, shots: { open: { eye: [-7, 5, -9], look: [2, -3, 40], fov: 46, push: .1, next: [8, { eye: [10, 3.3, 5], look: [.9, 2.7, -3], fov: 40, push: .05, next: [7, { eye: [-5.6, 3.4, 6], look: [0, 2.6, 0], fov: 42, push: .04 }] }] } } });
  c.beat({ ...hush, k: 'puzzle', d: D(0, -6), trig: 9999, bot: gardener, steps: [{ done: some(0, ['a1']), at: A.stones[0], skip: (g) => pass(g, 0) }, { done: all(0), at: A.stones[0], skip: (g) => pass(g, 0) }, { done: all(1), at: B.stones[0], skip: (g) => pass(g, 1) }] });
  c.beat({ ...hush, k: 'puzzle', d: D(2, -6), trig: 9999, start: from(2), bot: gardener, steps: [{ done: some(2, ['c1', 'c2']), at: C.stones[0], skip: (g) => pass(g, 2) }, { done: all(2), at: C.stones[1], skip: (g) => pass(g, 2) }, { done: some(3, ['s1', 's2']), at: S.stones[0], skip: (g) => pass(g, 3) }, { done: all(3), at: S.ford, skip: (g) => pass(g, 3) }] });
  c.beat({ ...hush, k: 'puzzle', d: D(4, -6), trig: 9999, start: from(4), bot: gardener, steps: [{ done: some(4, ['n1']), at: N, skip: (g) => pass(g, 4) }, { done: all(4), at: N, skip: (g) => pass(g, 4) }, { done: some(5, ['p1']), at: P, skip: (g) => pass(g, 5) }, { done: all(5), at: P, skip: (g) => pass(g, 5) }] });
  c.beat({ ...hush, k: 'explore', d: D(6, -12), trig: 9999, start: from(6), bot: (g, h, inp) => { const t = g.s.beat.t, v = V(g); if (open(g) < 6) return gardener(g, h, inp); const u = t - 6; if (u < 1) walk(h, E.x, E.z - 5, inp); else if (u < 34) { const a = u * .42 + PI, r = 5 + 3.2 * Math.sin(u * .7); walk(h, E.x + Math.sin(a) * r, E.z + Math.cos(a) * r, inp, .1); inp.x = 1; } else walk(h, 0, 232, inp, .1); return true; }, done: (g, t) => t.t > 4 && g.leader().z > E.z + E.r + 7, end: (g) => { if (V(g).garden && V(g).garden.length) g.s.story.garden = V(g).garden; } });
  c.beat({ ...hush, k: 'scene', d: D(6, E.r + 7), trig: 9999, lead: 1, s: 28, start: (g) => { g.place(0, 0, -9, 0); }, stage: { at: { x: 0, z: -9, y: 0, yaw: 0 }, stay: 0, marks: { joshua: [0, 0] } }, shots: { open: { eye: [-6, 8.4, -3.2], look: [1.2, -2, 17], fov: 46, push: .06, next: [11, { eye: [-.6, 3.2, 8.4], look: [2.5, 2.4, -4], fov: 44, push: .04 }] } } });
  // the Keeper sees to one: it is raked, and nobody has walked on it
  const pass = (g, i) => { for (const R of M.rings(g, i)) M.fill(g, R); V(g).free = V(g).free || []; V(g).free[i] = 1; const h = g.leader(); if (!M.clear(g, i) || i === 3) g.place(at[i].x, at[i].y, at[i].z + at[i].r, 0); };

  // the mountain stops in the second garden, and there is a bed for the stream in the fourth
  c.shape((x, z, n, y) => { const u = x - B.x - B.edge, e = Math.abs(z - B.z); if (u > .2 && e < 26) { const k = clamp((26 - e) / 12, 0, 1), d = Math.min(26, 1.6 * u + u * u * .3); return y - d * k; } if (z > S.stream.z0 - .1 && z < S.stream.z1 + .1 && Math.abs(x - S.x) < 24) return y - .55; return y; }); c.box({ x: S.ford.x, z: S.ford.z, fy: S.y }, 1.1, .3, 1.3, { y: S.y - .3, see: false, surf: 'stone' });
  c.dress('quietgarden', {}); c.nap = { x: N.x, y: N.y + .4, z: N.z }; c.brook = { x: S.x + 6, y: S.y, z: (S.stream.z0 + S.stream.z1) / 2 };
  // looking down on what he is doing; closer and lower on the way from one to the next
  c.camera = (g) => { if (g.s.scene) return null; const h = g.leader(), i = M.at(h.x, h.z, .6), q = at[i]; if (!q) return { yaw: 0, pitch: .42, up: 3, dist: 14, side: 0, fov: 46, through: 1, own: 1 }; return { yaw: 0, pitch: i === 6 ? .8 : .86, up: 1.2, dist: i === 6 ? 24 : 19, side: 0, fov: 44, through: 1, own: 1 }; };
  // two pictures: he is at work, and everything behind him is done
  const pose = (n, i, id, part) => (g) => {
    g.jump(n); g.def.beats[n].start(g); const v = V(g), k = M.state(g); v.free = v.free || []; g.s.scene = null; g.s.beat.st = 'on'; g.s.beat.t = 1; k.open = i; v.in0 = 1; for (let j = 0; j < i; j++) { v.free[j] = 1; for (const R of M.rings(g, j)) M.fill(g, R); }
    const L = M.rings(g, i); for (const R of L) { if (R.id !== id) { M.fill(g, R); continue; } const m = R.pts.length, e = Math.floor(m * part); k.done[id] = [...M.bits(g, R)].map((b, j) => (b === '0' && j <= e ? '1' : b)).join(''); const [tx, tz] = M.tangent(R, e), h = g.leader(), q = R.pts[e]; g.place(q.x + tx * 2.4, at[i].y, q.z + tz * 2.4, Math.atan2(tx, tz)); h.face = Math.atan2(tx, tz); k.head = [q.x, q.z]; k.set = 1; k.pin = 1; k.down = 1; k.reach = 2.5; break; }
  };
  c.view('wide', { d: D(2), fam: [D(2), 0], look: [D(3), 0, 0], eye: [C.x - 7, C.y + 8.6, C.z - 14], aim: [C.x + .6, C.y - 1.6, C.z + 5], fov: 52, then: pose(2, 2, 'c3', .62), wait: 70 }); c.view('play', { d: D(4), fam: [D(4), 0], look: [D(4, 6), 0, 0], eye: [N.x - 5, N.y + 9.4, N.z - 12.5], aim: [N.x, N.y, N.z + .8], fov: 50, then: pose(3, 4, 'n2', .7), wait: 70 });
});
