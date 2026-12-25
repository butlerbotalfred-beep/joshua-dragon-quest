// How the guardians and the great moments sound. Creatures sound big and tired, never hurt: no growl of pain, no bones.
// Each guardian has a drum of its own in its steps, and every warning is heard before anything lands.
import { VINE } from './canopy.js';
import { GOLEM } from './caverns.js';
import { YETI } from './frostpeak.js';
import { GARGOYLE } from './craglands.js';
import { DRAGON, GIANTS } from './beneath.js';
// one guardian: what is heard when it gathers itself, when it strikes, when it runs, when it is stopped, and its step
export const GUARDIANS = {
  vine: VINE, golem: GOLEM, yeti: YETI, gargoyle: GARGOYLE, greatdragon: DRAGON, giants: GIANTS,
  bear: { wind: (s, p, w) => { s.at('bear-huff', p, -9); s.at('bear-groan', p, -13, 1.1, 'world', w * .35); }, strike: (s, p) => { s.at('whoosh', p, -9, .6, 'sudden'); s.at('boom', p, -8, 1, 'sudden', .08); }, run: (s, p) => s.at('bear-roar', p, -6, 1, 'sudden'), stop: (s, p) => s.at('bear-groan', p, -9), stride: 2.5, foot: ['thump', -9, .72], open: 'bear-roar', breath: 'bear-huff' },
  oldlady: { wind: (s, p, w) => { s.at('thread', p, -9, .55); s.at('creak', p, -12, .8, 'world', w * .3); }, strike: (s, p, e) => { s.at('branch', p, -9, 1.1, 'sudden'); s.at(e.web ? 'web' : 'thump', p, -10, .8, 'sudden', .05); }, stop: (s, p) => s.at('creak', p, -9, .6), stride: 1.4, foot: ['knock', -20, 1.4], open: 'creak', breath: 'creak' },
};
// before a guardian is met, his place already sounds like him
const HOME = { 1: 'bear', 2: 'vine', 3: 'golem', 4: 'yeti', 5: 'gargoyle', 6: 'greatdragon' }, who = (s) => (s.g.s.boss && s.g.s.boss.id) || (s.g.s.beast && s.g.s.beast.id) || HOME[s.g.def.id[0]] || 'bear', G = (s) => GUARDIANS[who(s)] || GUARDIANS.bear;
const it = (s) => s.g.s.boss || s.g.s.beast || null;
export const MOMENTS = {
  boss: (s) => { s.clear(); s.at(G(s).open, it(s), -6, .92, 'sudden', .2); s.at('rumble', it(s), -10, 1, 'world', .3); },
  bossact: (s) => s.at(G(s).open, it(s), -9, .85, 'sudden'),
  bosswarn: (s, e) => G(s).wind(s, it(s), e.time || 1, e), bossstrike: (s, e) => { G(s).strike(s, e.x === undefined ? it(s) : e, e); if (e.r > 4) s.at('rumble', it(s), -11, 1.2, 'world', .05); },
  beastwarn: (s, e) => G(s).wind(s, e, e.time || 1.4), charge: (s, e) => { if (G(s).run) G(s).run(s, e); s.at('rumble', e, -9, 1.3); },
  crash: (s, e) => { const stone = /stone|menhir|ring/.test(e.id || ''); s.at(stone ? 'stonecrack' : 'splinter', e, 3, 1, 'sudden'); s.at('boom', e, -2, .8, 'sudden'); s.at('rumble', e, -12, 1.2, 'world', .15); G(s).stop(s, e); },
  gatebroken: (s, e) => s.at('splinter', it(s) || e, -7, .85, 'sudden', .12), tootight: (s) => s.at('bear-huff', it(s), -9, .85), toolate: (s) => { s.at('body', it(s), -6, .8, 'sudden'); s.at('bear-huff', it(s), -9); }, toosoon: (s) => s.at('creak', it(s), -11, 1.2),
  tumble: (s, e) => { const p = s.g.s.heroes[e.id]; s.at('body', p, -8, .9, 'sudden'); s.at('bear-huff', s.g.s.chase || p, -9, 1, 'world', .15); }, limp: (s) => s.at('bear-groan', it(s), -9, 1, 'world', .3),
  heave: (s) => (G(s).heave ? G(s).heave(s, it(s)) : s.at('bear-groan', it(s), -8, .9)), heaved: (s) => { s.at('rumble', it(s), -7, 1.4, 'sudden'); s.at('whoosh', it(s), -9, .6, 'sudden'); }, shaken: (s, e) => (G(s).thrown ? G(s).thrown(s, e) : s.at('body', s.g.s.heroes[e.id], -10)),
  // the bear lying down with a thorn in his paw: the breath is what the player listens to, so nothing else is loud
  breath: (s, e) => { const p = it(s); if (G(s).breathe) { G(s).breathe(s, p, e.out); return; } s.at('great-breath', p, e.out ? -8 : -12, e.out ? 1 : 1.25); if (e.out) s.at('bear-groan', p, -17, .8, 'world', .2); }, flinch: (s) => { if (G(s).flinch) { G(s).flinch(s, it(s)); return; } s.at('bear-huff', it(s), -7, 1.1, 'sudden'); s.at('body', it(s), -11, .8); },
  thorn: (s) => { s.clear(); s.at('thread-snap', it(s), -6, .7, 'sudden'); s.at('shatter', it(s), -9, .7, 'sudden', .06); s.at('great-breath', it(s), -7, .8, 'world', 1.2); s.at('guardian_freed', null, -14, 1, 'world', 2); }, birds: (s) => { for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 9 + (i % 3) * 5, m = s.mix.at; s.at('bird', { x: m.x + Math.sin(a) * r, y: m.y + 5, z: m.z + Math.cos(a) * r }, -15, .85 + (i % 4) * .1, 'world', .3 + i * .37); } },
  webbed: (s, e, p) => { s.at('web', p, -9); s.at('thread', p, -13, .8, 'world', .08); }, hung: (s, e, p) => { s.at('web', p, -9); s.at('thread', p, -10, .7, 'world', .1); }, logdown: (s, e, p) => { s.at('creak', p, -9, .8); s.at('logdrop', p, -6, 1, 'sudden', .5); }, mess: (s) => { s.at('branch', null, -10); s.at('step-leaves', null, -8, .7); }, rehung: (s) => { s.at('creak', null, -12); s.at('thread', null, -13); },
  howl: (s, e) => { s.at('pup-howl', { ...e, y: e.y ?? s.mix.at.y }, -5); }, pupheard: (s, e) => { s.at('pup', { ...e, y: s.mix.at.y }, -6); s.at('pup', { ...e, y: s.mix.at.y }, -8, 1.1, 'world', .5); }, rebound: (s) => { s.at('stonecrack', null, -11, 1.2); s.at('rumble', null, -14); }, noflame: (s, e, p) => s.at('whoosh', p, -17, 1.6),
  wheel: (s) => { s.at('creak', null, -7, .6); s.at('rumble', null, -11, .8, 'world', .6); s.at('splash', null, -10, .8, 'world', .9); }, stir: (s, e) => { const p = { ...e, y: s.mix.at.y }; s.at('bear-groan', p, -8, .8); s.at('rumble', p, -14); }, plate: (s) => s.at('latch', null, -12, .7),
  lightout: (s) => { s.clear(); s.at('whoosh', null, -14, .7); s.at('thread', null, -12, .5, 'world', .15); s.at('bear-huff', null, -20, .7, 'world', 1.6); },
  // the morning of the festival, in the order it goes wrong
  hush: (s) => { s.track(null, { fade: 2.5 }); s.score.set(0); s.held = 1; }, dragonpass: (s) => { s.at('overhead', null, -3, 1, 'sudden'); for (let i = 0; i < 4; i++) s.at('wingbeat', null, -7 + (i === 1 || i === 2 ? 3 : 0), .8, 'sudden', .5 + i * 1.15); },
  dragonland: (s) => { s.at('stonecrack', null, -9, .8, 'sudden', .1); s.at('boom', null, -8, .6, 'sudden'); s.at('rumble', null, -9, .8, 'world', .2); s.at('great-breath', null, -13, .8, 'world', .8); }, roar: (s) => { s.at('great-roar', null, -6, 1, 'sudden'); s.at('rumble', null, -9, .7, 'world', .3); },
  streaks: (s) => { [0, .22, .44, .66].forEach((t, i) => { s.at('whoosh', null, -12, 1 + i * .12, 'world', t); s.at('chime', null, -16, [1, 1.12, 1.33, 1.5][i], 'world', t); }); }, binding: (s, e) => { const T = e.time || 9; for (let i = 0; i < 6; i++) s.at('grow', null, -22 + i * 2.8, .7 + i * .07, 'world', i * T / 6.5); s.at('rumble', null, -16, .8); s.at('rumble', null, -11, 1, 'world', T * .55); },
  holdon: (s) => { for (let i = 0; i < 3; i++) { s.at('thump', null, -15, .6, 'world', i * 1.1); s.at('thump', null, -18, .55, 'world', i * 1.1 + .24); } }, wave: (s) => { s.clear(); s.at('shatter', null, 3, .6, 'sudden'); s.at('glass-fall', null, 0, .7, 'sudden', .1); s.at('thunder', null, 0, .8, 'sudden'); s.at('boom', null, 1, .7, 'sudden'); s.at('grow', null, -4, .6, 'world', .15); s.held = 0; }, bolt: (s, e) => s.at('whinny', e.x === undefined ? null : e, -8), nicker: (s, e) => s.at('whinny-small', e.x === undefined ? null : e, -12),
};
// what is heard of something very big, or of the horse, simply because it moves
export function tread(s, g, dt) {
  const S = g.s, T = s.tr = s.tr || {}, go = (k, o, len, name, v, r) => { if (!o || o.x === undefined) { T[k] = null; return; } const q = T[k] = T[k] || { x: o.x, z: o.z, d: 0, n: 0 }, d = Math.hypot(o.x - q.x, o.z - q.z); q.x = o.x; q.z = o.z; if (d > 3) return; q.d += d; if (q.d < len) return; q.d = 0; q.n++; s.at(name, { x: o.x, y: o.y ?? s.mix.at.y, z: o.z }, v, r * (q.n % 2 ? 1 : .93)); };
  const b = S.boss || S.beast, m = G(s); go('big', b, m.stride, ...m.foot); go('chase', S.chase, 2.3, 'thump', -6, .68);
  if (S.chase && (T.roar = (T.roar ?? 2) - dt) < 0) { T.roar = 5.5; s.at('bear-roar', { x: S.chase.x, y: S.chase.y, z: S.chase.z }, -9); } if (!S.chase) T.roar = 2;
  if (S.mount && !S.mount.kind) { /* on the back of something alive */ const l = g.leader(); go('ride', l, 2.4, 'thump', -8, .7); }
}

// ---- anything that is ridden: the air goes by, and everything it does is heard once
const MOVE = { leaf: 'splash', glide: 'gust', sledge: 'step-snow', cart: 'cart-clack', boat: 'splash' };
export const RIDES = {
  aboard: (s) => s.at('body', null, -13, 1.2), ridefast: (s) => { s.at('gust', null, -7, 1.3); s.at('chime', null, -15, 1.33); }, rideduck: (s) => s.at('whoosh', null, -11, .8), rideedge: (s) => s.at(MOVE[kind(s)] || 'creak', null, -13, 1.2), ridefork: (s) => s.at('chime', null, -16, 1.5), ridejump: (s) => { s.at('whoosh', null, -9, .8); s.at(MOVE[kind(s)] || 'body', null, -12, 1.1); }, rideramp: (s) => s.at('dash', null, -9, .85), ridelost: (s) => { s.clear(); s.at('plunge', null, -7, .8, 'sudden'); },
  rideland: (s, e) => { const w = Math.min(1, (e.v || 4) / 12); s.at('body', null, -14 + 8 * w, .8, 'sudden'); s.at(MOVE[kind(s)] || 'thump', null, -13 + 6 * w, .9); }, ridehit: (s) => { s.at('branch', null, -7, .9, 'sudden'); s.at('body', null, -8, .8, 'sudden'); }, rideknock: (s, e) => { s.at(e.off ? 'whoosh' : 'thump', e, -9, .9); if (e.off) s.at('glass-hit', e, -12); },
};
const kind = (s) => (s.g.s.mount || {}).kind || '';
// the little dragons never speak. One set of sounds, five tempers by pitch; they are quiet while somebody talks
const VOICE = { speedy: 1.18, ember: 1, frosty: 1.3, samson: .7, fifth: .85 }, SAYS = { speedy: ['chick-twitter', 'chick', 'chick'], ember: ['chick', 'chick-sneeze', 'chick-twitter'], frosty: ['chick-coo', 'chick'], samson: ['chick-coo', 'chick-coo', 'chick'], fifth: ['chick-coo', 'chick'] };
export function little(s, g, dt, nest, talking) {
  if (!nest) return; const T = s.small = s.small && s.small.g === g ? s.small : { g, t: 9, st: '' }; const E = nest.eggs.find((q) => g.s.scene && q.i === g.s.beat.i);
  if (E && E.st !== T.st) { T.st = E.st; const p = E.e.root.position, r = VOICE[E.b.egg.who] || 1; if (E.st === 'crack') { s.at('hatch', p, -10, .9); s.at('knock', p, -17, 1.8); } else if (E.st === 'nose') { s.at('hatch', p, -8, 1.1); s.at('chick', p, -11, r, 'world', .5); s.at('chick-coo', p, -14, r, 'world', 1.6); } else if (E.st === 'out') { s.at('shatter', p, -17, 1.6); s.at('chick-twitter', p, -9, r); s.at('wingbeat', p, -17, 2, 'world', .5); s.at('chick-squeak', p, -13, r, 'world', 1.1); } }
  if (talking || g.fighting() || (T.t -= dt) > 0) return; T.t = 11 + Math.random() * 15; const L = [...nest.m.entries()].filter(([, d]) => d.root.visible); if (!L.length) return; const [id, d] = L[Math.floor(Math.random() * L.length)], n = SAYS[id] || SAYS.fifth; s.at(n[Math.floor(Math.random() * n.length)], d.root.position, -15, VOICE[id] || 1);
}
export const gifted = (s, e) => { const id = { joshua: 'speedy', daniel: 'ember', vanessa: 'frosty', michael: 'samson' }[e.id]; s.at('chick-squeak', e, -9, VOICE[id] || 1, 'sudden'); s.at('wingbeat', e, -11, 1.7); };
