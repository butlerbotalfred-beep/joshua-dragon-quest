// What a new player has not done yet. A button is shown the moment it is of use, and never again once it has been used: walking and
// looking in the first minute, changing places at the first thing that needs somebody else, striking at the first Hollow. What has been
// learned is kept in the save, so nobody is taught twice.
import { dist } from '../core/math.js';
import { NAMES } from './icons.js';
export const ACT = { spark: ['y'], frost: ['y'], dash: ['y'], slam: ['y'], littleSun: ['y', 1], icePath: ['y', 1], windRun: ['y', 1], lift: ['y', 1], use: ['rb'], iceBlock: ['rb'], upYouGo: ['rb'], comet: ['rb'], cloud: ['rb'], forge: ['rb'], skate: ['rb'], strike: ['x'], heavy: ['x', 1], stay: ['lt'], gale: ['rt'], greatFlame: ['rt'], greatFreeze: ['rt'], mightyPush: ['rt'], jump: ['a'] };
const PRESS = { light: 'strike', dodge: 'dodge', brace: 'dodge' };

export class First {
  constructor(taught, view = null, today = new Date().toDateString()) { this.k = taught; if (taught.date !== today) { taught.date = today; taught.day = (taught.day || 0) + 1; } this.view = view; this.was = null; this.yaw = null; this.t = 0; this.step = null; }
  has(what, n = 1) { return (this.k[what] || 0) >= n; }
  did(what, n = 1) { this.k[what] = (this.k[what] || 0) + n; }
  // the part beside us that only somebody else can see to
  other(g, h) {
    if (g.fighting() || g.def.only && g.def.only(g)) return null;
    for (const d of Object.values(g.def.parts)) { const p = g.s.parts[d.id]; if (!d.who || !d.r || d.who.includes(h.id) || !p || d.off && d.off(g)) continue; const on = d.on && d.on[p.st]; if (!on || !Object.keys(on).length || dist(d, h) > d.r + 1.4 || Math.abs((d.y ?? h.y) - h.y) > 4) continue; const who = d.who.find((w) => !g.s.heroes[w].busy && !g.s.heroes[w].caught); if (who) return { hero: who, act: '', text: '' }; }
    return null;
  }
  update(g, dt, view) {
    const s = g.s, me = s.players[0], h = s.heroes[me.hero]; this.t += dt;
    if (this.was) { const m = Math.hypot(h.x - this.was.x, h.z - this.was.z); if (me.hero === this.was.hero && m < 1) this.did('move', m); if (me.hero !== this.was.hero && this.need) this.did('other'); } this.was = { x: h.x, z: h.z, hero: me.hero };
    { const y = view && view.cam ? view.cam.fy : 0; if (this.yaw !== null && this.showing === 'look') this.did('look', Math.min(.2, Math.abs(y - this.yaw)) + dt * .16); this.yaw = y; }
    if (h.act && this.actWas !== h.act && PRESS[h.act.k]) this.did(PRESS[h.act.k]); this.actWas = h.act; if (!h.on && h.vy > 1 && !this.up) { this.up = 1; this.did('jump'); } if (h.on) this.up = 0;
    const q = this.wanted(g), key = q ? s.beat.i + ':' + q.act + ':' + (q.who || '') : ''; if (this.step && this.step.key !== key) { this.did('do:' + this.step.act); this.k['day:' + this.step.act] = this.k.day; } this.step = q ? { key, act: q.act } : null;
    this.need = null;
    if (!this.has('move', 4)) return { act: 'move', text: 'Walk' };
    if (g.fighting()) {
      if (!this.has('strike', 3)) return { act: 'x', text: 'Strike' };
      const f = s.foes.find((o) => o.cracked && !o.gone && o.cracked.by === me.hero); if (f && !this.has('other', 4)) { const who = ['michael', 'vanessa', 'daniel', 'joshua'].filter((w) => w !== me.hero && !s.heroes[w].caught && !s.heroes[w].busy).sort((a, c) => dist(s.heroes[a], f) - dist(s.heroes[c], f))[0]; if (who) { this.need = who; return { hero: who, act: '', text: '' }; } }
      if (!this.has('dodge', 2) && this.has('strike', 5)) return { act: 'b', text: 'Dodge' }; return null;
    }
    const o = this.has('other', s.diff === 'easy' ? 40 : 8) ? null : this.other(g, h); if (o) { this.need = o.hero; return o; }
    if (!this.has('jump', 2)) { const p = s.prog; for (let d = p + .5; d < p + 7; d += .7) { const c = g.world.at(d); if (c.y - g.world.height(c.x, c.z) > .7) return { act: 'a', text: 'Jump' }; } }
    return null;
  }
  // what stands beside the family's portraits now: what the chapter asks for, then what is new, then the next step for whoever needs it
  show(g, dt, view) {
    const s = g.s, t = s.teach || this.update(g, dt, view) || this.next(g) || (!this.has('look', 1) && !g.fighting() ? { act: 'look', text: 'Look around' } : null); this.showing = t ? t.act : ''; return t;
  }
  // the step the chapter is waiting for
  wanted(g) { const s = g.s, b = g.def.beats[s.beat.i]; if (!b || s.beat.st !== 'on') return null; const q = b.k === 'gate' ? { who: (b.who || [])[0], act: b.act || (b.needs || [])[0] } : b.steps && b.steps.find((x) => !x.done(g)); return q && ACT[q.act] ? q : null; }
  next(g) {
    const s = g.s, b = g.def.beats[s.beat.i], q = g.fighting() ? null : this.wanted(g); if (!q) return null;
    if (s.hint.n >= 1 || s.beat.t < 14 && b.stage === 'learn' || s.beat.t > 2 && this.fresh(q.act)) return { hero: q.who, act: ACT[q.act][0], hold: ACT[q.act][1], text: NAMES[q.act] || q.text || '' }; return null;
  }
  // a thing never done before is shown at once; afterwards only when somebody is stuck
  // or once more when three days of play have gone by without it
  fresh(act) { return !!act && (!this.has('do:' + act) || this.k.day - (this.k['day:' + act] ?? this.k.day) >= 3); }
}
