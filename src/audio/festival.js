// How the last evening sounds. A gate that is too heavy, a yard that holds its breath, and then everybody.
// The Lantern Song has gone up at its end all through the game, like a question. Here it goes up twice more, and arrives:
// once when the lanterns rise, with every instrument, as a dance; and once on the hillside, slowly, and that is the end of the game.
import { melody, TUNE, FAMILY } from './score.js';
const here = (s) => s.g.def.id === '7.1', now = (s) => s.mix.now() + .02, at = (e, s) => ({ x: e.x, y: e.y ?? s.mix.at.y, z: e.z });
const free = (s, ins, n, after, len, v) => s.score.note(ins, n, now(s) + after, len, v, s.score.free);
const HERO = { joshua: 'flute', daniel: 'box', vanessa: 'harp', michael: 'low' }, DOWN = { joshua: 0, daniel: 12, vanessa: 0, michael: -12 };
const A = melody('A', 'hers'), B = melody('B', 'home'), beats = (bars) => bars.flat().reduce((a, [, d]) => a + d, 0);
// a whole verse, laid down at once. k is the length of a beat in seconds; it answers how long all of it takes
function verse(s, bars, k, voices, after = .05, drum = 0) {
  let t = after; for (const b of bars) for (const [n, d] of b) { for (const [ins, up, v] of voices) free(s, ins, n + up, t, d * k * (ins === 'low' || ins === 'flute' ? .96 : 1.8), v); t += d * k; }
  if (drum) for (let i = 1, q = after + k; q < t - k; i++, q += k) free(s, 'drum', 43, q, .5, drum * (i % 3 === 1 ? 1 : .4)); return t;
}
const dragon = (s) => { const d = s.g.def.parts.dragon; return d ? { x: d.x, y: 4, z: d.z } : { x: -4, y: 4, z: 50 }; };
const laugh = (s, p, v = -8) => { for (let i = 0; i < 4; i++) s.at('great-breath', p, v - i, 1.7 - i * .12, 'world', i * .34); s.at('golem-in', p, v - 10, .9, 'world', .1); };

const MINE = {
  // the gate, which one man cannot lift
  gatestrain: (s) => { s.at('chain', { x: 0, y: 3, z: 0 }, -9, .6); s.at('creak', { x: 0, y: 2, z: 0 }, -9, .5, 'world', .3); s.at('stone-grind', { x: 0, y: 1, z: 0 }, -12, .6, 'world', .5); },
  gatestuck: (s) => { s.at('iron-slam', { x: 0, y: 3, z: 0 }, -8, .7, 'sudden'); s.at('chain', { x: 0, y: 3, z: 0 }, -12, .5, 'world', .15); }, askhand: (s) => { free(s, 'low', 43, .2, 3.6, .2); free(s, 'harp', 50, .2, 3, .16); },
  claw: (s) => { s.at('golem-step', { x: 0, y: 5, z: 4 }, -10, .8); s.at('great-breath', { x: 0, y: 6, z: 7 }, -11, .9, 'world', .3); s.at('clink', { x: 0, y: 1, z: 0 }, -13, .6, 'world', .7); },
  gateup: (s, e) => { s.at('gears', at(e, s), -10, .7); s.at('chain', at(e, s), -9, .8, 'world', .1); s.at('stone-grind', at(e, s), -9, .8, 'world', .1); s.at('thump', at(e, s), -8, .6, 'world', 1.9); Object.values(FAMILY).forEach((f, i) => free(s, 'harp', f[0], 1.4 + i * .16, 3, .2)); }, arm: (s) => s.at('cloth', null, -14, .8),
  letterask: (s) => s.at('page', null, -13, .9), letterturn: (s) => s.at('page', null, -12, 1), letterpick: (s) => { s.at('page', null, -12, 1.1); s.at('chime', null, -16, 1, 'world', .1); },
  // the yard lets its breath go
  party: (s) => { s.at('claps', null, -12); s.at('laughter', null, -17, 1, 'world', 1.6); }, spoketo: (s, e) => s.at('tick', null, -22, .9), sandwich: (s) => { s.at('knock', null, -14, 1.2); s.at('laughter', null, -18, 1.05, 'world', .5); },
  // the dance: each lantern on the ground is the next note of the song
  dancemark: (s, e) => s.at('tick', at(e, s), -17, 1.1), dancestep: (s, e) => { const n = TUNE[(e.n - 1) % TUNE.length]; free(s, 'box', n + 12, .02, 2, .34); free(s, 'harp', n, .02, 2, .24); s.at('cloth', at(e, s), -18, 1.1); },
  alldance: (s, e) => { s.at('claps', at(e, s), -9); s.at('laughter', at(e, s), -15, 1, 'world', .9); }, toss: (s, e) => s.at('whoosh', s.g.s.heroes[e.id], -14, 1.5),
  matchon: (s) => { s.at('chime', null, -12, .9); free(s, 'bell', 67, .15, 2, .2); }, matchwon: (s, e) => { s.at('claps', at(e, s), -10); s.at('laughter', at(e, s), -15, 1, 'world', .8); (e.side === 'kids' ? ['daniel', 'joshua'] : ['vanessa', 'michael']).forEach((id, i) => FAMILY[id].slice(0, 4).forEach((n, j) => free(s, HERO[id], n + DOWN[id], .1 + i * .9 + j * .2, .6, .26))); },
  matchoff: (s) => s.at('snowfall-soft', null, -14, 1), rinkreset: (s, e) => { s.at('skate-stop', at(e, s), -14, .8); s.at('grow', at(e, s), -17, 1.2, 'world', .2); },
  // a hundred lights go up, and the song with them
  lanternsup: (s) => { s.fest.song = 'rise'; },
};
export const festive = (all) => Object.fromEntries(Object.entries(MINE).map(([k, f]) => { const other = all[k]; return [k, (s, e, p, d) => { if (here(s)) f(s, e, p, d); else if (other) other(s, e, p, d); }]; }));
export const YARD_PART = { festivalcart: { open: ['creak', -12, 1] }, sandwichtable: { shared: ['knock', -13, 1.1] } };
export const YARD_TUNES = { festival: { pick: (s) => (s.fest && s.fest.risen ? 'main_theme' : 'ending_festival'), v: -2 } };

// how loud the crickets and the people are, in each part of the evening
const BED = [[5, -60], [4, -14], [3, -7], [4, -9], [4, -6], [-3, 5]], put = (s, i, v) => { const b = s.beds[i], F = s.fest; if (!b || F['bed' + i] === v) return; F['bed' + i] = v; b.g.gain.setTargetAtTime(10 ** ((b.vol + v) / 20), s.mix.now(), .7); };
const NIGHT = /^7\.1e-0[1-6]$/, YARD = /^7\.1(e-07|H)/, MORNING = /^7\.1T/;
export function evening(s, g, dt) {
  if (g.def.id !== '7.1' || !g.s.beat) return; const S = g.s, i = S.beat.i, F = s.fest && s.fest.g === g ? s.fest : (s.fest = { g, breath: 4, t: 0, line: '', guest: 3, i: -1 }), R = Math.random, every = (k, f) => { if ((F[k] -= dt) <= 0) F[k] = f(); };
  const id = S.scene && S.scene.lines ? S.scene.lines[S.scene.n] || '' : S.saying ? S.saying.id : '', len = s.durations[id] || 2; F.t += dt; let fresh = ''; if (id && id !== F.line) { F.line = fresh = id; F.t = 0; } if (F.i !== i) { F.i = i; if (i < 6) F.line = ''; }
  if (i < 6) { put(s, 0, BED[i][0]); put(s, 1, BED[i][1]); put(s, 2, -60); if (i > 0) every('breath', () => { s.at('great-breath', dragon(s), i === 5 ? -20 : -17, .85); return 8 + R() * 3; }); }
  // she says what everybody ought to have asked, and gets a name; the song for the walk back over the yard; one lantern more
  if (fresh === '7.1a-02') free(s, 'low', 38, .2, 7, .13); if (fresh === '7.1a-06') s.at('laughter', { x: 5, y: 2, z: 40 }, -14, 1, 'world', len * .8);
  if (fresh === '7.1b-03') { verse(s, melody('A', 'hers').slice(0, 5), .78, [['box', 12, .1], ['harp', 0, .08]], .4); } if (fresh === '7.1b-04') { F.end = verse(s, B.slice(-5), .84, [['harp', 0, .15], ['box', 12, .13], ['low', -12, .12]], .5); }
  if (/^7\.1c-1/.test(fresh)) { free(s, 'low', 43, .1, 6, .16); TUNE.slice(0, 4).forEach((n, j) => free(s, 'harp', n, len * .75 + j * .34, 3, .22)); s.at('claps', null, -13, 1, 'world', len + .5); }
  if (fresh === '7.1d-04') s.at('bloom', null, -13, .9, 'world', .6); if (fresh === '7.1d-05') s.at('chime', { x: 0, y: 8, z: 88 }, -15, .8, 'world', len * .4);
  if (i === 5) {
    every('guest', () => { const a = R() * 6.28, p = { x: s.mix.at.x + Math.sin(a) * 13, y: 1.6, z: s.mix.at.z + Math.cos(a) * 13 }, q = R(); s.at(q < .4 ? 'laughter' : q < .75 ? 'clink' : 'chick-coo', p, q < .4 ? -21 : -18, .92 + R() * .2); return 5 + R() * 7; });
    // the track goes, the song comes: a verse as a dance, and its end goes up and stays there
    if (F.song === 'rise') { F.song = 'sung'; s.held = 1; s.at('bloom', { x: 0, y: 6, z: 40 }, -8, .7, 'world', .2); s.at('claps', null, -13, 1, 'world', 2.4); F.wait = 4.4 + verse(s, [...A, ...B], 60 / 138, [['harp', 0, .22], ['box', 12, .16], ['flute', 0, .13], ['low', -12, .16]], 2.2, .5); }
    if (F.song === 'sung' && (F.wait -= dt) < 0) { F.song = ''; F.risen = 1; s.held = 0; }
  }
  if (i < 6) return; s.held = 1; if (F.song) F.song = '';
  // the last page. A dark room; the yard once more; the hill
  const L = F.line, bed = NIGHT.test(L) || !L, yard = YARD.test(L), hill = !bed && !yard && !MORNING.test(L); if (s.room) s.room.g.gain.setTargetAtTime(bed || L[3] === 'H' ? .45 : 0, s.mix.now(), .8); put(s, 0, bed ? -10 : yard ? -3 : MORNING.test(L) ? -60 : L === '7.1e-08' ? -3 : 4); put(s, 1, yard ? (L[3] === 'H' ? -60 : 4) : -60); put(s, 2, MORNING.test(L) ? 6 : hill ? 0 : -60);
  if (fresh === '7.1e-01') for (let n = 0; n < 3; n++) s.at('creak', null, -20, 1.1 + n * .1, 'world', .6 + n * 1.3); if (fresh === '7.1e-04') verse(s, melody('A', 'hers').slice(0, 3), .92, [['box', 12, .1]], 1.6); if (fresh === '7.1e-06') { s.at('latch', null, -16, 1.2, 'world', 4.3); free(s, 'box', TUNE[0] + 12, 5.2, 3, .1); }
  if (fresh === '7.1T-01') s.at('bird', { x: 404, y: 5, z: 6 }, -16, 1); if (fresh === '7.1T-02') verse(s, B.slice(0, 5), .95, [['harp', 0, .11]], 1); if (fresh === '7.1T-03') s.at('bird', { x: 396, y: 5, z: 4 }, -18, 1.2, 'world', 2); if (fresh === '7.1H-03') s.at('ward', null, -22, 1.6, 'world', len * .55);
  if (fresh === '7.1e-07') { s.track('ending_festival', { v: -5, fade: 1.2 }); s.at('claps', null, -17, 1, 'world', .6); laugh(s, dragon(s), -11); s.at('laughter', null, -18, 1, 'world', 1.6); }
  if (fresh === '7.1e-08') { s.track(null, { fade: 3 }); F.k = Math.max(.5, Math.min(.95, (len - .6) / beats(B))); verse(s, B, F.k, [['harp', 0, .17], ['box', 12, .12], ['low', -12, .13], ['flute', 0, .07]], .8); }
  if (fresh === '7.1e-10') { TUNE.slice(0, 4).forEach((n, j) => free(s, 'box', n + 12, len + .5 + j * .9, 4, .2)); }
  if (hill) every('breath', () => { s.at('great-breath', null, -21, .8); return 7; });
}
