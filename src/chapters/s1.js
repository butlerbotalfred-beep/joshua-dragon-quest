// s1 Nineteen Doorsteps: the Great Bear, a year ago, on a night when nobody must know that it was him. A comedy about being the size of a barn.
import { chapter } from '../sim/chapter.js';
import { guise, putAt, lower } from '../sim/guise.js';
import { say } from '../sim/beats.js';
import { clamp, dist, turn } from '../core/math.js';
import { by } from '../sim/frostpeak.js';
import { groundAt } from '../sim/world.js';
const PI = Math.PI, near = (h, p, r) => Math.hypot(h.x - p.x, h.z - p.z) < r;
// what he can be: which button, and what to say about it
export const SHAPES = { tree: ['y', 'Hold: be a tree'], hill: ['b', 'Hold: be a hill'], hay: ['x', 'Hold: be a haystack'], church: ['a', 'Hold: be a church'] };
export default chapter('s1', (c) => {
  c.look('honey-night'); c.ground = { path: 'earth', ground: 'meadow', steep: 'rock', pathScale: .3, scale: .33, bare: 60 }; c.world.fall = 30; c.skyline = false; c.margin = 40;
  c.route([[0, -26, 0, 3], [0, -6, 0, 1.7], [0, 20, 0, 1.5], [0, 60, 0, 1.6], [0, 92, 1, 1.5], [0, 104, 1, 1.4], [0, 132, 1, 1.4], [0, 146, 3, 1.6], [0, 154, 3, 2.4], [0, 236, -8, 2.4], [0, 248, -8, 3], [0, 292, -8, 3]], { kind: 'hill', rise: 5, from: 10, to: 26 });
  const Z = (z) => c.world.progress(0, z).d, Y = (z) => c.world.at(Z(z)).y; c.begin({ x: 0, z: -12, yaw: 0 });
  // ---- the houses. front: where the door looks; step: where the pot goes; hide: the places to be something else in
  const house = (id, x, z, yaw, who, hide = []) => { const f = [Math.sin(yaw), Math.cos(yaw)], y = Y(z); c.area({ x, z, y }, 6, { y, soft: 5 }); c.box({ x, z, yaw, fy: y }, 2.6, 5.6, 2.6, { see: 'sleepyhouse', id: id }); return { id, x, z, y, yaw, who, hide, step: { x: x + f[0] * 4.3, z: z + f[1] * 4.3 }, stand: { x: x + f[0] * 7.2, z: z + f[1] * 7.2 } }; };
  const H = c.houses = [
    house('dog', 10.6, 30, -PI / 2, 'townsman', [{ x: -6, z: 38, r: 3, as: 'tree' }]),
    house('baker', -10.6, 68, PI / 2, 'baker', [{ x: 5.6, z: 77, r: 3, as: 'hill' }]),
  ];
  const ROW = c.row = [166, 176, 187, 198, 209, 220].map((z, i) => house('row' + i, i % 2 ? 9.8 : -9.8, z, i % 2 ? -PI / 2 : PI / 2, i % 3 ? 'townswoman' : 'townsman')); c.stack = { x: 4.4, z: 240, r: 3.4, as: 'hay' };
  const WEIR = c.weir = { a: 105, b: 131, marks: [105, 111.5, 118, 124.5, 131], y: 1 }, KING = c.king = { x: 0, z: 288, y: -8, win: { x: 3.4, y: -1.2, z: 286.6 }, marks: [252, 262, 271, 278.4], door: { x: -1.6, z: 283.4 } };
  c.shape((x, z, n, y) => (z > WEIR.a - 1.6 && z < WEIR.b + 1.6 && Math.abs(x) > 1.25 ? Math.min(y, WEIR.y - (x < 0 ? 2.6 : .9)) : y));
  c.water({ x: 14.2, z: 118 }, 13, 14.4, WEIR.y - .35, { see: 'milllake' }); c.water({ x: -14.2, z: 118 }, 13, 14.4, WEIR.y - 2, { see: 'mill-tail' });
  c.box({ x: 0, z: KING.z + 3, yaw: 0, fy: KING.y }, 30, 16, 3, { see: false }); c.box({ x: -12, z: 266, yaw: 0, fy: KING.y }, 3, 9, 5, { see: 'villagechurch' });
  // the other fourteen, who will have theirs too
  c.others = [[-15, 22, 1.2], [17.5, 47, -1.9], [-18, 92, 1.8], [18, 90, -1.2], [-14, 40, 2.2], [15, 256, -1.2], [16.5, 270, -1.7]].map(([x, z, yaw], i) => { c.box({ x, z, yaw, fy: c.world.at(Z(z)).y }, 2.6, 5.6, 2.6, { see: 'sleepyhouse', other: 1 }); return { x, z, yaw }; });
  // fences: a tragedy each
  const FENCE = c.fences = [[4.6, 23, .1, 3], [4.6, 37, -.05, 3], [-4.8, 61, 0, 3], [-4.8, 75, .1, 3], [7, 51, 1.5, 2.6], [-7.4, 48, 1.3, 2.4]].map(([x, z, yaw, l], i) => { c.part('fence' + i, 'prop', { x, z, yaw }, { st: 'whole', r: 0, see: 'picket', l, seed: i }); return { id: 'fence' + i, x, z, yaw, l }; });
  // ---- the paws
  const loudest = (g) => g.s.vars.loud || 0, V = (g) => g.s.vars;
  guise(c, { r: 1.75, h: 4.2, speed: 5.4, accel: 9, turn: 3.4, step: (g, h, inp, press, dt) => {
    const v = V(g), as = v.as; h.slow = 1; if (v.weir) return weir(g, h, inp, dt); if (v.run) return row(g, h, inp, press, dt);
    v.as = ''; for (const k in SHAPES) if (inp[SHAPES[k][0]] && h.held[SHAPES[k][0]] > .02 && (v.can || '').includes(k)) v.as = k; if (v.as) { if (v.as !== as) g.ev('beas', { as: v.as, x: h.x, y: h.y, z: h.z }); h.vx = h.vz = 0; h.slow = 0; } else if (as) g.ev('beas', { as: '', x: h.x, y: h.y, z: h.z }); return false;
  } });
  // he is too big to climb a river bank: whoever wades in beside the weir comes out where he went in
  c.step((g, dt) => { const v = V(g), h = g.leader(); if (v.weir || v.run || g.s.scene || h.y > -1 || h.z < 102 || h.z > 134) { v.wade = 0; return; } v.wade = (v.wade || 0) + dt; if (v.wade < 1.4) return; v.wade = 0; const over = !!v.over, z = over ? 136 : 98, x = over ? 0 : clamp(h.x, -6, 6); g.ev('splash', { id: h.id, x: h.x, y: h.y, z: h.z }); g.place(x, groundAt(g.world, g.s, x, z, 6).y, z, over ? 0 : PI); });
  // how loud he is: turf is quiet, the road is not, and a fence is a tragedy
  c.step((g, dt) => {
    const s = g.s, v = V(g), h = g.leader(), sp = Math.hypot(h.vx, h.vz); if (v.weir || v.run) { v.loud = 0; return; } h.surf = Math.abs(h.x) < 1.6 && h.z < 100 ? 'gravel' : 'grass';
    const want = v.as || s.scene ? 0 : Math.pow(sp / 5.4, 1.6) * (h.surf === 'gravel' ? 1.25 : .62); v.loud = want > loudest(g) ? want : Math.max(want, loudest(g) - dt * .9);
    for (const f of FENCE) { if (s.parts[f.id].st !== 'whole') continue; const e = Math.cos(f.yaw) * (h.z - f.z) + Math.sin(f.yaw) * (h.x - f.x), a = Math.cos(f.yaw) * (h.x - f.x) - Math.sin(f.yaw) * (h.z - f.z); if (Math.abs(e) < f.l + .6 && Math.abs(a) < 1.5) { s.parts[f.id].st = 'flat'; g.ev('part', { id: f.id, st: 'flat', by: h.id }); g.ev('fencedown', { x: f.x, y: h.y, z: f.z }); v.loud = 1.9; } }
  });
  // ---- one doorstep: put it down, ring, be something. B is what happens at this one
  const doorstep = (g, D, B, t, dt) => {
    const s = g.s, v = V(g), h = g.leader(), q = v.door && v.door.id === D.id ? v.door : (v.door = { id: D.id, st: 'pot', t: 0, wake: 0, pot: {}, looks: 0, seen: 0 }); q.t += dt; v.can = ''; s.teach = null; const go = (st) => { q.st = st; q.t = 0; g.ev('door', { id: D.id, st, x: D.x, y: D.y, z: D.z }); };
    const HIDE = by(g, { easy: 9.5, medium: 7.6, hard: 6 }), LOOK = B.look || 4.2;
    const hush = q.st === 'pot' || q.st === 'ring'; if (hush) { const d = dist(h, D), hear = 5 + loudest(g) * 14; q.wake = clamp(q.wake + (d < hear && loudest(g) > .34 ? loudest(g) * dt * by(g, { easy: .16, medium: .3, hard: .5 }) : -dt * .12), 0, 1); if (q.wake >= 1) { q.wake = .3; q.early = 1; g.ev('woken', { x: D.x, y: D.y, z: D.z }); go('hide'); q.t = HIDE - by(g, { easy: 6, medium: 4.6, hard: 3.6 }); } }
    if (q.st === 'pot') { if (near(h, D.stand, 2.2) || q.pot.on) { s.teach = { hero: h.id, act: 'rb', text: q.pot.on ? 'Let go when it touches the step' : 'Hold: lower the pot, slowly' }; h.still = q.pot.on ? .05 : 0; if (q.pot.on) h.face = turn(h.face, Math.atan2(D.x - h.x, D.z - h.z), dt * 3); const r = lower(q.pot, h.held.rb > 0 || h.was.rb, dt, 2.1, by(g, { easy: .26, medium: .17, hard: .1 })); if (r) { g.ev('potdown', { how: r, x: D.step.x, y: D.y, z: D.step.z }); if (r !== 'soft') q.wake = clamp(q.wake + (r === 'clink' ? .5 : .35), 0, .95); go('ring'); } } }
    else if (q.st === 'ring') { if (near(h, D.stand, 2.6) && q.t > .5) { s.teach = { hero: h.id, act: 'rb', text: 'Ring the bell, and hide' }; if (h.held.rb > 0 && h.held.rb < .05) { g.ev('bell', { x: D.step.x, y: D.y + 2, z: D.step.z }); q.rang = 1; q.early = 0; go('hide'); } } }
    else if (q.st === 'hide' || q.st === 'look') {
      const spot = D.hide.find((p) => near(h, p, p.r)); if (spot) { v.can = spot.as; if (!v.as) s.teach = { hero: h.id, act: SHAPES[spot.as][0], text: SHAPES[spot.as][1] }; }
      if (q.st === 'hide' && q.t > HIDE) { go('look'); q.seen = 0; if (B.lines && !q.early && B.lines[q.looks]) say(g, B.lines[q.looks]); }
      else if (q.st === 'look') { const ok = spot && v.as === spot.as || q.early && Math.hypot(h.x - D.x, h.z - D.z) > 13 && Math.hypot(h.vx, h.vz) < .3; if (q.t > .9) q.seen = ok ? Math.max(0, q.seen - dt) : q.seen + dt;
        if (q.seen > by(g, { easy: 1.5, medium: .9, hard: .5 })) { g.ev('noticed', { x: h.x, y: h.y, z: h.z }); q.looks = 0; q.seen = 0; g.s.count.seen = (g.s.count.seen || 0) + 1; putAt(g, D.stand.x * .2, D.z - 13, 0); h.still = 1.2; go(q.rang ? 'ring' : 'pot'); if (q.rang) q.rang = 0; }
        else if (q.t > LOOK) { if (q.early) { q.early = 0; go(q.pot.done ? 'ring' : 'pot'); } else if (++q.looks < (B.times || 1)) { q.st = 'pause'; q.t = 0; g.ev('door', { id: D.id, st: 'pause', x: D.x, y: D.y, z: D.z }); } else { go('done'); } } }
    } else if (q.st === 'pause') { const spot = D.hide.find((p) => near(h, p, p.r)); if (spot) { v.can = spot.as; if (!v.as) s.teach = { hero: h.id, act: SHAPES[spot.as][0], text: SHAPES[spot.as][1] }; } if (q.t > (B.pause || 2.6)) { go('look'); q.seen = 0; if (B.lines && B.lines[q.looks]) say(g, B.lines[q.looks]); } }
  };
  const at = (g, id) => (V(g).door && V(g).door.id === id ? V(g).door : { st: '', pot: {} });
  const potDown = (id) => (g) => !!at(g, id).pot.done, rung = (id) => (g) => !!at(g, id).rang && /hide|look|pause|done/.test(at(g, id).st), over = (id) => (g) => at(g, id).st === 'done';
  const clear = (g) => { const v = V(g); g.s.teach = null; v.can = ''; v.as = ''; };
  // the bots tiptoe too
  const tip = (g, h, p, inp, k = .5) => { const dx = p.x - h.x, dz = p.z - h.z, d = Math.hypot(dx, dz); if (d < .7) return true; const m = Math.min(1, d) * k; inp.mx = dx / d * m; inp.mz = dz / d * m; return false; };
  const visitor = (D) => (g, h, inp) => { const q = at(g, D.id), v = V(g); if (g.s.scene || h.still > .1) return true; if (!q.st || q.st === 'pot') { if (q.pot && q.pot.on) { inp.rb = q.pot.v < 1 ? 1 : 0; return true; } if (h.z < D.z - 9 ? tip(g, h, { x: D.x > 0 ? 2.6 : -2.6, z: D.z - 7 }, inp, .62) : tip(g, h, D.stand, inp, .42)) inp.rb = 1; return true; } if (q.st === 'ring') { if (tip(g, h, D.stand, inp, .45)) inp.rb = g.s.n % 40 < 4 ? 1 : 0; return true; } if (q.st === 'done') return false; const p = D.hide[0]; if (tip(g, h, p, inp, 1)) inp[SHAPES[p.as][0]] = 1; return true; };
  // ---- the plan
  c.beat({ k: 'scene', d: 0, trig: 99, goal: 0, lead: 4.5, stage: { at: { x: 0, z: -12, yaw: 0 }, marks: { joshua: [0, 0] }, to: [0, 8] }, shots: { open: { eye: [7.5, 2.2, 9], look: [-.4, 1.9, 0], fov: 44, push: .05 }, 's1a-01': { eye: [7.5, 2.2, 9], look: [-.4, 1.9, 0], fov: 44, push: .05, next: [4.4, { eye: [-9.5, 1.7, 6.5], look: [.4, 1.7, -1.6], fov: 34, push: .04 }] } } });
  c.beat({ k: 'puzzle', d: Z(8), trig: 99, goal: 0, say: c.lines('s1p', 1), steps: [{ done: potDown('dog'), at: H[0].stand }, { done: rung('dog'), at: H[0].stand }, { done: over('dog'), at: H[0].hide[0] }], step: (g, t, dt) => doorstep(g, H[0], {}, t, dt), end: clear, bot: visitor(H[0]) });
  c.beat({ k: 'puzzle', d: Z(46), trig: 99, steps: [{ done: potDown('baker'), at: H[1].stand }, { done: over('baker'), at: H[1].hide[0] }, { done: (g) => !!V(g).bun, at: H[1].stand }], bot: (g, h, inp) => { if (at(g, 'baker').st === 'done') { if (tip(g, h, H[1].stand, inp, .5)) inp.rb = g.s.n % 40 < 4 ? 1 : 0; return true; } return visitor(H[1])(g, h, inp); }, end: clear,
    step: (g, t, dt) => { const v = V(g), h = g.leader(); if (at(g, 'baker').st !== 'done') { doorstep(g, H[1], { times: 2, pause: 3, lines: [c.lines('s1p', 2), c.lines('s1p', 3)], look: 6 }, t, dt); return; } v.can = ''; g.s.teach = null; if (!v.bun && near(h, H[1].stand, 2.8)) { g.s.teach = { hero: h.id, act: 'rb', text: 'The bun is for you' }; if (h.held.rb > 0 && h.held.rb < .05) { v.bun = 1; g.ev('bun', { x: H[1].step.x, y: H[1].y, z: H[1].step.z }); } } } });
  // over the weir: three pots, two paws. He leans, and the pots lean more
  function weir(g, h, inp, dt) {
    const w = V(g).weir, hard = by(g, { easy: .75, medium: 1.35, hard: 2 }), t = g.s.t; w.t += dt; if (w.down > 0) { w.down -= dt; h.vx = h.vz = 0; if (w.down <= 0) { w.z = WEIR.marks[w.n]; w.lean = w.v = 0; w.safe = 1.2; g.ev('potsback', { x: 0, y: h.y, z: w.z }); } h.z += (w.z - h.z) * Math.min(1, dt * 5); return true; }
    const go = clamp(inp.mz, -.4, 1) * 2.5; w.sp = (w.sp || 0) + (go - (w.sp || 0)) * Math.min(1, dt * 4); if (w.safe > 0) w.safe -= dt; else { w.v += (hard * w.lean + .5 * hard * (Math.sin(t * .9 + w.n) + .7 * Math.sin(t * 2.3)) * (.35 + Math.abs(w.sp) * .3) - inp.mx * 3.4) * dt; w.v *= 1 - dt * .9; w.lean += w.v * dt; }
    w.z = clamp(w.z + w.sp * dt * (1 - Math.min(.7, Math.abs(w.lean) * .6)), WEIR.marks[w.n] - .4, WEIR.b); if (w.n < 4 && w.z >= WEIR.marks[w.n + 1] - .02) { w.n++; w.safe = .5; w.lean *= .5; w.v = 0; g.ev('weirstone', { n: w.n, x: 0, y: h.y, z: w.z }); }
    if (Math.abs(w.lean) > 1) { w.down = 2.2; w.falls = (w.falls || 0) + 1; g.ev('potsfall', { x: Math.sign(w.lean) * -2, y: h.y, z: w.z, side: Math.sign(w.lean) }); }
    h.x = 0; h.vx = 0; h.vz = w.sp; h.z = w.z; h.y = groundAt(g.world, g.s, 0, w.z, WEIR.y + 2).y; h.on = true; h.face = turn(h.face, 0, dt * 4); h.safe = { x: 0, y: h.y, z: h.z }; if (w.n >= 4 && w.z >= WEIR.b - .05) { V(g).weir = null; V(g).over = 1; } return true;
  }
  c.beat({ k: 'puzzle', d: Z(94), trig: 99, say: c.lines('s1p', 4), steps: [1, 2, 3, 4].map((n) => ({ done: (g) => (V(g).weir ? V(g).weir.n : V(g).over ? 4 : 0) >= n, at: { x: 0, z: WEIR.marks[n] } })), step: (g) => { const v = V(g), h = g.leader(); if (!v.weir && !v.over) { if (h.z > 101 && Math.abs(h.x) < 2.6) v.weir = { n: 0, z: h.z, lean: 0, v: 0, t: 0, safe: 2 }; } g.s.teach = v.weir && v.weir.n < 1 ? { hero: h.id, act: 'move', text: 'Lean the other way' } : null; },
    bot: (g, h, inp) => { const w = V(g).weir; if (V(g).over) return false; if (!w) { tip(g, h, { x: 0, z: 104 }, inp, .8); return true; } inp.mx = clamp((w.lean + w.v * .5) * 2.4, -1, 1); inp.mz = Math.abs(w.lean) < .55 ? 1 : 0; return true; }, end: (g) => { clear(g); V(g).weir = null; V(g).over = 1; } });
  // Thimble Row: six doors, downhill, with a barrow that is faster than he is
  const REACH = (g) => by(g, { easy: 3.4, medium: 2.5, hard: 1.8 });
  function row(g, h, inp, press, dt) {
    const r = V(g).run, hard = by(g, { easy: .82, medium: 1, hard: 1.16 }); r.t += dt; const slope = r.z > 154 && r.z < 236 ? 1 : 0, want = (slope ? 6.6 + r.n * .42 : 3) * hard * (1 + clamp(inp.mz, -1, 1) * .24); r.sp += (want - r.sp) * dt * 1.6; if (r.back > 0) { r.back -= dt; r.sp = -7; if (r.z < r.to) { r.back = 0; r.sp = 2; } } r.z += r.sp * dt; r.x += (clamp(inp.mx, -1, 1) * 2.2 - r.x) * Math.min(1, dt * 2.4);
    const D = ROW[r.n]; if (D && r.back <= 0) { const e = D.z - r.z; if (press.rb && Math.abs(e) < REACH(g) + 4) { if (Math.abs(e) < REACH(g)) { r.n++; r.rang.push(r.t); g.ev('bell', { x: D.step.x, y: D.y + 2, z: D.step.z }); g.ev('potthrown', { n: r.n, x: h.x, y: h.y + 2, z: h.z, to: [D.step.x, D.y + .2, D.step.z] }); } else g.ev('pottoo', { x: h.x, y: h.y, z: h.z }); } if (e < -REACH(g) - .4) { r.back = 9; r.to = D.z - 9; g.ev('barrowback', { x: h.x, y: h.y, z: h.z }); } }
    h.x = r.x; h.z = r.z; h.y = groundAt(g.world, g.s, h.x, h.z, h.y + 2).y; h.vx = 0; h.vz = r.sp; h.on = true; h.face = turn(h.face, 0, dt * 5); h.safe = { x: h.x, y: h.y, z: h.z }; if (r.z > 237) { V(g).run = null; V(g).ranall = 1; V(g).hayT = 0; } return true;
  }
  c.beat({ k: 'puzzle', d: Z(147), trig: 99, goal: 1, steps: [2, 4, 6].map((n) => ({ done: (g) => (V(g).ranall ? 6 : V(g).run ? V(g).run.n : 0) >= n, at: ROW[n - 1].step })).concat([{ done: (g) => !!V(g).hayed, at: c.stack }]), end: (g) => { clear(g); V(g).run = null; V(g).ranall = V(g).hayed = 1; },
    step: (g, t, dt) => { const v = V(g), h = g.leader(), r = v.run; g.s.teach = null; v.can = ''; if (!v.ranall) { if (!r && h.z > 149) v.run = { z: h.z, x: h.x, n: 0, sp: 2, t: 0, back: 0, rang: [] }; else if (r && ROW[r.n] && Math.abs(ROW[r.n].z - r.z) < REACH(g) + 1.4 && r.back <= 0) g.s.teach = { hero: h.id, act: 'rb', text: 'Pot, and bell!' }; return; }
      // everybody is at the door now, looking down the street. There is a haystack where there was none
      v.hayT += dt; const ok = near(h, c.stack, c.stack.r) && v.as === 'hay'; if (near(h, c.stack, c.stack.r)) { v.can = 'hay'; if (!v.as) g.s.teach = { hero: h.id, act: 'x', text: SHAPES.hay[1] }; } if (ok) { v.hayOk = (v.hayOk || 0) + dt; if (v.hayOk > 4) { v.hayed = 1; g.ev('rowquiet', { x: 0, y: h.y, z: 200 }); } } else if (v.hayT > by(g, { easy: 14, medium: 9, hard: 6.5 })) { v.hayT = 0; v.hayOk = 0; g.ev('noticed', { x: h.x, y: h.y, z: h.z }); h.still = .8; } },
    bot: (g, h, inp) => { const v = V(g), r = v.run; if (v.hayed) return false; if (v.ranall) { if (tip(g, h, c.stack, inp, 1)) inp.x = 1; return true; } if (!r) { tip(g, h, { x: 0, z: 152 }, inp, .8); return true; } const D = ROW[r.n]; if (D && r.back <= 0 && Math.abs(D.z - r.z) < REACH(g) * .6 && !h.was.rb) inp.rb = 1; return true; } });
  // the cat door, under the king's window, while he is sitting in it. He looks up from his book, and there is a church
  const gaze = (g) => V(g).gaze || (V(g).gaze = { st: 'book', t: 0, n: 0, m: 0, seen: 0 }); const BOOK = (g, n) => by(g, { easy: 5, medium: 4, hard: 3.1 }) + [0, .9, -.7, .4][n % 4];
  c.beat({ k: 'puzzle', d: Z(250), trig: 99, goal: 2, end: clear, steps: [{ done: (g) => gaze(g).m >= 2, at: { x: 0, z: KING.marks[2] } }, { done: (g) => !!(gaze(g).pot || {}).done, at: KING.door }, { done: (g) => !!gaze(g).over, at: KING.door }],
    step: (g, t, dt) => { const s = g.s, v = V(g), h = g.leader(), q = gaze(g); q.t += dt; s.teach = null; v.can = 'church'; while (q.m < 3 && h.z > KING.marks[q.m + 1]) { q.m++; g.ev('weirstone', { n: q.m, x: h.x, y: h.y, z: h.z }); }
      const set = (st) => { q.st = st; q.t = 0; g.ev('king', { st, x: KING.win.x, y: KING.win.y, z: KING.win.z }); }; q.pot = q.pot || {};
      if (q.st === 'book' && q.t > BOOK(g, q.n) - (loudest(g) > .75 ? 2.4 : 0)) set('stir'); else if (q.st === 'stir' && q.t > by(g, { easy: 1.7, medium: 1.2, hard: .85 })) { set('out'); q.seen = 0; } else if (q.st === 'out') { const ok = v.as === 'church'; q.seen = ok ? 0 : q.seen + dt; if (q.seen > by(g, { easy: 1.2, medium: .6, hard: .3 })) { g.ev('noticed', { x: h.x, y: h.y, z: h.z }); s.count.seen = (s.count.seen || 0) + 1; putAt(g, 0, KING.marks[Math.max(0, q.m - 1)] - 2, 0); h.still = .9; set('book'); q.n++; } else if (q.t > (q.last ? 6.4 : 2.6 + (q.n % 3) * .5)) { q.n++; if (q.last) q.over = 1; set('book'); } }
      if (q.st !== 'book' && !v.as) s.teach = { hero: h.id, act: 'a', text: SHAPES.church[1] };
      if (!q.pot.done && near(h, { x: KING.door.x, z: KING.door.z - 3 }, 2.6) && !v.as) { if (q.st === 'book' || q.pot.on) s.teach = { hero: h.id, act: 'rb', text: q.pot.on ? 'Let go when it touches the step' : 'Hold: lower the pot, slowly' }; const r = q.st === 'out' ? '' : lower(q.pot, h.was.rb, dt, 1.7, by(g, { easy: .26, medium: .17, hard: .1 })); if (r) { g.ev('potdown', { how: r, x: KING.door.x, y: h.y, z: KING.door.z }); q.last = 1; q.st = 'book'; q.t = BOOK(g, q.n) - 1.2; } }
      if (q.last && q.st === 'out' && !q.said && q.t > .8) { q.said = 1; say(g, c.lines('s1p', 5, 6)); } },
    bot: (g, h, inp) => { const q = gaze(g); if (q.over) return false; if (h.still > .1) return true; if (q.st !== 'book' && !(q.pot && q.pot.on && q.st === 'stir' && q.pot.v > .8) || q.st === 'book' && q.t > BOOK(g, q.n) - .3) { inp.a = 1; return true; } const p = { x: KING.door.x, z: KING.door.z - 3 }; if (q.pot && q.pot.on) { inp.rb = q.pot.v < 1 ? 1 : 0; return true; } if (tip(g, h, p, inp, .6) && !q.pot.done && q.t < 1.6) inp.rb = 1; return true; } });
  c.beat({ k: 'scene', d: Z(284), trig: 99, lead: 5.5, rests: { 's1b-01': 5, 's1b-02': 4 }, start: (g) => { putAt(g, 0, -7, PI); g.s.vars.home = 1; g.s.scene.spot = [0, g.leader().y, -7, PI]; }, stage: { at: { x: 0, z: -12, yaw: PI }, marks: { joshua: [0, -1] }, to: [0, 5] }, shots: { open: { eye: [-7.5, 2.4, 11], look: [-.6, 1.8, 1.4], fov: 46, push: .05 }, 's1b-01': { eye: [5.6, 1.5, 8.6], look: [-.4, 2.2, -.6], fov: 40, push: .03, next: [4.6, { eye: [-1.6, 4.6, 5], look: [-9.4, 1.4, -10.5], fov: 38, push: .03 }] }, 's1b-02': { eye: [-16.4, 2.1, -18.6], look: [-8.6, 1.7, -8.8], fov: 32, push: .05, blur: 0 } } });
  c.camera = (g) => { const v = V(g), h = g.leader(); if (g.s.scene) return null; return v.weir ? { yaw: 0, pitch: .3, up: 3.4, dist: 11 } : v.run ? { yaw: -.2, pitch: .3, up: 4.4, side: 2.6, dist: 12 } : v.gaze && g.s.beat.i === 5 ? { yaw: 0, pitch: .24, up: 3.8, dist: 12.5 } : watching(g) || { pitch: .27, up: 3.6, dist: 12.5 }; };
  // while he is a hill, one looks over him at the door
  const watching = (g) => { const q = V(g).door, D = q && /look|pause/.test(q.st) || q && q.st === 'hide' && V(g).as ? H.find((d) => d.id === q.id) : null, h = g.leader(); return D ? { yaw: Math.atan2(D.x - h.x, D.z - h.z), pitch: .2, up: 3.2, dist: 11.5, fov: 46 } : V(g).ranall && V(g).as && g.s.beat.i === 4 ? { yaw: PI, pitch: .12, up: 3, dist: 11 } : null; };
  c.lights = [[0, 'honey-night']]; c.creatures = ['bear', 'pup']; c.cast = ['baker', 'townsman', 'townswoman'];
  c.beasts = (g) => { const v = V(g), h = g.leader(), q = v.door || {}, dog = H[0], out = q.id === 'dog' && q.st === 'look' || g.s.beat.i > 1; return [{ id: 'bear', soft: 1, x: h.x, y: h.y, z: h.z, f: h.face, h: 4.6, free: 1, v: Math.hypot(h.vx, h.vz), pose: v.as || (v.weir ? 'carry' : v.run ? 'barrow' : h.still > .05 && q.pot && q.pot.on ? 'reach' : 'stand'), roll: v.weir ? v.weir.lean * .28 : 0, breath: v.as ? 1 : 0, look: null }, g.s.beat.i < 2 ? { id: 'pup', x: dog.step.x - (out ? 1.2 : 0), y: dog.y, z: dog.step.z + 1.5, f: -PI / 2, free: 1, pose: out ? 'howl' : 'sit', h: .74, look: h } : null]; };
  c.dress('doorsteps', {}); c.dress('meadow', { from: 0, to: 300 });
  const stand = (x, z, yaw, f) => (g) => { putAt(g, x, z, yaw); if (f) f(g); };
  c.view('wide', { d: Z(8), fam: [Z(8), 0], look: [Z(40), 3, 0], eye: [-9.5, 3, 10], aim: [4, 2.2, 34], fov: 50, then: stand(-6, 38, PI * .75, (g) => { g.jump(1); putAt(g, -6, 38, 2.2); }), wait: 30 });
  c.view('play', { d: Z(196), fam: [Z(190), 0], look: [Z(210), 3, 0], eye: [-3.4, 2.2, 187], aim: [.8, -2.6, 214], fov: 54, then: stand(0, 196, 0, (g) => { g.jump(4); putAt(g, 0, 196, 0); g.s.vars.run = { z: 196, x: 0, n: 3, sp: 6, t: 5, back: 0, rang: [] }; }), wait: 12 });
});
