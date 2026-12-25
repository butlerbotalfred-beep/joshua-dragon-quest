// Guardian Trials: a fight's ground from a chapter that is over, with a rule, waves and three goals of its own (docs/longform/data/trials.json).
// The chapter stays as it is, and its beats keep their numbers; only that one beat is played, and with other foes.
import { trials as DATA } from '../../data/all.js';
import { groundAt } from './world.js';
import { again } from './beats.js';
import { moveOf } from './foes.js';
import { dist, clamp } from '../core/math.js';
export const TRIALS = DATA.trials, trialOf = (id) => TRIALS.find((t) => t.id === id);
export const GUARD = { bear: ['1.7', 'The Great Bear'], vine: ['2.6', 'Old Vine'], golem: ['3.6', 'The Ember Golem'], yeti: ['4.6', 'The Yeti'], gargoyle: ['5.6', 'The Gargoyle'] };
export const LINE = 10, RING = 4.2, OUT = { easy: 1.2, medium: .7, hard: .4 };
// how loud one thing is that somebody does; walking and running are added to it
const LOUD = { swing: 3.2, heavy: 7, slam: 10, together: 5, braced: 4, lift: 2, throw: 5, hurt: 3 }, GIFT = { frost: 1.5, spark: 3, dash: 3.5, icePath: 1.5, littleSun: 5, windRun: 4, slam: 0, lift: 0 };
const ENDLESS = ['turns', 'edge', 'perfect', 'react', 'brace', 'ring', 'quick', 'stones', 'four'];
// how a test player who has read the rule goes about it; whatever is not here is fought in the ordinary way
const near = (g, h, f) => g.s.foes.filter((q) => !q.gone && !q.hidden && (!f || f(q))).sort((a, b) => dist(a, h) - dist(b, h))[0];
// the last moment: just before a blow falls, or when somebody who leaps is almost there
const coming = (g, h, t) => g.s.foes.find((f) => !f.gone && f.tgt === h.id && (moveOf(f).shape === 'lunge' ? f.st === 'strike' && dist(f, h) < 2.6 : f.st === 'wind' && f.windK > t && dist(f, h) < 5.5));
const KNOWS = {
  perfect: (g, h, inp, bot) => { const f = coming(g, h, .84); if (f && !h.act) { bot.press = null; bot.hit('b', .06); return true; } if (near(g, h, (q) => dist(q, h) < 4)) { return true; } const q = near(g, h); if (q) bot.go(g, h, q.x, q.z, inp, 3); return true; },
  brace: (g, h, inp, bot) => { const f = g.s.foes.find((q) => !q.gone && q.st === 'wind' && dist(q, h) < 6) || near(g, h); if (!f) return false; if (dist(f, h) > 3.4) { bot.go(g, h, f.x, f.z, inp, 3); return true; } const a = Math.atan2(f.x - h.x, f.z - h.z); inp.mx = Math.sin(a) * .15; inp.mz = Math.cos(a) * .15; inp.b = 1; return true; },
  ring: (g, h, inp, bot) => { const T = g.s.trial; if (dist(h, T) > RING - 1.4 && !near(g, h, (q) => q.cracked && dist(q, T) < RING)) { bot.go(g, h, T.x, T.z, inp, .3); return true; } return !near(g, h, (q) => dist(q, T) < RING); },
  turns: (g, h, inp) => { const T = g.s.trial; if (T.last === h.id && g.s.t > (T.swap || 0)) { T.swap = g.s.t + .5; inp.lb = 1; return true; } return false; },
  four: (g, h, inp) => { const T = g.s.trial; if ((T.by[h.id] || 0) >= T.each && g.s.t > (T.swap || 0)) { T.swap = g.s.t + .5; inp.lb = 1; return true; } return false; },
  quiet: (g, h, inp, bot) => { const T = g.s.trial; if (T.loud > 5) return true; const f = near(g, h); if (f && dist(f, h) > 2) { bot.go(g, h, f.x, f.z, inp, 1.6); inp.mx *= .5; inp.mz *= .5; return true; } return false; },
};
const waves = (R, F, n) => { for (const [k, c] of Object.entries(R.waves[n % R.waves.length])) for (let i = 0; i < c; i++) F.list.push(k); };
export function trialChapter(base, R) {
  return { id: base.id, make() {
    const c = base.make(), b = c.beats[R.beat], endless = ENDLESS.includes(R.kind); c.trial = R; c.goals = { why: '', steps: [R.name] };
    c.beats[R.beat] = { ...b, say: null, goal: 0, exact: true, more: null, on: null, foes: R.kind === 'hold' ? R.waves[0] : {}, max: R.max, gap: R.gap || (R.keep ? b.gap : { easy: 1.6, medium: 1.1, hard: .7 }), trig: 400, anew: 1, want: '', music: b.music && b.music !== 'none' ? b.music : 'guardian_encounter',
      start: (g, t) => { if (R.keep && b.start) b.start(g, t); g.s.queue = []; begin(g, R); },
      each: (g, F, dt) => { const s = g.s, T = s.trial; if (R.keep && b.each) { if (R.kind === 'hold') s.vars.hold.end = R.secs; b.each(g, F, dt); } s.queue = []; if (T.won) return; if (R.kind === 'hold') return watch(g, R, dt); const alive = s.foes.some((f) => !f.gone && !f.hidden); if (!F.list.length && (!alive || endless && s.foes.filter((f) => !f.gone).length < R.max - 1) && (endless || T.wave < R.waves.length)) { waves(R, F, T.wave++); F.next = Math.max(F.next, .6); } F.calm = 0; watch(g, R, dt); },
      bot: (g, h, inp, bot) => (KNOWS[R.kind] && KNOWS[R.kind](g, h, inp, bot, R)) || (R.keep && b.bot ? b.bot(g, h, inp, bot) : false), end: () => {} };
    return c;
  } };
}
function begin(g, R) { const s = g.s, was = s.trial; s.trial = { id: R.id, kind: R.kind, t: 0, n: 0, of: R.n || 0, wave: 0, hits: 0, own: 0, caught: 0, breaks: was && R.kind === 'quiet' ? was.breaks : 0, tries: was ? was.tries + 1 : 0, last: '', by: {}, crack: {}, loud: 0, over: 0, won: 0, a: 0, each: R.n || 0 }; if (R.kind === 'ring') light(g, s.trial); }
function light(g, T) { const F = g.s.fight; if (!F) return; T.a = (T.a || 0) + .45; const r = Math.max(0, F.arena.r - RING - 1); T.x = F.arena.x + Math.sin(T.a) * r; T.z = F.arena.z + Math.cos(T.a * 1.3) * r; }
const point = (g, T, by) => { T.n++; g.ev('trialpoint', { n: T.n, of: T.of, id: by || '' }); }, broke = (g, T, why) => { T.breaks++; g.ev('trialbreak', { why, n: T.n }); };
function lost(g, T, why) { if (T.lost) return; T.lost = 1; g.ev('triallost', { why }); again(g); }
export function watch(g, R, dt) {
  const s = g.s, T = s.trial, F = s.fight; if (!T || T.won || s.beat.i !== R.beat || s.beat.st !== 'on') return; if (F && F.arena) T.t += dt; const mine = (id) => g.isPlayer(id);
  if (R.kind === 'ring' && F && F.arena) { T.a += dt * .13; const r = Math.max(0, F.arena.r - RING - 1); T.x = F.arena.x + Math.sin(T.a) * r; T.z = F.arena.z + Math.cos(T.a * 1.3) * r; T.y = groundAt(g.world, s, T.x, T.z, F.arena.y + 2).y; }
  if (R.kind === 'perfect') { for (const h of g.heroes) if (!mine(h.id) && F && F.arena) { const a = 1 + ['joshua', 'daniel', 'vanessa', 'michael'].indexOf(h.id) * 1.57, r = F.arena.r + 1; h.ai = { ...h.ai, asked: { x: F.arena.x + Math.sin(a) * r, y: h.y, z: F.arena.z + Math.cos(a) * r } }; } for (const f of s.foes) if (f.st !== 'wind' && f.st !== 'strike') f.tgt = s.players[0].hero; }
  for (const e of g.events) {
    if (e.trialSeen) continue; Object.defineProperty(e, 'trialSeen', { value: 1, enumerable: false }); const down = e.e === 'shatter' || e.e === 'unbound';
    if (e.e === 'hurt') { T.hits++; if (mine(e.id)) T.own++; if (R.kind === 'hits' && T.hits > R.n) return lost(g, T, 'hits'); }
    if (e.e === 'caught') T.caught++;
    if (e.e === 'crack') T.crack[e.id] = { t: T.t, by: e.by };
    if (down) { const f = s.foes.find((q) => q.id === e.id) || e;
      if (R.kind === 'turns') { if (e.by === T.last) { broke(g, T, 'turns'); T.n = 0; } T.last = e.by; point(g, T, e.by); }
      if (R.kind === 'ring' && dist(f, T) < RING) point(g, T, e.by);
      if (R.kind === 'quick') { const q = T.crack[e.id]; if (q && q.by !== e.by && T.t - q.t < R.secs) point(g, T, e.by); }
      if (R.kind === 'four' && (T.by[e.by] || 0) < R.n) { T.by[e.by] = (T.by[e.by] || 0) + 1; T.of = R.n * 4; point(g, T, e.by); }
    }
    if (R.kind === 'edge' && e.e === 'overboard') point(g, T); if (R.kind === 'perfect' && e.e === 'perfect' && mine(e.id)) point(g, T, e.id); if (R.kind === 'react' && e.e === 'reaction' && (mine(e.by) || mine(e.first))) point(g, T, e.by); if (R.kind === 'brace' && (e.e === 'braced' || e.e === 'perfect' && e.id === 'michael')) point(g, T, e.id); if (R.kind === 'stones' && e.e === 'riderstone') point(g, T);
    if (R.kind === 'quiet' && mine(e.id)) T.loud += (e.e === 'gift' ? GIFT[e.k] || 0 : LOUD[e.e] || 0) + (e.e === 'land' ? clamp((e.v - 4) * .5, 0, 4) : 0);
  }
  if (R.kind === 'quiet') { const run = Math.max(...s.players.map((p) => { const h = s.heroes[p.hero]; return h.on ? Math.max(0, Math.hypot(h.vx, h.vz) - 2.4) * 1.1 : 0; })); T.loud = Math.max(run, T.loud - dt * 4.5); if (T.loud > LINE) { T.over += dt; if (T.over > .12) { broke(g, T, 'loud'); return lost(g, T, 'loud'); } } else T.over = 0; }
  if (R.kind === 'clock' && T.t > R.secs) return lost(g, T, 'time');
  const all = T.of && T.n >= T.of, through = !s.fight || !F.list.length && !s.foes.some((f) => !f.gone && !f.hidden) && T.wave >= R.waves.length; if (R.kind === 'hold' ? T.t >= R.secs : ENDLESS.includes(R.kind) ? all : through && T.t > 2) win(g, R, T);
}
// which of the three goals have been reached
export const reached = (R, T) => R.goals.map(([k, v]) => (k === 'done' ? true : k === 'time' ? T.t <= v : k === 'hits' ? T.hits <= v : k === 'own' ? T.own <= v : k === 'caught' ? T.caught <= (v || 0) : k === 'breaks' ? T.breaks <= v : k === 'again' ? T.tries <= v : false));
export const goalText = ([k, v], R) => ({ done: 'Do it', time: `In ${v >= 60 ? Math.floor(v / 60) + ' minute' + (v >= 120 ? 's' : '') + (v % 60 ? ' and ' + (v % 60) + ' seconds' : '') : v + ' seconds'}`, hits: `Hit no more than ${v} times`, own: v ? `Hit yourself no more than ${v} times` : 'Not hit yourself', caught: v ? `With no more than ${v} rescues` : 'With nobody caught', breaks: v ? 'With one mistake at most' : 'At the first try', again: 'At the first try' }[k]);
function win(g, R, T) { T.won = 1; const s = g.s; T.got = reached(R, T).map(Number); for (const f of s.foes) if (!f.gone) { f.gone = 1; g.ev('shatter', { id: f.id, kind: f.kind, by: 'guardian', x: f.x, y: f.y, z: f.z, h: f.h }); } s.foes = []; s.shots = []; s.fight = null; for (const h of g.heroes) { h.caught = h.taken = 0; } g.ev('fightWon', { id: R.id, t: Math.round(T.t * 10) / 10 }); g.ev('trialwon', { id: R.id, got: T.got, t: Math.round(T.t * 10) / 10, hits: T.hits, tries: T.tries }); s.over = 1; }
// opens the ground of the trial and puts the family in the middle of it
export function enter(g) { const R = g.def.trial, b = g.def.beats[R.beat], at = b.at || g.world.at(b.d + (b.ahead ?? 7)); g.jump(R.beat); const y = groundAt(g.world, g.s, at.x, at.z, (at.y ?? 0) + 2.5).y; g.place(at.x, y, at.z, at.yaw || 0); g.s.prog = g.world.progress(at.x, at.z, -1, y).d; g.s.cp = { n: R.beat, x: at.x, y, z: at.z, yaw: at.yaw || 0 }; if (R.hero) g.s.players[0].hero = R.hero; g.s.queue = []; g.s.known = [...new Set([...g.s.known, 'dash', 'spark', 'frost', 'slam'])]; }
