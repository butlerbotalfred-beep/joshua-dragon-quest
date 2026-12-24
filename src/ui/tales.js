// The story stones. Opened, a stone throws its story on the parchment: shadows and lamplight, and the Keeper's voice.
import { script } from '../../data/all.js';
import { el, pages, spoken } from './hud.js';
import { button } from './icons.js';
export const TALES = Object.fromEntries(script.filter((s) => s.kind === 'tale').map((s) => [s.id.slice(2), s]));
export const picture = (id, n = 1) => `assets/ui/tales/${id}-${n}.webp`;
const PANELS = 3, REST = .9; // pictures to a story; breath between two lines
// opens the story over whatever is there; `done` is called when it is over or somebody goes back
export function tell(app, id, done = () => {}) {
  const T = TALES[id]; if (!T) { done(); return null; } const { menus, sound, set } = app; let i = -1, left = 0, parts = [], p = 0, over = false;
  const s = menus.push({ cls: 'tale', items: [], back: false, foot: false, html: `<div class="stage"><div class="sheet"></div></div><h3>${T.title}</h3><p class="words"></p>`, on: (m, dt) => { if (m.back || m.pause) return end(); if (m.ok || m.x || m.y || s.touched) { s.touched = 0; return next(); } turn(dt); } });
  const sheet = s.e.querySelector('.sheet'), words = s.e.querySelector('.words'); s.e.addEventListener('pointerdown', () => { s.touched = 1; }); s.e.append(el('foot', `<span>${button(app.input, 'a')} Go on</span><span>${button(app.input, 'b')} Back</span>`));
  for (let n = 2; n <= PANELS; n++) new Image().src = picture(id, n);
  const show = (n) => { const old = [...sheet.children], im = el('shade s' + n, `<span><img alt="" draggable="false" src="${picture(id, n)}"></span>`); sheet.append(im); requestAnimationFrame(() => im.classList.add('on')); for (const o of old) { o.classList.remove('on'); setTimeout(() => o.remove(), 1300); } };
  const next = () => {
    if (over) return; if (++i >= T.lines.length) return end(); const l = T.lines[i], n = Math.min(i, PANELS - 1) + 1; if (n !== s.panel) { s.panel = n; show(n); }
    const len = sound.durations[l.id] || 2 + spoken(l.text).length * .06, all = pages(l.text, 150), sum = all.join('').length; parts = all.map((t) => ({ t, len: t.length / sum * len })); p = -1; left = len + REST; flip(); sound.voice(l.id);
  };
  const flip = () => { p++; words.textContent = set.captions ? parts[p].t : ''; s.until = left - parts[p].len; };
  const turn = (dt) => { left -= dt; if (p < parts.length - 1 && left <= s.until) flip(); if (left <= 0) next(); };
  const end = () => { if (over) return; over = true; sound.hush(); menus.pop(); done(); };
  next(); return s;
}
