// The whole game with nothing drawn. new Game(chapter, options), then step(inputs) sixty times a second.
// Everything that changes is in game.s, which is plain data: it can be saved, loaded and compared at any step.
import { HEROES, LEVELS, dv, T } from './tune.js';
import { next, seedOf } from '../core/rng.js';
import { crc32 } from '../core/crc.js';
import { dist } from '../core/math.js';
import { FOUND, makePart, stepParts, touch, onTable, KINDS, learnedOf } from './parts.js';
import { makeHero, stepHero, blank, free } from './heroes.js';
import { stepShots } from './combat.js';
import { stepFoes } from './foes.js';
import { mind, stepTrail } from './family.js';
import { stepBeats, stepScene, again, playScene } from './beats.js';
import { offer, stepComet } from './together.js';
import { groundAt } from './world.js';
import { stepGuise } from './guise.js';
import { fit, stepBoons, whistle, landed } from './boons.js';
import { planOf } from './chapter.js';
import { stepHelpers } from './firefly.js';
import { Bot } from './bot.js';
import { chapters as PLAN } from '../../data/all.js';
export const DT = T.world.step;
const ORDER = PLAN.map((c) => c.id);
// what has been learned before a chapter starts
export function learnedBefore(id) { const out = ['crawl', 'rescue']; for (const c of PLAN) { if (c.id === id) break; if (/^s/.test(c.id)) continue; for (const k of c.learn || []) if (!out.includes(k)) out.push(k); } return out; }
const DRAGON = { '2.7': 'gale', '3.7': 'greatFlame', '4.7': 'greatFreeze', '5.7': 'mightyPush' };

// how a family stands when it has just arrived: one in front, the others close behind and to the sides
const STAND = [[0, .5], [.85, -.1], [-.95, -.35], [1.75, -.75]];
// which way somebody holds the stick, for hands that turn something
const angleOf = (inputs) => { const i = inputs.find((q) => q && Math.hypot(q.mx || 0, q.mz || 0) > .5); return i ? Math.atan2(i.mx, i.mz) : null; };
export class Game {
  constructor(chapter, o = {}) {
    this.def = chapter.make(); this.world = this.def.world; this.events = []; this.durations = o.durations || null; this.opt = o; this.near = { parts: [] };
    if (o.state) this.load(o.state); else this.fresh(o);
  }
  fresh(o) {
    const def = this.def, seed = (o.seed ?? 1) | 0, a = def.start, known = o.known || [...learnedBefore(def.id), ...(def.data.knownAtStart || [])];
    this.lent = 0; this.s = { v: 1, chapter: def.id, t: 0, n: 0, seed, rf: seedOf('f' + seed), rp: seedOf('p' + seed), diff: o.diff || 'medium', sliders: o.sliders || {}, players: Array.from({ length: o.players || 1 }, (_, i) => ({ hero: (o.heroes || ['joshua', 'michael', 'vanessa', 'daniel'])[i], lb: 0, lt: 0 })), heroes: {}, foes: [], shots: [], blocks: [], ice: [], suns: [], clouds: [], lines: [], parts: {}, known, magic: 0, royal: 0, stance: 'attack', cdT: {}, trail: [], nextId: 1, prog: 0, off: 0, far: 0, beat: { i: 0, st: 'before', t: 0 }, fired: [], times: {}, goal: 0, comet: null, hint: { n: 0, t: 0 }, fight: null, scene: null, saying: null, queue: [], said: [], heard: [], cp: { n: 0, x: a.x, y: a.y, z: a.z, yaw: a.yaw || 0 }, found: { ...(o.found || {}) }, worn: o.worn || {}, lessons: o.lessons || {}, hold: { on: 0 }, stats: {}, count: { foes: 0, reactions: 0, together: 0, rescues: 0, caught: 0, falls: 0, restarts: 0, hints: 0, hurt: {} }, over: 0, story: JSON.parse(JSON.stringify(o.story || {})), vars: {} };
    HEROES.forEach((id, i) => { this.s.heroes[id] = makeHero(id, { x: a.x - i * .7 * Math.sin(a.yaw || 0) + (i % 2 ? .8 : -.8) * Math.cos(a.yaw || 0), y: a.y + .4, z: a.z - i * .7 * Math.cos(a.yaw || 0) - (i % 2 ? .8 : -.8) * Math.sin(a.yaw || 0), yaw: a.yaw }); });
    for (const p of Object.values(def.parts)) this.s.parts[p.id] = makePart(p, this.s.found[def.id + '/' + p.id] ? FOUND[p.k] || p.foundState : undefined);
    for (const b of def.blocks || []) this.s.blocks.push({ id: b.id, k: b.k || 'stone', x: b.x, y: b.y ?? this.world.height(b.x, b.z), z: b.z, vx: 0, vy: 0, vz: 0, r: b.r || .5, h: b.h || .9, w: b.w || 3, life: 1e9, look: b.look || '', home: [b.x, b.y ?? this.world.height(b.x, b.z), b.z] });
    this.link(); if (def.init) def.init(this);
  }
  // whatever a save does not say is as at the start of the chapter: an incomplete save is still a save
  load(state) { const was = typeof state === 'string' ? JSON.parse(state) : JSON.parse(JSON.stringify(state)); this.fresh({}); const base = this.s; this.events = []; this.s = { ...base, ...was, heroes: { ...base.heroes, ...was.heroes } }; for (const id of HEROES) this.s.heroes[id] = { ...base.heroes[id], ...this.s.heroes[id] }; for (const p of Object.values(this.def.parts)) if (!this.s.parts[p.id]) this.s.parts[p.id] = makePart(p); this.link(); }
  link() { this.heroes = HEROES.map((id) => this.s.heroes[id]); fit(this); this.refreshNear(); }
  has(id) { return this.boons.has(id); }
  free(c, h) { free(this, c, h); }
  // the choice of lessons and keepsakes has changed
  refit(lessons, worn) { if (lessons) this.s.lessons = lessons; if (worn) this.s.worn = worn; fit(this); }
  save() { return JSON.stringify(this.s); }
  hash() { return crc32(this.save()); }
  ev(k, d) { if (this.events.length < 4000) this.events.push({ e: k, ...d }); }
  take() { const e = this.events; this.events = []; return e; }
  rnd(k) { return next(this.s, 'r' + k); }
  dv(k) { return dv(this.s, k); }
  get kind() { return this.s.kindness || 0; }
  isPlayer(id) { for (const p of this.s.players) if (p.hero === id) return true; return false; }
  leader() { return this.s.heroes[this.s.players[0].hero]; }
  fighting() { return !!(this.s.fight || this.s.boss); }
  magic(n) { const s = this.s; if (s.known.includes('allTogether') && s.magic < 100) { s.magic = Math.min(100, s.magic + n * dv(s, 'ring')); if (s.magic === 100) this.ev('magicFull', {}); } }
  speedOf(h) { return (this.s.vars.slow && !this.fighting() ? .5 : 1) * (h.mire || 1) * (h.swift > 0 ? 1.7 : 1); }
  touchNear(kind, h, r) { return touch(this, kind, h, r, h.id); }
  narrow(h) { return this.s.off < 9 && this.world.at(this.s.prog).w < 1.6; }
  // a chapter may ask for one person: the family button and the swap then wait
  become(id) { const p = this.s.players[0], o = this.s.players.find((q) => q !== p && q.hero === id); if (p.hero === id) return; if (o) o.hero = p.hero; p.hero = id; this.s.heroes[id].ai = {}; this.ev('swap', { id }); this.s.trail = [[this.s.heroes[id].x, this.s.heroes[id].y, this.s.heroes[id].z]]; this.refreshNear(); }
  show(sec, path) { this.s.watch = sec; this.s.watchT = 0; this.ev('watch', { s: sec, path }); }
  learn(k) { if (!this.s.known.includes(k)) { this.s.known.push(k); this.ev('learned', { k }); } }
  usable(h) { let best = null, bd = 1e9; for (const d of this.near.parts) { const p = this.s.parts[d.id], t = onTable(d, p.st); if (!t || !t.use || !(d.use ?? KINDS[d.k].use) || d.off && d.off(this) || d.who && !d.who.includes(h.id)) continue; const r = (d.r ?? KINDS[d.k].r) + .5, e = (d.x + p.ox - h.x) ** 2 + (d.z + p.oz - h.z) ** 2; if (e < r * r && Math.abs(d.y + p.oy - h.y) < 2.2 && e < bd) { bd = e; best = d; } } return best; }
  // what the family button would do right now, for the picture on the screen
  prompt(h) { if (this.def.guise) { const u = this.usable(h); return u ? { k: 'use', part: u.id, what: u.k } : null; } const c = this.heroes.find((o) => o.caught && !o.taken && dist(o, h) < 2.2); if (c) return { k: 'hand', who: c.id }; if (h.carry) return { k: 'putdown' }; const u = this.usable(h); if (u) return { k: 'use', part: u.id, what: u.k }; const o = this.def.busy && this.def.busy(this) ? null : offer(this, h); return o ? { k: o.k, who: o.who } : null; }
  refreshNear() { const l = this.s.players.map((p) => this.s.heroes[p.hero]); this.near.parts = Object.values(this.def.parts).filter((d) => l.some((h) => (d.x - h.x) ** 2 + (d.z - h.z) ** 2 < 900)); }
  place(x, y, z, yaw = 0) { const first = this.s.players[0] ? this.s.players[0].hero : HEROES[0]; [first, ...HEROES.filter((q) => q !== first)].forEach((id, i) => { const h = this.s.heroes[id], [a, b] = STAND[i], c = Math.cos(yaw), q = Math.sin(yaw); h.x = x + a * c + b * q; h.z = z - a * q + b * c; h.y = groundAt(this.world, this.s, h.x, h.z, y + 1.2).y; if (Math.abs(h.y - y) > 1.3) { h.x = x; h.z = z; h.y = y; } h.vx = h.vy = h.vz = 0; h.face = yaw; h.safe = { x, y, z }; h.run = 0; h.carry = 0; h.act = null; }); this.s.trail = [[x, y, z]]; this.s.prog = this.world.progress(x, z, -1, y).d; this.refreshNear(); }
  // start over at beat n, as a lantern or the debug address does
  jump(n) { const b = this.def.beats[n]; this.s.beat = { i: n, st: 'before', t: 0 }; const back = b.d - 9, p = this.world.at(Math.max(0, back)); for (const q of this.def.beats.slice(0, n)) { if (q.learn) for (const k of q.learn) this.learn(k); if (q.skipTo) q.skipTo(this); if (q.part) this.s.parts[q.part].st = (q.open || ['open'])[0]; if (q.steps) for (const st of q.steps) if (st.skip) st.skip(this); } const y = groundAt(this.world, this.s, p.x, p.z, p.y + 2.5).y; this.place(p.x, y, p.z, p.yaw); this.s.cp = { n, x: p.x, y, z: p.z, yaw: p.yaw }; }

  // two players share one picture: whoever is left far behind for a few seconds is brought to the other
  // Two people drifted apart because one of them is holding something down: that one stays, and their player goes on as somebody near the other
  leavePost(p, h, to) {
    const def = this.def.plates.find((d) => this.s.parts[d.id].st === 'down' && Math.abs(h.y - d.y) < .8 && dist(h, d) < (d.r ?? 1.3)); if (!def || Math.hypot(to.vx, to.vz) < .5 && !this.def.plates.some((d) => dist(to, d) < 3)) return false;
    const free = this.heroes.filter((o) => !this.isPlayer(o.id) && !o.ai.asked && !o.caught && dist(o, to) < 14).sort((a, b) => dist(a, to) - dist(b, to))[0] || this.heroes.find((o) => !this.isPlayer(o.id) && o.ai.asked && !o.caught && dist(o.ai.asked, def) < .5); if (!free) return false;
    if (dist(free, to) >= 14) { const q = p === this.s.players[0] ? [to.x, to.y, to.z] : this.s.trail[Math.max(0, this.s.trail.length - 4)]; free.x = q[0]; free.y = q[1] + .05; free.z = q[2]; free.vx = free.vy = free.vz = 0; free.safe = { x: q[0], y: q[1], z: q[2] }; }
    p.hero = free.id; free.ai = {}; h.ai = { asked: { x: def.x, z: def.z, y: def.y } }; this.ev('swap', { id: free.id }); this.ev('asked', { id: h.id, part: def.id }); if (p === this.s.players[0]) { this.s.trail = [[free.x, free.y, free.z]]; this.refreshNear(); } return true;
  }
  // does a leap that only one of them can do lie between somebody and the leader, on the way the leader went?
  gapTo(h) { const tr = this.s.trail; let n = 0, e = 1e9; tr.forEach((q, i) => { const d = Math.hypot(q[0] - h.x, q[2] - h.z) + Math.abs(q[1] - h.y) * .6; if (d <= e) { e = d; n = i; } }); if (e > 5) return false; for (let i = n + 1; i < tr.length; i++) if (Math.hypot(tr[i][0] - tr[i - 1][0], tr[i][2] - tr[i - 1][2]) > 4.6) return true; return false; }
  // and the other way round: the second player has leapt ahead, and the first one stands at the edge and cannot follow
  overGap(p, h, l, D, dt) {
    if (h.id !== 'joshua' || h.caught) p.from = p.leap = null; else if (h.run > 0 || !h.on) { if (!p.from) p.from = [h.safe.x, h.safe.y, h.safe.z]; } else if (p.from) { const w = p.from, d = Math.hypot(w[0] - h.x, w[2] - h.z); p.from = null; if (d > 4.6 && [.35, .5, .65].some((k) => groundAt(this.world, this.s, w[0] + (h.x - w[0]) * k, w[2] + (h.z - w[2]) * k, Math.max(w[1], h.y) + .6).y < Math.min(w[1], h.y) - 2)) p.leap = { a: w, b: [h.x, h.y, h.z], t: 0 }; }
    const q = p.leap; if (!q) return false; const near = (o, k) => Math.hypot(o.x - k[0], o.z - k[2]); if (h.caught || near(l, q.b) < near(l, q.a) || near(h, q.a) < near(h, q.b) || D < 5) { p.leap = null; return false; }
    if (near(l, q.a) > 9) return false; if (!l.on || l.run > 0 || (q.t += dt) < 5) return true; const ahead = this.world.progress(q.b[0], q.b[2], this.s.prog, q.b[1]).d; p.leap = null; if (ahead < this.s.prog + 3) return false;
    l.x = q.b[0]; l.y = q.b[1] + .05; l.z = q.b[2]; l.vx = l.vy = l.vz = 0; l.act = null; l.safe = { x: q.b[0], y: q.b[1], z: q.b[2] }; this.s.trail.push([...q.b]); this.ev('caughtup', { id: l.id }); return true;
  }
  fetchSecond(dt) { const l = this.leader(), b = this.def.beats[this.s.beat.i]; if (b && b.alone) return; for (const p of this.s.players.slice(1)) { const h = this.s.heroes[p.hero]; const D = Math.hypot(h.x - l.x, h.z - l.z); if (this.overGap(p, h, l, D, dt)) continue;
      p.away = !h.caught && D + Math.abs(h.y - l.y) * 2 > (b && b.wide ? 44 : 24) || D > 7 && this.gapTo(h) ? (p.away || 0) + dt : 0; if (p.away > (D > 24 ? 2.5 : 4) && l.on) { if (this.leavePost(p, h, l) || this.leavePost(this.s.players[0], l, h)) { p.away = 0; continue; } let q = this.s.trail[Math.max(0, this.s.trail.length - 4)]; if (!q || Math.hypot(q[0] - l.x, q[2] - l.z) > 12) q = [l.x, l.y, l.z]; p.away = 0; h.x = q[0]; h.y = q[1] + .05; h.z = q[2]; h.vx = h.vy = h.vz = 0; h.act = null; h.safe = { x: q[0], y: q[1], z: q[2] }; this.ev('caughtup', { id: h.id }); } } }

  // a chase on foot, on Easy: whoever lets go of everything is taken by the hand and runs with the others until they press something again
  byTheHand(inputs, dt) {
    const s = this.s, b = this.def.beats[s.beat.i], first = inputs[0] || blank(); if (s.diff !== 'easy' || !b || b.k !== 'ride' || s.beat.st !== 'on' || s.mount || s.scene || !b.bot && !s.chase) { this.led = null; return inputs; }
    const still = inputs.every((i) => !i || !Object.entries(i).some(([k, v]) => (k === 'mx' || k === 'mz' ? Math.abs(v) > .15 : typeof v === 'number' && v))); if (!still) { this.led = null; return inputs; }
    const L = this.led = this.led || { t: 0, bot: new Bot('child', s.seed, 0) }; L.t += dt; return L.t < 3 ? inputs : [{ ...first, ...L.bot.think(this) }, ...inputs.slice(1)];
  }
  // simple controls: a tap of X does the sensible thing. Holding it, away from a common fight, lets the family use the player's hands
  // for as long as it is held: whoever is needed comes forward and does the next thing. So a stick and two buttons are enough for everything
  lendHands(inputs) {
    const s = this.s, f = inputs[0], b = this.def.beats[s.beat.i], stop = () => { this.lent = 0; return inputs; }; if (!f || !f.x || s.scene || !b || !(s.simple > 0 || s.simple !== -1 && dv(s, 'simpleControls'))) return stop();
    const l = this.leader(); if (this.fighting() && !s.boss && !b.steps && !this.heroes.some((h) => h.caught && !h.taken && dist(h, l) < 3)) return stop();
    this.lent += DT; if (this.lent < .8) return inputs; if (this.lent - DT < .8) this.ev('lent', { id: l.id }); if (!this.helper || this.helper.beat !== s.beat.i) this.helper = { beat: s.beat.i, bot: new Bot('helper', s.seed, 0) };
    return [{ ...f, x: 0, ...this.helper.bot.think(this) }, ...inputs.slice(1)];
  }
  step(inputs = [], small = []) {
    const s = this.s, dt = DT; s.n++; s.t = s.n * dt; if (s.n % 12 === 0) this.refreshNear(); s.mu = Math.floor(s.t * 2);
    for (const k in s.cdT) if (s.cdT[k] > 0) s.cdT[k] -= dt; if (s.royal > 0) s.royal -= dt; if (s.allCaught > 0) { s.allCaught -= dt; if (s.allCaught <= 0) again(this); }
    // something is being shown: nobody has to do anything until it is over, or until somebody has seen enough
    if (s.watch > 0) { s.watch = inputs.some((i) => i && (i.skip || i.next)) && s.watchT > 1 ? 0 : s.watch - dt; s.watchT += dt; if (s.watch <= 0) { s.watch = 0; this.ev('watched', {}); } inputs = inputs.map(() => blank()); }
    if (this.def.guise && !inputs.length) inputs = [blank()]; if (this.def.hands) inputs = this.def.hands(this, inputs);   // two people may have one pair of hands between them
    inputs = this.lendHands(this.byTheHand(inputs, dt));
    const first = inputs[0] || blank(); stepScene(this, dt, !!first.skip && inputs.slice(0, s.players.length).every((i) => !i || i.skip), inputs.some((i) => i && i.next), (inputs.find((i) => i && i.choose) || first).choose || 0, Math.max(0, ...inputs.map((i) => (i ? Math.hypot(i.mx || 0, i.mz || 0) : 0))), angleOf(inputs));
    const holding = !!(!this.def.guise && first.rb && s.known.includes('holdHands') && this.leader().held.rb > .3 && !this.fighting()); if (holding !== !!s.hold.on) { s.hold.on = holding ? 1 : 0; this.ev('hands', { on: s.hold.on }); }
    s.players.forEach((p, i) => { const inp = inputs[i] || blank(); this.choose(p, inp); });
    stepTrail(this);
    if (this.def.guise) stepGuise(this, inputs, dt); else for (const h of this.heroes) { const cm = s.comet; if (cm && h.id === 'daniel') continue; const i = s.players.findIndex((p) => p.hero === (cm && h.id === 'joshua' ? cm.by : h.id)); stepHero(this, h, i >= 0 ? inputs[i] || blank() : mind(this, h, dt), dt); }
    stepHelpers(this, small, dt); stepComet(this, dt); if (s.players.length > 1 && !s.scene && !this.def.guise) this.fetchSecond(dt);
    if (!this.def.guise) this.apart(); stepFoes(this, dt); if (s.boss && this.def.boss) this.def.boss.step(this, s.boss, dt); stepShots(this, dt); stepBoons(this, dt); this.things(dt); stepParts(this, dt); for (const f of this.def.hooks) f(this, dt); stepBeats(this, dt);
  }
  choose(p, inp) { const s = this.s; let to = ''; if (inp.pick && inp.pick !== p.hero) to = inp.pick; else if (inp.lb && !p.lb) { let i = HEROES.indexOf(p.hero); for (let k = 0; k < 4; k++) { i = (i + 1) % 4; if (!s.heroes[HEROES[i]].caught && !this.isPlayer(HEROES[i])) { to = HEROES[i]; break; } } } p.lb = inp.lb ? 1 : 0; if (to && !s.heroes[to].caught && !this.isPlayer(to) && !(s.scene && s.scene.lock) && !(this.def.only && this.def.only(this))) { s.heroes[p.hero].ai = {}; if (s.heroes[p.hero].act && s.heroes[p.hero].act.k === 'brace') s.heroes[p.hero].act = null; p.hero = to; s.heroes[to].ai = {}; this.ev('swap', { id: to }); s.trail = [...s.trail.slice(-8), [s.heroes[to].x, s.heroes[to].y, s.heroes[to].z]]; this.refreshNear(); }
    if (inp.lt && !p.lt && !inp.rt && !this.def.guise) this.withMe(s.heroes[p.hero]); p.lt = inp.lt ? 1 : 0; }
  // "With me": somebody stands where they are asked to; pressed again, everybody comes along
  withMe(h) { if (whistle(this, h)) return; const s = this.s, asked = this.heroes.filter((o) => o.ai.asked); if (s.known.includes('stay') || s.known.includes('holdHands')) { const spot = this.near.parts.find((d) => (d.k === 'plate' || d.stand) && dist(d, h) < 3.5 && !this.heroes.some((o) => o.ai.asked && dist(o.ai.asked, d) < .5)); if (spot) { const free = this.heroes.filter((o) => !this.isPlayer(o.id) && !o.ai.asked && !o.caught && (!spot.best || spot.best === o.id || true)).sort((a, b) => (spot.best === b.id) - (spot.best === a.id) || dist(a, h) - dist(b, h))[0]; if (free) { free.ai = { asked: { x: spot.x, z: spot.z, y: spot.y } }; this.ev('asked', { id: free.id, part: spot.id }); return; } } }
    if (asked.length) { for (const o of asked) o.ai = {}; this.ev('comealong', {}); return; } s.stance = { attack: 'protect', protect: 'attack', stay: 'attack' }[s.stance]; this.ev('stance', { k: s.stance }); }
  apart() { const H = this.heroes; for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) { const a = H[i], b = H[j], dx = b.x - a.x, dz = b.z - a.z, m = a.r + b.r, e = dx * dx + dz * dz; if (e < m * m && Math.abs(a.y - b.y) < 1) { const d = Math.sqrt(e) || .01, push = (m - d) * .5, pa = this.isPlayer(a.id), pb = this.isPlayer(b.id), ka = pa && !pb ? 0 : 1, kb = pb && !pa ? 0 : 1; a.x -= dx / d * push * ka; a.z -= dz / d * push * ka; b.x += dx / d * push * kb; b.z += dz / d * push * kb; } } }
  // ice, little suns, clouds and everything that can be carried, pushed or thrown
  // water that goes somewhere takes ice with it
  drift(b, dt) { for (const v of this.world.waters) { if (!v.pull || Math.abs(b.x - v.x) > v.hx + v.hz || Math.abs(b.z - v.z) > v.hx + v.hz) continue; const c = Math.cos(v.yaw || 0), q = Math.sin(v.yaw || 0), dx = b.x - v.x, dz = b.z - v.z; if (Math.abs(dx * c - dz * q) > v.hx || Math.abs(dx * q + dz * c) > v.hz || v.pull.when && !v.pull.when(this)) continue; const idle = v.pull.rider && !this.heroes.some((h) => h.on && Math.abs(h.y - b.y - b.h) < .3 && Math.abs(h.x - b.x) < b.r + .2 && Math.abs(h.z - b.z) < b.r + .2), u = v.pull.x - b.x, w = v.pull.z - b.z, m = Math.hypot(u, w), k = m > .25 && !idle ? v.pull.v / m : 0, r = Math.min(1, (idle ? 9 : 4) * dt); b.vx += (u * k - b.vx) * r; b.vz += (w * k - b.vz) * r; b.rest = 0; b.tow = k > 0 ? 1 : 0; } }

  things(dt) {
    const s = this.s; let old = 0; for (const L of [s.ice, s.suns, s.clouds, s.lines]) for (const o of L) if ((o.life -= dt) <= 0) old = 1; if (old) { s.ice = s.ice.filter((o) => o.life > 0); s.suns = s.suns.filter((o) => o.life > 0); s.clouds = s.clouds.filter((o) => o.life > 0); s.lines = s.lines.filter((o) => o.life > 0); }
    for (const b of s.blocks) { if (b.held || b.stuck) continue; if (b.k === 'ice') b.life -= dt * (this.def.sunny && s.diff === 'hard' ? 2.4 : 1); const sp = Math.hypot(b.vx, b.vz), x0 = b.x, z0 = b.z; if (b.afloat) this.drift(b, dt);
      if (sp > .2 || !b.rest) { const ox = b.x, oz = b.z; b.x += b.vx * dt; b.z += b.vz * dt; const gr = groundAt(this.world, Object.assign(TMP, { parts: s.parts, ice: NO, blocks: NO }), b.x, b.z, b.y + .5); let floor = gr.y; const wy = this.waterY(b.x, b.z); if (b.k === 'ice' && wy > floor) { floor = wy - b.h * .72; b.afloat = 1; } else b.afloat = 0; const h1 = this.world.height(b.x, b.z); if (h1 > b.y + .55 || this.blocked(b)) { b.x = ox; b.z = oz; if (sp > 6 && b.k === 'ice' || b.thrown) this.ev('bump', { id: b.id, x: b.x, y: b.y, z: b.z }); b.vx *= -.15; b.vz *= -.15; }
        b.vy -= 26 * dt; b.y += b.vy * dt; if (b.y <= floor) { if (b.vy < -5) this.ev('thud', { id: b.id, x: b.x, y: b.y, z: b.z }); if (b.thrown && !b.bang) { b.bang = 1; landed(this, { ...b }); } b.y = floor; b.vy = 0; const fr = b.k === 'ice' ? (b.afloat ? 1.5 : 2.2) : 7; b.vx -= b.vx * Math.min(1, fr * dt); b.vz -= b.vz * Math.min(1, fr * dt); if (sp < .25 && !(b.afloat && b.tow)) { b.vx = b.vz = 0; b.rest = 1; b.thrown = ''; b.hit = []; } } else b.rest = 0;
        if (sp > 3) { const kind = b.k === 'ice' ? 'iceBlock' : 'throw'; for (const f of s.foes) if (!f.gone && !f.hidden && !(b.hit = b.hit || []).includes(f.id) && dist(f, b) < f.r + b.r + .3 && Math.abs(f.y - b.y) < 2) { b.hit.push(f.id); this.hurt(f, b.dmg || T.gifts.lift.damage, kind, b.by || b.thrown || 'michael'); if (b.thrown && !b.bang) { b.bang = 1; landed(this, { ...b }); } } touch(this, kind, b, .6, b.by || b.thrown || 'michael'); } }
      else if (b.k === 'ice' || b.afloat) { const wy = this.waterY(b.x, b.z); if (wy > -1e8) b.y = Math.max(wy - b.h * .72, this.world.height(b.x, b.z)); }
      if (b.afloat && (b.x !== x0 || b.z !== z0)) for (const h of this.heroes) if (h.on && Math.abs(h.y - b.y - b.h) < .2 && Math.abs(h.x - x0) < b.r + .15 && Math.abs(h.z - z0) < b.r + .15) { h.x += b.x - x0; h.z += b.z - z0; }   // whoever stands on it goes along
      // a thing of the chapter that has gone over an edge and lies on a floor where nobody is any more comes back to its place
      if (b.home && b.rest && b.home[1] - b.y > 2.5) { if (this.heroes.some((h) => Math.abs(h.y - b.y) < 3 && Math.hypot(h.x - b.x, h.z - b.z) < 14)) b.lost = 0; else if ((b.lost = (b.lost || 0) + dt) > 8) { [b.x, b.y, b.z] = b.home; b.y += .4; b.vx = b.vz = b.vy = b.lost = b.rest = 0; } } else if (b.lost) b.lost = 0;
      if (b.home && b.y < this.world.voidY) { [b.x, b.y, b.z] = b.home; b.vx = b.vz = b.vy = 0; } }
    if (s.blocks.some((b) => b.life <= 0)) { for (const b of s.blocks) if (b.life <= 0) this.ev('melted', { id: b.id, x: b.x, y: b.y, z: b.z }); s.blocks = s.blocks.filter((b) => b.life > 0); }
  }
}
const TMP = {}, NO = [];
import { pushOut, waterAt } from './world.js'; import { hurtFoe } from './combat.js';
Game.prototype.blocked = function (b) { const q = { x: b.x, y: b.y, z: b.z, r: b.r * .8, h: b.h, id: 'block' }; return !!pushOut(this.world, this.s, q, .45, b); };
Game.prototype.waterY = function (x, z) { return waterAt(this.world, this.s, x, z); };
Game.prototype.hurt = function (f, d, k, by, m) { return hurtFoe(this, f, d, k, by, m); };
export { ORDER, HEROES, LEVELS, blank, playScene, planOf, learnedOf, DRAGON };
