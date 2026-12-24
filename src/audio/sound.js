// What is heard: who speaks, what the feet touch, what the place sounds like, and how the music follows.
// It listens to the rules and never answers back: with the sound off the game plays exactly the same.
import { boonSound } from './boons.js';
import { Mix, dB } from './mix.js';
import { Score, TUNE } from './score.js';
import { Barks } from './barks.js';
import { planFor } from './plan.js';
import { MOMENTS, RIDES, tread, little, gifted } from './creatures.js';
import { CANOPY } from './canopy.js';
import { CAVERNS, CAVERN_PART, heart } from './caverns.js';
import { frosted, FROST_PART, TUNES as FROST_TUNES, cold } from './frostpeak.js';
import { cragged, CRAG_PART, CRAG_TUNES, city } from './craglands.js';
import { deepened, DEEP_PART, DEEP_TUNES, deep } from './beneath.js';
import { festive, YARD_PART, YARD_TUNES, evening } from './festival.js';
import { sided, aside } from './sides.js';
import { opening } from './opening.js';
import { HEROES, T } from '../sim/tune.js';
const COARSE = globalThis.matchMedia && matchMedia('(pointer:coarse)').matches;
// four hatchlings on a kitchen floor: quick, light, and a little scratchy
const CLAWS = { n: .62, v: -24, r: 1.9 };
const FEET = { joshua: { v: -23, r: 1.16, n: 1.9 }, daniel: { v: -26, r: 1.3, n: 1.55 }, vanessa: { v: -23, r: 1, n: 2.1 }, michael: { v: -19, r: .84, n: 2.4 } };
const STEP = { leaves: 'leaves', grass: 'grass', earth: 'earth', path: 'earth', moss: 'grass', wood: 'wood', stone: 'stone', snow: 'snow', ice: 'ice', water: 'water', ash: 'earth', rock: 'stone' };
const BODY = { runner: 1.25, tickler: 1.5, wolf: 1.1, moths: 1.7, guard: .9, archer: 1.1, snapper: 1.2, weaver: .8, clinker: 1.3, bellman: .7, snowling: 1.2, rider: .75, ledgeling: .8, choir: 1.4, giant: .6, twin: .7 };
// what one event is heard as: name, loudness in decibels, speed, bus, delay
const HEAR = {
  trialpoint: (s, e) => { s.score.note('box', 72 + [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26][(e.n - 1) % 12], s.mix.now(), .5, .42, s.score.free); }, trialbreak: (s) => { s.at('thump', null, -10, .7); s.score.note('box', 60, s.mix.now() + .08, .7, .4, s.score.free); }, triallost: (s) => s.at('body', null, -12, .7),
  trialwon: (s, e) => { [72, 76, 79, 84].forEach((n, i) => s.score.note('box', n, s.mix.now() + .3 + i * .14, 1.2, .5, s.score.free)); e.got.forEach((q, i) => { if (q) s.at('ward', null, -14, 1 + i * .15, 'world', 1 + i * .3); }); },
  jump: (s, e, p) => s.at('jump', p, -20, FEET[e.id] ? FEET[e.id].r : 1), dodge: (s, e, p) => s.at('whoosh', p, -17, 1.1), swing: (s, e, p) => s.at('whoosh', p, e.id === 'michael' ? -13 : -17, { joshua: 1.35, daniel: 1.15, vanessa: 1.5, michael: .75 }[e.id]), heavy: (s, e, p) => s.at('whoosh', p, -11, .62),
  hit: (s, e) => { s.at(e.heavy ? 'body' : 'thump', e, e.heavy ? -9 : -13, 1.1, 'sudden'); s.at('glass-hit', e, e.heavy ? -12 : -17, 1.1, 'sudden'); }, clink: (s, e, p) => s.at('clink', p, -12), blocked: (s, e, p) => s.at('clink', p, -10, .8), braced: (s, e, p) => { s.at('thump', p, -10, .8); s.at('clink', p, -16, .7); }, perfect: (s, e, p) => s.at('chime', p, -13, 1.5),
  crack: (s, e) => { s.at('crack', e, -7, 1, 'sudden'); s.crackAt = s.clock; }, shatter: (s, e) => { const f = s.clock - s.crackAt < 6 ? .667 : .8; s.at('shatter', e, -5, f * (e.h > 2 ? .8 : 1), 'sudden'); s.at('glass-fall', e, -13, f, 'world', .12); }, unbound: (s, e) => { HEAR.shatter(s, e); s.at('creature_freed', e, -13, 1, 'world', .35); }, mended: (s, e, p) => s.at('thread', p, -15, 1.2), linked: (s, e, p) => s.at('thread', p, -16, .9), pulled: (s, e, p) => s.at('thread-snap', p, -14),
  mark: (s, e, p) => s.at({ spinning: 'whoosh', burning: 'flame', chilled: 'ice', staggered: 'thump' }[e.k] || 'ward', p, -19, 1.2), reaction: (s, e) => { s.at('bloom', e, -8, 1, 'sudden'); s.at({ shatter: 'shatter', cometTail: 'flame', launch: 'whoosh', steam: 'splash', soften: 'fire', slide: 'ice' }[e.k] || 'boom', e, -8, .9, 'sudden'); },
  hurt: (s, e) => { s.at('thump', e, -11, 1.2, 'sudden'); if (s.g.isPlayer(e.id)) s.at('hurt', e, -15); }, caught: (s, e) => { s.at('caught', e, -10, 1, 'sudden'); s.at('grow', e, -10, .8, 'world', .1); }, freed: (s, e, p) => { s.at('shatter', p, -8, 1.2); s.at('gold', p, -13, 1, 'world', .1); }, laststand: (s, e, p) => s.at('grow', p, -13, 1.2),
  warn: (s, e, p) => s.warn(e, p), strike: (s, e) => { const f = s.g.s.foes.find((q) => q.id === e.id), k = f && f.kind; s.at('whoosh', e, -14, BODY[k] || 1, 'sudden'); if (f && f.h > 1.9 || e.k === 'stomp' || e.k === 'overhead') s.at('boom', e, -9, 1, 'sudden', .04); }, foe: (s, e, p) => s.at('grow', p, -14, BODY[e.kind] || 1), shot: (s, e) => s.at(e.k === 'thread' || e.k === 'web' ? 'thread' : e.k === 'spark' || e.k === 'coal' ? 'flame' : 'whoosh', e, -14, 1.2), shotend: (s, e) => s.at({ spark: 'fire', coal: 'fire', snow: 'step-snow', thread: 'thread-snap', web: 'web' }[e.k] || 'thump', e, -17, 1.2), webbed: (s, e, p) => s.at('web', p, -13),
  gift: (s, e) => { if (e.k === 'dash') s.at('dash', e, -11); else if (e.k === 'spark') s.at('flame', e, -11, 1.3); else if (e.k === 'frost') { s.at('ice', e, -10); s.at('whoosh', e, -18, .8); } else if (e.k === 'icePath') s.at('ice', e, -10, .85); else if (e.k === 'littleSun') s.at('gather', e, -12); else if (e.k === 'windRun') s.at('dash', e, -10, .8); }, slam: (s, e) => { s.at('slam', e, -6, 1, 'sudden'); s.at('boom', e, -8, .9, 'sudden'); s.at('rumble', e, -14, 1.2, 'world', .08); }, sun: (s, e) => { s.at('bloom', e, -8, 1.1, 'sudden'); s.at('fire', e, -10, .8); }, notyet: (s, e, p) => s.at('tick', p, -20, .7),
  lift: (s, e, p) => s.at('rumble', p, -17, 1.4), putdown: (s, e, p) => s.at('body', p, -13, .8), throw: (s, e, p) => s.at('whoosh', p, -11, .7), thrown: (s, e, p) => s.at('whoosh', p, -10, .8), thud: (s, e) => s.at('boom', e, -9, 1.1), bump: (s, e, p) => s.at('thump', p, -14, .8), use: (s, e, p) => s.at('knock', p, -19), climbup: (s, e, p) => s.at('step-stone', p, -15, .9), melted: (s, e, p) => s.at('splash', p || e, -16, 1.2),
  splash: (s, e) => { s.at('plunge', e, -9, 1, 'sudden'); s.at('splash', e, -13, .9, 'world', .3); }, fell: (s, e, p) => s.at('swap', p, -16, .8), caughtup: (s, e, p) => s.at('swap', p, -20), swap: (s, e, p) => s.at('swap', p, -17), learned: (s) => { if (s.clock - (s.learnedAt ?? -9) < 2) return; s.learnedAt = s.clock; s.score.family(); s.at('gold', null, -13, 1, 'world'); }, magicFull: (s) => s.at('chime', null, -13, 1.2), allTogether: (s, e) => { s.clear(); s.score.family(); s.at('boom', e, -5, .8, 'sudden', .5); s.at('bloom', e, -6, .8, 'sudden', .5); s.at('guardian_freed', e, -12, 1, 'world', .7); }, dragon: (s, e) => { gifted(s, e); s.at({ gale: 'dash', greatFlame: 'fire', greatFreeze: 'ice', mightyPush: 'slam' }[e.k] || 'boom', e, -8, .8, 'sudden', .15); },
  together: (s) => { s.clear(); s.score.family(); }, fight: () => {}, fightWon: (s) => s.at('gold', null, -17, .9), beast: (s, e, p) => s.at('roar', p || (e.x !== undefined ? e : null), -10, .8), found: (s) => s.at('gold', null, -12, 1.1), checkpoint: (s) => { s.at('flame', null, -17, 1.2); s.at('chime', null, -15); }, hint: (s) => s.at('chirp', null, -18), solved: (s) => s.at('chime', null, -14, 1.12), step: (s) => s.at('chime', null, -17, 1.33), turned: (s) => s.at('swap', null, -16, .7), again: (s) => s.at('swap', null, -16, .7), chapterEnd: (s) => s.at('level_done', null, -13), frozen: () => {},
  land: (s, e, p) => { const f = FEET[e.id]; if (!p) return; const w = Math.min(1, (e.v - 5) / 14); s.at('step-' + (STEP[e.surf] || 'earth'), p, (f ? f.v + 7 : -16) + 8 * w, f ? f.r * .9 : .9); if (w > .45) s.at('thump', p, -20 + 8 * w, f ? f.r : 1); }, part: (s, e, p, d) => s.part(e, d),
};
Object.assign(HEAR, MOMENTS, RIDES, CANOPY, CAVERNS); Object.assign(HEAR, frosted(HEAR)); Object.assign(HEAR, cragged(HEAR)); Object.assign(HEAR, deepened(HEAR)); Object.assign(HEAR, festive(HEAR)); Object.assign(HEAR, sided(HEAR)); const TUNES = { ...FROST_TUNES, ...CRAG_TUNES, ...DEEP_TUNES, ...YARD_TUNES }; const BIG = /^(bear-|great-|splinter|stonecrack|logdrop|howl|pup|whinny|rumble|vine-|leaves-|gust|owls|golem-|stone-|rockfall|bigbell|heart|yeti-|snowslide)/;      // what is very large is heard from far away
const PART = {
  bramble: { burning: ['fire', -9], open: ['step-leaves', -16] }, web: { burning: ['fire', -13, 1.3], open: ['web', -16] }, boulder: { breaking: ['slam', -8], open: ['rumble', -12] }, falls: { freezing: ['ice', -7, .8], frozen: ['crack', -12, 1.3] }, pool: { freezing: ['ice', -9, .9], frozen: ['crack', -13, 1.2] }, drip: { freezing: ['ice', -13, 1.2] }, span: { frozen: ['ice', -12, 1.1] }, lever: { on: ['lever', -11], off: ['lever', -13, .9] }, lamp: { lit: ['flame', -10] }, knot: { loose: ['thread', -11], done: ['thread-snap', -9] },
  crate: { open: ['knock', -9, .8] }, plate: { down: ['latch', -11, .8], up: ['latch', -15] }, culvert: { falling: ['creak', -8, .8], fallen: ['body', -7, .8] }, log: { falling: ['creak', -9], down: ['body', -7, .7] }, basket: { taken: ['berry', -14] }, stone: { up: ['rumble', -15, 1.3] }, treasure: { taken: ['gold', -11], open: ['latch', -10] },
};
// the sounds that tell something, in words
const WRITTEN = { bigbell: 'a great bell', smithbell: 'a small bell, far off', howl: 'a long howl', 'howl-low': 'a deep howl', 'pup-howl': 'a small howl', pup: 'a small whimper', 'great-breath': 'something enormous breathes', 'great-roar': 'she roars', roar: 'a roar', rumble: 'a deep rumble', rockfall: 'stones come down', snowslide: 'snow slides', stonecrack: 'stone cracks', splinter: 'wood splits', thunder: 'thunder', 'golem-step': 'heavy steps of stone', 'golem-breath': 'slow breath, like bellows', 'bear-groan': 'a very big groan', 'bear-huff': 'a very big sigh', 'bear-roar': 'a very big roar', 'yeti-hum': 'a deep hum', 'yeti-moan': 'a low, sad call', heart: 'a slow heartbeat', chick: 'a small voice', 'chick-squeak': 'a small squeak', 'chick-sneeze': 'a very small sneeze', owl: 'an owl', 'owl-short': 'an owl', owls: 'many owls', whinny: 'a horse calls', gears: 'gears turn', creak: 'wood creaks', geyser: 'water bursts up', wingbeat: 'great wings', screech: 'iron on stone', laughter: 'laughter', claps: 'clapping', anvil: 'a hammer rings', 'vine-groan': 'the vines groan', gust: 'a gust of wind', bird: 'a bird' };
export class Sound {
  constructor(set = {}) {
    this.set = set; set.volume = { voice: 1, music: .7, world: .85, sudden: .8, ...(set.volume || {}) }; const m = this.mix = new Mix(set); this.score = new Score(m); this.durations = {}; this.clock = 0; this.crackAt = -99; this.beds = []; this.places = []; this.saying = null; this.g = null; this.barks = new Barks(set); this.feet = {}; this.state = 'calm'; this.after = 0; this.berry = 0; this.heard = [];
    m.index().then(() => { for (const [k, v] of Object.entries(m.voices || {})) this.durations[k] = v.t; });
    // browsers keep quiet until somebody has touched something
    const wake = () => this.unlock(); for (const k of ['pointerdown', 'keydown', 'touchend']) globalThis.addEventListener && addEventListener(k, wake, { passive: true });
  }
  unlock() { const m = this.mix; if (!m.ctx) { m.open(); if (!m.ctx) return; this.score.open(); m.index().then(() => m.load(['sfx/menu_ok', 'sfx/menu_back', 'sfx/swap', 'fx/tick-1', 'fx/tick-2', 'fx/tick-3'])); if (this.wants) { const w = this.wants; this.wants = null; this.track(w); } } if (m.ctx.state !== 'running') m.ctx.resume().catch(() => {}); }
  levels() { this.mix.levels(); }
  sleep() { if (this.mix.ctx) this.mix.ctx.suspend().catch(() => {}); for (const t of [this.now, this.old]) if (t && t.el) t.el.pause(); }
  wake() { if (!this.mix.ctx) return; this.mix.ctx.resume().catch(() => {}); if (this.now && this.now.el) this.now.el.play().catch(() => {}); }
  duck(on) { this.mix.hold(on); }
  ui(name) { const k = { move: ['tick', -24], ok: ['menu_ok', -20], back: ['menu_back', -20], no: ['tick', -19] }[name]; if (k) this.mix.play(k[0], { v: k[1], bus: 'ui', rate: name === 'no' ? .7 : 1, exact: name !== 'move' }); }
  clear() { const m = this.mix, t = m.now(); for (const l of m.live) if (l.end > t && !l.voice) l.gain.gain.setTargetAtTime(0, t, .03); m.live = []; }
  // what matters is written as well, with an arrow when it comes from where nobody is looking
  caption(text, p, rest = 9) { if (!this.set.captions || !this.onCaption) return; const t = this.clock, T = this.told = this.told || {}; if (t - (T[text] ?? -99) < rest || t - (T.last ?? -99) < 2.6) return; let way = ''; if (p && p.x !== undefined && !this.seen(p)) { const a = this.mix.at, c = this.fwd || { x: 0, z: 1 }, x = p.x - a.x, z = p.z - a.z, side = z * c.x - x * c.z, on = x * c.x + z * c.z; way = Math.hypot(x, z) < 3 ? '' : Math.abs(side) > Math.abs(on) ? (side > 0 ? 'right' : 'left') : 'behind'; } T[text] = T.last = t; this.onCaption(text, way); }
  at(name, p, v = -12, rate = 1, bus = 'world', after = 0) { const w = WRITTEN[name]; if (w && v > -21) this.caption(w, p); return this.mix.play(name, { p, v, rate, bus, after, ref: BIG.test(name) ? 18 : 7 }); }
  // ---- the long pieces: they are played from the file as they come, not unpacked into memory
  music(name) { this.where = 'menu'; this.track(name); }
  track(name, o = {}) {
    if (this.now && this.now.name === name) { this.level(o); return; } const m = this.mix; if (!m.ctx) { this.wants = name; return; } const c = m.ctx, old = this.now; if (old) this.drop(old, o.fade || 1.6); this.now = null; if (!name) return; const info = (m.tracks || {})[name] || { lufs: -16, loop: [0, 60] }, [a, s] = m.stream(name);
    const f = c.createBiquadFilter(), g = c.createGain(); f.type = 'lowpass'; f.frequency.value = 19000; g.gain.value = 0; s.connect(f); f.connect(g); g.connect(m.b.music); const t = this.now = { name, el: a, g, f, info, base: dB(-21 - info.lufs) }; a.play().catch(() => {}); if (o.from) a.currentTime = o.from; this.level({ in: 1.2, ...o });
  }
  level({ v = 0, dark = 19000, in: tau = .6 } = {}) { const t = this.now; if (!t) return; const c = this.mix.now(), k = v + ':' + dark; if (t.k === k) return; t.k = k; t.g.gain.setTargetAtTime(t.base * dB(v), c, tau / 2); t.f.frequency.setTargetAtTime(dark, c, tau); }
  drop(t, s = 1.5) { t.g.gain.cancelScheduledValues(this.mix.now()); t.g.gain.setTargetAtTime(0, this.mix.now(), s / 3); setTimeout(() => { t.el.pause(); t.el.removeAttribute('src'); t.el.load(); t.g.disconnect(); }, s * 1000 + 400); }
  // the place where the piece turns back, on the bar, by a short crossfade of the piece with itself
  turnBack() { const t = this.now; if (!t || !t.info.loop || t.el.paused) return; const [a, b] = t.info.loop; if (t.el.currentTime >= b - .06) { const k = t.k, over = t.el.currentTime - b; this.now = null; this.track(t.name, { from: Math.max(0, a + over), in: .12 }); if (this.now) { this.now.k = ''; this.now.g.gain.setTargetAtTime(t.g.gain.value, this.mix.now(), .05); this.now.k = k; } this.drop(t, .5); } }
  quiet(s = 1) { if (this.now) { this.drop(this.now, s); this.now = null; } this.wants = null; this.score.set(0); this.score.drum = 0; for (const b of this.beds) b.stop(); for (const b of this.places) b.b.stop(); this.beds = []; this.places = []; this.hush(); this.g = null; }
  // ---- voices
  voice(id, p = null) {
    const m = this.mix; if (!m.ctx || m.voices && !m.voices[id]) return; const tk = (this.sayN = (this.sayN || 0) + 1); this.hush(); m.get('voice/' + id).then((b) => { if (!b || tk !== this.sayN || !m.ctx) return; const c = m.ctx, s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.connect(g); let out = g; const h = p ? m.hear(p, 16) : null; if (h && Math.abs(h.pan) > .05) { const q = c.createStereoPanner(); q.pan.value = h.pan * .55; g.connect(q); out = q; } if (h) g.gain.value = Math.max(.6, h.g); out.connect(m.b.voice); if (m.conv) { const w = c.createGain(); w.gain.value = .16; out.connect(w); w.connect(m.echoIn); } const v = this.saying = { id, s, g, t0: c.currentTime, len: b.duration }; m.talk(1); s.onended = () => { m.talk(0); if (this.saying === v) this.saying = null; }; s.start(); });
  }
  // take back one line, also when its file is still on the way
  unsay(id) { if (this.saying) { if (this.saying.id === id) this.hush(); } else this.sayN = (this.sayN || 0) + 1; }
  hush() { const v = this.saying; if (!v) return; this.saying = null; const t = this.mix.now(); v.g.gain.setTargetAtTime(0, t, .03); try { v.s.stop(t + .15); } catch { /* it had ended */ } }
  // how far the mouth is open now, for the one who speaks
  jaw() { const v = this.saying; if (!v) return 0; const l = this.mix.voices[v.id]; if (!l || !l.j) return 0; const x = (this.mix.now() - v.t0) * 20, i = Math.floor(x), q = (n) => (parseInt(l.j[n] || '0', 36) || 0) / 35; return q(i) + (q(i + 1) - q(i)) * (x - i); }
  // ---- a chapter
  async chapter(id, plan) {
    const m = this.mix, P = this.plan = planFor(id, plan || {}); await m.index(); if (!m.ctx) { this.unlock(); if (!m.ctx) return; } m.drop(/^(voice|bed)\//); const mine = Object.keys(m.voices).filter((k) => new RegExp(`^${id.replace('.', '\\.')}[a-z]`).test(k)); await Promise.all([m.load(m.effects()), m.load(P.beds.concat([P.rush || 'rush', 'binding'], P.also || [], P.slide ? ['slide'] : [], 'indoors', P.sources.map((s) => s[0]), P.falls ? ['waterfall'] : []).map((b) => 'bed/' + b)), m.load(mine.slice(0, 24).map((k) => 'voice/' + k))]); m.load([...mine.slice(24), ...Object.keys(m.voices).filter((k) => /^b\./.test(k))].map((k) => 'voice/' + k), 3); m.echo(P.echo);
  }
  start(g) {
    this.g = g; this.held = 0; this.hot = 0; this.tr = {}; const m = this.mix, P = this.plan || planFor(g.def.id); this.feet = {}; this.barks = new Barks(this.set); this.state = ''; this.after = 0; this.berry = Object.keys(g.s.found || {}).length; if (!m.ctx) return; this.beds = P.beds.map((n) => ({ ...m.bed(n), vol: -7 })); for (const b of this.beds) { b.g.gain.setTargetAtTime(dB(b.vol), m.now(), 1); } this.bind = m.bed('binding'); this.rush = m.bed(P.rush || 'rush'); this.beds.push(this.bind, this.rush); this.bedV = 0; this.slide = P.slide ? m.bed('slide') : null; if (this.slide) this.beds.push(this.slide); this.room = g.def.beats.some((b) => b.film === 'castle') ? m.bed('indoors') : null; if (this.room) this.beds.push(this.room); this.places = (P.sources || []).map(([n, d, side, ref]) => { const p = g.world.at(d, side), b = m.bed(n); return { b, ref, p: { x: p.x, y: g.world.height(p.x, p.z) + 1, z: p.z } }; });
    if (P.falls) for (const d of Object.values(g.def.parts)) if (d.k === 'falls') this.places.push({ b: m.bed('waterfall'), ref: 5, p: { x: d.x, y: (d.y ?? g.world.height(d.x, d.z)) + 1.5, z: d.z } });
    this.score.with = P.score; this.where = 'play';
  }
  warn(e, p) {
    const f = this.g.s.foes.find((q) => q.id === e.id), k = f ? f.kind : ''; const r = BODY[k] || 1, w = Math.max(.25, e.time || .6), put = (n, v, rate, after) => this.at(n, p, v, rate, 'world', after); if (this.set.captions && this.onCaption && f && !this.seen(f)) this.caption('something gathers', f, 4);
    if (k === 'archer') { put('thread', -12, .8, 0); put('thread', -11, 1, w * .33); put('thread', -10, 1.25, w * .66); } else if (k === 'guard' || f && f.h > 1.9) { put('ward', -10, r * .8, 0); put('creak', -15, r, w * .3); } else if (e.shape === 'link' || e.shape === 'call') put('chime', -13, .7, 0); else { put('tick', -9, r, 0); put('tick', -8, r * 1.12, Math.min(.16, w * .3)); }
  }
  seen(f) { const a = this.mix.at, c = this.fwd || { x: 0, z: 1 }, x = f.x - a.x, z = f.z - a.z; return (x * c.x + z * c.z) / (Math.hypot(x, z) || 1) > .35; }
  part(e, d) {
    if (!d) return; if (d.k === 'berry' && e.st === 'taken') { this.at('berry', d, -19); this.score.one(this.berry++); return; } const r = (CAVERN_PART[d.see] || FROST_PART[d.see] || CRAG_PART[d.see] || DEEP_PART[d.see] || YARD_PART[d.see] || PART[d.k] || {})[e.st]; if (r) this.at(r[0], d, r[1], r[2] || 1, r[1] > -9 ? 'sudden' : 'world'); else if (d.k === 'knot' && e.st === 'tight') this.at('wrong', d, -22); if (d.k === 'falls' || d.k === 'pool') for (const q of this.places) if (Math.hypot(q.p.x - d.x, q.p.z - d.z) < (this.plan.falls ? 3 : 14)) { if (e.st === 'frozen') q.off = 1; else if (e.st !== 'freezing') q.off = 0; }
  }
  events(g, ev) {
    this.g = g; for (const e of ev) {
      if (e.e === 'line') { const w = this.who(e.id); this.voice(e.id, w && g.s.heroes[w]); this.storyTill = this.clock + e.len; continue; } if (e.e === 'skipped') { this.hush(); this.storyTill = 0; continue; } if (e.e === 'fightWon') this.after = 5;
      if (e.e === 'boon') { boonSound(this, e); continue; } const f = HEAR[e.e]; if (!f) continue; const d = e.e === 'part' || e.part ? g.def.parts[e.part || e.id] : null, p = e.x !== undefined ? e : d || (e.id && (g.s.heroes[e.id] || g.s.foes.find((q) => q.id === e.id))) || null; f(this, e, p, d);
    }
    this.pending = this.pending ? this.pending.concat(ev) : ev;
  }
  who(id) { return this.whoOf ? this.whoOf(id) : ''; }
  update(g, dt, view) {
    this.clock += dt; const m = this.mix, s = g.s, P = this.plan || {}; if (view) { m.listen(view.cam3); const e = view.cam3.matrixWorld.elements; this.fwd = { x: -e[8], z: -e[10] }; } this.steps(g, dt); tread(this, g, dt); heart(this, g, dt); cold(this, g, dt); city(this, g, dt); deep(this, g, dt); evening(this, g, dt); aside(this, g, dt); opening(this, g, dt);
    const talking = this.clock < (this.storyTill || 0) || !!this.saying && !/^b\./.test(this.saying.id); const b = this.barks.step(g, this.pending || [], dt, talking || s.queue.length > 0); this.pending = null; if (b) { const len = (this.durations[b.id] || 1.6) + .2; this.barks.spoke(len); this.voice(b.id, s.heroes[b.who]); if (this.onBark) this.onBark(b.id, len); }
    if (!m.ctx) return; this.turnBack(); this.score.update(); little(this, g, dt, view && view.nest, talking); this.air(g); for (const q of this.places) { const h = m.hear(q.p, q.ref), v = q.off ? 0 : h.g * .5; q.b.g.gain.setTargetAtTime(v, m.now(), .25); q.b.p.pan.value = h.pan; q.b.f.frequency.value = 2500 + 15000 * h.g; }
    this.follow(g, dt, P); if (P.birds && !g.fighting() && Math.random() < dt * .09 * P.birds) { const a = Math.random() * 6.28; this.at('bird', { x: m.at.x + Math.sin(a) * 14, y: m.at.y + 5, z: m.at.z + Math.cos(a) * 14 }, -17, .85 + Math.random() * .4); }
    if (P.owls && !g.fighting() && Math.random() < dt * .11) { const a = Math.random() * 6.28; this.at(Math.random() < .6 ? 'owl' : 'owl-short', { x: m.at.x + Math.sin(a) * 13, y: m.at.y + 4, z: m.at.z + Math.cos(a) * 13 }, -17, .85 + Math.random() * .3); }
  }
  // the feet: one step for each stretch of ground, by the size of the leg and what it lands on
  steps(g, dt) {
    if (g.def.guise) return;   // somebody else's feet
    for (const id of HEROES) { const h = g.s.heroes[id], F = g.def.little ? CLAWS : FEET[id], v = Math.hypot(h.vx, h.vz), q = this.feet[id] = this.feet[id] || { d: 0 }; if (!h.on || h.caught || v < .5) { q.d = F.n * .3; continue; } const len = F.n * (v > 3 ? .62 : .4); q.d += v * dt; if (q.d < len) continue; q.d -= len; const wet = h.wet > .05, k = wet ? 'water' : STEP[h.surf] || (g.def.id[0] === '1' || g.def.id === '0' ? 'leaves' : 'stone'); this.mix.play('step-' + k, { p: h, v: F.v + (v > 3 ? 4 : 0) - (g.isPlayer(id) ? 0 : 4), rate: F.r, wet: .3 }); }
    for (const f of g.s.foes) { if (f.gone || f.hidden || f.h < 1.9) continue; const v = Math.hypot(f.vx, f.vz), q = this.feet[f.id] = this.feet[f.id] || { d: 0 }; q.d += v * dt; if (q.d > f.h * .55) { q.d = 0; this.at('thump', f, -15 + Math.min(6, f.h * 2), BODY[f.kind] || .8); } }
  }
  // the air going by: on anything ridden, on a Wind Run, in a glide
  air(g) {
    if (!this.rush) return; const l = g.leader(), q = g.s.mount, v = q ? q.sp || 0 : Math.hypot(l.vx, l.vz) + (l.on ? 0 : Math.max(0, -l.vy) * .5), k = Math.max(0, Math.min(1, (v - 7) / 11)), t = this.mix.now(); this.rush.g.gain.setTargetAtTime(k * k * .9, t, .3); this.rush.f.frequency.setTargetAtTime(900 + 6000 * k, t, .3);
  }
  // calm, curious, trouble, after: the music goes where the play goes
  follow(g, dt, P) {
    const s = g.s, b = g.def.beats[s.beat.i], fight = g.fighting() || !!s.chase || (this.hot = s.beast && s.beast.st !== 'rest' ? this.clock + 7 : this.hot || 0) > this.clock, nm = this.held ? 'none' : s.scene && s.scene.film === 'castle' ? 'none' : b && b.music, near = s.foes.reduce((a, f) => (f.gone || f.hidden ? a : Math.min(a, Math.hypot(f.x - this.mix.at.x, f.z - this.mix.at.z))), 99), tied = Object.entries(g.def.parts || {}).reduce((a, [id, d]) => (d.k === 'knot' && s.parts[id].st !== 'done' ? Math.min(a, Math.hypot(d.x - this.mix.at.x, d.z - this.mix.at.z)) : a), 99); if (this.bind) this.bind.g.gain.setTargetAtTime(.32 / (1 + (Math.min(near, tied) / 7) ** 2), this.mix.now(), .4);
    if (this.after > 0 && !fight) this.after -= dt; const st = fight ? 'trouble' : this.after > 0 ? 'after' : s.scene ? 'scene' : b && s.beat.st === 'on' && (b.k === 'puzzle' || b.k === 'gate') ? 'curious' : 'calm', away = P.leaving ? HEROES.filter((id) => s.heroes[id].taken).length : 0, key = st + (nm || '') + away; if (key === this.state) return; this.state = key; const T_ = P.track, S = this.score;
    if (nm === 'none' || P.quiet) { this.track(null, { fade: 3 }); S.set(0); S.drum = 0; return; } if (TUNES[nm]) { const q = TUNES[nm], name = q.track ? T_ : q.pick ? q.pick(this) : q.name; this.track(name || null, name ? { v: (q.v || 0) - (s.scene ? 5 : 0), fade: 1.5 } : { fade: 2 }); S.set(q.score || 0, { with: q.with || P.score, tempo: q.tempo || 84, loud: q.loud }); S.drum = q.drum || 0; return; } if (nm && nm !== 'low') { this.track(nm, { v: 0, fade: 1.5 }); S.set(0); S.drum = 0; return; } if (st === 'trouble') { if (nm !== 'low') { this.track(P.fight || T_, { v: 0, fade: 1 }); S.set(0); S.drum = 0; } else { this.track(null, { fade: 2 }); S.set(1, { tempo: 92 }); S.drum = .8; } } else if (st === 'after') { this.track(null, { fade: 2.5 }); S.set(0); S.drum = 0; } else if (P.leaving) { S.drum = 0; this.track(null, { fade: 2.5 }); S.set(away > 2 ? 1 : 3, { with: P.score.slice(0, 4 - away), tempo: 76 }); } else { S.drum = 0; const thin = P.sparse; if (T_) this.track(T_, { v: st === 'scene' ? -9 : -5, dark: st === 'scene' ? 1400 : 2600, fade: 2.5 }); else this.track(null, { fade: 2.5 }); S.set(st === 'curious' ? (thin ? 1 : 2) : T_ ? 0 : 1, { with: P.score, tempo: st === 'curious' ? 100 : 84 }); }
  }
}
export { TUNE, T, COARSE };
