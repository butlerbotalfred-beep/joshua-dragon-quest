// What is on the screen while playing: four portraits, what a hand can do now, the goal, the words. Nothing else.
import { T, HEROES, giftOf, dragonOf } from '../sim/tune.js';
import { lineText } from '../sim/chapter.js';
import { icon, button, NAMES, HERO, FACE, SAID } from './icons.js';
const el = (cls, html = '', tag = 'div') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; };
const ORDER = ['michael', 'vanessa', 'daniel', 'joshua'], R = 46, C = 2 * Math.PI * R;
// a chapter may be played by somebody smaller: whose name and face stand for each of the four
const as = (g, id) => (g.def.little && g.def.little[id]) || id;
const face = (n) => `<img alt="" draggable="false" src="assets/ui/${n}.webp">`;
// stage business in round brackets is for actors, never for the screen
export const spoken = (t) => String(t || '').replace(/\s*(\([^)]*\)|\[[^\]]*\])\s*/g, ' ').trim();
// at most two lines of 38 letters at a time, cut where one breathes
export function pages(text, max = 76) {
  const out = []; let cur = '';
  for (const s of spoken(text).split(/(?<=[.!?…])\s+/)) { if (cur && (cur + ' ' + s).length > max) { out.push(cur); cur = ''; } if (s.length <= max) { cur = cur ? cur + ' ' + s : s; continue; } for (const w of s.split(' ')) { if ((cur + ' ' + w).length > max) { out.push(cur); cur = w; } else cur = cur ? cur + ' ' + w : w; } }
  if (cur) out.push(cur); return out;
}
export class Hud {
  constructor(root, { input = null, settings = {} } = {}) {
    this.root = root; this.input = input; this.set = settings; this.was = {}; this.goalT = 0; this.capT = 0; this.cap = null; this.idle = 0; this.cards = []; this.toastT = 0;
    const h = this.e = el('hud'); h.innerHTML = `<div class="goal"><i>${icon('goal')}</i><div><b></b><small></small><span class="dots"></span></div></div><div class="who"></div><div class="gifts"></div><div class="fam"></div><div class="royal"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46"/><circle class="v" cx="50" cy="50" r="46"/></svg>${icon('allTogether')}<span></span></div><div class="boss"><b></b><i></i><i></i><i></i></div><div class="strip"></div><div class="teach"></div><div class="cap"><span class="pic"></span><p><b></b><em></em></p></div><div class="letter"></div><div class="toast"></div><div class="save">${icon('leaf')}</div><div class="sting"></div><div class="steady"></div>`;
    root.append(h); const $ = (s) => h.querySelector(s); Object.assign(this, { goal: $('.goal'), who: $('.who'), gifts: $('.gifts'), fam: $('.fam'), royal: $('.royal'), boss: $('.boss'), strip: $('.strip'), teachE: $('.teach'), capE: $('.cap'), letterE: $('.letter'), toastE: $('.toast'), saveE: $('.save'), stingE: $('.sting') });
    this.p = {}; for (const id of ORDER) { const d = el('por ' + id, `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46"/><circle class="v" cx="50" cy="50" r="46" stroke-dasharray="${C}"/></svg><span>${face(id)}</span><u></u><s></s>`); d.dataset.hero = id; this.who.append(d); this.p[id] = { e: d, v: d.querySelector('.v'), tag: d.querySelector('u') }; }
    this.gifts.innerHTML = '<div class="g one"></div><div class="g two"></div><div class="g egg"></div>'; this.g1 = this.gifts.children[0]; this.g2 = this.gifts.children[1]; this.g3 = this.gifts.children[2]; this.apply();
  }
  apply() { const s = this.set, r = this.root.style; r.setProperty('--ui', s.ui || 1); r.setProperty('--cap', s.captionSize || 1); r.setProperty('--back', s.captionBack ?? .55); for (const k of ['contrast', 'calm']) this.root.classList.toggle(k, !!s[k]); }
  // write only what has changed
  put(k, v, f) { if (this.was[k] !== v) { this.was[k] = v; f(v); } }
  show(on) { this.put('on', on, (v) => this.e.classList.toggle('off', !v)); }
  update(g, dt, view) {
    this.view_ = view; const s = g.s, me = s.players[0].hero, h = s.heroes[me], quiet = !!(s.scene && s.scene.lock) || !!(g.def.bare && g.def.bare(g)), dev = this.input ? this.input.last : 'pad'; this.put('quiet', quiet, (v) => this.e.classList.toggle('scene', v)); this.put('guise', !!g.def.guise, (v) => this.e.classList.toggle('guise', v));
    this.put('steady', !!(this.set.steady && s.mount && !quiet), (v) => this.e.classList.toggle('held', v)); this.put('little', !!g.def.little, () => { for (const id of ORDER) this.p[id].e.querySelector('span').innerHTML = face(as(g, id)); });
    for (const id of ORDER) { const o = s.heroes[id], p = this.p[id], n = s.players.findIndex((q) => q.hero === id), v = Math.max(0, Math.min(1, o.vigor / T.heroes[id].vigor)); this.put('v' + id, Math.round(v * 40), () => { p.v.style.strokeDashoffset = C * (1 - v); p.e.classList.toggle('low', v < .34); }); this.put('n' + id, n, () => { p.e.classList.toggle('me', n >= 0); for (let q = 0; q < 4; q++) p.e.classList.toggle('p' + (q + 1), n === q); p.tag.textContent = n >= 0 && s.players.length > 1 ? n + 1 : ''; }); this.put('c' + id, (o.caught && !o.busy) ? 1 : 0, (c) => p.e.classList.toggle('caught', !!c)); }
    const [a, b] = giftOf[me], wait = (k) => Math.max(0, Math.min(1, (h.cd[k] || 0) / ((T.gifts[k] && T.gifts[k].cooldown) || 1))), known = (k) => s.known.includes(k), d = dragonOf[me];
    this.put('g', me + known(a) + known(b) + known(d) + dev, () => { this.g1.innerHTML = known(a) ? icon(a) + button(this.input, 'y') : ''; this.g2.innerHTML = known(b) ? icon(b) + `<small>hold</small>` : ''; this.g3.innerHTML = known(d) ? icon(d) + button(this.input, 'rt') : ''; this.g1.hidden = !known(a); this.g2.hidden = !known(b); this.g3.hidden = !known(d); });
    this.put('w1', Math.round(wait(a) * 20), (v) => this.g1.style.setProperty('--w', v * 5 + '%')); this.put('w2', Math.round(wait(b) * 20), (v) => this.g2.style.setProperty('--w', v * 5 + '%')); this.put('w3', Math.round(Math.min(1, (h.cd[d] || 0) / ((T.dragons[d] || {}).cooldown || 1)) * 20), (v) => this.g3.style.setProperty('--w', v * 5 + '%'));
    // what the family button would do
    const pr = quiet ? null : g.prompt(h), said = pr && pr.part && g.def.parts[pr.part].text, key = pr ? pr.k + (pr.who || '') + (said || '') + dev : ''; this.put('fam', key, () => { this.fam.classList.toggle('on', !!pr); if (pr) this.fam.innerHTML = `${button(this.input, 'rb')}${icon(pr.k)}<span>${pr.k === 'hand' ? `Help ${HERO[as(g, pr.who)]}` : said || NAMES[pr.k] || ''}</span>${pr.who && pr.k !== 'hand' ? `<span class="mini">${face(as(g, pr.who))}</span>` : ''}`; });
    this.put('roy', known('allTogether') && s.magic > 0 ? Math.round(s.magic) : -1, (v) => { this.royal.classList.toggle('on', v > 0); this.royal.classList.toggle('full', v >= 100); this.royal.querySelector('.v').style.strokeDashoffset = C * (1 - Math.max(0, v) / 100); this.royal.querySelector('.v').style.strokeDasharray = C; this.royal.querySelector('span').innerHTML = v >= 100 ? button(this.input, 'lt') + button(this.input, 'rt') : ''; });
    const B = s.boss; this.put('boss', B ? (B.name || '') + (B.act || 0) : '', () => { this.boss.classList.toggle('on', !!B); if (B) { this.boss.children[0].textContent = B.name || ''; for (let i = 1; i < 4; i++) this.boss.children[i].className = i <= (B.act || 0) ? 'done' : ''; } });
    this.letter(s.scene && s.scene.pend, dev); this.goalStep(g, dt, h, quiet); this.caption(dt); this.lesson(g, dt, h, quiet); this.compass(g, view, quiet);
    if (this.toastT > 0 && (this.toastT -= dt) <= 0) this.toastE.classList.remove('on'); if (this.saveT > 0 && (this.saveT -= dt) <= 0) this.saveE.classList.remove('on');
  }
  goalStep(g, dt, h, quiet) {
    const s = g.s, G = g.def.goals, steps = G.steps || [], n = Math.min(s.goal, steps.length - 1), b = g.def.beats[s.beat.i]; if (Math.hypot(h.vx, h.vz) > .5) this.idle = 0; else this.idle += dt; if (this.goalT > 0) this.goalT -= dt;
    const on = !quiet && !g.fighting() && (this.goalT > 0 || this.idle > 4 || this.set.goalAlways) && !!steps[n]; this.put('gon', on, (v) => this.goal.classList.toggle('on', v));
    this.put('gt', n + ':' + g.def.id, () => { this.goal.querySelector('b').textContent = steps[n] || ''; this.goal.querySelector('small').textContent = n === 0 ? G.why || '' : ''; }); const of = b && b.steps && s.beat.st === 'on' ? b.steps.length : 0; this.put('gd', of + ':' + (s.beat.n || 0), () => { this.goal.querySelector('.dots').innerHTML = of > 1 && of < 9 ? Array.from({ length: of }, (_, i) => `<i class="${i < (s.beat.n || 0) ? 'y' : ''}"></i>`).join('') : ''; });
  }
  goalNow(t = 5) { this.goalT = t; }
  // help with buttons must never be able to stop the game
  // with simple controls: whoever has been standing at something for a while is told that the family can do it
  handy(g, dt) {
    const s = g.s, b = g.def.beats[s.beat.i], H = this.stood || (this.stood = {}); if (s.scene || !b || !b.steps || s.beat.st !== 'on' || !(s.simple > 0 || s.simple !== -1 && g.dv('simpleControls'))) { H.t = 0; return null; }
    const n = s.beat.i * 100 + b.steps.filter((q) => q.done(g)).length; if (n !== H.n) { H.n = n; H.t = 0; } H.t += dt; return H.t > 24 ? { act: 'x', text: 'Hold it: the family helps' } : null;
  }
  taught(g, dt) { if (this.first && !g.def.guise) try { return this.first.show(g, dt, this.view_); } catch (e) { console.warn('first lessons are off:', e); this.first = null; } return g.s.teach || null; }
  // a button is shown when the thing it does is wanted now and has not been done for a while
  lesson(g, dt, h, quiet) {
    const s = g.s, b = g.def.beats[s.beat.i]; let t = null; const hd = s.scene && s.scene.hand; if (hd && hd.text) t = { act: hd.act, text: hd.text }; if (!quiet) { t = this.handy(g, dt); if (!t || s.teach) t = this.taught(g, dt); } else if (!s.scene && s.teach && !s.teach.text) t = s.teach; // a place without words may still show a button
    const me = s.players[0].hero, sw = t && t.hero && t.hero !== me && !g.isPlayer(t.hero), key = t ? [t.hero, t.act, t.text, sw, this.input && this.input.last].join() : ''; this.put('teach', key, () => { this.teachE.classList.toggle('on', !!t); this.teachE.classList.toggle('mute', !!t && !t.text); if (!t) return; this.teachE.innerHTML = sw ? `<span class="mini">${face(as(g, t.hero))}</span>${this.input && this.input.last === 'touch' ? '' : button(this.input, 'lb')}<span>${HERO[as(g, t.hero)]}</span>` : `${button(this.input, t.act)}${t.icon ? icon(t.icon) : ''}<span>${t.hold ? 'Hold: ' : ''}${t.text}</span>`; }); this.put('glow', sw ? t.hero : '', (v) => { for (const id of ORDER) this.p[id].e.classList.toggle('glow', id === v); });
  }
  compass(g, view, quiet) {
    const s = g.s, on = !quiet && !g.fighting() && !!(g.def.open || s.vars.strip); this.put('sOn', on, (v) => this.strip.classList.toggle('on', v)); if (!on || !view) return; const yaw = view.cam.yaw + view.cam.fy, l = g.leader(), b = g.def.beats[s.beat.i], t = b && b.steps ? b.steps.find((q) => !q.done(g)) : null, to = (s.vars.strip && s.vars.strip.x !== undefined && s.vars.strip) || (t && t.at) || g.world.at(b ? Math.max(b.d, s.prog + 6) : s.prog + 10); const marks = [['goal', to]]; for (const p of s.heardParts || []) { const d = g.def.parts[p]; if (d && s.parts[p].st === 'here') marks.push(['note', d]); }
    let html = ''; for (const [k, o] of marks) { let a = yaw - Math.atan2(o.x - l.x, o.z - l.z); while (a > Math.PI) a -= 6.2832; while (a < -Math.PI) a += 6.2832; const x = Math.max(-1, Math.min(1, a / 1.3)); html += `<i class="${k}" style="left:${50 + x * 48}%">${icon(k)}</i>`; } this.put('strip', html, (v) => { this.strip.innerHTML = v; });
  }
  // one of two things to say: left or right, then the button
  letter(p, dev) { this.put('ltr', p ? p.i + ':' + p.sel + dev : '', () => { this.letterE.classList.toggle('on', !!p); if (!p) return; const who = p.head ? '' : lineText(p.opts[0]).who, many = p.opts.length > 2; this.letterE.innerHTML = `<div class="head">${FACE[who] ? face(FACE[who]) : ''}<b>${p.head || SAID[who] || ''}</b></div><div class="two${many ? ' many' : ''}">${p.opts.map((id, i) => `<button class="${i === p.sel ? 'sel' : ''}">${p.faces ? face(p.faces[i]) : ''}${spoken(p.head ? lineText(id).choice : lineText(id).text)}${i === p.sel ? button(this.input, 'a') : ''}</button>`).join('')}</div>`; [...this.letterE.querySelectorAll('button')].forEach((b, i) => { b.onclick = () => { this.picked = [10 + i, 0]; }; }); }); }
  // ---- words
  say(id, len) { const l = lineText(id); if (!l || !spoken(l.text)) return; this.words(l.who, l.text, len); }
  words(who, text, len = 3) { if (!this.set.captions) return; const p = pages(text), sum = p.join('').length; this.cap = { who, p, at: p.map((q) => q.length / sum * len), i: -1, t: 0 }; this.turn(); }
  turn() { const c = this.cap; if (++c.i >= c.p.length) { this.cap = null; this.capE.classList.remove('on'); return; } c.t = c.at[c.i] + (c.i === c.p.length - 1 ? .45 : 0); const n = FACE[c.who]; this.capE.querySelector('.pic').innerHTML = n ? face(n) : ''; this.capE.className = 'cap on ' + (c.who || '').toLowerCase().replace(/ /g, '-'); this.capE.querySelector('b').textContent = SAID[c.who] || ''; this.capE.querySelector('em').textContent = c.p[c.i]; }
  caption(dt) { if (this.cap && (this.cap.t -= dt) <= 0) this.turn(); }
  hush() { this.cap = null; this.capE.classList.remove('on'); }
  // a sound that matters, written
  sound(text, way = '') { if (this.set.captions && !this.cap) this.words('', `${way === 'left' ? '← ' : ''}[ ${text} ]${way === 'right' ? ' →' : way === 'behind' ? ' ↓' : ''}`, 2.4); }
  toast(html, t = 3.4) { this.toastE.innerHTML = html; this.toastE.classList.add('on'); this.toastT = t; }
  saving() { this.saveE.classList.add('on'); this.saveT = 1.6; }
  sting() { this.stingE.classList.remove('on'); void this.stingE.offsetWidth; this.stingE.classList.add('on'); }
  events(g, list) {
    for (const e of list) {
      if (e.e === 'line') this.say(e.id, e.len); else if (e.e === 'goal' || e.e === 'step') this.goalNow(e.e === 'goal' ? 6 : 3); else if (e.e === 'skipped' || e.e === 'sceneEnd') this.hush(); else if (e.e === 'hurt' && g.isPlayer(e.id)) this.sting();
      else if (e.e === 'learned') this.toast(`${icon(e.k)}<div><small>New</small><b>${NAMES[e.k] || e.k}</b></div>`, 5); else if (e.e === 'needs') this.toast(`${face(e.id)}<div><small>Too far for a jump</small><b>${e.id[0].toUpperCase() + e.id.slice(1)} could make it</b></div>`, 5); else if (e.e === 'leftbehind') this.toast('<div><small>Behind you</small><b>Something back there is not finished yet</b></div>', 6); else if (e.e === 'hint' && e.text) this.words('KEEPER', e.text, 4.5);
      else if (e.e === 'helpcomes' && this.once(g, 'helpcomes', 3)) this.toast('<b>More of them come to guard the knot.</b>', 4);
      else if (e.e === 'blocked' && e.old && g.isPlayer(e.by) && this.once(g, 'oldblow', 4)) this.toast('<div><b>It knows that blow by now</b><small>Try another one, or let somebody else have a turn</small></div>', 4);
      else if (e.e === 'part' && e.st === 'taken' && g.def.parts[e.id].k === 'berry') this.toast(`${icon('berry')}<div><b>A gold berry</b></div>`, 2.2);
    }
  }
  // a thing said a few times in a whole game, and not twice in half a minute
  once(g, what, times) { const k = this.first && this.first.k; if (!k || (k[what] || 0) >= times || g.s.t - (this['at' + what] ?? -99) < 30) return false; this['at' + what] = g.s.t; k[what] = (k[what] || 0) + 1; return true; }
  way() { this.goalNow(6); }
  dispose() { this.e.remove(); }
}
export { el, face, ORDER };
