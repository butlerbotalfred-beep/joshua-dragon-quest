// The timed part: the prologue and the Great Woods on Medium, with a clock that only runs while somebody is playing. It keeps a save of
// its own, beside the three of the family, and never touches those. Opened with timed.html, or ?timed.
export const PART = ['0', '1.1', '1.2', '1.3', '1.4', '1.5', '1.6', '1.7'], SLOT = 9;
// what the plan counted for a family on Medium, in minutes, and what the computer player needed on December 24
const PLAN = { 0: 8.9, 1.1: 9.8, 1.2: 9.8, 1.3: 8.4, 1.4: 8.9, 1.5: 9.5, 1.6: 9.1, 1.7: 9.0 }, BOT = { 0: 5.5, 1.1: 3.9, 1.2: 3.1, 1.3: 3.8, 1.4: 2.8, 1.5: 6.5, 1.6: 4.8, 1.7: 5.8 };
export const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const sum = (l) => l.reduce((a, b) => a + b, 0);

export class Timed {
  constructor(app) { this.app = app; this.sent = ''; }
  get clock() { return (this.app.me.clock = this.app.me.clock || {}); }
  row(id) { return (this.clock[id] = this.clock[id] || { play: 0, pause: 0, beats: [], again: 0, down: 0, skipped: 0, done: false, at: new Date().toISOString() }); }
  // real seconds: played, and stood still with a menu open. A gap longer than a second is a machine asleep, not a person playing
  tick(real, paused) {
    const g = this.app.game; if (!g || !(real < 1)) return; const r = this.row(g.def.id); if (r.done) return;
    if (paused) { r.pause += real; return; } const i = g.s.beat.i; r.play += real; r.beats[i] = (r.beats[i] || 0) + real;
  }
  on(ev) { const r = this.row(this.app.game.def.id); for (const e of ev) { if (e.e === 'again') r.again++; else if (e.e === 'caught') r.down++; else if (e.e === 'skipped') r.skipped++; } }
  done(id) { const r = this.row(id), g = this.app.game; if (r.done) return; r.done = true; r.beats = Array.from(r.beats, (b) => Math.round(b || 0)); r.model = Math.round(g.s.t); r.diff = g.s.diff; r.players = g.s.players.length; }
  report() { const R = this.clock, ids = PART.filter((id) => R[id] && R[id].done); return { what: 'timed part', machine: navigator.userAgent, screen: [innerWidth, innerHeight], rows: ids.map((id) => ({ id, ...R[id], play: Math.round(R[id].play), pause: Math.round(R[id].pause), plan: PLAN[id] * 60 })), minutes: +(sum(ids.map((id) => R[id].play)) / 60).toFixed(1), plan: +sum(ids.map((id) => PLAN[id])).toFixed(1), whole: ids.length === PART.length }; }
  // the Mac that serves the page keeps a copy, so nobody has to write anything down
  async send() { const o = this.report(), t = JSON.stringify(o); if (t === this.sent || !o.rows.length) return this.kept; try { const r = await fetch('/perf/timed', { method: 'POST', body: t }); this.kept = r.ok; if (r.ok) this.sent = t; } catch { this.kept = false; } return this.kept; }
  html() {
    const o = this.report(), R = this.clock, cell = (a, b, c, d, cls = '') => `<tr class="${cls}"><td>${a}</td><td>${b}</td><td>${c}</td><td>${d}</td></tr>`;
    return `<table class="times"><tr><th>Chapter</th><th>You</th><th>Plan</th><th>Computer</th></tr>${PART.map((id) => cell(`${id === '0' ? 'Prologue' : id}. ${this.app.nameOf(id)}`, R[id] ? mmss(R[id].play) + (R[id].done ? '' : ' so far') : '', mmss(PLAN[id] * 60), mmss(BOT[id] * 60))).join('')}${cell('Finished chapters together', mmss(o.minutes * 60), mmss(o.plan * 60), mmss(sum(o.rows.map((r) => BOT[r.id])) * 60), 'all')}</table><p>Only playing counts. The clock stands still in the pause menu.</p>`;
  }
  file() { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(this.report(), null, 1)], { type: 'application/json' })); a.download = 'dragon-rescue-times.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
  page() { this.send(); this.app.menus.push({ title: 'The times', cls: 'mid', bg: 'assets/ui/title.webp', html: () => this.html(), items: [{ t: 'Save them as a file', do: () => this.file() }, { t: 'Back', do: () => this.app.menus.pop() }] }); }
  async home() {
    const app = this.app, r = await app.saves.read(SLOT), d = r.data, items = [], begin = () => { app.slot = SLOT; app.me = { ...app.fresh('medium'), clock: {} }; app.play('0'); };
    if (d) { app.me = { ...app.fresh('medium'), ...d }; const all = PART.every((id) => this.clock[id] && this.clock[id].done); if (!all) items.push({ t: `Go on <small>${app.nameOf(d.chapter)}</small>`, do: () => app.continue(SLOT) }); items.push({ t: 'See the times', do: () => this.page() }); }
    items.push({ t: d ? 'Start again from the beginning' : 'Start', do: async () => { if (!d || await app.menus.ask('Start again?', 'The times so far are thrown away. The family’s own saves are not touched.', 'Start again', 'Keep them')) begin(); } }, { t: 'Settings', do: () => app.settings() });
    app.menus.clear(); app.menus.push({ cls: 'title', bg: 'assets/ui/title.webp', big: true, title: '<small>The timed part</small>The Royal<br>Dragon Rescue', html: '<p>The prologue and the Great Woods, on Medium. Play as you like, and stop whenever you like: the clock waits.</p>', items, back: false });
  }
  // after a chapter: how long that was, and after the last one, all of it
  async ended(id, next) {
    const app = this.app, r = this.row(id), last = id === PART[PART.length - 1]; await this.send(); const more = !last && PART.includes(next);
    app.menus.push({ cls: '', bg: app.picture(more ? next : id), title: last ? 'That was all of it. Thank you!' : 'A good place to stop', html: last ? () => this.html() + `<p>${this.kept ? 'The times are kept on the Mac that runs the game.' : 'Please save the times as a file.'}</p>` : `<p>${app.nameOf(id)} took ${mmss(r.play)}.</p>`, items: [...(more ? [{ t: `Go on: ${app.nameOf(next)}`, do: () => app.play(next) }] : [{ t: 'Save the times as a file', do: () => this.file() }]), { t: more ? 'Stop for today' : 'Back to the title', do: () => app.title() }], back: false });
  }
}
