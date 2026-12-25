// By the lantern: the stories that were found, what the Keeper has taught, what everybody wears, and the photographs.
import { KEEPSAKES, lessonsAfter, lessonPlaces, slotsFor, suggested, wear } from '../sim/boons.js';
import { HEROES } from '../sim/tune.js'; import { planOf } from '../sim/chapter.js';
import { SECRETS } from '../../data/secrets.js';
import { HERO, icon } from './icons.js';
import { TALES, picture, tell } from './tales.js';
import { sketch } from './sketch.js';
const COLS = 6, ROWS = 4, ORDER = ['joshua', 'daniel', 'vanessa', 'michael'];
const GUARDIAN = { 1.7: 'the Great Bear', 2.6: 'Old Vine', 3.6: 'the Golem', 4.6: 'the Yeti', 5.6: 'the Gargoyle' };
const STONES = Object.entries(SECRETS).flatMap(([ch, o]) => Object.entries(o.stone || {}).map(([part, tale]) => ({ tale, at: ch + '/' + part, ch }))).sort((a, b) => Object.keys(TALES).indexOf(a.tale) - Object.keys(TALES).indexOf(b.tale));
export const taleOf = (ch, part) => (((SECRETS[ch] || {}).stone) || {})[part];
export const keepPic = (id) => { const i = KEEPSAKES.findIndex((k) => k.id === id), o = SHEET.indexOf(id); return i < 0 ? '' : `<span class="keep" style="background-position:${o % COLS / (COLS - 1) * 100}% ${Math.floor(o / COLS) / (ROWS - 1) * 100}%"></span>`; };
const SHEET = 'wolfcord ropeknot ribbon marble drum fork cricket spectacles coal papercrown fireflies handmirror thimble whistle mitten dancecard thumbharp musicbox apron carabiner brake glove flask weight'.split(' ');
const name = (ch) => (planOf(ch) || { name: '' }).name;
// what this adventure has: from the game that is running, or from the save on the shelf
const have = (app) => { const g = app.game, m = app.me, run = g && app.playing; return { g: run ? g : null, m, found: { ...m.found, ...(run ? g.s.found : {}) }, lessons: run ? g.s.lessons : m.lessons, worn: run ? g.s.worn : m.worn, done: m.done }; };
const changed = (app, h, lessons, worn) => { if (h.g) h.g.refit(lessons, worn); if (lessons) h.m.lessons = lessons; if (worn) h.m.worn = worn; app.campChanged(); };
const card = (p, on, extra = '') => ({ cls: 'lesson' + (on ? ' chosen' : ''), pic: sketch(p.id), t: p.name, sub: p.does + extra });

const stories = (app) => { const h = have(app); return STONES.map((q) => { const on = !!h.found[q.at], T = TALES[q.tale]; return on ? { im: picture(q.tale), t: T.title, sub: name(q.ch), do: () => tell(app, q.tale) } : { cls: 'dim', im: '', t: 'A story stone', sub: 'Somewhere in ' + name(q.ch), off: true }; }); };
const lessons = (app) => { const h = have(app), P = lessonPlaces(h.done); if (!P.length) return [{ t: 'The Keeper teaches everybody something when the first guardian is free.', off: true, cls: 'plain' }]; return P.flatMap((a) => lessonsAfter(a).flatMap((l) => l.pair.map((p, i) => ({ ...card(p, ((h.lessons[a] || {})[l.hero]) === p.id), head: i ? '' : `<b>${HERO[l.hero]}</b><small>after ${GUARDIAN[a]}</small>`, do: () => { changed(app, h, { ...h.lessons, [a]: { ...(h.lessons[a] || {}), [l.hero]: p.id } }, null); app.menus.redraw(); } })))); };
const keepsakes = (app) => { const h = have(app), n = slotsFor(h.done); return ORDER.flatMap((id) => KEEPSAKES.filter((k) => k.hero === id).map((k, i) => { const on = !!h.found[k.in + '/' + k.id], w = (h.worn[id] || []).includes(k.id); return { head: i ? '' : `<b>${HERO[id]}</b><small>carries ${(h.worn[id] || []).length} of ${n}</small>`, cls: 'tiny' + (on ? w ? ' chosen' : '' : ' dim'), pic: on ? keepPic(k.id) : `<span class="keep none">${icon('heart')}</span>`, t: on ? k.name : 'Not found yet', note: on ? k.does + (w ? '' : ' Choose it to carry it.') : `Somewhere in ${name(k.in)}: ${k.where}.`, do: on ? () => { changed(app, h, null, wear({ ...h.worn }, k.id, n)); app.menus.redraw(); } : null }; })); };
const album = (app, S) => { const A = app.album; if (!A || !A.list.length) return [{ t: 'No pictures yet. The game keeps one now and then, and you can take one yourself from the pause menu.', off: true, cls: 'plain' }]; return [...A.list].reverse().map((p) => ({ im: S.pics[p.n] || '', t: name(p.ch), sub: p.own ? 'Taken by one of you' : '', do: () => look(app, p, S) })); };
const look = (app, p, S) => { app.menus.push({ cls: 'photo', html: `<img alt="" src="${S.pics[p.n]}">`, title: name(p.ch), items: [{ t: 'Back', do: () => app.menus.pop() }, { t: 'Take it out of the album', do: async () => { if (!await app.menus.ask('Take this picture out?', 'It will be gone.', 'Yes', 'No')) return; await app.album.drop(p.n); app.menus.pop(); } }] }); };
const TABS = [['Stories', stories, 'cards small'], ['What the Keeper taught', lessons, 'cards pairs'], ['Keepsakes', keepsakes, 'cards keeps'], ['Album', album, 'cards small']];
let opening = 0;   // the pictures take a moment to come: a second press meanwhile must not open it twice
export async function camp(app, tab = 0) {
  if (opening) return null; opening = 1; const pics = {}; try { if (app.album) for (const p of app.album.list) pics[p.n] = await app.album.get(p.n); } finally { opening = 0; }
  const S = { cls: app.playing ? 'over camp' : 'mid camp', bg: app.playing ? '' : 'assets/ui/title.webp', title: 'By the lantern', tab, tabs: TABS.map((t) => t[0]), pics, get list() { return TABS[this.tab || 0][2]; }, items() { return TABS[this.tab || 0][1](app, this); } }; return app.menus.push(S);
}
// after a guardian: every one of the four chooses one of two
export async function teach(app, after, before = () => {}) {
  const m = app.me, L = lessonsAfter(after), hint = m.diff === 'easy' ? suggested(after) : {}; let first = true; m.lessons = { ...m.lessons, [after]: { ...(m.lessons[after] || {}) } };
  for (const id of HEROES.length ? ORDER : []) { const l = L.find((q) => q.hero === id); if (!l || m.lessons[after][id]) continue; await new Promise((ok) => { app.menus.push({ cls: 'mid teachme', bg: app.picture(after), title: `<small>The Keeper has something for ${HERO[id]}</small>Which of these two?`, list: 'cards pairs', back: false, first: hint[id] ? l.pair.findIndex((p) => p.id === hint[id]) : 0, items: l.pair.map((p) => ({ ...card(p, false, hint[id] === p.id ? '<br><i>The Keeper would take this one.</i>' : ''), do: () => { m.lessons[after][id] = p.id; app.menus.pop(true); ok(); } })), text: `<span class="face"><img alt="" src="assets/ui/${id}.webp"></span> You can change your mind by any lantern.` }); if (first) { first = false; before(); } }); }
}
