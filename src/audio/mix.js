// The sound of the game as one desk: five faders, one echo, a gentle limiter, and a place in space for everything.
const A = 'assets/audio/', dB = (v) => 10 ** (v / 20);
export const ECHO = {   // seconds, how dark, how soon, how much
  none: [0, 0, 0, 0], woods: [.9, 2600, .012, .13], cottage: [.45, 3200, .006, .16], canopy: [1.3, 3400, .02, .1], cavern: [4, 2200, .03, .3], ice: [2.4, 7500, .018, .26], crag: [1.8, 2800, .06, .16], stone: [2.8, 3000, .02, .26], heart: [6, 2000, .035, .34], hall: [3.2, 4200, .025, .28],
};
export class Mix {
  constructor(set) { this.set = set; this.bufs = new Map(); this.list = { fx: {}, bed: {}, note: {} }; this.last = {}; this.live = []; this.at = { x: 0, y: 0, z: 0, rx: 1, rz: 0 }; this.max = matchMedia && matchMedia('(pointer:coarse)').matches ? 20 : 32; this.talkers = 0; this.log = null; }
  get on() { return !!this.ctx; }
  now() { return this.ctx ? this.ctx.currentTime : 0; }
  open(ctx = null) {
    if (this.ctx) return; const C = globalThis.AudioContext || globalThis.webkitAudioContext; if (!ctx && !C) return; const c = this.ctx = ctx || new C({ latencyHint: 'interactive', sampleRate: 44100 }), g = (v = 1) => { const n = c.createGain(); n.gain.value = v; return n; };
    this.b = { voice: g(), music: g(), world: g(), sudden: g(), ui: g() }; this.duck = { music: g(), world: g(), sudden: g() }; this.master = g(); this.night = c.createDynamicsCompressor(); this.limit = c.createDynamicsCompressor(); Object.entries({ threshold: -6, knee: 4, ratio: 20, attack: .001, release: .16 }).forEach(([k, v]) => { this.limit[k].value = v; });
    this.b.voice.connect(this.master); this.b.ui.connect(this.master); for (const k of ['music', 'world', 'sudden']) { this.b[k].connect(this.duck[k]); this.duck[k].connect(this.master); } this.echoIn = g(); this.echoOut = g(0); this.echoOut.connect(this.duck.world); this.out = g(); this.master.connect(this.night); this.night.connect(this.out); this.mono = g(); this.out.connect(this.mono); this.mono.connect(this.limit); this.limit.connect(c.destination); this.levels();
  }
  levels() {
    if (!this.ctx) return; const v = this.set.volume, t = this.ctx.currentTime, q = (n, x) => n.gain.setTargetAtTime(x, t, .05), sq = (x) => x * x; /* the sliders as they come from the box are the measured mix: turning one up or down goes from there */ q(this.b.voice, sq(v.voice) * .84); q(this.b.music, sq(v.music / .7)); q(this.b.world, sq(v.world / .85)); q(this.b.sudden, sq(v.world / .85) * sq(v.sudden / .8)); q(this.b.ui, sq(v.world / .85) * .6);
    const n = this.night; if (this.set.night) { n.threshold.value = -34; n.ratio.value = 4; n.knee.value = 18; n.attack.value = .004; n.release.value = .25; this.out.gain.value = .9; } else { n.threshold.value = 0; n.ratio.value = 1; n.knee.value = 0; this.out.gain.value = 1; } this.mono.channelCount = this.set.mono ? 1 : 2; this.mono.channelCountMode = 'explicit';
  }
  echo(name) {
    if (!this.ctx || this.echoName === name) return; this.echoName = name; const [len, dark, pre, wet] = ECHO[name] || ECHO.none, c = this.ctx, t = c.currentTime; const old = this.conv; if (old) setTimeout(() => old.disconnect(), 900); this.echoOut.gain.setTargetAtTime(wet, t, .3); if (!len) { this.conv = null; return; }
    const sr = c.sampleRate, n = Math.ceil((len + pre) * sr), b = c.createBuffer(2, n, sr); let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 1073741823.5 - 1; };
    for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); let lp = 0; const p = Math.floor(pre * sr); for (let i = p; i < n; i++) { const u = (i - p) / sr, f = dark * Math.exp(-u / len * 1.6), k = 1 - Math.exp(-6.283 * f / sr); lp += (rnd() - lp) * k; d[i] = lp * Math.exp(-6.9 * u / len) * Math.min(1, u / .004); } for (let j = 0; j < 6; j++) { const i = p + Math.floor((.006 + .031 * j * (1 + .13 * ch) * Math.min(1, len / 2)) * sr); if (i < n) d[i] += .35 * (j % 2 ? -1 : 1) / (j + 1); } }
    const v = this.conv = c.createConvolver(); v.buffer = b; this.echoIn.connect(v); v.connect(this.echoOut);
  }
  async index() { if (this.ready) return this.ready; return (this.ready = (async () => { const j = async (f, d) => { try { return await (await fetch(A + f)).json(); } catch { return d; } }; const [fx, voices, music] = await Promise.all([j('fx.json', this.list), j('voice/lines.json', {}), j('music.json', {})]); this.list = fx; this.voices = voices; this.tracks = music; return this; })()); }
  // a file, unpacked once; keep = false for the big ones, which are let go of with their chapter
  get(path) { let p = this.bufs.get(path); if (!p) { p = fetch(A + path + '.mp3').then((r) => { if (!r.ok) throw new Error(path); return r.arrayBuffer(); }).then((a) => new Promise((ok, no) => this.ctx.decodeAudioData(a, ok, no))).then((b) => { p.b = b; return b; }).catch(() => { p.b = null; return null; }); this.bufs.set(path, p); } return p; }
  drop(re) { for (const k of this.bufs.keys()) if (re.test(k)) this.bufs.delete(k); }
  async load(paths, at = 8) { const q = [...paths]; await Promise.all(Array.from({ length: at }, async () => { while (q.length) await this.get(q.shift()); })); }
  effects() { const L = []; for (const [k, n] of Object.entries(this.list.fx)) for (let i = 1; i <= n; i++) L.push(`fx/${k}-${i}`); for (const k of OLD) L.push('sfx/' + k); for (const k in this.list.note) L.push('note/' + k); return L; }
  // how loud and from which side a thing at a place is heard
  hear(p, ref = 7) { if (!p || p.x === undefined) return { g: 1, pan: 0, d: 0 }; const a = this.at, x = p.x - a.x, y = (p.y ?? a.y) - a.y, z = p.z - a.z, d = Math.hypot(x, y, z), s = x * a.rx + z * a.rz; return { g: 1 / (1 + (Math.max(0, d - ref * .5) / ref) ** 1.4), pan: Math.max(-.85, Math.min(.85, s / (Math.hypot(x, z) + 2.5))), d }; }
  listen(cam) { const e = cam.matrixWorld.elements, a = this.at; a.x = cam.position.x; a.y = cam.position.y; a.z = cam.position.z; const l = Math.hypot(e[0], e[2]) || 1; a.rx = e[0] / l; a.rz = e[2] / l; }
  pick(name) { const n = this.list.fx[name]; if (!n) return 'sfx/' + name; let i = 1 + Math.floor(Math.random() * n); if (n > 1 && i === this.last[name]) i = i % n + 1; this.last[name] = i; return `fx/${name}-${i}`; }
  play(name, o = {}) {
    if (this.log) this.log.push([name, o.p ? +this.hear(o.p, o.ref).g.toFixed(2) : 1]); if (!this.ctx || this.ctx.state !== 'running' && !this.offline) return null; const path = this.pick(name), q = this.bufs.get(path), b = q && q.b; if (!b) return null; const h = this.hear(o.p, o.ref), gain = dB(o.v || 0) * h.g; if (gain < .006) return null; const t = this.ctx.currentTime + (o.after || 0);
    this.live = this.live.filter((l) => l.end > t); if (this.live.length >= this.max) { const m = this.live.reduce((a, l) => (l.g < a.g ? l : a)); if (m.g >= gain) return null; try { m.s.stop(); } catch { /* it had ended */ } m.end = 0; }
    const s = this.ctx.createBufferSource(), g = this.ctx.createGain(), rate = (o.rate || 1) * (o.exact ? 1 : 1 + (Math.random() - .5) * .08); s.buffer = b; s.playbackRate.value = rate; g.gain.value = gain; let n = s; if (o.low) { const f = this.ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.low; n.connect(f); n = f; } n.connect(g); let out = g; if (h.pan) { const p = this.ctx.createStereoPanner(); p.pan.value = h.pan; g.connect(p); out = p; } out.connect(this.b[o.bus || 'world']); if (o.bus !== 'ui' && this.conv) { const w = this.ctx.createGain(); w.gain.value = (o.wet ?? .5) * (.6 + Math.min(1.4, h.d / 14)); out.connect(w); w.connect(this.echoIn); }
    if (o.in) { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + o.in); } s.start(t, o.from || 0); const L = { s, g: gain, end: t + b.duration / rate, gain: g }; this.live.push(L); return L;
  }
  // a long piece, played from its file as it comes. When a chapter is being measured without a listener it is unpacked first and behaves the same
  stream(name) {
    const c = this.ctx; if (!this.offline) { const a = new Audio(); a.src = `${A}${name}.mp3`; a.preload = 'auto'; a.crossOrigin = 'anonymous'; return [a, c.createMediaElementSource(a)]; }
    const n = c.createBufferSource(), b = (this.bufs.get(name) || {}).b; if (b) n.buffer = b; let t0 = c.currentTime, on = 0, from = 0; const el = { paused: false, src: name, play: async () => { }, pause() { if (on) { try { n.stop(); } catch { /* it had ended */ } } el.paused = true; }, removeAttribute() { }, load() { }, get currentTime() { return from + c.currentTime - t0; }, set currentTime(v) { from = v; } };
    Promise.resolve().then(() => { t0 = c.currentTime; on = 1; n.start(0, from); }); return [el, n];
  }
  // a bed that goes on for ever: the file holds one round and a little of the next
  bed(name) { if (!this.ctx) return null; const c = this.ctx, g = c.createGain(), p = c.createStereoPanner(), f = c.createBiquadFilter(), T = this.list.bed[name]; g.gain.value = 0; f.type = 'lowpass'; f.frequency.value = 18000; f.connect(g); g.connect(p); p.connect(this.b.world); const o = { name, g, p, f, v: -1, s: null, stop: () => { g.gain.setTargetAtTime(0, c.currentTime, .4); setTimeout(() => { try { o.s && o.s.stop(); } catch { /* never began */ } p.disconnect(); }, 2500); } }; this.get('bed/' + name).then((b) => { if (!b) return; const s = o.s = c.createBufferSource(); s.buffer = b; s.loop = true; s.loopStart = .12; s.loopEnd = .12 + (T || b.duration - .4); s.connect(f); s.start(0, .12 + Math.random() * (s.loopEnd - .2)); }); return o; }
  talk(on) { this.talkers = Math.max(0, this.talkers + (on ? 1 : -1)); if (!this.ctx) return; const t = this.ctx.currentTime, k = this.talkers > 0, tau = k ? .05 : .2; for (const [n, v] of [['music', -9], ['world', -5], ['sudden', -5]]) this.duck[n].gain.setTargetAtTime(k ? dB(v) : 1, t, tau); }
  hold(on) { if (this.ctx) this.master.gain.setTargetAtTime(on ? .22 : 1, this.ctx.currentTime, .12); }
}
export { dB, A };
const OLD = ['berry', 'call', 'caught', 'chirp', 'chirps', 'creature_freed', 'dash', 'dizzy', 'fall', 'fire', 'gate_open', 'gold', 'guardian_freed', 'hatch', 'hit', 'hurt', 'ice', 'jump', 'knot', 'level_done', 'menu_back', 'menu_ok', 'pop', 'roar', 'slam', 'strike', 'swap', 'target', 'warning', 'web', 'whoosh', 'wrong'];
