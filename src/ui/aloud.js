// The menus read aloud, by the Keeper: what the pointer rests on, how it is set, and what it does. The recordings are cut by
// tools/audio/menus.py from the list in docs/longform/data/spoken.json; what is not in that list (a date, somebody's name) stays silent.
const REST = .55, GAP = .16;
export const fileOf = (t) => 'menu-' + String(t).toLowerCase().replaceAll('%', ' percent').replaceAll('1.5×', 'one-half times').replaceAll('×', ' times').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60).replace(/-+$/, '');
export class Aloud {
  constructor(sound, set) { this.sound = sound; this.set = set; this.key = ''; this.t = 0; this.list = []; this.mine = null; }
  has(t) { const f = fileOf(t); return this.sound.durations[f] ? f : ''; }
  // the whole of it if it was recorded whole, otherwise the pieces that were
  words(t) { const s = String(t ?? '').replace(/<(?:br|small|\/small|b|\/b)>/g, '|').replace(/<[^>]*>/g, ' ').trim(); if (!s) return []; const one = this.has(s.replaceAll('|', ' ').trim()); return one ? [one] : s.split(/\||: | \(|\)/).map((q) => this.has(q.trim())).filter(Boolean); }
  stop() { this.list = []; if (this.mine) this.sound.unsay(this.mine); this.mine = null; }
  // s: the screen on top; it: what the pointer is on
  update(s, it, dt) {
    if (!this.set.speakMenus || !s || s.quiet) { if (this.list.length || this.mine) this.stop(); this.key = ''; return; }
    const v = it && it.get && !it.bar ? (it.say ? it.say(it.get()) : it.get()) : '', key = (s.title || '') + '/' + (it ? it.t : '') + '/' + v; if (key !== this.key) { const [t0, n0] = this.key.split('/'), same = t0 === (s.title || ''); this.stop(); this.key = key; this.t = same && n0 === (it ? it.t : '') ? REST - .2 : 0; this.next = [...(same ? [] : this.words(s.title)), ...(same && it && n0 === it.t ? [] : this.words(it && it.t)), ...this.words(v), ...(same && it && n0 === it.t ? [] : this.words(it && it.note))]; return; }
    if (this.next) { if ((this.t += dt) < REST) return; if (this.sound.saying && this.sound.saying.id !== this.mine) { this.next = null; return; } this.list = this.next; this.next = null; this.t = 0; }
    if (!this.list.length || (this.t -= dt) > 0) return; const f = this.list.shift(); this.sound.voice(f); this.t = this.sound.durations[f] + GAP; this.mine = f; (this.said = this.said || []).push(f); if (this.said.length > 40) this.said.shift();
  }
}
