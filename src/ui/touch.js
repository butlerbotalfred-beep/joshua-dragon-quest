// Fingers: the left thumb is a stick wherever it lands, the right side looks, flicks and has the few large buttons.
import { el } from './hud.js';
import { icon } from './icons.js';
import { giftOf } from '../sim/tune.js';
import { PICKS } from '../core/input.js';
const SPOT = { x: [3.2, 4, 11.4], a: [15.4, 3, 8.6], y: [4.6, 16.4, 8.6], b: [14.4, 12.6, 7], rb: [25.6, 3.4, 8], rt: [15, 21, 6.6] };
export class Touch {
  constructor(root, input, hud = null) {
    this.size = {}; this.input = input; this.on = false; const e = this.e = el('touch', '<div class="zone l"></div><div class="zone r"></div><div class="stick"><i></i></div>'); root.insertBefore(e, hud ? hud.e : null); if (hud) this.pictures(hud); this.stick = e.querySelector('.stick'); this.knob = this.stick.firstChild; this.b = {};
    for (const k in SPOT) { const [r, b, s] = SPOT[k], q = el('', '', 'button'); q.style.cssText = `right:calc(${r}*var(--u));bottom:calc(${b}*var(--u));width:calc(${s}*var(--u));height:calc(${s}*var(--u))`; q.dataset.k = k; e.append(q); this.b[k] = q; this.size[k] = s; this.hold(q, k); }
    for (const [k, left, ic] of [['pause', 2, 'pause'], ['map', 7.6, 'map'], ['lt', 13.2, 'paw']]) { const q = el('small', icon(ic), 'button'); q.style.cssText = `right:calc(${left}*var(--u));top:calc(1.8*var(--u));width:calc(4.8*var(--u));height:calc(4.8*var(--u))`; q.dataset.k = k; e.append(q); this.b[k] = q; this.hold(q, k); }
    this.left(e.querySelector('.l')); this.right(e.querySelector('.r')); this.b.x.innerHTML = icon('strike'); this.b.a.innerHTML = icon('jump'); this.b.b.innerHTML = icon('dodge');
    addEventListener('touchstart', () => this.wake(), { passive: true, once: false }); this.root = root; this.place();
  }
  // the screen may belong to somebody who is not the first player
  wake() { this.input.touching = true; if (!this.input.claimed('touch')) this.input.last = 'touch'; }
  get t() { return this.input.touch; }
  // what is on the screen can be touched as well: a portrait to be that hero, the goal to be shown the way, the full ring for All Together
  pictures(hud) {
    const on = (e, f) => e.addEventListener('pointerdown', (q) => { const a = f(); if (!a) return; q.preventDefault(); q.stopPropagation(); const mouse = q.pointerType === 'mouse'; if (!mouse) this.wake(); this.input.tap(a, mouse); });
    for (const id in hud.p) on(hud.p[id].e, () => Object.keys(PICKS).find((k) => PICKS[k] === id)); on(hud.goal, () => 'way'); on(hud.royal, () => hud.royal.classList.contains('full') && ['lt', 'rt']);
  }
  // where the large buttons are: as they came, or where somebody has put them. Counted from the lower right corner, in the unit the whole screen is measured in
  place() { const own = (this.input.set.binds || {}).touch || {}; for (const k in SPOT) { const [r, b] = own[k] || SPOT[k]; this.b[k].style.right = `calc(${r}*var(--u))`; this.b[k].style.bottom = `calc(${b}*var(--u))`; } }
  // every button can be dragged to where a thumb reaches it
  arrange(done) {
    const e = this.e, S = this.input.set, bar = el('bar', '<p>Drag each button to where your thumb wants it.</p><i data-w="ok">Done</i><i data-w="old">As it was</i>'); let who = null, dx = 0, dy = 0; const was = Object.fromEntries(Object.keys(SPOT).map((k) => [k, [this.b[k].innerHTML, this.b[k].style.display]])), pic = { y: 'dash', rb: 'use', rt: 'gale' };
    for (const k in SPOT) { if (pic[k]) this.b[k].innerHTML = icon(pic[k]); this.b[k].style.display = ''; } e.append(bar); e.classList.add('on', 'arrange'); e.style.visibility = ''; this.arranging = true;
    const stop = (q) => { q.preventDefault(); q.stopPropagation(); }, down = (q) => { stop(q); const b = q.target.closest('button'), k = b && b.dataset.k; if (!SPOT[k]) return; const o = b.getBoundingClientRect(); who = { k, b, id: q.pointerId, u: o.width / this.size[k], o }; dx = q.clientX - o.right; dy = q.clientY - o.bottom; try { b.setPointerCapture(q.pointerId); } catch { /* gone already */ } b.classList.add('down'); };
    const move = (q) => { if (!who || q.pointerId !== who.id) return; stop(q); const A = e.getBoundingClientRect(), n = this.size[who.k], lim = (v, m) => Math.round(Math.max(.5, Math.min(m / who.u - n - .5, v)) * 10) / 10, r = lim((A.right - (q.clientX - dx)) / who.u, A.width), b = lim((A.bottom - (q.clientY - dy)) / who.u, A.height); S.binds = { ...S.binds, touch: { ...(S.binds.touch || {}), [who.k]: [r, b] } }; this.place(); };
    // the two words answer when the finger leaves them: sooner, and the same tap would land on the menu underneath
    const word = (q) => { stop(q); const w = q.target.dataset && q.target.dataset.w; if (w === 'old') { S.binds = { ...S.binds, touch: null }; this.place(); } else if (w === 'ok') end(); };
    const up = (q) => { if (who && q.pointerId === who.id) { stop(q); who.b.classList.remove('down'); who = null; } }, L = [['pointerdown', down], ['pointermove', move], ['pointerup', up], ['pointercancel', up], ['click', word]]; for (const [n, f] of L) e.addEventListener(n, f, true);
    const end = () => { for (const [n, f] of L) e.removeEventListener(n, f, true); bar.remove(); e.classList.remove('arrange'); e.classList.toggle('on', this.on); for (const k in was) [this.b[k].innerHTML, this.b[k].style.display] = was[k]; this.arranging = false; done(); };
  }
  hold(q, k) { const set = (v) => (e) => { e.preventDefault(); e.stopPropagation(); this.wake(); this.t[k] = v; if (v) this.input.tap(k, false, .03); q.classList.toggle('down', !!v); if (v && q.setPointerCapture) try { q.setPointerCapture(e.pointerId); } catch { /* gone already */ } }; q.addEventListener('pointerdown', set(1)); for (const n of ['pointerup', 'pointercancel']) q.addEventListener(n, set(0)); }
  left(z) {
    let id = null, x0 = 0, y0 = 0; const R = () => Math.max(40, this.stick.offsetWidth * .42); z.addEventListener('pointerdown', (e) => { if (id !== null) return; id = e.pointerId; z.setPointerCapture(id); x0 = e.clientX; y0 = e.clientY; this.wake(); this.stick.style.display = 'block'; this.stick.style.left = x0 + 'px'; this.stick.style.top = y0 + 'px'; });
    z.addEventListener('pointermove', (e) => { if (e.pointerId !== id) return; let x = (e.clientX - x0) / R(), y = (e.clientY - y0) / R(); const m = Math.hypot(x, y); if (m > 1) { x0 += (x - x / m) * R() * .5; y0 += (y - y / m) * R() * .5; x /= m; y /= m; this.stick.style.left = x0 + 'px'; this.stick.style.top = y0 + 'px'; } const k = m < .16 ? 0 : 1; this.t.mx = x * k; this.t.my = -y * k; this.knob.style.transform = `translate(${x * 75}%,${y * 75}%)`; });
    const up = (e) => { if (e.pointerId !== id) return; id = null; this.t.mx = this.t.my = 0; this.stick.style.display = 'none'; this.knob.style.transform = ''; }; z.addEventListener('pointerup', up); z.addEventListener('pointercancel', up);
  }
  right(z) {
    let id = null, lx = 0, ly = 0, sx = 0, sy = 0, t0 = 0; z.addEventListener('pointerdown', (e) => { if (id !== null) return; id = e.pointerId; z.setPointerCapture(id); lx = sx = e.clientX; ly = sy = e.clientY; t0 = performance.now(); this.wake(); });
    z.addEventListener('pointermove', (e) => { if (e.pointerId !== id) return; this.t.lx += (e.clientX - lx) * .11; this.t.ly += (e.clientY - ly) * .09; lx = e.clientX; ly = e.clientY; });
    // a quick flick is a dodge
    const up = (e) => { if (e.pointerId !== id) return; id = null; const d = Math.hypot(e.clientX - sx, e.clientY - sy); if (d > 45 && performance.now() - t0 < 230) this.input.tap('b'); }; z.addEventListener('pointerup', up); z.addEventListener('pointercancel', up);
  }
  update(g, playing, party) {
    if (this.arranging) return;
    const mine = this.input.claimed('touch') && this.input.players.find((p) => p.dev === 'touch'), on = this.input.last === 'touch' || !!mine; if (on !== this.on) { this.on = on; this.e.classList.toggle('on', on); } const first = on && !mine; if (first !== this.first) { this.first = first; this.root.classList.toggle('istouch', first); } if (!!mine !== this.shared) { this.shared = !!mine; this.root.classList.toggle('sharedtouch', this.shared); } if (!on) return; this.e.style.visibility = playing ? '' : 'hidden'; if (!playing) { this.t.mx = this.t.my = 0; return; }
    const small = !!mine && mine.as === 'fly', seat = mine && party ? party.seats.indexOf(mine) : 0; if (small !== this.small) { this.small = small; this.e.classList.toggle('fly', small); this.b.x.innerHTML = icon(small ? 'spark' : 'strike'); } if (small || seat < 0) return; const me = g.s.players[seat].hero, h = g.s.heroes[me], a = giftOf[me][0], p = g.prompt(h), d = { joshua: 'gale', daniel: 'greatFlame', vanessa: 'greatFreeze', michael: 'mightyPush' }[me], key = [me, a, p && p.k, p && p.who, g.s.known.includes(d)].join(); if (key !== this.key) { this.key = key; this.b.y.innerHTML = icon(a); this.b.y.style.display = g.s.known.includes(a) ? '' : 'none'; this.b.rb.innerHTML = p ? icon(p.k) : ''; this.b.rb.style.display = p ? '' : 'none'; this.b.rt.innerHTML = icon(d); this.b.rt.style.display = g.s.known.includes(d) ? '' : 'none'; }
  }
}
