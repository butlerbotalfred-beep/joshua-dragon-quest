// The short things the family calls to one another. They change nothing: they only make it clear that somebody is there.
// Never over the story, never the same words twice in six minutes, no more than two a minute outside a fight.
import { script } from '../../data/all.js';
import { HEROES } from '../sim/tune.js';
const B = {}; for (const c of script) if (c.kind === 'bark') B[c.id.slice(2)] = c.lines.filter((l) => /\w/.test(l.text || '')).map((l) => ({ id: l.id, who: l.who.toLowerCase(), text: l.text }));
// words that are only true sometimes
const ONLY = { 'b.danger-01': (c) => c.behind === 'michael', 'b.danger-02': (c) => c.big, 'b.danger-03': (c) => c.kind === 'archer', 'b.danger-05': () => false, 'b.danger-06': (c) => c.shape !== 'arc', 'b.danger-07': (c) => c.big, 'b.danger-08': (c) => c.big, 'b.mark-01': (c) => c.k === 'dizzy', 'b.mark-02': (c) => c.k === 'dizzy', 'b.mark-03': (c) => c.k === 'hot', 'b.mark-04': (c) => c.k === 'hot', 'b.mark-05': (c) => c.k === 'cold', 'b.mark-06': (c) => c.k === 'cold', 'b.mark-07': (c) => c.k === 'dizzy' || c.k === 'off', 'b.mark-08': (c) => c.k === 'off', 'b.caught-06': (c) => c.free.includes('michael'), 'b.caught-08': (c) => c.free.includes('joshua') || c.free.includes('daniel'), 'b.coming-04': (c) => c.id !== 'michael', 'b.won-05': () => false, 'b.won-06': () => false, 'b.won-07': () => false,
  'b.speedy-01': (c) => c.now, 'b.speedy-02': (c) => !c.now, 'b.speedy-03': (c) => !c.now, 'b.ember-01': (c) => c.now, 'b.ember-02': (c) => c.now, 'b.ember-03': (c) => !c.now, 'b.frosty-01': (c) => c.now, 'b.frosty-02': (c) => c.now, 'b.frosty-03': (c) => !c.now, 'b.samson-01': (c) => c.now, 'b.samson-02': (c) => c.now, 'b.samson-03': (c) => !c.now };
// whose hatchling is whose, and the gift by which one knows that it has hatched
const OWN = { joshua: ['speedy', 'gale'], daniel: ['ember', 'greatFlame'], vanessa: ['frosty', 'greatFreeze'], michael: ['samson', 'mightyPush'] }, HID = ['stone', 'treasure', 'friend'];
const EVERY = { crack: 9, mark: 16, reaction: 12, together: 6, caught: 2, coming: 6, thanks: 4, danger: 11, low: 25, perfect: 14, royal: 60, won: 1, follow: 8, stay: 8, found: 60, berry: 90, idle: 45, hint1: 30, fall: 20, speedy: 40, ember: 40, frosty: 40, samson: 40, hidden: 1 };
const FIRST = { caught: 5, coming: 4, thanks: 4, danger: 4, low: 3, hint1: 3, together: 3, royal: 3, hidden: 4 };
export class Barks {
  constructor(set) { this.set = set; this.said = new Map(); this.kind = {}; this.t = 0; this.free = 0; this.until = 0; this.idle = 0; this.later = []; this.queue = null; this.seen = {}; this.look = 0; }
  // something to say a little later, by somebody
  soon(k, by, after = 1.4, c = {}) { this.later.push({ t: this.t + after, k, by, c }); }
  // returns a line to be said now, or nothing
  step(g, ev, dt, talking) {
    if (g.def.guise || g.def.wordless) return null; // the family is not here
    this.t += dt; const s = g.s, p = s.players[0] ? s.heroes[s.players[0].hero] : null, mine = (id) => g.isPlayer(id), want = (k, by, c = {}) => { const q = { k, by, c, t: this.t }; if (!this.queue || (FIRST[k] || 1) > (FIRST[this.queue.k] || 1)) this.queue = q; };
    for (const e of ev) switch (e.e) {
      case 'crack': want('crack', mine(e.by) && Math.random() < .6 ? null : e.by, {}); break; case 'mark': if (e.by) want('mark', e.by, { k: { spinning: 'dizzy', burning: 'hot', chilled: 'cold', staggered: 'off' }[e.k] }); break;
      case 'reaction': want('reaction', Math.random() < .5 ? e.by : e.first); break; case 'together': want('together', Math.random() < .5 ? e.a : e.b); break; case 'caught': { const free = HEROES.filter((h) => !s.heroes[h].caught); want('caught', e.id, { free }); const near = free.filter((h) => !mine(h)); if (near.length) this.later.push({ t: this.t + 2.6, k: 'coming', by: near[Math.floor(Math.random() * near.length)], c: { id: e.id } }); break; }
      case 'freed': want('thanks', e.id); break; case 'perfect': want('perfect', e.id); break; case 'magicFull': want('royal', null); break; case 'dragon': if (OWN[e.id]) want(OWN[e.id][0], e.id, { now: 1 }); break; case 'fightWon': { this.soon('won', null, 1.2); const l = HEROES.filter((h) => s.known.includes(OWN[h][1])); if (l.length && Math.random() < .3) { const h = l[Math.floor(Math.random() * l.length)]; this.soon(OWN[h][0], h, 9); } break; } case 'comealong': want('follow', null); break; case 'asked': want('stay', e.id); break; case 'fell': want('fall', e.id); break; case 'hint': if (e.n === 1) want('hint1', null); break;
      case 'warn': { const f = s.foes.find((q) => q.id === e.id); if (!f) break; const near = HEROES.map((h) => s.heroes[h]).filter((h) => !h.caught).sort((a, b) => Math.hypot(a.x - f.x, a.z - f.z) - Math.hypot(b.x - f.x, b.z - f.z))[0], back = near && Math.cos(Math.atan2(f.x - near.x, f.z - near.z) - near.face) < -.4; if (back || f.h > 2) want('danger', null, { kind: f.kind, big: f.h > 2, shape: e.shape, behind: back ? near.id : '', not: near && near.id }); break; }
      case 'part': { const d = g.def.parts[e.id]; if (d && d.k === 'berry' && e.st === 'taken') want('berry', null); break; } case 'hurt': { const h = s.heroes[e.id]; if (h && h.vigor < 30 && !h.caught) want('low', e.id); break; }
    }
    for (const l of this.later) if (l.t <= this.t) { l.done = 1; if (l.k !== 'coming' || s.heroes[l.c.id].caught) want(l.k, l.by, l.c); } this.later = this.later.filter((l) => !l.done);
    // something lies hidden close by, and nobody has said so yet
    if (p && this.t > this.look && !g.fighting()) { this.look = this.t + 1; for (const d of g.near.parts) { if (!HID.includes(d.k) || this.seen[d.id] || (d.off && d.off(g)) || !/here|lost|shut/.test(s.parts[d.id].st) || Math.hypot(d.x - p.x, d.z - p.z) > 14) continue; this.seen[d.id] = 1; want('found', null); } }
    if (p && Math.hypot(p.vx, p.vz) < .2 && !g.fighting() && !talking && !s.scene) { this.idle += dt; if (this.idle > 25) { this.idle = 0; want('idle', null); } } else this.idle = 0;
    const q = this.queue; if (!q) return null; if (this.t - q.t > 1.4) { this.queue = null; return null; } if (talking || s.scene || this.t < this.until) return null; const fight = g.fighting(), gap = (fight ? 2.2 : (FIRST[q.k] || q.k === 'won') ? 3 : 28) * (this.set.fewer ? 2 : 1); if (this.t < this.free + gap) { return null; } if (this.t < (this.kind[q.k] || -99) + EVERY[q.k] * (this.set.fewer ? 2 : 1)) { this.queue = null; return null; }
    const ok = (B[q.k] || []).filter((l) => (!q.by || l.who === q.by) && s.heroes[l.who] && (!s.heroes[l.who].caught || q.k === 'caught') && !(q.c.not === l.who) && (q.by || !mine(l.who)) && (!ONLY[l.id] || ONLY[l.id](q.c)) && this.t - (this.said.get(l.id) ?? -999) > 360); this.queue = null; if (!ok.length) return null; const l = ok[Math.floor(Math.random() * ok.length)]; this.said.set(l.id, this.t); this.kind[q.k] = this.t; return l;
  }
  spoke(len) { this.until = this.t + len; this.free = this.t + len; }
}
