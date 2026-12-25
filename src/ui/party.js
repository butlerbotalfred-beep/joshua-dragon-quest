// Who is playing. The first player never has to do anything about it; everybody else comes and goes while the game runs,
// as one of the family or as the firefly out of the Keeper's lantern (the Little Helper).
import { addHelper, dropHelper } from '../sim/firefly.js';
import { HEROES } from '../sim/tune.js'; import { empty } from '../core/input.js';
import { HERO, button, icon } from './icons.js'; import { el } from './hud.js';
const FLYNOTE = 'One stick and one button. It cannot be hurt and cannot get lost, and it shines.';
export class Party {
  constructor(app, root) {
    this.app = app; this.input = app.input; this.seats = []; this.lights = []; this.told = 0; this.hold = new Map();
    const e = this.e = el('joinin', `<button class="open">${icon('hand')}<span>Join</span></button><button class="hero">One of the family</button><button class="fly">The firefly</button>`); root.append(e); const on = (c, f) => e.querySelector(c).addEventListener('pointerdown', (q) => { q.preventDefault(); q.stopPropagation(); f(); });
    on('.open', () => e.classList.toggle('two')); on('.hero', () => { e.classList.remove('two'); this.join('touch', 'hero'); }); on('.fly', () => { e.classList.remove('two'); this.join('touch', 'fly'); });
  }
  get game() { return this.app.game; }
  // a chapter has just been opened: everybody who was playing goes on playing
  seat() {
    const g = this.game, P = this.input.players, s = g.s; s.players.length = 1; s.helpers = []; this.seats = [P[0]]; this.lights = []; for (const p of P.slice(1)) this.sit(p);
  }
  // a hero who is free, or a light; nothing if the chapter has no room for a second hero just now
  sit(p) {
    const g = this.game, s = g.s; if (p.as === 'fly') { if (addHelper(g) < 0) return false; this.lights.push(p); return true; }
    if (g.def.only && g.def.only(g) || g.def.guise) return false; const free = HEROES.filter((h) => !g.isPlayer(h) && !s.heroes[h].caught), id = free.includes(p.hero) ? p.hero : free[0]; if (!id) return false; s.players.push({ hero: id, lb: 1, lt: 0 }); s.heroes[id].ai = {}; this.seats.push(p); return id;
  }
  join(dev, as) {
    const n = this.input.addPlayer(dev, as); if (n < 0) return false; const p = this.input.players[n], id = this.sit(p), g = this.game;
    if (!id) { if (as === 'fly') { this.input.dropPlayer(n); return false; } this.app.hud.toast('<b>This part is for one. You are in as soon as it is over.</b>', 5); return true; }
    this.app.hud.toast(as === 'fly' ? `<div><b>The firefly is yours</b><small>${FLYNOTE}</small></div>` : `<div><b>${HERO[(g.def.little || {})[id] || id]} is yours</b><small>${dev === 'touch' ? 'Tap a portrait to be somebody else' : `${button(this.input, 'lb')} changes hero. Hold ${button(this.input, 'pause')} to leave`}</small></div>`, 6); this.app.sound.ui('ok'); return true;
  }
  leave(p) {
    const g = this.game, i = this.seats.indexOf(p), j = this.lights.indexOf(p); if (i > 0) { const h = g.s.heroes[g.s.players[i].hero]; h.ai = {}; g.s.players.splice(i, 1); this.seats.splice(i, 1); } if (j >= 0) { dropHelper(g, j); this.lights.splice(j, 1); } const n = this.input.players.indexOf(p); if (n > 0) this.input.dropPlayer(n); this.hold.delete(p); this.app.hud.toast('<b>One player has gone. The family goes on.</b>', 3);
  }
  name(p) { const i = this.seats.indexOf(p); return i > 0 ? HERO[this.game.s.players[i].hero] : p.as === 'fly' ? 'The firefly' : 'Somebody'; }
  // every frame, before the game moves. inp has one entry for each player in the order of input.players
  update(inp, dt) {
    const I = this.input, g = this.game; for (const q of I.join) { this.join(q.dev, q.as); break; }
    if (I.padCount > 1 && I.players.length === 1 && I.players[0].pad !== undefined && !this.told) { this.told = 1; this.app.hud.toast(`<div><b>Somebody else can play too</b><small>${button(I, 'a')} one of the family, ${button(I, 'x')} the firefly</small></div>`, 7); }
    for (const p of I.players.slice(1)) {
      if (p.as !== 'fly' && !this.seats.includes(p) && !(g.s.scene && g.s.scene.lock)) this.sit(p);
      const r = inp[I.players.indexOf(p)]; if (!r) continue; const t = this.hold.get(p) || 0; if (r.pause) { this.hold.set(p, t + dt); if (t + dt > 1) { this.leave(p); return 'left'; } } else if (t > 0) { this.hold.set(p, 0); if (t < .5) return 'pause'; }
    }
    this.e.classList.toggle('on', I.touchable && I.last !== 'touch' && !I.claimed('touch') && I.players.length < 4); return '';
  }
  heroes(inp) { return this.seats.map((p, i) => { p.hero = this.game.s.players[i] ? this.game.s.players[i].hero : p.hero; return p; }).map((p) => inp[this.input.players.indexOf(p)] || empty()); }
  small(inp) { return this.lights.map((p) => inp[this.input.players.indexOf(p)]); }
  // for the pause menu
  items(done) {
    const I = this.input, P = I.players, out = [], go = (dev, as) => () => { this.join(dev, as); done(); };
    if (P.length < 4) out.push({ t: 'Somebody else joins', do: () => { const L = []; if (I.last !== 'keys' && !I.claimed('keys')) L.push({ t: 'With the keys, as one of the family', do: go('keys', 'hero') }, { t: 'With the keys, as the firefly', note: FLYNOTE, do: go('keys', 'fly') }); if (I.touchable && I.last !== 'touch' && !I.claimed('touch')) L.push({ t: 'On the screen, as one of the family', do: go('touch', 'hero') }, { t: 'On the screen, as the firefly', note: FLYNOTE, do: go('touch', 'fly') }); this.app.menus.push({ cls: 'over', title: 'Somebody else joins', text: 'On another controller, at any moment while you play: A to be one of the family, X to be the firefly out of the lantern.', items: [...L, { t: 'Back', do: () => this.app.menus.pop() }] }); } });
    for (const p of P.slice(1)) out.push({ t: `${this.name(p)}: this player leaves`, do: () => { this.leave(p); done(); } }); return out;
  }
}
