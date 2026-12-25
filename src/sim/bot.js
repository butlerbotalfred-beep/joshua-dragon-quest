// People made of rules, for testing. They press the same buttons as a person and see only what is on the screen.
// A bot that finishes proves that a chapter can be finished. It does not prove that it is fun, clear or the right length.
import { maker } from '../core/rng.js';
import { dist, yawTo } from '../core/math.js';
import { blank, giftKeys } from './botkeys.js';
import { giftOf } from './tune.js';
import { clearOf } from './boss.js';
import { groundAt } from './world.js';
export const BOTS = {
  child:  { react: .65, miss: .30, wait: 6, wander: .15, gifts: 2, swap: false, dodge: .15, pace: .78 },
  family: { react: .40, miss: .12, wait: 3, wander: 0, gifts: 9, swap: true, dodge: .5, pace: .92, explore: true },
  teen:   { react: .24, miss: .04, wait: 1.2, wander: 0, gifts: 9, swap: true, dodge: .85, pace: 1, together: true },
  masher: { react: .3, miss: .1, wait: 3, wander: 0, gifts: 0, swap: false, dodge: 0, pace: 1 },
  single: { react: .3, miss: .08, wait: 2, wander: 0, gifts: 9, swap: false, dodge: .6, pace: 1 },
  simple: { react: .4, miss: .12, wait: 2, wander: 0, gifts: 2, swap: false, dodge: 0, pace: .92, two: true },   // a stick, X and A, and nothing else
  helper: { react: .45, miss: .06, wait: .5, wander: 0, gifts: 9, swap: false, dodge: .5, pace: .92 },   // the family, using the hands of somebody who holds X
  nuisance: { react: .1, miss: .5, wait: 0, wander: 1, gifts: 9, swap: true, dodge: .5, pace: 1, mad: true },
};
// nobody walks off a ledge on purpose: where the straight way goes over an edge and does not come back within a jump, turn until the ground goes on
function brink(g, h, x, z, d) { const deep = (a, b, e) => h.y - groundAt(g.world, g.s, h.x + a * e, h.z + b * e, h.y + 1.1).y > 2.6, bad = (a, b) => deep(a, b, .9) && (d < 1.2 || [1.8, 2.6, 3.4, 4.2].every((e) => e > d + .5 || deep(a, b, e))); if (d < .9 || !bad(x, z)) return null; for (const t of [.35, -.35, .7, -.7, 1.05, -1.05, 1.4, -1.4, 1.8, -1.8]) { const c = Math.cos(t), q = Math.sin(t), a = x * c + z * q, b = z * c - x * q; if (!deep(a, b, .9) && !deep(a, b, 1.5)) return [a, b]; } return null; }
const nearFoe = (g, h) => g.s.foes.some((f) => !f.gone && !f.hidden && dist(f, h) < 6);
const KEEPS = ['o', 'kind', 'r', 'p', 't', 'dt', 'seen', 'known', 'next', 'press', 'log', 'wait', 'idle', 'step', 'gaveUp', 'wAt', 'skips', 'likes'];
export class Bot {
  constructor(kind, seed = 1, player = 0) { this.o = BOTS[kind]; this.kind = kind === 'simple' ? 'child' : kind; this.r = maker(seed * 7919 + kind.length * 31 + player); this.p = player; this.t = 0; this.next = 0; this.press = null; this.log = []; this.wait = this.o.wait; this.idle = 0; this.step = null; }
  think(g) {
    const inp = this.o.two ? this.two(g, this.decide(g)) : this.decide(g), s = g.s; if (inp.pick && s.players.length > 1) { const o = s.players.find((q, i) => i !== this.p && q.hero === inp.pick); if (o) { inp.pick = undefined; const h = s.heroes[s.players[this.p].hero], q = s.heroes[o.hero], b = g.def.beats[s.beat.i]; if (dist(h, q) > 3 && !(b && b.stay && b.stay(g, h))) this.go(g, h, q.x, q.z, inp, 1); } } return inp;   // that one belongs to the other person: go along and keep near
  }
  // whoever has only a stick and two buttons holds X wherever more is needed
  two(g, w) {
    const s = g.s, i = blank(); if (s.scene && s.scene.lock) return Object.assign(i, { skip: w.skip, next: w.next, choose: w.choose });
    const near = nearFoe(g, s.heroes[s.players[this.p].hero]), b = g.def.beats[s.beat.i], n = s.beat.i * 100 + (b.steps ? b.steps.filter((q) => q.done(g)).length : 0); if (n !== this.got) { this.got = n; this.gotT = this.t; this.need = 0; }
    if (w.pick || ['y', 'b', 'rb', 'lb', 'rt', 'lt'].some((k) => w[k])) this.need = this.t + 6; if (this.t < this.need || b.steps && s.beat.st === 'on' && (this.t - this.gotT) % 40 > 25) { if (g.fighting() && near) return Object.assign(i, { mx: w.mx, mz: w.mz, a: w.a, x: w.x || w.y }); i.x = 1; return i; }
    return Object.assign(i, { mx: w.mx, mz: w.mz, a: w.a, x: w.x });
  }
  decide(g) {
    const s = g.s, inp = blank(), n = Math.max(1, Math.min(6, Math.round((s.t - (this.seen ?? s.t)) * 60))), dt = this.dt = n / 60; this.seen = s.t; this.t += dt;   // asked once for two steps, by a page that draws thirty times a second, its clock goes on by two
    if (s.over) return inp; const h = s.heroes[s.players[this.p].hero]; if (this.o.mad) return this.mad(g, h, inp);
    if (s.scene && s.scene.lock) { inp.skip = this.skips ? 1 : 0; const q = s.scene.pend, many = q && q.opts.length > 2; if (many) { const n = (this.likes ?? this.o.gifts + this.p) % q.opts.length, u = (q.t - 1.2) / .4; inp.choose = u > 0 && u < n && u % 1 < .5 ? 1 : 0; inp.next = u > n + .5 ? 1 : 0; } else if (q && q.t > 1.5) { inp.choose = (s.scene.pend.i + this.p + this.o.gifts) % 2 ? 1 : -1; inp.next = s.scene.pend.t > 2.5 ? 1 : 0; } return inp; }
    if (this.press) { const q = this.press; q.t -= dt; if (q.t > 0) { if (q.b) inp[q.b] = 1; if (q.face !== undefined && q.t > q.len - .05) { inp.mx = Math.sin(q.face) * .16; inp.mz = Math.cos(q.face) * .16; } if (q.go) { inp.mx = q.go[0]; inp.mz = q.go[1]; } return inp; } this.press = null; }
    if (this.again(g, inp)) return inp;
    if (s.needs && s.t - s.needs.t < 12 && h.id !== s.needs.id && !this.p && !g.isPlayer(s.needs.id)) { inp.pick = s.needs.id; return inp; }   // the game has just said who can do this
    if (this.idle > 0) { this.idle -= dt; return inp; }
    if (this.want && this.t > this.want.until) { (this.gaveUp = this.gaveUp || []).push(this.want.id); this.want = null; }
    const up = g.def.way && (!g.fighting() || g.def.wayBack && g.def.wayBack(h)) && !s.scene && !this.want && g.def.way(g, h); if (typeof up === 'function') { up(g, h, inp, this); return inp; } if (up) { this.go(g, h, up.x, up.z, inp, .05); return inp; }   // back up to where the family is, for somebody who has come down
    const c = g.heroes.filter((o) => o.caught && !o.taken && dist(o, h) < 9 && Math.abs(o.y - h.y) < 2.5).sort((a, b) => dist(a, h) - dist(b, h))[0]; if (c && !h.caught) { if (dist(c, h) < 1.9) inp.rb = 1; else this.go(g, h, c.x, c.z, inp); return inp; }
    if (g.fighting()) { if (!s.boss) this.wait = this.o.wait; const b = g.def.beats[s.beat.i]; if (b.bot) { const r = b.bot(g, h, inp, this); if (r) return inp; } if (s.boss) { const w = clearOf(g, h, this.kind === 'child' ? .5 : .75); if (w && this.r() < this.o.dodge + .4) { inp.mx = w[0]; inp.mz = w[1]; if (s.boss.wind - s.boss.t < .22 && !this.press) this.hit('b', .06); return inp; } if (b.steps && !s.foes.some((f) => !f.gone && !f.hidden && dist(f, h) < 4.5 && Math.abs(f.y - h.y) < 3)) return this.solve(g, h, b, inp); } return this.fight(g, h, inp); }
    const b = g.def.beats[s.beat.i]; if (s.beat.st === 'on') { if (b.bot && b.bot(g, h, inp, this)) return inp; if (b.k === 'gate' || b.k === 'puzzle') return this.solve(g, h, b, inp); if (b.k === 'set' && !b.free) return inp; }
    return this.walk(g, h, b, inp);
  }
  // a minute at a puzzle without getting anywhere: call everybody together, forget what was planned, and begin again
  again(g, inp) {
    const s = g.s, b = g.def.beats[s.beat.i]; if (s.beat.st !== 'on' || b.k !== 'puzzle' || g.fighting()) { this.same = null; return false; }
    const n = b.steps.filter((q) => q.done(g)).length; if (!this.same || this.same.i !== s.beat.i || n > this.same.n) { this.same = { i: s.beat.i, n, t: this.t }; return false; }
    const over = this.t - this.same.t - 60; if (over < 0) return false;
    if (over < 4 && !this.p && g.heroes.some((h) => h.ai.asked)) { inp.lt = over % .4 < .1 ? 1 : 0; return true; }
    for (const k of Object.keys(this)) if (!KEEPS.includes(k)) delete this[k]; this.same = { i: s.beat.i, n, t: this.t }; this.wait = this.o.wait; this.back = this.t + 25; return false;
  }
  hit(b, len = .07, face) { this.press = { b, t: len, len, face }; }
  go(g, h, x, z, inp, near = .35) { const dx = x - h.x, dz = z - h.z, d = Math.hypot(dx, dz); if (d < near) return true; const k = Math.min(1, d) * this.o.pace; inp.mx = dx / d * k; inp.mz = dz / d * k; const w = h.on && !this.press && brink(g, h, dx / d, dz / d, d); if (w) { inp.mx = w[0] * this.o.pace; inp.mz = w[1] * this.o.pace; } const L = this.was || (this.was = { x: h.x, z: h.z, v: 9 }); L.v += (Math.hypot(h.x - L.x, h.z - L.z) / (this.dt || 1 / 60) - L.v) * .2; L.x = h.x; L.z = h.z; const sp = Math.min(Math.hypot(h.vx, h.vz), L.v); this.stuck = sp < .8 ? (this.stuck || 0) + (h.on ? this.dt || 1 / 60 : 0) : 0; if (this.stuck > .4) { const Q = this.round && this.t - this.round.t < 20 && Math.hypot(h.x - this.round.x, h.z - this.round.z) < 1.8 && Math.abs(h.y - this.round.y) < .6 ? this.round : (this.round = { x: h.x, y: h.y, z: h.z, t: this.t }), long = this.t - Q.t > 3; if (this.stuck < .43 && !long) this.press = { b: 'a', t: .32, len: .32, go: [dx / d, dz / d] }; if (this.stuck > .7 || long) { const far = long ? .5 + this.r() : .35; this.stuck = 0; this.press = { t: far, len: far, go: [Math.cos(this.r() * 6.28), Math.sin(this.r() * 6.28)] }; } } return false; }
  // things to find beside the road: a child sees some, a family looks for them, a teenager only needs the goal
  seek(g, h, inp) {
    if (!this.o.explore && !(this.o.wander && this.r() < .3) || g.s.scene) return false; const q = this.want && g.s.parts[this.want.id].st === this.want.st ? this.want : null;
    if (!q) { this.want = null; if (this.t < (this.seekAt || 0)) return false; this.seekAt = this.t + 1; for (const d of g.near.parts) { const st = g.s.parts[d.id].st; if (!FIND.includes(d.k) || !/here|lost/.test(st) || (this.gaveUp || []).includes(d.id) || d.off && d.off(g) || Math.hypot(d.x - h.x, d.z - h.z) > 13 || Math.abs(d.y - h.y) > 1.2) continue; this.want = { id: d.id, st, d, until: this.t + 9 }; break; } if (!this.want) return false; }
    const w = this.want; if (!w) return false; if (this.t > w.until) { (this.gaveUp = this.gaveUp || []).push(w.id); this.want = null; return false; }
    if (this.go(g, h, w.d.x, w.d.z, inp, .9)) { if (!this.press) this.hit('rb', .07); } return true;
  }
  walk(g, h, b, inp) { const s = g.s; if (this.seek(g, h, inp)) return inp; if (this.o.wander && this.t > (this.wAt || 4)) { this.wAt = this.t + 9 + this.r() * 10; this.idle = this.o.wander * 14 * this.r(); } const own = this.p ? g.world.progress(h.x, h.z, s.prog, h.y).d : s.prog; let d = own + 2.6; const w = b.st === 'on' || b.to === undefined ? b.d + 3 : b.to + 4; const p = g.world.at(Math.min(g.world.length, d)); if (b.ways) { const q = b.ways(g, h); if (q) { this.go(g, h, q.x, q.z, inp); if (q.jump && h.on) inp.a = 1; return inp; } } const gap = g.world.gaps && g.world.gaps.find((q) => s.prog > q[0] - 1.1 && s.prog < q[1]); if (gap) inp.a = 1; this.go(g, h, p.x, p.z, inp, .1); return inp; }
  solve(g, h, b, inp) {
    const s = g.s; if (s.prog < b.d - 4 && g.world.at(b.d).y - h.y > .7) return this.walk(g, h, b, inp);   // somebody has fallen a long way: first back up the road
    if (this.t < (this.back || 0) && s.prog > b.d + 4 && h.y - g.world.at(b.d).y > 3) { const p = g.world.at(s.prog - 2.6); this.go(g, h, p.x, p.z, inp, .1); return inp; }   // or gone on too soon, and nothing works from up here: back down it
    let q = b.k === 'gate' ? { who: b.who[0], act: b.act || b.needs[0], at: b.at || g.def.parts[b.part], from: b.from, bot: b.botStep, to: b.botTo } : b.steps.find((x) => !x.done(g)); if (!q) return this.walk(g, h, b, inp);
    if (this.step !== q) { if (!this.step || b.k !== 'gate') { this.step = q; const K = this.known || (this.known = new WeakSet()); this.wait = this.o.wait * (.6 + .8 * this.r()) * (K.has(q) ? .25 : 1); K.add(q); this.tries = 0; /* what one has done once needs no second thought */ } this.step = q; } if (this.gateOf !== b.i) { this.gateOf = b.i; this.wait = this.o.wait; } if (b.k === 'gate') this.step = q = this.gateStep && this.gateStep.i === b.i ? this.gateStep : (this.gateStep = { ...q, i: b.i }); if (this.wait > 0) { this.wait -= this.dt; return inp; }
    if (q.bot) { q.bot(g, h, inp, this); return inp; }
    const who = q.who || h.id; if (h.id !== who && !s.heroes[who].caught) { inp.pick = who; return inp; }
    if (q.path) return this.follow(g, h, q, inp);
    const at = typeof q.at === 'function' ? q.at(g) : q.at, from = q.from ? (typeof q.from === 'function' ? q.from(g) : q.from) : null; if (from) { if (dist(h, from) > .7 && !(this.stuck > .6 && dist(h, from) < 3)) { this.go(g, h, from.x, from.z, inp); return inp; } } else if (at && dist(h, at) > (REACH[q.act] || 1.4)) { this.go(g, h, at.x, at.z, inp); return inp; }
    if (q.act === 'go') { if (at) this.go(g, h, at.x, at.z, inp, .1); return inp; } if (q.act === 'wait') return inp; if (h.act && !h.act.free) return inp;
    const face = at ? yawTo(h.x, h.z, at.x, at.z) : h.face, k = giftKeys[q.act] || ['y', .07]; if (Math.abs(((face - h.face + 9.42477) % 6.28318) - 3.14159) > .12) { inp.mx = Math.sin(face) * .2; inp.mz = Math.cos(face) * .2; return inp; }
    this.hit(k[0], q.len || k[1]); this.idle = 0; this.after = .5; this.tries++; if (this.tries > 3) { this.tries = 0; this.press = { t: .4, len: .4, go: [Math.sin(this.r() * 6.28), Math.cos(this.r() * 6.28)] }; } return inp;
  }
  // a way with jumps in it: up = hop onto it, leap = jump and use Joshua's dash in the air, run = hold Wind Run
  follow(g, h, q, inp) { if (this.on !== q) { this.on = q; this.pi = 0; this.pt = 0; } this.pt += this.dt || 1 / 60; const P = q.path; if (this.pt > 14 || h.still > .3) { this.pi = 0; this.pt = 0; return inp; } const w = P[Math.min(this.pi, P.length - 1)], d = Math.hypot(w.x - h.x, w.z - h.z); if (d < (w.near || .55) && h.on) { if (this.pi < P.length - 1) this.pi++; this.pt = 0; return inp; } const k = Math.min(1, d); inp.mx = (w.x - h.x) / d * k; inp.mz = (w.z - h.z) / d * k; if (w.up && h.on && d < 1.9) this.press = { b: 'a', t: .3, len: .3, go: [inp.mx, inp.mz] }; if (w.leap) { if (h.on && d < (w.leap === 1 ? 7.6 : w.leap)) { this.press = { b: 'a', t: .22, len: .22, go: [inp.mx, inp.mz] }; this.leapt = 1; } else if (!h.on && this.leapt && h.vy < 4 && !(h.cd.dash > 0)) { this.leapt = 0; this.press = { b: 'y', t: .07, len: .02, go: [inp.mx, inp.mz] }; } } if (w.act && d < 3) this.hit(giftKeys[w.act][0], giftKeys[w.act][1]); return inp; }
  fight(g, h, inp) {
    const o = this.o, s = g.s, foes = s.foes.filter((f) => !f.gone && !f.hidden && !f.noHit && !f.stone && !(s.boss && Math.abs(f.y - h.y) > 3)); if (!foes.length) { const L = s.foes.find((f) => f.stone && !f.gone && dist(f, h) < 14); if (L && this.t % 5 > 3.4) { const D = dist(L, h) || 1; inp.mx = (h.x - L.x) / D * .6; inp.mz = (h.z - L.z) / D * .6; return inp; }   // it only moves when nobody looks: turn round for a moment
      const A = s.fight && s.fight.arena; if (A && dist(h, A) > 3) this.go(g, h, A.x, A.z, inp); return inp; }
    // a full ring is used when it is worth it, after a moment, as somebody does who has seen it light up
    if (o.swap && s.magic >= 100 && s.known.includes('allTogether') && foes.filter((f) => !f.cracked && dist(f, h) < 8).length >= (s.boss ? 1 : 3)) { if (!this.ring) this.ring = this.t + 1 + 3 * this.r(); if (this.t > this.ring) { this.ring = 0; inp.lt = inp.rt = 1; return inp; } }
    if (o.swap && this.t > (this.swapAt || 0)) { this.swapAt = this.t + 2.5 + 4 * this.r(); const mine = foes.find((f) => f.cracked && f.cracked.by === h.id); if (mine || this.r() < .3) { inp.lb = 1; return inp; } }
    for (const f of foes) if (f.st === 'wind' && f.tgt === h.id && f.windK > .6 && dist(f, h) < 9 && this.dodged !== f.id + ':' + f.mv) { this.dodged = f.id + ':' + f.mv; if (this.r() < o.dodge) { this.hit('b', h.id === 'michael' ? .5 : .06, h.id === 'michael' ? yawTo(h.x, h.z, f.x, f.z) : f.face + 1.5 * f.side); return inp; } }
    const f = foes.sort((a, b) => score(a, h) - score(b, h))[0], D = dist(f, h) - f.r, reach = { joshua: 1.3, daniel: 1.9, vanessa: 2.7, michael: 1.7 }[h.id];
    if (this.t < this.next) { if (D > reach) this.go(g, h, f.x, f.z, inp); return inp; }
    const face = yawTo(h.x, h.z, f.x, f.z), miss = this.r() < o.miss ? (this.r() - .5) * 2 : 0;
    if (o.together && s.known.length > 12 && this.r() < .3) { this.hit('rb', .06, face); this.next = this.t + .5; return inp; }
    const [tap] = giftOf[h.id]; if (o.gifts && !(h.cd[tap] > 0) && D < { dash: 4.5, spark: 10, frost: 4.5, slam: 2.8 }[tap]) { this.hit('y', .07, face + miss); this.next = this.t + o.react * (.8 + .6 * this.r()); return inp; }
    if (D <= reach) { this.hit('x', .06, face + miss); this.next = this.t + Math.max(.2, o.react * (.6 + .8 * this.r())); return inp; } this.go(g, h, f.x, f.z, inp); return inp;
  }
  mad(g, h, inp) { if (this.t > this.next) { this.next = this.t + .1 + this.r() * .7; const a = this.r() * 6.28, m = this.r() < .8 ? 1 : 0; this.m = { ...blank(), mx: Math.sin(a) * m, mz: Math.cos(a) * m }; const p = g.world.at(g.s.prog + 4); if (this.r() < .45) { const y = yawTo(h.x, h.z, p.x, p.z); this.m.mx = Math.sin(y); this.m.mz = Math.cos(y); } for (const b of ['a', 'b', 'x', 'y', 'rb', 'rt', 'lt']) if (this.r() < .22) this.m[b] = 1; if (this.r() < .1) this.m.lb = 1; if (this.r() < .02) this.m.skip = 1; } return { ...this.m }; }
}
const FIND = ['berry', 'stone', 'treasure', 'friend'];
const score = (f, h) => dist(f, h) + (f.cracked ? (f.cracked.by === h.id ? 5 : -5) : 0) - (f.st === 'wind' ? 1 : 0);
const REACH = { spark: 9, frost: 3.6, slam: 2.4, dash: 4, use: 1.6, littleSun: 3, strike: 1.8, iceBlock: 5, icePath: 2.2, upYouGo: 6, reach: .3, comet: 7, lift: 1.8, throw: 6 };
