// The end: names going by, beside the photographs of this family's own adventure, and then two candles in a window.
import { button, backButton } from './icons.js'; import { el } from './hud.js';
const NAMES = [
  ['', 'The Royal Dragon Rescue'], ['A story by', 'Michael and Vanessa', 'and their boys'],
  ['The family', 'Joshua, who is quick', 'Daniel, who is warm', 'Vanessa, who is winter', 'Michael, who does not move'],
  ['The hatchlings', 'Speedy', 'Ember', 'Frosty', 'Samson'], ['And', 'The Keeper', 'Renee, the Ward', 'The dragon, who has a name now'],
  ['The guardians', 'The Great Bear', 'Old Vine', 'The Golem', 'The Yeti', 'The Gargoyle'],
  ['Also seen', 'Nineteen owls and one very tired Elder', 'The Gray Mother and all her pups', 'Biscuit', 'The smallest clinker', 'One ledgeling, upside down'],
  ['Places, pictures and program', 'Made with Claude, by Anthropic'], ['Characters and their movements', 'Meshy'], ['Voices, sounds and paintings', 'Fish Audio'], ['Music', 'Suno', 'The Lantern Song: played by the game itself'],
  ['Made of', 'three.js', 'postprocessing', 'n8ao', 'meshoptimizer', 'Skies by pmndrs'],
  ['No owl, deer, rabbit, horse or dog', 'was ever a foe in this story'], ['With thanks to', 'everybody who leaves a light on'],
];
const LICENSES = 'three.js (MIT), postprocessing (Zlib), n8ao (CC0), meshoptimizer (MIT), sky pictures from pmndrs assets (CC0). The license texts lie beside the files in the folder "vendor".';
export const licenses = (app) => app.menus.push({ title: 'Credits and licenses', cls: 'mid', html: `<p>Story and characters: Michael and Vanessa and their boys. Program, places and pictures: made with Claude. Characters: Meshy. Voices, sounds and paintings: Fish Audio. Music: Suno, and the game itself.</p><p>${LICENSES}</p>`, items: [{ t: 'See the names go by', do: () => roll(app) }, { t: 'Back', do: () => app.menus.pop() }] });
const SPEED = 5.2, LAST = 14, EACH = 6.5, FAST = 6; // units of the screen a second; seconds for the window; seconds for a photograph; how much faster with a button held
export async function roll(app, done = () => {}) {
  const A = app.album, all = A ? A.list : [], pick = all.length <= 24 ? all : Array.from({ length: 24 }, (_, i) => all[Math.floor(i * all.length / 24)]), pics = []; for (const p of pick) { const d = await A.get(p.n); if (d) pics.push(d); }
  let y = 0, t = 0, n = -1, closing = 0, over = false; const { sound, menus } = app; sound.unlock(); sound.music('ending_festival');
  const s = menus.push({ cls: 'credits' + (pics.length ? '' : ' alone'), items: [], back: false, foot: false, html: `<div class="snaps"></div><div class="names"><div>${NAMES.map(([h, ...l]) => `<section>${h ? `<small>${h}</small>` : ''}${l.map((x) => `<b>${x}</b>`).join('')}</section>`).join('')}</div></div><div class="window"></div>`, on: (m, dt) => {
    if (m.back || m.pause) return end(); if (closing) { closing += dt; if (closing > LAST || closing > 3 && (m.ok || s.touched)) end(); return; }
    t += dt; y += dt * SPEED * (m.okHeld || s.held ? FAST : 1) * u(); moving.style.transform = `translateY(${-y}px)`; if (pics.length && Math.floor(t / EACH) !== n) { n = Math.floor(t / EACH); snap(pics[n % pics.length], n); } if (y > moving.scrollHeight) { closing = .01; s.e.classList.add('closing'); }
  } });
  const u = () => parseFloat(getComputedStyle(s.e).getPropertyValue('--px')) || innerHeight / 56, moving = s.e.querySelector('.names > div'), snaps = s.e.querySelector('.snaps'); s.e.append(el('foot', `<span>${button(app.input, 'a')} Hold: faster</span>${backButton(app.input, 'Enough')}`));
  s.e.addEventListener('pointerdown', () => { s.held = 1; s.touched = 1; }); s.e.addEventListener('pointerup', () => { s.held = 0; });
  const snap = (src, i) => { const old = [...snaps.children], e = el('snap', `<img alt="" src="${src}">`); e.style.setProperty('--r', ((i * 37) % 7 - 3) * .7 + 'deg'); snaps.append(e); requestAnimationFrame(() => e.classList.add('on')); for (const o of old) { o.classList.remove('on'); setTimeout(() => o.remove(), 1600); } };
  const end = () => { if (over) return; over = true; menus.pop(); done(); }; return s;
}
