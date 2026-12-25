// 4.1 First Snow: a snowball fight with a queen in it, a cloud that takes the world away, a howl to walk towards, and a village that is all chimneys.
import { chapter } from '../sim/chapter.js';
import { fillSlot } from '../sim/parts.js';
import { carry } from '../sim/botkeys.js';
import { say } from '../sim/beats.js';
import { throwUp } from '../sim/canopy.js';
import { ahead } from '../sim/caverns.js';
import { snowfight, by } from '../sim/frostpeak.js';
import { dist } from '../core/math.js';
const S = (g, id) => g.s.parts[id].st;
export default chapter('4.1', (c) => {
  c.look('frost-noon'); c.world.fall = 9; c.world.voidY = -30; c.ground = 'deepsnow';
  // out of the mountain into a bowl of snow; a plain with nothing on it; a hollow full of drifts; a village up to its chimneys; and a ridge
  const BOWL = { x: 0, z: 27, yaw: 0, fy: 0 }, F = { x: 6, z: 156, yaw: 0, fy: 0 }, UP = 5, WAY = [[5, 62], [14, 73], [11, 86], [0, 96], [-13, 106], [-16, 120], [-5, 132]];
  c.route([[0, 0, 0, 2.6], [0, 7, 0, 3.4], [0, 14, 0, 12], [0, 40, 0, 12], [0, 50, 0, 7], ...WAY.map(([x, z]) => [x, z, 0, 9]), [4, 143, 0, 8], [6, 150, 0, 11], [6, 164, 0, 9], [6, 169, 0, 2], [6, 173, 0, 4], [6, 180, 0, 4], [6.4, 182, UP, 3], [6, 189, UP, 5], [3, 195, UP, 3], [2, 197, 0, 2.4], [1.5, 204, 0, 3.4], [1.5, 208, 0, 1.4], [1.5, 215, 0, 1.4], [1.5, 218, 0, 3.4], [1.5, 226, 0, 3], [1.5, 228, UP, 2], [2, 234, UP, 5], [10, 262, UP + 4, 4], [2, 292, UP + 9, 3.6], [-8, 322, UP + 13, 3.6], [-4, 352, UP + 18, 3.6], [0, 370, UP + 20, 6]], { kind: 'hill', rise: 3, from: 1.6, to: 13 });
  const L = c.length, D = (x, z, y = 0) => c.world.progress(x, z, -1, y).d;
  // three rooms and two passages, dug out of five metres of snow
  const ROOM = [{ x: 6, z0: 171.6, z1: 180.4, w: 4.3 }, { x: 1.5, z0: 196, z1: 206.6, w: 4.2 }, { x: 1.5, z0: 216, z1: 226.6, w: 4.2 }], DUG = [{ x: 6, z0: 166, z1: 173, w: 1.5 }, { x: 1.5, z0: 205, z1: 217, w: 1.35 }]; c.rooms = ROOM; c.dug = DUG;
  c.shape((x, z, n, y) => { if (z < 166.5 || z > 229.5 || Math.abs(x - 3.5) > 17) return y; for (const r of [...ROOM, ...DUG]) if (Math.abs(x - r.x) < r.w && z > r.z0 && z < r.z1) return 0; return z < 169 ? Math.max(y, UP * (z - 166.5) / 2.5) : UP + (Math.abs(x - 3.5) > 9 ? (Math.abs(x - 3.5) - 9) * .3 : 0); });
  // what lies over them, with one corner of each roof gone
  const roof = (x, z0, z1, w, o = {}) => c.box({ x, z: (z0 + z1) / 2, yaw: 0, fy: 4.3 }, w + .7, .7, (z1 - z0) / 2 + .3, { see: 'snowroof', surf: 'snow', ...o });
  roof(ROOM[0].x, ROOM[0].z0, 178, ROOM[0].w); roof(ROOM[1].x, 198.4, ROOM[1].z1, ROOM[1].w); roof(ROOM[2].x, ROOM[2].z0, 224.2, ROOM[2].w); roof(1.5, 206.6, 216, 1.35, { see: 'tunnelroof' }); roof(6, 168.6, 171.6, 1.5, { see: 'tunnelroof' });

  // ---- the snowball fight. Children against parents; and then everybody finds out who has been waiting for this since Tuesday
  const late = (g) => g.s.beat.t > 36, PAR = ['vanessa', 'michael'], KID = ['joshua', 'daniel'];
  snowfight(c, { at: BOWL, r: 11, while: (g) => g.s.beat.i === 0, queen: late, sides: (g) => (late(g) ? [['vanessa'], ['joshua', 'daniel', 'michael']] : [KID, PAR]), hit: (g, h, who) => { const v = g.s.vars; if (h.id === 'michael' && !v.who) { v.who = 1; say(g, c.lines('4.1p', 2, 4)); } if (h.id === 'vanessa' && g.s.beat.t > 36) v.crown = (v.crown || 0) + 1; } });
  for (const [x, z, a] of [[-5, 21, .3], [5.4, 20, -.4], [-4.4, 34, -.2], [5, 34.6, .25], [0, 27.6, 0]]) c.box({ x: BOWL.x + x, z, yaw: a, fy: -.1 }, 1.7, 1.05, .45, { see: 'snowwall', surf: 'snow' });
  c.still = (g) => g.s.beat.i === 0; const N = { easy: 5, medium: 8, hard: 11 };
  c.beat({ k: 'set', d: 12, trig: 3, free: 1, goal: 0, music: 'frost', start: (g) => { g.s.teach = { hero: '', act: 'x', text: 'Throw a snowball' }; say(g, c.lines('4.1p', 1)); }, bot: c.snowBot, done: (g, t) => t.t > 76 || t.t > 48 && (g.s.vars.crown || 0) >= by(g, N),
    step: (g, t) => { const v = g.s.vars; if (t.t > 2.2 && !v.first) { v.first = 1; const h = g.s.heroes.joshua, m = g.s.heroes.michael; h.face = Math.atan2(m.x - h.x, m.z - h.z); c.throwSnow(g, h); } if (t.t > 7 && g.s.teach) g.s.teach = null; if (t.t > 21 && !v.acc) { v.acc = 1; say(g, c.lines('4.1p', 5)); } if (t.t > 29 && !v.stop) { v.stop = 1; say(g, c.lines('4.1p', 6)); } if (t.t > 35 && !v.queen) { v.queen = 1; say(g, c.lines('4.1p', 7)); g.ev('icequeen', { x: g.s.heroes.vanessa.x, y: g.s.heroes.vanessa.y, z: g.s.heroes.vanessa.z }); } }, end: (g) => { g.s.teach = null; } });
  c.beat({ k: 'scene', d: 46, trig: 4, stage: { ahead: 2 }, end: (g) => { g.s.vars.white = 1; g.ev('whiteout', {}); } });

  // ---- nothing past six metres. Three flags, a pole with no flag, and then somebody howls who did not have to come this far
  const P = WAY.map(([x, z]) => ({ x, z, yaw: 0, fy: 0 })), PACK = 3; P.forEach((p, i) => { if (i <= PACK) c.part('flag' + i, 'prop', { x: p.x + 1.2, z: p.z + .4, yaw: 0, fy: 0 }, { st: i === PACK ? 'broken' : 'flying', r: 0, see: 'flagpole', n: i }); });
  const EVERY = { easy: 5, medium: 9, hard: 15 }, at = (g) => g.s.vars.way || 0;
  c.white = (g) => (g.s.vars.white && g.s.beat.i < 7 && g.s.prog < D(6, 168) ? 1 : 0); c.packAt = (g) => (at(g) > PACK - 1 && at(g) < P.length ? P[Math.min(P.length - 1, at(g))] : null);
  c.step((g, dt) => {
    const s = g.s, v = s.vars; if (s.beat.i !== 2 || s.beat.st !== 'on') return; const n = at(g), l = ahead(g), p = P[n]; if (!p) return;
    if (dist(l, p) < 3.4) { v.way = n + 1; v.howl = n < PACK ? 0 : 1.2; v.heard = 0; g.ev(n < PACK ? 'flagfound' : 'packgone', { n, x: p.x, y: l.y, z: p.z }); if (n === 1) say(g, c.lines('4.1a', 2)); return; }
    if (n < PACK) return; if (!v.lost && n === PACK) { v.lost = 1; v.howl = 2.4; g.ev('noflag', { x: p.x, y: 0, z: p.z }); }
    v.howl -= dt; if (v.howl > 0) return; v.howl = by(g, EVERY); v.n = (v.n || 0) + 1; g.ev('howl', { x: p.x, y: 1, z: p.z, far: dist(l, p) }); v.heard = 1; if (!v.told) { v.told = 1; say(g, c.lines('4.1a', 3)); }
    if (s.diff === 'hard' && v.n % 2) { const q = P[Math.max(0, n - 1)]; v.lie = { t: 3.5, x: 2 * q.x - p.x, z: p.z }; } });
  c.step((g, dt) => { const v = g.s.vars; if (v.lie && (v.lie.t -= dt) <= 0) { g.ev('howl', { x: v.lie.x, y: 1, z: v.lie.z, lie: 1 }); v.lie = null; } });
  // whoever walks out into the white is standing at the last pole again, and does not know how
  c.step((g) => { const s = g.s, n = at(g); if (s.beat.i !== 2 || s.beat.st !== 'on' || s.off < by(g, { easy: 8, medium: 9.5, hard: 11 })) return; const p = n ? P[n - 1] : c.at(D(0, 52)), y = c.world.height(p.x, p.z), q = P[Math.min(n, P.length - 1)]; g.place(p.x, y, p.z, Math.atan2(q.x - p.x, q.z - p.z)); s.vars.howl = Math.min(s.vars.howl || 0, 1.5); g.ev('goneround', { x: p.x, y, z: p.z }); });
  // the pack: a grey shape and two behind it, just where one can still see, and gone on when you come
  c.creatures = ['gray', 'wolf']; c.step((g, dt) => { const v = g.s.vars, p = c.packAt(g); if (!p || g.s.beat.i !== 2) { v.pack = null; return; } const q = v.pack || (v.pack = { x: p.x, z: p.z + 2, f: 0, v: 0 }), dx = p.x - q.x, dz = p.z + 2 - q.z, d = Math.hypot(dx, dz); q.v = d > .5 ? Math.min(7.5, 2 + d) : 0; if (q.v) { q.x += dx / d * q.v * dt; q.z += dz / d * q.v * dt; q.f = Math.atan2(dx, dz); } else { const l = g.leader(); q.f = Math.atan2(l.x - q.x, l.z - q.z); } });
  c.beasts = (g) => { const q = g.s.vars.pack; return q ? [['gray', 0, 0], ['wolf', 1.8, 1.3], ['wolf2', -1.7, 1.9]].map(([id, x, z]) => ({ id, x: q.x + x, y: c.world.height(q.x + x, q.z + z), z: q.z + z, f: q.f, v: q.v })) : []; };
  const toward = (i) => (g, h, inp, bot) => { const n = at(g), p = P[n]; if (!p || n >= PACK && !g.s.vars.heard && dist(h, p) > 6) return; bot.go(g, h, p.x, p.z, inp, .4); };
  c.beat({ k: 'puzzle', d: D(3, 56), trig: 4, goal: 1, music: 'none', past: D(4, 146), steps: [PACK, PACK + 2, PACK + 3, PACK + 4].map((n, i) => ({ act: 'go', at: P[Math.min(n, P.length - 1)], done: (g) => at(g) >= n, skip: (g) => { g.s.vars.way = Math.max(at(g), n); }, bot: toward(i) })) });

  // ---- some of the drifts are giggling. Fire shows which
  const DR = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = i * .785 + .3, r = i % 2 ? 8.4 : 5.6; return { x: F.x + Math.sin(a) * r, z: F.z + Math.cos(a) * r, yaw: a, fy: 0 }; }), warm = { spark: 'melting', littleSun: 'melting', comet: 'melting', greatFlame: 'melting' };
  DR.forEach((p, i) => c.part('drift' + i, 'prop', p, { st: 'whole', on: { whole: warm }, after: { melting: [.5, 'gone'], gone: [9, 'whole'] }, r: 1.3, tall: 3, see: 'drift', n: i }));
  const each = (g, B, dt) => { const v = g.s.vars, Q = v.out = v.out || [], In = v.in = v.in || {}; for (const k in In) { In[k] += dt; const st = S(g, 'drift' + k), pop = st === 'melting' || st === 'gone'; if (pop || In[k] > by(g, { easy: 11, medium: 8, hard: 6 })) { delete In[k]; Q.push([+k, pop ? 1 : 0]); g.ev('popout', { n: +k, warm: pop ? 1 : 0, x: DR[k].x, y: 0, z: DR[k].z }); } }
    const want = Math.min(by(g, { easy: 2, medium: 3, hard: 4 }), B.list.length - Q.length); while (Object.keys(In).length < want) { const f = DR.map((_, i) => i).filter((i) => !(i in In) && S(g, 'drift' + i) === 'whole' && i !== v.lastIn); if (!f.length) break; const k = f[Math.floor(g.rnd('f') * f.length) % f.length]; In[k] = 0; v.lastIn = k; g.ev('giggle', { n: k, x: DR[k].x, y: .5, z: DR[k].z }); } if (!Q.length) B.next = .25; };
  const seek = (g, h, inp, bot) => { const In = g.s.vars.in || {}, k = Object.keys(In).map(Number).sort((a, b) => dist(h, DR[a]) - dist(h, DR[b]))[0]; if (k === undefined || g.s.foes.some((f) => !f.gone && dist(f, h) < 6) || h.id !== 'daniel') return false; if (h.cd.spark > 0) return false; if (dist(h, DR[k]) > 8) { bot.go(g, h, DR[k].x, DR[k].z, inp, 7); return true; } bot.hit('y', .07, Math.atan2(DR[k].x - h.x, DR[k].z - h.z)); return true; };
  c.beat({ k: 'fight', d: D(6, 151), trig: 2, r: 10, at: F, max: { easy: 2, medium: 3, hard: 4 }, each, bot: seek, place: (g) => { const [k, w] = (g.s.vars.out || []).shift() || [0, 0], p = DR[k]; return { x: p.x, z: p.z, put: w ? { mark: { k: 'burning', by: 'daniel', until: g.s.t + 3 }, wait: 1.4 } : { wait: .5 } }; } });

  // ---- a door under the snow. In, out through the roof, and next door by way of the neighbours' tunnel
  const door = { x: 6, z: 168.6, yaw: 0, fy: 0 }, foot = { x: 7.6, z: 178.6, yaw: 0, fy: 0 };
  c.part('dig', 'prop', door, { st: 'deep', on: { deep: { slam: 'half', heavy: 'half', wheel: 'half', mightyPush: 'open' }, half: { slam: 'open', heavy: 'open', wheel: 'open', mightyPush: 'open' } }, r: 2.4, tall: 4, off: (g) => g.s.beat.i < 4, see: 'burieddoor' }); c.box(door, 1.9, 5, .9, { when: ['dig', 'deep', 'half'], see: false, surf: 'snow' });
  c.part('hatch', 'slot', { x: 4, z: 176, yaw: 0, fy: 0 }, { y: .05, r: 1.3, see: 'propplace' }); c.blocks = [{ id: 'beam', x: 8.6, z: 174.6, r: .5, h: .9, w: 3, look: 'beam' }];
  c.part('chimney', 'ledge', foot, { tx: 7.6, ty: UP, tz: 182.4, off: (g) => S(g, 'hatch') !== 'filled' }); c.climb({ x: 7.6, z: 180.2, yaw: 0 }, 0, UP, { r: 1.1, when: ['chimney', 'roped'], see: 'rope' });
  const digBot = (g, h, inp, bot) => { if (h.id !== 'michael') { inp.pick = 'michael'; return; } if (h.z > 190 && h.y < 3.6) { bot.go(g, h, 9, 199.2, inp, .3); if (h.x > 5 && bot.t % .8 < .45) inp.a = 1; return; } if (h.z > 168 && h.y > 3.6) return bot.go(g, h, 13, h.x > 11.5 ? 164 : h.z, inp, .3); if (h.z > 170 || Math.abs(h.x - 6) > 1 || h.z < 165.6) return bot.go(g, h, 6, 166.3, inp, .3); if (!(h.cd.slam > 0)) bot.hit('y', .07, 0); };
  c.beat({ k: 'puzzle', d: D(6, 166), trig: 5, goal: 3, steps: [{ who: 'michael', act: 'slam', at: door, done: (g) => S(g, 'dig') === 'open', skip: (g) => { g.s.parts.dig.st = 'open'; }, bot: digBot }, { who: 'michael', act: 'lift', at: c.parts.hatch, done: (g) => S(g, 'hatch') === 'filled', skip: (g) => { fillSlot(g, 'hatch', g.s.blocks.find((b) => b.id === 'beam')); }, bot: (g, h, inp, bot) => (h.y > UP - 1.5 ? bot.go(g, h, Math.abs(h.x - door.x) > 3 || h.z < 168 ? door.x : h.x, 163.5, inp, .3) : h.z < 167 && Math.abs(h.x - door.x) > .8 ? bot.go(g, h, door.x, 165.4, inp, .3) : h.z < 170.2 ? bot.go(g, h, door.x, 171, inp, .3) : carry('beam', { x: 4, z: 176 })(g, h, inp, bot)) }, { who: 'michael', act: 'upYouGo', at: foot, done: (g) => S(g, 'chimney') === 'roped' && ahead(g).y > UP - .6, skip: (g) => { g.s.parts.chimney.st = 'roped'; }, bot: throwUp(c, 'chimney') }] });
  c.climb({ x: 1.5, z: 226.5, yaw: 0 }, 0, UP, { r: 1.1, see: 'chimneyladder' });
  c.beat({ k: 'explore', d: D(6, 185, UP), to: D(2, 233, UP), ways: (g, h) => (h.y < 3 && h.z > 169 && h.z < 183 ? { x: 7.6, z: Math.abs(h.x - 7.6) > .4 && h.on ? 178.6 : 182 } : null) }); c.say(D(1.5, 208), '4.1q', 1); c.say(D(1.5, 201), '4.1q', 2); c.say(D(1.5, 219), '4.1q', 3); c.say(D(1.5, 224), '4.1q', 4);
  c.beat({ k: 'talk', d: D(4, 240, UP) }); c.beat({ k: 'walk', d: D(6, 248, UP), to: L - 4 });
  c.step((g) => { const v = g.s.vars; if (!v.torn && g.s.prog > D(10, 262, UP + 4)) { v.torn = 1; v.white = 0; g.ev('cloudtears', {}); } });
  c.part('shepherd', 'sleeper', { x: 3.4, z: 175.6, yaw: 2.4, fy: 0 }, { who: 'father', see: 'sleeper', seed: 1, pose: ['Listening_Gesture', 2] }); c.sleepers = true;
  for (const [k, x, z] of [['stove', 8.9, 178.4], ['cradle', -1.4, 202.6], ['checkers', 4.2, 221], ['boots', -1.8, 224]]) c.box({ x, z, yaw: 0, fy: 0 }, k === 'cradle' ? .5 : .6, k === 'boots' ? .3 : .8, .5, { see: k });
  c.part('mitten', 'treasure', { x: -4.6, z: 121, yaw: 0, fy: undefined }, { keepsake: 'mitten' }); c.part('garden', 'stone', { x: 8.6, z: 176.9, yaw: 0, fy: 0 }, {});
  c.part('berry0', 'berry', { x: -9.6, z: 31, yaw: 0, fy: undefined }, {}); c.part('berry1', 'berry', { x: 4.8, z: 198.4, yaw: 0, fy: 0 }, {}); c.part('berry2', 'berry', c.at(D(2, 292, UP + 9), -3), {});
  c.lights = [[0, 'frost-noon'], [D(1, 53), 'frost-white', 5], [D(6, 170), 'frost-room', 3], [D(6, 183, UP), 'frost-white', 3], [D(2, 199), 'frost-room', 3], [D(1.5, 228, UP), 'frost-white', 3], [D(10, 262, UP + 4), 'frost-ridge', 14]];
  c.minds = (g, h, inp, go) => (g.s.beat.i === 0 && g.s.beat.st === 'on' ? c.snowMind(g, h, inp, go) : null);
  c.dress('snowvillage', { rooms: ROOM, dug: DUG, UP, bowl: BOWL, hollow: F });
  c.view('wide', { d: 9, back: 3, up: 3, side: 2, look: [D(0, 44), 4.6], fam: [15, 1.2], cast: {} }); c.view('play', { d: D(1.5, 226), back: 0, up: 2.3, side: 2.6, look: [D(1.5, 217), 1.1], fam: [D(1.5, 220.4), .6], cast: { michael: [-.6, -1.9, .35], vanessa: [-.4, 1.5, -.1], joshua: [.7, .5, .1], daniel: [1, -.8, .3] } });
});
