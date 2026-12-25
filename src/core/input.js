// Controllers, keyboard and mouse, and fingers become the same few buttons for up to four players.
// Movement comes out relative to the screen; the camera turns it into the world's directions.
export const ACTIONS = ['a', 'b', 'x', 'y', 'rb', 'lb', 'rt', 'lt', 'way', 'map', 'pause', 'pick1', 'pick2', 'pick3', 'pick4'];
export const PAD = { a: [0], b: [1], x: [2], y: [3], lb: [4], rb: [5], lt: [6], rt: [7], map: [8], pause: [9], way: [11], pick1: [12], pick2: [15], pick3: [13], pick4: [14], all: [] };
export const KEYS = { a: ['Space'], b: ['KeyL', 'ShiftLeft', 'ShiftRight'], x: ['KeyJ', 'Mouse0'], y: ['KeyK', 'Mouse2'], rb: ['KeyE'], lb: ['Tab'], rt: ['KeyF'], lt: ['KeyC'], way: ['KeyV'], map: ['KeyM'], pause: ['Escape', 'KeyP'], pick1: ['Digit1'], pick2: ['Digit2'], pick3: ['Digit3'], pick4: ['Digit4'], all: ['KeyG'] };
export const PICKS = { pick1: 'joshua', pick2: 'daniel', pick3: 'vanessa', pick4: 'michael' };
// one hand is enough: everything within reach of the left or of the right one. On a controller the free stick is not needed, because the camera looks where the road goes
export const HANDS = {
  left: { pad: { a: [6], x: [4], y: [12], b: [13], rb: [15], lb: [14], rt: [10], lt: [], all: [10], way: [], map: [], pause: [8], pick1: [], pick2: [], pick3: [], pick4: [] }, keys: { a: ['Space'], b: ['ShiftLeft'], x: ['KeyE'], y: ['KeyQ'], rb: ['KeyF'], lb: ['Tab'], rt: ['KeyR'], lt: ['KeyC'], way: ['KeyV'], map: ['KeyX'], pause: ['Escape'] } },
  right: { pad: { a: [7], x: [5], y: [3], b: [1], rb: [0], lb: [2], rt: [11], lt: [], all: [11], way: [], map: [], pause: [9], pick1: [], pick2: [], pick3: [], pick4: [] }, keys: { a: ['Space'], b: ['KeyH'], x: ['KeyU'], y: ['KeyO'], rb: ['KeyP'], lb: ['KeyY'], rt: ['KeyN'], lt: ['KeyM'], way: ['KeyB'], map: ['Comma'], pause: ['Escape', 'Backspace'], pick1: ['Digit7'], pick2: ['Digit8'], pick3: ['Digit9'], pick4: ['Digit0'], all: ['KeyG'] } },
};
const IJKL = { up: ['KeyI', 'ArrowUp'], down: ['KeyK', 'ArrowDown'], left: ['KeyJ', 'ArrowLeft'], right: ['KeyL', 'ArrowRight'] };
const DIR = { up: ['KeyW', 'ArrowUp'], down: ['KeyS', 'ArrowDown'], left: ['KeyA', 'ArrowLeft'], right: ['KeyD', 'ArrowRight'] };
export const empty = () => ({ mx: 0, my: 0, lx: 0, ly: 0, ...Object.fromEntries(ACTIONS.map((a) => [a, 0])), menu: {} });

export class Input {
  constructor({ win = globalThis.window, pads = () => (globalThis.navigator && navigator.getGamepads ? [...navigator.getGamepads()] : []), settings = {} } = {}) {
    this.keys = new Set(); this.pads = pads; this.touchable = !!(globalThis.navigator && navigator.maxTouchPoints > 0); this.set = settings; this.last = 'keys'; this.touch = empty(); this.touching = false; this.mouse = { x: 0, y: 0 }; this.join = []; this.lost = ''; this.players = [{ dev: 'any' }]; this.was = []; this.rep = []; this.toggled = {}; this.fresh = {}; this.taps = [];
    if (win) this.listen(win);
  }
  listen(win) {
    win.addEventListener('keydown', (e) => { if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName || '')) return; this.keys.add(e.code); if (!this.claimed('keys')) this.last = 'keys'; if (/^(Space|Tab|Arrow)/.test(e.code)) e.preventDefault(); });
    win.addEventListener('keyup', (e) => this.keys.delete(e.code)); win.addEventListener('blur', () => { this.keys.clear(); this.touch = empty(); });
    win.addEventListener('contextmenu', (e) => e.preventDefault());
    win.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse' && e.target && e.target.tagName === 'CANVAS') { this.keys.add('Mouse' + e.button); if (!this.claimed('keys')) this.last = 'keys'; } });
    win.addEventListener('pointerup', (e) => { if (e.pointerType === 'mouse') this.keys.delete('Mouse' + e.button); });
    win.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && (e.buttons & 4 || globalThis.document && document.pointerLockElement)) { this.mouse.x += e.movementX; this.mouse.y += e.movementY; } });
  }
  // the keys and the screen belong to the first player until somebody else has asked for them
  claimed(dev) { return this.players.some((p, n) => n && p.dev === dev); }
  bind(dev, act) { const own = this.set.binds && this.set.binds[dev]; const h = HANDS[this.set.hand]; return (own && own[act]) || (h && h[dev][act]) || (dev === 'pad' ? PAD : KEYS)[act] || []; }
  // two actions on one button is allowed, and shown
  clashes(dev) { const by = {}, out = []; for (const a of Object.keys(dev === 'pad' ? PAD : KEYS)) for (const b of this.bind(dev, a)) (by[b] = by[b] || []).push(a); for (const b in by) if (by[b].length > 1) out.push({ on: b, acts: by[b] }); return out; }
  readPad(p) {
    const r = empty(), dead = this.set.dead ?? .2, on = (i) => { const b = p.buttons[i]; return b ? (b.pressed || b.value > .45 ? 1 : 0) : 0; };
    const stick = (x, y) => { const m = Math.hypot(x, y); if (m < dead) return [0, 0]; const k = Math.min(1, (m - dead) / (.95 - dead)) / m; return [x * k, y * k]; };
    [r.mx, r.my] = stick(p.axes[0] || 0, -(p.axes[1] || 0)); [r.lx, r.ly] = stick(p.axes[2] || 0, p.axes[3] || 0); if (this.set.hand === 'right') [r.mx, r.my, r.lx, r.ly] = [r.lx, -r.ly, r.mx, -r.my];
    for (const a of ACTIONS) for (const i of this.bind('pad', a)) if (on(i)) r[a] = 1; if (this.bind('pad', 'all').some(on)) r.rt = r.lt = 1; return r;
  }
  readKeys() {
    const r = empty(), k = this.keys, on = (l) => l.some((c) => k.has(c)), D = this.set.hand === 'right' ? IJKL : DIR; r.mx = (on(D.right) ? 1 : 0) - (on(D.left) ? 1 : 0); r.my = (on(D.up) ? 1 : 0) - (on(D.down) ? 1 : 0); if (r.mx && r.my) { r.mx *= .7071; r.my *= .7071; }
    for (const a of ACTIONS) if (on(this.bind('keys', a))) r[a] = 1; if (on(this.bind('keys', 'all'))) r.rt = r.lt = 1; r.lx = this.mouse.x * .06; r.ly = this.mouse.y * .06; this.mouse.x = this.mouse.y = 0; if (!HANDS[this.set.hand]) { if (k.has('KeyR')) r.lx += 1; if (k.has('KeyQ')) r.lx -= 1; } r.enter = k.has('Enter') ? 1 : 0; return r;
  }
  // a short touch on something: it counts as held for a moment, so that no frame, fast or slow, can miss it.
  // It belongs to whoever plays on the screen, and a click of the mouse to the first player
  tap(acts, mouse = false, secs = .1) { this.taps.push({ acts: [].concat(acts), t: secs, dev: mouse ? '' : 'touch' }); }
  tapped(r, n, dt) { const seat = Math.max(0, this.players.findIndex((p) => p.dev === 'touch')); for (const q of this.taps) if (n === (q.dev ? seat : 0)) { for (const a of q.acts) r[a] = 1; q.t -= dt; } this.taps = this.taps.filter((q) => q.t > 0); }
  // once for each frame drawn; returns one entry for each player who has joined
  poll(dt) {
    const pads = this.pads().filter((p) => p && p.connected !== false), out = []; this.join = []; this.padCount = pads.length;
    const busy = (r) => r.mx || r.my || r.lx || r.ly || ACTIONS.some((a) => r[a]); const read = pads.map((p) => ({ i: p.index, r: this.readPad(p) })); const claimed = this.players.slice(1).map((p) => p.dev); for (const q of read) if (busy(q.r) && !claimed.includes('pad' + q.i)) this.last = 'pad';
    const add = (a, b) => { if (Math.hypot(b.mx, b.my) > Math.hypot(a.mx, a.my)) { a.mx = b.mx; a.my = b.my; } a.lx += b.lx; a.ly += b.ly; for (const k of ACTIONS) a[k] = a[k] || b[k]; a.enter = a.enter || b.enter; };
    this.players.forEach((pl, n) => { const r = empty(); if (n === 0) { if (!claimed.includes('keys')) add(r, this.readKeys()); if (this.touching && !claimed.includes('touch')) { add(r, this.touch); this.touch.lx = this.touch.ly = 0; this.last = 'touch'; } const mine = read.filter((q) => !claimed.includes('pad' + q.i)); if (mine.length) { if (pl.pad === undefined || !mine.some((q) => q.i === pl.pad)) { const b = mine.find((q) => busy(q.r)); if (b) pl.pad = b.i; } const q = mine.find((q) => q.i === pl.pad); if (q) add(r, q.r); } } else if (pl.dev === 'keys') add(r, this.readKeys()); else if (pl.dev === 'touch') { add(r, this.touch); this.touch.lx = this.touch.ly = 0; } else { const q = read.find((q) => 'pad' + q.i === pl.dev); if (q) add(r, q.r); } this.tapped(r, n, dt); out.push(this.finish(r, n, dt)); });
    // somebody else presses A: they would like to play. X or Y: they would like to be the firefly
    for (const q of read) if ((q.r.a || q.r.x || q.r.y) && this.players[0].pad !== undefined && q.i !== this.players[0].pad && !claimed.includes('pad' + q.i)) this.join.push({ dev: 'pad' + q.i, as: q.r.a ? 'hero' : 'fly' });
    const gone = this.players.filter((p) => p.pad !== undefined && !read.some((q) => q.i === p.pad) || /^pad/.test(p.dev) && !read.some((q) => 'pad' + q.i === p.dev)); if (gone.length && this.last === 'pad') this.lost = 'pad'; else if (!gone.length) this.lost = ''; if (gone.length) for (const p of gone) if (p.dev === 'any') p.pad = undefined;
    return out;
  }
  finish(r, n, dt) {
    const was = this.was[n] || {}, rep = this.rep[n] = this.rep[n] || {};
    if (this.set.holdToTap) { const T = this.toggled[n] = this.toggled[n] || {}; for (const k of ['b', 'rb']) { if (r[k] && !was['_' + k]) T[k] = !T[k]; const raw = r[k]; r[k] = T[k] ? 1 : 0; r['_' + k] = raw; } }
    const now = { up: r.my > .5 || (r.pick1 && this.last === 'pad'), down: r.my < -.5 || (r.pick3 && this.last === 'pad'), left: r.mx < -.5 || (r.pick4 && this.last === 'pad'), right: r.mx > .5 || (r.pick2 && this.last === 'pad'), ok: r.a || r.enter, back: r.b, pause: r.pause, map: r.map, x: r.x, y: r.y, lb: r.lb, rb: r.rb };
    for (const k in now) { if (now[k] && !was[k]) { r.menu[k] = 1; rep[k] = .42; } else if (now[k] && /up|down|left|right/.test(k)) { rep[k] -= dt; if (rep[k] <= 0) { r.menu[k] = 1; rep[k] = .13; } } }
    this.was[n] = { ...now, _b: r._b, _rb: r._rb }; return r;
  }
  addPlayer(dev, as = 'hero') { if (this.players.length < 4 && !this.players.some((p) => p.dev === dev)) { this.players.push({ dev, as }); return this.players.length - 1; } return -1; }
  dropPlayer(n) { if (n > 0) { this.players.splice(n, 1); this.was.splice(n, 1); this.rep.splice(n, 1); } }
  rumble(n, strong, weak, ms) { const k = this.set.rumble ?? .8; if (!k) return; const pl = this.players[n] || {}, i = pl.dev === 'any' ? pl.pad : +String(pl.dev).slice(3), p = this.pads().find((q) => q && q.index === i), v = p && p.vibrationActuator; if (v && v.playEffect) try { const q = v.playEffect('dual-rumble', { duration: ms, strongMagnitude: strong * k, weakMagnitude: weak * k }); if (q && q.catch) q.catch(() => {}); } catch { /* not offered here */ } }
}
// from the screen's directions to the world's, for a camera that looks along yaw; and the picked hero by name
export function toWorld(r, yaw) { const s = Math.sin(yaw), c = Math.cos(yaw), o = { mx: r.my * s - r.mx * c, mz: r.my * c + r.mx * s, pick: '' }; for (const k of ['a', 'b', 'x', 'y', 'rb', 'lb', 'rt', 'lt']) o[k] = r[k]; for (const k in PICKS) if (r[k]) o.pick = PICKS[k]; return o; }
