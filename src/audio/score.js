// The small score: one instrument, close by, played by the game from single recorded notes. Everything grows out of the Lantern Song.
import { lanternSong as SONG } from '../../data/all.js';
const N = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
export const midi = (n) => N[n[0]] + (n[1] === '#' ? 1 : 0) + 12 * (+n.slice(-1) + 1);
const TRIAD = { G: [43, 50, 55, 59, 62, 67, 71], D: [38, 50, 54, 57, 62, 66, 69], Em: [40, 52, 55, 59, 64, 67, 71], C: [36, 48, 55, 60, 64, 67, 72], Am: [45, 52, 57, 60, 64, 69, 72], '-': [43, 50, 55, 59, 62, 67, 71] };
export const melody = (part = 'A', ending = null) => { const bars = SONG['part' + part].map((b) => b.map(([n, d]) => [midi(n), d])); if (ending) bars[bars.length - 1] = SONG.endings[ending].notes.map(([n, d]) => [midi(n), d]); return bars; };
const CH = [...SONG.chordsA.slice(1), ...SONG.chordsB.slice(1)];
// the family's tune, one line for each of them
export const FAMILY = Object.fromEntries(['joshua', 'daniel', 'vanessa', 'michael'].map((id) => [id, SONG.family[id].map(midi)]));
export const TUNE = [...melody('A'), ...melody('B')].flat().map(([n]) => n);
export class Score {
  constructor(mix) { this.m = mix; this.level = 0; this.want = 0; this.bar = 0; this.next = 0; this.tempo = 84; this.with = ['harp']; this.drum = 0; this.tune = 0; }
  open() { if (this.out || !this.m.ctx) return; const c = this.m.ctx; this.out = c.createGain(); this.out.gain.value = 0; this.out.connect(this.m.b.music); this.wet = c.createGain(); this.wet.gain.value = .5; this.out.connect(this.wet); this.wet.connect(this.m.echoIn); this.free = c.createGain(); this.free.connect(this.m.b.music); this.free.connect(this.wet); }
  // one note. A held one is a loop with a bow's beginning and end; a struck one rings out by itself.
  note(ins, n, at, len = 1, v = .5, out = this.out) {
    const c = this.m.ctx, q = this.m.bufs.get('note/' + ins), I = this.m.list.note[ins]; if (!c || !q || !q.b || !I) return; const s = c.createBufferSource(), g = c.createGain(); s.buffer = q.b; s.playbackRate.value = 2 ** ((n - I.n) / 12 + (Math.random() - .5) * .0008); if (!I.n) s.playbackRate.value = 1; let end = at + len;
    if (I.loop) { s.loop = true; s.loopStart = .05; s.loopEnd = .05 + I.loop; g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(v, at + Math.min(.35, len * .3)); g.gain.setValueAtTime(v, Math.max(at + .36, end - .3)); g.gain.linearRampToValueAtTime(0, end + .5); end += .55; } else { g.gain.setValueAtTime(v, at); g.gain.setTargetAtTime(0, at + Math.max(.25, len), .45); end = at + len + 3; }
    s.connect(g); g.connect(out); s.start(at); s.stop(end); if (this.m.log) this.m.log.push(['note:' + ins, n]);
  }
  // how much there is of it: 0 nothing, 1 a note now and then, 2 the figure, 3 the figure and the tune
  set(level, o = {}) { if (o.with) this.with = o.with; if (o.tempo) this.tempo = o.tempo; const key = level + ':' + (o.loud || .5); if (key !== this.key) { this.key = key; this.want = level; if (this.out) this.out.gain.setTargetAtTime(level ? o.loud || .5 : 0, this.m.now(), level ? .5 : .9); } }
  update() {
    const c = this.m.ctx; if (!c || !this.out) return; const t = c.currentTime, B = 60 / this.tempo; if (this.next < t) this.next = t + .1; if (!this.want && !this.drum) { this.bar = 0; return; }
    while (this.next < t + .35) { this.play(this.next, B); this.next += 3 * B; this.bar++; }
  }
  play(at, B) {
    const L = this.want, i = this.bar % CH.length, ch = CH[i].split(' '), T = TRIAD[ch[0]], r = Math.random, late = () => at + r() * .018, lead = this.with[0], held = this.with.includes('low'), hum = (v) => v * (.82 + r() * .3);
    if (this.drum) { this.note('drum', 43.35, at, 1, hum(.5 * this.drum)); this.note('drum', 45, at + 1.5 * B, .5, hum(.22 * this.drum)); if (this.drum > .8) this.note('drum', 43.35, at + 2.5 * B, .5, hum(.3)); } if (!L) return;
    if (held && (L > 1 || i % 2 === 0)) this.note('low', T[0] + 12, at, 3 * B * (L > 1 ? 1 : 2) - .1, hum(.16)); if (L === 1) { if (r() < .7) this.note(lead, T[2 + Math.floor(r() * 3)], late(), 2, hum(.3)); if (r() < .3) this.note(lead, T[3 + Math.floor(r() * 3)], at + (1 + Math.floor(r() * 2)) * B, 1.5, hum(.22)); return; }
    const fig = [[1, 3, 4], [2, 4, 3], [1, 4, 5], [2, 3, 5]][(i + (this.bar >> 4)) % 4]; fig.forEach((q, k) => { const U = TRIAD[ch[Math.min(ch.length - 1, k > 1 ? 1 : 0)]]; this.note(lead, U[q], at + k * B + r() * .018, 1.6, hum(k ? .2 : .32)); if (r() < .35) this.note(lead, U[Math.min(6, q + 1)], at + (k + .5) * B, .9, hum(.12)); });
    if (L > 2 && this.with[1] !== 'box' && this.with.includes('box') && i % 2) this.note('box', T[5] + 12, at + 2 * B, 2, hum(.16));
    if (L > 2 && this.with[1] && this.with[1] !== 'low') { const M = [...melody('A').slice(1), ...melody('B').slice(1)][i] || []; let b = 0; for (const [n, d] of M) { this.note(this.with[1] || lead, n, at + b * B + r() * .02, d * B, hum(.24)); b += d; } }
  }
  // the family's own four notes, for a Together Move; and the next note of the song, for a berry or a lantern
  family(at = this.m.now() + .02) { if (!this.m.ctx || !this.free) return; const F = SONG.family, B = .2; [['harp', F.joshua, B, .32], ['harp', F.daniel, B * 2, .24], ['box', F.vanessa.map((n) => n), B * 1.34, .2], ['low', F.michael.slice(0, 2), B * 2, .26]].forEach(([ins, L, d, v]) => L.forEach((n, i) => this.note(ins, midi(n) + (ins === 'box' ? 12 : 0), at + i * d, ins === 'low' ? d * 1.6 : d * 2, v, this.free))); this.note('box', 79, at + 4 * B, 2, .22, this.free); this.note('drum', 43.35, at + 4 * B, 1, .5, this.free); }
  one(i, ins = 'box', v = .42) { if (this.m.ctx && this.free) this.note(ins, TUNE[i % TUNE.length] + 12, this.m.now() + .01, 2, v, this.free); }
}
