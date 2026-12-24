// How the five side adventures sound. Each has one small tune of its own, played by the game from single notes, and it listens to the play:
// the tiptoe stops while somebody is looking, and goes on when the door shuts.
import { melody } from './score.js';
const now = (s) => s.mix.now() + .02, note = (s, ins, n, at, len, v) => s.score.note(ins, n, at, len, v, s.score.free), later = (s, ins, n, after, len, v) => note(s, ins, n, now(s) + after, len, v);
const here = (s, id) => s.g && s.g.def.id === id, P = (e, s, up = 0) => ({ x: e.x, y: (e.y ?? s.mix.at.y) + up, z: e.z });

// ---- the tunes. bar(s, g, n) gives the notes of one bar: [beat, instrument, note, beats long, loudness]; tempo in beats a minute
const WALK = [[43, 50, 43, 38], [43, 46, 45, 42], [48, 43, 48, 39], [50, 45, 38, 42]], PLUCK = [[58, 62], [57, 62], [60, 63], [60, 66]], HIGH = [[74, 70], [72, 69], [75, 72], [72, 66]];
const TUNES = {
  s1: {
    // a very large person on the ends of his toes
    tempo: (g) => (g.s.vars.run ? 168 + g.s.vars.run.n * 6 : g.s.vars.weir ? 84 : 104),
    hold: (g) => { const v = g.s.vars, q = v.door, k = v.gaze; return !!g.s.scene || g.s.beat.i > 5 || g.s.beat.st !== 'on' && g.s.beat.i < 1 || q && q.st === 'look' && g.s.beat.i < 3 || k && k.st !== 'book' && g.s.beat.i === 5 || v.as && v.ranall && !v.hayed; },
    bar: (s, g, n) => {
      const i = n % 4, run = g.s.vars.run, out = WALK[i].map((m, b) => [b, 'low', m, .22, .3]); PLUCK[i].forEach((m, k) => out.push([k * 2 + .5, 'harp', m, .5, .2], [k * 2 + 1.5, 'harp', m + 4 - (i === 1 ? 1 : 0), .5, .16]));
      if (n % 8 > 3) HIGH[i].forEach((m, k) => out.push([k * 2 + (k ? .75 : 0), 'box', m, 1, .13])); if (run) [0, 1, 2, 3].forEach((b) => out.push([b, 'drum', 45, .3, .3], [b + .5, 'harp', PLUCK[i][b % 2] + 12, .4, .16])); return out;
    },
  },
};
function tune(s, g) {
  const T = TUNES[g.def.id], S = s.side; if (!T || !s.mix.ctx) return; const t = s.mix.now(), held = T.hold(g); if (held) { S.next = 0; S.quiet = t; return; } if (!S.next) { if (t - (S.quiet || 0) < .9) return; S.next = t + .1; }
  while (S.next < t + .3) { const B = 60 / T.tempo(g); for (const [b, ins, n, len, v] of T.bar(s, g, S.n)) note(s, ins, n, S.next + b * B + Math.random() * .012, len * B, v * (.86 + Math.random() * .25)); S.next += (T.beats || 4) * B; S.n++; }
}
// the Lantern Song on two instruments, for the last page of a small story
function song(s, bars, k, voices, after = .3) { let t = after; for (const b of bars) for (const [n, d] of b) { for (const [ins, up, v] of voices) later(s, ins, n + up, t, d * k * 1.7, v); t += d * k; } return t; }

// ---- what happens in them
const DOOR = { hide: () => {}, look: (s, e) => { s.at('latch', e, -9, .9); s.at('creak', e, -9, 1.15, 'world', .12); }, pause: (s, e) => { s.at('creak', e, -12, 1.3); s.at('knock', e, -11, .8, 'world', .5); }, done: (s, e) => { s.at('creak', e, -12, 1.25); s.at('knock', e, -10, .75, 'world', .45); s.at('latch', e, -13, 1.1, 'world', .7); later(s, 'harp', 67, 1, 2, .2); later(s, 'harp', 74, 1.18, 2, .16); } };
const MINE = {
  s1: {
    door: (s, e) => { if (DOOR[e.st]) DOOR[e.st](s, P(e, s, 1.5)); if (e.id === 'dog' && e.st === 'look') { s.at('pup', P(e, s, 1), -8, 1, 'world', .9); s.at('howl', P(e, s, 1), -13, 1.35, 'world', 2.1); } },
    woken: (s, e) => { s.at('knock', P(e, s, 2), -10, .9); s.at('creak', P(e, s, 2), -12, 1, 'world', .3); later(s, 'low', 37, 0, .5, .4); },
    noticed: (s, e) => { s.at('great-breath', P(e, s, 3), -10, 1.3); [55, 54, 53].forEach((n, i) => later(s, 'low', n - 12, .1 + i * .28, .26, .34)); },
    potdown: (s, e) => { if (e.how === 'soft') { s.at('thump', P(e, s), -21, 1.7); later(s, 'harp', 62, .05, 2, .24); later(s, 'harp', 67, .2, 2, .24); } else if (e.how === 'clink') { s.at('clink', P(e, s), -5, .8, 'sudden'); s.at('clink', P(e, s), -14, .7, 'world', .16); } else s.at('thump', P(e, s), -6, 1.1, 'sudden'); },
    bell: (s, e) => { const p = P(e, s, 1); s.at('chime', p, -8, 1.5); s.at('chime', p, -13, 1.42, 'world', .2); const r = s.g.s.vars.run; if (r) later(s, 'bell', [62, 64, 66, 67, 69, 74][(r.n - 1) % 6], 0, 1.5, .24); },
    beas: (s, e) => { if (!e.as) return s.at('leaves-out', P(e, s), -20, .8); s.at('thump', P(e, s), -15, .7); s.at('great-breath', P(e, s, 2), -16, .75, 'world', .25); later(s, 'low', { hill: 43, hay: 46, church: 55 }[e.as], .1, .3, .3); if (e.as === 'church') { later(s, 'bell', 55, .3, 3, .2); } },
    bun: (s, e) => { s.at('snuffle', P(e, s, 1), -9, .7); s.at('great-breath', P(e, s, 2), -13, 1.2, 'world', .7); [62, 67, 71].forEach((n, i) => later(s, 'harp', n, .4 + i * .14, 2, .24)); },
    weirstone: (s, e) => { s.at('stone-grind', P(e, s), -22, 1.3); later(s, 'box', [62, 66, 67, 71, 74][e.n % 5], 0, 2, .2); },
    potsfall: (s, e) => { s.at('plunge', P(e, s), -6, 1.1, 'sudden'); s.at('splash', P(e, s), -9, .9, 'world', .15); s.at('splash', P(e, s), -11, 1.1, 'world', .35); s.at('bear-huff', P(e, s, 3), -11, .9, 'world', .9); }, potsback: (s, e) => s.at('clink', P(e, s, 2), -15, .8),
    potthrown: (s, e) => { s.at('whoosh', P(e, s), -16, 1.4); s.at('thump', { x: e.to[0], y: e.to[1], z: e.to[2] }, -14, 1.6, 'world', .45); }, pottoo: (s, e) => s.at('wrong', P(e, s), -22), barrowback: (s, e) => { s.at('cart-clack', P(e, s), -11, .7); s.at('bear-huff', P(e, s, 2), -12, 1.1, 'world', .3); },
    rowquiet: (s) => { for (let i = 0; i < 4; i++) s.at('knock', { x: i % 2 ? 6 : -6, y: 0, z: 170 + i * 12 }, -14, .8 + i * .05, 'world', i * .17); s.at('great-breath', null, -12, .8, 'world', .9); },
    king: (s, e) => { const p = P(e, s); if (e.st === 'stir') { s.at('page', p, -9, .8); s.at('creak', p, -15, .8, 'world', .2); later(s, 'low', 42, .1, .8, .24); } else if (e.st === 'out') s.at('latch', p, -9, .8); else s.at('page', p, -13, 1); },
    fencedown: (s, e) => { s.at('crack', P(e, s), -7, 1.2, 'sudden'); s.at('body', P(e, s), -9, 1.1, 'world', .1); s.at('clink', P(e, s), -14, .6, 'world', .4); s.at('knock', P(e, s), -13, 1.2, 'world', .8); },
  },
};
export function sided(all) {
  const names = new Set(Object.values(MINE).flatMap((o) => Object.keys(o))); return Object.fromEntries([...names].map((k) => { const other = all[k]; return [k, (s, e, p, d) => { const mine = MINE[s.g.def.id]; if (mine && mine[k]) mine[k](s, e, p, d); else if (other) other(s, e, p, d); }]; }));
}

// ---- what goes on all the time
const STEP = {
  // his feet are as wide as a door: heavy, however softly they come down
  s1: (s, g, S, dt) => {
    const h = g.leader(), v = Math.hypot(h.vx, h.vz), w = g.s.vars, r = w.run, line = S.line; if (h.on && v > .3 && !g.s.scene) { S.d = (S.d || 0) + v * dt; if (S.d > (v > 3 ? 2.1 : 1.35)) { S.d = 0; const hard = Math.min(1, v / 5); s.at('thump', h, -22 + 11 * hard, .62); s.at('step-' + (w.weir ? 'water' : h.surf === 'gravel' ? 'stone' : 'grass'), h, -15 + 9 * hard, .6); if (r) s.at('cart-clack', h, -15, 1.3 + Math.random() * .1); } }
    if (w.as && !g.s.scene) { S.breath = (S.breath || 0) - dt; if (S.breath <= 0) { S.breath = 3.4; s.at('great-breath', h, -19, .7); } } else S.breath = 1;
    if (line === 's1b-01' && S.new) S.end = song(s, melody('A', 'hers'), .62, [['harp', 0, .22], ['low', -12, .1]], .6); if (line === 's1b-02' && S.new) { s.at('great-breath', h, -12, .75, 'world', 1.2); s.at('snuffle', h, -15, .7, 'world', .3); s.at('laughter', { x: -10, y: 2, z: -11 }, -17, 1.05, 'world', 3.6); }
  },
};
export function aside(s, g, dt) {
  if (!STEP[g.def.id] || !g.s.beat) return; const S = s.side && s.side.g === g ? s.side : (s.side = { g, n: 0, line: '' }), id = g.s.scene && g.s.scene.lines ? g.s.scene.lines[g.s.scene.n] || '' : g.s.saying ? g.s.saying.id : ''; S.new = id !== S.line; S.line = id; tune(s, g); STEP[g.def.id](s, g, S, dt);
}
export const SIDE_PLAN = { s1: { track: null, fight: null, beds: ['woods-night'], echo: 'woods', score: ['harp'], owls: .5, quiet: 1 } };
