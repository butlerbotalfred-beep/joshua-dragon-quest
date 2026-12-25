// The first minute, heard: rain before there is a picture, somebody running in it, four small notes for four that are there,
// and nothing at all for the fifth. Then a fire, a long time afterwards, and the song's first line in a music box.
import { TUNE } from './score.js';
const now = (s) => s.mix.now() + .02, free = (s, ins, n, after, len, v) => s.score.note(ins, n, now(s) + after, len, v, s.score.free);
const FOUR = [.12, 1.35, 2.6, 3.85], NOTE = [67, 71, 74, 79];        // the moments of the four numbers, and what each of them rings
const thunder = (s, v, after, rate = 1) => { s.at('thunder', null, v, rate, 'world', after); s.at('rumble', null, v - 6, .7, 'world', after + .5); };
// what happens, and how many seconds after the scene has begun (before the first word) or after a line has
const CUES = {
  '': [[2.6, (s) => thunder(s, -15, .3, .8)], [4.6, (s) => thunder(s, -12, .7, .9)], [7.9, (s) => thunder(s, -11, .1)], [0, (s) => s.at('gust', null, -20, .7)], [6, (s) => s.at('gust', null, -13, .9)]],
  '0a-01': [[2.3, (s) => { NOTE.forEach((n, i) => free(s, 'box', n + 12, .1 + i * .16, 2.4, .07)); s.at('cloth', null, -20); }], [6.2, (s) => { s.at('body', null, -19, .8); s.at('step-leaves', null, -14, .7); s.at('cloth', null, -16, .8, 'world', .1); }], [6.9, (s) => s.at('clink', null, -20, .7)], [8.4, (s) => s.at('great-breath', null, -28, 1.7)]],
  '0a-02': [...FOUR.map((t, i) => [t + .3, (s) => { free(s, 'box', NOTE[i], .05, 3, .2); free(s, 'harp', NOTE[i] - 12, .05, 3, .1); s.at('step-leaves', null, -22, 1.4, 'world', .1); }]), [6.1, (s) => s.at('cloth', null, -13, .75)], [7.2, (s) => s.at('cloth', null, -20, .6)]],
  '0a-03': [[1.7, (s) => thunder(s, -8, .35, .7)], [3.8, (s) => s.at('gust', null, -12, .8)], [4.95, (s) => { s.at('stonecrack', null, -8, .7, 'sudden'); s.at('rumble', null, -8, .7, 'sudden', .1); }], [5.6, (s) => { s.at('rockfall', null, -6, .8, 'sudden'); s.at('rockfall', null, -9, .6, 'sudden', .5); s.at('thump', null, -7, .5, 'sudden', .7); }], [6.7, (s) => { s.at('clink', null, -10, .6, 'sudden'); s.at('clink', null, -14, .8, 'world', .4); s.at('clink', null, -18, .7, 'world', .8); }], [9.4, (s) => s.at('flame', null, -19, .7)], [10.6, (s) => s.at('quench', null, -21, 1.3)]],
  '0a-04': [[6.2, (s) => { TUNE.slice(0, 4).forEach((n, i) => free(s, 'box', n + 12, i * .62, 4, .16)); free(s, 'low', 43, 0, 6, .12); free(s, 'harp', 55, 0, 5, .1); }], [8.2, (s) => NOTE.forEach((n, i) => free(s, 'box', n + 12, .5 + i * .28, 3.4, .09))]],
};
const RUN = { '': [6.2, 9.4], '0a-01': [0, 4.8], '0a-03': [6.2, 8.3] };       // from when to when he can be heard running on stone
export function opening(s, g, dt) {
  const c = g.s.scene, on = g.def.id === '0' && c && c.id === '0a'; if (!on) { if (s.film0) { const F = s.film0; s.film0 = null; F.storm && F.storm.stop(); F.fire && F.fire.stop(); s.held = 0; for (const b of s.beds) if (b.name === 'woods-air') b.g.gain.setTargetAtTime(10 ** (b.vol / 20), s.mix.now(), 1.2); } return; }
  const F = s.film0 || (s.film0 = { storm: s.mix.bed('storm'), fire: s.mix.bed('campfire'), id: null, t: 0, n: 0, foot: 0 }), id = c.lines[c.n] || ''; s.held = 1; if (F.id !== id) { F.id = id; F.t = 0; F.n = 0; F.done = new Set(); } const was = F.t; F.t = id ? c.t - c.at[c.n] : c.t; const dark = id === '0a-04', inside = id === '0a-02' || id === '0a-03' && F.t < 2.2;
  const set = (b, v, tau) => { if (b && b.want !== v) { b.want = v; b.g.gain.setTargetAtTime(v <= -60 ? 0 : 10 ** (v / 20), s.mix.now(), tau); } }; set(F.storm, dark ? -60 : inside ? -17 : -9, dark ? .25 : .3); if (F.storm) F.storm.f.frequency.setTargetAtTime(inside ? 1500 : 16000, s.mix.now(), .2); set(F.fire, dark ? -10 : -60, .9); for (const b of s.beds) if (b.name === 'woods-air' && !b.off0) { b.off0 = 1; b.g.gain.setTargetAtTime(0, s.mix.now(), .05); }
  (CUES[id] || []).forEach(([t, f], i) => { if (F.t >= t && was <= t + .2 && !F.done.has(i)) { F.done.add(i); f(s); } });
  const R = RUN[id]; if (R && F.t > R[0] && F.t < R[1] && (F.foot -= dt) <= 0) { F.foot = .3; F.n++; s.at('step-stone', null, -15 - (F.n % 2) * 2, .86 + .06 * (F.n % 3)); if (F.n % 2) s.at('step-water', null, -21, 1.1, 'world', .02); }
}
