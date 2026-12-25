// Every action and every menu, with a controller, with the keys and with fingers, in a real browser.
//   npm run browser -- controls [pad|keys|touch] [--only actions|menus|changed|simple|unplugged]
// The controller is made of plain numbers in the page; the keys and the fingers are the browser's own events.
import { open, wait, until } from './page.mjs'; import { record } from './record.mjs';
import { ACTIONS, PAD, KEYS, PICKS } from '../src/core/input.js';
const PLACE = '5.1'; // everybody is there and has learned nearly everything
export const NAME = { pad: 'controller', keys: 'keyboard', touch: 'touch' };
// a controller that only exists in the page
export const fakePad = () => { const P = globalThis.__pad = { on: false, axes: [0, 0, 0, 0], down: {} }; navigator.getGamepads = () => (P.on ? [{ index: 0, connected: true, axes: P.axes, buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: !!P.down[i], value: P.down[i] ? 1 : 0 })) }] : []); };
// one way of holding the game: press an action, move, look
export class Hands {
  constructor(T, dev) { this.T = T; this.page = T.page; this.dev = dev; }
  async ready() { if (this.dev === 'touch') this.cdp = await this.T.ctx.newCDPSession(this.page); if (this.dev === 'pad') await this.page.evaluate(() => { __pad.on = true; }); }
  finger(type, ...pts) { return this.cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y, id = 0]) => ({ x, y, id })) }); }
  middle(sel) { return this.page.evaluate((s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return r.width ? [r.left + r.width / 2, r.top + r.height / 2] : null; }, sel); }
  // where the finger goes for an action; the few that are pictures on the screen are pressed there
  spot(a) { const i = a in PICKS ? `.por.${PICKS[a]}` : a === 'way' ? '.goal' : a === 'all' ? '.royal' : `.touch button[data-k=${a}]`; return this.middle(i); }
  async press(a, ms = 110, code = null) {
    if (this.dev === 'pad') { const b = code ?? PAD[a][0]; await this.page.evaluate(([l, m]) => { for (const i of l) __pad.down[i] = m; }, [a === 'all' ? [6, 7] : [b], 1]); await wait(ms); await this.page.evaluate(() => { __pad.down = {}; }); }
    else if (this.dev === 'keys') { const k = code || KEYS[a][0]; if (/^Mouse/.test(k)) { await this.page.mouse.move(700, 300); await this.page.mouse.down({ button: k === 'Mouse0' ? 'left' : 'right' }); await wait(ms); await this.page.mouse.up({ button: k === 'Mouse0' ? 'left' : 'right' }); } else { await this.page.keyboard.down(k); await wait(ms); await this.page.keyboard.up(k); } }
    else { const p = await this.spot(a); if (!p) return false; await this.finger('touchStart', p); await wait(ms); await this.finger('touchEnd'); }
    await wait(70); return true;
  }
  async move(x, y, ms) {
    if (this.dev === 'pad') { await this.page.evaluate((a) => { __pad.axes = a; }, [x, -y, 0, 0]); await wait(ms); await this.page.evaluate(() => { __pad.axes = [0, 0, 0, 0]; }); }
    else if (this.dev === 'keys') { const k = [x > .3 && 'KeyD', x < -.3 && 'KeyA', y > .3 && 'KeyW', y < -.3 && 'KeyS'].filter(Boolean); for (const q of k) await this.page.keyboard.down(q); await wait(ms); for (const q of k) await this.page.keyboard.up(q); }
    else { await this.finger('touchStart', [200, 430]); await this.finger('touchMove', [200 + x * 70, 430 - y * 70]); await wait(ms); await this.finger('touchEnd'); }
  }
  async look(ms) {
    if (this.dev === 'pad') { await this.page.evaluate(() => { __pad.axes = [0, 0, 1, 0]; }); await wait(ms); await this.page.evaluate(() => { __pad.axes = [0, 0, 0, 0]; }); }
    else if (this.dev === 'keys') { await this.page.keyboard.down('KeyR'); await wait(ms); await this.page.keyboard.up('KeyR'); }
    else { await this.finger('touchStart', [760, 260]); for (let i = 1; i < 12; i++) { await this.finger('touchMove', [760 + i * 12, 260]); await wait(ms / 12); } await this.finger('touchEnd'); }
  }
}
// opens a chapter past its first scene, with every gift learned and the ring full
export async function begin(T, id = PLACE) {
  const { page } = T; await page.goto(T.url); await until(page, () => window.app && app.menus.open); await page.evaluate((c) => { app.me = app.fresh('medium'); app.play(c); }, id); await until(page, () => app.playing, 150);
  await page.evaluate(async () => { app.draw = false; const { Bot } = await import('/src/sim/bot.js'); const b = new Bot('family', 1, 0); b.skips = true; app.robot = (g) => b.think(g); }); await until(page, () => !(app.game.s.scene && app.game.s.scene.lock), 90);
  await page.evaluate(() => {
    app.robot = null; const T = window.T = { ev: [], got: {} }, hook = () => { const g = app.game; if (g.__t) return; g.__t = 1; const st = g.step.bind(g), tk = g.take.bind(g); g.step = (W, F) => { for (const k in W[0]) if (W[0][k] && W[0][k] !== '') T.got[k] = k === 'pick' ? W[0][k] : 1; if (W[0].lt && W[0].rt) T.got.all = 1; return st(W, F); }; g.take = () => { const l = tk(); for (const e of l) T.ev.push(e.e); return l; }; }; hook();
    const w = app.view.way.bind(app.view); app.view.way = () => { T.got.way = 1; w(); };
  });
}
// a scene that has begun meanwhile holds everybody still; it is over at once
const freed = async (page) => { if (await page.evaluate(() => !(app.game.s.scene && app.game.s.scene.lock))) return; await page.evaluate(async () => { const { Bot } = await import('/src/sim/bot.js'); const b = new Bot('family', 1, 0); b.skips = true; app.robot = (g) => b.think(g); }); await until(page, () => !(app.game.s.scene && app.game.s.scene.lock), 60); await page.evaluate(() => { app.robot = null; }); await wait(200); };
const fresh = (page) => page.evaluate(() => { T.ev.length = 0; T.got = {}; });
const seen = (page) => page.evaluate(() => ({ got: T.got, ev: [...new Set(T.ev)], hero: app.game.s.players[0].hero, menu: app.menus.open ? app.menus.top.title || app.menus.top.cls : '' }));
async function actions(T, H, ok) {
  const { page, dev } = { page: T.page, dev: H.dev }; const bad = [];
  const at = () => page.evaluate(() => { const h = app.game.s.heroes[app.game.s.players[0].hero]; return [h.x, h.z, app.view.cam.yaw + app.view.cam.fy]; });
  await H.move(0, 1, 300); const a = await at(); await H.move(0, 1, 1200); const b = await at(); if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 1.5) bad.push('move'); await H.move(0, -1, 1000); await wait(300); const c = await at(); await H.look(700); const d = await at(); if (Math.abs(c[2] - d[2]) < .05) bad.push('look');
  if (dev === 'touch') { await fresh(page); await H.finger('touchStart', [640, 250]); await H.finger('touchMove', [720, 240]); await H.finger('touchEnd'); await wait(200); if (!(await seen(page)).got.b) bad.push('flick'); }
  for (const act of [...ACTIONS, 'all']) {
    if (dev === 'touch' && act === 'lb') continue; // a finger picks a portrait instead
    const codes = dev === 'pad' ? (PAD[act].length ? PAD[act] : [null]) : dev === 'keys' ? KEYS[act] : [null];
    for (const code of codes) {
      await freed(page); await page.evaluate((k) => { const g = app.game; g.s.magic = 100; if (k === 'pick') return; }, act); if (act === 'way') await page.evaluate(() => app.hud.goalNow(6));
      if (dev === 'touch' && act === 'rb') await page.evaluate(() => { const g = app.game; if (!g.__p) g.__p = g.prompt.bind(g); g.prompt = () => ({ k: 'lift', who: g.s.players[0].hero === 'daniel' ? 'joshua' : 'daniel' }); });
      if (act in PICKS) await page.evaluate((h) => { const s = app.game.s; if (s.players[0].hero === h) s.players[0].hero = h === 'joshua' ? 'daniel' : 'joshua'; }, PICKS[act]);
      await wait(200); await fresh(page); const pressed = await H.press(act, 130, code); await wait(120); const r = await seen(page); let good = pressed;
      if (act === 'pause' || act === 'map') { good = !!r.menu; await page.evaluate(() => app.resume()); await wait(300); } else if (act in PICKS) good = r.got.pick === PICKS[act] && r.hero === PICKS[act]; else good = good && !!r.got[act];
      if (dev === 'touch' && act === 'rb') await page.evaluate(() => { app.game.prompt = app.game.__p; });
      if (!good) bad.push(act + (code !== null ? ':' + code : '') + ' ' + JSON.stringify(r).slice(0, 140));
    }
  }
  ok(`${NAME[dev]}/every-action`, !bad.length, bad.join(' | '));
}
// ---- menus: whatever is on a screen can be reached, chosen and left again with this device alone
const LEAVES = /^Back$|Go on|Continue|New game|Stop |Skip|Back to|title|Let the Keeper|^Pass|picture|rase|file|again|Somebody else|From the beginning|adventure|Easy|Medium|Hard|Empty|leaves/i;
const screen = (page) => page.evaluate(() => {
  const s = app.menus.top; if (!s) return null; const edge = s.els.map((_, i) => { const was = s.at, out = []; const go = app.menus.go; for (const [x, y] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { s.at = i; app.menus.go = (q, j) => { if (j !== i) out.push(j); }; app.menus.seek(s, x, y); } app.menus.go = go; s.at = was; return out; });
  const see = new Set([s.at]), q = [s.at]; while (q.length) for (const j of edge[q.pop()] || []) if (!see.has(j)) { see.add(j); q.push(j); }
  return { title: String(s.title || s.cls || '').replace(/<[^>]*>/g, ' ').slice(0, 50), tab: s.tab || 0, any: !!s.any, on: !!s.on, depth: app.menus.stack.length, back: s.back !== false, items: s.els.map((e, i) => ({ i, t: e.textContent.trim().slice(0, 44), set: !!e._it.set, off: !!e._it.off, hold: e._it.hold || 0, reach: see.has(i) })) };
});
async function menus(T, H, ok) {
  const { page } = T, bad = [], done = new Set(); let count = 0, screens = 0;
  const choose = async (i) => {
    if (H.dev === 'touch') { await page.evaluate((k) => app.menus.top.els[k].scrollIntoView({ block: 'nearest' }), i); await wait(60); const p = await page.evaluate((k) => { const e = app.menus.top.els[k], r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, hit = document.elementFromPoint(x, y); return { x, y, w: r.width, h: r.height, hit: !!hit && e.contains(hit) }; }, i); if (!p.hit) return `not under the finger`; if (Math.min(p.w, p.h) < 26) return `only ${Math.round(p.w)}×${Math.round(p.h)}`; await H.finger('touchStart', [p.x, p.y]); await H.finger('touchEnd'); }
    else { await page.evaluate((k) => app.menus.go(app.menus.top, k, true), i); await wait(40); await H.press('a', 60); } await wait(260); return '';
  };
  const back = async () => { if (H.dev === 'touch') { const p = await page.evaluate(() => { const e = [...document.querySelectorAll('.menu')].filter((q) => q.style.display !== 'none').pop().querySelector('.bk'); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }); if (!p) return; await H.finger('touchStart', p); await H.finger('touchEnd'); } else await H.press('b', 60); await wait(240); };
  const visit = async (path) => {
    let s = await screen(page); if (!s) return; const sig = s.title + '#' + s.tab + '#' + s.items.length; if (done.has(sig) || path.length > 5) return; done.add(sig); screens++; if (s.any || s.on) return; for (const it of s.items) if (!it.reach && !it.off) bad.push(`${sig}: cannot get to "${it.t}"`);
    const depth = s.depth; for (const it of s.items) {
      count++; if (it.off || it.hold || LEAVES.test(it.t)) continue; const kept = await page.evaluate(() => JSON.stringify(app.set)); const now = await screen(page); if (!now || now.depth !== depth || now.title !== s.title || now.items.length !== s.items.length) { bad.push(`${path.join(' > ')} > ${s.title}: lost after "${it.t}"`); return; }
      const e = await choose(it.i); if (e) { bad.push(`${s.title} > ${it.t}: ${e}`); continue; } if (await page.evaluate(() => !!app.catching)) { await page.evaluate(() => { app.catching = null; app.menus.redraw(); }); continue; } if (await page.evaluate(() => !!app.touch.arranging)) { await H.finger('touchStart', await H.middle('.touch .bar i')); await H.finger('touchEnd'); await wait(150); if (await page.evaluate(() => !!app.touch.arranging || !app.menus.open)) bad.push(`${s.title} > ${it.t}: no way back`); continue; } if (it.set) { const same = await page.evaluate((k) => { const now = JSON.stringify(app.set); Object.assign(app.set, JSON.parse(k)); app.changed('hand'); app.menus.redraw(); return now === k; }, kept); if (same && !/Clocks|Difficulty|Fights|Puzzles|Jumping|Family|Voices|Music|The world|Sudden/.test(it.t)) bad.push(`${s.title} > ${it.t}: nothing changed`); continue; }
      const n = await screen(page); if (!n) { bad.push(`${s.title} > ${it.t}: closed everything`); return; } if (n.depth > depth) { await visit([...path, s.title]); await back(); const b = await screen(page); if (!b || b.depth !== depth) { bad.push(`${n.title}: does not go back (${b && b.depth} against ${depth})`); while ((await screen(page) || { depth: 0 }).depth > depth) await page.evaluate(() => app.menus.pop()); } } else if (n.tab !== s.tab) { await visit(path); await page.evaluate((k) => { const m = app.menus.top; m.tab = k; m.at = 0; app.menus.redraw(); }, s.tab); }
    }
  };
  await page.evaluate(() => { app.playing = true; app.pause(); }); await wait(400); await visit([]); await page.evaluate(() => { app.playing = false; app.hud.show(false); app.menus.clear(); return app.home(); }); await wait(500); await visit(['title']); await page.evaluate(() => app.grown()); await wait(400); await visit(['grown-ups']);
  ok(`${NAME[H.dev]}/every-menu`, !bad.length && screens > 8, `${screens} screens, ${count} lines` + (bad.length ? ': ' + [...new Set(bad)].slice(0, 14).join(' | ') : ''));
}
// buttons are changed the way a player does it: settings, the line, the new button
async function changed(T, H, ok) {
  const { page, dev } = { page: T.page, dev: H.dev }; if (dev === 'touch') {
    await page.evaluate(() => { app.menus.clear(); app.playing = true; app.pause(); app.arrange(); }); await wait(300); const from = await H.middle('.touch button[data-k=x]'), to = [from[0] - 270, from[1] - 210]; 
    await H.finger('touchStart', from); for (let i = 1; i <= 6; i++) { await H.finger('touchMove', [from[0] - 45 * i, from[1] - 35 * i]); await wait(40); } await H.finger('touchEnd'); await wait(100); const at = await H.middle('.touch button[data-k=x]'), done = await H.middle('.touch .bar i'); await H.finger('touchStart', done); await wait(60); await H.finger('touchEnd'); await wait(200); await page.evaluate(() => app.resume()); await wait(400);
    const press = async (p) => { await fresh(page); await H.finger('touchStart', p); await wait(130); await H.finger('touchEnd'); return !!(await seen(page)).got.x; }, a = await press(to), kept = await page.evaluate(() => !!(JSON.parse(localStorage.getItem('rdr-longform-v1:settings')).binds.touch || {}).x), corner = await press([from[0], from[1]]); await page.evaluate(() => { app.set.binds = { ...app.set.binds, touch: null }; app.touch.place(); });
    ok('touch/changed-buttons', a && !corner && kept && Math.hypot(at[0] - to[0], at[1] - to[1]) < 4, `strike dragged by 270 and 210 points: there ${a}, at the old place ${corner}, kept ${kept}`); return;
  }
  const to = dev === 'pad' ? 10 : 'KeyB'; await page.evaluate((d) => { app.menus.clear(); app.playing = true; app.pause(); app.binds(d); const i = app.menus.top.els.findIndex((e) => /^Strike/.test(e.textContent)); app.menus.go(app.menus.top, i, true); }, dev); await wait(200); await H.press('a', 80); await wait(600); await H.press('x', 160, to); await wait(400);
  const set = await page.evaluate((d) => app.set.binds[d], dev); await page.evaluate(() => app.resume()); await wait(400); await fresh(page); await H.press('x', 130, to); const a = await seen(page); await fresh(page); await H.press('x', 130); const b = await seen(page); await page.evaluate((d) => { app.set.binds[d] = null; }, dev);
  ok(`${NAME[dev]}/changed-buttons`, !!a.got.x && !b.got.x, `${JSON.stringify(set)}, new ${!!a.got.x}, old ${!!b.got.x}`);
}
// simple controls: a stick and two buttons. A test player decides, but every decision goes through the device
async function simple(T, H, ok) {
  const { page, dev } = { page: T.page, dev: H.dev }; await page.evaluate(async (d) => {
    app.me = app.fresh('easy'); app.set.simple = 'on'; app.playing = false; await app.play('1.2'); app.draw = false; const { Bot } = await import('/src/sim/bot.js'), b = new Bot('simple', 1, 0); b.skips = true; const I = app.input, K = I.keys, t = I.touch, P = window.__pad; window.D = { used: {} }; const poll = I.poll.bind(I); let left = 0;
    I.poll = (dt) => {
      const g = app.game; if (app.playing && !app.menus.open) { const w = b.think(g), y = app.view.cam.yaw + app.view.cam.fy, s = Math.sin(y), c = Math.cos(y), mx = -(w.mx || 0) * c + (w.mz || 0) * s, my = (w.mx || 0) * s + (w.mz || 0) * c, x = w.x ? 1 : 0, a = w.a ? 1 : 0; for (const k of ['a', 'x', 'y', 'b', 'rb', 'lb', 'rt', 'lt']) if (w[k]) D.used[k] = (D.used[k] || 0) + 1; const lock = g.s.scene && g.s.scene.lock;
        if (d === 'pad') { P.on = true; P.axes = [mx, -my, 0, 0]; P.down = { 0: a || (lock ? 1 : 0), 2: x }; } else if (d === 'keys') { for (const [k, v] of [['KeyD', mx > .38], ['KeyA', mx < -.38], ['KeyW', my > .38], ['KeyS', my < -.38], ['Space', a || lock], ['KeyJ', x]]) v ? K.add(k) : K.delete(k); } else { I.touching = true; t.mx = mx; t.my = my; t.a = a || (lock ? 1 : 0); t.x = x; } }
      return poll(dt);
    };
  }, dev); await until(page, () => app.playing, 150); await page.evaluate(() => { app.game.jump(app.game.def.beats.findIndex((b) => b.k === 'fight')); }); const t0 = await page.evaluate(() => app.game.s.t); await until(page, (t) => !app.playing || app.game.s.t - t > 100, 260, t0); const r = await page.evaluate(() => ({ prog: app.game.s.prog, beat: app.game.s.beat.i, cp: app.game.s.cp.n, used: D.used }));
  ok(`${NAME[dev]}/simple-controls`, r.cp > 0 && r.prog > 60 && r.used.x > 0 && Object.keys(r.used).every((k) => k === 'a' || k === 'x'), `1.2 on Easy with the stick and two buttons, 100 s from its first fight on: ${r.prog.toFixed(0)} m, lantern ${r.cp}; buttons used ${JSON.stringify(r.used)}`);
}
async function unplugged(T, H, ok) {
  const { page, dev } = { page: T.page, dev: H.dev }; if (dev === 'touch') return; await page.evaluate(() => { const g = app.game; app.menus.clear(); app.playing = true; if (!g.fighting()) { const i = g.def.beats.findIndex((b) => b.k === 'fight'); if (i >= 0) g.jump(i); } }); await page.evaluate(async () => { const { Bot } = await import('/src/sim/bot.js'); const b = new Bot('family', 1, 0); b.skips = true; app.robot = (g) => b.think(g); }); await until(page, () => app.game.fighting() && !(app.game.s.scene && app.game.s.scene.lock), 90); await page.evaluate(() => { app.robot = null; }); await wait(300); const fight = await page.evaluate(() => app.game.fighting()); await H.move(0, 1, 500);
  if (dev === 'pad') await page.evaluate(() => { __pad.on = false; }); else await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyW' })); dispatchEvent(new Event('blur')); }); await wait(500); const a = await page.evaluate(() => ({ t: app.menus.open ? app.menus.top.title : '', time: app.game.s.t, keys: app.input.keys.size })); await wait(500); const b = await page.evaluate(() => app.game.s.t);
  if (dev === 'pad') { await page.evaluate(() => { __pad.on = true; }); await wait(300); await H.press('a', 90); await wait(300); if (await page.evaluate(() => app.menus.open)) { await H.press('a', 90); await wait(300); } } await fresh(page); await H.press('x', 130); const c = await seen(page), goes = await page.evaluate((t) => app.game.s.t > t, b);
  ok(`${NAME[dev]}/unplugged-and`, dev === 'pad' ? /asleep/.test(a.t) && b === a.time && goes && !!c.got.x : a.keys === 0 && !!c.got.x, `in a fight: ${!!fight}, ${JSON.stringify(a)}, goes on ${goes}, strikes ${!!c.got.x}`);
}
export async function run(which) {
  const i = which.indexOf('--only'), only = i >= 0 ? which.splice(i, 2)[1] : '', rows = [], list = which.length ? which : ['pad', 'keys', 'touch'];
  await Promise.all(list.map(async (dev) => {
    const T = await open({ w: 1024, h: 600, touch: dev === 'touch' }); await T.ctx.addInitScript(fakePad); const ok = (n, v, note = '') => { rows.push({ row: 'controls/' + n, status: v === null ? 'open' : v ? 'pass' : 'fail', by: 'browser', value: note }); console.log((v === null ? '?     ' : v ? 'ok    ' : 'FAILS ') + n + (note ? '  ' + note : '')); }; const H = new Hands(T, dev);
    for (const f of only ? [{ actions, unplugged, changed, menus, simple }[only]] : [actions, unplugged, changed, menus, simple]) try { await begin(T); await H.ready(); await H.press('b', 60); await f(T, H, ok); } catch (e) { ok(`${NAME[dev]}/${{ actions: 'every-action', unplugged: 'unplugged-and', changed: 'changed-buttons', menus: 'every-menu', simple: 'simple-controls' }[f.name]}`, false, String(e.message).split('\n')[0]); }
    const bad = [...new Set(T.errors)].filter((e) => !/favicon|\/copy\/|status of 404/.test(e)); if (bad.length) console.log('errors with the ' + NAME[dev] + ': ' + bad.slice(0, 4).join(' | ')); await T.close();
  }));
  if (!which.length && !only) record('controls', { rows }, rows); return rows.every((r) => r.status !== 'fail') ? 0 : 1;
}
