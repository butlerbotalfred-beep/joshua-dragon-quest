// What only shows after a long time, or at the very first moment.
//   npm run soak [leaks|soak|first|stalls|offline]
// Memory is what the graphics library and the browser count; the machine draws in software, so nothing here says how fast the game is.
import { open, wait, until, quick } from './page.mjs'; import { record } from './record.mjs'; import { READY } from '../src/chapters/index.js';
const still = () => { app.robot = () => ({ mx: 0, mz: 0 }); };
const player = async (page) => page.evaluate(async () => { const { Bot } = await import('/src/sim/bot.js'); let g0 = null, b = null; app.robot = (g) => { if (g !== g0) { g0 = g; b = new Bot('family', 1, 0); b.skips = true; } return b.think(g); }; });
const title = async (T) => { await T.page.goto(T.url); await until(T.page, () => window.app && app.menus.open); await T.page.evaluate(still); };
const start = async (page, id) => { await page.evaluate((c) => { app.playing = false; app.me = app.fresh('medium'); app.play(c); }, id); await until(page, () => app.playing || !app.busy && app.menus.open && /reached|wrong/.test(app.menus.top.title), 150); return page.evaluate(() => (app.playing ? '' : app.menus.top.title)); };
const memory = (page) => page.evaluate(() => { const m = app.view.screen.r.info; return { geo: m.memory.geometries, tex: m.memory.textures, prog: m.programs.length }; });
const CHECKS = {
  // every chapter after every other, twice: the second time round nothing may be left of the first
  async leaks(ok) {
    const half = Math.ceil(READY.length / 2), bad = [], ends = []; let n = 0;
    await Promise.all([READY.slice(0, half), READY.slice(half)].map(async (list) => {
      const T = await open({ w: 320, h: 180, args: ['--js-flags=--expose-gc'] }); await title(T); const first = {}, heap = []; for (const lap of [1, 2]) for (const id of list) {
        const e = await start(T.page, id); if (e) { bad.push(`${id}: ${e}`); continue; } await wait(300); const m = await memory(T.page); n++; if (lap === 1) first[id] = m; else for (const k of ['geo', 'tex']) if (m[k] > first[id][k] * 1.05 + 2) bad.push(`${id} ${k} ${first[id][k]} to ${m[k]}`);
        if (id === list[list.length - 1]) heap.push(await T.page.evaluate(() => { gc(); gc(); return Math.round(performance.memory.usedJSHeapSize / 1e6); }));
      } ends.push(heap.join(' to ') + ' MB'); if (heap[1] > heap[0] * 1.05 + 5) bad.push(`memory of the page ${heap.join(' to ')} MB`); for (const e of new Set(T.errors)) if (!/copy|404/.test(e)) bad.push(e.slice(0, 160)); await T.close();
    })); ok('leaks', !bad.length, `${n} chapters opened one after another; memory of the page after the first and second round: ${ends.join(', ')}` + (bad.length ? ': ' + bad.slice(0, 12).join(' | ') : ''));
    record('soak-old', {}, [{ row: 'old/dispose', status: bad.length ? 'fail' : 'pass', by: 'browser', value: `${n} chapters` }]);
  },
  // two hours of the story in one sitting, by a test player, as fast as the machine can count
  async soak(ok) {
    const T = await open({ w: 320, h: 180, args: ['--js-flags=--expose-gc'] }), { page } = T; await title(T); await player(page); await page.evaluate(() => { app.draw = false; }); let e = await start(page, '0'), t = 0; const seen = ['0'], heap = [], bad = []; const mem = () => page.evaluate(() => { gc(); gc(); return Math.round(performance.memory.usedJSHeapSize / 1e6); });
    while (!e && t < 7200) {
      const a = await page.evaluate(() => app.me.played || 0); await quick(page, 240); const b = await page.evaluate(() => app.me.played || 0); t += b - a; heap.push(await mem());
      if (!await page.evaluate(() => app.playing)) { await until(page, () => app.menus.open && !app.busy && (app.menus.top.items || []).length, 60).catch(() => 0); const next = await page.evaluate(() => { const l = (typeof app.menus.top.items === 'function' ? app.menus.top.items() : app.menus.top.items), i = l.find((q) => /^Go on/.test(q.t)); if (i) i.do(); return i ? i.t : app.menus.top.title; }); if (!/^Go on/.test(next)) { bad.push('stopped at ' + next); break; } await until(page, () => app.playing || !app.busy && app.menus.open && !(app.menus.top.cls === 'load'), 150); for (let k = 0; k < 12 && !await page.evaluate(() => app.playing); k++) { await page.evaluate(() => { const m = app.menus; if (m.open && m.top.els[0]) m.press(m.top, 1); }); await wait(2500); } if (!await page.evaluate(() => app.playing)) { bad.push('did not go on: ' + await page.evaluate(() => app.menus.open && app.menus.top.title)); break; } seen.push(await page.evaluate(() => app.game.def.id)); }
      else if (await page.evaluate(() => app.menus.open)) await page.evaluate(() => app.resume());
    }
    for (const q of new Set(T.errors)) if (!/copy|404/.test(q)) bad.push(q.slice(0, 160)); const early = Math.max(...heap.slice(0, 4)), late = Math.max(...heap.slice(-4)); ok('soak', !e && !bad.length && t >= 7200 && late < early * 1.35 + 20, `${(t / 3600).toFixed(1)} h of the game in one page, ${seen.length} chapters (${seen[0]} to ${seen[seen.length - 1]}), memory at first up to ${early} MB, at the end up to ${late} MB; whether the sound stays in time was not measured` + (bad.length ? ': ' + bad.slice(0, 6).join(' | ') : '')); await T.close();
  },
  async first(ok) {
    const T = await open(), list = []; T.page.on('response', (r) => { list.push(r.request().sizes().then((s) => [new URL(r.url()).pathname, s.responseBodySize + s.responseHeadersSize]).catch(() => null)); }); await title(T); const a = (await Promise.all(list)).filter(Boolean); await start(T.page, '0'); const now = list.slice(), b = (await Promise.all(now)).filter(Boolean), sum = (l) => l.reduce((s, q) => s + q[1], 0) / 1e6, big = {}; for (const [p, s] of b) { const k = p.split('/').slice(1, 3).join('/'); big[k] = (big[k] || 0) + s / 1e6; }
    ok('first', sum(b) <= 30, `to the title ${sum(a).toFixed(1)} MB in ${a.length} files, to the first step in the prologue ${sum(b).toFixed(1)} MB in ${b.length} files; most: ${Object.entries(big).sort((x, y) => y[1] - x[1]).slice(0, 6).map(([k, v]) => `${k} ${v.toFixed(1)}`).join(', ')}`); await T.close();
  },
  // a pause in play comes from something prepared too late: a program for the graphics card, or a file
  async stalls(ok) {
    const out = [], list = ['1.2', '2.7', '3.6', '4.6', '5.7', '6.5']; let next = 0, bad = 0; const one = async () => { const T = await open({ w: 320, h: 180 }), { page } = T; await title(T); await player(page); let files = []; page.on('request', (r) => files.push(new URL(r.url()).pathname)); while (next < list.length) { const id = list[next++]; await start(page, id); await wait(1500); await page.evaluate(() => { app.draw = false; const s = app.game, i = s.def.beats.findIndex((b) => /boss|fight/.test(b.k)); if (i >= 0) s.jump(i); }); files = []; const p0 = await page.evaluate(() => app.view.screen.r.info.programs.map((p) => p.cacheKey)); for (let k = 0; k < 24; k++) { await quick(page, 3); if (await page.evaluate(() => { if (!app.playing || app.menus.open) return true; app.view.update(1 / 60, 1, true); return false; })) break; } const late = await page.evaluate((o) => app.view.screen.r.info.programs.filter((p) => !o.includes(p.cacheKey)).map((p) => p.name), p0), f = files.filter((q) => !/audio|voice|copy|assets\/ui|\.(mp3|ogg|m4a|webm|opus)$/.test(q)); if (late.length || f.length) bad++; out.push(`${id}: ${late.length} programs${late.length ? ` (${late.slice(0, 4).join(' ')})` : ''}, ${f.length} files${f.length ? ` (${f.slice(0, 3).join(' ')})` : ''}`); } await T.close(); }; await Promise.all([one(), one(), one()]);
    ok('stalls', !bad, `made or fetched during 72 s from the first fight on, looked at every 3 s: ${out.join('; ')}. How long a pause lasts can only be measured on a real machine`);
  },
  async offline(ok) {
    const T = await open(), { page } = T; await title(T); await player(page); await start(page, '1.1'); await page.evaluate(() => { app.draw = false; }); await T.ctx.setOffline(true); await quick(page, 60); const on = await page.evaluate(() => app.playing && app.game.s.prog > 5), errs = T.errors.filter((e) => !/copy|404|ERR_INTERNET|Failed to load|fetch/.test(e)); await page.evaluate(still); const said = await start(page, '2.1'); await T.ctx.setOffline(false); await page.evaluate(() => { app.menus.press(app.menus.top, 1); }); await until(page, () => app.playing || !app.busy && app.menus.open && app.menus.top.cls !== 'load', 120); const back = await page.evaluate(() => app.playing && app.game.def.id === '2.1');
    ok('offline', on && /reached/.test(said) && back && !errs.length, `plays on for a minute: ${on}; at the next chapter it says "${said}"; with the network back, "Try again" opens it: ${back}` + (errs.length ? '; ' + errs[0] : '')); await T.close();
  },
};
const list = process.argv.slice(2).filter((a) => CHECKS[a]), rows = []; for (const k of list.length ? list : Object.keys(CHECKS)) { const ok = (n, v, note) => { rows.push({ row: 'speed/' + n, status: v ? 'pass' : 'fail', by: 'browser', value: note }); console.log((v ? 'ok    ' : 'FAILS ') + n + '  ' + note); }; try { await CHECKS[k](ok); } catch (e) { ok(k, false, String(e.message).split('\n')[0]); } }
if (!list.length) record('soak', { rows }, rows); process.exit(rows.every((r) => r.status === 'pass') ? 0 : 1);
