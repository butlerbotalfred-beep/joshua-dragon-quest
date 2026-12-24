// How the five side adventures sound. Each has one small tune of its own, played by the game from single notes, and it listens to the play:
// the tiptoe stops while somebody is looking, and goes on when the door shuts.
import { melody, TUNE } from './score.js';
const now = (s) => s.mix.now() + .02, note = (s, ins, n, at, len, v) => s.score.note(ins, n, at, len, v, s.score.free), later = (s, ins, n, after, len, v) => note(s, ins, n, now(s) + after, len, v);
const here = (s, id) => s.g && s.g.def.id === id, P = (e, s, up = 0) => ({ x: e.x, y: (e.y ?? s.mix.at.y) + up, z: e.z });

// a wooden rake that is stood against a wall or let go of in the snow
const rest = (s, p, dB, k) => { s.at('knock', p, dB - 4, 1.2 * k); s.at('rake-stroke', p, dB - 6, 1.2, 'world', .05); };

// ---- the tunes. bar(s, g, n) gives the notes of one bar: [beat, instrument, note, beats long, loudness]; tempo in beats a minute
const WALK = [[43, 50, 43, 38], [43, 46, 45, 42], [48, 43, 48, 39], [50, 45, 38, 42]], PLUCK = [[58, 62], [57, 62], [60, 63], [60, 66]], HIGH = [[74, 70], [72, 69], [75, 72], [72, 66]];
// an owl in a hurry: six quick notes to a bar, one chord a bar. Under the tree in G, over the cold Woods in E minor, at the castle in G minor
const HURRY = { tree: [[43, 59, 62, 67], [42, 57, 62, 66], [40, 59, 64, 67], [48, 60, 64, 67]], woods: [[40, 59, 64, 67], [48, 60, 64, 67], [45, 57, 60, 64], [47, 57, 63, 66]], castle: [[43, 58, 62, 67], [39, 58, 63, 67], [48, 60, 63, 67], [38, 57, 62, 66]] };
const AIRS = { tree: [[74, 71, 67, 71], [69, 66, 69, 74], [71, 67, 71, 76], [76, 72, 67, 72]], woods: [[71, 67, 64, 67], [72, 67, 64, 67], [69, 64, 60, 64], [66, 63, 66, 71]], castle: [[70, 67, 62, 67], [70, 67, 63, 67], [72, 67, 63, 67], [69, 66, 62, 66]] };
// twelve small stones going downstairs: three to a beat, always falling, never quite landing
const TUMBLE = [[43, 74, 71, 67, 71, 67, 62], [40, 71, 67, 64, 67, 64, 59], [36, 72, 67, 64, 67, 64, 60], [38, 74, 69, 66, 69, 66, 62]];
const TUNES = {
  s3: {
    beats: 6, tempo: (g) => { const b = g.s.vars.ball, r = b && b.run; return r ? 230 + 8 * Math.min(18, r.sp) : 190 + 5 * (b ? b.n : 0); }, hold: (g) => { const b = g.s.vars.ball; return !!g.s.scene || g.s.beat.i < 1 || g.s.beat.i > 5 || !b || b.lost > 0; },
    bar: (s, g, n) => {
      const b = g.s.vars.ball, T = TUMBLE[n % 4], run = b.run, out = [[0, 'low', T[0], 2.4, .3], [3, 'low', T[0] + (n % 2 ? 7 : 12), 1.4, .18]];
      // every cousin on his back adds a note to the bar
      const say = Math.min(6, 2 + Math.floor(b.n / 2)), order = [0, 3, 2, 5, 1, 4]; for (let j = 0; j < 6; j++) if (order.indexOf(j) < say) out.push([j, 'box', T[j + 1], .9, j % 3 ? .1 : .15]);
      if (run) out.push([0, 'drum', 41, .4, .2], [3, 'drum', 45, .3, .15], [4.5, 'harp', T[1] - 12, 1, .13]); else if (n % 8 > 5) out.push([1.5, 'harp', T[2] - 12, 2, .12]); return out;
    },
  },
  s2: {
    beats: 6, tempo: (g) => { const f = g.s.vars.fly; return f ? 290 + 5 * Math.min(18, f.sp) : 250; }, hold: (g) => !!g.s.scene || g.s.beat.i < 1 || g.s.beat.i > 5,
    bar: (s, g, n) => {
      const f = g.s.vars.fly, i = n % 4; if (!f) return [[0, 'harp', HURRY.tree[i][1], .8, .16], [3, 'harp', HURRY.tree[i][2], .8, .13]]; const C = HURRY[f.id], A = AIRS[f.id][i], c = C[i], up = f.vy > 1 ? 12 : 0;
      const out = [[0, 'low', c[0], 1.4, .3], [3, 'low', c[0] + (i % 2 ? 7 : 12), 1, .2], ...[1, 2, 4, 5].map((b, j) => [b, 'harp', c[1 + (j + n) % 3] + up, 1, .15])];
      if (f.id === 'castle') out.push([0, 'drum', 38, .5, .26]); if (n % 8 > 3) [0, 2, 3, 5].forEach((b, j) => out.push([b, f.id === 'woods' ? 'box' : 'flute', A[j], j % 2 ? .9 : 1.7, f.id === 'castle' ? .1 : .13])); return out;
    },
  },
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
const SONG = (s) => TUNE[(s.side.bell = (s.side.bell ?? -1) + 1) % TUNE.length];
const MINE = {
  s3: {
    // each cousin has a note, one higher than the last
    cousin: (s, e) => { const p = P(e, s), n = [55, 59, 62, 64, 67, 69, 71, 74, 76, 79, 83][(e.n - 1) % 11]; s.at('knock', p, -9, 1.25); s.at('clink', p, -15, .8, 'world', .05); later(s, 'box', n, .04, 1.4, .34); later(s, 'harp', n - 12, .1, 1.8, .2); if (e.n === 4 || e.n === 8) { s.at('stone-grind', p, -14, 1.3, 'world', .1); [43, 50, 55].forEach((m, i) => later(s, 'low', m, .15 + i * .1, 1.6, .26)); } if (e.n === 11) [67, 71, 74, 79].forEach((m, i) => later(s, 'bell', m, .3 + i * .13, 2.6, .13)); },
    cousinmissed: (s, e) => s.at('knock', P(e, s), -20, 1.7),
    ballknock: (s, e) => { const p = P(e, s), k = Math.min(1, e.v / 8), low = 1.35 - .05 * (e.n || 0); s.at('knock', p, -19 + 12 * k, low); if (e.on === 'iron') s.at('clink', p, -20 + 9 * k, .6); if (k > .5) s.at('thump', p, -20 + 8 * k, .8); },
    ballland: (s, e) => { const p = P(e, s), k = Math.min(1, e.v / 12); s.at('thump', p, -17 + 11 * k, 1.1 - .04 * (e.n || 0)); s.at('knock', p, -16 + 7 * k, .9, 'world', .03); }, balllip: (s, e) => s.at('whoosh', P(e, s), -19, 1.2),
    ballgone: (s, e) => { s.at('whoosh', P(e, s), -13, .7); [67, 64, 60, 55].forEach((n, i) => later(s, 'box', n, i * .11, .6, .16)); }, ballback: (s, e) => { s.at('knock', P(e, s), -13, 1.1); later(s, 'harp', 62, .1, 1.6, .2); },
    // the bells of the alley ring the Lantern Song, whichever of them he hits: he has no idea
    bellhit: (s, e) => { const p = P(e, s), n = SONG(s); s.at(e.r > 1 ? 'bigbell' : 'smithbell', p, e.r > 1 ? -19 : -21, e.r > 1 ? 1.3 : 1.6); later(s, 'bell', n - 12, 0, 2.6, .34); later(s, 'box', n, .01, 1.4, .24); },
    jetpush: (s, e) => s.at('steam', P(e, s), -14, 1.2), jetthrow: (s, e) => { s.at('steam', P(e, s), -6, .9); s.at('whoosh', P(e, s), -11, .8, 'world', .08); [55, 62, 67, 74].forEach((n, i) => later(s, 'harp', n, .05 + i * .07, 1.2, .17)); },
    runin: (s) => { s.at('stone-grind', s.g.leader(), -13, 1.4); later(s, 'low', 43, 0, 1.4, .3); }, runout: (s) => { s.at('thump', s.g.leader(), -13, 1); later(s, 'low', 43, .05, 1.8, .26); later(s, 'harp', 67, .1, 2, .2); },
    platedown: (s, e) => { s.at('lever', P(e, s), -9, .8); s.at('gears', P(e, s), -14, 1, 'world', .2); later(s, 'low', 38, .05, 1.2, .3); later(s, 'bell', 62, .2, 2, .12); }, platetoo: (s, e) => s.at('creak', P(e, s), -15, 1.3),
    bridgedown: (s, e) => { s.at('chain', P(e, s), -11, 1); s.at('thump', P(e, s), -7, .7, 'world', .85); s.at('creak', P(e, s), -12, .7, 'world', .3); }, sawtip: (s, e) => { s.at('creak', P(e, s), -12, .9); s.at('thump', P(e, s), -11, .9, 'world', .4); }, sawcreak: (s, e) => s.at('creak', P(e, s), -19, 1.2),
    wallburst: (s, e) => { const p = P(e, s); s.at('rockfall', p, e.big ? -4 : -6, e.big ? .8 : 1, 'sudden'); s.at('thump', p, -6, .6); s.at('crack', p, -10, .8); [43, 50, 55, 62, 67, 71].forEach((n, i) => later(s, i < 3 ? 'low' : 'bell', n, .25 + i * .08, 2.4, i < 3 ? .28 : .12)); },
    wallcrack: (s, e) => { s.at('stonecrack', P(e, s), -8, .9); s.at('thump', P(e, s), -9, .8); }, wallno: (s, e) => { s.at('thump', P(e, s), -14, 1.1); later(s, 'box', 55, .1, .5, .14); later(s, 'box', 54, .24, .7, .12); },
    outside: (s) => { s.at('gust', null, -9, .8); later(s, 'flute', 79, .6, 3.4, .11); later(s, 'flute', 74, 2.2, 3.4, .1); }, inside: (s) => { s.at('rumble', null, -16, 1.1); },
  },
  // the fourth has no music at all: the rake, his feet, and what he thinks of it
  s4: {
    rakedown: (s, e) => { s.at('rake-stroke', P(e, s), -12, 1.15); s.at('knock', P(e, s), -20, 1.5); }, rakeup: (s, e) => s.at('rake-stroke', P(e, s), -17, 1.4),
    crossed: (s, e) => { s.at('rake-stroke', P(e, s), -8, .8); s.at('yeti-huff', P(e, s, 4), -12, 1.1, 'world', .35); }, scuffed: (s, e) => { s.at('snowfall-soft', P(e, s), -10, .9); s.at('yeti-huff', P(e, s, 4), -14, 1.2, 'world', .4); },
    ringdone: (s, e) => { rest(s, P(e, s), -10, 1); s.at('yeti-huff', P(e, s, 4), -15, .8, 'world', .7); }, gardendone: (s, e) => { s.at('yeti-hum', P(e, s, 4), -8, e.kept ? 1.1 : .94 + .03 * e.i, 'world', .9); if (e.kept) s.at('snuffle', P(e, s), -16, 1.3, 'world', 2.4); },
    nextgarden: (s, e) => { const q = s.g.def.rakes.gardens[e.i]; if (q) s.at('stone-grind', { x: q.x, y: q.y, z: q.z - q.r }, -17, 1.5); }, printgone: (s, e) => s.at('yeti-moan', P(e, s, 4), -17, 1.25),
    napstir: (s, e) => { s.at('snuffle', P(e, s), -10, 1.4); s.at('yeti-huff', s.g.leader(), -16, 1.3, 'world', .5); }, napup: (s, e) => { s.at('chick-coo', P(e, s), -7, .7); s.at('yeti-huff', P(e, s), -11, 1.7, 'world', .5); }, napdown: (s, e) => s.at('snuffle', P(e, s), -15, .65),
  },
  s2: {
    owlbeat: (s, e) => s.at('wingbeat', P(e, s), -15 + 3 * (e.heavy || 0), 1.5 + Math.random() * .16 - .3 * (e.heavy || 0)), owlskim: (s, e) => { s.at('leaves-in', P(e, s), -15, 1.3); s.at('feathers', P(e, s), -17, 1.1); },
    owlbump: (s, e) => { s.at(e.on === 'stone' ? 'knock' : e.on === 'soft' ? 'body' : 'branch', P(e, s), -11, 1.1); s.at('owl-short', P(e, s), -9, 1.25, 'world', .12); s.at('feathers', P(e, s), -11, .9); },
    postlamp: (s, e) => { const n = TUNE[(e.n - 1) % TUNE.length]; later(s, 'box', n, 0, 1.6, .34); later(s, 'harp', n - 12, .02, 2, .22); s.at('flame', P(e, s), -14, 1.4); if (e.n === e.of) [67, 71, 74].forEach((m, i) => later(s, 'bell', m, .25 + i * .12, 2.4, .12)); },
    owlland: (s, e) => { s.at('feathers', P(e, s), -9, .9); s.at('knock', P(e, s), -19, 1.7, 'world', .12); s.at('owl-short', P(e, s), -13, 1.15, 'world', .5); },
    sortmove: (s) => s.at('knock', null, -23, 2), sorted: (s, e) => { s.at('page', null, -9, 1.2); s.at('latch', null, -17, 1.5, 'world', .16); [62, 67, 71, 74].slice(0, e.n).forEach((n, i) => later(s, 'harp', n, .08 + i * .07, 1.6, .2)); }, missorted: (s) => { s.at('page', null, -11, .8); s.at('owl-short', null, -11, .85, 'world', .1); },
    mothon: (s, e) => s.at('feathers', P(e, s), -21, 1.9), mothsoff: (s) => { for (let i = 0; i < 3; i++) s.at('feathers', null, -20, 1.7 + i * .15, 'world', i * .11); },
    feathercold: (s, e) => { s.at('clink', P(e, s), -13, 1.5); s.at('ice', P(e, s), -17, 1.3); }, bigbreath: (s, e) => { const p = P(e, s); s.at('great-breath', p, -5, e.in ? .62 : .48); s.at(e.in ? 'leaves-in' : 'leaves-out', null, -13, .8); if (!e.in) s.at('gust', null, -10, .8, 'world', .3); },
  },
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
  // stone rolling on stone, lumpier with every cousin; and at the end the hand, and the breath of somebody the size of a hill
  s3: (s, g, S, dt) => {
    const h = g.leader(), b = g.s.vars.ball, i = g.s.beat.i, v = Math.hypot(h.vx, h.vz), r = b && b.run, sp = r ? r.sp : v; if (!b) return;
    if (!g.s.scene && !b.lost && sp > .4 && (h.on || r)) { S.d = (S.d || 0) + sp * dt; const k = Math.min(1, sp / 12), gap = .55 + .1 * b.n; if (S.d > gap) { S.d = 0; s.at('knock', h, -25 + 7 * k, 1.75 - .07 * b.n + Math.random() * .2); } S.roll = (S.roll || 0) - dt; if (S.roll <= 0) { S.roll = .9; s.at('stone-grind', h, -31 + 10 * k, 1.5 - .04 * b.n); } } else S.roll = 0;
    if (i === 3 || i === 4 && r && r.d < 20) { S.fan = (S.fan || 0) - dt; if (S.fan <= 0) { S.fan = 2.2; s.at('gust', g.def.jets, -21, .7); } } S.fire = (S.fire || 0) - dt; if (S.fire <= 0) { S.fire = 5; s.at(i === 6 ? 'lava' : 'flame', i === 6 ? g.def.shore : null, i === 6 ? -20 : -27, .8); }
    if (i === 6 && g.s.beat.st === 'on') { const t = g.s.beat.t, was = S.t ?? 0; S.t = t; const at = (x) => was < x && t >= x; if (at(1)) s.at('great-breath', g.def.shore, -13, .55); for (let n = 0; n < 11; n++) if (at(4 + n * .62)) { s.at('knock', g.def.shore, -14, 1.5 - n * .04); later(s, 'box', [55, 59, 62, 64, 67, 69, 71, 74, 76, 79, 83][n], 0, 1.6, .22); }
      if (at(12.6)) { s.at('stone-grind', g.def.shore, -11, .7); s.at('golem-in', g.def.shore, -15, .7, 'world', .6); } if (at(15.2)) { s.at('great-breath', g.def.shore, -9, .5); S.end = song(s, melody('A', 'hers').slice(0, 4), .7, [['bell', -12, .14], ['harp', -12, .18], ['low', -24, .12]], .4); } }
    if (S.new && S.line === 's3a-01') { s.at('step-stone', h, -20, 1.5, 'world', .5); s.at('golem-breath', h, -20, 1.8, 'world', 1.2); song(s, melody('A', 'hers').slice(0, 2), .6, [['box', 0, .15]], 3); }
  },
  // the rake in the snow, for as long as it is in it and as fast as it goes. Everything else keeps still
  s4: (s, g, S, dt) => {
    const h = g.leader(), k = g.s.vars.rake || {}, i = g.s.beat.i, t = g.s.beat.t, v = Math.hypot(h.vx, h.vz), N = g.def.nap, B = g.def.brook, was = S.t ?? 0, at = (x) => was < x && t >= x, tread = (list) => { for (const x of list) if (at(x)) { s.at('step-snow', h, -14, .62); s.at('thump', h, -23, .6); } }; S.t = t;
    if (!g.s.scene) {
      S.rake = (S.rake || 0) - dt; if ((k.down || k.flat) && k.sp > .15 && S.rake <= 0) { const f = Math.min(1, k.sp / 3); S.rake = .62; s.at('rake', { x: k.head[0], y: h.y, z: k.head[1] }, k.flat ? -15 : -12 + 8 * f, (k.flat ? .8 : .9) + .22 * f); }
      if (h.on && v > .3) { S.d = (S.d || 0) + v * dt; if (S.d > 1.3) { S.d = 0; const f = Math.min(1, v / 4); s.at('step-snow', h, -14 + 7 * f, .62); s.at('thump', h, -22 + 7 * f, .6); } }
      if (Math.abs(h.z - N.z) < 26 && !(g.s.vars.nap && g.s.vars.nap.up > 0)) { S.nap = (S.nap || 0) - dt; if (S.nap <= 0) { S.nap = 3.1; s.at('snuffle', N, -18, .62 + Math.random() * .06); } }
      if (Math.abs(h.z - B.z) < 24) { S.brook = (S.brook || 0) - dt; if (S.brook <= 0) { S.brook = 1.7; s.at('pour', B, -14, .8); } } S.gust = (S.gust ?? 9) - dt; if (S.gust <= 0) { S.gust = 21 + Math.random() * 12; s.at('gust', null, -20, .7); } return;
    }
    if (g.s.beat.st !== 'on') return; const door = { x: -2, y: 2, z: -14 }, wall = { x: 2.6, y: 2, z: -11 };
    if (i === 0) { if (at(.5)) s.at('gust', null, -15, .8); if (at(4)) s.at('yeti-moan', h, -17, .9); tread([9.2, 10.1, 14, 14.9, 15.8]); if (at(11.6)) { rest(s, wall, -12, .8); s.at('yeti-huff', h, -15, 1, 'world', .5); } if (at(16.8)) s.at('yeti-hum', h, -15, 1); return; }
    if (at(1.6)) s.at('gust', null, -12, .7); if (at(4.4)) s.at('snowslide', null, -25, 1.3); if (at(6.4)) s.at('gust', null, -13, .85); if (at(9.2)) s.at('great-breath', h, -17, 1.1); if (at(12.7)) rest(s, wall, -10, .8); tread([13.6, 14.5, 15.4, 18.8, 19.7, 20.6]);
    if (at(16.3)) s.at('creak', door, -18, .7); if (at(17.2)) { s.at('flame', door, -22, .8); s.at('knock', door, -23, 1.4); } if (at(23)) rest(s, wall, -14, 1.7); if (at(24.4)) s.at('yeti-hum', h, -12, .9); if (at(26.2)) s.at('snuffle', h, -24, .6);
  },
  // rain on feathers, and a moth or two close to one's ears
  s2: (s, g, S, dt) => {
    const f = g.s.vars.fly, h = g.leader(), i = g.s.beat.i; S.rain = (S.rain || 0) - dt; if (S.rain <= 0) { S.rain = 4; s.at('rain', null, i > 1 && i < 6 ? -17 : -23, 1); } if (f && f.load > 1) { S.moth = (S.moth || 0) - dt * f.load; if (S.moth <= 0) { S.moth = 2.4; s.at('feathers', h, -25, 2 + Math.random() * .3); } }
    if (!S.new) return; const L = S.line; if (L === 's2a-01') { s.at('owl', h, -11, 1.05, 'world', .4); s.at('feathers', h, -14, 1, 'world', 1.2); song(s, melody('A', 'hers').slice(0, 4), .55, [['harp', 0, .15]], 2); }
    if (L === 's2b-01') { s.at('latch', h, -12, 1.1, 'world', .1); s.at('creak', h, -16, 1.2, 'world', .2); s.at('owl-short', h, -12, 1.1, 'world', 1); } if (L === 's2b-02') song(s, melody('A', 'hers').slice(4), .66, [['box', 0, .14]], .5);
    if (L === 's2b-03') s.at('page', h, -13, 1, 'world', 1.6); if (L === 's2b-04') { s.at('great-breath', { x: h.x, y: h.y, z: h.z }, -10, .6, 'world', .1); s.at('page', h, -13, 1.2, 'world', 6.3); s.at('feathers', h, -15, 1, 'world', 6.9); s.at('knock', h, -19, 1.5, 'world', 7.6); }
    if (L === 's2b-05') { S.end = song(s, melody('B', 'hers').slice(4), .66, [['harp', 0, .2], ['box', 0, .1], ['low', -24, .1]], 1.6); s.at('great-breath', h, -13, .7, 'world', 3); }
  },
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
export const SIDE_PLAN = { s1: { track: null, fight: null, beds: ['woods-night'], echo: 'woods', score: ['harp'], owls: .5, quiet: 1 }, s2: { track: null, fight: null, beds: ['wind', 'woods-night'], echo: 'none', score: ['harp'], owls: .4, quiet: 1 }, s3: { track: null, fight: null, beds: ['deep', 'forge'], echo: 'cavern', score: ['box'], owls: 0, quiet: 1 }, s4: { track: null, fight: null, beds: ['high'], echo: 'none', score: ['box'], owls: 0, quiet: 1 } };
