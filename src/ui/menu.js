// Menus: one list on the screen at a time, found with a stick, a key, a pointer or a finger.
import { el } from './hud.js';
import { icon, button, backButton } from './icons.js';
import { Aloud } from './aloud.js';
export class Menus {
  constructor(root, { input, settings, sound = null }) { this.root = root; this.input = input; this.set = settings; this.stack = []; this.sound = sound; this.aloud = sound ? new Aloud(sound, settings) : null; this.fadeE = el('fade'); root.append(this.fadeE); this.tapped = 0;
    // a finger or a pointer on the word Back is the same as the button
    root.addEventListener('pointerdown', (e) => { if (e.target.closest && e.target.closest('.bk')) e.stopPropagation(); }, true); root.addEventListener('click', (e) => { if (e.target.closest && e.target.closest('.bk')) { e.stopPropagation(); this.tapped = 1; } }, true);
  }
  get open() { return this.stack.length > 0; }
  get top() { return this.stack[this.stack.length - 1]; }
  // s: { cls, bg, title, text, items or tabs, back, foot, any, on }; with `on` the screen reads the buttons itself
  // an item may have a picture (im: a file, pic: ready html), a heading before it (head), a class and a style of its own
  push(s) { if (this.top) this.top.e.style.display = 'none'; this.stack.push(s); this.draw(s); return s; }
  swap(s) { this.pop(true); return this.push(s); }
  pop(quiet) { const s = this.stack.pop(); if (!s) return; s.e.remove(); if (this.aloud) this.aloud.stop(); if (s.closed) s.closed(); if (this.top && !quiet) { this.top.e.style.display = ''; this.redraw(); } }
  clear() { if (this.aloud) this.aloud.stop(); while (this.stack.length) { const s = this.stack.pop(); s.e.remove(); } }
  redraw() { const s = this.top; if (s) { const at = s.at; s.e.remove(); this.draw(s, at); } }
  draw(s, at = null) {
    const e = s.e = el('menu ' + (s.cls || '')); s.at = 0; const items = typeof s.items === 'function' ? s.items() : s.items || []; s.now = items; const bg = s.bg ? `<div class="bg" style="background-image:url(${s.bg})"></div>` : '';
    e.innerHTML = `${bg}<div class="in">${s.title ? `<h${s.big ? 1 : 2}>${s.title}</h${s.big ? 1 : 2}>` : ''}${s.text ? `<p>${s.text}</p>` : ''}</div>`; const box = e.querySelector('.in'); let i = 0; s.els = [];
    if (s.tabs) { const t = el('tabs'); s.tabs.forEach((name, n) => { const b = this.item({ t: name, do: () => { s.tab = n; s.at = 0; this.redraw(); } }, i++, s); if (n === (s.tab || 0)) b.classList.add('on'); t.append(b); }); box.append(t); }
    if (s.html) box.append(el('body', typeof s.html === 'function' ? s.html() : s.html));
    const l = el(s.list || 'list'); for (const it of items) if (!it.gone) { if (it.head) l.append(el('head', it.head)); l.append(this.item(it, i++, s)); } box.append(l); s.noteE = el('note'); if (!s.any) box.append(s.noteE);
    if (s.foot !== false) e.append(el('foot', s.any ? '' : `${this.input.last === 'touch' ? '' : `<span>${button(this.input, 'a')} Choose</span>`}${s.back !== false ? backButton(this.input) : ''}`)); this.root.insertBefore(e, this.fadeE); const first = (s.tabs ? s.tabs.length : 0) + (s.first || 0); this.go(s, Math.min(s.els.length - 1, at ?? first), true); this.dev = this.input.last;
  }
  item(it, i, s) {
    const b = el('item ' + (it.cls || ''), '', 'button'); if (it.style) b.style.cssText = it.style; b.type = 'button'; const v = it.get ? it.get() : undefined; b.innerHTML = `${it.im !== undefined ? `<span class="im" style="${it.im ? `background-image:url(${it.im})` : ''}"></span>` : ''}${it.pic || ''}${it.ic ? icon(it.ic) : ''}${it.sub ? `<b>${it.t}</b><small>${it.sub}</small>` : `<span>${it.t}</span>`}${it.bar ? `<span class="bar"><i style="width:${Math.round(v * 100)}%"></i></span>` : it.get ? `<span class="v">${it.say ? it.say(v) : v}</span>` : ''}`; if (it.off) b.disabled = true;
    b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') this.go(s, i, true); }); b.addEventListener('click', () => { this.go(s, i, true); if (it.hold) return; this.press(s, 1); }); if (it.hold) { const up = () => { it.t0 = 0; }; b.addEventListener('pointerdown', () => { it.t0 = performance.now(); }); b.addEventListener('pointerup', up); b.addEventListener('pointerleave', up); } b._it = it; s.els[i] = b; return b;
  }
  go(s, i, quiet) { if (i < 0 || !s.els[i]) return; if (s.els[s.at]) s.els[s.at].classList.remove('at'); const same = s.at === i; s.at = i; const b = s.els[i]; b.classList.add('at'); if (b.scrollIntoView) b.scrollIntoView({ block: 'nearest', inline: 'nearest' }); if (s.noteE) { if (b._it.card) s.noteE.innerHTML = b._it.card() + (b._it.note || ''); else s.noteE.textContent = b._it.note || ''; } if (!quiet && !same && this.sound) this.sound.ui('move'); if (b._it.see) b._it.see(); }
  press(s, dir) { const b = s.els[s.at]; if (!b || b._it.off) return; const it = b._it; if (it.set) { it.set(dir); if (this.sound) this.sound.ui('move'); this.redraw(); return; } if (it.do && dir > 0) { if (this.sound) this.sound.ui('ok'); it.do(); } }
  // nearest thing in that direction, whatever the layout
  seek(s, dx, dy) { const a = s.els[s.at]; if (!a) return; const r = a.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2; let best = -1, bd = 1e9; s.els.forEach((e, i) => { if (i === s.at) return; const q = e.getBoundingClientRect(), x = q.left + q.width / 2 - cx, y = q.top + q.height / 2 - cy, f = x * dx + y * dy; const gap = dx ? (dx > 0 ? q.left - r.right : r.left - q.right) : dy > 0 ? q.top - r.bottom : r.top - q.bottom; if (f <= 4 || gap < -8) return; const d = f + Math.abs(dx ? y : x) * (dx ? 3 : .35); if (d < bd) { bd = d; best = i; } }); if (best >= 0) this.go(s, best); }
  update(m, dt) {
    const s = this.top; if (!s) return; if (this.tapped) { this.tapped = 0; m = { ...m, back: 1 }; } if (this.aloud) this.aloud.update(s.on || s.any ? null : s, s.els && s.els[s.at] && s.els[s.at]._it, dt); if (s.on) { s.on(m, dt); return; } if (this.dev !== this.input.last) this.redraw(); if (s.any) { if (m.ok || m.pause || m.x || m.y || s.touched) s.any(); return; } const cur = s.els[s.at], it = cur && cur._it;
    if (it && it.hold) { const down = m.okHeld || it.t0; it.h = down ? (it.h || 0) + dt : 0; cur.style.backgroundImage = it.h ? `linear-gradient(90deg,#e9c78470 ${it.h / it.hold * 100}%,#0000 0)` : ''; if (it.h >= it.hold) { it.h = 0; it.t0 = 0; it.do(); return; } }
    if (m.up) this.seek(s, 0, -1); else if (m.down) this.seek(s, 0, 1); else if (m.left) it && it.set ? this.press(s, -1) : this.seek(s, -1, 0); else if (m.right) it && it.set ? this.press(s, 1) : this.seek(s, 1, 0); else if (m.ok && !(it && it.hold)) this.press(s, 1); else if ((m.back || m.pause) && s.back !== false) { if (this.sound) this.sound.ui('back'); s.back ? s.back() : this.pop(); } else if (s.tabs && (m.lb || m.rb)) { s.tab = ((s.tab || 0) + (m.rb ? 1 : s.tabs.length - 1)) % s.tabs.length; this.redraw(); }
  }
  fade(on, secs = .5) { this.fadeE.style.transitionDuration = secs + 's'; this.fadeE.classList.toggle('on', on); return new Promise((r) => setTimeout(r, secs * 1000 + 20)); }
  ask(title, text, yes, no = 'No') { return new Promise((ok) => this.push({ cls: 'over mid', title, text, items: [{ t: no, do: () => { this.pop(); ok(false); } }, { t: yes, do: () => { this.pop(); ok(true); } }], back: () => { this.pop(); ok(false); } })); }
}
