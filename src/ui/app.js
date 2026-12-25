// The game as a person meets it: title, saves, menus, the clock, the pictures and the sound, held together.
import { Game, DT, ORDER } from '../sim/sim.js'; import { follows } from '../sim/order.js';
import { checkpoint, passBeat } from '../sim/beats.js';
import { load, READY } from '../chapters/index.js';
import { planOf, lineText } from '../sim/chapter.js';
import { lines as LINES } from '../../data/all.js';
import { Saves, localStore, idbStore, Tab, oldGame } from '../core/save.js';
import { Copy } from '../core/copy.js';
import { loadSettings, saveSettings } from '../core/settings.js';
import { Input, toWorld } from '../core/input.js';
import { View } from '../view/view.js';
import { Hud, el, spoken } from './hud.js';
import { Menus } from './menu.js';
import { Touch } from './touch.js';
import { pages, bindItems } from './options.js';
import { journal } from './journal.js';
import { Sound } from '../audio/sound.js';
import { button, icon, HERO } from './icons.js';
import { camp, teach, keepPic, taleOf } from './camp.js'; import { tell } from './tales.js'; import { map } from './map.js'; import { Party } from './party.js'; import { trials, result, count as leafCount, Board } from './trials.js'; import { trialChapter, enter } from '../sim/trial.js'; import { Album } from './album.js'; import { roll } from './credits.js'; import { grown, clock as tellTime } from './grown.js';
import { KEEPSAKES, lessonPlaces, slotsFor, wear } from '../sim/boons.js';
import { Timed } from './timed.js'; import { First } from './first.js';
const HEROES = ['joshua', 'daniel', 'vanessa', 'michael'], ORDER4 = ['joshua', 'daniel', 'vanessa', 'michael'];
const LEVEL = { easy: ['Easy', 'The story first. You are never stuck and never told off.'], medium: ['Medium', 'A real adventure. You have to look, and you have to help each other.'], hard: ['Hard', 'For sharp eyes and quick hands. Every fight is a small plan.'] };
const PLACE = { woods: 'The Great Woods', canopy: 'The Treetop Canopy', caverns: 'The Scorched Caverns', frostpeak: 'Frostpeak', craglands: 'The Craglands', beneath: 'Beneath the Castle', festival: 'The Lantern Festival' };
const clock = (s) => (s < 3600 ? Math.max(1, Math.round(s / 60)) + ' min' : Math.floor(s / 3600) + ' h ' + Math.round(s % 3600 / 60) + ' min'), pic = (id) => `assets/ui/place-${(planOf(id) || {}).place || 'woods'}.webp`;
export const STORY = ORDER.filter((id) => !/^s/.test(id));
const LOOK = /iPad|iPhone|Android/.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.platform)) ? 'medium' : 'high';

const LONG = 8 * 36e5; // ms away before the Keeper tells it again
const app_items = (app) => function () { return pages(app.set, app)[this.tab || 0].items(); };

// with the camera out in front there is only one way to run: up the stick and down the stick both mean away from him
const onward = (o, g, v) => { if (!v.cam.front) return o; const y = g.world.at(g.s.prog + 1).yaw, a = Math.sin(y), b = Math.cos(y), f = o.mx * a + o.mz * b; if (f < 0) { o.mx -= 2 * f * a; o.mz -= 2 * f * b; } return o; };
// a side adventure opens when the guardian of its place is free
const sideOpen = (id, done) => { const p = planOf(id); return !!(p && p.side && done.includes(p.after)); };
export class App {
  constructor({ canvas, ui, timed = false }) {
    this.timed = timed ? new Timed(this) : null;
    this.canvas = canvas; this.ui = ui; const ls = (() => { try { return globalThis.localStorage; } catch { return null; } })(); this.ls = ls; this.set = loadSettings(ls); this.input = new Input({ win: window, settings: this.set }); this.sound = new Sound(this.set); this.sound.whoOf = (id) => { const l = lineText(id), w = l && l.who.toLowerCase(); return ORDER4.includes(w) ? w : ''; };
    this.hud = new Hud(ui, { input: this.input, settings: this.set }); this.board = new Board(this.hud); this.hud.show(false); this.sound.onBark = (id, len) => { this.hud.say(id, len); if (this.view && this.view.director) this.view.director.say(this.sound.whoOf(id), len, id); }; this.sound.onCaption = (t, way) => this.hud.sound(t, way); this.touch = new Touch(ui, this.input, this.hud); this.party = new Party(this, ui); this.menus = new Menus(ui, { input: this.input, settings: this.set, sound: this.sound }); this.skipE = el('teach'); this.skipE.style.cssText = 'bottom:calc(2*var(--u))'; ui.append(this.skipE);
    this.tab = ls ? new Tab(ls) : null; this.last = 0; this.acc = 0; this.playing = false; this.busy = false; this.slow = { t: 0, n: 0 }; this.held = 0; this.me = null; this.slot = 0; this.frame = this.frame.bind(this);
    addEventListener('resize', () => this.size()); document.addEventListener('visibilitychange', () => { if (document.hidden) { this.keep('hidden'); if (this.playing && !this.menus.open) this.pause(); this.sound.sleep(); } else this.sound.wake(); }); addEventListener('pagehide', () => { this.keep('closed'); if (this.tab) this.tab.leave(); });
  }
  async start(id) {
    this.album = await Album.open();
    this.copy = new Copy(async (f) => { const r = await fetch('copy/' + f, { cache: 'no-store' }); if (!r.ok) throw new Error('no'); return r.text(); }, async (f, t) => { const r = await fetch('copy/' + f, { method: 'POST', body: t }); if (!r.ok) throw new Error('no'); });
    this.saves = new Saves([await idbStore(), localStore()].filter(Boolean)); if (this.tab) { if (this.tab.other()) this.saves.readonly = true; else { this.tab.beat(); setInterval(() => { if (!this.saves.readonly) this.tab.beat(); }, 1500); } } requestAnimationFrame(this.frame);
    if (id) { this.me = this.fresh('medium'); return this.play(id); } if (this.set.macCopy && !this.timed && !this.saves.readonly) await this.copy.bring(this.saves); this.title();
  }
  fresh(diff) { return { made: Date.now(), played: 0, diff, sliders: {}, found: {}, lessons: {}, worn: {}, told: [], endings: [], done: [], best: {} }; }
  size() { if (this.view) this.view.screen.size(innerWidth, innerHeight); }
  // ---- outside the story
  title() {
    this.playing = false; this.hud.show(false); this.sound.music('main_theme'); const up = async () => { this.sound.unlock(); this.sound.ui('ok'); this.menus.pop(true); if (this.saves.readonly) { const ok = await this.menus.ask('The game is already open', 'It is running in another window. If you go on here, this window will not save. Closing the other one first is better.', 'Go on without saving', 'Look again'); if (!ok) { this.saves.readonly = this.tab.other(); return this.title(); } } this.home(); };
    this.menus.clear(); const s = this.menus.push({ cls: 'title', bg: 'assets/ui/title.webp', big: true, title: '<small>Joshua and</small>The Royal<br>Dragon Rescue', items: [], any: up, html: `<div class="press" style="margin-top:3em">Press any button</div>`, foot: false }); s.e.addEventListener('pointerdown', () => { this.menus.top === s && up(); }, { once: true });
  }
  // on an iPad, once there is something worth keeping: a game on the Home Screen keeps its saves, and gets the whole screen
  homeScreen(l) {
    const n = globalThis.navigator || {}, pad = /iPad/.test(n.userAgent || '') || n.platform === 'MacIntel' && n.maxTouchPoints > 1; if (!l || !pad || n.standalone || this.set.homeTold) return; this.set.homeTold = true; this.changed('homeTold');
    this.menus.push({ cls: 'mid', title: 'Keep the game on the Home Screen?', text: 'Safari may clear the saves of a page that nobody has opened for a week or more. From the Home Screen the game keeps them, and fills the whole screen. Tap the Share button, then “Add to Home Screen”. A save made here can be taken along: write it to a file in the settings, and read it there.', items: [{ t: 'All right', do: () => this.menus.pop() }] });
  }
  picture(id) { return pic(id); }
  async home() {
    if (this.timed) return this.timed.home();
    const last = await this.saves.latest(), l = last && last.data, items = []; if (l) items.push({ t: `Continue <small>${this.nameOf(l.chapter)}</small>`, do: () => this.continue(last.slot) });
    items.push({ t: 'New game', do: () => this.slots('new') }); if (l) items.push({ t: 'Choose a save', do: () => this.slots('open') }); if (l && l.done && l.done.length) items.push({ t: 'Play a chapter again', do: () => this.chapters(last) }); items.push({ t: 'Settings', do: () => this.settings() }, { t: 'For grown-ups', hold: 3, note: 'Hold for three seconds.', do: () => this.grown() });
    this.menus.clear(); this.menus.push({ cls: 'title', bg: 'assets/ui/title.webp', big: true, title: '<small>Joshua and</small>The Royal<br>Dragon Rescue', items, back: false }); this.homeScreen(l);
  }
  nameOf(id) { const p = planOf(id); return p ? p.name : ''; }
  async slots(why) {
    if (this.asking) return; this.asking = true; let all; try { all = await this.saves.list(); } finally { this.asking = false; } this.menus.push({ title: why === 'new' ? 'Where shall we keep it?' : 'Which one?', cls: 'mid', bg: 'assets/ui/title.webp', list: 'cards', items: all.map((s) => { const d = s.data; return { im: d ? pic(d.chapter) : '', t: d ? `${d.chapter === '0' ? 'Prologue' : d.chapter}. ${this.nameOf(d.chapter)}` : 'Empty', sub: d ? `${clock(d.played)} played, ${LEVEL[d.diff || 'medium'][0]}<br>${Object.keys(d.found || {}).length} things found${leafCount(d) ? `, ${leafCount(d)} ${leafCount(d) === 1 ? 'leaf' : 'leaves'}` : ''}` : s.newer ? 'Kept by a newer version of the game. It stays as it is.' : s.damaged ? 'A damaged save was here' : 'A fresh start', off: !d && (why === 'open' || s.newer), note: s.newer && d ? 'A newer version of the game went on from here. That part stays as it is.' : s.damaged && d ? 'The newest copy of this save was damaged. The one before it is fine.' : '', do: async () => { if (why === 'open') return this.continue(s.slot); if (d) { if (!await this.menus.ask('This place is in use', `${this.nameOf(d.chapter)}, ${clock(d.played)} played. Starting here would replace it.`, 'Replace it', 'Keep it')) return; if (!await this.menus.ask('Are you quite sure?', 'The old adventure will be gone.', 'Yes, begin again', 'No, keep it')) return; } this.slot = s.slot; this.level(); } }; }) });
  }
  level() { this.menus.push({ title: 'How shall we play?', text: 'You can change this at any time.', cls: 'mid', bg: 'assets/ui/title.webp', list: 'cards', first: 1, items: Object.entries(LEVEL).map(([k, [t, sub]]) => ({ im: `assets/ui/${{ easy: 'daniel', medium: 'vanessa', hard: 'joshua' }[k]}.webp`, t, sub, do: async () => { this.me = this.fresh(k); await this.saves.erase(this.slot); await this.album.clear(this.slot); this.play(READY.includes('0') ? '0' : READY[0]); } })) }); }
  async continue(slot) { const r = await this.saves.read(slot); if (!r.data) return this.slots('open'); this.slot = slot; const d = r.data; if (d.chapter === '7.1' && !d.state && d.done.includes('7.1')) return this.chapters({ slot, data: d }, true); this.away = Date.now() - (d.n || 0); this.me = { ...this.fresh(d.diff), ...d }; if (r.damaged) this.note = 'The newest copy of this save was damaged, so this is the one before it.'; this.play(d.chapter, d.state); }
  isOpen(id, done) { return READY.includes(id) && sideOpen(id, done); }
  placeName(p) { return PLACE[p] || ''; }
  // the boys' map, outside the story: every chapter that is behind them can be played again
  async chapters(last, end = false) {
    const d = last.data; this.slot = last.slot; this.me = { ...this.fresh(d.diff), ...d, story: { ...d.story, square: 0 } }; await this.album.use(this.slot); delete this.me.again;
    return map(this, { end, back: end ? false : undefined, go: (id) => { this.me.again = id; this.play(id); } });
  }
  settings() { const P = pages(this.set, this); return this.menus.push({ title: 'Settings', cls: this.playing ? 'over' : 'mid', bg: this.playing ? '' : 'assets/ui/title.webp', list: 'list wide', tabs: P.map((p) => p.name), items: app_items(this), closed: () => this.savePrefs() }); }
  savePrefs() { if (this.ls) saveSettings(this.ls, this.set); }
  changed(k) { if (k === 'second') [this.set.binds, this.set.other] = [this.set.other, this.set.binds]; this.hud.apply(); this.touch.place(); this.sound.levels(); if (this.view) this.view.screen.comfort(this.set); if (k === 'diff' && this.me) this.me.diff = this.game.s.diff; this.savePrefs(); }
  arrange() { const r = this.menus.root; r.classList.add('aside'); this.touch.arrange(() => { r.classList.remove('aside'); this.savePrefs(); }); }
  binds(dev) { this.menus.push({ title: dev === 'pad' ? 'Controller buttons' : 'Keys', cls: this.playing ? 'over' : 'mid', bg: this.playing ? '' : 'assets/ui/title.webp', list: 'list wide', items: () => bindItems(this.set, dev, this.input, this) }); }
  catchBind(dev, act) { this.catching = { dev, act, t: .35 }; this.menus.noteOnly = true; const n = this.menus.top.noteE; if (n) n.textContent = 'Now press the new button …'; }
  grown() { return grown(this); }
  async toFile() { const l = this.timed ? await this.saves.read(this.slot) : await this.saves.latest(); if (!l || !l.data) return this.hud.toast('<b>There is no save yet.</b>'); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([this.saves.toFile(l.data)], { type: 'application/json' })); a.download = `royal-dragon-rescue-${l.data.chapter}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2e4); }
  fromFile() { const i = document.createElement('input'); i.type = 'file'; i.accept = '.json,application/json'; i.onchange = async () => { const f = i.files[0]; if (!f) return; const r = this.saves.fromFile(await f.text()); if (!r.data) return this.menus.ask('That file cannot be read', r.bad === 'newer' ? 'It comes from a newer version of the game.' : 'It is damaged, or it is something else.', 'All right', 'Back'); const all = await this.saves.list(), free = all.find((s) => !s.data); let slot = free ? free.slot : -1; if (slot < 0) return this.menus.ask('All three places are in use', 'Make room first: a new game can replace an old one.', 'All right', 'Back'); await this.saves.write(slot, r.data); this.home(); }; i.click(); }

  // ---- inside the story
  // the two frightening chapters are announced to a grown-up, once for each save, with the gentler way at hand
  async warned(id) {
    const w = { '3.7': 'The next chapter goes through tunnels without light. For a few breaths the screen is almost black, and the way has to be found by listening. Nobody is hurt, and it ends beside a warm fire.', '4.35': 'In the next chapter the great dragon comes looking for the family. They hide from her eye, run from her along a gallery, and sit very still in a cellar while she listens. She is meant to be frightening. She hurts nobody.' }[id], m = this.me; if (!w || !this.set.warn || this.timed || this.robot || (m.warned || {})[id]) return true;
    this.menus.fade(false, .4); const go = await new Promise((ok) => this.menus.push({ cls: 'mid', bg: pic(id), title: 'A word to the grown-ups first', text: w, items: [{ t: 'Go on', do: () => ok(true) }, { t: 'Gentler shadows', note: 'Makes this chapter shorter and brighter.', get: () => this.set.gentle, say: (v) => (v ? 'On' : 'Off'), set: () => { this.set.gentle = !this.set.gentle; this.changed('gentle'); } }, { t: 'Another day', do: () => ok(false) }], back: () => ok(false) })); await this.menus.fade(true, .35); this.menus.clear(); if (go) m.warned = { ...m.warned, [id]: 1 }; return go;
  }
  // a guardian's trial: borrowed ground, no story, and nothing of it goes into the adventure but the leaves
  trial(R) { return this.play(R.ch, null, R); }
  async trialDone(e) {
    const R = this.game.def.trial, m = this.me, was = (m.trials || {})[R.id], best = Math.min(e.t, was ? was.t : e.t); m.trials = { ...m.trials, [R.id]: { got: R.goals.map((_, i) => (e.got[i] || was && was.got[i] ? 1 : 0)), t: best } };
    await this.saves.read(this.slot).then((r) => r.data && this.saves.write(this.slot, { ...r.data, trials: m.trials })); const g = this.game; await new Promise((ok) => setTimeout(ok, 2600)); if (this.game !== g || !this.playing) return; this.playing = false; this.hud.show(false); this.sound.quiet(1.2); await this.menus.fade(true, .8); this.menus.clear(); result(this, R, e, best); this.menus.fade(false, .6);
  }
  async toMap() { this.playing = false; this.hud.show(false); this.sound.quiet(.8); const r = await this.saves.read(this.slot); await this.home(); return this.chapters({ slot: this.slot, data: r.data || this.me }); }
  async play(id, state = null, R = null) {
    if (this.busy) return; this.busy = true; this.playing = false; this.hud.show(false); this.hud.hush(); const plan = planOf(id) || { name: '' }, recap = R ? '' : LINES.recaps[id]; this.sound.quiet(.8); await this.menus.fade(true, .35); this.menus.clear(); await this.album.use(this.slot); if (!R && !this.me.again && !this.timed) for (const a of lessonPlaces(this.me.done)) await this.teach(a); if (!R && !await this.warned(id)) { this.busy = false; return this.title(); }
    const s = this.menus.push({ cls: 'load', bg: pic(id), items: [], back: false, foot: false, html: `<small>${PLACE[plan.place] || ''}</small><h1>${R ? R.name : plan.name}</h1>${R ? `<p>${R.rule}</p>` : ''}${recap ? `<p>${spoken(recap)}</p>` : ''}<div class="line"><i></i></div>` }), bar = s.e.querySelector('.line i'), go = (v) => { bar.style.width = v * 100 + '%'; }; this.menus.fade(false, .4); const tell = !!(recap && state && this.away > LONG); if (tell) this.sound.voice('recap-' + id);
    try {
      const ch = R ? trialChapter(await load(id), R) : await load(id); go(.15); const m = this.me, o = { diff: R ? R.diff : m.diff, sliders: m.sliders, found: m.found, lessons: m.lessons, worn: m.worn, story: m.story, durations: this.sound.durations, seed: (m.made + id.length * 97) & 0xffff, players: 1 }; let g; try { g = new Game(ch, state ? { ...o, state } : o); } catch (e) { console.error(e); g = new Game(ch, o); } if (R) enter(g);
      this.game = g; this.party.seat(); if (this.view) this.view.dispose(); else { this.view = new View(this.canvas, { quality: this.set.quality === 'auto' ? LOOK : this.set.quality, settings: this.set }); this.view.onRumble = (hero, a, b, ms) => { const n = this.game.s.players.findIndex((p) => p.hero === hero); if (n >= 0) this.input.rumble(Math.max(0, this.input.players.indexOf(this.party.seats[n])), a, b, ms); }; } this.size(); let n = 0; await Promise.all([this.view.load(g, () => go(.15 + ++n * .2)), this.sound.chapter(id, plan)]); this.hud.first = new First(this.me.taught = this.me.taught || {}); this.view.jaws = this.sound.mix.voices; this.view.voices = this.sound; go(1); this.view.update(0, 1, true);
    } catch (e) { console.error(e.stack || e); this.busy = false; this.menus.clear(); const gone = globalThis.navigator && navigator.onLine === false || /fetch|load|network|import/i.test(e.message || ''); this.menus.push({ title: gone ? 'The game cannot be reached' : 'Something went wrong', text: gone ? 'The computer that keeps the game does not answer. Is it awake, and is this device on the same Wi-Fi? Your save is safe.' : 'The chapter could not be opened. Your save is safe.', cls: 'mid', items: [{ t: 'Try again', do: () => this.play(id, state, R) }, { t: 'Back to the title', do: () => this.title() }], back: false }); return; }
    await new Promise((r) => setTimeout(r, recap && state ? 1600 : 250)); if (tell && this.sound.saying) await this.recall(s); await this.menus.fade(true, .4); this.menus.clear(); this.busy = false; this.playing = true; this.acc = 0; this.last = performance.now(); this.hud.show(true); this.hud.goalNow(7); this.view.cam.cut(); this.menus.fade(false, .8); this.sound.start(this.game); if (this.note) { this.hud.toast(`<b>${this.note}</b>`, 7); this.note = ''; } if (state) this.menus.fade(false); else if (!R) this.keep('begin');
  }
  // somebody who comes back after a day away hears where the story had got to; any button goes on
  recall(s) { return new Promise((ok) => { const e = el('foot', `<span>${button(this.input, 'a')} Go on</span>`); s.e.append(e); s.e.addEventListener('pointerdown', () => { s.touched = 1; }); let t = 0; const end = () => { clearInterval(t); s.any = null; this.sound.hush(); ok(); }; s.any = end; t = setInterval(() => { if (!this.sound.saying) end(); }, 100); }); }
  // the newest state goes into the save; at a lantern, and when the page goes away
  keep(why) {
    const g = this.game, m = this.me; if (!g || !m || g.def.trial || !this.playing && why !== 'end') return Promise.resolve(); m.found = { ...m.found, ...g.s.found }; if (/^s/.test(g.def.id) && m.again) { return this.aside(why); } Object.assign(m, { story: g.s.story, lessons: g.s.lessons, worn: g.s.worn, sliders: g.s.sliders, diff: this.passed || g.s.diff }); if (m.again) { return this.saves.read(this.slot).then((r) => r.data && this.saves.write(this.slot, { ...r.data, found: { ...r.data.found, ...m.found } })); }
    const state = why === 'end' ? null : why === 'checkpoint' || !this.cp ? (this.cp = g.save()) : this.cp; if (why === 'checkpoint') this.hud.saving(); const d = { ...m, chapter: why === 'end' ? this.next || g.def.id : g.def.id, checkpoint: g.s.cp.n, state, settings: { difficulty: m.diff, sliders: m.sliders, players: g.s.players.length } }; delete d.again;
    return this.saves.write(this.slot, d).then((r) => { if (r.ok && this.set.macCopy && !this.timed) this.copy.send({ ...d, slot: this.slot, n: r.n }); if (!r.ok && !this.told) { this.told = 1; this.hud.toast('<b>This browser will not keep saves. A save file can be made from the pause menu.</b>', 8); } return r; });
  }
  // a side adventure leaves the big one where it is, and one small thing in it
  aside(why) {
    if (why !== 'end') return Promise.resolve(); const id = this.game.def.id, now = this.game.s.story, kept = Object.fromEntries(['garden', 'prints'].filter((n) => now[n] !== undefined).map((n) => [n, now[n]])), add = (d) => ({ ...(d || {}), ...kept, sides: [...new Set([...((d || {}).sides || []), id])] });
    return this.saves.read(this.slot).then((r) => { const d = r.data; if (!d) return null; let st = d.state; if (st) { const o = JSON.parse(st); o.story = add(o.story); st = JSON.stringify(o); } return this.saves.write(this.slot, { ...d, story: add(d.story), state: st, done: [...new Set([...d.done, id])] }); });
  }
  pause() {
    if (!this.playing || this.menus.open) return; const R = this.game.def.trial; if (R) { this.sound.duck(true); return this.menus.push({ cls: 'over pause', title: R.name, text: R.rule, items: [{ t: 'Go on', do: () => this.resume() }, { t: 'From the beginning', do: () => this.trial(R) }, { t: 'Settings', do: () => this.settings() }, { t: 'Back to the map', do: () => this.toMap() }], back: () => this.resume() }); } this.sound.duck(true); const g = this.game, s = g.s, b = g.def.beats[s.beat.i], stuck = s.hint.n >= 4 || ((s.fight && s.fight.tries) || s.beat.tries || 0) >= 4;
    const calm = !s.scene && !g.fighting() && !g.def.guise, items = [{ t: 'Go on', do: () => this.resume() }, { t: 'The map', do: () => map(this, { now: g.def.id }) }, { t: 'Journal', do: () => this.journal() }, { t: 'By the lantern', gone: !calm, note: 'Stories, lessons, keepsakes and the album.', do: () => camp(this) }, { t: 'Settings', do: () => this.settings() }]; if (stuck && b && !(s.scene)) items.push({ t: 'Let the Keeper help', note: 'He sees to this one. Nothing is lost by it.', do: () => { passBeat(g); this.resume(); } }); items.push({ t: 'Pass it over', note: 'Somebody else plays until the next lantern, on their own setting.', do: () => this.pass() }, { t: 'Back to the last lantern', do: () => { this.resume(); const c = s.cp; g.place(c.x, c.y, c.z, c.yaw); this.view.snap(); this.view.cam.cut(); } }); items.push({ t: 'Keep this picture', note: 'Puts what is on the screen into the album.', do: () => { this.view.update(0, 1, true); const ok = this.album.take(this.canvas, { ch: g.def.id, own: 1 }); this.resume(); this.hud.toast(ok ? `${icon('heart')}<b>In the album</b>` : '<b>There is no room for it.</b>'); } }); if (!this.timed) items.push(...this.party.items(() => this.resume())); items.push({ t: 'Save to a file', do: () => this.toFile() }, { t: 'Stop here', note: 'Everything up to the last lantern is kept.', do: async () => { await this.keep('hidden'); this.playing = false; this.menus.clear(); await this.menus.fade(true, .4); this.sound.quiet(.5); this.title(); this.menus.fade(false, .5); } });
    this.menus.push({ cls: 'over pause', title: this.nameOf(g.def.id), text: g.def.goals.steps[Math.min(s.goal, g.def.goals.steps.length - 1)] || '', items, back: () => this.resume() });
  }
  resume() { this.menus.clear(); this.last = performance.now(); this.acc = 0; this.sound.duck(false); this.input.keys.clear(); this.wait = .15; this.canvas.focus && this.canvas.focus(); }
  pass() { const old = this.passed || this.game.s.diff; this.menus.push({ cls: 'over', title: 'Pass it over', text: 'Until the next lantern, on which setting?', items: Object.entries(LEVEL).map(([k, [t]]) => ({ t, do: () => { this.passed = old; this.game.s.diff = k; this.resume(); } })) }); }
  camp(tab) { return camp(this, tab); }
  // something was changed by the lantern: into the save at once, also when no chapter is running
  campChanged() { if (this.playing) { this.cp = null; return this.keep('camp'); } const m = this.me; return this.saves.read(this.slot).then((q) => q.data && this.saves.write(this.slot, { ...q.data, lessons: m.lessons, worn: m.worn })); }
  // four heroes, two cards each; whoever has chosen already is not asked again
  async teach(after) { if (HEROES.every((h) => (this.me.lessons[after] || {})[h])) return; await teach(this, after, () => this.menus.fade(false, .5)); await this.menus.fade(true, .3); this.menus.clear(); }
  // a stone tells its story, a keepsake is put on if there is room for it
  found(e) {
    const g = this.game, id = g.def.id; if (e.k === 'stone') { const q = taleOf(id, e.id); if (q) { this.sound.duck(true); tell(this, q, () => { if (!this.menus.open) this.resume(); }); } return; }
    const k = e.k === 'treasure' && KEEPSAKES.find((q) => q.id === e.id); if (!k) return; const n = slotsFor(this.me.done), free = (g.s.worn[k.hero] || []).length < n; if (free) g.refit(null, wear({ ...g.s.worn }, k.id, n)); if (this.sound.barks) this.sound.barks.soon('hidden', k.hero); this.hud.toast(`${keepPic(k.id)}<div><small>${free ? `${HERO[k.hero]} carries it now` : `For ${HERO[k.hero]}, by the lantern`}</small><b>${k.name}</b><small>${k.does}</small></div>`, 8);
  }
  journal() { this.menus.push(journal(this)); }
  async ended() {
    const g = this.game, id = g.def.id, m = this.me; this.playing = false; this.hud.show(false); if (!m.done.includes(id)) m.done.push(id); m.played += 0; const nx = m.again ? null : follows(id, m.done, g.s.story); this.next = nx && READY.includes(nx) ? nx : id; this.cp = null; if (id === '7.1' && this.timed === null) { await this.keep('end'); await this.menus.fade(true, 1.6); this.sound.quiet(1); await new Promise((ok) => { roll(this, ok); this.menus.fade(false, 1.2); }); } if (this.timed) this.timed.done(id); await this.keep('end'); const has = nx && READY.includes(nx); this.sound.quiet(2); await this.menus.fade(true, 1.2);
    if (!this.timed && !m.again && lessonPlaces([id]).length) { await this.teach(id); g.refit(m.lessons, null); await this.keep('end'); }
    if (this.timed) { await this.timed.ended(id, nx); return this.menus.fade(false, .8); }
    if (id === '7.1') { await this.chapters({ slot: this.slot, data: (await this.saves.read(this.slot)).data || m }, true); return this.menus.fade(false, .8); }
    const small = m.again ? null : ORDER.find((q) => READY.includes(q) && (planOf(q) || {}).after === id && !m.done.includes(q)); const f = Object.keys(g.s.found).filter((k) => k.startsWith(id + '/')).length; this.menus.push({ cls: '', bg: has ? pic(nx) : pic(id), title: 'A good place to stop', text: `${this.nameOf(id)} is behind you.${f ? ` You found ${f} hidden thing${f > 1 ? 's' : ''} there.` : ''}`, items: m.again ? [...(/^s/.test(id) ? [{ t: 'Back to the adventure', do: () => this.continue(this.slot) }] : []), { t: 'Back to the title', do: () => this.title() }] : [...(has ? [{ t: `Go on: ${nx === '5.1' ? 'The Watch City' : this.nameOf(nx)}`, do: () => this.play(nx) }] : []), ...(small ? [{ t: `Somebody else's story: ${this.nameOf(small)}`, ic: 'bookmark', do: () => { this.me = { ...this.me, again: small }; this.play(small); } }] : []), { t: 'Stop for today', do: () => this.title() }], back: false }); this.menus.fade(false, .8);
  }
  // ---- sixty times a second
  frame(now) {
    requestAnimationFrame(this.frame); const real = Math.max(0, (now - this.last) / 1000), dt = Math.min(.1, real); this.last = now; if (this.timed && this.playing && !document.hidden) this.timed.tick(real, this.menus.open); const inp = this.input.poll(dt), p = inp[0]; if (this.catching) this.catch(dt); else if (this.menus.open) { this.menus.update({ ...p.menu, okHeld: p.a || p.enter || (this.input.last !== 'touch' && p.x && 0) }, dt); return; }
    if (!this.playing) return; if (p.menu.pause) return this.pause(); if (p.menu.map) { this.pause(); return this.journal(); } if (this.input.lost && !this.lost) { this.lost = 1; this.pause(); this.menus.push({ cls: 'over', title: 'The controller is asleep', text: 'Press its middle button to wake it, or go on with the keys or the screen.', items: [{ t: 'Go on', do: () => this.resume() }] }); return; } if (!this.input.lost) this.lost = 0; if (!this.timed) { const q = this.party.update(inp, dt); if (q === 'pause') return this.pause(); if (q === 'left') return; }
    this.tick(dt, inp); if (real < .5) this.watch(real);
  }
  tick(dt, inp) {
    const g = this.game, v = this.view, s = g.s, p = inp[0]; if (this.wait > 0) { this.wait -= dt; for (const k of ['a', 'b', 'x', 'y']) p[k] = 0; } const lock = s.scene && s.scene.lock; v.cam.look(p.lx * (this.set.look || 1) * .5, (this.set.invertY ? -1 : 1) * p.ly * (this.set.look || 1) * .5, dt); if (p.menu.up === undefined && p.way && !this.wasWay) { v.way(); this.hud.way(); } this.wasWay = p.way;
    // a scene is skipped by holding for a second, never by a single press
    const H = this.party.heroes(inp), holds = H.filter((r) => r && (r.b || r.a)).length; if (lock) { this.some = holds ? (this.some || 0) + dt : 0; this.held = holds === H.length ? this.held + dt : 0; this.skipE.classList.toggle('on', this.some > .12); if (this.some > .12) this.skipE.innerHTML = `${button(this.input, 'b')}<span>${holds < H.length ? 'Everybody has to hold it' : 'Keep holding to skip'}</span>`; } else if (this.held) { this.held = 0; this.skipE.classList.remove('on'); } const skip = lock && this.held > 1; if (skip) { this.held = 0; const t = LINES.skips[s.scene.id]; if (t) this.hud.toast(`<b>${t}</b>`, 5); }
    const yaw = v.cam.yaw + v.cam.fy, W = this.robot ? [{ ...this.robot(g), skip, next: 0 }] : H.map((r) => ({ ...onward(toWorld(r, yaw), g, v), skip, next: lock && r.menu.ok ? 1 : 0, choose: lock && Math.abs(r.mx) > .5 ? Math.sign(r.mx) : 0 })), speed = this.set.speed || 1; const S = this.set.simple; s.simple = S === 'auto' ? 0 : S === 'on' ? 1 : -1; s.clocks = this.set.clocks || 1; s.gentle = this.set.gentle ? 1 : 0; if (v.hold > 0) v.hold -= dt; else this.acc += dt * speed;
    let n = 0; const F = this.party.small(inp).map((r) => (r ? toWorld(r, yaw) : {})); while (this.acc >= DT && n < 5 && this.playing) { v.before(); g.step(W, F); const ev = g.take(); if (ev.length) { v.events(ev); this.hud.events(g, ev); this.board.events(ev); this.sound.events(g, ev, v); this.on(ev); } for (const w of W) { w.next = 0; if (this.hud.picked) { w.choose = this.hud.picked[0]; w.next = this.hud.picked[1]; this.hud.picked = this.hud.picked[1] ? null : [this.hud.picked[0], 1]; } } this.acc -= DT; n++; } if (n === 5) this.acc = 0; tellTime(this.me, dt); this.remind(dt);
    v.update(dt, Math.min(1, this.acc / DT), this.draw !== false); this.hud.update(g, dt, v); this.board.update(g, dt); this.touch.update(g, true, this.party); this.sound.update(g, dt, v); if (this.draw !== false && !this.me.again && !this.timed && !g.def.trial) this.album.watch(g, this.canvas, dt);
  }
  on(ev) { if (this.timed) this.timed.on(ev); for (const e of ev) { if (e.e === 'checkpoint') { if (this.passed) { this.game.s.diff = this.passed; this.passed = ''; } this.keep('checkpoint'); } else if (e.e === 'trialwon') this.trialDone(e); else if (e.e === 'found') this.found(e); else if (e.e === 'chapterEnd') this.ended(); else if (e.e === 'again') this.hud.toast('<b>Take a breath. Again.</b>', 2.5); } }
  // for whoever asked to be told when half an hour is over
  remind(dt) { const n = this.set.remind; if (!n || this.timed) return; this.sat = (this.sat || 0) + dt; if (this.sat < n * 60 || this.game.s.scene || this.game.fighting()) return; this.sat = 0; this.hud.words('KEEPER', `That was ${n} minutes. The next lantern would be a good place to stop.`, 7); }
  // the machine is measured while playing; if it is too slow, one thing is given up at a time
  watch(dt) { const w = this.slow; if (this.set.quality !== 'auto' || this.game.s.scene || document.hidden) return; w.t += dt; w.n++; if (w.t < 3) return; const ms = w.t / w.n * 1000; w.t = w.n = 0; w.bad = ms > 19.5 ? (w.bad || 0) + 1 : 0; this.ms = ms; if (w.bad >= 2) { w.bad = 0; const k = this.view.screen.stepDown(); if (k) this.view.apply(); } }
  catch(dt) { const c = this.catching; if ((c.t -= dt) > 0) { this.was0 = [...this.input.keys].join(); return; } let got = null; if (c.dev === 'keys') { got = [...this.input.keys][0]; } else for (const p of this.input.pads()) if (p) p.buttons.forEach((b, i) => { if (b.pressed) got = i; }); if (got === null || got === undefined) return; this.catching = null; if (got !== 'Escape') { this.set.binds[c.dev] = { ...(this.set.binds[c.dev] || {}), [c.act]: [got] }; this.changed('binds'); } this.input.keys.clear(); this.menus.redraw(); }
}
export { checkpoint, oldGame };
